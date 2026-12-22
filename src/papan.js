/* Menu harian (VIZ.menu) dan papan peringkat (VIZ.papan). Fungsi murni: data masuk, HTML keluar. */
(function () {
  'use strict';
  const { ik } = VIZ;
  const esc = (s) => String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const num = (x) => (Number.isFinite(+x) ? +x : 0);
  const angka = (x) => num(x).toLocaleString('id-ID', { maximumFractionDigits: 2 });

  // ---------- menu harian ----------
  function menu(m) {
    const it = m.item || [], beres = it.filter((x) => x.done).length, habis = it.length > 0 && beres === it.length;
    const nx = habis ? -1 : it[m.berikut] && !it[m.berikut].done ? +m.berikut : it.findIndex((x) => !x.done);
    const mnt = it.reduce((a, x) => a + (x.done ? 0 : num(x.mnt)), 0), soal = it.reduce((a, x) => a + num(x.n), 0);
    const baris = (x, i) => {
      const isi = `<span class="mn-no">${x.done ? ik('cek') : i + 1}</span><span class="mn-teks"><span class="mn-atas"><b>${esc(x.t)}</b><i class="mn-titik"></i><span class="mn-n">${num(x.n)} soal</span></span>${x.done ? '<span class="mn-sr">Selesai</span>' : `<span class="mn-ket"><span>${esc(x.k)}</span><span>${num(x.mnt)} mnt</span></span>`}</span>`;
      return x.done ? `<li><div class="mn-baris mn-sudah">${isi}</div></li>` : `<li><button type="button" class="mn-baris${i === nx ? ' mn-kini' : ''}" data-menu="${i}">${isi}</button></li>`;
    };
    // lebar ruas mengikuti jumlah soal, jadi butir besar terlihat besar
    const maju = `<div class="mn-maju" aria-hidden="true">${it.map((x) => `<i style="flex-grow:${Math.max(1, num(x.n))}"${x.done ? ' class="on"' : ''}></i>`).join('')}</div>`;
    const sisi = habis
      ? `<div class="mn-habis"><svg viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="22"/><path pathLength="1" d="M14 25l7 7 14-15"/></svg><div><h3>Menu hari ini habis</h3><p class="redup kecil">${soal} soal beres. Besok ada menu baru, disusun dari hasil latihanmu.</p></div></div>`
      : `<div class="mn-sisi"><div class="mn-hitung"><span><b>${beres} dari ${it.length}</b> selesai</span><span class="redup">sisa ${mnt} menit</span></div>${maju}${nx < 0 ? '' : `<button type="button" class="btn utama lebar" data-menu="${nx}">Kerjakan berikutnya${ik('kanan')}</button>`}</div>`;
    const saran = m.saran ? `<div class="mn-saran"><p>${esc(m.saran)}</p><button type="button" class="btn" data-menu-to="skd">Mulai try out</button></div>` : '';
    return `<section class="mn"><div class="judul"><h2>Menu hari ini</h2></div><div class="mn-kartu${habis ? ' mn-tamat' : ''}"><ol class="mn-daftar">${it.map(baris).join('')}</ol>${sisi}${saran}</div></section>`;
  }

  // ---------- papan peringkat ----------
  // Cadangan kalau potret 3D (VIZ.gaya) tidak bisa dibuat. Orang tampak dari belakang. Urutannya sama dengan VIZ.GAYA di ruang.js: pendek, hijab, panjang, kuncir kuda, keriting, cepol
  const RB = '#17252F', KL = '#C58E68';
  const telinga = `<circle cx="11.6" cy="18" r="2.2" fill="${KL}"/><circle cx="28.4" cy="18" r="2.2" fill="${KL}"/>`;
  const hijab = `<path d="M20 5.5c-7.6 0-10 6-10 12 0 6.4-2 9.6-5 13.4 5.6 5.4 24.4 5.4 30 0-3-3.8-5-7-5-13.4 0-6-2.4-12-10-12z" fill="#0B3B58"/><path d="M12.5 24c4 4 11 4 15 0M20 27v7" fill="none" stroke="#4E86A6" stroke-width="1.6" stroke-linecap="round"/>`;
  const RUPA = [
    telinga + `<path d="M11.6 18c-.8-8 2.6-12 8.4-12s9.2 4 8.4 12c-.5 4.6-3 8-8.4 8s-7.9-3.4-8.4-8z" fill="${RB}"/>`,
    hijab,
    `<path d="M20 5.5c-7 0-10 5-10 11.5 0 5-.6 9-1.5 12.5 6 2.5 17 2.5 23 0-.9-3.5-1.5-7.5-1.5-12.5 0-6.5-3-11.5-10-11.5z" fill="${RB}"/>`,
    telinga + `<path d="M11.6 17c-.8-7 2.6-11 8.4-11s9.2 4 8.4 11c-.5 4.6-3 7.5-8.4 7.5s-7.9-2.9-8.4-7.5z" fill="${RB}"/><path d="M24 9.6c5-4 10.5-1 10 5.5-.3 5-3.5 7-3 13-4.5-3-5.5-8-4.3-12z" fill="${RB}"/><path d="M24.6 7.8l2.8 4.6" fill="none" stroke="#5F7785" stroke-width="1.6" stroke-linecap="round"/>`,
    telinga + `<g fill="${RB}"><circle cx="20" cy="16" r="8.5"/><circle cx="13.5" cy="11.5" r="4"/><circle cx="20" cy="8" r="4.2"/><circle cx="26.5" cy="11.5" r="4"/><circle cx="12.5" cy="17.5" r="3.3"/><circle cx="27.5" cy="17.5" r="3.3"/><circle cx="20" cy="22.5" r="4"/></g>`,
    telinga + `<g fill="${RB}"><circle cx="20" cy="6.8" r="4.6"/><path d="M11.6 19c-.8-7 2.6-10 8.4-10s9.2 3 8.4 10c-.5 4.4-3 7-8.4 7s-7.9-2.6-8.4-7z"/></g><path d="M17 10.4q3 1.3 6 0" fill="none" stroke="#5F7785" stroke-width="1.4" stroke-linecap="round"/>`,
  ];
  const siluet = (g) => { const n = RUPA.length, i = ((Math.trunc(num(g)) % n) + n) % n; return `<svg class="pp-org" viewBox="0 0 40 40" aria-hidden="true"><path d="M6 40c.5-7.5 5-10.5 14-10.5S33.5 32.5 34 40z" fill="#fff"/><path d="M16.5 22h7v8.5q-3.5 2-7 0z" fill="${KL}"/>${RUPA[i]}</svg>`; };
  const orang = (g) => { const i = Math.trunc(num(g)); return VIZ.gaya(i >= 0 && i < RUPA.length ? i : 0); };

  const TAB = [['poin', 'Poin minggu ini'], ['to', 'Skor try out'], ['runtun', 'Beruntun']];
  const SATUAN = { poin: 'poin', to: 'dari 550', runtun: 'hari' };
  const HITUNG = {
    poin: ['Cara hitung poin', `<p>Tiap jawaban benar dapat 1 poin, tiap jawaban salah mengurangi seperempat. Jadi asal tebak tidak menguntungkan.</p><p>TKP dihitung benar kalau kamu memilih jawaban bernilai 5. Soal yang sama cuma dihitung sekali sehari.</p><p class="pp-rumus"><span><b>40</b>benar</span><i>−</i><span><b>8</b>salah ÷ 4</span><i>=</i><span><b>38</b>poin</span></p>`],
    to: ['Dari mana skornya', '<p>Jumlah skor TWK, TIU, dan TKP dari try out SKD terbaikmu. Nilai tertingginya 550. Yang tampil cuma yang memilih ikut.</p>'],
    runtun: ['Cara hitung beruntun', '<p>Berapa hari berturut-turut kamu mengerjakan soal. Bolong sehari, hitungannya mulai lagi dari awal.</p>'],
  };

  // nilai sama = peringkat sama (1, 2, 2, 4)
  const urutkan = (d) => { const isi = (d.isi || []).slice(0, 10); let ps = 0; return isi.map((x, i) => { if (!i || num(x.nilai) !== num(isi[i - 1].nilai)) ps = i + 1; return Object.assign({}, x, { pos: ps }); }); };

  // kartu kecil di Beranda: tiga teratas, lalu posisi sendiri atau cara ikut
  function juara(d) {
    const R = urutkan(d), T = R.slice(0, 3), aku = R.find((x) => x.saya) || d.saya;
    const brs = (x, s) => `<li${s ? ' class="pj-aku"' : ''}><span class="ang pj-pos"><span class="mn-sr">Peringkat </span>${num(x.pos)}</span>${x.gaya == null ? '<span></span>' : orang(x.gaya)}<b>${s ? 'Kamu' : esc(x.nama)}</b><span class="ang pj-n">${angka(x.nilai)}<span class="mn-sr"> poin</span></span></li>`;
    const ket = aku ? '' : `<p class="pj-ket">${!R.length ? 'Masih kosong minggu ini. Satu sesi latihan sudah cukup buat jadi nomor satu.' : d.akun ? 'Kamu belum punya poin minggu ini.' : 'Ambil kursi gratis kalau mau namamu ikut.'}</p>`;
    return `<div class="form pj">${T.length ? `<ol>${T.map((x) => brs(x, x.saya)).join('')}${aku && !T.some((x) => x.saya) ? brs(aku, true) : ''}</ol>` : ''}${ket}<button type="button" class="baris pj-buka" data-go="#/papan"><b>Lihat papan lengkap</b>${VIZ.ik('kanan')}</button></div>`;
  }

  // tiga teratas di atas ombak: makin tinggi peringkatnya, makin dekat ke puncak. Gambar 354 satuan lebar, ombaknya menerus ke kiri kanan
  const TITIK = [[-420, 262, 0.05], [-150, 288, 0], [-20, 284, -0.08], [64, 268, -0.28], [170, 226, -0.5], [280, 166, 0], [400, 226, 0.45], [560, 262, 0], [800, 230, -0.1]];
  const airY = (x) => { let i = 0; while (i < TITIK.length - 2 && x > TITIK[i + 1][0]) i++; const [a, p, m] = TITIK[i], [b, q, n] = TITIK[i + 1], h = b - a, t = (x - a) / h, t2 = t * t, t3 = t2 * t; return (2 * t3 - 3 * t2 + 1) * p + (t3 - 2 * t2 + t) * h * m + (3 * t2 - 2 * t3) * q + (t3 - t2) * h * n; };
  // tiap lapis = bentuk dasar + riak yang berjalan ke kanan. t dalam detik; t = 0 dipakai saat gerak dimatikan
  const LAPIS = { a1: [-17, 5.5, 23, 1, 2], a2: [11, 3.4, 18, 1.45, 0], a3: [46, 4.4, 29, 0.8, 1.8] }, KIRI = -190, KANAN = 550;
  const muka = (n, x, t) => { const [dy, am, pj, v, ph] = LAPIS[n]; return airY(x) + dy + am * Math.sin(x / pj - t * v + ph) + am * 0.8 * Math.sin(x / (pj * 2.7) - t * v * 0.55 + ph) + 5 * Math.sin(t * 0.8) * Math.max(0, 1 - Math.abs(x - 280) / 160); };
  const garisAir = (n, t, geser, dari, ke) => { let d = ''; for (let x = dari == null ? KIRI : dari; x <= (ke == null ? KANAN : ke); x += 7) d += `${d ? 'L' : 'M'}${x} ${(muka(n, x, t) + (geser || 0)).toFixed(1)}`; return d; };
  const lapis = (n, t) => `${garisAir(n, t)}V900H${KIRI}Z`;
  // buih: jambul bergerigi yang ikut hanyut di punggung ombak, tebal di puncak dan menipis ke pinggir
  const GERIGI = [15, 9, 21, 12, 17, 8], PUTAR = 82;
  function buih(t) {
    const A = 190, B = 382, tebal = (x) => Math.max(0, 1 - Math.abs(x - 286) / 96), y = (x) => muka('a2', x, t); let d = garisAir('a2', t, 0, A, B), x = B - 3, n = 0, sisa = PUTAR - ((t * 9) % PUTAR);
    while (sisa >= GERIGI[n]) sisa -= GERIGI[n++ % 6];
    let w = GERIGI[n % 6] - sisa; d += `L${x} ${(y(x) + 2).toFixed(1)}`;
    while (x > A) { const e = Math.max(A, x - w), c = (x + e) / 2, k = tebal(c); d += `Q${c.toFixed(1)} ${(y(c) + 2 + (5 + w) * k).toFixed(1)} ${e.toFixed(1)} ${(y(e) + 1.5 + 4 * tebal(e)).toFixed(1)}`; x = e; w = GERIGI[++n % 6]; }
    return d + 'Z';
  }
  const TEMPAT = [[280, 67, 5], [170, 55, 1], [64, 48, 0]], SERONG = [0.16, 0.2, -0.16];
  const letak = (i, t) => { const x = TEMPAT[i][0], m = (muka('a2', x + 16, t) - muka('a2', x - 16, t)) / 32; return `translate(${x} ${(muka('a2', x, t) + TEMPAT[i][2]).toFixed(2)}) rotate(${(Math.atan(m) * 46 - (i ? 0 : 3) + Math.sin(t * 1.1 + i * 2) * 1.6).toFixed(2)})`; };
  // panji berkibar; titik tiangnya dihitung dari sudut kamera yang sama dengan VIZ.perahu
  function panji(i, t) {
    const u = TEMPAT[i][1], a = Math.PI + SERONG[i], di = (x, y, z) => { const p = Math.cos(a) * x + Math.sin(a) * z, q = -Math.sin(a) * x + Math.cos(a) * z; return [p * u, -(Math.cos(0.2) * y - Math.sin(0.2) * q) * u]; };
    const [x, y0] = di(0.74, 1.58, 0.1), y1 = di(0.74, 1.2, 0.1)[1], P = 0.48 * u, h = (y1 - y0) / 2, L = [], R = [];
    for (let k = 0; k <= 6; k++) { const s = k / 6, e = Math.sin(s * 5 - t * 5) * 0.055 * u * s, px = (x - P * s).toFixed(1), my = y0 + h + e; L.push(`${px} ${(my - h * (1 - s)).toFixed(1)}`); R.unshift(`${px} ${(my + h * (1 - s)).toFixed(1)}`); }
    return `M${L.join('L')}L${R.join('L')}Z`;
  }
  const camar = (t, k) => { const f = Math.sin(t * (5.2 + k) + k) * (Math.sin(t * 0.7 + k * 2) > -0.3 ? 1 : 0.15), w = [12, 9, 7][k], a = (-5 * f - 2).toFixed(1), b = (3.5 * f).toFixed(1); return `M${-w} ${b}Q${-w / 2} ${a} 0 0Q${w / 2} ${a} ${w} ${b}`; };
  const terbang = (t, k) => { const p = 640, x = ((([330, 306, 120][k] + t * [15, 15, 11][k]) % p) + p) % p - 190; return `translate(${x.toFixed(1)} ${([112, 126, 98][k] + Math.sin(t * 0.8 + k) * 5).toFixed(1)})`; };
  const BINTANG = [[196, 34, 1.6], [330, 22, 1.4], [112, 112, 1.3], [226, 66, 1.1], [262, 24, 1.2], [344, 74, 1.2], [180, 92, 1], [-60, 60, 1.6], [-120, 110, 1.2], [410, 70, 1.6], [470, 30, 1.3], [10, 118, 1]];
  const PERCIK = [[206, 9], [216, 14], [232, 11], [262, 16], [300, 15], [330, 18], [346, 13], [358, 10], [116, 11], [106, 8], [14, 9], [200, 12], [318, 20], [246, 13]];
  const kedip = (i, t) => (0.62 + 0.38 * Math.sin(t * (0.9 + (i % 4) * 0.35) + i * 1.9)).toFixed(2);
  const sorot = (t) => { const a = t * 0.8, c = Math.cos(a); return [c.toFixed(3), (0.16 * Math.min(1, Math.max(0, Math.abs(c) - 0.25) / 0.4)).toFixed(3), Math.pow(Math.max(0, Math.abs(Math.sin(a)) - 0.55) / 0.45, 2).toFixed(2)]; };

  // pulau karang dan mercusuar: warnanya diredupkan malam dan sisi kanannya lebih gelap, supaya terasa jauh di belakang perahu
  const PULAU = `<path d="M-92 300L-70 252L-52 246L-40 229L-22 224L-10 209L8 203L22 206L44 205L54 214L66 218L76 233L92 240L108 262L128 300Z" fill="#1B4A64"/>
    <path d="M-10 209L8 203L22 206L14 224L-4 232L-22 224ZM-40 229L-22 224L-4 232L-16 250L-46 252L-52 246ZM14 224L22 206L44 205L38 222Z" fill="#2B6580"/>
    <path d="M44 205L54 214L52 232L38 222ZM54 214L66 218L76 233L64 246L52 232ZM76 233L92 240L108 262L88 262L64 246Z" fill="#123A52"/>
    <path d="M14 224L38 222L52 232L44 254L10 252L-4 232Z" fill="#225872"/><path d="M-10 209L8 203L22 206L44 205L54 214L45 212L30 211L12 210L-3 213Z" fill="#3E7D5E"/><path d="M-40 229L-22 224L-13 227L-27 230Z" fill="#35705A"/>
    <g fill="#2C6350"><path d="M-14 213L-8 188L-2 212ZM-24 226L-19 205L-14 224Z"/><path d="M-8 188L-2 212L-7 212.500ZM-19 205L-14 224L-18 225Z" fill="#1F4C42"/></g>
    <path d="M41 209V199L48 193L56 199V212Z" fill="#8FB0C1"/><path d="M38.5 200L48 191L58 201L56 202L48 195L41 201Z" fill="#7C2F39"/><path d="M50 199L56 199V212L50 211Z" fill="#6C8FA3"/><rect x="43.5" y="201" width="4" height="4.5" fill="#FFD98A"/>
    <path d="M18 211L20 205H42L44 211Q31 215 18 211Z" fill="#7E9FB1"/><path d="M22.5 207L26 151H36L39.5 207Q31 210 22.5 207Z" fill="#C3D6E0"/>
    <path d="M23.7 188L24.8 170Q31 172 37.2 170L38.3 188Q31 190.5 23.7 188Z" fill="#B9404A"/><path d="M32.5 151H36L39.5 207Q36.5 208.4 33.5 208.600Z" fill="#0B3B58" opacity=".28"/>
    <path d="M28.5 208.600V201Q31 197 33.5 201V208.600Z" fill="#24465C"/><rect x="29.5" y="178" width="3" height="5" rx="1.5" fill="#FFD98A"/><rect x="29.5" y="160" width="3" height="5" rx="1.5" fill="#24465C"/>
    <path d="M22 151H40V147.500H22ZM23 147.500V143M27 147.500V143M35 147.500V143M39 147.500V143M22.5 143H39.5" fill="#A9C2CF" stroke="#A9C2CF" stroke-width=".9"/><rect x="27" y="135" width="8" height="12.5" fill="#FFD98A"/><path d="M31 135V147.500M27 135H35" stroke="#5B7C8F" stroke-width=".8"/><path d="M25 135.500Q26 129.5 31 128Q36 129.5 37 135.500Z" fill="#B9404A"/><path d="M31 128V123.5" stroke="#A9C2CF" stroke-width="1.2" stroke-linecap="round"/>`;

  function ombak(T) {
    const K = [0, 1, 2].map((i) => (T[i] ? { gaya: Math.trunc(num(T[i].gaya)), aku: !!T[i].saya } : null)); let G = []; try { G = VIZ.perahu ? VIZ.perahu(K) : []; } catch (e) { G = []; }
    const kapal = (i) => {
      const u = TEMPAT[i][1], kain = G[i] && T[i] && (!i || T[i].saya) ? `<path class="o-panji" data-i="${i}" d="${panji(i, 0)}" fill="${T[i].saya ? '#FF8A3D' : '#6FC4F0'}"/>` : '';
      const badan = G[i] ? `${kain}<image href="${G[i]}" x="${-1.3 * u}" y="${-2 * u}" width="${2.6 * u}" height="${2.3 * u}"/>`
        : `${T[i] ? `<circle cy="${-0.95 * u}" r="${0.5 * u}" fill="#B9D8E8"/><svg x="${-0.45 * u}" y="${-1.25 * u}" width="${0.9 * u}" height="${0.9 * u}">${siluet(T[i].gaya)}</svg>` : ''}<g transform="scale(${u})"><path d="M-1-.6L-.5 0H.5L1-.6L.5-.42H-.5Z" fill="#fff"/><path d="M1-.6L.5-.42V0Z" fill="#D5E5EC"/></g>`;
      return `<g class="pp-kapal${T[i] ? '' : ' kosong'}" data-i="${i}" transform="${letak(i, 0)}">${badan}</g>`;
    };
    return `<svg class="pp-ombak" viewBox="0 0 354 400" aria-hidden="true" data-k="${esc(JSON.stringify(K))}">
      <g fill="#fff">${BINTANG.map(([x, y, r], i) => `<circle class="o-bintang" cx="${x}" cy="${y}" r="${r}" opacity="${kedip(i, 0)}"/>`).join('')}</g>
      <path class="o-jatuh" d="M0 0L34 -11" stroke="#fff" stroke-width="1.6" stroke-linecap="round" opacity="0"/>
      <g class="o-sorot" transform="translate(31 142)"><path d="M0 0L-2600 -390V300Z" fill="#FFE9B8" opacity=".15"/><path d="M0 0L2600 -390V300Z" fill="#FFE9B8" opacity=".15"/></g>
      ${PULAU}<circle class="o-lampu" cx="31" cy="141" r="13" fill="#FFE9B8" opacity="0"/>
      ${[0, 1, 2].map((k) => `<path class="o-camar" transform="${terbang(0, k)}" d="${camar(0, k)}" fill="none" stroke="#DCEBF2" stroke-width="${[2, 1.8, 1.5][k]}" stroke-linecap="round" stroke-linejoin="round"/>`).join('')}
      <path class="o-a1" d="${lapis('a1', 0)}" fill="#1C5F86"/><path class="o-karang" d="${garisAir('a1', 0, 0, -78, 112)}" fill="none" stroke="#BFE0EE" stroke-width="2.2" stroke-linecap="round" stroke-dasharray="40 7 22 5 58 8" opacity=".75"/><path class="o-g1 o-alir" d="${garisAir('a1', 0, 5)}" fill="none" stroke="#5FA3C4" stroke-width="1.5" stroke-linecap="round" stroke-dasharray="34 26 12 40"/>
      <g class="o-ikan" opacity="0"><path d="M-10 0Q-2 -6 7 -1L13 -5Q12 0 13 5L7 1Q-2 6 -10 0Z" fill="#8FC3DC"/><circle cx="-6" cy="-.8" r=".9" fill="#0B3B58"/></g>
      ${kapal(2)}${kapal(1)}${kapal(0)}
      <path class="o-a2" d="${lapis('a2', 0)}" fill="#0A6A94"/><path class="o-g2" d="${garisAir('a2', 0)}" fill="none" stroke="#F4FAFC" stroke-width="2.4"/><path class="o-buih" d="${buih(0)}" fill="#F4FAFC"/><path class="o-g3 o-alir" d="${garisAir('a2', 0, 17)}" fill="none" stroke="#4B9BC0" stroke-width="1.5" stroke-linecap="round" stroke-dasharray="38 24 14 36"/>
      <g fill="#F4FAFC">${PERCIK.map(([x], i) => `<circle class="o-percik" cx="${x}" cy="${(muka('a2', x, 0) - 5 - (i % 3) * 4).toFixed(1)}" r="${1.2 + (i % 3) * 0.5}"/>`).join('')}</g>
      <path class="o-a3" d="${lapis('a3', 0)}" fill="#085A80"/></svg>`;
  }

  // menggerakkan gambar dari ombak(); berhenti sendiri saat layarnya ditinggalkan, tidak kelihatan, atau gerak dimatikan
  function ombakHidup(el) {
    const S = el.querySelector('.pp-ombak'); if (!S || VIZ.diam()) return;
    const q = (c) => S.querySelector('.' + c), qq = (c) => [...S.querySelectorAll('.' + c)], set = (e, n, v) => e.setAttribute(n, v);
    const kapal = qq('pp-kapal'), pj = qq('o-panji'), bt = qq('o-bintang'), cm = qq('o-camar'), pc = qq('o-percik'), sr = [...q('o-sorot').children], a = ['a1', 'a2', 'a3'].map((n) => [n, q('o-' + n)]), g1 = q('o-g1'), g2 = q('o-g2'), kr = q('o-karang'), g3 = q('o-g3'), bh = q('o-buih'), lp = q('o-lampu'), jt = q('o-jatuh'), ik = q('o-ikan');
    // kayuhan dayung: beberapa pose difoto bergiliran supaya layar tidak tersendat, baru diputar setelah lengkap
    const K = JSON.parse(S.dataset.k), POSE = [-1, -0.5, 0, 0.5, 1], F = [[], []]; let siap = false;
    const foto = (n) => {
      if (!S.isConnected) return; if (n === POSE.length) { siap = true; return; }
      let G = []; try { G = VIZ.perahu(K, POSE[n]); } catch (e) { return; }
      [1, 2].forEach((i) => { const im = kapal.find((k) => +k.dataset.i === i).querySelector('image'); if (!K[i] || !im || !G[i]) return; if (POSE[n] === 0) { F[i - 1][n] = im; return; } const c = im.cloneNode(); set(c, 'href', G[i]); set(c, 'visibility', 'hidden'); im.after(c); F[i - 1][n] = c; }); setTimeout(() => foto(n + 1), 60);
    };
    if ((K[1] || K[2]) && VIZ.perahu && kapal[0].querySelector('image')) setTimeout(() => foto(0), 500);
    let tampak = true, raf = 0, lalu = 0, t = 0; const io = new IntersectionObserver((e) => { tampak = e[0].isIntersecting; if (tampak && !raf) { lalu = 0; raf = requestAnimationFrame(putar); } }); io.observe(S);
    function putar(w) {
      raf = 0; if (!S.isConnected) { io.disconnect(); return; } if (!tampak) return; raf = requestAnimationFrame(putar);
      if (lalu && w - lalu < 30) return; t += lalu ? Math.min(0.1, (w - lalu) / 1000) : 0; lalu = w; // sekitar 30 gambar per detik, hemat baterai
      a.forEach(([n, e]) => set(e, 'd', lapis(n, t))); set(g1, 'd', garisAir('a1', t, 5)); set(g2, 'd', garisAir('a2', t)); set(kr, 'd', garisAir('a1', t, 0, -78, 112)); set(kr, 'stroke-dashoffset', (6 * Math.sin(t * 0.9)).toFixed(1)); set(g3, 'd', garisAir('a2', t, 17)); set(bh, 'd', buih(t));
      set(g1, 'stroke-dashoffset', (-t * 14).toFixed(1)); set(g3, 'stroke-dashoffset', (-t * 20).toFixed(1));
      kapal.forEach((k) => set(k, 'transform', letak(+k.dataset.i, t))); pj.forEach((e) => set(e, 'd', panji(+e.dataset.i, t)));
      if (siap) F.forEach((L, i) => { const s = Math.round((Math.sin(t * 2.6 + i * 1.7) + 1) * 2); L.forEach((e, n) => set(e, 'visibility', n === s ? 'visible' : 'hidden')); });
      bt.forEach((e, i) => set(e, 'opacity', kedip(i, t))); cm.forEach((e, k) => { set(e, 'transform', terbang(t, k)); set(e, 'd', camar(t, k)); });
      const [c, o, l] = sorot(t); set(sr[0].parentNode, 'transform', `translate(31 142) scale(${c} 1)`); sr.forEach((e) => set(e, 'opacity', o)); set(lp, 'opacity', (l * 0.55).toFixed(2));
      pc.forEach((e, i) => { const [x, h] = PERCIK[i], u = (t / (1.5 + (i % 5) * 0.23) + i * 0.37) % 1; set(e, 'cx', (x + 9 * u).toFixed(1)); set(e, 'cy', (muka('a2', x, t) + 2 - 4 * h * u * (1 - u)).toFixed(1)); set(e, 'opacity', (1 - u * u).toFixed(2)); });
      const j = (t % 11) - 4; set(jt, 'opacity', j > 0 && j < 0.9 ? Math.sin(j / 0.9 * Math.PI).toFixed(2) : 0); if (j > 0 && j < 0.9) set(jt, 'transform', `translate(${(300 - j * 95).toFixed(1)} ${(34 + j * 31).toFixed(1)})`);
      const s = ((t + 5.5) % 8) / 1.15; set(ik, 'opacity', s < 1 ? 1 : 0); if (s < 1) set(ik, 'transform', `translate(${(134 - 34 * s).toFixed(1)} ${(muka('a2', 118, t) + 8 - 150 * s * (1 - s)).toFixed(1)}) rotate(${(48 - 96 * s).toFixed(1)})`);
    }
  }

  function papan(d) {
    const tab = SATUAN[d.tab] ? d.tab : 'poin', sat = SATUAN[tab], R = urutkan(d);
    const penuh = tab === 'to' ? 550 : Math.max(1, ...R.map((x) => num(x.nilai)));
    const rel = (v) => `<span class="pp-rel" aria-hidden="true"><i style="width:${Math.max(0, Math.min(100, (num(v) / penuh) * 100)).toFixed(1)}%"></i></span>`;
    const nama = (x) => `<span class="pp-nama"><b>${esc(x.nama)}</b>${x.saya ? '<span class="pp-kamu">Kamu</span>' : ''}</span>`;
    const pos = (n) => `<span class="ang pp-pos"><span class="mn-sr">Peringkat </span>${n}</span>`;
    const nilai = (v) => `<span class="pp-nilai"><span class="ang">${angka(v)}</span><small>${sat}</small></span>`;
    const atas = R.slice(0, 3), sisa = R.slice(3), adaAku = R.some((x) => x.saya);

    const kepala = tab === 'poin'
      ? `<p>Mulai dari nol lagi<br>Senin 00.00 WIB</p>${d.sisa ? `<p class="pp-sisa"><small>sisa</small><b>${esc(d.sisa)}</b></p>` : ''}`
      : `<p>${tab === 'to' ? 'Total try out SKD,<br>skala 0 sampai 550' : 'Hari latihan<br>tanpa bolong'}</p>`;
    const KOSONG = { poin: ['Belum ada yang punya poin', 'Papan minggu ini masih kosong. Satu sesi latihan sudah cukup buat mengisi tempat pertama.'], to: ['Belum ada yang ikut', 'Papan ini baru terisi kalau ada yang memilih menampilkan skornya.'], runtun: ['Belum ada yang beruntun', 'Latihan hari ini, lanjut besok, dan namamu muncul di sini.'] }[tab];
    const ajak = !d.akun ? '' : tab === 'to' ? (d.ikutTo ? '<button type="button" class="btn putih lebar" data-go="#/to">Pilih try out</button>' : '') : '<button type="button" class="btn putih lebar" data-go="#/latihan">Mulai latihan</button>';
    const pita = `<div class="pita pp-pita${R.length ? ' pp-malam' : ''}"><div class="pp-kepala">${kepala}</div>${R.length
      ? `<div class="pp-laut">${ombak(atas)}<ol class="pp-tiga">${[0, 1, 2].map((i) => { const x = atas[i]; return x ? `<li${x.saya ? ' class="pp-saya"' : ''}>${pos(x.pos)}${nama(x)}${nilai(x.nilai)}</li>` : '<li class="pp-lowong">Perahu ini masih kosong</li>'; }).join('')}</ol></div>`
      : `<div class="pp-kosong"><div class="pp-lajur" aria-hidden="true"><span class="ang">1</span><i></i><span class="ang">2</span><i></i><span class="ang">3</span><i></i></div><h2>${KOSONG[0]}</h2><p>${KOSONG[1]}</p>${ajak}</div>`}</div>`;

    // posisi sendiri: baris tersemat kalau di luar 10 besar, atau ajakan kalau belum masuk papan
    let aku = '';
    const boleh = d.akun && !adaAku && (tab !== 'to' || d.ikutTo);
    if (boleh && d.saya) {
      const btas = R.length >= 10 ? num(R[9].nilai) - num(d.saya.nilai) : 0;
      aku = `<div class="pp-aku">${pos(num(d.saya.pos))}<span class="pp-nama"><b>Kamu</b>${btas > 0 ? `<small>${angka(btas)} ${tab === 'runtun' ? 'hari' : 'poin'} lagi menyamai peringkat ${R[9].pos}</small>` : ''}</span>${nilai(d.saya.nilai)}</div>`;
    } else if (boleh && R.length) {
      const [t, h, b] = { poin: ['Kamu belum punya poin minggu ini.', '#/latihan', 'Latihan'], to: ['Kamu belum punya skor try out SKD.', '#/to', 'Try out'], runtun: ['Kamu belum punya hari beruntun.', '#/latihan', 'Latihan'] }[tab];
      aku = `<div class="pp-ajak"><p>${t}</p><button type="button" class="btn" data-go="${h}">${b}</button></div>`;
    }
    const tamu = d.akun ? '' : '<div class="pp-tamu"><div><h3>Mau namamu ikut di papan?</h3><p class="kecil">Ambil kursi dulu. Gratis, cukup email dan kata sandi.</p></div><button type="button" class="btn utama" data-go="#/depan">Ambil kursi</button></div>';
    const saklar = tab === 'to' && d.akun ? `<button type="button" class="pp-saklar" role="switch" aria-checked="${!!d.ikutTo}" data-ikut="${d.ikutTo ? 0 : 1}"><span class="pp-nama"><b>Tampilkan skor try out-ku</b><small>${d.ikutTo ? 'Sedang tampil. Nama dan skor totalmu bisa dilihat orang lain. Ketuk untuk menyembunyikan.' : 'Bawaannya mati. Kalau dinyalakan, nama dan skor totalmu bisa dilihat orang lain.'}</small></span><i class="pp-tuas" aria-hidden="true"></i></button>` : '';
    const daftar = sisa.length ? `<ol class="pp-daftar" start="${atas.length + 1}">${sisa.map((x) => `<li${x.saya ? ' class="pp-saya"' : ''}>${pos(x.pos)}${orang(x.gaya)}${nama(x)}${nilai(x.nilai)}${rel(x.nilai)}</li>`).join('')}</ol>` : '';

    return `<section class="pp"><h1>Papan peringkat</h1><div class="tab pp-tab">${TAB.map(([id, l]) => `<button type="button" data-papan="${id}" aria-pressed="${id === tab}">${l}</button>`).join('')}</div>
      <div class="pp-dua"><div class="pp-utama">${saklar}${pita}${daftar}${aku}</div>
      <div class="pp-sisi">${tamu}<div class="pp-hitung"><h3>${HITUNG[tab][0]}</h3>${HITUNG[tab][1]}</div><p class="pp-iseng redup kecil">Papan ini buat seru-seruan saja. Angkanya dikirim dari browser masing-masing, jadi bukan penilaian resmi.</p></div></div></section>`;
  }

  Object.assign(VIZ, { menu, papan, ombakHidup, juara, siluet });
})();
