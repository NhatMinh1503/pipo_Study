begin;
create extension if not exists pgtap with schema extensions;
select plan(8);

-- Flower and mushroom bushes (companion-pet spec §3.4, §11 #5): the seeds are on sale at
-- 120 Coins and each one unlocks only its own species, like the tree seeds.

insert into auth.users (id, email, aud, role)
values ('b05b05b0-5b05-4b05-8b05-b05b05b05b05', 'bushes@test.local', 'authenticated', 'authenticated');

set local role service_role;
select public.wallet_apply('b05b05b0-5b05-4b05-8b05-b05b05b05b05', 0, 300, 'lesson', 'bushes-seed');
reset role;

select results_eq(
  $$ select id, price, available from public.shop_items
     where id in ('seed-flower', 'seed-mushroom') order by sort_order $$,
  $$ values ('seed-flower', 120, true), ('seed-mushroom', 120, true) $$,
  'both bush seeds are on sale at 120 Coins');

set local role authenticated;
set local request.jwt.claims = '{"sub":"b05b05b0-5b05-4b05-8b05-b05b05b05b05","role":"authenticated"}';

select throws_ok($$ select public.start_pomodoro(25, 'flower') $$, '42501', null,
  'the flower bush is locked before buying its seed');
select is(public.buy_item('seed-flower'), 120, 'the flower seed costs 120 Coins');
select lives_ok($$ select public.start_pomodoro(25, 'flower') $$, 'owning seed-flower unlocks the flower bush');
select throws_ok($$ select public.start_pomodoro(25, 'mushroom') $$, '42501', null,
  'the flower seed does not unlock the mushroom patch');
select is(public.buy_item('seed-mushroom'), 120, 'the mushroom seed costs 120 Coins');
select is((public.start_pomodoro(25, 'mushroom')).species::text, 'mushroom',
  'a session can plant the mushroom patch once its seed is owned');
select is((select coins from public.wallets), 300 - 120 - 120, 'each seed was paid once');

select * from finish();
rollback;
