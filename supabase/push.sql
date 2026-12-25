create table public.push_subs(endpoint text primary key, user_id uuid not null references public.profiles on delete cascade, sub jsonb not null);
alter table public.push_subs enable row level security;
revoke all on public.push_subs from anon, authenticated;
grant select, delete on public.push_subs to authenticated;
grant select, delete on public.push_subs to service_role;
create policy s_read on public.push_subs for select using(user_id=auth.uid());
create policy s_del on public.push_subs for delete using(user_id=auth.uid());
create function public.save_sub(sub jsonb) returns void language plpgsql security definer set search_path='' as $$
begin
  if not public.is_active() then raise exception 'no autorizado'; end if;
  insert into public.push_subs values(sub->>'endpoint',auth.uid(),sub)
  on conflict(endpoint) do update set user_id=auth.uid(), sub=excluded.sub;
end $$;
