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

  // potret bertiga dari ruang.js; tanpa WebGL cukup potret kecil berjejer
  function fotoTiga(T) {
    let src = ''; try { src = VIZ.bertiga ? VIZ.bertiga(T.map((x) => num(x.gaya))) : ''; } catch (e) { src = ''; }
    return src ? `<img class="pp-foto" src="${src}" alt="" width="920" height="640">` : `<div class="pp-foto pp-jejer n${T.length}">${T.map((x) => orang(x.gaya)).join('')}</div>`;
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
    const pita = `<div class="pita pp-pita"><div class="pp-kepala">${kepala}</div>${R.length
      ? `${fotoTiga(atas)}<ol class="pp-tiga n${atas.length}">${atas.map((x) => `<li${x.saya ? ' class="pp-saya"' : ''}>${pos(x.pos)}${nama(x)}${nilai(x.nilai)}</li>`).join('')}</ol>`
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
