begin;
create extension if not exists pgtap with schema extensions;
select plan(1);

-- A new table with a foreign key but no index fails here, before the Performance Advisor
-- flags it on production (migration 20261209020000 indexed the existing ones).
select is(
  (
    select coalesce(
      array_agg(c.conrelid::regclass::text || '.' || a.attname order by c.conrelid::regclass::text, a.attname),
      '{}'::text[]
    )
    from pg_constraint c
    join pg_attribute a on a.attrelid = c.conrelid and a.attnum = c.conkey[1]
    where c.contype = 'f'
      and c.connamespace = 'public'::regnamespace
      and not exists (
        select 1 from pg_index i where i.indrelid = c.conrelid and i.indkey[0] = c.conkey[1]
      )
  ),
  '{}'::text[],
  'every foreign key in public has an index starting with its column'
);

select * from finish();
rollback;
