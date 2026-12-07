-- Run once in the existing database's SQL editor.
-- Lets signed-in administrators list, add and remove fellow administrators.

create or replace function public.admin_list_admins()
returns table (user_id uuid, email text, added_at timestamptz)
language plpgsql stable security definer set search_path = public as $$
begin
  if not public.has_role(auth.uid(), 'admin') then raise exception 'Forbidden: admin role required'; end if;
  return query
    select u.id, u.email::text, r.created_at
    from public.user_roles r join auth.users u on u.id = r.user_id
    where r.role = 'admin' order by r.created_at;
end $$;

create or replace function public.admin_grant_admin(_email text)
returns void language plpgsql security definer set search_path = public as $$
declare _uid uuid;
begin
  if not public.has_role(auth.uid(), 'admin') then raise exception 'Forbidden: admin role required'; end if;
  select id into _uid from auth.users where lower(email) = lower(trim(_email)) limit 1;
  if _uid is null then raise exception 'No account exists with that email yet.'; end if;
  insert into public.user_roles (user_id, role) values (_uid, 'admin') on conflict (user_id, role) do nothing;
end $$;

create or replace function public.admin_revoke_admin(_user_id uuid)
returns void language plpgsql security definer set search_path = public as $$
begin
  if not public.has_role(auth.uid(), 'admin') then raise exception 'Forbidden: admin role required'; end if;
  if _user_id = auth.uid() then raise exception 'You cannot remove your own administrator access.'; end if;
  delete from public.user_roles where user_id = _user_id and role = 'admin';
end $$;

revoke execute on function public.admin_list_admins() from public, anon;
revoke execute on function public.admin_grant_admin(text) from public, anon;
revoke execute on function public.admin_revoke_admin(uuid) from public, anon;
grant execute on function public.admin_list_admins() to authenticated;
grant execute on function public.admin_grant_admin(text) to authenticated;
grant execute on function public.admin_revoke_admin(uuid) to authenticated;
