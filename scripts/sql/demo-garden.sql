-- pipo_Study · demo garden for ONE existing account (manual demo setup only)
--
-- Replaces every tree the learner has with one full garden that shows all six species:
-- pines, bamboo, oaks and sakura at the back, flower bushes and mushroom patches in front,
-- one sakura still growing, and plots 22 and 24 (front row) left empty.
-- Decorations placed in a garden that no longer exists go back to storage.
--
-- How to run: Supabase Dashboard → SQL Editor → paste → set v_display_name → Run.
-- Needs every migration applied first (`supabase db push`): flower and mushroom are new.
-- Old trees are deleted for good: copy them first with the query below if you may want
-- them back.
--
--   select garden_index, plot_index, species, sessions, planted_at, matured_at, legacy
--   from public.garden_trees
--   where user_id = (select user_id from public.profiles where display_name = 'ドー')
--   order by garden_index, plot_index;

do $$
declare
  v_display_name constant text := 'ドー';
  v_uid uuid;
begin
  -- Exactly one learner by that name, or nothing changes
  select user_id into strict v_uid from public.profiles where display_name = v_display_name;

  delete from public.garden_trees where user_id = v_uid;
  delete from public.garden_decorations where user_id = v_uid and garden_index > 1;

  insert into public.garden_trees (user_id, garden_index, plot_index, species, sessions, planted_at, matured_at)
  select v_uid, 1, t.plot, t.species::public.tree_species, t.sessions,
    now() - make_interval(days => 60 - t.plot * 2),
    case when t.sessions = 4 then now() - make_interval(days => 59 - t.plot * 2) end
  from (values
    -- back rows: tall trees
    (0, 'pine', 4), (1, 'sakura', 4), (2, 'bamboo', 4), (3, 'maple', 4),
    (4, 'pine', 4), (5, 'sakura', 4), (6, 'bamboo', 4),
    (7, 'maple', 4), (8, 'sakura', 4), (9, 'pine', 4), (10, 'bamboo', 4), (11, 'sakura', 4),
    -- middle: trees and bushes mixed, one sakura still growing (the only growing tree)
    (12, 'flower', 4), (13, 'mushroom', 4), (14, 'maple', 4),
    (15, 'pine', 4), (16, 'sakura', 3), (17, 'flower', 4), (18, 'bamboo', 4),
    (19, 'mushroom', 4),
    -- front row: low bushes so they hide nothing; 22 and 24 stay empty
    (20, 'flower', 4), (21, 'mushroom', 4), (23, 'flower', 4), (25, 'mushroom', 4)
  ) as t(plot, species, sessions);
end $$;
