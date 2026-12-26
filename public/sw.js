const C='d5-v6';
self.addEventListener('install',e=>e.waitUntil((async()=>{
  const c=await caches.open(C);
  const html=await (await fetch('/index.html',{cache:'reload'})).text();
  const assets=[...html.matchAll(/(?:src|href)="(\/[^"]+)"/g)].map(m=>m[1]);
  await c.addAll([...new Set(['/','/index.html','/logo.webp',...assets])]);
  self.skipWaiting();
})()));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n!==C).map(n=>caches.delete(n)))).then(()=>clients.claim())));
self.addEventListener('fetch',e=>{
  const r=e.request;if(r.method!=='GET')return;
  const o=new URL(r.url).origin;
  if(o!==location.origin&&!o.includes('fonts.g'))return; // nunca cachear Supabase
  const save=res=>{if(res.ok||res.type==='opaque'){const x=res.clone();caches.open(C).then(c=>c.put(r,x));}return res;};
  e.respondWith(r.mode==='navigate'
    ?fetch(r).then(save).catch(()=>caches.match('/index.html'))
    :caches.match(r).then(h=>h||fetch(r).then(save)));
});
self.addEventListener('push',e=>{
  let d={};try{d=e.data.json()}catch{}
  e.waitUntil(self.registration.showNotification(d.title||'DOSSIER 5',{body:d.body||'',icon:'/icon-192.png',badge:'/badge.png',data:d.url||'/'}));
});
self.addEventListener('notificationclick',e=>{
  e.notification.close();
  e.waitUntil(clients.matchAll({type:'window'}).then(w=>w.length?w[0].focus().then(c=>e.notification.data!=='/'&&c.navigate(e.notification.data)):clients.openWindow(e.notification.data)));
});
