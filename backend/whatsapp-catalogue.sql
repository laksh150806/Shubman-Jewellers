-- Weight-only enquiries. Preserve admin-only source records and all existing RLS.
create or replace function private.project_product() returns trigger language plpgsql security definer set search_path='' as $$
declare v jsonb; variant_rows jsonb='[]'; net numeric; gross numeric; carats numeric; ids text[]='{}';
begin
 new.updated_at=now();
 for v in select value from jsonb_array_elements(new.variants) loop
  if coalesce(trim(v->>'id'),'')='' or (v->>'id')=any(ids) or coalesce(trim(v->>'label'),'')='' then raise exception 'Each option needs a unique ID and label';end if;
  ids=array_append(ids,v->>'id');
  net=coalesce(nullif(v->>'netWeight',''),nullif(v->>'weight',''))::numeric;
  gross=nullif(v->>'grossWeight','')::numeric;carats=nullif(v->>'stoneCarats','')::numeric;
  if net is null or net<=0 or net::text in ('NaN','Infinity','-Infinity') or (gross is not null and (gross<=0 or gross<net or gross::text in ('NaN','Infinity','-Infinity'))) or (carats is not null and (carats<0 or carats::text in ('NaN','Infinity','-Infinity'))) then raise exception 'Provide valid net, gross and stone weights; net must not exceed gross';end if;
  variant_rows=variant_rows||jsonb_build_array(jsonb_build_object('id',v->>'id','label',v->>'label','weight',net,'netWeight',net,'grossWeight',gross,'stoneCarats',carats));
 end loop;
 if new.published and (jsonb_array_length(new.images)=0 or jsonb_array_length(variant_rows)=0 or trim(new.category)='') then raise exception 'Add photos, category and a measured option before publishing';end if;
 if new.published then
 insert into public.storefront_products(id,payload) values(new.id,jsonb_build_object('id',new.id,'name',new.name,'cat',new.category,'occasion',new.occasion,'collection',new.collection,'material',new.material,'purity',new.purity,'desc',new.description,'images',new.images,'variants',variant_rows,'weight',variant_rows->0->'weight','netWeight',variant_rows->0->'netWeight','grossWeight',variant_rows->0->'grossWeight','stoneCarats',variant_rows->0->'stoneCarats','delivery',case when new.source='hyderabad' then jsonb_build_object('minDays',3,'maxDays',5,'hyderabadOnly',true) else jsonb_build_object('minDays',10,'maxDays',15,'hyderabadOnly',false) end,'sample',false,'createdAt',new.created_at)) on conflict(id) do update set payload=excluded.payload;
 else delete from public.storefront_products where id=new.id;end if;
 return new;
end $$;
revoke all on function private.project_product() from public,anon,authenticated;
-- Reproject existing published designs without deleting any private pricing history.
update public.shop_products set updated_at=now() where published;
