import {$,api,esc,lines,slot} from './common.js'
function staircase(){
 let s='<svg viewBox="0 0 540 410" role="img" aria-label="環繞四樓的不可能階梯"><g stroke="#a69a87" stroke-width=".65" stroke-linejoin="round">'
 const poly=(a,c)=>s+='<polygon points="'+a.join(' ')+'" fill="'+c+'"/>'
 const point=(u,v,h=0)=>[270+(u-v)*22,42+(u+v)*11+h]
 const block=(u,v,w,l,h,depth)=>{
 let a=point(u,v,h),b=point(u+w,v,h),c=point(u+w,v+l,h),d=point(u,v+l,h)
 poly([d,c,point(u+w,v+l,depth),point(u,v+l,depth)],'#dbd2c3')
 poly([b,c,point(u+w,v+l,depth),point(u+w,v,depth)],'#a99d8c')
 poly([a,b,c,d],'#fffdf7')
 }
 for(let k=0;k<=2;k++)poly([point(0,k,118),point(11,k,118),point(11,11,118),point(k,11,118)],'#eae3d8')
 let parts=[[0,0,2,2],[9,0,2,2],[9,9,2,2],[0,9,2,2]]
 for(let i=0;i<7;i++)parts.push([2+i,0,1,2],[9,2+i,2,1],[8-i,9,1,2],[0,8-i,2,1])
 for(let [u,v,w,l] of parts.sort((a,b)=>a[0]+a[1]-b[0]-b[1])){
 block(u,v,w,l,0,107)
 }
 // Overlay the four runs in screen space so distant risers stay visible.
 for(let [u,v,w,l] of parts){
 if(w===l)continue
 let du=w===1?(v===0?1:-1):0,dv=l===1?(u===9?1:-1):0
 let p=point(u+(du<0?1:0),v+(dv<0?1:0)),q=point(u+(du<0?1:0)+(du?0:2),v+(dv<0?1:0)+(du?2:0))
 let r=([x,y])=>[x+22*(du-dv),y+11*(du+dv)-5],up=([x,y])=>[x,y+5]
 poly([p,q,r(q),r(p)],'#fffcf5')
 poly([r(p),r(q),up(r(q)),up(r(p))],du?'#b4a794':'#c6b8a4')
 }
 for(let i=0;i<6;i++){
 let x=65+i*32,y=207+i*16
 s+='<path d="M'+x+' '+y+'v35l13 6.5v-35q-6.5-18-13-6.5" fill="#827565"/>'
 }
 return s+'</g><text x="270" y="182" font-family="Georgia,serif" font-size="63" text-anchor="middle" fill="#792f3d">4F</text></svg>'
}
$('art').innerHTML=staircase()
try{
 if(!location.hash&&!sessionStorage.intro&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
 sessionStorage.intro=1;$('scene').innerHTML=$('art').innerHTML;$('intro').hidden=false
 let floor=1
 const label=$('scene').querySelector('text')
 label.textContent='1F'
 const rise=setInterval(()=>{label.textContent=(++floor)+'F';if(floor===4)clearInterval(rise)},480)
 const end=()=>{clearInterval(rise);$('intro').hidden=true}
 $('skip').onclick=end;setTimeout(end,2500)
 }
}catch{}
$('ticket').onclose=()=>{if(location.hash.startsWith('#ticket='))history.replaceState(null,'',location.pathname)}
let state={items:[],slots:[]},cart={},busy=false,last='',seq=0,pending
try{pending=JSON.parse(sessionStorage.pending||'null')}catch{}
const product=id=>state.items.find(p=>p.id===id)
const limit=p=>p.is_active&&!p.sold_out&&(state.phase==='預購'?p.preorder_enabled:state.phase==='即時點餐'&&p.event_order_enabled)?p.remaining_stock||0:0
const count=()=>Object.values(cart).reduce((a,b)=>a+b,0)
function render(){
 $('count').textContent=count()
 let sum=0,invalid=false
 $('basket').innerHTML=Object.entries(cart).map(([id,q])=>{
 let p=product(id),max=limit(p),total=p.price*q;sum+=total
 if(q>max)invalid=true
 return `<div>${esc(p.name)}　$${total}<br><button class="light" data-id="${id}" data-op="-1">−</button> ${q} <button data-id="${id}" data-op="1" ${q>=max?'disabled':''}>＋</button><button class="light" data-id="${id}" data-op="0">刪除</button>${q>max?'<br>超過可購數量，請調整':''}</div>`
 }).join('')||'尚未選購商品'
 $('sum').textContent='合計 NT$'+sum
 $('send').disabled=busy||(!pending&&(!sum||invalid||!state.slots.length))
 $('send').textContent=pending?'查核並重試上一筆訂單':busy?'送出中…':'確認訂單'
 $('buyer').required=$('slots').required=!pending
}
function draw(){
 $('phase').textContent=state.phase+(state.phase==='預購'||state.phase==='即時點餐'?state.slots.length?'開放中　／　現場付款':'・取餐時段已滿':'・目前不接單')
 $('notice').textContent=state.announcement||''
 let old=$('slots').value
 $('slots').innerHTML='<option value="">請選擇時間</option>'+state.slots.map(t=>`<option value="${t}">${slot(t)}</option>`).join('')
 if(state.slots.includes(old))$('slots').value=old
 $('list').innerHTML=[...new Set(state.items.map(p=>p.category))].map(cat=>`<h3>${esc(cat)}</h3><div class="grid">${state.items.filter(p=>p.category===cat).map(p=>{
 let onsite=p.description==="現場販售"&&!p.preorder_enabled&&!p.event_order_enabled
 let off=p.sold_out||p.remaining_stock===0
 return `<article><img loading="lazy" src="${esc(p.image_url)}" alt="${esc(p.id==="P09"?p.description:p.name)}"><b>${esc(p.name)}</b><span>NT$${p.price} ／ ${esc(p.unit)}</span><small>${esc(p.id==="P09"?p.description:"")} ${off?'售完':p.remaining_stock==null?'現場限定':'剩餘 '+p.remaining_stock}</small><button data-id="${p.id}" data-op="1" ${limit(p)?'':'disabled'}>${off?'售完':limit(p)?'加入購物車':!p.is_active?'暫停販售':onsite?'現場販售':cat==='現場限定商品'?'限活動當日':'暫未開放'}</button></article>`
 }).join('')}</div>`).join('')
 render()
}
document.onclick=e=>{
 let {id,op}=e.target.dataset
 if(!id||busy)return
 if(pending){$('open').click();return}
 let q=(cart[id]||0)+Number(op)
 if(op==='1'&&(q>limit(product(id))||count()>=30))return alert('已達庫存或每單 30 件上限')
 if(op==='0'||q<=0)delete cart[id];else cart[id]=q
 render()
}
$('open').onclick=()=>{$('cart').showModal();render()}
async function refresh(){
 if(document.hidden&&state.items.length)return
 let s=++seq,d
 try{d=await api('catalog')}catch(e){d={phase:'連線中斷',announcement:e.message,items:state.items.length?state.items:await fetch('menu.json').then(r=>r.json()),slots:[]}}
 if(s!==seq||JSON.stringify(d)===last)return
 state=d;last=JSON.stringify(d);draw()
}
function show(o){
 if(!$('ticket').open)$('ticket').showModal()
 $('copy').textContent='複製私人取餐連結'
 $('paper').innerHTML=o?`<small>603 Café　／　電子取餐券</small><h2>№ ${o.order_number}</h2>12/19　${slot(o.pickup_slot)}<br>北棟四樓 603 教室<hr>${lines(o)}<hr><h3>NT$${o.total_amount}</h3>${o.order_status}・${o.payment_status}　現場付款<p>請截圖保存，勿公開私人連結。</p>`:'查無取餐券，請檢查私人連結'
 $('copy').hidden=!o
}
async function lookup(){
 if(!location.hash.startsWith('#ticket='))return
 try{show(await api('ticket',{token:location.hash.slice(8)}))}catch(e){alert(e.message)}
}
$('copy').onclick=async()=>{try{await navigator.clipboard.writeText(location.href);$('copy').textContent='已複製'}catch{prompt('請複製',location.href)}}
$('reload').onclick=lookup
$('checkout').onsubmit=async e=>{
 e.preventDefault();if(busy)return
 let a=pending||{buyer:$('buyer').value.trim(),slot_id:$('slots').value,items:Object.entries(cart).map(([id,qty])=>({id,qty})),request_id:crypto.randomUUID(),token:crypto.randomUUID()}
 if(!a.buyer)return $('error').textContent='請填寫稱呼'
 if(!confirm(a.buyer+' ／ '+slot(a.slot_id)+'\n'+a.items.map(x=>product(x.id).name+' × '+x.qty).join('\n')+'\n現場付款 NT$'+a.items.reduce((s,x)=>s+product(x.id).price*x.qty,0)+'，確定送出？'))return
 busy=true;render();$('error').textContent=''
 try{
 pending=a;sessionStorage.pending=JSON.stringify(a)
 let o=await api('order',a)
 pending=null;delete sessionStorage.pending;cart={};$('cart').close();$('checkout').reset()
 history.replaceState(null,'','#ticket='+a.token);show(o)
 }catch(e){
 if(/庫存|時段|接單|稱呼|數量|太頻繁|限 30/.test(e.message)){pending=null;delete sessionStorage.pending}
 $('error').textContent=e.message+(pending?'。結果未確認，請重試同一筆。':'')
 }finally{busy=false;render();refresh()}
}
document.addEventListener("visibilitychange",refresh);await refresh();setInterval(refresh,10000);window.onhashchange=lookup;lookup()
if(pending){$('open').click();$('error').textContent='上筆結果未確認，請查核後重試。'}
