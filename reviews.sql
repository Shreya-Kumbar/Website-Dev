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
