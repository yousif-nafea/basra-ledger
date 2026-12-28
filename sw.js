// يفتح الموقع حتى لو النت ضعيف: النت أول، وبعد 3 ثواني النسخة المحفوظة
const C='bev-801a6f2c',F=['./','app.js?v=801a6f2c','logo.png','cairo-ar.woff2','cairo-la.woff2'];
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(C).then(c=>c.addAll(F.map(f=>new Request(f,{cache:'reload'})))))});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('bev-')&&x!==C).map(x=>caches.delete(x)))).then(()=>clients.claim())));
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin)return;
 if(e.request.mode!=='navigate')return e.respondWith(caches.match(e.request).then(r=>r||fetch(e.request)));
 e.respondWith((async()=>{const c=await caches.open(C),old=await c.match('./'),net=fetch(e.request.url,{cache:'no-cache'}).then(r=>{if(r.ok&&u.pathname.endsWith('/'))e.waitUntil(c.put('./',r.clone()));return r});if(!old)return net;
  return Promise.race([net.catch(()=>old),new Promise(r=>setTimeout(r,3000,old))])})())});
