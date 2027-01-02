/* Моя жизнь — моя мечта: офлайн-режим и уведомления */
const C='mechta-v25';
const CORE=['./','./index.html','./manifest.json','./dream-gold-192.png','./dream-gold-512.png','./dream-gold-180.png','./img/hero.jpg','./old.html','./img/c-now.jpg','./img/c-done.jpg','./img/c-global.jpg','./img/n-logo.png',...[1,2,3,4,5,6,7,8,9,10].map(n=>'./img/af-'+n+'.jpg'),...['hero','goals','wishes','aff','done','goalhead','wishhead','itm','ity','me','gy','gm','gg'].map(n=>'./img/n-'+n+'.jpg'),'../icon-192.png','../icon-512.png',...['wishes','board','goals','finance','travel','ideal','gratitude','letters','achievements','today','dreams','family','later','balance','stats'].map(n=>'./img/'+n+'.jpg')];
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>Promise.all(CORE.map(u=>c.add(u).catch(()=>{})))).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('mechta')&&x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET')return;const u=new URL(r.url);
 const font=/fonts\.(googleapis|gstatic)\.com$/.test(u.hostname);
 if(!font&&(u.origin!==location.origin||!(u.pathname.startsWith('/app/mechta/')||/^\/app\/icon-(192|512)\.png$/.test(u.pathname))))return;
 e.respondWith(fetch(r).then(res=>{if(res&&(res.ok||res.type==='opaque')){const cp=res.clone();caches.open(C).then(c=>c.put(r,cp))}return res}).catch(()=>caches.match(r).then(m=>m||(r.mode==='navigate'?caches.match('./index.html'):Response.error()))))});
self.addEventListener('notificationclick',e=>{e.notification.close();e.waitUntil(clients.matchAll({type:'window'}).then(l=>l.length?l[0].focus():clients.openWindow('./')))});
