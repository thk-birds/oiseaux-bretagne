const C='oiseaux-v3',P='oiseaux-photos-v1';
const F=['./','index.html','manifest.webmanifest','icon-192.png','icon-512.png','icon-180.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(F)));self.skipWaiting()});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C&&x!==P).map(x=>caches.delete(x)))));self.clients.claim()});
self.addEventListener('fetch',e=>{
  const r=e.request;if(r.method!=='GET')return;
  const u=new URL(r.url);
  // Photos : depuis le cache d'abord, pour fonctionner hors ligne
  if(u.hostname==='upload.wikimedia.org'){
    e.respondWith(caches.open(P).then(c=>c.match(r).then(hit=>hit||fetch(r).then(res=>{c.put(r,res.clone());return res}))));
    return;
  }
  if(u.origin!==location.origin&&!u.hostname.endsWith('gstatic.com')&&!u.hostname.endsWith('googleapis.com'))return;
  // Appli : réseau d'abord (mises à jour), cache si hors ligne
  e.respondWith(fetch(r,u.origin===location.origin?{cache:'no-cache'}:{}).then(res=>{const cp=res.clone();caches.open(C).then(c=>c.put(r,cp));return res}).catch(()=>caches.match(r,{ignoreSearch:true})));
});
