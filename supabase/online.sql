create table public.rooms(code text primary key, state jsonb not null, version int not null default 0, updated_at timestamptz not null default now());
create table public.reminders(user_id uuid not null default auth.uid() references public.profiles on delete cascade,
  kind text not null, msg text not null check(char_length(msg)<=160), due timestamptz not null, primary key(user_id,kind));
alter table public.rooms enable row level security;  -- solo el servidor: la clave nunca llega a los operativos
alter table public.reminders enable row level security;
revoke all on public.rooms, public.reminders from anon, authenticated;
grant select,insert,update,delete on public.reminders to authenticated;
grant all on public.rooms, public.reminders to service_role;
grant select on public.profiles to service_role;
grant insert on public.games to service_role;
create policy r_own on public.reminders for all using(user_id=auth.uid()) with check(user_id=auth.uid() and kind='local');
