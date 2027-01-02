/* Pruzhina Sport service worker: офлайн-режим */
const C='pruzhina-v243';
const CORE=['./','./index.html','./manifest.json','./icon-192.png','./icon-512.png','./recipes.json','./sportpit.json','./recipes_en.json','./sportpit_en.json','./privacy.html','./menu4.json','./menu_fs.json','./fonts/pz-roboto.woff','./sounds/otschet.mp3'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>Promise.all(CORE.map(u=>c.add(u).catch(()=>{})))).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('pruzhina-v')&&x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET')return;const u=new URL(r.url);
 if(u.origin!==location.origin||/\.mp4$/.test(u.pathname))return;
 // сначала то, что уже есть в телефоне (мгновенно), а свежую версию качаем в фоне — она будет при следующем открытии
 const net=fetch(r).then(res=>{if(res&&res.ok){const cp=res.clone();caches.open(C).then(c=>c.match(r).then(old=>{c.put(r,cp);
   if(r.mode==='navigate'&&old){const a=old.headers.get('etag')||old.headers.get('last-modified'),b=res.headers.get('etag')||res.headers.get('last-modified');
    if(a&&b&&a!==b)self.clients.matchAll().then(cs=>cs.forEach(cl=>cl.postMessage('pz-upd')))}}))}return res});
 e.respondWith(caches.match(r).then(m=>{if(m){e.waitUntil(net.catch(()=>{}));return m}
  return net.catch(()=>caches.match(r).then(m2=>m2||(r.mode==='navigate'?caches.match('./index.html'):Response.error())))}))});
