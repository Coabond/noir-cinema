const CACHE='noir-artwork-v1',HOSTS=new Set(['i.ytimg.com','i9.ytimg.com','upload.wikimedia.org','commons.wikimedia.org','m.media-amazon.com']);
self.addEventListener('install',()=>self.skipWaiting());self.addEventListener('activate',event=>event.waitUntil(self.clients.claim()));
self.addEventListener('fetch',event=>{const req=event.request,url=new URL(req.url);if(req.method!=='GET'||req.destination!=='image'||!HOSTS.has(url.hostname))return;
 event.respondWith((async()=>{const cache=await caches.open(CACHE),key=new URL(url);if(/ytimg\.com$/.test(key.hostname))key.search='';const saved=await cache.match(key.href);if(saved)return saved;
 try{const response=await fetch(req);if(response.ok||response.type==='opaque'){await cache.put(key.href,response.clone());const keys=await cache.keys();if(keys.length>4096)await cache.delete(keys[0]);}return response;}catch(error){if(saved)return saved;throw error;}})());});
