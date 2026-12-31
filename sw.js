// Garde l'appli elle-même sur le téléphone. Les tuiles de carte sont gérées à part (IndexedDB).
const CACHE = 'appli-v1', FILES = ['./', 'manifest.webmanifest', 'icon-180.png', 'icon-512.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES))); self.skipWaiting(); });
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url), font = /(^|\.)fonts\.(googleapis|gstatic)\.com$/.test(u.hostname);
  if (e.request.method !== 'GET' || u.pathname.includes('/neige/') || (u.origin !== location.origin && !font)) return;
  e.respondWith((async () => {
    const c = await caches.open(CACHE), key = e.request.mode === 'navigate' ? './' : e.request;
    const hit = await c.match(key);
    const net = fetch(e.request).then(async r => { if (r.ok) await c.put(key, r.clone()); return r; });
    e.waitUntil(net.catch(() => {}));
    if (!hit) return net;
    if (font) return hit;
    // Dernière version si le réseau répond en moins de 3 s, sinon la version enregistrée
    return Promise.race([net.then(r => r.ok ? r : hit), new Promise(r => setTimeout(() => r(hit), 3000))]).catch(() => hit);
  })());
});
