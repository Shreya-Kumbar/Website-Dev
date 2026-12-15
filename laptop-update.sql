alter table public.products
  add column if not exists ssd varchar(40),
  add column if not exists screen_size varchar(60),
  add column if not exists generation varchar(60);
