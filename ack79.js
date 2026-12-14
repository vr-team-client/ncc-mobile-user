const enc=new TextEncoder()
const digest=x=>crypto.subtle.digest('SHA-256',enc.encode(x))
const hex=x=>Array.from(new Uint8Array(x),b=>b.toString(16).padStart(2,'0')).join('')
const decode=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0))
export async function watchAck79(secret,base,read,show){
 const topic=hex(await digest('ncc79:ack:'+secret))
 const key=await crypto.subtle.importKey('raw',await digest('ncc79:receipt:'+secret),'AES-GCM',false,['decrypt'])
 let cursor='90s',pending=new Map(),timer,until=0,stopped=false,latest=0
 async function poll(){
  let delay=base==='https://ntfy.sh'?4500:950
  try{
   const r=await read(base+'/'+topic+'/json?poll=1&since='+encodeURIComponent(cursor),{credentials:'omit',redirect:'error',referrerPolicy:'no-referrer'},6500)
   if(!r.ok){if(r.status===429)delay=60000;throw Error('HTTP '+r.status)}
   for(const line of (await r.text()).split(/\r?\n/)){
    if(!line)continue
    try{
     const e=JSON.parse(line),p=JSON.parse(e.message)
     const a=JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:decode(p.iv)},key,decode(p.ciphertext))))
     cursor=e.id
     const m=pending.get(a.nonce)
     if(!m||m.profile.user_id!==a.user||a.seq!==m.sequence||a.session!==m.session_id||Math.abs(Date.now()-a.at)>90000)continue
     pending.delete(a.nonce)
     if(a.seq>=latest&&!stopped){latest=a.seq;show(a,Date.now()-m.client_timestamp_ms)}
    }catch{}
   }
  }catch{if(!stopped)show(null,null,'پاسخ گیرنده نرسید؛ تلاش مجدد')}
  for(const [id,m] of pending)if(Date.now()-m.client_timestamp_ms>90000)pending.delete(id)
  timer=undefined
  if(!stopped&&pending.size)timer=setTimeout(poll,delay)
 }
 return {add(m){pending.set(m.nonce79,m);if(!timer&&!stopped)timer=setTimeout(poll,1000)},close(){stopped=true;clearTimeout(timer);pending.clear()}}
}
