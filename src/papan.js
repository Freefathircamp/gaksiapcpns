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
  const garisAir = (a, b, dy, am, ph) => { let d = ''; for (let x = a; x <= b; x += 5) d += `${d ? 'L' : 'M'}${x} ${(airY(x) + dy + Math.sin(x / 19 + ph) * am).toFixed(1)}`; return d; };
  const lapis = (dy, am, ph, c) => `<path d="${garisAir(-420, 780, dy, am, ph)}V900H-420Z" fill="${c}"/>`;
  function ombak(T) {
    const K = [0, 1, 2].map((i) => (T[i] ? { gaya: Math.trunc(num(T[i].gaya)), aku: !!T[i].saya } : null)); let G = []; try { G = VIZ.perahu ? VIZ.perahu(K) : []; } catch (e) { G = []; }
    const kapal = (i) => {
      const [x, u, r] = [[280, 67, -3], [170, 55, -20], [64, 48, -13]][i], b = airY(x) + [15, 11, 10][i];
      const badan = G[i] ? `<image href="${G[i]}" x="${-1.3 * u}" y="${-2 * u}" width="${2.6 * u}" height="${2.3 * u}"/>`
        : `${T[i] ? `<circle cy="${-0.95 * u}" r="${0.5 * u}" fill="#B9D8E8"/><svg x="${-0.45 * u}" y="${-1.25 * u}" width="${0.9 * u}" height="${0.9 * u}">${siluet(T[i].gaya)}</svg>` : ''}<g transform="scale(${u})"><path d="M-1-.6L-.5 0H.5L1-.6L.5-.42H-.5Z" fill="#fff"/><path d="M1-.6L.5-.42V0Z" fill="#D5E5EC"/></g>`;
      return `<g transform="translate(${x} ${b.toFixed(1)}) rotate(${r})"><g class="pp-kapal k${i + 1}${T[i] ? '' : ' kosong'}">${badan}</g></g>`;
    };
    const percik = (L) => L.map(([x, dy, r]) => `<circle cx="${x}" cy="${(airY(x) + dy).toFixed(1)}" r="${r}"/>`).join('');
    // buih: jambul bergerigi di punggung ombak, tebal di puncak
    let buih = garisAir(196, 372, 11, 2, 0), balik = ''; for (let x = 372, n = 0; x > 200; n++) { const w = [15, 9, 21, 12, 17, 8][n % 6], c = x - w / 2, k = Math.max(0, 1 - Math.abs(c - 284) / 92); x -= w; balik += `Q${c} ${(airY(c) + 12 + (6 + w) * k).toFixed(1)} ${x} ${(airY(x) + 12 + 4 * Math.max(0, 1 - Math.abs(x - 284) / 92)).toFixed(1)}`; } buih += balik + 'Z';
    return `<svg class="pp-ombak" viewBox="0 0 354 400" aria-hidden="true">
      <g fill="#fff"><circle cx="196" cy="34" r="1.6" opacity=".7"/><circle cx="330" cy="22" r="1.4" opacity=".6"/><circle cx="-60" cy="60" r="1.6" opacity=".6"/><circle cx="410" cy="70" r="1.6" opacity=".6"/><circle cx="112" cy="112" r="1.3" opacity=".6"/></g>
      <g class="pp-sorot"><path d="M31 142L-190 92V178Z" fill="#FFE9B8" opacity=".1"/><path d="M31 142L560 62V204Z" fill="#FFE9B8" opacity=".1"/></g>
      <path d="M-34 268Q-14 214 14 204Q32 196 50 206Q78 220 92 268Z" fill="#174F70"/>
      <path d="M22 206L26 150H36L40 206Z" fill="#E4EFF4"/><path d="M23.3 188L24.5 171H37.500L38.700 188Z" fill="#D8353F"/><path d="M22.500 150H39.500V146H22.500ZM26 135Q31 128 36 135Z" fill="#E4EFF4"/><rect x="26" y="135" width="10" height="11" fill="#FFD98A"/>
      <path d="M136 122q6-7 11 0q5-7 11 0M112 142q4-5 8 0q4-5 8 0" fill="none" stroke="#DCEBF2" stroke-width="2" stroke-linecap="round"/>
      <g class="pp-arus a1">${lapis(-17, 5, 2, '#1C5F86')}<path d="${garisAir(-400, 760, -13, 5, 2)}" fill="none" stroke="#5FA3C4" stroke-width="1.5" stroke-dasharray="34 26 12 40"/></g>
      ${kapal(2)}${kapal(1)}${kapal(0)}
      <g class="pp-arus a2">${lapis(11, 2, 0, '#0A6A94')}<path d="${buih}" fill="#F4FAFC"/><path d="${garisAir(-420, 200, 11, 2, 0)}" fill="none" stroke="#F4FAFC" stroke-width="2.4" stroke-linecap="round" stroke-dasharray="86 9 30 12 120 10"/><path d="${garisAir(368, 780, 11, 2, 0)}" fill="none" stroke="#F4FAFC" stroke-width="2.4" stroke-linecap="round" stroke-dasharray="86 9 30 12"/><path d="${garisAir(-400, 760, 27, 2.5, 0.6)}" fill="none" stroke="#4B9BC0" stroke-width="1.5" stroke-linecap="round" stroke-dasharray="38 64 14 90"/>
      <g fill="#F4FAFC">${percik([[206, -4, 2.2], [214, 2, 1.5], [350, -8, 2.4], [358, 0, 1.6], [342, -16, 1.4], [116, 0, 2], [108, 5, 1.4], [224, -14, 1.3], [16, 2, 1.8], [10, -5, 1.2]])}</g></g>
      <g class="pp-arus a3">${lapis(44, 3.5, 1.8, '#085A80')}</g></svg>`;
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

  Object.assign(VIZ, { menu, papan, juara, siluet });
})();
