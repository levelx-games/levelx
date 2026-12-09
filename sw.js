/* LEVEL X service worker: caches only static art. The page and games.json always come from the network so admin edits show up. */
var CACHE='lx-static-v1';
var ASSETS=['./logo.png','./icon-192.png','./icon-512.png','./icon-512-maskable.png','./manifest.json'];
self.addEventListener('install',function(e){
  e.waitUntil(caches.open(CACHE).then(function(c){ return c.addAll(ASSETS).catch(function(){}); }));
  self.skipWaiting();
});
self.addEventListener('activate',function(e){
  e.waitUntil(caches.keys().then(function(keys){
    return Promise.all(keys.filter(function(k){ return k!==CACHE; }).map(function(k){ return caches.delete(k); }));
  }));
  self.clients.claim();
});
self.addEventListener('fetch',function(e){
  if(e.request.method!=='GET') return;
  var u=new URL(e.request.url);
  if(u.origin!==self.location.origin) return;
  if(/\/covers\/|icon-\d|logo\.png|manifest\.json/.test(u.pathname)){
    e.respondWith(caches.match(e.request).then(function(hit){
      if(hit) return hit;
      return fetch(e.request).then(function(res){
        var copy=res.clone();
        caches.open(CACHE).then(function(c){ c.put(e.request,copy); });
        return res;
      });
    }));
  }
});
