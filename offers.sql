alter table public.shop_details
 add column if not exists service_status text not null default 'Call to confirm' check(service_status in ('Open','Closed','Call to confirm')),
 add column if not exists service_note varchar(240) not null default '',
 add column if not exists offer_on boolean not null default true,
 add column if not exists offer_title varchar(55) not null default 'Laptop offers',
 add column if not exists offer_message varchar(140) not null default 'Ask about today’s deals',
 add column if not exists offer_color text not null default 'Blue' check(offer_color in ('Blue','Red')),
 add column if not exists offer_item uuid references public.products(id) on delete set null;
