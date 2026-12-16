// ZeroAI offline shell cache (app files only; model files cached by Transformers.js).
const CACHE='zeroai-shell-v1';
const FILES=['./','index.html','how-it-works.html','faq.html','privacy.html','terms.html','about.html','contact.html','assets/style.css','assets/app.js','assets/engine.js','assets/ai-worker.js'];
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE&&!k.includes('transformers')).map(k=>caches.delete(k))))));
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET')return;
  e.respondWith(caches.match(e.request).then(hit=>hit||fetch(e.request).then(res=>{
    const copy=res.clone();
    if(new URL(e.request.url).origin===location.origin)caches.open(CACHE).then(c=>c.put(e.request,copy));
    return res;
  }).catch(()=>caches.match('index.html'))));
});
