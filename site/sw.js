const C = 'skd-v10';
const FILES = ['./', 'index.html', 'gen.js', 'materi.js', 'app.js', 'bank-1.json', 'bank-2.json', 'bank-3.json', 'bank-4.json', 'bank-5.json', 'extras.json', 'icon.svg', 'manifest.webmanifest', 'viz.js', 'papan.js', 'papan.css', 'ruang.js', 'ruang.css', 'akun.js', 'gaya.css', 'jakarta.woff2'];
self.addEventListener('install', (e) => { e.waitUntil(caches.open(C).then((c) => c.addAll(FILES)).then(() => self.skipWaiting())); });
self.addEventListener('activate', (e) => { e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== C).map((k) => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  if (new URL(e.request.url).pathname.startsWith('/api/')) return; // data akun selalu langsung dari server
  e.respondWith(caches.open(C).then((c) => c.match(e.request, { ignoreSearch: true }).then((hit) => {
    const net = fetch(e.request).then((r) => { if (r.ok) c.put(e.request, r.clone()); return r; }).catch(() => hit);
    return hit || net;
  })));
});
