-- Función mínima para el ping de .github/workflows/supabase-keepalive.yml.
-- Hace una consulta real (cuenta como actividad) sin exponer ningún dato.
create or replace function public.ping()
returns integer
language sql stable set search_path = ''
as $$ select 1 $$;

revoke execute on function public.ping() from public;
grant execute on function public.ping() to anon, authenticated;
