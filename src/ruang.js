/* Ruang ujian CAT aksonometris. Dimuat setelah viz.js, gayanya di ruang.css.
   VIZ.ruang       gambar diam (string HTML)
   VIZ.ruangHidup  menghidupkan wadah: geser untuk memutar kamera, ketuk orang, gerak kecil
   VIZ.ruangBaru   data baru tanpa menggambar ulang; yang datang dan pergi berjalan */
(function () {
  'use strict';
  const esc = (s) => String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const ISI = 24, f = (n) => Math.round(n * 100) / 100 || 0, f3 = (n) => Math.round(n * 1e4) / 1e4 || 0, RAD = Math.PI / 180;
  const jepit = (n, a, b) => Math.max(a, Math.min(b, n));
  const GAYA = ['Rambut pendek', 'Hijab', 'Rambut panjang', 'Kuncir kuda', 'Rambut keriting', 'Cepol'];
  let urut = 0, pernahDiayun = false;
  const HIDUP = new WeakMap();

  // ---------- orang tampak belakang; titik 0,0 = tengah kepala ----------
  const TELINGA = '<circle class="rk-kulit" cx="-7.5" cy="1.4" r="1.9"/><circle class="rk-kulit" cx="7.5" cy="1.4" r="1.9"/>';
  const LEHER = '<path class="rk-kulit" d="M-3.3 4h6.6v7.5q-3.3 2-6.6 0z"/>';
  const KERAH = '<path class="rk-kerah" d="M-5 10.2q5 3 10 0l.8 2.4q-5.8 3-11.6 0z"/>';
  const BATOK = '<path class="rk-rambut" d="M-7.5 1C-8.5-5.8-4.8-9.3 0-9.3S8.5-5.8 7.5 1C7.2 4.6 5 6.9 3.3 7.3H-3.3C-5 6.9-7.2 4.6-7.5 1z"/>';
  const IKAL = '<path class="rk-rambut" d="M-7 6.5a4 4 0 0 1-2.8-5.3 4 4 0 0 1 .4-6 4 4 0 0 1 4-4.6 4.6 4.6 0 0 1 5.4-1.4 4.6 4.6 0 0 1 5.4 1.4 4 4 0 0 1 4 4.6 4 4 0 0 1 .4 6A4 4 0 0 1 7 6.5 4.2 4.2 0 0 1 2.3 8.2a3.6 3.6 0 0 1-4.6 0A4.2 4.2 0 0 1-7 6.5z"/>';
  const KERUDUNG = '<path class="rk-hijab" d="M0-9.7C-6-9.7-8.8-5.6-8.6-.2-8.5 4-9.8 8-13 12-9 15-4.5 16.5 0 20.5 4.5 16.5 9 15 13 12 9.8 8 8.5 4 8.6-.2 8.8-5.6 6-9.7 0-9.7z"/>';
  const GERAI = '<path class="rk-rambut" d="M0-9.5C-6-9.5-8.7-5.6-8.6 0-8.5 6-10 11-9 17.5-4 20 4 20 9 17.5 10 11 8.5 6 8.6 0 8.7-5.6 6-9.5 0-9.5z"/>';
  const helai = (d) => `<path class="rk-helai" d="${d}"/>`;
  const KEPALA = [
    TELINGA + LEHER + KERAH + BATOK + helai('M.5-5.8c-2.6.2-3.6 2.2-2.6 3.8M1.8-5.2c2 .8 2.8 2.4 2.4 4.2'),
    KERUDUNG + helai('M-6 5.5Q0 9.5 6 5.5M-8.5 11Q-3.5 13 0 17.5M8.5 11Q3.5 13 0 17.5'),
    GERAI + helai('M0-9v9M-3.8 1.5Q-4.8 9-4.2 16M3.8 1.5Q4.8 9 4.2 16M0 3v14'),
    TELINGA + LEHER + KERAH + BATOK + '<path class="rk-rambut rk-tepi" d="M-2.2-3.5C-5 2-5.4 10 0 17.5 5.4 10 5 2 2.2-3.5z"/><path class="rk-ikat" d="M-2.6-3.4h5.2"/>' + helai('M0 1v10'),
    LEHER + KERAH + IKAL + helai('M-5.5-3.5a2 2 0 0 1 3.2-1.2M1-5.8a2 2 0 0 1 3.5.6M-4.5 2.6a2 2 0 0 1 3.3-.6M2 .8a2 2 0 0 1 3.4.4'),
    TELINGA + LEHER + KERAH + BATOK + helai('M-4.8 3.5Q-3.6-2.5-1.2-4.6M4.8 3.5Q3.6-2.5 1.2-4.6') + '<circle class="rk-rambut rk-tepi" cy="-8" r="4.7"/>' + helai('M-2.2-8.5a2.4 2.4 0 0 1 4.2-.8')
  ];
  // ---------- tampak depan, dipakai saat orangnya menoleh ----------
  const WAJAH = '<path class="rk-kulit" d="M-6.9-1.5C-6.9-6-4-8 0-8S6.9-6 6.9-1.5C6.9 4 3.6 7.6 0 7.6S-6.9 4-6.9-1.5z"/><path class="rk-mata" d="M-2.7.2v.8M2.7.2v.8"/><path class="rk-senyum" d="M-2.2 3.6Q0 5.6 2.2 3.6"/>';
  const PONI = '<path class="rk-rambut" d="M-7.6 1C-8.6-6-4.8-9.5 0-9.5S8.6-6 7.6 1C6.8-1 6.4-2.6 5.6-4 2.5-3-1.5-3.4-3.6-5.2-4.6-3.4-6.6-2-7.6 1z"/>';
  const BELAH = '<path class="rk-rambut" d="M-7.7 1.5C-8.6-6-4.8-9.5 0-9.5S8.6-6 7.7 1.5C7-2.4 4-4.4 0-6.2-4-4.4-7-2.4-7.7 1.5z"/>';
  const KERAH2 = '<path class="rk-kerah" d="M-4.6 9.8L0 14.5 4.6 9.8 6.2 12.5 2.2 17 0 14.5-2.2 17-6.2 12.5z"/>';
  const MUKA = [
    TELINGA + LEHER + KERAH2 + WAJAH + PONI,
    KERUDUNG + '<path class="rk-kulit" d="M-5.7-1C-5.7-5.4-3.3-6.8 0-6.8S5.7-5.4 5.7-1C5.7 3.8 3 6.6 0 6.6S-5.7 3.8-5.7-1z"/><path class="rk-mata" d="M-2.5.2v.8M2.5.2v.8"/><path class="rk-senyum" d="M-2 3.4Q0 5.2 2 3.4"/>' + helai('M-7.5 9Q0 13 6 7.5M-3 10.8Q0 14 .5 18'),
    GERAI + LEHER + KERAH2 + WAJAH + BELAH + '<path class="rk-rambut" d="M-7.7 0C-6.4 5-6.6 11-6.2 17L-9 17.5C-10 11-8.5 6-7.7 0zM7.7 0C6.4 5 6.6 11 6.2 17L9 17.5C10 11 8.5 6 7.7 0z"/>',
    '<path class="rk-rambut rk-tepi" d="M5-5C11-5 12 4 9.5 12 6.5 9 6 3 5-5z"/>' + TELINGA + LEHER + KERAH2 + WAJAH + BELAH,
    IKAL + LEHER + KERAH2 + WAJAH + '<path class="rk-rambut" d="M-7.6 0a3 3 0 0 1-.4-5.5A4 4 0 0 1-3-9.5 4.6 4.6 0 0 1 3-9.5 4 4 0 0 1 8-5.5 3 3 0 0 1 7.6 0 2.6 2.6 0 0 1 4.6-3.2 2.8 2.8 0 0 1 0-4 2.8 2.8 0 0 1-4.6-3.2 2.6 2.6 0 0 1-7.6 0z"/>',
    '<circle class="rk-rambut rk-tepi" cy="-10.5" r="4.4"/>' + TELINGA + LEHER + KERAH2 + WAJAH + BELAH
  ];
  const BADAN = '<path class="rk-baju" d="M-5 11C-10 11.5-12.4 13-12.3 17.5L-11 33H11L12.3 17.5C12.4 13 10 11.5 5 11 2 13-2 13-5 11z"/>';
  const lengan = (cls, d, tangan) => `<g class="${cls}"><path class="rk-lg-t" d="${d}"/><path class="rk-lg-i" d="${d}"/>${tangan ? `<circle class="rk-kulit" cx="${tangan[0]}" cy="${tangan[1]}" r="2.5"/>` : ''}</g>`;
  const LENGAN = lengan('rk-lg rk-lga', 'M-10.4 15.6L-13.4 26.4L-9 30') + lengan('rk-lg rk-lgb', 'M10.4 15.6L13.4 26.4L9 30');
  const KEMEJA = LENGAN + BADAN;
  const gayaDari = (o) => (Number.isInteger(o.gaya) && o.gaya >= 0 && o.gaya < 6 ? o.gaya : o.kursi % 6);
  const warna = (ks) => (ks * 7 + 1) % 3;

  function gaya(i) {
    const g = GAYA[i] ? +i : 0;
    return `<svg class="rk-ava rk-w${[0, 1, 2, 1, 0, 2][g]}" viewBox="-20 -17 40 40" aria-hidden="true">${KEMEJA}${KEPALA[g]}</svg>`;
  }

  // ---------- waktu: selalu WIB, apa pun zona perangkatnya ----------
  const wib = (t) => { const d = new Date((t == null || isNaN(+t) ? Date.now() : +t) + 252e5); return { j: d.getUTCHours(), m: d.getUTCMinutes(), d: d.getUTCSeconds() }; };
  const waktu = (w) => (w.j >= 5 && w.j < 10 ? 'pagi' : w.j >= 10 && w.j < 15 ? 'siang' : w.j >= 15 && (w.j < 18 || (w.j === 18 && w.m < 15)) ? 'sore' : 'malam');
  const jamTeks = (w) => String(w.j).padStart(2, '0') + '.' + String(w.m).padStart(2, '0');

  // ---------- denah: kolom, jarak kursi, arah kamera (sudut = posisi diam, maks = batas putar) ----------
  const DENAH = {
    hp: { kol: 4, px: 58.5, py: 100, tepi: 8, muka: 84, ekor: 18, sudut: 11, maks: 15, angkat: 48, tinggi: 116, jarak: 118 },
    lebar: { kol: 6, px: 88, py: 122, tepi: 16, muka: 92, ekor: 34, sudut: 24, maks: 31, angkat: 46, tinggi: 132, jarak: 122 }
  };

  // Semua ukuran layar untuk satu sudut kamera. Memutar kamera = menghitung ini lagi.
  function proyeksi(D, baris, sudut) {
    const s = Math.sin(sudut * RAD), c = Math.cos(sudut * RAD), k = Math.sin(D.angkat * RAD), h = Math.cos(D.angkat * RAD), as = Math.abs(s);
    const LX = D.kol * D.px + 2 * D.tepi, LY = D.muka + (baris - 1) * D.py + D.ekor, H = D.tinggi;
    const W = LX * c + LY * as + 6, T = (LX * as + LY * c) * k + H * h + 14;
    const ox = s >= 0 ? LY * s + 3 : 3, oy = H * h + 3 + (s < 0 ? LX * as * k : 0);
    const v = (x, y, z) => [f(x * c - y * s), f((x * s + y * c) * k - z * h)];
    const P = (x, y, z) => { const q = v(x, y, z); return [f(q[0] + ox), f(q[1] + oy)]; };
    return { D, baris, s, c, k, h, LX, LY, H, W, T, v, P, kanan: s >= 0, zoom: 1, gx: 0, gy: 0 };
  }
  // kanvas tetap seukuran posisi diam; saat diputar ruangnya sedikit menjauh supaya selalu muat
  function kamera(D, baris, sudut) {
    const A = proyeksi(D, baris, D.sudut), G = sudut === D.sudut ? A : proyeksi(D, baris, sudut);
    G.W0 = f(A.W); G.T0 = f(A.T); G.zoom = Math.min(1, A.W / G.W, A.T / G.T);
    G.gx = (A.W - G.W * G.zoom) / 2; G.gy = (A.T - G.T * G.zoom) / 2;
    G.layar = (x, y, z) => { const q = G.P(x, y, z); return [q[0] * G.zoom + G.gx, q[1] * G.zoom + G.gy]; };
    return G;
  }

  const garisD = (A) => 'M' + A.map((q) => q.join(' ')).join('L') + 'z';
  const jendelaSamping = (G) => { const n = Math.max(1, Math.floor((G.LY - 40) / G.D.jarak)), y0 = (G.LY - (n - 1) * G.D.jarak - 56) / 2; return Array.from({ length: n }, (_, i) => y0 + i * G.D.jarak); };
  const jendelaDepan = (G) => (G.D.kol > 4 ? [30, 112, G.LX - 168, G.LX - 86] : [16, G.LX - 72]);
  const saklarX = (G) => (G.D.kol > 4 ? 196 : 86);

  // lapisan meja per baris, digambar sekaligus untuk semua kursi sebaris: p = ada yang punya, k = kosong
  const LAPIS = ['by', 'ma', 'mm', 'ms', 'pd', 'pp', 'kk', 'om', 'os', 'mt', 'kl', 'ny', 'bl'], LAPIS_K = LAPIS.filter((n) => !/pd|ny|bl/.test(n));
  const WARNA = { by: 'bayang', ma: 'meja-a', mm: 'meja-m', ms: 'meja-s', pd: 'pendar', pp: 'papan', kk: 'mati', om: 'mon-m', os: 'mon-s', mt: 'mati', kl: 'kilap', ny: 'nyala', bl: 'bilah' };

  // d (bentuk) dan t (transform) semua bagian yang ikut berubah saat kamera berputar
  function bagian(G, wk, S) {
    const { v, P, s, c, k, h, LX, LY, H, D } = G, d = {}, t = {}, M = {};
    // potongan meja dan monitor: titik awal + jalur relatif, supaya tinggal digeser ke tiap kursi
    const pola = (n, A) => { let r = ''; for (let i = 1; i < A.length; i++) r += `l${f(A[i][0] - A[i - 1][0])} ${f(A[i][1] - A[i - 1][1])}`; (M[n] = M[n] || []).push([A[0][0], A[0][1], r + 'z']); };
    const balok = (a, m, sm, x, y, z, w, dl, tg) => {
      const sx = G.kanan ? x + w : x;
      pola(a, [v(x, y, z + tg), v(x + w, y, z + tg), v(x + w, y + dl, z + tg), v(x, y + dl, z + tg)]);
      pola(m, [v(x, y + dl, z + tg), v(x + w, y + dl, z + tg), v(x + w, y + dl, z), v(x, y + dl, z)]);
      pola(sm, [v(sx, y + dl, z + tg), v(sx, y, z + tg), v(sx, y, z), v(sx, y + dl, z)]);
    };
    const bidang = (q) => `matrix(${f3(c)} ${f3(s * k)} 0 ${f3(h)} ${q[0]} ${q[1]})`, geser = (q) => `translate(${q[0]} ${q[1]})`;
    balok('ma', 'mm', 'ms', -24, -52, 0, 48, 27, 28); balok('kk', 'kk', 'kk', -4, -47, 28, 8, 5, 4); balok('kk', 'om', 'os', -20, -49, 31, 40, 3, 31);
    pola('pp', [v(-11, -36, 28.5), v(9, -36, 28.5), v(9, -29, 28.5), v(-11, -29, 28.5)]);
    pola('pd', [v(-20, -45, 28.2), v(20, -45, 28.2), v(23, -26, 28.2), v(-23, -26, 28.2)]);
    const kaca = (x, y) => v(x - 18, -46, 60 - y);
    pola('ny', [kaca(0, 0), kaca(36, 0), kaca(36, 26), kaca(0, 26)]); pola('bl', [kaca(0, 0), kaca(36, 0), kaca(36, 5), kaca(0, 5)]); pola('kl', [kaca(22, 0), kaca(30, 0), kaca(16, 26), kaca(8, 26)]);
    const by = v(0, -30, 0); M.by = [[by[0] - 27, by[1] + 1, 'a27 10 0 1 0 54 0a27 10 0 1 0-54 0z']];
    for (let b = 0; b < G.baris; b++) {
      LAPIS.forEach((n) => { d[b + 'p' + n] = ''; }); LAPIS_K.forEach((n) => { d[b + 'k' + n] = ''; });
      for (let i = 0; i < D.kol; i++) {
        const ks = S.ks0 + b * D.kol + i, p = S.punya[ks], q = P(D.tepi + (i + 0.5) * D.px, D.muka + b * D.py, 0), on = p && p.online && !S.datangi.has(ks);
        (p ? LAPIS : LAPIS_K).forEach((n) => { if ((n === 'pd' || n === 'ny' || n === 'bl') ? !on : (n === 'mt' || n === 'kl') && on) return; for (const m of M[n === 'mt' ? 'ny' : n]) d[b + (p ? 'p' : 'k') + n] += `M${f(q[0] + m[0])} ${f(q[1] + m[1])}${m[2]}`; });
      }
    }
    t.ly = bidang(v(-18, -46, 60)); t.gl = geser(v(G.kanan ? 17 : -17, -31, 28)); t.mm = geser(v(G.kanan ? -21 : 5, -45, 63)) + ' rotate(5)'; t.kd = geser(v(0, -9, 0));
    const uw = D.px / 2 - 3; d.al = garisD([v(-uw, -56, 0), v(uw, -56, 0), v(uw, 11, 0), v(-uw, 11, 0)]);

    // cangkang
    const A = P(0, 0, 0), B = P(LX, 0, 0), C = P(LX, LY, 0), E = P(0, LY, 0), at = (q, n) => [q[0], f(q[1] - n)], up = H * h, dd = 30 * h, tb = (q) => [q[0], q[1] + 8];
    const X = G.kanan ? 0 : LX, U = G.kanan ? A : B, V = G.kanan ? E : C;
    t.dunia = `translate(${f(G.gx)} ${f(G.gy)}) scale(${f3(G.zoom)})`;
    d.tb = G.kanan ? garisD([E, C, B, tb(B), tb(C), tb(E)]) : garisD([C, E, A, tb(A), tb(E), tb(C)]);
    d.lt = garisD([A, B, C, E]);
    let u = ''; for (let i = 1; i < D.kol; i++) u += `M${P(D.tepi + i * D.px, 0, 0).join(' ')}L${P(D.tepi + i * D.px, LY, 0).join(' ')}`;
    for (let i = 0; i < G.baris; i++) u += `M${P(0, D.muka + i * D.py + 14, 0).join(' ')}L${P(LX, D.muka + i * D.py + 14, 0).join(' ')}`;
    d.ub = u;
    d.d2 = garisD([U, V, at(V, up), at(U, up)]); d.e2 = garisD([U, V, at(V, dd), at(U, dd)]);
    d.d1 = garisD([A, B, at(B, up), at(A, up)]); d.e1 = garisD([A, B, at(B, dd), at(A, dd)]);
    d.sd = `M${at(V, up).join(' ')}L${at(U, up).join(' ')}L${at(G.kanan ? B : A, up).join(' ')}M${U.join(' ')}V${at(U, up)[1]}`;
    // cahaya jendela samping jatuh ke lantai; pagi dan sore lebih panjang
    const pj = wk === 'siang' ? 46 : 104, gs = wk === 'sore' ? -26 : 26, X1 = G.kanan ? 10 : LX - 10, X2 = G.kanan ? 10 + pj : LX - 10 - pj;
    jendelaSamping(G).forEach((y, i) => {
      const q = P(X, y, H - 17); t['js' + i] = `matrix(${f3(-s)} ${f3(c * k)} 0 ${f3(h)} ${q[0]} ${q[1]})`;
      d['ch' + i] = garisD([P(X1, y + gs * 0.2, 0), P(X2, y + gs, 0), P(X2, y + 52 + gs, 0), P(X1, y + 52 + gs * 0.2, 0)]);
    });
    jendelaDepan(G).forEach((x, i) => { t['jd' + i] = bidang(P(x, 0, H - 17)); });
    t.jam = bidang(P(LX / 2, 0, H - 31)); t.sk = bidang(P(saklarX(G), 0, 54));
    return { d, t };
  }

  // ---------- satu adegan: data, ukuran, dan potongan markupnya ----------
  function adegan(orang, o, hidup) {
    const no = Math.max(1, o.ruang | 0), awal = (no - 1) * ISI, ringkas = !!o.ringkas, saya = +o.saya || 0;
    const luas = !ringkas && (o.lebar == null ? matchMedia('(min-width:900px)').matches : !!o.lebar), D = DENAH[luas ? 'lebar' : 'hp'], id = 'rk' + ++urut;
    const punya = {}; (orang || []).forEach((p) => { if (p && p.kursi > awal && p.kursi <= awal + ISI) punya[p.kursi] = p; });
    // pratinjau: dua baris yang memuat kursi sendiri, kalau tidak ada yang paling ramai
    let mulai = 0, baris = ISI / D.kol;
    if (ringkas) {
      if (o.mulai != null) mulai = o.mulai;
      else { let top = -1; for (let b = 0; b < baris - 1; b++) { let n = 0; for (let i = 1; i <= 8; i++) { const q = awal + b * 4 + i, p = punya[q]; n += p ? (p.online ? 3 : 1) : 0; if (saya === q) n += 99; } if (n > top) { top = n; mulai = b; } } }
      baris = 2;
    }
    const S = { no, awal, ringkas, saya, luas, D, id, punya, mulai, baris, pilih: +o.pilih || 0, ks0: awal + mulai * D.kol + 1, n: baris * D.kol, datangi: new Set() };
    S.letak = (ks) => { const i = ks - S.ks0; return [D.tepi + ((i % D.kol) + 0.5) * D.px, D.muka + Math.floor(i / D.kol) * D.py]; };
    S.tampak = (ks) => ks >= S.ks0 && ks < S.ks0 + S.n;
    const w = wib(o.jam); S.wk = waktu(w); S.B = null;
    S.pakai = (G) => { S.G = G; S.B = bagian(G, S.wk, S); };
    const dt = (n) => `data-d="${n}" d="${S.B.d[n]}"`, tt = (n) => `data-t="${n}" transform="${S.B.t[n]}"`;
    const u = (n) => `<use href="#${id}${n}"/>`;
    const soal = (ks) => `<g ${tt('ly')}><g class="rk-soal"><path class="rk-tulis" d="${['M4 9.5h27M4 13.5h20', 'M4 9.5h23M4 13.5h27', 'M4 9.5h27M4 13.5h13'][ks % 3]}"/><path class="rk-pilihan" d="M4.5 18.5h2M9 18.5h9M22 18.5h2M26.5 18.5h6"/></g>${hidup ? '<circle class="rk-jawab" cx="5.5" cy="18.5" r="2.2"/>' : ''}</g>`;
    S.isi = (ks) => {
      const p = punya[ks], on = p && p.online, dikit = p && p.sisa <= 2; let q = '';
      if (on) q += soal(ks) + `<g class="rk-org"><g class="rk-blk">${u('k')}${u('o')}<g transform="translate(0 -52)">${LENGAN}${u('b')}<g class="rk-kpl">${u('g' + gayaDari(p))}</g></g>${u('s')}</g></g>`;
      // yang pergi meninggalkan jaket di sandaran dan cangkir di meja; kursi tak bertuan polos
      else if (p) q += `<g ${tt('gl')}><path class="rk-gelas" d="M-2.6-6h5.2v5q-2.6 2-5.2 0z"/></g>${u('k')}${u('s')}${u('j')}`;
      else q += `<g ${tt('kd')}>${u('k')}${u('s')}</g>`;
      if (dikit) q += `<g ${tt('mm')}><path class="rk-memo" d="M0 0h15v11.5l-3.5 3.5H0z"/><path class="rk-lipatan" d="M15 11.5h-3.5V15z"/><text class="rk-memot" x="7.2" y="11.5">${Math.max(0, p.sisa | 0)}</text></g>`;
      return q;
    };
    S.titik = (ks) => { const [X, Y] = S.letak(ks), q = S.G.P(X, Y, 0); return `translate(${q[0]} ${q[1]})`; };
    // petak lantai berwarna di bawah kursi sendiri dan kursi yang dipilih
    S.alas = (cls, ks) => `<path class="rk-alas ${cls}" ${dt('al')} ${ks && S.tampak(ks) && punya[ks] ? `transform="${S.titik(ks)}"` : 'display="none"'}/>`;
    S.baris1 = (b) => { const g = (h1, L) => L.map((n) => `<path class="rk-${WARNA[n]}" ${dt(b + h1 + n)}/>`).join(''); return `<g class="rk-baris"><g class="rk-lowong">${g('k', LAPIS_K)}</g>${g('p', LAPIS)}${Array.from({ length: D.kol }, (_, i) => S.kursi(S.ks0 + b * D.kol + i)).join('')}</g>`; };
    S.kelas = (ks) => `rk-s${ks === S.saya ? ' rk-aku' : ''}${punya[ks] ? '' : ' rk-lowong'}${ks === S.pilih && punya[ks] && (hidup || !ringkas) ? ' rk-pilih' : ''} rk-w${warna(ks)}`;
    S.kursi = (ks) => `<g class="${S.kelas(ks)}" data-s="${ks}" transform="${S.titik(ks)}">${S.isi(ks)}</g>`;
    S.kotak = (ks) => { const G = S.G, [X, Y] = S.letak(ks), q = G.layar(X, Y, 0), z = G.zoom, bw = D.px * G.c * z, bh = D.py * G.c * G.k * z; return [q[0] - bw / 2 + (G.kanan ? 1 : -1) * (luas ? 4 : 2) * z, q[1] - bh + (luas ? 18 : 8) * z, bw, bh]; };
    S.tombol = (ks) => {
      const p = punya[ks], aku = ks === S.saya, on = p && p.online, dikit = p && p.sisa <= 2, b = S.kotak(ks), W = S.G.W0, T = S.G.T0;
      const pos = `left:${f3(b[0] / W * 100)}%;top:${f3(b[1] / T * 100)}%;width:${f3(b[2] / W * 100)}%;height:${f3(b[3] / T * 100)}%`;
      const cls = `rk-k${aku ? ' rk-ku' : ''}${on ? ' rk-on' : ''}`, isi = `<span class="rk-lb"><b>${ks}</b>${luas && p ? `<span>${esc(String(p.nama == null ? '' : p.nama).split(' ')[0])}</span>` : ''}</span>`;
      if (!p || (ringkas && !hidup)) return `<span class="${cls}${p ? '' : ' rk-lw'}" data-n="${ks}" style="${pos}" aria-hidden="true">${isi}</span>`;
      const st = `${on ? 'lagi belajar' : 'tidak sedang belajar'}${p.hari ? `, ${+p.hari || 0} soal hari ini` : ''}${dikit ? `, sisa ${Math.max(0, p.sisa | 0)} hari sebelum kursi dicabut` : ''}`;
      return `<button type="button" class="${cls}" data-n="${ks}" data-k="${ks}" style="${pos}" aria-pressed="${S.pilih === ks}" aria-label="Kursi ${ks}, ${esc(p.nama)}${aku ? ', kursimu' : ''}, ${st}">${isi}</button>`;
    };
    S.alt = () => { const a = Object.values(punya); return `Ruang ujian ${no}, pukul ${jamTeks(wib(o.jam))} WIB. ${a.filter((p) => p.online).length} orang lagi belajar, ${a.length} dari ${ISI} kursi ada yang punya.`; };
    S.seri = () => Array.from({ length: S.n }, (_, i) => S.ks0 + i);

    S.html = () => {
      const G = S.G;
      let defs = `<g id="${id}k"><ellipse class="rk-bayang" rx="15" ry="6.5" cy="1"/><path class="rk-tiang" d="M0-12V-2M-9 1L0-3L9 1M-6-4.5L0-3L6-4.5"/><path class="rk-dudukan" d="M-12.5-15.5Q0-20 12.5-15.5L13-11.5Q0-7.5-13-11.5z"/></g>`;
      defs += `<path id="${id}s" class="rk-sandar" d="M-10.5-29Q0-31.5 10.5-29Q12-22 11-15.5Q0-13 -11-15.5Q-12-22-10.5-29z"/>`;
      defs += `<g id="${id}j"><path class="rk-jaket" d="${JAKET}"/><path class="rk-jahit" d="${JAHIT}"/></g>`;
      defs += `<g id="${id}o"><path class="rk-celana" d="M-9-10L-9.5 0M9-10L9.5 0"/><path class="rk-sepatu" d="M-9.5 1.5v.1M9.5 1.5v.1"/><path class="rk-pinggul" d="M-12-20H12Q14.5-14 12.5-10.5Q0-7.5-12.5-10.5Q-14.5-14-12-20z"/></g><g id="${id}b">${BADAN}</g>`;
      const ada = hidup ? [0, 1, 2, 3, 4, 5] : [...new Set(Object.values(punya).filter((p) => p.online).map(gayaDari))];
      ada.forEach((g) => { defs += `<g id="${id}g${g}">${KEPALA[g]}</g>`; });
      defs += `<g id="${id}l" class="rk-ldef">${langit(S.wk)}</g><clipPath id="${id}c"><rect width="56" height="52" rx="2"/></clipPath>`;
      const jendela = (n) => `<g ${tt(n)}><rect class="rk-kusen" x="-3" y="-3" width="62" height="58" rx="3"/><g clip-path="url(#${id}c)"><use href="#${id}l"/></g><path class="rk-palang" d="M28 0v52M0 19h56"/><path class="rk-ambal" d="M-5 56.5h66"/></g>`;
      const bdg = (cls, n) => `<path class="${cls}" ${dt(n)}/>`, js = jendelaSamping(G);
      let g = bdg('rk-tebal', 'tb') + bdg('rk-lantai', 'lt') + bdg('rk-ubin', 'ub') + js.map((_, i) => bdg('rk-cahaya', 'ch' + i)).join('') + bdg('rk-dinding2', 'd2') + bdg('rk-dado2', 'e2') + bdg('rk-dinding', 'd1') + bdg('rk-dado', 'e1') + bdg('rk-sudut', 'sd') + js.map((_, i) => jendela('js' + i)).join('') + jendelaDepan(G).map((_, i) => jendela('jd' + i)).join('');
      let garis = ''; for (let i = 0; i < 12; i++) { const a = i * 30 * RAD, R1 = i % 3 ? 15.2 : 13.4; garis += `M${f(Math.sin(a) * R1)} ${f(-Math.cos(a) * R1)}L${f(Math.sin(a) * 17)} ${f(-Math.cos(a) * 17)}`; }
      g += `<g ${tt('jam')}><circle class="rk-jam" r="21"/><path class="rk-angka" d="${garis}"/><g class="rk-jarums">${jarum(w)}</g><circle class="rk-poros" r="1.6"/><rect class="rk-led" x="-27" y="25" width="54" height="20" rx="3"/><text class="rk-ledt" x="0" y="40">${jamTeks(w)}</text></g>`;
      if (hidup) g += `<g class="rk-saklar" ${tt('sk')}><rect class="rk-sk" x="-7" y="-10" width="14" height="20" rx="2.5"/><rect class="rk-sk2" x="-3" y="-6" width="6" height="12" rx="1.5"/></g>`;
      g += S.alas('rk-a-aku', saya) + S.alas('rk-a-pilih', ringkas && !hidup ? 0 : S.pilih) + Array.from({ length: baris }, (_, b) => S.baris1(b)).join('');
      const tombol = S.seri().map(S.tombol).join('') + (hidup ? '<button type="button" class="rk-tsk" aria-pressed="true" aria-label="Lampu ruang ujian"></button><div class="rk-balon" role="status" hidden></div>' : '');
      const ket = ringkas ? '' : `<ul class="rk-ket"><li><svg viewBox="0 0 24 18" aria-hidden="true"><rect class="rk-mon-m" x="1" y="1" width="22" height="16" rx="2.5"/><rect class="rk-nyala" x="3" y="3" width="18" height="12" rx="1"/><path class="rk-bilah" d="M3 3h18v3H3z"/></svg>lagi belajar</li><li><svg viewBox="-16 -35 32 28" aria-hidden="true"><path class="rk-jaket" d="${JAKET}"/><path class="rk-jahit" d="${JAHIT}"/></svg>punya orang, lagi pergi</li><li><svg viewBox="-1 -1 17 17" aria-hidden="true"><path class="rk-memo" d="M0 0h15v11.5l-3.5 3.5H0z"/><path class="rk-lipatan" d="M15 11.5h-3.5V15z"/></svg>sisa hari sebelum dicabut</li></ul>`;
      const alt = S.alt(), diamGambar = ringkas && !hidup;
      return `<div class="rk${luas ? ' rk-luas' : ''}${ringkas ? ' rk-ringkas' : ''}" data-waktu="${S.wk}" data-ruang-no="${no}"${diamGambar ? ` role="img" aria-label="${alt}"` : ''}><div class="rk-pentas${G.kanan ? '' : ' rk-kiri'}"><svg viewBox="0 0 ${G.W0} ${G.T0}" ${diamGambar ? 'aria-hidden="true"' : `role="img" aria-label="${alt}"`}><defs>${defs}</defs><g class="rk-dunia" ${tt('dunia')}>${g}</g></svg>${tombol}</div>${ket}</div>`;
    };
    S.pakai(kamera(D, baris, o.sudut == null ? D.sudut : o.sudut));
    return S;
  }
  const JAKET = 'M-11.5-30Q0-34 11.5-30L14.5-14Q12.5-11.5 9.5-12.5L9-10Q0-7.5-9-10L-9.5-12.5Q-12.5-11.5-14.5-14z', JAHIT = 'M-5-31Q0-28.5 5-31M-9.5-12.5L-9-23M9.5-12.5L9-23';

  // jarum jalan sendiri lewat CSS, mulai dari waktu saat digambar
  function jarum(w) {
    const dt = w.j * 3600 + w.m * 60 + w.d;
    return [['rk-jj', 43200, 'M0 2.5V-9.5'], ['rk-jm', 3600, 'M0 3V-14'], ['rk-jd', 60, 'M0 4.5V-15']].map(([c, per, d]) => { const a = f((dt % per) / per * 360); return `<path class="rk-jarum ${c}" style="transform:rotate(${a}deg);--rk-dari:${a}deg;animation-duration:${per}s" d="${d}"/>`; }).join('');
  }

  // pemandangan jendela 56 x 52
  function langit(wk) {
    let s = '<rect class="rk-langit" width="56" height="52"/><path class="rk-langit2" d="M0 28Q20 22 56 28V52H0z"/>';
    if (wk === 'pagi') s += '<circle class="rk-surya" cx="40" cy="31" r="6.5"/><path class="rk-awan" d="M6 13h17M12 9.5h9"/>';
    else if (wk === 'siang') s += '<path class="rk-awan" d="M8 14h15M13 10h8M34 23h14M38 19h6"/>';
    else if (wk === 'sore') s += '<circle class="rk-surya" cx="17" cy="33" r="8"/><path class="rk-awan" d="M28 15h20M34 20h14"/>';
    else s += '<path class="rk-bulan" d="M42 7a6 6 0 1 0 5 9.5A7 7 0 0 1 42 7z"/><path class="rk-bintang" d="M10 9v.1M20 22v.1M8 27v.1M24 7v.1M50 29v.1"/>';
    return s + '<path class="rk-ufuk" d="M0 52V41l7-3 6 3h5v-6h8v6h5q3-7 8-2l4 2h4v-8h6v8h3v11z"/>' + (wk === 'malam' ? '<path class="rk-lampu" d="M20.5 38v.1M23.5 41v.1M47.5 36v.1M50.5 40v.1M7 43v.1"/>' : '');
  }

  const ruang = (orang, opt) => adegan(orang, opt || {}, false).html();

  function ruangTab(jumlah, aktif) {
    const n = Math.max(1, jumlah | 0); if (n < 2) return '';
    return `<div class="tab rk-tab" role="group" aria-label="Pilih ruang ujian">${Array.from({ length: n }, (_, i) => `<button type="button" data-ruang="${i + 1}" aria-pressed="${i + 1 === aktif}">Ruang ${i + 1}</button>`).join('')}</div>`;
  }

  // sorot satu kursi pada gambar diam; kalau wadahnya sudah hidup, sama dengan pilih()
  function ruangPilih(el, kursi) {
    const H = HIDUP.get(el); if (H) return H.pilih(kursi);
    el.querySelectorAll('.rk-k[data-k]').forEach((b) => b.setAttribute('aria-pressed', +b.dataset.k === +kursi));
    el.querySelectorAll('.rk:not(.rk-ringkas) .rk-s').forEach((g) => g.classList.toggle('rk-pilih', +g.dataset.s === +kursi && !g.classList.contains('rk-lowong')));
    el.querySelectorAll('.rk:not(.rk-ringkas) .rk-a-pilih').forEach((a) => { const g = a.closest('svg').querySelector('.rk-pilih'); if (g) { a.setAttribute('transform', g.getAttribute('transform')); a.removeAttribute('display'); } else a.setAttribute('display', 'none'); });
  }

  // ---------- ruang hidup ----------
  const KETIK = 2600;
  // orang yang menoleh ke kita sambil melambai
  const menghadap = (g, u) => `<g class="rk-dpn">${u('s')}${u('k')}<path class="rk-pinggul" d="M-11.5-20H11.5L12-12Q0-8-12-12z"/><g transform="translate(0 -52)">${lengan('rk-lgd', 'M-10.4 15.6L-13 25.5L-6.5 31', [-5.5, 31.5])}<g class="rk-lgt">${lengan('', 'M10.4 15.6L13 25.5L6.5 31', [5.5, 31.5])}</g>${BADAN}<path class="rk-lipat" d="M0 17V32"/>${MUKA[g]}<g class="rk-lambai">${lengan('', 'M10.4 15.8L19 11.5')}<g class="rk-hasta">${lengan('', 'M19 11.5L18.5-1', [18.4, -3.6])}</g></g></g><path class="rk-paha" d="M-6.5-17L-7.5-9M6.5-17L7.5-9"/><path class="rk-celana" d="M-7.5-8V0M7.5-8V0"/><path class="rk-sepatu" d="M-7.8 1.8v.1M7.8 1.8v.1"/></g>`;
  // orang berdiri dan berjalan; 0,0 = lantai di antara kaki
  const berjalan = (g, depan, u) => `<ellipse class="rk-bayang" rx="12" ry="5"/><g class="rk-ayun"><path class="rk-celana rk-kakia" d="M-4.5-27V-1"/><path class="rk-celana rk-kakib" d="M4.5-27V-1"/><g transform="translate(0 -60)">${LENGAN}${u('b')}${depan ? MUKA[g] : u('g' + g)}</g></g>`;

  function ruangHidup(el, opt) {
    const lama = HIDUP.get(el); if (lama) lama.hentikan();
    const o = Object.assign({}, opt), awalEl = el.querySelector('.rk'); if (!awalEl) return { hentikan() {}, pilih() {} };
    const diam = () => VIZ.diam();
    if (o.ruang == null) o.ruang = +awalEl.dataset.ruangNo || 1;
    if (o.ringkas == null) o.ringkas = awalEl.classList.contains('rk-ringkas');
    if (o.pilih == null) { const t = awalEl.querySelector('.rk-k[aria-pressed=true]'); o.pilih = t ? +t.dataset.k : 0; }
    let S, akar, svg, balon, peta, skala = 1, lebarPx = 0, sudut = null, v = 0, gerak = 0, lalu = 0, tuju = null, tampil = true, mati = false, lampu = true, tik = 0, seret = null, barusSeret = false, disentuh = false, ayunNanti = false;
    let jalan = []; const nanti = new Set(), sibuk = new Set();
    const u = (n) => `<use href="#${S.id}${n}"/>`, G$ = (ks) => akar.querySelector(`.rk-s[data-s="${ks}"]`), T$ = (ks) => akar.querySelector(`[data-n="${ks}"]`);
    const tunda = (fn, ms) => { const t = setTimeout(() => { nanti.delete(t); if (!mati) fn(); }, ms); nanti.add(t); return t; };

    // ---------- gambar dan kamera ----------
    function pasang(fokus) {
      jalan = []; sibuk.clear();
      S = adegan(o.orang, Object.assign({}, o, { sudut }), true); if (sudut == null) sudut = S.D.sudut;
      if (S.pilih && !(S.tampak(S.pilih) && S.punya[S.pilih])) S.pilih = 0;
      const t = document.createElement('div'); t.innerHTML = S.html();
      const baru = t.firstChild; el.querySelector('.rk').replaceWith(baru); akar = baru; akar.classList.add('rk-hidup');
      svg = akar.querySelector('svg'); balon = akar.querySelector('.rk-balon'); if (!lampu) saklar(false);
      kumpul(); ukur(); if (S.pilih) hadapkan(false);
      if (fokus) { const b = akar.querySelector(`[data-k="${fokus}"]`); if (b) b.focus({ preventScroll: true }); }
      pengintip.disconnect(); pengintip.observe(akar); penggaris.disconnect(); penggaris.observe(akar);
    }
    // kumpulkan sekali elemen yang bergerak bersama kamera, supaya tiap bingkai tidak mencari lagi
    function kumpul() {
      peta = { d: {}, t: {}, s: [], b: [], sk: akar.querySelector('.rk-tsk'), aku: svg.querySelector('.rk-a-aku'), pilih: svg.querySelector('.rk-a-pilih') };
      svg.querySelectorAll('[data-d]').forEach((e) => (peta.d[e.dataset.d] = peta.d[e.dataset.d] || []).push(e));
      svg.querySelectorAll('[data-t]').forEach((e) => (peta.t[e.dataset.t] = peta.t[e.dataset.t] || []).push(e));
      svg.querySelectorAll('.rk-s').forEach((e) => peta.s.push([e, S.letak(+e.dataset.s)]));
      akar.querySelectorAll('.rk-k').forEach((e) => peta.b.push([e, +e.dataset.n]));
    }
    // batas putar: sasaran sentuh tidak boleh lebih sempit dari 44px
    function batas() {
      for (let a = S.D.maks; a > 2; a -= 0.5) if (S.D.px * kamera(S.D, S.baris, a).c * kamera(S.D, S.baris, a).zoom * skala >= 44.3) return a;
      return 2;
    }
    function ukur() {
      const w = akar.firstChild.clientWidth; if (!w) return;
      lebarPx = w; skala = w / S.G.W0; S.maks = batas(); if (Math.abs(sudut) > S.maks) sudut = jepit(sudut, -S.maks, S.maks);
      terapkan();
    }
    function alas(a, ks) { if (ks && S.tampak(ks) && S.punya[ks]) { a.setAttribute('transform', S.titik(ks)); a.removeAttribute('display'); } else a.setAttribute('display', 'none'); }
    function terapkan() {
      S.pakai(kamera(S.D, S.baris, sudut)); const { d, t } = S.B, G = S.G;
      for (const n in peta.d) { const x = d[n]; for (const e of peta.d[n]) e.setAttribute('d', x); }
      for (const n in peta.t) { const x = t[n]; for (const e of peta.t[n]) e.setAttribute('transform', x); }
      for (const [e, q] of peta.s) { const p = G.P(q[0], q[1], 0); e.setAttribute('transform', `translate(${p[0]} ${p[1]})`); }
      for (const [e, ks] of peta.b) { const k = S.kotak(ks); if (!seret) e.style.cssText = `left:0;top:0;width:${f(k[2] * skala)}px;height:${f(k[3] * skala)}px`; e.style.transform = `translate(${f(k[0] * skala)}px,${f(k[1] * skala)}px)`; }
      alas(peta.aku, S.saya); alas(peta.pilih, S.pilih);
      const q = G.layar(saklarX(G), 0, 54), ts = Math.max(44, 30 * skala); peta.sk.style.cssText = `width:${ts}px;height:${ts}px;transform:translate(${f(q[0] * skala - ts / 2)}px,${f(q[1] * skala - ts / 2 - 4)}px)`;
      akar.firstChild.classList.toggle('rk-kiri', !G.kanan);
      jalan.forEach(taruh); letakBalon();
    }

    // ---------- satu putaran bingkai untuk kamera dan orang berjalan ----------
    function mulaiGerak() { if (!gerak && !mati) { lalu = performance.now(); gerak = requestAnimationFrame(bingkai); } }
    function bingkai(kini) {
      gerak = 0; if (mati) return; const dt = Math.min(48, Math.max(1, kini - lalu)); lalu = kini; let lagi = false, ubah = false;
      if (!seret) {
        if (tuju != null) { const s = tuju - sudut; sudut += s * (1 - Math.exp(-dt / 230)); ubah = true; if (Math.abs(s) < 0.05) { sudut = tuju; tuju = null; } else lagi = true; }
        else {
          const luar = sudut - jepit(sudut, -S.maks, S.maks);
          if (Math.abs(v) > 0.0015 || Math.abs(luar) > 0.02) { sudut += v * dt; v *= Math.exp(-dt / (luar ? 70 : 280)); if (luar) sudut -= luar * (1 - Math.exp(-dt / 110)); ubah = lagi = true; }
          else if (luar) { sudut = jepit(sudut, -S.maks, S.maks); ubah = true; }
        }
      } else if (seret.ubah) { seret.ubah = false; ubah = true; }
      if (jalan.length) { jalan.slice().forEach((j) => langkah(j, dt)); lagi = lagi || jalan.length > 0; }
      if (ubah) terapkan();
      if (lagi) gerak = requestAnimationFrame(bingkai);
    }

    // ---------- geser untuk memutar; geser tegak tetap menggulung halaman (touch-action: pan-y) ----------
    const pantau = (e) => akar.firstChild.contains(e.target);
    function turun(e) { if (!pantau(e) || e.button || !e.isPrimary) return; barusSeret = false; seret = null; v = 0; siap = { id: e.pointerId, x: e.clientX, y: e.clientY }; }
    let siap = null;
    function pindah(e) {
      if (siap && e.pointerId === siap.id) {
        const dx = e.clientX - siap.x, dy = e.clientY - siap.y;
        if (Math.abs(dx) < 8 || Math.abs(dx) < Math.abs(dy)) return;
        seret = { id: siap.id, x: e.clientX, a: sudut, t: e.timeStamp }; siap = null; tuju = null; barusSeret = disentuh = true;
        try { akar.firstChild.setPointerCapture(e.pointerId); } catch (x) { /* penunjuk sudah lepas */ }
        akar.classList.add('rk-seret'); hening(); return;
      }
      if (!seret || e.pointerId !== seret.id) return;
      // bagian ruang yang dekat ikut jari; lewat batas terasa berat
      const dA = -(e.clientX - seret.x) / lebarPx * (S.luas ? 80 : 46), dt = Math.max(1, e.timeStamp - seret.t); seret.x = e.clientX; seret.t = e.timeStamp;
      const berat = Math.abs(sudut) > S.maks && dA * sudut > 0 ? 0.25 : 1;
      sudut = jepit(sudut + dA * berat, -S.maks - 5, S.maks + 5); v = v * 0.6 + (dA / dt) * 0.4; seret.ubah = true; mulaiGerak();
    }
    function lepas(e) {
      if (siap && e.pointerId === siap.id) siap = null;
      if (!seret || e.pointerId !== seret.id) return;
      if (e.timeStamp - seret.t > 90 || diam()) v = 0; v = jepit(v, -0.09, 0.09); seret = null; akar.classList.remove('rk-seret');
      denyut(); if (diam()) sudut = jepit(sudut, -S.maks, S.maks); else mulaiGerak();
      terapkan();
    }

    // ---------- ketuk, papan tik ----------
    function klik(e) {
      if (barusSeret) { barusSeret = false; if (pantau(e) && e.detail) { e.preventDefault(); e.stopPropagation(); return; } }
      if (!pantau(e)) return;
      if (e.target.closest('.rk-tsk')) return saklar(!lampu);
      const b = e.target.closest('[data-k]'), ks = b ? +b.dataset.k : 0;
      if (ks || S.pilih) pilih(ks === S.pilih ? 0 : ks);
    }
    function tombol(e) {
      const b = e.target.closest && e.target.closest('.rk-k[data-k]'); if (!b) return;
      if (e.key === 'Escape' && S.pilih) { e.preventDefault(); return pilih(0); }
      const a = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key]; if (!a) return;
      e.preventDefault(); const K = S.D.kol, i = +b.dataset.k - S.ks0, x = i % K, y = Math.floor(i / K); let pilihan = null, jauh = 1e9;
      S.seri().forEach((ks) => {
        if (!S.punya[ks]) return; const n = ks - S.ks0, nx = n % K, ny = Math.floor(n / K), dx = nx - x, dy = ny - y;
        const j = a[0] ? (dy === 0 && dx * a[0] > 0 ? Math.abs(dx) : 1e9) : (dy * a[1] > 0 ? Math.abs(dy) * 10 + Math.abs(dx) : 1e9);
        if (j < jauh) { jauh = j; pilihan = ks; }
      });
      if (pilihan) { const t = T$(pilihan); t.focus({ preventScroll: true }); t.scrollIntoView({ block: 'nearest' }); }
    }
    function saklar(ya) { lampu = ya; akar.dataset.lampu = ya ? 'nyala' : 'mati'; akar.querySelector('.rk-tsk').setAttribute('aria-pressed', ya); }

    // ---------- pilihan: orangnya menoleh, balon namanya muncul ----------
    function balik(ks) { const g = ks && G$(ks), a = g && g.querySelector('.rk-dpn'); if (!a) return; g.classList.remove('rk-hadap'); a.remove(); }
    function hadapkan(gerakan) {
      const p = S.punya[S.pilih], g = G$(S.pilih); if (!p || !g) return;
      const org = g.querySelector('.rk-org');
      if (org) { istirahat(g); if (!org.querySelector('.rk-dpn')) org.insertAdjacentHTML('beforeend', menghadap(gayaDari(p), u)); g.classList.add('rk-hadap'); g.classList.toggle('rk-baru', !!gerakan); }
      const hari = +p.hari || 0, sisa = Math.max(0, p.sisa | 0);
      const ket = p.online ? (hari ? `${hari} soal hari ini` : 'Baru mulai hari ini') : p.sisa >= 5 ? 'Lagi istirahat' : sisa ? `Kursi dicabut ${sisa} hari lagi` : 'Kursi dicabut hari ini';
      balon.innerHTML = `<b>${esc(p.nama)}</b><span>${ket}</span><i></i>`; balon.hidden = false; balon.classList.toggle('rk-baru', !!gerakan);
      balon.lebar = balon.offsetWidth; balon.tinggi = balon.offsetHeight; letakBalon();
    }
    function letakBalon() {
      if (!S.pilih || balon.hidden) return; const [X, Y] = S.letak(S.pilih), q = S.G.layar(X, Y, 0), on = S.punya[S.pilih] && S.punya[S.pilih].online;
      const mx = S.G.layar(X, Y - 46, 62), x = (on ? q[0] : mx[0]) * skala, y = (on ? q[1] - 74 * S.G.zoom : mx[1] - 4) * skala;
      const l = jepit(x - balon.lebar / 2, 0, Math.max(0, lebarPx - balon.lebar));
      balon.style.transform = `translate(${f(l)}px,${f(Math.max(0, y - balon.tinggi))}px)`; balon.style.setProperty('--rk-ekor', f(jepit(x - l, 14, balon.lebar - 14)) + 'px');
    }
    function pilih(ks, sunyi) {
      ks = +ks || 0; if (ks && !(S.tampak(ks) && S.punya[ks])) ks = 0;
      if (ks !== S.pilih) {
        const dari = S.pilih; if (dari) { balik(dari); const b = T$(dari), g = G$(dari); if (b && b.dataset.k) b.setAttribute('aria-pressed', 'false'); if (g) g.classList.remove('rk-pilih'); }
        S.pilih = o.pilih = ks; if (ks) { T$(ks).setAttribute('aria-pressed', 'true'); G$(ks).classList.add('rk-pilih'); hadapkan(true); } else balon.hidden = true;
        alas(peta.pilih, ks);
      }
      if (!sunyi && o.onPilih) o.onPilih(S.pilih);
    }

    // ---------- mengetik dan soal berganti: paling banyak empat orang sekaligus ----------
    function istirahat(g) { delete g.dataset.a; sibuk.delete(g); }
    function hening() { clearTimeout(tik); tik = 0; [...sibuk].forEach(istirahat); }
    function denyut() {
      clearTimeout(tik); tik = 0; if (mati || !tampil || document.hidden || diam()) return;
      tik = setTimeout(() => {
        const calon = [...akar.querySelectorAll('.rk-s:not(.rk-hadap)')].filter((g) => !sibuk.has(g) && g.querySelector('.rk-blk'));
        if (!seret && calon.length && sibuk.size < Math.min(4, Math.ceil((calon.length + sibuk.size) / 2))) {
          const g = calon[Math.floor(Math.random() * calon.length)];
          sibuk.add(g); g.dataset.a = 'ketik'; tunda(() => { if (sibuk.has(g)) { const j = g.querySelector('.rk-jawab'); if (j) j.style.transform = Math.random() < 0.5 ? 'translateX(17.5px)' : ''; } }, 2100);
          tunda(() => istirahat(g), KETIK);
        }
        denyut();
      }, 700 + Math.random() * 900);
    }

    // ---------- datang dan pergi ----------
    const taruh = (j) => { const p = S.G.P(j.x, j.y, 0); j.g.setAttribute('transform', `translate(${p[0]} ${p[1]})`); };
    function pejalan(ks, datang, p) {
      const [X, Y] = S.letak(ks), lorong = Math.min(28, S.G.LY - Y - 3), tepi = S.G.kanan ? S.G.LX - 4 : 4;
      const g = document.createElementNS('http://www.w3.org/2000/svg', 'g'); g.setAttribute('class', `rk-jalan rk-w${warna(ks)}`); g.innerHTML = berjalan(gayaDari(p), !datang, u);
      const titik = [[X, Y + 4], [X, Y + lorong], [tepi, Y + lorong]]; if (datang) titik.reverse();
      const j = { g, ks, datang, titik, n: 1, x: titik[0][0], y: titik[0][1] }; G$(ks).parentNode.appendChild(g); jalan.push(j); taruh(j); mulaiGerak(); return j;
    }
    function langkah(j, dt) {
      let sisa = dt * (S.luas ? 0.15 : 0.105); const t = j.titik;
      while (sisa > 0 && j.n < t.length) { const dx = t[j.n][0] - j.x, dy = t[j.n][1] - j.y, p = Math.hypot(dx, dy); if (p <= sisa) { [j.x, j.y] = t[j.n]; j.n++; sisa -= p; } else { j.x += dx / p * sisa; j.y += dy / p * sisa; sisa = 0; } }
      taruh(j); const tepi = j.datang ? t[0] : t[t.length - 1]; j.g.style.opacity = f(jepit(Math.hypot(j.x - tepi[0], j.y - tepi[1]) / 26, 0, 1));
      if (j.n >= t.length) selesai(j, true);
    }
    function selesai(j, halus) { const i = jalan.indexOf(j); if (i < 0) return; jalan.splice(i, 1); j.g.remove(); if (j.datang) { S.datangi.delete(j.ks); gambarKursi(j.ks, halus); kumpul(); terapkan(); } }
    function gambarKursi(ks, duduk) {
      const g = G$(ks); if (!g) return; istirahat(g); g.setAttribute('class', S.kelas(ks)); g.innerHTML = S.isi(ks);
      if (duduk) { const q = g.querySelector('.rk-org'); if (q) { q.classList.add('rk-duduk'); tunda(() => q.classList.remove('rk-duduk'), 600); } }
      if (S.pilih === ks) { if (S.punya[ks]) hadapkan(false); }
    }
    function gambarTombol(ks) {
      const b = T$(ks), punyaFokus = document.activeElement === b, t = document.createElement('div'); t.innerHTML = S.tombol(ks); b.replaceWith(t.firstChild); if (punyaFokus) { const n = T$(ks); if (n.dataset.k) n.focus({ preventScroll: true }); }
    }
    const samaan = (a, b) => (!a && !b) || (a && b && !!a.online === !!b.online && gayaDari(a) === gayaDari(b) && Math.min(3, a.sisa) === Math.min(3, b.sisa));
    function jamBaru() {
      const w = wib(o.jam), wk = waktu(w), t = svg.querySelector('.rk-ledt'), j = jamTeks(w); if (t.textContent === j) return;
      t.textContent = j; svg.querySelector('.rk-jarums').innerHTML = jarum(w); svg.setAttribute('aria-label', S.alt());
      if (wk !== S.wk) { S.wk = wk; akar.dataset.waktu = wk; svg.querySelector('.rk-ldef').innerHTML = langit(wk); terapkan(); }
    }
    function baru(orang, opt2) {
      const n = Object.assign({}, opt2), ruangBeda = n.ruang != null && Math.max(1, n.ruang | 0) !== S.no, sayaBeda = 'saya' in n && (+n.saya || 0) !== S.saya, fokus = document.activeElement && akar.contains(document.activeElement) ? +document.activeElement.dataset.k : 0;
      delete n.pilih; const cb = o.onPilih; Object.assign(o, n, { orang }); if (!o.onPilih) o.onPilih = cb;
      const dulu = S.pilih;
      if (ruangBeda || !el.contains(akar) || (sayaBeda && S.ringkas)) { o.pilih = ruangBeda ? 0 : S.pilih; pasang(fokus); if (dulu && !S.pilih && o.onPilih) o.onPilih(0); return; }
      const lamaPunya = Object.assign({}, S.punya), lamaSaya = S.saya; S.saya = +o.saya || 0;
      Object.keys(S.punya).forEach((k) => delete S.punya[k]); (orang || []).forEach((p) => { if (p && p.kursi > S.awal && p.kursi <= S.awal + ISI) S.punya[p.kursi] = p; });
      let ramai = 0; const animasi = tampil && !document.hidden && !diam();
      S.seri().forEach((ks) => {
        const a = lamaPunya[ks], b = S.punya[ks], sama = samaan(a, b) && !(sayaBeda && (ks === S.saya || ks === lamaSaya));
        if (!sama || (a && b && (a.nama !== b.nama || a.hari !== b.hari))) gambarTombol(ks);
        if (sama) return;
        jalan.filter((j) => j.ks === ks).forEach((j) => selesai(j, false));
        const datang = b && b.online && !(a && a.online), pergi = a && a.online && !(b && b.online);
        if (datang && animasi && ramai < 3) { ramai++; S.datangi.add(ks); pejalan(ks, true, b); G$(ks).classList.toggle('rk-aku', ks === S.saya); }
        else { gambarKursi(ks, animasi && datang); if (pergi && animasi && ramai < 3) { ramai++; pejalan(ks, false, a); } }
      });
      kumpul(); terapkan(); jamBaru();
      if (S.pilih) { if (!S.punya[S.pilih]) { balon.hidden = true; S.pilih = o.pilih = 0; if (o.onPilih) o.onPilih(0); } else hadapkan(false); }
    }

    // ---------- hemat: berhenti saat tidak terlihat ----------
    const pengintip = new IntersectionObserver((E) => { tampil = E[E.length - 1].isIntersecting; jeda(); if (tampil && ayunNanti) { ayunNanti = false; ayun(); } });
    const penggaris = new ResizeObserver(() => {
      if (mati) return; const luas = !o.ringkas && (o.lebar == null ? matchMedia('(min-width:900px)').matches : !!o.lebar);
      if (luas !== S.luas) { sudut = null; o.pilih = S.pilih; pasang(); } else if (akar.firstChild.clientWidth !== lebarPx) ukur();
    });
    function jeda() { const b = !tampil || document.hidden; akar.classList.toggle('rk-jeda', b); if (b) hening(); else if (!tik) denyut(); }
    // sekali per kunjungan ruangnya berayun pelan, tanda bisa digeser
    function ayun() { if (diam() || pernahDiayun || seret) return; pernahDiayun = true; tuju = S.maks * 0.25; mulaiGerak(); tunda(() => { if (!disentuh) { tuju = Math.min(S.D.sudut, S.maks); v = 0; mulaiGerak(); } }, 750); }

    const L = [[el, 'pointerdown', turun], [el, 'pointermove', pindah], [el, 'pointerup', lepas], [el, 'pointercancel', lepas], [el, 'click', klik, true], [el, 'keydown', tombol], [document, 'visibilitychange', jeda]];
    L.forEach(([a, b, c, d]) => a.addEventListener(b, c, d)); const menit = setInterval(() => { if (!document.hidden) jamBaru(); }, 5000);
    ayunNanti = !pernahDiayun; pasang();
    const H = {
      pilih: (ks) => { if (!mati) pilih(ks); }, baru,
      hentikan() { if (mati) return; mati = true; cancelAnimationFrame(gerak); clearTimeout(tik); clearInterval(menit); nanti.forEach(clearTimeout); [...sibuk].forEach(istirahat); jalan.slice().forEach((j) => { j.g.remove(); }); pengintip.disconnect(); penggaris.disconnect(); L.forEach(([a, b, c, d]) => a.removeEventListener(b, c, d)); if (HIDUP.get(el) === H) HIDUP.delete(el); }
    };
    HIDUP.set(el, H); return H;
  }

  function ruangBaru(el, orang, opt) {
    const H = HIDUP.get(el); if (H) H.baru(orang, opt); else el.innerHTML = ruang(orang, opt);
  }
  Object.assign(window.VIZ, { ruang, ruangTab, ruangPilih, ruangHidup, ruangBaru, gaya, GAYA });
})();
