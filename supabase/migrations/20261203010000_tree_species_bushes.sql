-- Flower and mushroom bushes are planted like trees (design/game/companion-pet.md §3.4).
-- A new enum value can only be used once the transaction that added it has committed, so
-- the values get their own migration; nothing in this file uses them.
alter type public.tree_species add value if not exists 'flower';
alter type public.tree_species add value if not exists 'mushroom';
