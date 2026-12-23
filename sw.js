// Droplet Studio: keeps the app available with no connection.
// Online, it always fetches the newest copy and refreshes the saved one; offline, it serves the saved copy.
const CACHE='droplet-studio';
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(CACHE).then(c=>c.addAll(['./','./index.html']).catch(()=>{})))});
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET')return;
  // on a weak connection, give up after four seconds and use the saved copy
  const ctl=new AbortController(),tm=setTimeout(()=>ctl.abort(),4000);
  e.respondWith(fetch(e.request,{signal:ctl.signal,cache:'no-cache'}).then(r=>{clearTimeout(tm);if(r.ok){const copy=r.clone();caches.open(CACHE).then(c=>c.put(e.request,copy))}return r})
    .catch(()=>caches.match(e.request,{ignoreSearch:true}).then(r=>r||caches.match('./index.html'))))});
