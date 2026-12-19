// Offline support for Superhero Training Center.
// The app itself: network first (so updates arrive right away), saved copy when offline.
// Fonts and exercise photos: saved copy first (they never change).
const CACHE = "training-center-v1";
const CORE = ["./", "./index.html", "./manifest.webmanifest", "./icon-192.png", "./icon-512.png", "./apple-touch-icon.png"];
self.addEventListener("install", e=>{
  e.waitUntil(caches.open(CACHE).then(c=> c.addAll(CORE)).catch(()=>{}));
  self.skipWaiting();
});
self.addEventListener("activate", e=>{
  e.waitUntil(caches.keys().then(keys=> Promise.all(keys.filter(k=> k !== CACHE).map(k=> caches.delete(k)))).then(()=> self.clients.claim()));
});
self.addEventListener("fetch", e=>{
  const req = e.request;
  if(req.method !== "GET") return;
  const url = new URL(req.url);
  if(url.origin === self.location.origin){
    e.respondWith(fetch(req).then(res=>{
      if(res.ok){ const copy = res.clone(); caches.open(CACHE).then(c=> c.put(req, copy)); }
      return res;
    }).catch(()=> caches.match(req, { ignoreSearch: true }).then(r=> r || caches.match("./index.html"))));
  } else if(/fonts\.googleapis\.com|fonts\.gstatic\.com|raw\.githubusercontent\.com/.test(url.host)){
    e.respondWith(caches.match(req).then(hit=> hit || fetch(req).then(res=>{
      const copy = res.clone(); caches.open(CACHE).then(c=> c.put(req, copy)); return res;
    })));
  }
});
