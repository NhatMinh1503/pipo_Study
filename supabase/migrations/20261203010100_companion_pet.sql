-- One companion pet per learner (design/game/companion-pet.md). The Shiba is free and is the
-- default (profiles.companion_pet is null); any other pet must be owned and on sale.

-- ---------------------------------------------------------------------------
-- 1. Items can go off sale without being taken from the learners who own them
-- ---------------------------------------------------------------------------
alter table public.shop_items add column available boolean not null default true;

comment on column public.shop_items.available is
  'false = not sold in the shop and not selectable as a companion; owners keep the item';

create or replace function public.buy_item(p_item_id text) returns integer
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user_id uuid := auth.uid();
  v_price integer;
  v_available boolean;
begin
  if v_user_id is null then
    raise exception 'not authenticated' using errcode = '42501';
  end if;

  select price, available into v_price, v_available from public.shop_items where id = p_item_id;
  if not found then
    raise exception 'unknown item' using errcode = 'P0002';
  end if;
  if not v_available then
    raise exception 'item not on sale' using errcode = 'P0002';
  end if;
  if exists (select 1 from public.purchases where user_id = v_user_id and item_id = p_item_id) then
    raise exception 'already owned' using errcode = '23505';
  end if;

  -- Raises 23514 (check violation) when the balance would go negative
  perform public.wallet_apply(v_user_id, 0, -v_price, 'shop_purchase', 'shop:' || p_item_id);
  insert into public.purchases (user_id, item_id) values (v_user_id, p_item_id);
  return v_price;
end;
$$;

revoke execute on function public.buy_item from public, anon;
grant execute on function public.buy_item to authenticated;

-- ---------------------------------------------------------------------------
-- 2. New items. They stay off sale until their models ship (fox and bunny with the
--    companion picker, the seeds with the bush models); a later migration opens them.
-- ---------------------------------------------------------------------------
insert into public.shop_items (id, kind, price, sort_order, available) values
  ('pet-bunny', 'pet', 180, 17, false),
  ('pet-fox', 'pet', 220, 19, false),
  ('seed-flower', 'seed', 120, 20, false),
  ('seed-mushroom', 'seed', 120, 21, false)
on conflict (id) do nothing;

-- The peach and water spirits have no 3D model yet: off sale, owners keep them
update public.shop_items set available = false where id in ('deco-slime', 'pet-slime-water');

-- ---------------------------------------------------------------------------
-- 3. The moss slime and the ember spirit are retired: refund what the shop charged for them,
--    then remove them (purchases go with them through on delete cascade).
-- ---------------------------------------------------------------------------
do $$
declare
  v_row record;
begin
  for v_row in
    select p.user_id, p.item_id, i.price
    from public.purchases p
    join public.shop_items i on i.id = p.item_id
    where p.item_id in ('pet-slime-moss', 'pet-slime-ember')
  loop
    perform public.wallet_apply(
      v_row.user_id, 0, v_row.price, 'shop_refund', 'refund:' || v_row.item_id,
      jsonb_build_object('item_id', v_row.item_id)
    );
  end loop;
end;
$$;

delete from public.shop_items where id in ('pet-slime-moss', 'pet-slime-ember');

-- ---------------------------------------------------------------------------
-- 4. The chosen companion. Same pattern as the accent theme: a trigger checks ownership and
--    the learner may update only this column directly.
-- ---------------------------------------------------------------------------
alter table public.profiles
  add column companion_pet text references public.shop_items on delete set null;

create function public.profile_companion_is_owned() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if new.companion_pet is not null and not exists (
    select 1 from public.purchases p join public.shop_items i on i.id = p.item_id
    where p.user_id = new.user_id and p.item_id = new.companion_pet
      and i.kind = 'pet' and i.available
  ) then
    raise exception 'pet not owned or not available' using errcode = '42501';
  end if;
  return new;
end;
$$;

create trigger profiles_companion_is_owned
  before insert or update of companion_pet on public.profiles
  for each row execute function public.profile_companion_is_owned();

revoke execute on function public.profile_companion_is_owned from public, anon, authenticated;
grant update (companion_pet) on public.profiles to authenticated;
