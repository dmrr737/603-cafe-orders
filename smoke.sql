-- Run only during preorders, before opening. All test rows and stock changes roll back.
begin;
do $$
declare
 k uuid:=gen_random_uuid();t uuid:=gen_random_uuid();m jsonb:='[{"id":"P01","qty":1}]';
 receipt jsonb;before_stock int;
begin
 update cafe.settings set ordering_enabled=true;
 select remaining_stock into before_stock from cafe.products where id='P01';
 receipt:=public.c603_order('上線驗證','09:40',m,k,t);
 if receipt->>'total_amount' is distinct from '100' or public.c603_ticket(t) is distinct from receipt or
 public.c603_order('上線驗證','09:40',m,k,t) is distinct from receipt or
 (select remaining_stock from cafe.products where id='P01')<>before_stock-1 then raise exception 'check failed';end if;
end$$;
rollback;
select count(*) products,sum(remaining_stock) units,sum(remaining_stock*price) nt,(select count(*) from cafe.orders) orders from cafe.products;
