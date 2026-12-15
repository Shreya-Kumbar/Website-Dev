alter table public.products add column if not exists barcode text check(barcode is null or length(barcode) between 1 and 128),
 add column if not exists quantity integer check(quantity is null or quantity >= 0);
create unique index if not exists products_barcode_unique on public.products(barcode) where barcode is not null;
create or replace function public.receive_stock(p_id uuid,p_count integer,p_opening integer default null)
returns integer language plpgsql security invoker set search_path='' as $$
declare current_qty integer; result integer;
begin
 if not public.is_store_admin() then raise exception 'Owner access required'; end if;
 if p_count is null or p_count<1 or p_count>100000 or (p_opening is not null and (p_opening<0 or p_opening>1000000)) then raise exception 'Invalid quantity'; end if;
 select quantity into current_qty from public.products where id=p_id for update;
 if not found then raise exception 'Product not found'; end if;
 if current_qty is null and p_opening is null then raise exception 'Enter existing stock count first'; end if;
 result:=coalesce(current_qty,p_opening)+p_count;
 update public.products set quantity=result,stock=true where id=p_id;
 return result;
end $$;
revoke all on function public.receive_stock(uuid,integer,integer) from public,anon;
grant execute on function public.receive_stock(uuid,integer,integer) to authenticated;
