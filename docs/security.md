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

1. **Now:** the safe part (`frame-ancestors`, `base-uri`, `object-src`, `form-action`) is
   enforced; the full policy is sent as `Content-Security-Policy-Report-Only`.
2. Check production: open DevTools → Console on each main page (dashboard, lesson translate +
   word popup, review, garden, Pomodoro, battle, community, shop, settings with an avatar
   upload). A forgotten source shows as `[Report Only] Refused to …`.
3. When the console stays clean, set `enforceFullPolicy: true` in `next.config.ts`.

New external service in the browser (analytics, CAPTCHA, a CDN)? Add its origin to
`fullDirectives()` first, or the enforced policy will block it.

## 2. Long caching for 3D models and garden pictures

Files in `public/garden3d`, `public/garden` and the `.glb` models in `public/mascot` are sent
with `Cache-Control: public, max-age=31536000, immutable`, so a repeat visit loads the garden
without asking the server about ~20 files.

That is only safe because their URLs change with their content: `next.config.ts` hashes the
files at build time and the app builds every URL with `assetPath()`
(`lib/assets/asset-url.ts`), e.g. `/garden3d/pine-4.glb?v=1a2b3c4d5e`. Replacing a model
therefore reaches every browser on the next deploy. Rules:

- Load files from these folders only through `assetPath()` (as `modelUrl`, `assetUrl` and
  `COMPANIONS` do). A hard-coded URL would be cached for a year without a hash.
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
