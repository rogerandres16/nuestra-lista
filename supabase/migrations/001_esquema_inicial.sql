-- =====================================================================
--  Lista de deseos compartida — esquema inicial (Supabase / Postgres)
--  Ejecutar completo en: Supabase Dashboard > SQL Editor
-- =====================================================================
--  Decisiones clave:
--  * Cada deseo tiene un autor (author_id) = dueño del deseo.
--  * MODO SORPRESA: la reserva vive en una tabla aparte (wish_reservations).
--    RLS filtra filas, no columnas; por eso no basta con "ocultar" una
--    columna de wishes. El autor del deseo literalmente no puede leer
--    ninguna fila de reserva sobre sus propios deseos (ni por Realtime).
--  * Un espacio = la pareja. Máximo 2 miembros, entrada con código.
-- =====================================================================


-- ---------------------------------------------------------------------
-- 1. Tipos
-- ---------------------------------------------------------------------
create type public.wish_category as enum ('necesario', 'importante', 'capricho');
create type public.reservation_status as enum ('reservado', 'comprado');


-- ---------------------------------------------------------------------
-- 2. Tablas
-- ---------------------------------------------------------------------

-- Perfil público de cada usuario (se crea solo al registrarse, ver trigger)
create table public.profiles (
  id           uuid primary key references auth.users (id) on delete cascade,
  display_name text not null check (char_length(display_name) between 1 and 40),
  avatar_url   text,
  created_at   timestamptz not null default now()
);

-- El espacio compartido de la pareja
create table public.spaces (
  id          uuid primary key default gen_random_uuid(),
  name        text not null default 'Nuestra lista' check (char_length(name) between 1 and 60),
  invite_code text not null unique
              default upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 8)),
  created_by  uuid not null references public.profiles (id) on delete cascade,
  created_at  timestamptz not null default now()
);

create table public.space_members (
  space_id  uuid not null references public.spaces (id) on delete cascade,
  user_id   uuid not null references public.profiles (id) on delete cascade,
  joined_at timestamptz not null default now(),
  primary key (space_id, user_id)
);
create index space_members_user_idx on public.space_members (user_id);

-- Los deseos. El autor es el dueño y se muestra en la interfaz.
create table public.wishes (
  id             uuid primary key default gen_random_uuid(),
  space_id       uuid not null references public.spaces (id) on delete cascade,
  author_id      uuid not null references public.profiles (id) on delete cascade,
  title          text not null check (char_length(title) between 1 and 80),
  description    text check (char_length(description) <= 500),   -- para qué / por qué lo quiere
  category       public.wish_category not null default 'importante',
  image_path     text,                                            -- ruta dentro del bucket wish-images
  url            text,                                            -- link de la tienda (opcional)
  price_estimate numeric(12, 0) check (price_estimate >= 0),      -- COP, sin decimales
  received_at    timestamptz,                                     -- el AUTOR marca "ya lo tengo" (visible a ambos)
  created_at     timestamptz not null default now(),
  updated_at     timestamptz not null default now()
);
create index wishes_space_idx  on public.wishes (space_id, created_at desc);
create index wishes_author_idx on public.wishes (author_id);

-- MODO SORPRESA: quién reservó / compró un deseo. Invisible para el autor del deseo.
create table public.wish_reservations (
  wish_id     uuid primary key references public.wishes (id) on delete cascade,  -- 1 reserva por deseo
  reserved_by uuid not null references public.profiles (id) on delete cascade,
  status      public.reservation_status not null default 'reservado',
  note        text check (char_length(note) <= 300),   -- nota privada del que regala ("pedirlo en talla M")
  reserved_at timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);
create index wish_reservations_by_idx on public.wish_reservations (reserved_by);

-- Gustos / referencias: "a ella le gusta tal", tallas, colores, marcas...
create table public.preferences (
  id            uuid primary key default gen_random_uuid(),
  space_id      uuid not null references public.spaces (id) on delete cascade,
  about_user_id uuid not null references public.profiles (id) on delete cascade,  -- de quién es el gusto
  author_id     uuid not null references public.profiles (id) on delete cascade,  -- quién lo escribió
  topic         text not null check (char_length(topic) between 1 and 40),        -- "Talla", "Color", "Comida"...
  note          text not null check (char_length(note) between 1 and 300),
  image_path    text,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);
create index preferences_space_idx on public.preferences (space_id, about_user_id);


-- ---------------------------------------------------------------------
-- 3. Funciones auxiliares
--    security definer + search_path vacío: consultan space_members sin
--    disparar RLS recursivo (una policy de space_members que consulta
--    space_members entraría en bucle).
-- ---------------------------------------------------------------------
create or replace function public.is_space_member(p_space_id uuid)
returns boolean
language sql stable security definer set search_path = ''
as $$
  select exists (
    select 1 from public.space_members
    where space_id = p_space_id and user_id = auth.uid()
  );
$$;

create or replace function public.shares_space_with(p_user_id uuid)
returns boolean
language sql stable security definer set search_path = ''
as $$
  select exists (
    select 1
    from public.space_members a
    join public.space_members b on b.space_id = a.space_id
    where a.user_id = auth.uid() and b.user_id = p_user_id
  );
$$;

-- ¿El usuario actual puede ver/crear reservas sobre este deseo?
-- Sí, si es miembro del espacio Y NO es el autor del deseo.
create or replace function public.can_reserve_wish(p_wish_id uuid)
returns boolean
language sql stable security definer set search_path = ''
as $$
  select exists (
    select 1 from public.wishes w
    where w.id = p_wish_id
      and w.author_id <> auth.uid()
      and public.is_space_member(w.space_id)
  );
$$;


-- ---------------------------------------------------------------------
-- 4. Triggers
-- ---------------------------------------------------------------------

-- 4a. Crear el perfil automáticamente al registrarse.
--     El cliente manda display_name en options.data del signUp / signInWithOtp.
create or replace function public.handle_new_user()
returns trigger
language plpgsql security definer set search_path = ''
as $$
begin
  insert into public.profiles (id, display_name)
  values (
    new.id,
    coalesce(nullif(trim(new.raw_user_meta_data ->> 'display_name'), ''),
             split_part(new.email, '@', 1))
  );
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- 4b. updated_at automático
create or replace function public.touch_updated_at()
returns trigger
language plpgsql set search_path = ''
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

create trigger wishes_touch       before update on public.wishes
  for each row execute function public.touch_updated_at();
create trigger reservations_touch before update on public.wish_reservations
  for each row execute function public.touch_updated_at();
create trigger preferences_touch  before update on public.preferences
  for each row execute function public.touch_updated_at();

-- 4c. Campos que no se pueden cambiar después de creados
--     (evita mover un deseo a otro espacio o cambiarle el autor).
create or replace function public.lock_wish_ownership()
returns trigger
language plpgsql set search_path = ''
as $$
begin
  if new.author_id <> old.author_id or new.space_id <> old.space_id then
    raise exception 'No se puede cambiar el autor ni el espacio de un deseo';
  end if;
  return new;
end;
$$;

create trigger wishes_lock_ownership before update on public.wishes
  for each row execute function public.lock_wish_ownership();


-- ---------------------------------------------------------------------
-- 5. RPCs (crear espacio / unirse con código)
--    Van como funciones porque necesitan saltarse RLS de forma controlada:
--    para unirse hay que leer un espacio del que todavía NO eres miembro.
-- ---------------------------------------------------------------------
create or replace function public.create_space(p_name text default 'Nuestra lista')
returns public.spaces
language plpgsql security definer set search_path = ''
as $$
declare
  v_space public.spaces;
begin
  if auth.uid() is null then
    raise exception 'No autenticado';
  end if;

  insert into public.spaces (name, created_by)
  values (coalesce(nullif(trim(p_name), ''), 'Nuestra lista'), auth.uid())
  returning * into v_space;

  insert into public.space_members (space_id, user_id)
  values (v_space.id, auth.uid());

  return v_space;
end;
$$;

create or replace function public.join_space(p_invite_code text)
returns public.spaces
language plpgsql security definer set search_path = ''
as $$
declare
  v_space   public.spaces;
  v_members int;
begin
  if auth.uid() is null then
    raise exception 'No autenticado';
  end if;

  select * into v_space
  from public.spaces
  where invite_code = upper(trim(p_invite_code))
  for update;                       -- bloquea el espacio: evita que 2 personas entren a la vez y queden 3

  if not found then
    raise exception 'Código de invitación inválido';
  end if;

  if exists (select 1 from public.space_members
             where space_id = v_space.id and user_id = auth.uid()) then
    return v_space;                 -- ya era miembro: idempotente
  end if;

  select count(*) into v_members
  from public.space_members where space_id = v_space.id;

  if v_members >= 2 then
    raise exception 'Este espacio ya está completo';
  end if;

  insert into public.space_members (space_id, user_id)
  values (v_space.id, auth.uid());

  return v_space;
end;
$$;

revoke execute on function public.create_space(text) from public, anon;
revoke execute on function public.join_space(text)   from public, anon;
grant  execute on function public.create_space(text) to authenticated;
grant  execute on function public.join_space(text)   to authenticated;


-- ---------------------------------------------------------------------
-- 6. Row Level Security
-- ---------------------------------------------------------------------
alter table public.profiles          enable row level security;
alter table public.spaces            enable row level security;
alter table public.space_members     enable row level security;
alter table public.wishes            enable row level security;
alter table public.wish_reservations enable row level security;
alter table public.preferences       enable row level security;

-- profiles: me veo a mí y a quien comparte espacio conmigo
create policy "profiles_select" on public.profiles for select to authenticated
  using (id = auth.uid() or public.shares_space_with(id));
create policy "profiles_update" on public.profiles for update to authenticated
  using (id = auth.uid()) with check (id = auth.uid());

-- spaces: solo miembros. Crear = RPC create_space (no hay policy de insert).
create policy "spaces_select" on public.spaces for select to authenticated
  using (public.is_space_member(id));
create policy "spaces_update" on public.spaces for update to authenticated
  using (public.is_space_member(id)) with check (public.is_space_member(id));
create policy "spaces_delete" on public.spaces for delete to authenticated
  using (created_by = auth.uid());

-- space_members: ver a los del mismo espacio; salirse uno mismo. Entrar = RPC join_space.
create policy "members_select" on public.space_members for select to authenticated
  using (public.is_space_member(space_id));
create policy "members_delete_self" on public.space_members for delete to authenticated
  using (user_id = auth.uid());

-- wishes: ambos ven todo; cada quien crea/edita/borra SOLO los suyos
create policy "wishes_select" on public.wishes for select to authenticated
  using (public.is_space_member(space_id));
create policy "wishes_insert" on public.wishes for insert to authenticated
  with check (author_id = auth.uid() and public.is_space_member(space_id));
create policy "wishes_update" on public.wishes for update to authenticated
  using (author_id = auth.uid()) with check (author_id = auth.uid());
create policy "wishes_delete" on public.wishes for delete to authenticated
  using (author_id = auth.uid());

-- wish_reservations: EL CORAZÓN DEL MODO SORPRESA
-- Solo existe para quien NO es autor del deseo.
create policy "reservations_select" on public.wish_reservations for select to authenticated
  using (public.can_reserve_wish(wish_id));
create policy "reservations_insert" on public.wish_reservations for insert to authenticated
  with check (reserved_by = auth.uid() and public.can_reserve_wish(wish_id));
create policy "reservations_update" on public.wish_reservations for update to authenticated
  using (reserved_by = auth.uid()) with check (reserved_by = auth.uid());
create policy "reservations_delete" on public.wish_reservations for delete to authenticated
  using (reserved_by = auth.uid());

-- preferences: ambos ven; cualquiera escribe sobre cualquiera del espacio; solo el autor edita/borra
create policy "preferences_select" on public.preferences for select to authenticated
  using (public.is_space_member(space_id));
create policy "preferences_insert" on public.preferences for insert to authenticated
  with check (
    author_id = auth.uid()
    and public.is_space_member(space_id)
    and exists (select 1 from public.space_members m
                where m.space_id = preferences.space_id and m.user_id = preferences.about_user_id)
  );
create policy "preferences_update" on public.preferences for update to authenticated
  using (author_id = auth.uid()) with check (author_id = auth.uid());
create policy "preferences_delete" on public.preferences for delete to authenticated
  using (author_id = auth.uid());


-- ---------------------------------------------------------------------
-- 7. Storage: bucket privado para imágenes
--    Ruta obligatoria de cada archivo:  {space_id}/{uuid}.jpg
--    El primer segmento de la ruta decide quién puede verlo.
-- ---------------------------------------------------------------------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('wish-images', 'wish-images', false, 2097152,            -- 2 MB máx.
        array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do nothing;

create policy "wish_images_select" on storage.objects for select to authenticated
  using (bucket_id = 'wish-images'
         and public.is_space_member(((storage.foldername(name))[1])::uuid));
create policy "wish_images_insert" on storage.objects for insert to authenticated
  with check (bucket_id = 'wish-images'
              and public.is_space_member(((storage.foldername(name))[1])::uuid));
create policy "wish_images_delete" on storage.objects for delete to authenticated
  using (bucket_id = 'wish-images'
         and public.is_space_member(((storage.foldername(name))[1])::uuid));


-- ---------------------------------------------------------------------
-- 8. Realtime (respeta RLS: el autor nunca recibe eventos de sus reservas)
-- ---------------------------------------------------------------------
alter publication supabase_realtime add table public.wishes;
alter publication supabase_realtime add table public.wish_reservations;
alter publication supabase_realtime add table public.preferences;
