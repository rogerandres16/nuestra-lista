-- El proyecto se creó con "Grant API access to new tables automatically" APAGADO (más seguro).
-- Por eso los permisos se dan explícitamente y SOLO a usuarios con sesión (rol authenticated).
-- El rol anon (sin sesión) no puede tocar ninguna tabla. Las filas que ve cada quien las sigue
-- decidiendo RLS (sección 6 de 001).

grant usage on schema public to authenticated;

-- Supabase da permisos por defecto (incluso TRUNCATE) a anon y authenticated: se quitan todos
-- y se vuelven a dar solo los que la app usa.
revoke all on all tables in schema public from anon;
revoke all on all tables in schema public from authenticated;

grant select, update                 on public.profiles          to authenticated;
grant select, update, delete         on public.spaces            to authenticated;
grant select, delete                 on public.space_members     to authenticated;
grant select, insert, update, delete on public.wishes            to authenticated;
grant select, insert, update, delete on public.wish_reservations to authenticated;
grant select, insert, update, delete on public.preferences       to authenticated;

-- Funciones que usan las políticas RLS (se evalúan con el rol del usuario).
grant execute on function public.is_space_member(uuid)   to authenticated;
grant execute on function public.shares_space_with(uuid) to authenticated;
grant execute on function public.can_reserve_wish(uuid)  to authenticated;
