begin;
create table public.profiles(id uuid primary key references auth.users on delete cascade, role text not null check(role='admin'));
alter table public.profiles enable row level security;
grant select on public.profiles to authenticated;
create policy self on public.profiles for select to authenticated using(id=auth.uid());
create function public.is_store_admin() returns boolean language sql stable security invoker set search_path='' as $$
 select exists(select 1 from public.profiles where id=auth.uid() and role='admin')
$$;
create table public.categories(name text primary key check(length(trim(name)) between 1 and 50));
insert into public.categories values ('Laptops'),('Desktops'),('Accessories');
create table public.products(
 id uuid primary key default gen_random_uuid(), name text not null check(length(trim(name)) between 1 and 140),
 category text not null references public.categories on update cascade,brand varchar(80),processor varchar(120),ram varchar(60),storage varchar(80),
 price numeric(10,2) check(price>0), discount int default 0 check(discount between 0 and 99 and (discount=0 or price is not null)),
 specifications varchar(5000),warranty varchar(150),stock boolean not null default false,published boolean not null default false,
 images text[] not null default '{}' check(cardinality(images)<=6 and (cardinality(images)=0 or array_to_string(images,',') ~ '^https://[a-z0-9.-]+/storage/v1/object/public/catalog/[a-f0-9-]+[.](jpeg|png|webp)(,https://[a-z0-9.-]+/storage/v1/object/public/catalog/[a-f0-9-]+[.](jpeg|png|webp))*$')));
create table public.shop_details(id int primary key check(id=1),name varchar(100) not null,address varchar(400) not null,phone text not null check(phone ~ '^[+]91[0-9]{10}$'),alternate varchar(20),email varchar(150) not null,hours varchar(140) not null);
insert into public.shop_details values(1,'Dev Computer','Mahanth Sah Chowk, Near Naka No. 1, Town Thana, KVJ Nagar, Sitamarhi, Bihar 843302','+919835041809','08048158697','dev_computer@rediffmail.com','10:30 AM – 8:00 PM (please call to confirm)');
alter table public.products enable row level security;
alter table public.categories enable row level security;
alter table public.shop_details enable row level security;
grant select on public.products,public.categories,public.shop_details to anon,authenticated;
grant insert,update,delete on public.products,public.categories to authenticated;
grant update on public.shop_details to authenticated;
create policy visible on public.products for select using(published);
create policy visible on public.categories for select using(true);
create policy visible on public.shop_details for select using(true);
create policy inventory on public.products for all to authenticated using(public.is_store_admin()) with check(public.is_store_admin());
create policy manage on public.categories for all to authenticated using(public.is_store_admin()) with check(public.is_store_admin());
create policy settings on public.shop_details for update to authenticated using(public.is_store_admin()) with check(public.is_store_admin());
insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types) values('catalog','catalog',true,3145728,array['image/jpeg','image/png','image/webp']);
create policy upload_catalog on storage.objects for insert to authenticated with check(bucket_id='catalog' and public.is_store_admin() and name ~ '^[a-f0-9-]+[.](jpeg|png|webp)$');
commit;
alter table public.products
  add column if not exists ssd varchar(40),
  add column if not exists screen_size varchar(60),
  add column if not exists generation varchar(60);
begin;
create table public.reviews(
 id uuid primary key default gen_random_uuid(),
 product_id uuid not null references public.products(id) on delete cascade,
 author text not null check(length(trim(author)) between 1 and 48),
 body text not null check(length(trim(body)) between 5 and 1000),
 stars smallint not null check(stars between 1 and 5),
 approved boolean not null default false,
 created_at timestamptz not null default now()
);
create index reviews_product on public.reviews(product_id,approved);
alter table public.reviews enable row level security;
revoke all on public.reviews from public,anon,authenticated;
grant select,insert(author,body,stars,product_id) on public.reviews to anon,authenticated;
grant update(approved),delete on public.reviews to authenticated;
create policy display_reviews on public.reviews for select using(approved and exists(select from public.products p where p.id=product_id and p.published));
create policy submit_reviews on public.reviews for insert with check(not approved and exists(select from public.products p where p.id=product_id and p.published));
create policy manage_reviews on public.reviews for all to authenticated using(public.is_store_admin()) with check(public.is_store_admin());
commit;
alter table public.shop_details
 add column if not exists service_status text not null default 'Call to confirm' check(service_status in ('Open','Closed','Call to confirm')),
 add column if not exists service_note varchar(240) not null default '',
 add column if not exists offer_on boolean not null default true,
 add column if not exists offer_title varchar(55) not null default 'Laptop offers',
 add column if not exists offer_message varchar(140) not null default 'Ask about today’s deals',
 add column if not exists offer_color text not null default 'Blue' check(offer_color in ('Blue','Red')),
 add column if not exists offer_item uuid references public.products(id) on delete set null;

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
