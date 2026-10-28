begin;
insert into auth.users(id,email,email_confirmed_at,is_anonymous,aud,role) values
('fa000000-0000-4000-8000-000000000001','lakshnagori1508@gmail.com',now(),false,'authenticated','authenticated'),
('fa000000-0000-4000-8000-000000000002','rls-test@example.invalid',now(),false,'authenticated','authenticated'),
('fa000000-0000-4000-8000-000000000003','other-test@example.invalid',now(),false,'authenticated','authenticated');
select set_config('request.jwt.claim.sub','fa000000-0000-4000-8000-000000000001',true);
set local role authenticated;
do $$ begin if not public.is_shop_admin() then raise exception 'Verified admin denied';end if;end $$;
insert into public.shop_products(id,name,category,material,purity,source,published,images,variants) values('fb000000-0000-4000-8000-000000000001','Rollback-only access test','Rings','Gold','22K Gold','bombay',true,'[{"src":"https://example.invalid/test.jpg"}]','[{"id":"size14","label":"Size 14","weight":2,"metalRate":100,"making":50,"stones":10,"taxPercent":3}]');
do $$ declare p jsonb;begin select payload into p from public.storefront_products where id='fb000000-0000-4000-8000-000000000001';if p is null or p::text like '%bombay%' or (p->>'price')::numeric<>267.8 then raise exception 'Projection or pricing failed';end if;end $$;
reset role;
select set_config('request.jwt.claim.sub','fa000000-0000-4000-8000-000000000002',true);
set local role authenticated;
do $$ begin
 if public.is_shop_admin() then raise exception 'Customer has admin role';end if;
 if exists(select 1 from public.shop_products) then raise exception 'Private products visible';end if;
 begin insert into public.shop_taxonomy(kind,name) values('category','Unauthorized');raise exception 'Customer edited taxonomy';exception when insufficient_privilege then null;end;
 begin insert into public.storefront_products(id,payload) values(gen_random_uuid(),'{}');raise exception 'Customer forged public product';exception when insufficient_privilege then null;end;
 begin insert into public.shop_orders(user_id,items,address,total,payment_status) values(auth.uid(),'[]','{}',1,'paid');raise exception 'Customer forged paid order';exception when insufficient_privilege then null;end;
 begin insert into public.customer_profiles(user_id,preferred_name) values('fa000000-0000-4000-8000-000000000003','Other');raise exception 'Customer modified other profile';exception when insufficient_privilege then null;end;
end $$;
insert into public.customer_profiles(user_id,preferred_name) values(auth.uid(),'Rollback Test');
insert into public.shop_appointments(user_id,preferred_date,kind,reason) values(auth.uid(),current_date+1,'Store visit','Rollback-only test');
reset role;
select set_config('request.jwt.claim.sub','fa000000-0000-4000-8000-000000000003',true);
set local role authenticated;
do $$ begin if exists(select 1 from public.customer_profiles) or exists(select 1 from public.shop_appointments) then raise exception 'Other customer data leaked';end if;end $$;
reset role;
set local role anon;
do $$ begin
 if not exists(select 1 from public.storefront_products where id='fb000000-0000-4000-8000-000000000001') then raise exception 'Public catalogue unavailable';end if;
 begin perform * from public.shop_products;raise exception 'Anonymous private read';exception when insufficient_privilege then null;end;
end $$;
reset role;
rollback;
select 'PASS: admin access, customer isolation, public projection, server price calculation and payment-write rejection. Test records rolled back.' as result;
