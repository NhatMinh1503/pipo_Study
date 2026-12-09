-- The landing page reads app_health row 1 to show "Database connected". Only seed.sql
-- wrote it, and seed.sql never runs on production, so signed-out visitors saw
-- "Cannot reach Supabase: No row in app_health". The keep-alive workflow
-- (.github/workflows/keep-alive.yml) now also relies on this row.
insert into public.app_health (id, status, message)
values (1, 'ok', 'Hello pipo — database connected')
on conflict (id) do nothing;
