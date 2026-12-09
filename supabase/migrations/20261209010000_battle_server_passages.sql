-- ---------------------------------------------------------------------------
-- Battle passages come from the server only.
--
-- join_battle(language, level, sentences) was callable by any signed-in learner, and the
-- passage of a new waiting room was whatever the caller sent. Calling the RPC directly
-- (not through the app) opened a room with any text: the opponent was shown it, and the AI
-- grader read it, so it could hold abuse, prompt injection or a trivial passage to farm
-- battle rewards.
--
-- The app already picks the passage on the server (lib/battle/passages.ts), so the RPC now
-- runs only with the secret key: join_battle_as takes the user id from the server session
-- (same pattern as create_lesson_for_user). Learners cannot execute it.
-- ---------------------------------------------------------------------------

drop function public.join_battle(public.learning_language, public.proficiency_level, text[]);

create function public.join_battle_as(
  p_user_id uuid,
  p_language public.learning_language,
  p_level public.proficiency_level,
  p_sentences text[]
) returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_battle_id uuid;
begin
  if p_user_id is null then
    raise exception 'user id required' using errcode = '22004';
  end if;

  perform public.close_abandoned_battles();

  -- Already waiting (and still fresh after the cleanup)? Reuse that battle
  select b.id into v_battle_id from public.battles b
  where b.created_by = p_user_id and b.status = 'waiting' limit 1;
  if found then
    update public.battle_players set last_seen_at = now()
    where battle_id = v_battle_id and user_id = p_user_id;
    return v_battle_id;
  end if;

  select b.id into v_battle_id from public.battles b
  where b.status = 'waiting' and b.language = p_language and b.created_by <> p_user_id
    and exists (
      select 1 from public.battle_players p
      where p.battle_id = b.id and p.user_id = b.created_by
        and p.last_seen_at >= now() - interval '45 seconds'
    )
  order by b.created_at
  limit 1
  for update skip locked;
  if found then
    insert into public.battle_players (battle_id, user_id) values (v_battle_id, p_user_id);
    update public.battles set status = 'active', started_at = now() where id = v_battle_id;
    -- The game clock starts now for both players
    update public.battle_players set last_seen_at = now() where battle_id = v_battle_id;
    return v_battle_id;
  end if;

  insert into public.battles (language, level, sentences, created_by)
  values (p_language, p_level, p_sentences, p_user_id)
  returning id into v_battle_id;
  insert into public.battle_players (battle_id, user_id) values (v_battle_id, p_user_id);
  return v_battle_id;
end;
$$;

revoke execute on function public.join_battle_as from public, anon, authenticated;
grant execute on function public.join_battle_as to service_role;
