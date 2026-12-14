import {url,key} from './config.js'
export const $=id=>document.getElementById(id)
export const esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';')
export const lines=o=>o.items.map(p=>esc(p.name)+' × '+p.qty+'　$'+p.subtotal).join('<br>')
export const slot=t=>t?t+'–'+new Date(Date.parse('2026-12-19T'+t+':00Z')+600000).toISOString().slice(11,16):'現場'
export async function api(name,body={},jwt){
 if(!url||!key)throw Error('尚未連接訂購系統')
 let auth=name.startsWith('auth/')
 let r=await fetch(url+(auth?'/'+name:'/rest/v1/rpc/c603_'+name),{method:'POST',headers:{apikey:key,'Content-Type':'application/json',...(jwt?{Authorization:'Bearer '+jwt}:{})},body:JSON.stringify(body),signal:AbortSignal.timeout(15000)})
 let d=await r.json()
 if(!r.ok)throw Error(d.code==='P0001'?d.message:r.status===401?'登入已失效，請重新登入':auth?'登入失敗，請確認帳號密碼':'無法完成操作，請重新整理')
 return d
}
