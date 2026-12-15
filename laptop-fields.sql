alter table public.products
 add column if not exists model_code varchar(240),
 add column if not exists sku varchar(240),
 add column if not exists graphics varchar(240),
 add column if not exists operating_system varchar(240),
 add column if not exists memory_type varchar(240),
 add column if not exists display_detail varchar(240),
 add column if not exists refresh_rate varchar(240),
 add column if not exists battery varchar(240),
 add column if not exists ports varchar(240),
 add column if not exists connectivity varchar(240),
 add column if not exists camera varchar(240),
 add column if not exists keyboard varchar(240),
 add column if not exists colour varchar(240),
 add column if not exists weight varchar(240),
 add column if not exists charger varchar(240),
 add column if not exists included varchar(240);
create unique index if not exists products_sku_unique on public.products(lower(trim(sku))) where nullif(trim(sku),'') is not null;
