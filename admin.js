import {$,api,esc,lines,slot} from './common.js'
let jwt,data,busy=false,retry
const check=(name,title,value,disabled=false)=>`<label><input type="checkbox" name="${name}" ${value?'checked':''} ${disabled?'disabled':''}>${title}</label> `
const num=(name,title,value,max)=>`<label>${title}<input type="number" min="0" max="${max}" name="${name}" value="${value??''}"></label>`
const filtered=()=>data.orders.filter(o=>(!$('filter').value||$('filter').value===(o.pickup_slot||'現場'))&&((o.contact_phone||'').includes($('search').value.replace(/[ ()-]/g,''))&&/[0-9]/.test($('search').value)||o.customer_name.includes($('search').value)||String(o.order_number).includes($('search').value)))
function orders(){
 $('orders').innerHTML=filtered().map(o=>`<div class="row"><b>#${o.order_number}　${esc(o.customer_name)}　${slot(o.pickup_slot)}</b>${o.contact_phone?`<details><summary>聯絡電話 ··· ${esc(o.contact_phone.slice(-3))}</summary><a href="tel:${esc(o.contact_phone)}">${esc(o.contact_phone)}</a></details>`:''}<br>${lines(o)}<p>NT$${o.total_amount} ・ ${o.payment_status} ・ ${o.order_status}</p>
 ${o.order_status==='待取餐'?`<button data-id="${o.id}" data-act="${o.payment_status==='已付款'?'pickup':'pay'}">${o.payment_status==='已付款'?'確認取餐':'確認收款'}</button> <button class="light" data-id="${o.id}" data-act="cancel">取消訂單</button>`:''}</div>`).join('')||'<p>沒有符合的訂單</p>'
}
$('search').oninput=$('filter').onchange=orders
function draw(){
 $('login').hidden=true;$('panel').hidden=$('exit').hidden=false
 let live=data.orders.filter(o=>o.order_status!=='已取消'),paid=live.filter(o=>o.payment_status==='已付款'),done=live.filter(o=>o.order_status==='已取餐').length
 let total=arr=>arr.reduce((s,o)=>s+o.total_amount,0)
 $('stats').textContent=`${data.phase} ｜ 共 ${data.orders.length} 單（取消 ${data.orders.length-live.length}）｜ 已付款 $${total(paid)} ｜ 未付款 $${total(live)-total(paid)} ｜ 已取餐 ${done} ｜ 待取餐 ${live.length-done}`
 let qty={}
 live.flatMap(o=>o.items).forEach(p=>qty[p.id]=(qty[p.id]||0)+p.qty)
 $('rank').innerHTML=[...data.items].sort((a,b)=>(qty[b.id]||0)-(qty[a.id]||0)).map(p=>`${p.name}　售 ${qty[p.id]||0} ／ 剩 ${p.remaining_stock??'待設定'}`).join('<br>')
 let f=$('filter').value
 $('filter').innerHTML='<option value="">全部時段</option>'+data.capacity.map(c=>'<option>'+c.slot+'</option>').join('')+'<option>現場</option>'
 $('filter').value=f;orders()
 $('products').innerHTML=data.items.map(p=>`<form class="row" id="${p.id}"><b>${p.id}　${p.name}　$${p.price}</b>${num('remaining_stock','剩餘庫存',p.remaining_stock,9999)}
 ${check('is_active','販售',p.is_active)}${check('sold_out','售完',p.sold_out)}<br>${check('preorder_enabled','預購',p.preorder_enabled,p.id>='P05'&&p.id<='P09')}${check('event_order_enabled','即時點餐',p.event_order_enabled)}<br>
 <button>儲存庫存</button> <button class="light" type="button" data-pos="${p.id}" ${!p.remaining_stock||p.sold_out||!p.is_active?'disabled':''}>現場收款</button></form>`).join('')
 $('fields').innerHTML=check('enabled','開放線上接單',data.enabled)+'<label>公告<input name="announcement" maxlength="180" value="'+esc(data.announcement)+'"></label><div class="grid">'+data.capacity.map(c=>num(c.slot,c.slot+' 容量（剩 '+c.free+'）',c.capacity,999)).join('')+'</div>'
 $('logs').innerHTML=data.logs.map(l=>new Date(l.created_at).toLocaleString('zh-TW',{timeZone:'Asia/Taipei'})+' '+l.product_id+' '+l.transaction_type+' '+l.quantity_change).join('<br>')
}
async function run(fn){
 if(busy)return
 busy=true;$('msg').textContent='處理中…'
 try{await fn();$('msg').textContent=''}catch(e){$('msg').textContent=e.message;$('msg').scrollIntoView()}finally{busy=false}
}
async function update(action='read',d={}){data=await api('admin',{action,d},jwt);draw()}
$('login').onsubmit=e=>{e.preventDefault();run(async()=>{
 let r=await api('auth/v1/token?grant_type=password',{email:$('email').value,password:$('password').value})
 $('password').value='';jwt=r.access_token;await update()
})}
$('exit').onclick=()=>{fetchLogout();async function fetchLogout(){try{await api('auth/v1/logout',{},jwt)}catch{}finally{location.reload()}}}
$('sync').onclick=()=>run(()=>update())
$('orders').onclick=e=>{
 let {id,act}=e.target.dataset;if(!act)return
 let o=data.orders.find(o=>o.id===id)
 if(confirm('#'+o.order_number+' '+e.target.textContent+' NT$'+o.total_amount+'？'+(act==='cancel'&&o.payment_status==='已付款'?'請確認已退還現金。':'')))run(()=>update(act,{id,refund:true}))
}
$('products').onsubmit=e=>{
 e.preventDefault();let form=e.target,p=data.items.find(p=>p.id===form.id),f=new FormData(form)
 let d={id:p.id,updated_at:p.updated_at,remaining_stock:f.get('remaining_stock')||null}
 for(let k of ['is_active','sold_out','preorder_enabled','event_order_enabled'])d[k]=f.has(k)
 run(()=>update('product',d))
}
$('products').onclick=e=>{
 let id=e.target.dataset.pos;if(!id)return
 let p=data.items.find(p=>p.id===id)
 if(!retry){
 let qty=Number(prompt(p.name+' 現場銷售數量','1'))
 if(!Number.isInteger(qty)||qty<1||qty>Math.min(30,p.remaining_stock)||!confirm('確認已收 NT$'+qty*p.price+' 並交付商品？'))return
 retry={pos:true,buyer:'現場',slot_id:null,items:[{id,qty}],request_id:crypto.randomUUID(),token:crypto.randomUUID()}
 }else if(!confirm('重試上次未確認的現場交易 '+retry.items[0].id+' × '+retry.items[0].qty+'？'))return
 run(async()=>{try{await api('order',retry,jwt);retry=null}catch(e){if(/尚非|庫存/.test(e.message))retry=null;throw e}await update()})
}
$('options').onsubmit=e=>{
 e.preventDefault();let f=new FormData(e.target)
 run(()=>update('settings',{enabled:f.has('enabled'),announcement:f.get('announcement'),slots:Object.fromEntries(data.capacity.map(c=>[c.slot,f.get(c.slot)]))}))
}
$('purge').onclick=()=>{if(prompt('稱呼、電話及私人連結將永久清除。CSV 不含電話。輸入「清除」確認')==='清除')run(()=>update('purge'))}
$('csv').onclick=()=>{
 let rows=[['單號','稱呼','時段','商品','總額','付款','取餐'],...filtered().map(o=>[o.order_number,o.customer_name,o.pickup_slot||'現場',o.items.map(i=>i.name+' × '+i.qty).join('、'),o.total_amount,o.payment_status,o.order_status])]
 let csv=rows.map(r=>r.map(v=>'"'+String(v).replace(/^\s*[=+@-]/,"'$&").replaceAll('"','""')+'"').join(',')).join('\r\n')
 let a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['\ufeff',csv],{type:'text/csv'}));a.download='603-orders.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3000)
}
