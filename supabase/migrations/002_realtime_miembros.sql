-- Avisa en tiempo real cuando tu pareja se une al espacio
-- (la app refresca sola y te muestra su nombre sin cerrar y abrir).
alter publication supabase_realtime add table public.space_members;
