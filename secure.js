const enc=new TextEncoder()
const digest=s=>crypto.subtle.digest('SHA-256',enc.encode(s))
export async function seal(secret,message){
 if(!/^[a-zA-Z0-9_-]{20,128}$/.test(secret))throw Error('کد تصادفی معتبر وارد کنید')
 const topic=Array.from(new Uint8Array(await digest('ncc-v5:topic:'+secret)),v=>v.toString(16).padStart(2,'0')).join('')
 const key=await crypto.subtle.importKey('raw',await digest('ncc-v5:key:'+secret),'AES-GCM',false,['encrypt'])
 const iv=crypto.getRandomValues(new Uint8Array(12))
 const cipher=await crypto.subtle.encrypt({name:'AES-GCM',iv},key,enc.encode(JSON.stringify({...message,sent_at_ms:Date.now()})))
 const b64=a=>btoa(String.fromCharCode(...new Uint8Array(a)))
 const body=JSON.stringify({type:'ncc_v5',iv:b64(iv),ciphertext:b64(cipher)})
 if(body.length>4096)throw Error('حجم بسته زیاد است. تصویر کوچک‌تری انتخاب کنید')
 return {topic,body}
}