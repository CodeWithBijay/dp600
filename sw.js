// keeps a copy of the site so it opens without internet
const CACHE='dp600-v2';
const SQL='https://cdnjs.cloudflare.com/ajax/libs/sql.js/1.10.3/sql-asm.js';
const FILES=["./", "index.html", "manifest.webmanifest", "icon-192.png", "icon-512.png", "apple-touch-icon.png", "data1.js", "data2.js", "data3.js", "why1.js", "why2.js", "art.js", "data4.js", "data5.js", "data6.js", "data7.js", "data8.js", "bank.js", "keys.js", "examples.js", "lesson.js", "begin.js", "guide.js", "labs.js", "road.js", "more.js", "extra.js", "plus.js", "app.js", "pwa.js"];
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(async c=>{await c.addAll(FILES.map(f=>new Request(f,{cache:'reload'})));await c.add(SQL).catch(()=>{})}).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n!==CACHE).map(n=>caches.delete(n)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
 const r=e.request,u=new URL(r.url),own=u.origin===location.origin;
 if(r.method!=='GET'||!(own||r.url===SQL||u.hostname.startsWith('fonts.')))return;
 const keep=res=>{if(res.ok||res.type==='opaque'){const copy=res.clone();e.waitUntil(caches.open(CACHE).then(c=>c.put(r,copy)))}return res};
 // our own files: newest from the network, saved copy when offline. Fonts and the SQL engine: saved copy first
 e.respondWith(own?fetch(r,{cache:'no-cache'}).then(keep).catch(()=>caches.match(r,{ignoreSearch:true}).then(m=>m||caches.match('index.html')))
  :caches.match(r).then(m=>m||fetch(r).then(keep)));
});
