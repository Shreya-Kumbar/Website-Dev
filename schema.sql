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
