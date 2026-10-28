create schema if not exists private;
revoke all on schema private from public, anon;
grant usage on schema private to authenticated;
create table private.shop_admin_emails(email text primary key check (email = lower(email)));
alter table private.shop_admin_emails enable row level security;
revoke all on private.shop_admin_emails from public, anon, authenticated;
insert into private.shop_admin_emails(email) values ('lakshnagori1508@gmail.com'),('jinderkothari@gmail.com');
create function private.is_shop_admin() returns boolean
language sql stable security definer set search_path = ''
as $$
select auth.uid() is not null and exists (
select 1 from auth.users u join private.shop_admin_emails a on a.email = lower(u.email)
where u.id = auth.uid() and u.email_confirmed_at is not null and not u.is_anonymous
);
$$;
revoke all on function private.is_shop_admin() from public, anon;
grant execute on function private.is_shop_admin() to authenticated;
create function public.is_shop_admin() returns boolean
language sql stable security invoker set search_path = ''
as $$ select private.is_shop_admin(); $$;
revoke all on function public.is_shop_admin() from public, anon;
grant execute on function public.is_shop_admin() to authenticated;
