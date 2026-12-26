/* © PRUZHINA SPORT — офлайн для «Анатомии». Меняешь файлы — подними V */
const V='pz-anat-v12',CORE=['./','app.js?v=12','data.js?v=10','manifest.json','icon-192.png','icon-512.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>Promise.all(CORE.map(u=>c.add(u).catch(()=>{})))).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('pz-anat')&&x!==V).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{const r=e.request,u=new URL(r.url);if(r.method!=='GET'||u.origin!==location.origin||/\.mp4$/.test(u.pathname))return;
 const key=r.mode==='navigate'?new URL('./',self.registration.scope).href:r,put=x=>{if(x&&x.ok){const c=x.clone();e.waitUntil(caches.open(V).then(q=>q.put(key,c)).catch(()=>{}))}return x};
 /* модель и картинки — сразу из телефона, страница и код — сначала из сети */
 if(/\.(glb|webp|jpg|png)$/.test(u.pathname)||/anat3d\.js|ex3d\.js/.test(u.pathname))e.respondWith(caches.open(V).then(c=>c.match(key)).then(m=>m||fetch(r).then(put)));
 else e.respondWith(fetch(r).then(put).catch(()=>caches.open(V).then(c=>c.match(key)).then(m=>m||Response.error())))});
