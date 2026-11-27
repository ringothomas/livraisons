/* Garde le carnet utilisable sans réseau dans les champs :
   page et listes (produits EPHY, parcelles voisines) en cache, photos aériennes déjà vues aussi. */
const V="carnet-phyto-v1";
const BASE=["./","index.html","manifest.json","icone-192.png","polygon-clipping.umd.min.js","ephy.json","rpg.json"];
self.addEventListener("install",e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(BASE)).then(()=>self.skipWaiting()))});
self.addEventListener("activate",e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n!==V&&n!=="carnet-phyto-ign").map(n=>caches.delete(n)))).then(()=>self.clients.claim()))});
self.addEventListener("fetch",e=>{
  const u=new URL(e.request.url);
  if(e.request.method!=="GET"||u.hostname.endsWith("supabase.co"))return;
  if(u.hostname==="data.geopf.fr"){
    e.respondWith(caches.open("carnet-phyto-ign").then(async c=>{const r=await c.match(e.request);if(r)return r;const n=await fetch(e.request);if(n.ok||n.type==="opaque")c.put(e.request,n.clone());return n}));return}
  if(u.origin===location.origin){
    /* réseau d'abord pour avoir la dernière version, cache si pas de réseau */
    e.respondWith(fetch(e.request).then(r=>{if(r.ok){const cl=r.clone();caches.open(V).then(c=>c.put(e.request,cl))}return r}).catch(()=>caches.match(e.request,{ignoreSearch:true}).then(r=>r||caches.match("index.html"))));
    return}
  e.respondWith(caches.match(e.request).then(r=>r||fetch(e.request).then(n=>{if(n.ok){const cl=n.clone();caches.open(V).then(c=>c.put(e.request,cl))}return n})));
});
