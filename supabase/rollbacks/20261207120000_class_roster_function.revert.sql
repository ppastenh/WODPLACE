-- Reversa de 20261207120000_class_roster_function.sql. Se corre SOLO a mano, en el SQL Editor de Supabase, con el OK de Pía.
-- Solo borra la función nueva; no toca tablas ni políticas. Después de correrla, el panel (si ya usa la función) vuelve a mostrar "?"
-- a los coaches sin members_view: revertir también el cambio del panel.
begin;
drop function if exists public.class_roster(text[]);
commit;
