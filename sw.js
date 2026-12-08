const V='fin-v34',F=['./','index.html','calc.js','jdate.js','manifest.json','icon.svg','icon-180.png','icon-192.png','icon-512.png','css/Vazirmatn-font-face.css','css/IRANSans-font-face.css','fonts/Vazirmatn-wght.woff2','fonts/IRANSansWeb.woff2','fonts/IRANSansWeb_Bold.woff2','fonts/IRANSansWeb_Light.woff2','fonts/IRANSansWeb_Medium.woff2'];
self.addEventListener('install',e=>e.waitUntil(caches.open(V).then(c=>c.addAll(F.map(u=>new Request(u,{cache:'reload'}))))));
self.addEventListener('message',e=>{if(e.data==='SKIP_WAITING')self.skipWaiting()});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==V).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{if(new URL(e.request.url).origin!==location.origin)return;e.respondWith(caches.match(e.request).then(r=>r||fetch(e.request).then(res=>{if(res.ok&&e.request.method==='GET'){const cp=res.clone();caches.open(V).then(c=>c.put(e.request,cp))}return res})))});

self.addEventListener('notificationclick',e=>{e.notification.close();e.waitUntil(clients.matchAll({type:'window'}).then(l=>l.length?l[0].focus():clients.openWindow('./')))});
