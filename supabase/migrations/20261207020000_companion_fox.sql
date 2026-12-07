-- Companion pet T3 (companion-pet spec §3.2, §12.4): the fox has its rigged model now, so it
-- goes on sale. Minh dropped the bunny on 2026-12-07; it was never on sale, so nobody owns
-- it and the item can simply go.
update public.shop_items
set available = true
where id = 'pet-fox';

delete from public.shop_items
where id = 'pet-bunny';
