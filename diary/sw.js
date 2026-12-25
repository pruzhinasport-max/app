/* Pruzhina Sport — старый дневник: офлайн-режим */
const C='pruzhina-diary-v59';
const CORE=['./','./index.html','./manifest.json'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>Promise.all(CORE.map(u=>c.add(u).catch(()=>{})))).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('pruzhina-diary')&&x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET')return;const u=new URL(r.url);
 if(u.origin!==location.origin||!/^\/app\/(diary|anatomy)\//.test(u.pathname)||/\.mp4$/.test(u.pathname))return;
 const net=fetch(r).then(res=>{if(res&&res.ok){const cp=res.clone();caches.open(C).then(c=>c.match(r).then(old=>{c.put(r,cp);
   if(r.mode==='navigate'&&old){const a=old.headers.get('etag')||old.headers.get('last-modified'),b=res.headers.get('etag')||res.headers.get('last-modified');
    if(a&&b&&a!==b)self.clients.matchAll().then(cs=>cs.forEach(cl=>cl.postMessage('pz-upd')))}}))}return res});
 e.respondWith(caches.match(r).then(m=>{if(m){e.waitUntil(net.catch(()=>{}));return m}
  return net.catch(()=>caches.match(r).then(m2=>m2||(r.mode==='navigate'?caches.match('./index.html'):Response.error())))}))});
