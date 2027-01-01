// Réseau d'abord (toujours la dernière version), copie locale si pas de réseau.
// Le domaine est partagé avec d'autres applis : ne toucher qu'à ce cache.
const CACHE='temps-service';
const FICHIERS=['./','index.html','manifest.webmanifest','icons/icon-192.png','icons/icon-512.png'];
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FICHIERS)))});
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET'||!e.request.url.startsWith(self.registration.scope))return;
  e.respondWith((async()=>{
    const c=await caches.open(CACHE);
    try{
      const r=await fetch(e.request,{signal:AbortSignal.timeout(4000)});
      if(r.ok)e.waitUntil(c.put(e.request,r.clone()));
      return r;
    }catch(x){return await c.match(e.request,{ignoreSearch:true})||Response.error()}
  })());
});
