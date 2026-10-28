-- Shubham only. No LKJ records or policies are imported.
create table public.shop_taxonomy (
 id uuid primary key default gen_random_uuid(), kind text not null check(kind in ('category','occasion','collection')),
 name text not null check(length(trim(name)) between 1 and 80), image_url text not null default '', unique(kind,name));
create table public.shop_products (
 id uuid primary key default gen_random_uuid(), name text not null check(length(trim(name)) between 1 and 120),
 category text not null, occasion text not null default '', collection text not null default '',
 material text not null check(material in ('Gold','Silver','Diamonds','Lab-Grown Diamonds','Pearls','Platinum')),
 purity text not null, description text not null default '', source text not null check(source in ('hyderabad','bombay')),
 published boolean not null default false, images jsonb not null default '[]', variants jsonb not null default '[]',
 created_at timestamptz not null default now(), updated_at timestamptz not null default now(),
 check(jsonb_typeof(images)='array' and jsonb_array_length(images)<=10),
 check(jsonb_typeof(variants)='array' and jsonb_array_length(variants)<=50));
create table public.storefront_products (id uuid primary key references public.shop_products(id) on delete cascade, payload jsonb not null);
create table public.shop_settings(id integer primary key default 1 check(id=1), policies jsonb not null default '{}', shipping_below_10g numeric check(shipping_below_10g>=0), updated_at timestamptz not null default now());
insert into public.shop_settings(id) values(1);
create table public.customer_profiles(user_id uuid primary key references auth.users(id) on delete cascade, preferred_name text not null check(length(trim(preferred_name)) between 1 and 80), address jsonb not null default '{}', favourites jsonb not null default '[]');
create table public.shop_appointments(id uuid primary key default gen_random_uuid(), user_id uuid not null default auth.uid() references auth.users(id) on delete cascade, preferred_date date not null, kind text not null check(kind in ('Store visit','Video consultation')), reason text not null check(length(reason)<=1000), status text not null default 'Requested' check(status in ('Requested','Confirmed','Completed','Cancelled')), shop_note text not null default '', created_at timestamptz not null default now());
create index on public.shop_appointments(user_id,created_at desc);
create table public.shop_orders(id uuid primary key default gen_random_uuid(), user_id uuid not null references auth.users(id), items jsonb not null, address jsonb not null, total numeric not null check(total>=0), payment_status text not null check(payment_status in ('paid','refunded')), status text not null default 'Confirmed' check(status in ('Confirmed','Being prepared','Dispatched','Delivered','Cancelled')), tracking_url text not null default '', shop_note text not null default '', created_at timestamptz not null default now());
create index on public.shop_orders(user_id,created_at desc);
-- These rows may only be created by a future trusted payment-webhook service.
create function private.project_product() returns trigger language plpgsql security definer set search_path='' as $$
declare v jsonb; variant_rows jsonb='[]'; amount numeric; wt numeric; rate numeric; making numeric; stones numeric; tax numeric; ids text[]='{}';
begin
 new.updated_at=now();
 for v in select value from jsonb_array_elements(new.variants) loop
  if coalesce(v->>'id','')='' or (v->>'id')=any(ids) or coalesce(v->>'label','')='' then raise exception 'Each option needs a unique ID and label'; end if;
  ids=array_append(ids,v->>'id');
  wt=(v->>'weight')::numeric;rate=(v->>'metalRate')::numeric;making=(v->>'making')::numeric;stones=(v->>'stones')::numeric;tax=(v->>'taxPercent')::numeric;
  if wt is null or rate is null or making is null or stones is null or tax is null or wt<=0 or rate<0 or making<0 or stones<0 or tax<0 or tax>100 then raise exception 'Invalid price components'; end if;
  amount=round((wt*rate+making+stones)*(1+tax/100),2);
  variant_rows=variant_rows||jsonb_build_array(jsonb_build_object('id',v->>'id','label',v->>'label','weight',wt,'price',amount,'breakdown',jsonb_build_object('metalRate',rate,'metal',round(wt*rate,2),'making',making,'stones',stones,'taxPercent',tax,'tax',round((wt*rate+making+stones)*tax/100,2))));
 end loop;
 if new.published and (jsonb_array_length(new.images)=0 or jsonb_array_length(variant_rows)=0 or trim(new.category)='') then raise exception 'Add photos, category and a priced option before publishing';end if;
 if new.published then
  insert into public.storefront_products(id,payload) values(new.id,jsonb_build_object('id',new.id,'name',new.name,'cat',new.category,'occasion',new.occasion,'collection',new.collection,'material',new.material,'purity',new.purity,'desc',new.description,'images',new.images,'variants',variant_rows,'weight',(variant_rows->0->>'weight')::numeric,'price',(variant_rows->0->>'price')::numeric,'breakdown',variant_rows->0->'breakdown','delivery',case when new.source='hyderabad' then jsonb_build_object('minDays',3,'maxDays',5,'hyderabadOnly',true) else jsonb_build_object('minDays',10,'maxDays',15,'hyderabadOnly',false) end,'sample',false,'createdAt',new.created_at)) on conflict(id) do update set payload=excluded.payload;
 else delete from public.storefront_products where id=new.id;end if;
 return new;
end $$;
revoke all on function private.project_product() from public,anon,authenticated;
-- AFTER allows the projection's FK to see the source row.
create trigger publish_product after insert or update on public.shop_products for each row execute function private.project_product();

alter table public.shop_taxonomy enable row level security;
alter table public.shop_products enable row level security;
alter table public.storefront_products enable row level security;
alter table public.shop_settings enable row level security;
alter table public.customer_profiles enable row level security;
alter table public.shop_appointments enable row level security;
alter table public.shop_orders enable row level security;
revoke all on public.shop_taxonomy,public.shop_products,public.storefront_products,public.shop_settings,public.customer_profiles,public.shop_appointments,public.shop_orders from anon,authenticated;
grant select on public.shop_taxonomy,public.storefront_products,public.shop_settings to anon,authenticated;
grant select,insert,update,delete on public.shop_taxonomy,public.shop_products to authenticated;
grant update on public.shop_settings to authenticated;
grant select,insert,update on public.customer_profiles to authenticated;
grant select,insert on public.shop_appointments to authenticated;
grant update(status,shop_note) on public.shop_appointments to authenticated;
grant select on public.shop_orders to authenticated;
grant update(status,tracking_url,shop_note) on public.shop_orders to authenticated;
create policy taxonomy_read on public.shop_taxonomy for select to anon,authenticated using(true);
create policy taxonomy_admin on public.shop_taxonomy for all to authenticated using((select private.is_shop_admin())) with check((select private.is_shop_admin()));
create policy products_admin on public.shop_products for all to authenticated using((select private.is_shop_admin())) with check((select private.is_shop_admin()));
create policy storefront_read on public.storefront_products for select to anon,authenticated using(true);
create policy settings_read on public.shop_settings for select to anon,authenticated using(true);
create policy settings_admin on public.shop_settings for update to authenticated using((select private.is_shop_admin())) with check((select private.is_shop_admin()));
create policy profile_owner on public.customer_profiles for all to authenticated using(user_id=(select auth.uid())) with check(user_id=(select auth.uid()));
create policy appointments_read on public.shop_appointments for select to authenticated using(user_id=(select auth.uid()) or (select private.is_shop_admin()));
create policy appointments_create on public.shop_appointments for insert to authenticated with check(user_id=(select auth.uid()) and status='Requested' and shop_note='' and preferred_date>=current_date);
create policy appointments_admin on public.shop_appointments for update to authenticated using((select private.is_shop_admin())) with check((select private.is_shop_admin()));
create policy orders_read on public.shop_orders for select to authenticated using(user_id=(select auth.uid()) or (select private.is_shop_admin()));
create policy orders_admin on public.shop_orders for update to authenticated using((select private.is_shop_admin())) with check((select private.is_shop_admin()));
insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types) values('jewellery','jewellery',true,10485760,array['image/jpeg','image/png','image/webp']);
create policy jewellery_admin_select on storage.objects for select to authenticated using(bucket_id='jewellery' and (select private.is_shop_admin()));
create policy jewellery_admin_insert on storage.objects for insert to authenticated with check(bucket_id='jewellery' and (select private.is_shop_admin()));
create policy jewellery_admin_update on storage.objects for update to authenticated using(bucket_id='jewellery' and (select private.is_shop_admin())) with check(bucket_id='jewellery' and (select private.is_shop_admin()));
create policy jewellery_admin_delete on storage.objects for delete to authenticated using(bucket_id='jewellery' and (select private.is_shop_admin()));
