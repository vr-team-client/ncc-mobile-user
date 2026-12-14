export class Floors {
 constructor(points,level,p){
  if(!(p>=300&&p<=1100))throw Error('فشار محلی را به hPa وارد کنید')
  this.level=level;this.ref=p;this.samples=[]
  const group={}
  for(const a of Object.values(points))if(a.floor_id.split('_')[0]===level.split('_')[0]&&Number.isFinite(a.height_m))(group[a.floor_id]??=[]).push(a.height_m)
  this.table=Object.entries(group).map(([id,h])=>[id,h.sort((a,b)=>a-b)[h.length>>1]])
  this.z=this.table.find(([id])=>id===level)?.[1]
  if(this.z==null||this.table.length<2)throw Error('تراز دو طبقه از یک ساختمان لازم است')
 }
 sample(p,t){
  if(!(p>=300&&p<=1100)||t<=this.t)return null
  if(t-this.t>6500){this.samples=[];this.last=null}
  this.t=t;this.samples.push(p);if(this.samples.length>5)this.samples.shift()
  const h=44330*(1-(this.samples.slice().sort((a,b)=>a-b)[this.samples.length>>1]/this.ref)**.190295)
  const [a,b]=this.table.map(([id,z])=>[id,Math.abs(z-this.z-h)]).sort((a,b)=>a[1]-b[1])
  const id=a[1]<.9&&b[1]-a[1]>1&&a[0]!==this.level?a[0]:null
  if(id!==this.last){this.last=id;this.since=t}
  return {h,id:id&&this.samples.length>=5&&t-this.since>=4000?id:null}
 }
}
export function attach(anchors){
 const get=id=>document.getElementById(id),info=get('reading'),level=get('floorId')
 let f,sensor
 function read(){
  try{
   if(!f||f.level!==level.value)throw Error('ابتدا فشار مبنا را ثبت کنید')
   const m=f.sample(+get('pressure').value,Date.now())
   info.textContent=m?'تغییر ارتفاع تقریبی '+m.h.toFixed(2)+' متر '+(m.id?' | پیشنهاد '+m.id+'، طبقه و مبدأ جدید را با QR تأیید کنید':''):'فشار نامعتبر'
  }catch(e){info.textContent=e.message}
 }
 get('zeroP').onclick=()=>{try{f=new Floors(anchors,level.value,+get('pressure').value);info.textContent='مبنا ثبت شد. هر ثانیه نمونه بگیرید'}catch(e){f=null;info.textContent=e.message}}
 get('sampleP').onclick=read
 get('autoP').onclick=()=>{
  if(sensor){sensor.stop();sensor=null;info.textContent='متوقف شد';return}
  if(!window.PressureSensor){info.textContent='مرورگر فشارسنج را ارائه نمی‌کند. در صورت دسترسی از فشار محلی دستی استفاده کنید.';return}
  try{sensor=new window.PressureSensor({frequency:1});sensor.onreading=()=>{get('pressure').value=sensor.pressure;read()};sensor.onerror=()=>{info.textContent='دسترسی حسگر برقرار نشد';sensor=null};sensor.start()}catch(e){sensor=null;info.textContent=e.message}
 }
}
