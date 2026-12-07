# Game Registry — pipo_Study

Single source of truth for cross-system currencies, constants and formulas.
Agents read this before defining any value and propose changes instead of
contradicting it. Only values the user (Minh) has approved go in the tables;
proposals stay in the system's own design doc until approved.

Last updated: 2026-12-03 (companion pet, flower and mushroom bushes, retired slimes)

"Defined in" shows where the value lives **today**. `→ lib/game/config.ts` marks values
that task T1 of `xp-levels.md` moves into the single config module. _(planned)_ means the
value is approved but not implemented yet.

## Currencies

| Name  | Spendable | Shown where                     | Computed where | Notes                                                                                                                 |
| ----- | --------- | ------------------------------- | -------------- | --------------------------------------------------------------------------------------------------------------------- |
| XP    | No        | Dashboard, profile, leaderboard | server         | From unlocked sentences, lesson bonus, rewarded reviews, queue-clear bonus. **No XP from Pomodoro.** See xp-levels.md |
| Coins | Yes       | Dashboard, shop                 | server         | From finished lessons (≥ 3 sentences) and Pomodoro. Spent in the shop                                                 |
| Level | No        | Dashboard, profile              | server (SQL)   | Derived from total XP, never stored as its own source of truth. Lv1–50, then ★                                        |

## Constants

| Name                         | Value                                                                                    | Range     | Category | Defined in (file)                                                    | Source doc                            | Revised    |
| ---------------------------- | ---------------------------------------------------------------------------------------- | --------- | -------- | -------------------------------------------------------------------- | ------------------------------------- | ---------- |
| points_exact                 | 10                                                                                       | 8–12      | feel     | `lib/scoring.ts` → lib/game/config.ts                                | xp-levels §4.1                        | 2026-11-05 |
| points_acceptable            | 7                                                                                        | 5–9       | feel     | `lib/scoring.ts` → lib/game/config.ts                                | xp-levels §4.1                        | 2026-11-05 |
| retry_penalty                | 2                                                                                        | 1–3       | feel     | `lib/scoring.ts` → lib/game/config.ts                                | xp-levels §4.1                        | 2026-11-05 |
| min_points                   | 2                                                                                        | 1–3       | feel     | `lib/scoring.ts` → lib/game/config.ts                                | xp-levels §4.1                        | 2026-11-05 |
| min_lesson_sentences         | 3                                                                                        | 3–5       | gate     | _(planned)_ lib/game/config.ts + SQL                                 | xp-levels §4.2                        | 2026-11-05 |
| lesson_bonus_xp              | 5                                                                                        | 0–10      | feel     | _(planned)_ lib/game/config.ts                                       | xp-levels §4.2                        | 2026-11-05 |
| perfect_bonus_coins          | 3                                                                                        | 0–5       | feel     | `lib/scoring.ts` → lib/game/config.ts                                | xp-levels §4.2                        | 2026-11-05 |
| review_xp                    | 1                                                                                        | 1–2       | feel     | `lib/review/reward.ts` → lib/game/config.ts                          | xp-levels §3.3                        | 2026-11-05 |
| review_clear_bonus_xp        | 5                                                                                        | 0–10      | feel     | _(planned)_ lib/game/config.ts                                       | xp-levels §3.4                        | 2026-11-05 |
| review_clear_min_reviews     | 5                                                                                        | 3–10      | gate     | _(planned)_ lib/game/config.ts + SQL                                 | xp-levels §3.4                        | 2026-11-05 |
| manual_lesson_daily_xp_cap   | 300                                                                                      | 200–500   | gate     | _(planned)_ SQL, mirrored in lib/game/config.ts                      | xp-levels §3.6                        | 2026-11-05 |
| level_base                   | 50                                                                                       | 40–80     | curve    | _(planned)_ SQL `level_for_xp`                                       | xp-levels §4.3                        | 2026-11-05 |
| level_step                   | 40                                                                                       | 30–60     | curve    | _(planned)_ SQL `level_for_xp`                                       | xp-levels §4.3                        | 2026-11-05 |
| level_cap                    | 50                                                                                       | fixed     | curve    | _(planned)_ SQL `level_for_xp`                                       | xp-levels §4.3                        | 2026-11-05 |
| star_xp                      | 2000                                                                                     | 1500–3000 | curve    | _(planned)_ SQL `stars_for_xp`                                       | xp-levels §4.4                        | 2026-11-05 |
| pomodoro_xp                  | 0                                                                                        | fixed     | gate     | _(planned)_ `complete_pomodoro` (today: XP = minutes)                | xp-levels §3.7                        | 2026-11-05 |
| pomodoro_focus_minutes       | 10–120, step 5 (default 25)                                                              | —         | gate     | `lib/game/config.ts` (`GAME.pomodoro`) + `isFocusMinutes`            | PRD F                                 | 2026-11-10 |
| pomodoro_break_minutes       | 5                                                                                        | —         | gate     | `lib/pomodoro/timer.ts` (`BREAK_MINUTES`)                            | PRD F                                 | 2026-11-05 |
| battle_heartbeat_seconds     | 15                                                                                       | 10–30     | gate     | `lib/battle/presence.ts`                                             | audit §17 (c)                         | 2026-11-05 |
| battle_opponent_timeout_s    | 90                                                                                       | 60–180    | gate     | migration `…_battle_presence_timeout.sql` + `lib/battle/presence.ts` | audit §17 (c)                         | 2026-11-05 |
| battle_waiting_room_idle_s   | 45                                                                                       | 30–90     | gate     | migration `…_battle_presence_timeout.sql`                            | audit §17 (c)                         | 2026-11-05 |
| battle_abandon_after_minutes | 15                                                                                       | 10–30     | gate     | migration `…_battle_presence_timeout.sql`                            | audit §17 (c)                         | 2026-11-05 |
| daily_translate_sentences    | 3                                                                                        | 2–5       | gate     | SQL `today_goals` + `GAME.goals`                                     | streak-goals §1                       | 2026-11-17 |
| daily_review_max             | 5                                                                                        | 3–10      | gate     | SQL `today_goals` + `GAME.goals`                                     | streak-goals §1                       | 2026-11-17 |
| daily_goals_bonus_coins      | 5                                                                                        | 3–10      | feel     | SQL `today_goals` + `GAME.goals`                                     | streak-goals §1                       | 2026-11-17 |
| streak_freeze_price          | 50 Coins                                                                                 | 30–80     | economy  | SQL `buy_streak_freeze` + `GAME.streak`                              | streak-goals §2                       | 2026-11-17 |
| streak_freeze_max            | 2                                                                                        | 1–3       | gate     | SQL wallets CHECK + `GAME.streak`                                    | streak-goals §2                       | 2026-11-17 |
| streak_milestones            | 3→5, 7→10, 14→20, 30→40, 60→60, 100n→100                                                 | —         | feel     | SQL `streak_milestone_coins` + `GAME.streak`                         | streak-goals §2                       | 2026-11-17 |
| skill_pass_accuracy          | 60 %                                                                                     | 50–80 %   | gate     | `lib/skills/topics.ts` (`PASS_ACCURACY`)                             | skill-tree                            | 2026-11-17 |
| battle_finish_coins          | 3 (+2 for the winner)                                                                    | 1–5       | economy  | SQL `award_battle`                                                   | battle                                | 2026-11-17 |
| battle_daily_rewarded        | 5 battles per local day                                                                  | 3–10      | gate     | SQL `award_battle`                                                   | battle                                | 2026-11-17 |
| reports_to_hide_post         | 3                                                                                        | 2–5       | gate     | SQL `hide_reported_post`                                             | community                             | 2026-11-17 |
| ai_calls_per_minute          | 30 per learner                                                                           | 20–60     | gate     | SQL `rate_limit_hit` + `GAME.ai`                                     | audit §15b                            | 2026-11-17 |
| tree_per_session             | 1 whole tree per completed session                                                       | fixed     | gate     | SQL `tend_garden` (migration 20261110040100)                         | Forest style                          | 2026-11-10 |
| garden_grid                  | 8 × 6 tiles                                                                              | fixed     | gate     | _(planned)_ lib/garden/layout.ts                                     | garden-scene §3.4                     | 2026-11-07 |
| plots_per_garden             | 31                                                                                       | fixed     | gate     | _(planned)_ lib/garden/layout.ts + SQL                               | garden-scene §3.4                     | 2026-11-07 |
| decor_slots_per_garden       | 5                                                                                        | fixed     | gate     | _(planned)_ lib/garden/layout.ts + SQL                               | garden-scene §3.5                     | 2026-11-07 |
| free_tree_species            | pine, bamboo                                                                             | —         | gate     | _(planned)_ lib/game/config.ts + SQL                                 | garden-scene §3.2                     | 2026-11-07 |
| locked_tree_species          | maple (seed-maple), sakura (seed-sakura), flower (seed-flower), mushroom (seed-mushroom) | —         | gate     | SQL `can_plant_species` (seed purchase)                              | garden-scene §3.2, companion-pet §3.4 | 2026-12-03 |
| companion_pets_per_learner   | 1 (null = the free Shiba)                                                                | fixed     | gate     | SQL `profiles.companion_pet` + trigger `profile_companion_is_owned`  | companion-pet §3.1                    | 2026-12-03 |

## Formulas

| Name             | Expression                                                                           | Output range  | Source doc     | Revised    |
| ---------------- | ------------------------------------------------------------------------------------ | ------------- | -------------- | ---------- |
| sentence_xp      | `max(min_points, points[v] − retry_penalty × k)`; 0 if never passed                  | 0 or [2, 10]  | xp-levels §4.1 | 2026-11-05 |
| lesson_bonus_xp  | `n ≥ min_lesson_sentences ? lesson_bonus_xp : 0`                                     | {0, 5}        | xp-levels §4.2 | 2026-11-05 |
| lesson_coins     | `n ≥ min_lesson_sentences ? floor(P / 10) + (perfect ? perfect_bonus_coins : 0) : 0` | [0, n + 3]    | xp-levels §4.2 | 2026-11-05 |
| xp_to_next(L)    | `level_base + level_step × (L − 1)`, 1 ≤ L < 50                                      | [50, 1970]    | xp-levels §4.3 | 2026-11-05 |
| xp_to_reach(L)   | `20L² − 10L − 10`                                                                    | Lv50 = 49 490 | xp-levels §4.3 | 2026-11-05 |
| level(xp)        | `min(level_cap, max L with xp_to_reach(L) ≤ xp)`                                     | [1, 50]       | xp-levels §4.3 | 2026-11-05 |
| stars(xp)        | `xp ≥ 49 490 ? floor((xp − 49 490) / star_xp) : 0`                                   | [0, ∞)        | xp-levels §4.4 | 2026-11-05 |
| effective_streak | `streak_current` if `last_active_date ≥ today_local − 1 − streak_freezes`, else 0    | [0, ∞)        | streak-goals   | 2026-11-17 |
| pomodoro_coins   | `max(1, minutes / 5)`                                                                | 2–24          | S21 (existing) | 2026-11-10 |

**Tree per session** (Forest style, 2026-11-10): every completed focus session plants one mature tree of the species picked for it; on the Pomodoro page it grows sprout → young → mature at ⅓ and ⅔ of the session. A session left early plants nothing (the page shows it wilting). Trees from the older 4-session rule were all marked mature.

**Study activity** (what keeps a streak, xp-levels §3.5, reused by streak-goals): an unlocked
sentence (even at 0 XP because of the daily cap) or a rewarded review of a due card. Not:
the first review of a new card, bonuses, Pomodoro, shop, battle, community.

## Faucets & sinks (summary)

| Source / Sink                                          | Currency | Rate / Price                | Daily cap                                                                 | Source doc                            |
| ------------------------------------------------------ | -------- | --------------------------- | ------------------------------------------------------------------------- | ------------------------------------- |
| Unlocked sentence                                      | XP       | 2–10 per sentence           | 300 combined for `manual` lessons; none for `ai` / `news`                 | xp-levels §3.1, §3.6                  |
| Lesson completion (≥ 3 sentences)                      | XP       | 5                           | counts toward the 300 cap if `manual`                                     | xp-levels §3.2                        |
| Lesson completion (≥ 3 sentences)                      | Coins    | floor(P/10) + 3 if perfect  | 0 for a `manual` lesson whose completion bonus was capped (Q-A)           | xp-levels §3.2                        |
| Rewarded review (due, seen before)                     | XP       | 1 per card                  | once per card per local day                                               | xp-levels §3.3                        |
| Review queue cleared (≥ 5 rewarded)                    | XP       | 5                           | once per local day                                                        | xp-levels §3.4                        |
| Pomodoro session                                       | Coins    | 1 per 5 minutes             | none                                                                      | S21                                   |
| All daily goals done                                   | Coins    | 5                           | once per local day                                                        | streak-goals §1                       |
| Streak milestone                                       | Coins    | 5 / 10 / 20 / 40 / 60 / 100 | once per milestone per streak run                                         | streak-goals §2                       |
| Shop: streak freeze                                    | Coins    | 50 each (hold ≤ 2)          | —                                                                         | streak-goals §2                       |
| Battle finished (all sentences answered)               | Coins    | 3, +2 for the winner        | 5 battles per local day                                                   | battle                                |
| Pomodoro session                                       | XP       | 0                           | —                                                                         | xp-levels §3.7                        |
| Shop: themes                                           | Coins    | 60 each                     | —                                                                         | S23 (DB)                              |
| Shop: decorations                                      | Coins    | 25–40                       | —                                                                         | S23 (DB)                              |
| Shop: torii / bridge / slime                           | Coins    | 60 / 50 / 90                | — (**[Đề xuất]**, Minh có thể chỉnh trong migration)                      | garden-scene §3.5                     |
| Shop: pets (sakura mochi / bunny / cloud / fox)        | Coins    | 140 / 180 / 200 / 220       | — (one companion at a time; bunny and fox on sale once their models ship) | companion-pet §3.2                    |
| Shop: peach / water spirits                            | Coins    | 90 / 100, **off sale**      | — (no 3D model yet; owners keep them)                                     | companion-pet §3.2                    |
| Refund: moss slime / ember spirit (retired 2026-12-03) | Coins    | +100 / +160 once per owner  | one-time, idempotency key `refund:<item>`                                 | companion-pet §5                      |
| Shop: tree seeds (maple, sakura, flower, mushroom)     | Coins    | 120 each                    | — (flower and mushroom on sale once their models ship)                    | garden-scene §3.2, companion-pet §3.4 |
| Welcome gift (new accounts)                            | Items    | deco-pond + deco-lantern    | free; accounts created while `welcome_gifts` row is active                | event 2026-11-10                      |
| Shop: topic packs                                      | Coins    | 80 each                     | —                                                                         | S23 (DB)                              |

## Systems and their docs

| System                  | Doc                          | Status                                                            |
| ----------------------- | ---------------------------- | ----------------------------------------------------------------- |
| Game audit              | design/game/audit.md         | approved                                                          |
| XP & levels             | design/game/xp-levels.md     | **approved spec, not built**                                      |
| Coins & shop            | design/game/shop.md          | not specced                                                       |
| Streak & daily goals    | design/game/streak-goals.md  | not specced (reuse xp-levels §3.5)                                |
| Pomodoro garden (scene) | design/game/garden-scene.md  | **approved spec, building** (art: art-bible.md, asset-prompts.md) |
| Companion pet & bushes  | design/game/companion-pet.md | **approved spec, building** (T1 data → T2 bushes → T3 companion)  |
| Skill tree              | design/game/skill-tree.md    | not specced                                                       |
| Leaderboards / leagues  | design/game/leagues.md       | not specced                                                       |
| 1v1 translation battle  | design/game/battle.md        | not specced                                                       |
