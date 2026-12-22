// V diisi tools/build.sh. Nama folder kode berganti tiap isi berubah, jadi cache tidak bisa berisi campuran dua rilis.
const V = '9b1cd66375', C = 'skd-' + V, R = 'r/' + V + '/';
const KODE = ['gen.js', 'materi.js', 'app.js', 'viz.js', 'papan.js', 'papan.css', 'ruang.js', 'ruang.css', 'akun.js', 'gaya.css'].map((f) => R + f);
const FILES = ['bank-1.json', 'bank-2.json', 'bank-3.json', 'bank-4.json', 'bank-5.json', 'extras.json', 'icon.svg', 'manifest.webmanifest', 'jakarta.woff2'];
self.addEventListener('install', (e) => { e.waitUntil((async () => {
  // server yang belum rata bisa memberi halaman lama atau 404: batalkan, versi lama tetap dipakai, nanti dicoba lagi
  const h = await fetch('./', { cache: 'reload' }); if (!h.ok || !(await h.clone().text()).includes(R)) throw new Error('rilis belum rata');
  const c = await caches.open(C); await c.addAll(KODE.concat(FILES)); await c.put('./', h); await self.skipWaiting();
})()); });
self.addEventListener('activate', (e) => { e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== C).map((k) => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', (e) => {
  const u = new URL(e.request.url); if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  if (u.pathname.startsWith('/api/')) return; // data akun selalu langsung dari server
  const buka = e.request.mode === 'navigate' && /^\/(index\.html)?$/.test(u.pathname), kode = u.pathname.startsWith('/r/');
  e.respondWith(caches.open(C).then((c) => c.match(buka ? './' : e.request, { ignoreSearch: true }).then((hit) => {
    if (hit && (buka || kode)) return hit; // halaman dan kodenya selalu satu versi; pembaruan lewat sw.js baru
    const net = fetch(e.request).then((r) => { if (r.ok && !buka && !kode) c.put(e.request, r.clone()); return r; });
    return hit ? (net.catch(() => {}), hit) : net;
  })));
});
