-- ---------------------------------------------------------------------------
-- Index every foreign key the Performance Advisor found without one (2026-12-09).
--
-- Postgres does not index the referencing side of a foreign key by itself. Without these,
-- deleting an account (ON DELETE CASCADE from auth.users), a lesson or an attempt scans
-- each child table, and lookups such as "battles I created" or "battles I play in" read
-- the whole table. The tables are small today; the indexes keep that true as they grow.
-- ---------------------------------------------------------------------------

-- Rows owned by a user: cascades when an account is deleted
create index if not exists attempt_flags_user_id_idx on public.attempt_flags (user_id);
create index if not exists battle_answers_user_id_idx on public.battle_answers (user_id);
create index if not exists battle_players_user_id_idx on public.battle_players (user_id);
create index if not exists cloze_sets_user_id_idx on public.cloze_sets (user_id);
create index if not exists comments_user_id_idx on public.comments (user_id);
create index if not exists likes_user_id_idx on public.likes (user_id);
create index if not exists posts_user_id_idx on public.posts (user_id);
create index if not exists reports_user_id_idx on public.reports (user_id);
create index if not exists sentences_user_id_idx on public.sentences (user_id);

-- Battles: matchmaking looks up the creator's waiting room; results name winner and ghost
create index if not exists battles_created_by_idx on public.battles (created_by);
create index if not exists battles_winner_id_idx on public.battles (winner_id);
create index if not exists battles_ghost_user_id_idx on public.battles (ghost_user_id);
create index if not exists battles_ghost_battle_id_idx on public.battles (ghost_battle_id);

-- Children of lessons, sentences, attempts and garden trees
create index if not exists error_logs_attempt_id_idx on public.error_logs (attempt_id);
create index if not exists vocab_items_sentence_id_idx on public.vocab_items (sentence_id);
create index if not exists posts_lesson_id_idx on public.posts (lesson_id);
create index if not exists pomodoro_sessions_garden_tree_id_idx
  on public.pomodoro_sessions (garden_tree_id);

-- References to shop items (checked when an item is retired, as in 20261207020000)
create index if not exists garden_decorations_item_id_idx on public.garden_decorations (item_id);
create index if not exists purchases_item_id_idx on public.purchases (item_id);
create index if not exists profiles_accent_idx on public.profiles (accent);
create index if not exists profiles_companion_pet_idx on public.profiles (companion_pet);
