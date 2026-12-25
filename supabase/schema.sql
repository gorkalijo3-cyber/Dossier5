create table public.profiles(
  id uuid primary key references auth.users on delete cascade,
  email text, alias text not null default 'Agente' check(char_length(alias) between 1 and 24),
  avatar text not null default 'red' check(avatar in('red','blue','civ')),
  is_admin boolean not null default false, blocked boolean not null default false,
  created_at timestamptz not null default now());
create table public.games(
  id bigint generated always as identity primary key,
  user_id uuid not null default auth.uid() references public.profiles on delete cascade,
  seed text not null check(seed ~ '^[A-Z]{4}$'), winner text not null check(winner in('red','blue')),
  won boolean not null, created_at timestamptz not null default now());
create table public.words(word text primary key check(word ~ '^[a-záéíóúüñ]{2,14}$'), active boolean not null default true);

create function public.on_signup() returns trigger language plpgsql security definer set search_path='' as $$
begin insert into public.profiles(id,email) values(new.id,new.email); return new; end $$;
create trigger on_signup after insert on auth.users for each row execute function public.on_signup();
create function public.is_admin() returns boolean language sql stable security definer set search_path='' as $$
  select exists(select 1 from public.profiles where id=auth.uid() and is_admin and not blocked) $$;
create function public.is_active() returns boolean language sql stable security definer set search_path='' as $$
  select exists(select 1 from public.profiles where id=auth.uid() and not blocked) $$;
create function public.set_blocked(target uuid, value boolean) returns void language plpgsql security definer set search_path='' as $$
begin
  if not public.is_admin() or target=auth.uid() then raise exception 'no autorizado'; end if;
  update public.profiles set blocked=value where id=target;
end $$;

alter table public.profiles enable row level security;
alter table public.games enable row level security;
alter table public.words enable row level security;
revoke all on public.profiles, public.games, public.words from anon, authenticated;
grant select on public.profiles to authenticated;
grant update(alias,avatar) on public.profiles to authenticated;
grant select, insert on public.games to authenticated;
grant select on public.words to anon, authenticated;
grant insert, update on public.words to authenticated;
create policy p_read on public.profiles for select using(id=auth.uid() or public.is_admin());
create policy p_edit on public.profiles for update using(id=auth.uid() and not blocked) with check(id=auth.uid());
create policy g_read on public.games for select using(user_id=auth.uid() or public.is_admin());
create policy g_add on public.games for insert with check(user_id=auth.uid() and public.is_active());
create policy w_read on public.words for select using(true);
create policy w_add on public.words for insert with check(public.is_admin());
create policy w_edit on public.words for update using(public.is_admin()) with check(public.is_admin());
