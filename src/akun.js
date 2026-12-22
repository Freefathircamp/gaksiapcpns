/* Akun dan sinkron progres. Tanpa akun pun aplikasi tetap jalan penuh dari localStorage. */
(function () {
  'use strict';
  const LS = { get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }, set(k, v) { try { localStorage.setItem(k, v); } catch (e) { /* penuh atau diblokir */ } }, del(k) { try { localStorage.removeItem(k); } catch (e) { /* diblokir */ } } };
  const A = { info: null, putus: false };
  try { A.info = JSON.parse(LS.get('gsc.akun') || 'null'); } catch (e) { A.info = null; }
  const simpan = () => (A.info ? LS.set('gsc.akun', JSON.stringify(A.info)) : LS.del('gsc.akun'));
  // progres tiap akun punya laci sendiri, jadi satu HP bisa dipakai bergantian
  const TAMU = 'skdprep.v1';
  A.laci = () => (A.info ? TAMU + ':' + A.info.id : TAMU);
  A.laciSesi = () => (A.info ? 'skdprep.sesi:' + A.info.id : 'skdprep.sesi');

  async function api(metode, jalur, isi) {
    let r;
    try { r = await fetch('/api/' + jalur, { method: metode, credentials: 'same-origin', headers: isi ? { 'content-type': 'application/json' } : {}, body: isi ? JSON.stringify(isi) : undefined }); } catch (e) { const g = new Error('Tidak ada koneksi. Coba lagi kalau sudah online.'); g.kode = 0; throw g; }
    let d = null; try { d = await r.json(); } catch (e) { /* bukan JSON */ }
    if (!r.ok || !d) { const g = new Error((d && d.galat) || 'Server belum bisa dihubungi. Coba sebentar lagi.'); g.kode = r.ok ? 0 : r.status; g.isi = d; throw g; }
    return d;
  }
  // sandi diperberat di perangkat; yang dikirim cuma hasilnya
  async function kunci(email, sandi) {
    const t = new TextEncoder(), k = await crypto.subtle.importKey('raw', t.encode(sandi), 'PBKDF2', false, ['deriveBits']);
    const b = await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: t.encode('gaksiapcpns|' + email.trim().toLowerCase()), iterations: 210000 }, k, 256);
    return [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, '0')).join('');
  }
  const b64 = (u) => { let s = ''; for (let i = 0; i < u.length; i += 8192) s += String.fromCharCode.apply(null, u.subarray(i, i + 8192)); return btoa(s); };
  async function lipat(o) {
    const s = JSON.stringify(o); if (!window.CompressionStream) return 'js:' + s;
    return 'gz:' + b64(new Uint8Array(await new Response(new Blob([s]).stream().pipeThrough(new CompressionStream('gzip'))).arrayBuffer()));
  }
  async function buka(s) {
    if (!s) return null; if (s.startsWith('js:')) return JSON.parse(s.slice(3));
    const u = Uint8Array.from(atob(s.slice(3)), (c) => c.charCodeAt(0));
    return JSON.parse(await new Response(new Blob([u]).stream().pipeThrough(new DecompressionStream('gzip'))).text());
  }
  // gabung dua progres yang sempat jalan sendiri-sendiri di perangkat berbeda
  // d = angka saat terakhir sinkron; kalau ada, yang ditambahkan cuma selisihnya
  function gabung(a, b, d) {
    if (!b) return a; if (!a) return b;
    const o = Object.assign({}, b, a), dua = (k, f) => { o[k] = Object.assign({}, b[k], a[k]); Object.keys(a[k] || {}).forEach((x) => { if (b[k] && b[k][x] != null) o[k][x] = f(a[k][x], b[k][x]); }); };
    dua('ans', (x, y) => (x.n >= y.n ? x : y)); dua('cat', (x, y) => (x.n >= y.n ? x : y)); dua('days', Math.max); dua('poin', (x, y) => (x.b + x.s >= y.b + y.s ? x : y));
    if (d) {
      Object.keys(a.cat || {}).forEach((k) => { const x = a.cat[k], y = (b.cat || {})[k], z = (d.cat || {})[k] || { n: 0, c: 0, t: 0, p: 0 }; if (y && x.n >= z.n) o.cat[k] = { n: y.n + x.n - z.n, c: y.c + x.c - z.c, t: y.t + x.t - z.t, p: y.p + x.p - z.p }; });
      Object.keys(a.days || {}).forEach((k) => { const y = (b.days || {})[k], z = (d.days || {})[k] || 0; if (y != null && a.days[k] >= z) o.days[k] = y + a.days[k] - z; });
      Object.keys(a.poin || {}).forEach((k) => { const x = a.poin[k], y = (b.poin || {})[k], z = (d.poin || {})[k] || { b: 0, s: 0 }; if (y && x.b >= z.b && x.s >= z.s) o.poin[k] = { b: y.b + x.b - z.b, s: y.s + x.s - z.s }; });
    }
    const T = {}; (b.tos || []).concat(a.tos || []).forEach((t) => { T[t.ts] = t; }); o.tos = Object.values(T).sort((x, y) => x.ts - y.ts).slice(-40);
    // soal salah yang sudah beres di satu perangkat (dijawab lagi setelahnya) tidak dimunculkan lagi
    o.wrong = {}; [[a, b], [b, a]].forEach(([p, q]) => Object.keys(p.wrong || {}).forEach((id) => {
      const x = p.wrong[id], y = (q.wrong || {})[id];
      if (y) o.wrong[id] = x.ts >= y.ts ? x : y; else if (!(((q.ans || {})[id] || {}).l > x.ts)) o.wrong[id] = x;
    }));
    // menu harian: hari terbaru yang dipakai. Hari yang sama ikut daftar dari server, tanda selesainya digabung per jenis
    const m = a.menu, n = b.menu;
    if (m && n) o.menu = m.hari !== n.hari ? (m.hari > n.hari ? m : n) : { hari: n.hari, item: n.item.map((x) => (m.item.some((y) => y.j === x.j && y.done) ? Object.assign({}, x, { done: 1 }) : x)) };
    return o;
  }

  const dasar = (o) => { if (o) return LS.set('gsc.dasar', JSON.stringify({ id: A.info.id, cat: o.cat, days: o.days, poin: o.poin })); try { const d = JSON.parse(LS.get('gsc.dasar')); return d && d.id === A.info.id ? d : null; } catch (e) { return null; } };
  let H = null, jeda = null, jalan = null; // H = {ambil, ganti, ringkas, putus}
  const kotor = (v) => (v === undefined ? LS.get('gsc.kotor') === '1' : v ? LS.set('gsc.kotor', '1') : LS.del('gsc.kotor'));
  function habis() { if (A.putus) return; A.putus = true; if (H) H.putus(); }
  async function kirim(ulang) {
    if (!A.info || A.putus || !H) return true;
    clearTimeout(jeda); jeda = null; kotor(false);
    try { const isi = JSON.parse(JSON.stringify(H.ambil())), r = await api('PUT', 'progres', { versi: A.info.versi || 0, data: await lipat(isi), ringkas: H.ringkas() }); A.info.versi = r.versi; simpan(); dasar(isi); return true; } catch (e) {
      kotor(true);
      if (e.kode === 401) { habis(); return false; }
      if (e.kode === 409 && e.isi && !ulang) { await terima(e.isi, true); return kirim(true); }
      return false;
    }
  }
  // pasang progres dari server; kalau di sini ada perubahan yang belum terkirim, digabung dulu
  async function terima(p, campur) { const d = await buka(p.data); if (d) { H.ganti(campur ? gabung(H.ambil(), d, dasar()) : d); dasar(d); } A.info.versi = p.versi; simpan(); }
  const antre = () => (jalan = (jalan || Promise.resolve()).then(() => kirim()));
  A.ubah = () => { if (!A.info || A.putus) return; kotor(true); if (!jeda) jeda = setTimeout(antre, 15000); };
  A.sinkron = () => antre();
  // dipanggil sekali setelah aplikasi siap
  A.pasang = async (h) => {
    H = h; if (!A.info) return;
    document.addEventListener('visibilitychange', () => { if (document.hidden) { if (kotor()) antre(); } else hadir(); });
    window.addEventListener('online', () => { if (kotor()) antre(); });
    setInterval(hadir, 4 * 60e3);
    try {
      const s = await api('GET', 'saya'); if (!s.akun) return habis();
      Object.assign(A.info, s.akun); simpan(); h.profil();
      const p = await api('GET', 'progres');
      if (p.versi !== (A.info.versi || 0)) await terima(p, kotor() || !A.info.versi);
      if (kotor() || !p.versi) antre();
    } catch (e) { if (e.kode === 401) habis(); }
  };
  function hadir() { if (A.info && !A.putus && !document.hidden) api('POST', 'hadir', {}).catch((e) => { if (e.kode === 401) habis(); }); }

  // pindahkan progres di perangkat ini ke laci akun yang baru dibuka
  function pindah(dari, akun) {
    const ke = TAMU + ':' + akun.id, baca = (k) => { try { return JSON.parse(LS.get(k) || 'null'); } catch (e) { return null; } };
    const isi = baca(dari); if (dari === ke || !isi || !Object.keys(isi.cat || {}).length) return false;
    LS.set(ke, JSON.stringify(gabung(baca(ke), isi))); LS.set('skdprep.arsip', JSON.stringify(isi)); LS.del(dari); kotor(true); return true;
  }
  // "Ingat saya" dimatikan = info.sebentar. Kue sesinya hilang saat browser ditutup, lalu saat dibuka lagi datanya di perangkat ini ikut dibersihkan
  const BUKA = 'gsc.buka', tanda = () => { try { sessionStorage.setItem(BUKA, '1'); } catch (e) { /* diblokir */ } };
  function ingatan(akun, versi, ingat) { A.info = Object.assign({ versi }, akun); if (ingat === false) { A.info.sebentar = 1; LS.del('gsc.email'); tanda(); } else LS.set('gsc.email', akun.email); simpan(); }
  A.email = () => LS.get('gsc.email') || '';
  // dipanggil sebelum layar pertama digambar; true = sesi sebentar sudah berakhir dan datanya dibersihkan
  A.siap = async () => {
    let buka = null; try { buka = sessionStorage.getItem(BUKA); } catch (e) { /* diblokir */ }
    if (!A.info || !A.info.sebentar || buka) return false;
    try { if ((await api('GET', 'saya')).akun) { tanda(); return false; } } catch (e) { if (e.kode !== 401) return false; }
    if (kotor()) return false; // ada progres yang belum sempat terkirim: jangan dibuang, minta masuk lagi
    lupakan(); LS.del('skdprep.arsip'); return true;
  };
  const adaTamu = () => { try { return Object.keys((JSON.parse(LS.get(TAMU) || '{}').cat) || {}).length > 0; } catch (e) { return false; } };
  A.daftar = async (email, sandi, ikut, ingat) => {
    const lama = A.info ? A.laci() : TAMU, { akun } = await api('POST', 'daftar', { email, kunci: await kunci(email, sandi), ingat: ingat !== false });
    kotor(false); const bawa = (ikut || lama !== TAMU) && pindah(lama, akun); if (lama !== TAMU) LS.del('skdprep.sesi:' + A.info.id);
    ingatan(akun, 0, ingat); return bawa;
  };
  // bawa = gabungkan juga progres tamu di perangkat ini
  A.masuk = async (email, sandi, bawa, ingat) => {
    const { akun } = await api('POST', 'masuk', { email, kunci: await kunci(email, sandi), ingat: ingat !== false }), sebelum = A.info && A.info.id === akun.id ? A.info.versi : 0;
    if (!sebelum) kotor(false); if (bawa) pindah(TAMU, akun);
    ingatan(akun, sebelum || 0, ingat);
  };
  A.adaTamu = adaTamu;
  A.keluar = async () => { const ok = A.putus || !kotor() || await antre(); if (!ok) throw new Error('Progres terakhir belum terkirim. Cek koneksi, lalu coba keluar lagi.'); await api('POST', 'keluar', {}).catch((e) => { if (e.kode === 0) throw e; }); lupakan(); LS.del('skdprep.arsip'); };
  function lupakan() { LS.del(A.laci()); LS.del(A.laciSesi()); LS.del('gsc.dasar'); A.info = null; simpan(); kotor(false); }
  A.hapus = async () => { await api('DELETE', 'saya', {}); LS.del('gsc.email'); keTamu(); lupakan(); };
  A.lepas = () => { keTamu(); lupakan(); };
  // progres akun turun jadi progres tamu di perangkat ini (digabung kalau sudah ada isinya)
  function keTamu() { const baca = (k) => { try { return JSON.parse(LS.get(k) || 'null'); } catch (e) { return null; } }, isi = baca(A.laci()), ses = LS.get(A.laciSesi()); if (isi) LS.set(TAMU, JSON.stringify(gabung(isi, baca(TAMU)))); if (ses && !LS.get('skdprep.sesi')) LS.set('skdprep.sesi', ses); }
  A.atur = async (o) => { const { akun } = await api('PATCH', 'saya', o); Object.assign(A.info, akun); simpan(); };
  A.ruang = (no) => api('GET', 'ruang' + (no ? '?no=' + no : ''));
  A.papan = () => api('GET', 'papan');
  A.gabung = gabung;
  window.AKUN = A;
})();
