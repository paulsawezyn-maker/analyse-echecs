// Hors ligne : les fichiers de l'app viennent du réseau quand il répond, sinon du cache.
// lib/ (moteur, échiquier) ne change pas : cache d'abord. Changer C à chaque version.
const C='analyse-echecs-v10';
const F=['./','index.html','app.css','app.js','analysis.js','engine.js','store.js','trainer.js','repertoire.js','openings.json','manifest.webmanifest','icon-180.png','icon-512.png',
 'lib/chess.js','lib/chessground.min.js','lib/chessground.css','lib/stockfish-19-lite-single.js','lib/stockfish-19-lite-single.wasm'];
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(C).then(c=>c.addAll(F.map(f=>new Request(f,{cache:'reload'})))))});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('analyse-echecs-')&&x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
 const u=new URL(e.request.url);
 if(e.request.method!=='GET'||u.origin!==location.origin)return;
 const cached=()=>caches.match(e.request,{ignoreSearch:true});
 const net=()=>fetch(e.request).then(r=>{if(r.ok){const k=r.clone();e.waitUntil(caches.open(C).then(c=>c.put(e.request,k)))}return r});
 e.respondWith(u.pathname.includes('/lib/')?cached().then(r=>r||net()):net().catch(()=>cached().then(r=>r||caches.match('index.html'))));
});
