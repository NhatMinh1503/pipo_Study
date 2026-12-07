-- Flower and mushroom bushes have their 3D models and Pomodoro art now
-- (companion-pet spec §3.4, task T2): put both seeds on sale.
update public.shop_items
set available = true
where id in ('seed-flower', 'seed-mushroom');
