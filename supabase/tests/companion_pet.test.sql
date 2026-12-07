begin;
create extension if not exists pgtap with schema extensions;
select plan(18);

-- One companion pet per learner (design/game/companion-pet.md): null = the free Shiba,
-- otherwise an owned pet that is on sale. Items off sale cannot be bought.

insert into auth.users (id, email, aud, role) values
  ('c0c0c0c0-0000-4000-8000-00000000000a', 'companion-a@test.local', 'authenticated', 'authenticated'),
  ('c0c0c0c0-0000-4000-8000-00000000000b', 'companion-b@test.local', 'authenticated', 'authenticated');

set local role service_role;
select public.wallet_apply('c0c0c0c0-0000-4000-8000-00000000000a', 0, 1000, 'lesson', 'companion-seed-a');
-- A bought the water spirit before it went off sale
insert into public.purchases (user_id, item_id)
values ('c0c0c0c0-0000-4000-8000-00000000000a', 'pet-slime-water');
reset role;

select is(
  (select count(*)::integer from public.shop_items where id in ('pet-slime-moss', 'pet-slime-ember')),
  0, 'the moss slime and the ember spirit are retired');
select results_eq(
  $$ select id, kind::text, price, available from public.shop_items
     where id in ('pet-fox', 'seed-flower', 'seed-mushroom') order by sort_order $$,
  $$ values ('pet-fox', 'pet', 220, true),
            ('seed-flower', 'seed', 120, true), ('seed-mushroom', 'seed', 120, true) $$,
  'the fox and both bush seeds are on sale at their prices');
select is((select count(*)::integer from public.shop_items where id = 'pet-bunny'), 0,
  'the bunny was dropped before it ever went on sale');
select is(
  (select companion_pet from public.profiles where user_id = 'c0c0c0c0-0000-4000-8000-00000000000a'),
  null, 'a new learner walks with the free Shiba');

set local role authenticated;
set local request.jwt.claims = '{"sub":"c0c0c0c0-0000-4000-8000-00000000000a","role":"authenticated"}';

select throws_ok($$ select public.buy_item('deco-slime') $$, 'P0002', null,
  'an item that is off sale cannot be bought');
select is((select coins from public.wallets), 1000, 'refusing an off-sale item charges nothing');
select is(public.buy_item('pet-slime-sakura'), 140, 'a pet on sale can be bought');
select lives_ok($$ update public.profiles set companion_pet = 'pet-slime-sakura' $$,
  'an owned pet can be chosen as the companion');
select is((select companion_pet from public.profiles), 'pet-slime-sakura', 'the choice is saved');
select throws_ok($$ update public.profiles set companion_pet = 'pet-slime-cloud' $$, '42501', null,
  'a pet the learner does not own cannot be chosen');
select throws_ok($$ update public.profiles set companion_pet = 'pet-slime-water' $$, '42501', null,
  'an owned pet without a 3D model cannot be chosen');
select is(public.buy_item('theme-sakura'), 60, 'a theme can be bought');
select throws_ok($$ update public.profiles set companion_pet = 'theme-sakura' $$, '42501', null,
  'only a pet can be the companion');

-- Another learner cannot touch A's choice: RLS hides A's row, so the update changes nothing
set local request.jwt.claims = '{"sub":"c0c0c0c0-0000-4000-8000-00000000000b","role":"authenticated"}';
update public.profiles set companion_pet = null
where user_id = 'c0c0c0c0-0000-4000-8000-00000000000a';
reset role;
select is(
  (select companion_pet from public.profiles where user_id = 'c0c0c0c0-0000-4000-8000-00000000000a'),
  'pet-slime-sakura', 'another learner cannot change the companion');

set local role authenticated;
set local request.jwt.claims = '{"sub":"c0c0c0c0-0000-4000-8000-00000000000a","role":"authenticated"}';
select lives_ok($$ update public.profiles set companion_pet = null $$,
  'going back to the Shiba is always allowed');
select is(public.buy_item('pet-fox'), 220, 'the fox costs 220 Coins');
select lives_ok($$ update public.profiles set companion_pet = 'pet-fox' $$,
  'the fox can walk with the learner once bought');
update public.profiles set companion_pet = 'pet-slime-sakura';
reset role;

-- A pet that is retired later falls back to the Shiba
delete from public.shop_items where id = 'pet-slime-sakura';
select is(
  (select companion_pet from public.profiles where user_id = 'c0c0c0c0-0000-4000-8000-00000000000a'),
  null, 'when the chosen pet is retired the learner walks with the Shiba again');

select * from finish();
rollback;
