begin;
create schema cafe;
revoke all on schema cafe from public,anon,authenticated;
create table cafe.admins(id uuid primary key references auth.users on delete cascade);
create table cafe.products(
 id text primary key,name text not null,category text,description text,price int not null check(price>0),unit text,
 initial_stock int check(initial_stock>=0),remaining_stock int check(remaining_stock between 0 and 9999),
 preorder_enabled boolean not null,event_order_enabled boolean not null,is_active boolean not null,sold_out boolean not null,
 image_url text,sort_order int,created_at timestamptz default now(),updated_at timestamptz default now(),
 check(id not between 'P05' and 'P09' or not preorder_enabled));
create table cafe.settings(
 singleton boolean primary key default true check(singleton),preorder_open_at timestamptz default now(),
 preorder_close_at timestamptz default '2026-12-18 20:00+08',event_open_at timestamptz default '2026-12-19 09:40+08',
 event_close_at timestamptz default '2026-12-19 11:00+08',ordering_enabled boolean not null default false,
 pickup_slot_capacity int not null default 20,announcement varchar(180) default '');
insert into cafe.settings default values;
create table cafe.slots(slot text primary key, starts timestamptz,capacity int not null check(capacity between 0 and 999));
insert into cafe.slots select to_char(t at time zone 'Asia/Taipei','HH24:MI'),t,pickup_slot_capacity
from cafe.settings, lateral generate_series(event_open_at,event_close_at-interval '10 min',interval '10 min') t;
create table cafe.orders(
 id uuid primary key default gen_random_uuid(),order_number bigint generated always as identity(start with 603001) unique,
 customer_name text not null,pickup_slot text references cafe.slots,order_type text not null,total_amount int not null default 0,
 order_status text not null default '待取餐',payment_status text not null default '未付款',
 private_lookup_token_hash bytea unique,idempotency_key uuid not null unique,
 created_at timestamptz default clock_timestamp(),updated_at timestamptz default clock_timestamp());
create table cafe.order_items(
 id bigint generated always as identity primary key,order_id uuid references cafe.orders,product_id text references cafe.products,
 product_name_snapshot text,unit_price_snapshot int,quantity int check(quantity>0),subtotal int,unique(order_id,product_id));
create table cafe.inventory_transactions(
 id bigint generated always as identity primary key,product_id text references cafe.products,quantity_change int,
 transaction_type text,order_id uuid references cafe.orders,created_at timestamptz default clock_timestamp(),operator_id uuid);
do $$declare r text;begin
 foreach r in array array['admins','products','settings','slots','orders','order_items','inventory_transactions'] loop
 execute format('alter table cafe.%I enable row level security',r);
 end loop;
end$$;
revoke all on all tables in schema cafe from public,anon,authenticated;
insert into cafe.products(id,name,category,description,price,unit,initial_stock,remaining_stock,preorder_enabled,event_order_enabled,is_active,sold_out,image_url,sort_order) values ('P01','巧克力藍莓蛋糕','限量手作甜點','',100,'個',30,30,True,True,True,False,'images/P01.webp',1);
insert into cafe.products(id,name,category,description,price,unit,initial_stock,remaining_stock,preorder_enabled,event_order_enabled,is_active,sold_out,image_url,sort_order) values ('P02','草莓蛋糕','限量手作甜點','',100,'個',30,30,True,True,True,False,'images/P02.webp',2);
insert into cafe.products(id,name,category,description,price,unit,initial_stock,remaining_stock,preorder_enabled,event_order_enabled,is_active,sold_out,image_url,sort_order) values ('P03','莓莓堅果雪Q餅','限量手作甜點','',50,'份（6顆）',25,25,True,True,True,False,'images/P03.webp',3);
insert into cafe.products(id,name,category,description,price,unit,initial_stock,remaining_stock,preorder_enabled,event_order_enabled,is_active,sold_out,image_url,sort_order) values ('P04','杜拜巧克力雪Q餅','限量手作甜點','',80,'份（6顆）',25,25,True,True,True,False,'images/P04.webp',4);
insert into cafe.products(id,name,category,description,price,unit,initial_stock,remaining_stock,preorder_enabled,event_order_enabled,is_active,sold_out,image_url,sort_order) values ('P05','玩偶掛飾','現場限定商品','',50,'個',null,null,False,False,True,False,'images/P05.webp',5);
insert into cafe.products(id,name,category,description,price,unit,initial_stock,remaining_stock,preorder_enabled,event_order_enabled,is_active,sold_out,image_url,sort_order) values ('P06','現做雲朵吐司','現場限定商品','',15,'份',null,null,False,False,True,False,'images/P06.webp',6);
insert into cafe.products(id,name,category,description,price,unit,initial_stock,remaining_stock,preorder_enabled,event_order_enabled,is_active,sold_out,image_url,sort_order) values ('P07','現做麝香葡萄雲朵吐司','現場限定商品','',20,'份',null,null,False,False,True,False,'images/P07.webp',7);
insert into cafe.products(id,name,category,description,price,unit,initial_stock,remaining_stock,preorder_enabled,event_order_enabled,is_active,sold_out,image_url,sort_order) values ('P08','現做草莓雲朵吐司','現場限定商品','',25,'份',null,null,False,False,True,False,'images/P08.webp',8);
insert into cafe.products(id,name,category,description,price,unit,initial_stock,remaining_stock,preorder_enabled,event_order_enabled,is_active,sold_out,image_url,sort_order) values ('P09','現做棉花糖','現場限定商品','棉花糖機・設備照片',20,'份',null,null,False,False,True,False,'images/P09.webp',9);
insert into cafe.products(id,name,category,description,price,unit,initial_stock,remaining_stock,preorder_enabled,event_order_enabled,is_active,sold_out,image_url,sort_order) values ('P10','色鉛筆（大／24 色）','限量生活選物','現場販售',40,'盒',1,1,False,False,True,False,'images/P10.webp',10);
insert into cafe.products(id,name,category,description,price,unit,initial_stock,remaining_stock,preorder_enabled,event_order_enabled,is_active,sold_out,image_url,sort_order) values ('P11','色鉛筆（小／12 色）','限量生活選物','現場販售',20,'盒',1,1,False,False,True,False,'images/P11.webp',11);
insert into cafe.products(id,name,category,description,price,unit,initial_stock,remaining_stock,preorder_enabled,event_order_enabled,is_active,sold_out,image_url,sort_order) values ('P12','玻璃收納罐一對','限量生活選物','',100,'對',1,1,True,True,True,False,'images/P12.webp',12);
insert into cafe.products(id,name,category,description,price,unit,initial_stock,remaining_stock,preorder_enabled,event_order_enabled,is_active,sold_out,image_url,sort_order) values ('P13','不鏽鋼保鮮盒組','限量生活選物','',100,'組',1,1,True,True,True,False,'images/P13.webp',13);
insert into cafe.products(id,name,category,description,price,unit,initial_stock,remaining_stock,preorder_enabled,event_order_enabled,is_active,sold_out,image_url,sort_order) values ('P14','簡約時尚保溫瓶（600ml）','限量生活選物','',100,'支',1,1,True,True,True,False,'images/P14.webp',14);
create function cafe.phase_at(t timestamptz) returns text language sql stable set search_path='' as $$
 select case when t>=event_close_at then '結束' when not ordering_enabled then '暫停'
 when t>=event_open_at then '即時點餐' when t>=preorder_open_at and t<preorder_close_at then '預購' else '休息' end from cafe.settings
$$;
create view cafe.availability as
 select s.slot,s.starts,s.capacity,greatest(0,s.capacity-(select count(*) from cafe.orders o where o.pickup_slot=s.slot and o.order_status<>'已取消')) free from cafe.slots s;
create function public.c603_catalog() returns jsonb language sql security definer set search_path='' as $$
 select jsonb_build_object('phase',cafe.phase_at(now()),'announcement',announcement,
 'items',(select jsonb_agg(to_jsonb(p)-'initial_stock'-'created_at' order by sort_order) from cafe.products p),
 'slots',(select coalesce(jsonb_agg(slot order by slot),'[]') from cafe.availability where free>0 and starts+interval '10 minutes'>now())) from cafe.settings
$$;
create view cafe.tickets as select o.id,o.order_number,o.customer_name,o.pickup_slot,o.order_type,o.total_amount,o.payment_status,o.order_status,o.created_at,
 (select jsonb_agg(jsonb_build_object('id',product_id,'name',product_name_snapshot,'qty',quantity,'price',unit_price_snapshot,'subtotal',subtotal) order by product_id)
 from cafe.order_items where order_id=o.id) items from cafe.orders o;
create function public.c603_ticket(token uuid) returns jsonb language sql security definer set search_path='' as $$
 select to_jsonb(t)-'customer_name'-'id' from cafe.tickets t join cafe.orders o using(id)
 where o.private_lookup_token_hash=sha256(uuid_send(token))
$$;
create function cafe.check_admin() returns void language plpgsql set search_path='' as $$
begin
 if not exists(select from cafe.admins where id=auth.uid()) then raise exception '無管理權限';end if;
end$$;
create function public.c603_order(buyer text,slot_id text,items jsonb,request_id uuid,token uuid,pos boolean default false)
returns jsonb language plpgsql security definer set search_path='' as $$
declare
 t timestamptz;phase text; x jsonb; p cafe.products; q int; amount int:=0; oid uuid; n int:=0;
begin
 if pos is null or token is null or request_id is null then raise exception '缺少識別碼';end if;
 if pos then perform cafe.check_admin();buyer:='現場';slot_id:=null;end if;
 -- A single short queue also serializes slot capacity, replays and admin changes.
 perform 1 from cafe.settings for update;
 if exists(select from cafe.orders where idempotency_key=request_id) then
  if not exists(select from cafe.orders where idempotency_key=request_id and private_lookup_token_hash=sha256(uuid_send(token))) then raise exception '請求編號重複'; end if;
  return public.c603_ticket(token);
 end if;
 t:=clock_timestamp();phase:=cafe.phase_at(t);
 if pos then
  if not exists(select from cafe.settings where t>=event_open_at and t<event_close_at) then raise exception '尚非現場營業時間';end if;
 elsif phase not in ('預購','即時點餐') then raise exception '目前暫停接單';end if;
 buyer:=btrim(buyer);
 if buyer is null or length(buyer) not between 1 and 20 or buyer !~ '[^[:space:]　]' or buyer ~ '[[:cntrl:]]'
 or jsonb_typeof(items) is distinct from 'array' or jsonb_array_length(items) not between 1 and 14 then raise exception '請確認稱呼及商品';end if;
 if not pos then
  if not exists(select from cafe.availability where slot=slot_id and free>0 and starts+interval '10 min'>t) then raise exception '時段已滿或已過，請重新選擇';end if;
  if (select count(*) from cafe.orders where customer_name=buyer and created_at>t-interval '1 minute')>=3 then raise exception '送單太頻繁，請稍候';end if;
 end if;
 insert into cafe.orders(customer_name,pickup_slot,order_type,private_lookup_token_hash,idempotency_key)
 values(buyer,slot_id,case when pos then '現場' else phase end,sha256(uuid_send(token)),request_id) returning id into oid;
 for x in select value from jsonb_array_elements(items) order by value->>'id' loop
  if jsonb_typeof(x->'qty') is distinct from 'number' or x->>'qty' !~ '^[1-9][0-9]?$' then raise exception '數量錯誤';end if;
  q:=(x->>'qty')::int;n:=n+q;
  if n>30 then raise exception '每單限 30 件';end if;
  select * into p from cafe.products where id=x->>'id' for update;
  if not found or not p.is_active or p.sold_out or coalesce(p.remaining_stock,0)<q
   or (not pos and not case when phase='預購' then p.preorder_enabled else p.event_order_enabled end)
   then raise exception '庫存不足或未開放，請檢查購物車';end if;
  amount:=amount+p.price*q;
  insert into cafe.order_items(order_id,product_id,product_name_snapshot,unit_price_snapshot,quantity,subtotal)
  values(oid,p.id,p.name,p.price,q,p.price*q);
  update cafe.products set remaining_stock=remaining_stock-q,updated_at=clock_timestamp() where id=p.id;
  insert into cafe.inventory_transactions(product_id,quantity_change,transaction_type,order_id,operator_id)
   values(p.id,-q,case when pos then '現場' else phase end,oid,auth.uid());
 end loop;
 update cafe.orders set total_amount=amount,payment_status=case when pos then '已付款' else '未付款' end,
 order_status=case when pos then '已取餐' else '待取餐' end where id=oid;
 return public.c603_ticket(token);
end$$;
create function public.c603_admin(action text,d jsonb) returns jsonb language plpgsql security definer set search_path='' as $$
declare o cafe.orders;p cafe.products;x record;s int;
begin
 perform cafe.check_admin();
 if action<>'read' then perform 1 from cafe.settings for update;end if;
 if action in ('pay','pickup','cancel') then
  select * into strict o from cafe.orders where id=(d->>'id')::uuid for update;
  if o.order_status<>'待取餐' then raise exception '訂單已結束';end if;
  if action='cancel' then
   if o.payment_status='已付款' and coalesce(d->>'refund','')<>'true' then raise exception '請先確認退款';end if;
   for x in select * from cafe.order_items where order_id=o.id order by product_id loop
    update cafe.products set remaining_stock=remaining_stock+x.quantity,updated_at=clock_timestamp() where id=x.product_id;
    insert into cafe.inventory_transactions(product_id,quantity_change,transaction_type,order_id,operator_id)
    values(x.product_id,x.quantity,'取消',o.id,auth.uid());
   end loop;
   update cafe.orders set order_status='已取消',payment_status=case when payment_status='已付款' then '已退款' else '作廢' end,updated_at=now() where id=o.id;
  elsif action='pay' then update cafe.orders set payment_status='已付款',updated_at=now() where id=o.id;
  elsif o.payment_status='已付款' then update cafe.orders set order_status='已取餐',updated_at=now() where id=o.id;
  else raise exception '請先收款';end if;
 elsif action='product' then
  select * into strict p from cafe.products where id=d->>'id' for update;
  if p.updated_at is distinct from (d->>'updated_at')::timestamptz then raise exception '庫存已變更，請重新整理';end if;
  s:=(d->>'remaining_stock')::int;
  if s is null and p.remaining_stock is not null then raise exception '請填寫庫存';end if;
  update cafe.products set remaining_stock=s,initial_stock=coalesce(initial_stock,s),is_active=(d->>'is_active')::boolean,
   preorder_enabled=(d->>'preorder_enabled')::boolean,event_order_enabled=(d->>'event_order_enabled')::boolean,
   sold_out=(d->>'sold_out')::boolean,updated_at=clock_timestamp() where id=p.id;
  insert into cafe.inventory_transactions(product_id,quantity_change,transaction_type,operator_id)
   values(p.id,coalesce(s,0)-coalesce(p.remaining_stock,0),'管理調整',auth.uid());
 elsif action='settings' then
  update cafe.settings set ordering_enabled=(d->>'enabled')::boolean,announcement=d->>'announcement';
  for x in select * from jsonb_each_text(d->'slots') loop update cafe.slots set capacity=x.value::int where slot=x.key;end loop;
 elsif action='purge' then
  if now()<(select event_close_at from cafe.settings) then raise exception '活動結束後才可清除';end if;
  update cafe.orders set customer_name='匿名',private_lookup_token_hash=null,updated_at=now();
 elsif action is distinct from 'read' then raise exception '操作無效';end if;
 return public.c603_catalog() || jsonb_build_object('enabled',(select ordering_enabled from cafe.settings),
 'capacity',(select jsonb_agg(to_jsonb(a) order by slot) from cafe.availability a),
 'orders',coalesce((select jsonb_agg(to_jsonb(t) order by order_number desc) from cafe.tickets t),'[]'),
 'logs',coalesce((select jsonb_agg(to_jsonb(l) order by id desc) from cafe.inventory_transactions l),'[]'));
end$$;
revoke all on all functions in schema cafe from public,anon,authenticated;
revoke all on function public.c603_admin(text,jsonb),public.c603_catalog(),public.c603_ticket(uuid),public.c603_order(text,text,jsonb,uuid,uuid,boolean) from public,anon,authenticated;
grant execute on function public.c603_admin(text,jsonb) to authenticated;
grant execute on function public.c603_catalog(),public.c603_ticket(uuid),public.c603_order(text,text,jsonb,uuid,uuid,boolean) to anon,authenticated;
commit;
