const V='pz-trainer-v1',CORE=['./','index.html','course.js','manifest.json','../icon-192.png','../icon-512.png','../icon-180.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(CORE)).catch(()=>{}));self.skipWaiting()});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('pz-trainer')&&x!==V).map(x=>caches.delete(x)))));self.clients.claim()});
/* сеть сначала — чтобы новые уроки появлялись сразу; без сети — из кэша */
self.addEventListener('fetch',e=>{if(e.request.method!=='GET')return;e.respondWith(fetch(e.request).then(r=>{const cp=r.clone();caches.open(V).then(c=>c.put(e.request,cp)).catch(()=>{});return r}).catch(()=>caches.match(e.request)))});
