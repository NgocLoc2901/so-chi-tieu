const BAN='sochitieu-v15'; // Mỗi lần sửa app: tăng số này
const TEP=['./','index.html','style.css','app.js','kho.js','them.js','dep.js','nk.js','life.js','hengio.js','ct.js','manifest.webmanifest','icon-180.png','icon-192.png','icon-512.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(BAN).then(c=>c.addAll(TEP.map(u=>new Request(u,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(a=>Promise.all(a.filter(k=>k.startsWith('sochitieu-')&&k!==BAN).map(k=>caches.delete(k)))).then(()=>clients.claim())));
self.addEventListener('fetch',e=>e.respondWith(caches.open(BAN).then(c=>c.match(e.request,{ignoreSearch:true})).then(r=>r||fetch(e.request))));
