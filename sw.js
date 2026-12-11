// Genereeritud: tools/build_pwa.py. Versioon muutub iga ehitusega, vana vahemälu kustutatakse.
const CACHE = "rendi-crm-f006afe652";
const LOCAL = ["./", "index.html", "skanner.html", "inventuur.html", "manifest.webmanifest", "icons/icon-192.png", "icons/icon-512.png", "icons/apple-touch-icon.png"];
const CDN = ["https://unpkg.com/@zxing/library@0.20.0/umd/index.min.js", "https://cdnjs.cloudflare.com/ajax/libs/jsbarcode/3.11.5/JsBarcode.all.min.js"];
self.addEventListener("install", e => {
  e.waitUntil(caches.open(CACHE).then(async c => {
    await c.addAll(LOCAL);
    await Promise.all(CDN.map(u => fetch(u, {mode:"no-cors"}).then(r => c.put(u, r)).catch(()=>{})));
  }).then(() => self.skipWaiting()));
});
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", e => {
  const req = e.request;
  if(req.method !== "GET") return;
  // Lehed: võrk enne, et uuendused jõuaksid kohale; ilma võrguta vahemälust.
  if(req.mode === "navigate"){
    e.respondWith(fetch(req).then(r => { const cp = r.clone(); caches.open(CACHE).then(c => c.put(req, cp)); return r; })
      .catch(() => caches.match(req, {ignoreSearch:true}).then(r => r || caches.match("index.html"))));
    return;
  }
  // Muu (teegid, fondid, ikoonid): vahemälust, taustal uuendus.
  e.respondWith(caches.match(req).then(hit => {
    const net = fetch(req).then(r => { if(r && (r.ok || r.type === "opaque")){ const cp = r.clone(); caches.open(CACHE).then(c => c.put(req, cp)); } return r; }).catch(() => hit);
    return hit || net;
  }));
});
