-- ══════════════════════════════════════════════════════════════════
-- EL TABLERO DE CADA CLIENTE
--
-- Una fila por cliente (o socia). Lo escriben dos manos distintas:
--   · El dueño, desde Admin › El Negocio › Clientes: quién es, qué cuenta de
--     Meta y qué subcuenta de GHL mirar, sus metas y la próxima acción.
--   · La tarea diaria `/api/cron/tablero-clientes`, con la service role:
--     `datos`, `fallas` y `actualizado`. Nadie los escribe a mano.
--
-- Leen: todos los admins. Escribe: solo el dueño (owner).
-- Los clientes no ven esta tabla. Ninguna llave vive acá: los tokens de Meta
-- y GHL están solo en las variables de entorno de Vercel.
-- ══════════════════════════════════════════════════════════════════

create table if not exists public.tablero_clientes (
  slug            text primary key check (slug ~ '^[a-z0-9-]+$'),
  nombre          text not null,
  marca           text,
  relacion        text not null default 'cliente' check (relacion in ('cliente', 'socia')),
  servicio        text,
  meta_cuenta     text check (meta_cuenta is null or meta_cuenta ~ '^[0-9]+$'),
  ghl_location    text,
  metas           jsonb not null default '{}'::jsonb,
  proxima_accion  text,
  activo          boolean not null default true,
  orden           smallint not null default 100,
  datos           jsonb,
  fallas          jsonb not null default '[]'::jsonb,
  actualizado     timestamptz,
  creado          timestamptz not null default now()
);

comment on table public.tablero_clientes is
  'El tablero de cada cliente: qué mirar (Meta, GHL), sus metas y lo que la tarea diaria trajo. Leen admins, escribe el dueño.';
comment on column public.tablero_clientes.metas is
  'Metas del cliente: { ventas_mes, cobrado_mes, agendas_semana, costo_agenda_max, precio }. Todas opcionales.';
comment on column public.tablero_clientes.datos is
  'Lo que trajo la última corrida: meta (7 y 30 días, campañas, anuncios) y ghl (contactos, agendas, asistencias, oportunidades, cobrado).';

alter table public.tablero_clientes enable row level security;

drop policy if exists tablero_clientes_admins_leen on public.tablero_clientes;
create policy tablero_clientes_admins_leen on public.tablero_clientes
  for select to authenticated
  using (exists (select 1 from public.profiles where id = auth.uid() and rol = 'admin'));

drop policy if exists tablero_clientes_dueno_escribe on public.tablero_clientes;
create policy tablero_clientes_dueno_escribe on public.tablero_clientes
  for all to authenticated
  using (exists (select 1 from public.profiles
                 where id = auth.uid() and rol = 'admin' and coalesce(admin_rol, 'owner') = 'owner'))
  with check (exists (select 1 from public.profiles
                 where id = auth.uid() and rol = 'admin' and coalesce(admin_rol, 'owner') = 'owner'));

-- Lo que escribe la tarea diaria no se toca desde el navegador, aunque el
-- dueño pueda editar la fila: `datos`, `fallas` y `actualizado` son de la
-- service role. (Un revoke por columna no le gana al permiso de la tabla
-- entera: por eso se quita todo y se devuelve columna por columna.)
revoke insert, update on public.tablero_clientes from authenticated, anon;
grant insert (slug, nombre, marca, relacion, servicio, meta_cuenta, ghl_location,
              metas, proxima_accion, activo, orden)
  on public.tablero_clientes to authenticated;
grant update (nombre, marca, relacion, servicio, meta_cuenta, ghl_location,
              metas, proxima_accion, activo, orden)
  on public.tablero_clientes to authenticated;

create index if not exists idx_tablero_clientes_orden on public.tablero_clientes(activo, orden);
