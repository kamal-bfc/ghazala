const CACHE='ghazala-v37';const FILES=['./','./index.html','./manifest.webmanifest','./icon.svg','./2-bg-coffee.jpg','./hdr.css','./icon-48.png','./icon-96.png','./icon-192.png','./icon-512.png','./icon-maskable-512.png','./apple-touch-icon-180.png','./splash-logo.jpg','./splash-mark.png','./splash-mask.png'];
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES)))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
 if(e.request.mode==='navigate'){e.respondWith(fetch(e.request).then(r=>{const cp=r.clone();caches.open(CACHE).then(c=>c.put('./index.html',cp)).catch(()=>{});return r;}).catch(()=>caches.match('./index.html')));return;}
 e.respondWith(caches.match(e.request).then(r=>r||fetch(e.request)));
});
const SB_URL='https://wnimwhpmdhkoolfottvh.supabase.co';
const SB_KEY='eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InduaW13aHBtZGhrb29sZm90dHZoIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTY1NjMzMjEsImV4cCI6MjExMjEzOTMyMX0.4936t2WUiSFFO2TAxjHrlHHz6hywKR3vFar1olqnuGc';
async function ack(endpoint,own,ok,err){
 try{await fetch(SB_URL+'/rest/v1/ghazala_push_ack?on_conflict=endpoint',{method:'POST',headers:{'apikey':SB_KEY,'Authorization':'Bearer '+SB_KEY,'Content-Type':'application/json','Prefer':'resolution=merge-duplicates,return=minimal'},body:JSON.stringify({endpoint:String(endpoint),owner:own||null,at:new Date().toISOString(),ua:String(navigator.userAgent||'').slice(0,200),ok:!!ok,err:err?String(err).slice(0,300):null,perm:(self.Notification?self.Notification.permission:'?')})});}catch(_){}
}
self.addEventListener('push',e=>{
 let d={};try{d=e.data.json()}catch(_){}
 const title=d.title||'غزاله',body=d.body||'';
 e.waitUntil((async()=>{
  const reg=self.registration;
  let ok=false,err=null;
  try{
   await reg.showNotification(title,{body:body,tag:d.tag||undefined,icon:'./icon.svg',badge:'./icon.svg',lang:'ar',dir:'rtl',renotify:d.tag?true:false,data:{url:d.url||'./'}});
   ok=true;
  }catch(e1){
   err='full:'+e1;
   try{await reg.showNotification(title,{body:body,tag:d.tag||undefined,data:{url:d.url||'./'}});ok=true;err=null;}catch(e2){err=err+' | plain:'+e2;}
  }
  try{const s=await reg.pushManager.getSubscription();if(s)await ack(s.endpoint,d.own,ok,err);}catch(_){}
 })());
});
self.addEventListener('notificationclick',e=>{e.notification.close();e.waitUntil(clients.matchAll({type:'window'}).then(l=>{for(const c of l){if('focus' in c)return c.focus()}return clients.openWindow('./')}))});
