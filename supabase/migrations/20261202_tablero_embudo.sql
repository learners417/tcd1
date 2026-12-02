-- Tablero del embudo: una sola fila con la pagina y los datos. Solo la lee el dueño.
-- La escribe scripts/subir-tablero.mjs con la service role (que no pasa por RLS).
create table if not exists public.tablero_embudo (
  id text primary key default 'tcd',
  pagina text not null,
  datos jsonb not null,
  actualizado timestamptz not null default now()
);
alter table public.tablero_embudo enable row level security;
create policy tablero_embudo_solo_dueno on public.tablero_embudo for select to authenticated
  using (exists (select 1 from public.profiles
                 where id = auth.uid() and rol = 'admin' and coalesce(admin_rol, 'owner') = 'owner'));
