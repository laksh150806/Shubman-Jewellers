insert into public.shop_taxonomy(kind,name) select 'category',unnest(array['Necklaces','Earrings','Rings','Bangles','Pendants','Chains','Bracelets','Mangalsutras','Nosepins','Anklets','Toe Rings','Coins & Bars','Silver Articles']) on conflict(kind,name) do nothing;
insert into public.shop_taxonomy(kind,name) select 'occasion',unnest(array['Everyday','Celebration','Wedding']) on conflict(kind,name) do nothing;
insert into public.shop_taxonomy(kind,name) select 'collection',unnest(array['Heirloom','Everyday','Wedding']) on conflict(kind,name) do nothing;
