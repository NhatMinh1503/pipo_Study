# Security & caching notes

What protects production beyond RLS, and the caching rules that make repeat visits fast.
Database rules (RLS, grants, `security definer`) live in `.claude/rules/database.md`.

## 1. Response headers (`lib/security/headers.ts` → `next.config.ts`)

Every response carries:

| Header                            | Value / purpose                                                       |
| --------------------------------- | --------------------------------------------------------------------- |
| `Content-Security-Policy`         | see the rollout below                                                 |
| `X-Frame-Options: DENY`           | no other site may frame pipo (clickjacking)                           |
| `X-Content-Type-Options: nosniff` | files are never run as another type                                   |
| `Referrer-Policy`                 | `strict-origin-when-cross-origin`: other sites see only the origin    |
| `Permissions-Policy`              | camera, mic, location, payment, USB off; wake lock for Pomodoro only  |
| `Cross-Origin-Opener-Policy`      | `same-origin`: a page opened from pipo cannot script it back          |
| `Strict-Transport-Security`       | HTTPS only for two years (browsers ignore it on plain-HTTP localhost) |

### Content Security Policy rollout

The policy names every origin the browser may load from: the app itself, the Supabase
project (HTTPS + Realtime WebSocket, avatars) and `blob:`/`data:` for three.js textures.
`'unsafe-inline'` stays in `script-src` because Next.js streams page data in inline scripts
(a nonce would force every page to render dynamically); `'wasm-unsafe-eval'` lets meshopt
decode the 3D models. Preview deployments also allow the Vercel toolbar (`vercel.live`).

1. **First (PR #41):** the safe part (`frame-ancestors`, `base-uri`, `object-src`,
   `form-action`) was enforced and the full policy sent as `Content-Security-Policy-Report-Only`.
2. **Then:** every E2E spec got a CSP guard (`e2e/fixtures.ts`): any `securitypolicyviolation`
   the browser fires during a flow fails the test, Report-Only ones included. With the whole
   suite green (sign-up, translate, dictionary, garden, Pomodoro, battle over Realtime…), the
   full policy became enforced (`enforceFullPolicy: true`).
3. If production ever shows a blocked request (DevTools → Console: `Refused to …`), add the
   source to `fullDirectives()`; to roll back quickly, set `enforceFullPolicy: false`.

New external service in the browser (analytics, CAPTCHA, a CDN)? Add its origin to
`fullDirectives()` first, or the enforced policy will block it.

`eval` and `new Function` are blocked in production. Zod 4 compiles a fast object parser with
`new Function`; `instrumentation-client.ts` sets `z.config({ jitless: true })` in the browser
so it never tries (found on production 2026-12-09: four reports per word-popup open). The
dev server allows `eval` (React needs it there), so E2E cannot catch this kind of problem:
after adding a library that compiles code at runtime, check the production console.

## 2. Long caching for 3D models and garden pictures

Models and pictures in `public/garden3d`, `public/garden` and the `.glb` models in
`public/mascot` are sent with `Cache-Control: public, max-age=31536000, immutable` when their URL
carries a content hash (`?v=`), so a repeat visit loads the garden without asking the server
about ~20 files. The rules are `immutableAssetRules()` in `lib/security/headers.ts`.

That is only safe because their URLs change with their content: `next.config.ts` hashes the
files at build time and the app builds every URL with `assetPath()`
(`lib/assets/asset-url.ts`), e.g. `/garden3d/pine-4.glb?v=1a2b3c4d5e`. Replacing a model
therefore reaches every browser on the next deploy. Rules:

- Load files from these folders only through `assetPath()` (as `modelUrl`, `assetUrl` and
  `COMPANIONS` do). A hard-coded URL has no hash, so it gets no long cache.
- A rule source names file types, never a bare folder: in `/garden/:path*` the `*` also allows
  zero segments, so it matched the /garden page, which browsers then kept for a year with the
  scripts of an old deploy (added in #41, fixed in #56). The tests compile each rule with
  Next's own route compiler and fail if a page such as `/garden` matches.
- Never draw them with `next/image` (its cache does not see the hash). `mascot/shiba.png` is
  drawn with `next/image`, which is why only `.glb` files in `public/mascot` get the header.
- `proxy.ts` skips `.glb` files like pictures: they need no session check.
- The service worker (`public/sw.js`) keeps one copy per hashed URL in the `pipo-assets`
  cache and deletes older hashes of the same file. Pomodoro pictures have no hash: the
  worker shows the stored copy and refreshes it in the background.

## 3. Battle rooms are opened by the server only

`join_battle_as(user_id, language, level, sentences)` runs only with the secret key
(migration `20261209010000`). The passage always comes from `lib/battle/passages.ts` via the
`findBattle` server action, so nobody can open a room with their own text (abuse shown to
the opponent, prompt injection into the AI grader, trivial passages to farm rewards).

## 4. Dependencies

- `.github/dependabot.yml`: one grouped PR a week for npm patch/minor updates, majors one
  by one, GitHub Actions monthly. Merge them when CI is green.
- CI job **Dependency audit**: `npm audit --omit=dev --audit-level=high` fails on high or
  critical advisories in packages the app ships.
- Repository → Settings → Code security: keep _Dependabot alerts_ and _Dependabot security
  updates_ on.

## 5. Backups and keeping the project awake

The Supabase Free plan has **no automatic backups** and pauses a project after about a week
with little database activity. Two scheduled workflows cover both:

| Workflow                               | When                       | Needs                                                        |
| -------------------------------------- | -------------------------- | ------------------------------------------------------------ |
| `db-backup.yml` (Database backup)      | Mondays 03:17 JST          | secrets `SUPABASE_DB_URL`, `BACKUP_PASSPHRASE`               |
| `keep-alive.yml` (Keep Supabase awake) | every third day, 12:41 JST | nothing: it opens the landing page, which reads `app_health` |

**Set up the backup (once):**

1. Supabase Dashboard → **Connect** → _Session pooler_ → copy the URI and put the database
   password in it (macOS Keychain: "pipo-study supabase db (…)"). GitHub runners have no
   IPv6, so the direct connection string does not work there.
2. Make a long random passphrase and store it in a password manager. Without it a backup
   cannot be opened, and GitHub never shows a secret again.
3. GitHub → repository → Settings → Secrets and variables → Actions → **New repository
   secret**: `SUPABASE_DB_URL` and `BACKUP_PASSPHRASE`.
4. Actions → _Database backup_ → **Run workflow** once and check that an artifact
   `pipo-db-YYYY-MM-DD` appears.

The keep-alive job also fails (a red run under Actions) when the landing page no longer
shows `data-health="ok"`, i.e. when the site or the database is down. Change its `SITE_URL`
together with a custom domain.

The repository is public: anyone signed in to GitHub can download workflow artifacts. That
is why the dump is encrypted before upload. Artifacts are kept 90 days (about 13 backups).
The imported dictionaries (`dictionary_entries`, `english_entries`, `english_forms`) are left
out; `word_explanations` (AI cache) is kept.

**Restore** into a new or reset project:

```bash
gpg -d pipo-db-YYYY-MM-DD.tar.gz.gpg | tar -xz      # asks for BACKUP_PASSPHRASE
psql --single-transaction --variable ON_ERROR_STOP=1 \
  --file roles.sql --file schema.sql \
  --command 'SET session_replication_role = replica' \
  --file data.sql --dbname "$NEW_DB_URL"
# then refill the dictionaries (see docs/deploy.md §1)
```

GitHub turns off scheduled workflows in a public repository after 60 days without a commit.
If the project goes quiet that long, re-enable both under Actions.

## 6. Auth settings (production)

Dashboard → Authentication → Sign In / Providers → Email, kept equal to `supabase/config.toml`:

| Setting                         | Value              | Why                                                                          |
| ------------------------------- | ------------------ | ---------------------------------------------------------------------------- |
| Minimum password length         | 8                  | the app's form asks for 8; the API used to accept 6                          |
| Password requirements           | Letters and digits | checked first by `lib/schemas/auth.ts` (ASCII letters, like Supabase)        |
| Secure password change          | on                 | a password change needs a sign-in from the last 24 h (the reset link is one) |
| Secure email change             | on                 | both addresses confirm                                                       |
| Prevent use of leaked passwords | off                | Pro plan only                                                                |

## 7. Supabase advisors (checked 2026-12-09)

- **Security Advisor**
  - _Security definer view `profile_cards`_ (error): intended. Profiles are readable only
    by their owner; the view shows signed-in learners just `user_id`, `display_name` and
    `avatar_path` of others (feed, leaderboard, battle). `anon` cannot read it.
  - _Signed-in users can execute SECURITY DEFINER function_ (warnings): intended. These are
    the app's RPCs; each checks `auth.uid()` inside, staff-only ones check `is_moderator()`.
    Functions learners must not call (`join_battle_as`, `create_lesson_for_user`,
    `wallet_apply`, the `award_*` functions) are granted to `service_role` only.
  - _Leaked password protection disabled_: Pro plan only.
  - _RLS enabled, no policy_ (info): server-only tables (`ai_calls`, `grading_cache`,
    `moderators`, `news_rewrites`, `rate_limit_minutes`, `welcome_gifts`); clients get nothing.
- **Performance Advisor**: no errors or warnings. The 21 unindexed foreign keys were indexed
  (migration `20261209020000`); `supabase/tests/foreign_key_indexes.test.sql` keeps it so.
