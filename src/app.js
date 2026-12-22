/* Belajar SKD & SKB: aplikasi utama (tanpa server, data di localStorage) */
(function () {
  'use strict';
  const GEN = window.GEN;
  const $ = (s, el) => (el || document).querySelector(s);
  const $$ = (s, el) => Array.from((el || document).querySelectorAll(s));
  const esc = (s) => String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const L = 'ABCDE';
  const KEY = AKUN.laci(), SKEY = AKUN.laciSesi();
  const PASS = { TWK: 65, TIU: 80, TKP: 166 };
  const MAXS = { TWK: 150, TIU: 175, TKP: 225 };

  // ---------- penyimpanan ----------
  const blank = () => ({ ans: {}, cat: {}, wrong: {}, tos: [], days: {}, seed: 1, set: {} });
  let ST;
  try { ST = Object.assign(blank(), JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) { ST = blank(); }
  const simpanLokal = () => { try { localStorage.setItem(KEY, JSON.stringify(ST)); } catch (e) { toast('Penyimpanan penuh. Hapus riwayat TO lama di menu Progres.'); } };
  const save = () => { simpanLokal(); AKUN.ubah(); };
  let SES = null;
  try { SES = JSON.parse(localStorage.getItem(SKEY) || 'null'); } catch (e) { SES = null; }
  const saveSes = () => { if (SES) localStorage.setItem(SKEY, JSON.stringify(SES)); else localStorage.removeItem(SKEY); };

  // ---------- data ----------
  let BANK = [], BY = {};
  const CL = {
    deret: 'Deret angka & huruf', logika: 'Logika deduktif', analitis: 'Analitis posisi & urutan', figural: 'Figural (gambar)',
    induktif: 'Penalaran induktif', numerik: 'Numerik & soal cerita', verbal: 'Verbal (analogi, makna kata)',
  };
  const WEAK = ['deret', 'logika', 'analitis', 'figural'];
  function catKey(q) { return q.j === 'SKB' ? 'SKB:' + q.s : q.s === 'TIU' ? 'TIU:' + q.cl : q.s; }
  function catLabel(k) {
    if (k.startsWith('TIU:')) return 'TIU · ' + (CL[k.slice(4)] || k.slice(4));
    if (k.startsWith('SKB:')) return 'SKB · ' + k.slice(4);
    return { TWK: 'TWK', TKP: 'TKP' }[k] || k;
  }

  // ---------- soal hasil generator ----------
  const GT = { deret: 'deret', huruf: 'huruf', analitis: 'analitis', silogisme: 'silogisme', proposisi: 'proposisi', kuantor: 'kuantor', figural: 'figural', numerik: 'numerik' };
  const CACHE = {};
  function genId(type, opt) { ST.seed = (ST.seed * 1103515245 + 12345 + Date.now()) % 2147483647; return 'g:' + type + ':' + ST.seed + (opt ? ':' + opt : ''); }
  function getQ(id) {
    if (BY[id]) return BY[id];
    if (CACHE[id]) return CACHE[id];
    if (id.startsWith('g:')) {
      const [, type, seed, opt] = id.split(':');
      const o = {}; if (opt) opt.split(',').forEach((kv) => { const [k, v] = kv.split('='); o[k] = v; });
      const t = GEN.types[type]; if (!t) return null;
      const g = t.make(GEN.util.rng(+seed), o);
      if (!g) return null;
      const q = Object.assign({ id, j: 'SKD', s: 'TIU', cl: g.c, html: 1, gen: 1, src: 'Soal latihan otomatis' }, g);
      CACHE[id] = q; return q;
    }
    return null;
  }
  function freshGen(type, opt) { for (let i = 0; i < 5; i++) { const id = genId(type, opt); if (getQ(id)) return id; } return null; }
  const GEN_FOR = { deret: ['deret', 'deret', 'deret', 'huruf'], logika: ['silogisme', 'silogisme', 'proposisi', 'proposisi', 'kuantor'], analitis: ['analitis'], figural: ['figural'], numerik: ['numerik'] };

  // ---------- util ----------
  function shuffle(a) { const b = a.slice(); for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; }
  function take(a, n) { return shuffle(a).slice(0, n); }
  function fmtTime(s) { s = Math.max(0, Math.round(s)); const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), x = s % 60; return (h ? h + ':' + String(m).padStart(2, '0') : m) + ':' + String(x).padStart(2, '0'); }
  function pct(a, b) { return b ? Math.round((a / b) * 100) : 0; }
  function today() { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
  function toast(m) { const t = $('#toast'); t.textContent = m; t.classList.add('on'); clearTimeout(toast.t); toast.t = setTimeout(() => t.classList.remove('on'), 2600); }
  const txt = (q, f) => (q.html ? q[f] : esc(q[f]).replace(/\n/g, '<br>'));
  const optHtml = (q, i) => (q.html ? q.o[i] : esc(q.o[i]));
  function isOk(q, c) { return q.s === 'TKP' ? q.sc && q.sc[c] === 5 : c === q.k; }
  function pts(q, c) { if (c == null) return 0; return q.s === 'TKP' ? (q.sc ? q.sc[c] : c === q.k ? 5 : 1) : c === q.k ? 5 : 0; }

  // ---------- statistik ----------
  function record(q, c, sec) {
    const k = catKey(q);
    const s = ST.cat[k] || (ST.cat[k] = { n: 0, c: 0, t: 0, p: 0 });
    const ok = isOk(q, c);
    s.n++; if (ok) s.c++; s.t += Math.min(sec || 0, 600); s.p += pts(q, c);
    const a = ST.ans[q.id] || (ST.ans[q.id] = { n: 0, c: 0 });
    // poin papan peringkat: soal yang sama cuma dihitung sekali sehari. TKP dihitung benar kalau memilih opsi bernilai 5
    const w = hariWIB(); if (!a.l || hariWIB(a.l) !== w) { const P = ST.poin || (ST.poin = {}), x = P[w] || (P[w] = { b: 0, s: 0 }); if (ok) x.b++; else x.s++; Object.keys(P).sort().slice(0, -14).forEach((k) => delete P[k]); }
    a.n++; if (ok) a.c++; a.l = Date.now(); a.x = c;
    const d = today(); ST.days[d] = (ST.days[d] || 0) + 1;
    const bad = q.s === 'TKP' ? pts(q, c) <= 3 : !ok;
    if (bad) ST.wrong[q.id] = { ts: Date.now(), b: 0 };
    else if (ST.wrong[q.id]) { ST.wrong[q.id].b++; ST.wrong[q.id].ts = Date.now(); if (ST.wrong[q.id].b >= 2) delete ST.wrong[q.id]; }
  }
  function streak() { let n = 0; const d = new Date(); for (;;) { const k = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); if (ST.days[k]) { n++; d.setDate(d.getDate() - 1); } else if (n === 0 && k === today()) { d.setDate(d.getDate() - 1); } else break; } return n; }

  // ---------- perakitan paket soal ----------
  function bankWhere(f) { return BANK.filter(f); }
  function tiuMix(nBank, nGen) {
    const ids = take(bankWhere((q) => q.s === 'TIU'), nBank).map((q) => q.id);
    const plan = [['deret', Math.round(nGen * 0.28)], ['logika', Math.round(nGen * 0.2)], ['analitis', Math.round(nGen * 0.2)], ['figural', Math.round(nGen * 0.24)]];
    let used = plan.reduce((a, b) => a + b[1], 0); plan.push(['numerik', Math.max(0, nGen - used)]);
    plan.forEach(([c, n]) => { for (let i = 0; i < n; i++) { const t = GEN_FOR[c][i % GEN_FOR[c].length]; const id = freshGen(t); if (id) ids.push(id); } });
    return ids;
  }
  const PACK = {
    skd: { title: 'Try Out SKD lengkap', sub: '110 soal · 100 menit · TWK 30, TIU 35, TKP 45', min: 100, build() {
      const twk = take(bankWhere((q) => q.s === 'TWK'), 30).map((q) => q.id);
      const tiu = shuffle(tiuMix(14, 21));
      const tkp = take(bankWhere((q) => q.s === 'TKP'), 45).map((q) => q.id);
      return twk.concat(tiu, tkp);
    } },
    tiu: { title: 'Mini TO TIU', sub: '35 soal · 35 menit · campuran semua jenis TIU', min: 35, build() { return shuffle(tiuMix(14, 21)); } },
    lemah: { title: 'TO fokus area lemah', sub: '30 soal · 30 menit · deret, logika, posisi, figural', min: 30, build() {
      const ids = [];
      [['deret', 8], ['logika', 8], ['analitis', 8], ['figural', 6]].forEach(([c, n]) => {
        const fromBank = take(bankWhere((q) => q.s === 'TIU' && q.cl === c), Math.min(2, n)).map((q) => q.id);
        ids.push(...fromBank);
        for (let i = fromBank.length; i < n; i++) { const id = freshGen(GEN_FOR[c][i % GEN_FOR[c].length]); if (id) ids.push(id); }
      });
      return shuffle(ids);
    } },
    skb: { title: 'Try Out SKB Pranata Komputer', sub: '100 soal · 90 menit · materi teknis dari bank soal', min: 90, build() {
      const skb = bankWhere((q) => q.j === 'SKB');
      const by = {}; skb.forEach((q) => (by[q.s] = by[q.s] || []).push(q));
      const ids = []; const subs = Object.keys(by);
      subs.forEach((s) => { ids.push(...take(by[s], Math.round((by[s].length / skb.length) * 100)).map((q) => q.id)); });
      const rest = shuffle(skb.filter((q) => !ids.includes(q.id))).map((q) => q.id);
      return shuffle(ids.concat(rest).slice(0, 100));
    } },
    twk: { title: 'Mini TO TWK', sub: '30 soal · 30 menit', min: 30, build() { return take(bankWhere((q) => q.s === 'TWK'), 30).map((q) => q.id); } },
    tkp: { title: 'Mini TO TKP', sub: '45 soal · 40 menit · skor 1 sampai 5', min: 40, build() { return take(bankWhere((q) => q.s === 'TKP'), 45).map((q) => q.id); } },
  };

  // ---------- topik ----------
  const { ik } = VIZ;
  function subTopik(q) {
    const t = q.tp || '';
    if (q.s === 'TWK') return /Pancasila|konsensus/.test(t) ? 'Pancasila' : /UUD|Pasal|peraturan perundang/.test(t) ? 'UUD 1945' : /NKRI/.test(t) ? 'NKRI dan otonomi daerah' : /Integritas|Gratif|Konflik/.test(t) ? 'Integritas' : /Bela/.test(t) ? 'Bela negara' : /Nasional/.test(t) ? 'Nasionalisme' : /Bahasa/.test(t) ? 'Bahasa Indonesia' : 'Sejarah kebangsaan';
    return /Pelayanan/.test(t) ? 'Pelayanan publik' : /Jejaring/.test(t) ? 'Jejaring kerja' : /Sosial/.test(t) ? 'Sosial budaya' : /Teknologi|TIK/.test(t) ? 'Teknologi informasi' : /Antirad/.test(t) ? 'Antiradikalisme' : 'Profesionalisme';
  }
  const topikOf = (q) => (q.j === 'SKB' ? q.s : q.s === 'TIU' ? CL[q.cl] || q.tp : subTopik(q));
  // akurasi per subtopik TWK/TKP dihitung dari catatan jawaban per soal
  function akSub(s, g) { let n = 0, c = 0; BANK.forEach((q) => { if (q.s === s && subTopik(q) === g) { const a = ST.ans[q.id]; if (a) { n += a.n; c += a.c; } } }); return n ? pct(c, n) : null; }
  const akCat = (k) => { const s = ST.cat[k]; return s && s.n ? pct(s.c, s.n) : null; };

  // ---------- router ----------
  const routes = {};
  const main = () => $('#main');
  function go(h) { if (location.hash === h) render(); else location.hash = h; }
  let DENYUT = null; // penyegar ruang ujian di halaman depan
  const TAMU_OK = 'gsc.tamu', tamu = () => { try { return localStorage.getItem(TAMU_OK) === '1'; } catch (e) { return true; } };
  const baru = () => !AKUN.info && !tamu() && !Object.keys(ST.cat).length && !(SES && !SES.done);
  const URUT = ['home', 'latihan', 'to', 'materi', 'progres'];
  let lalu = 0;
  function render() {
    if (!BANK.length) return; // bank soal belum siap; render dipanggil lagi begitu selesai dimuat
    stopTimer();
    const [r, ...args] = location.hash.replace(/^#\/?/, '').split('/');
    const fn = routes[r || 'home'] || routes.home; if (!r && baru()) { location.replace('#/depan'); return; }
    const isi = () => { document.body.classList.remove('penuh'); clearInterval(DENYUT); $('#lapis').innerHTML = ''; window.scrollTo(0, 0); fn(...args.map(decodeURIComponent)); tawarkanVersi(); };
    const kini = URUT.indexOf(r || 'home') < 0 ? 10 + args.length : URUT.indexOf(r || 'home') + args.length * 5;
    document.documentElement.classList.toggle('mundur', kini < lalu); lalu = kini;
    if (document.startViewTransition && !VIZ.diam() && !document.hidden) { const v = document.startViewTransition(isi); [v.ready, v.finished].forEach((p) => p.catch(() => {})); } else isi();
  }
  window.addEventListener('hashchange', render);
  const MEREK = $('#atas').firstElementChild.outerHTML;
  let BALIK = '';
  function kepala(tab, ke, label) {
    $$('#nav a').forEach((a) => (a.dataset.n === tab ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current')));
    $('#atas').firstElementChild.outerHTML = `<div>${ke ? `<a class="merek hanya-hp" href="${ke}" style="gap:4px;margin-left:-6px">${ik('kiri')}${esc(label)}</a>` : ''}${ke ? MEREK.replace('class="merek"', 'class="merek hanya-lebar"') : MEREK}</div>`;
    BALIK = ke && ke !== '#/' ? `<a class="balik hanya-lebar" href="${ke}">${ik('kiri')}${esc(label)}</a>` : ''; // di laptop mereknya tetap di rel, tombol kembali pindah ke atas isi
  }
  function tulis(h) {
    main().innerHTML = BALIK + h; BALIK = '';
    $$('[data-go]').forEach((b) => b.onclick = () => go(b.dataset.go));
    $$('[data-pr]').forEach((b) => b.onclick = () => startPractice(b.dataset.pr, +(b.dataset.jml || 15), 'belajar'));
    VIZ.hidupkan(main());
  }
  const judul = (t, k) => `<div class="judul"><h2>${t}</h2>${k ? `<span class="redup kecil">${k}</span>` : ''}</div>`;
  const tabel = (on, arr) => `<div class="tab">${arr.map(([id, l]) => `<button type="button" data-t="${esc(id)}" aria-pressed="${id === on}">${esc(l)}</button>`).join('')}</div>`;
  const status = (t) => (t.pass ? `<span class="status lolos">${ik('cek')}Lolos</span>` : `<span class="status kurang">${ik('turun')}${kurang(t.sc).map(([k, d]) => k + ' kurang ' + d)[0] + (kurang(t.sc).length > 1 ? ', dll' : '')}</span>`);
  const kurang = (sc) => ['TWK', 'TIU', 'TKP'].filter((k) => sc[k] < PASS[k]).map((k) => [k, PASS[k] - sc[k]]);

  // lembar tanya pengganti confirm()
  function lembar(isi) {
    const el = $('#lapis'), dulu = document.activeElement;
    el.innerHTML = `<div class="modal"><button type="button" class="tirai" data-v="" aria-label="Tutup"></button><div role="dialog" aria-modal="true">${isi}</div></div>`;
    const f = el.querySelector('[role=dialog] button'); if (f) f.focus();
    return new Promise((ok) => {
      const tutup = (v) => { el.innerHTML = ''; el.onclick = el.onkeydown = null; if (dulu && dulu.isConnected) dulu.focus(); ok(v); };
      el.onclick = (e) => { const b = e.target.closest('[data-v]'); if (b) tutup(b.dataset.v); };
      el.onkeydown = (e) => {
        if (e.key === 'Escape') return tutup('');
        if (e.key !== 'Tab') return;
        const b = $$('[role=dialog] button', el), i = b.indexOf(document.activeElement);
        if (e.shiftKey ? i <= 0 : i === b.length - 1) { e.preventDefault(); b[e.shiftKey ? b.length - 1 : 0].focus(); }
      };
    });
  }
  const tanya = (j, t, ya, tidak) => lembar(`<h2>${esc(j)}</h2><p class="redup">${esc(t)}</p><div class="tumpuk" style="gap:8px"><button type="button" class="btn utama" data-v="ya">${esc(ya)}</button><button type="button" class="btn" data-v="">${esc(tidak || 'Batal')}</button></div>`);

  // ---------- menu harian ----------
  // Dibuat sekali per hari (tanggal WIB) dari area lemah, lalu tidak berubah sampai besok. Tiap jenis (j) cuma muncul sekali.
  const hariWIB = (t) => new Date((t || Date.now()) + 7 * 36e5).toISOString().slice(0, 10);
  const seninWIB = () => { const d = new Date(Date.now() + 7 * 36e5); return new Date(d - ((d.getUTCDay() + 6) % 7) * 864e5).toISOString().slice(0, 10); };
  // dikirim dalam seperempat poin: benar 4, salah -1
  function poinMinggu() { const m = seninWIB(); let p = 0; Object.keys(ST.poin || {}).forEach((k) => { if (k >= m) p += ST.poin[k].b * 4 - ST.poin[k].s; }); return { minggu: m, poin: Math.max(0, p) }; }
  const waktunya = () => Object.entries(ST.wrong).filter(([id, w]) => getQ(id) && Date.now() - w.ts > (w.b ? 3 : 0.8) * 864e5).sort((a, b) => a[1].ts - b[1].ts).map((x) => x[0]);
  // akurasi ditarik ke 50% kalau datanya masih sedikit, supaya salah satu dari dua soal tidak langsung dicap terlemah
  const terlemah = (arr) => arr.map((x) => ({ ...x, r: (x.c + 2) / (x.n + 4) })).sort((a, b) => a.r - b.r || a.n - b.n)[0];
  function susunMenu() {
    const item = [], sebab = (x, di) => (x.n >= 5 ? `Akurasi ${pct(x.c, x.n)}%, terlemah di ${di}` : x.n ? `Baru ${x.n} soal dikerjakan` : 'Belum pernah dikerjakan'), ganjil = Math.floor((Date.now() + 7 * 36e5) / 864e5) % 2;
    const w = waktunya().length; if (w >= 3) item.push({ j: 'ulang', p: 'ulang', t: 'Ulangi soal salah', k: `${w} soal waktunya diulang`, n: Math.min(10, w), m: Math.min(10, w) });
    const T = terlemah([...WEAK, ...Object.keys(CL).filter((c) => !WEAK.includes(c))].map((c) => ({ n: 0, c: 0, ...ST.cat['TIU:' + c], id: c })));
    item.push({ j: 'tiu', p: 'tiu:' + T.id, t: NAMA[T.id] || CL[T.id], k: sebab(T, 'TIU'), n: 10, m: 12 });
    const s = ganjil ? 'TWK' : 'TKP', G = {}; // TWK dan TKP bergantian tiap hari
    bankWhere((q) => q.s === s).forEach((q) => { const g = subTopik(q), x = G[g] || (G[g] = { id: g, n: 0, c: 0, ada: 0 }), a = ST.ans[q.id]; x.ada++; if (a) { x.n += a.n; x.c += a.c; } });
    const U = terlemah(Object.values(G)); if (U) item.push({ j: 'umum', p: `grp:${s}|${U.id}`, t: `${s}, ${U.id}`, k: sebab(U, s), n: Math.min(5, U.ada), m: 5 });
    const K = {}; bankWhere((q) => q.j === 'SKB').forEach((q) => { K[q.s] = (K[q.s] || 0) + 1; });
    const B = terlemah(Object.keys(K).map((id) => ({ n: 0, c: 0, ...ST.cat['SKB:' + id], id }))); if (B) item.push({ j: 'skb', p: 'skb:' + B.id, t: 'SKB, ' + B.id.split('/').join(', '), k: sebab(B, 'SKB'), n: Math.min(5, K[B.id]), m: 4 });
    return { hari: hariWIB(), item };
  }
  function menu() { if (!ST.menu || ST.menu.hari !== hariWIB() || !Array.isArray(ST.menu.item)) {
    ST.menu = susunMenu();
    // cuma menu yang dititipkan, supaya tab lama yang baru dibuka lagi tidak menimpa progres yang lebih baru
    try { const d = JSON.parse(localStorage.getItem(KEY) || '{}'); d.menu = ST.menu; localStorage.setItem(KEY, JSON.stringify(d)); } catch (e) { /* tetap jalan dari memori */ }
  } return ST.menu; }
  const menuLanjut = () => menu().item.findIndex((x) => !x.done);
  function menuHtml() {
    const M = menu(), T = ST.tos.filter((t) => t.type === 'skd' && serius(t)).pop(), h = T && Math.floor((Date.now() - T.ts) / 864e5), banyak = Object.values(ST.cat).reduce((a, x) => a + x.n, 0) >= 50;
    return VIZ.menu({ item: M.item.map((x) => ({ t: x.t, k: x.k, n: x.n, mnt: x.m, done: !!x.done })), berikut: menuLanjut(), saran: !banyak || (SES && !SES.done && SES.kind === 'to') ? '' : !T ? 'Kamu belum pernah try out SKD lengkap.' : h > 7 ? `Sudah ${h} hari sejak try out SKD terakhir.` : '' });
  }
  function mulaiMenu(i) {
    const M = menu(), x = M.item[i]; if (!x) return render();
    const mn = { hari: M.hari, j: x.j };
    if (SES && !SES.done && SES.menu && SES.menu.hari === M.hari && SES.menu.j === x.j) return go('#/sesi'); // lanjutkan yang tadi ditinggal
    if (x.j !== 'ulang') return startPractice(x.p, x.n, 'belajar', mn);
    let ids = waktunya(); if (!ids.length) ids = Object.keys(ST.wrong).filter((id) => getQ(id));
    if (!ids.length) { x.done = 1; save(); toast('Antrean soal salah sudah kosong.'); return render(); }
    newSession({ kind: 'review', title: 'Ulangi soal salah', ids: ids.slice(0, x.n), mode: 'belajar', menu: mn });
  }

  // ---------- beranda ----------
  // Skor hanya dari kondisi ujian: TO SKD lengkap, atau mini TO yang jumlah soalnya sama dengan subtes aslinya.
  // Latihan tidak dipakai karena topiknya dipilih sendiri dan tanpa tekanan waktu.
  const MINI = { twk: 'TWK', tiu: 'TIU', tkp: 'TKP' };
  const serius = (t) => !t.items || t.items.filter((x) => x[1] >= 0).length >= t.items.length / 2; // yang ditinggal separuh jalan tidak dihitung
  const skorSub = (k) => ST.tos.filter((t) => (t.type === 'skd' || MINI[t.type] === k) && serius(t)).map((t) => ({ v: t.sc[k], ts: t.ts, t }));
  function projection() {
    const o = { dari: {} };
    ['TWK', 'TIU', 'TKP'].forEach((k) => { const x = skorSub(k).pop(); o[k] = x ? x.v : null; if (x) o.dari[k] = x.t; });
    const d = Object.values(o.dari); o.to = d.sort((a, b) => b.ts - a.ts)[0] || null; o.satu = d.length === 3 && d.every((t) => t === o.to);
    o.skd = ST.tos.filter((t) => t.type === 'skd' && serius(t)).slice(-3);
    return o;
  }
  // satu ajakan kecil untuk yang belum punya akun atau akunnya sudah dihapus
  function ajakan() {
    const [j, t] = AKUN.putus ? ['Kursimu sudah dicabut atau sesinya habis', 'Progres di HP ini masih aman. Masuk lagi, atau daftar ulang dan progresnya ikut.'] : !AKUN.info && !ST.set.nanti && Object.keys(ST.cat).length ? ['Progresmu cuma ada di perangkat ini', 'Ambil kursi gratis supaya bisa dilanjut dari HP atau laptop lain.'] : [];
    return j ? `<div class="form ajakan"><div><b>${j}</b><p class="redup kecil" style="margin-top:2px">${t}</p></div><div class="ajakan-t"><button type="button" class="btn utama" data-go="#/depan">${AKUN.putus ? 'Masuk atau daftar' : 'Ambil kursi'}</button><button type="button" class="btn" id="nanti">${AKUN.putus ? 'Lanjut tanpa akun' : 'Nanti'}</button></div></div>` : '';
  }
  // seberapa bisa dipercaya skor di atas
  function catatan(P) {
    const c = [], n = P.skd.length, l = P.skd.filter((t) => t.pass).length;
    if (n > 1) c.push(l === n ? `Lolos di ${n} try out SKD terakhir berturut-turut.` : l ? `Lolos di ${l} dari ${n} try out SKD terakhir, jadi belum stabil.` : `Belum lolos di ${n} try out SKD terakhir.`);
    else if (n === 1) c.push('Baru satu try out SKD. Dua atau tiga lagi supaya kelihatan stabil atau tidaknya.');
    ['TWK', 'TKP'].forEach((k) => { const t = P.dari[k], x = t && t.kenal && t.kenal[k], j = k === 'TWK' ? 30 : 45; if (x >= j / 2) c.push(`${x} dari ${j} soal ${k} sudah pernah kamu lihat, jadi skornya bisa lebih tinggi dari aslinya.`); });
    return c.length ? `<div class="kecil" style="color:var(--di-pita2);margin-top:18px;display:flex;flex-direction:column;gap:4px">${c.map((x) => `<p>${x}</p>`).join('')}</div>` : '';
  }
  const RADAR = [['verbal', 'Verbal'], ['numerik', 'Numerik'], ['deret', 'Deret'], ['logika', 'Logika'], ['analitis', 'Posisi'], ['figural', 'Figural']];
  const tiuRadar = () => VIZ.radar(RADAR.map(([c, l]) => { const s = ST.cat['TIU:' + c]; return { l, v: s && s.n ? pct(s.c, s.n) : 0, n: s ? s.n : 0 }; }));
  const GBR = {
    deret: '<svg viewBox="0 0 120 52" height="52" aria-hidden="true"><path d="M12 26Q28 4 44 26M44 26Q60 4 76 26M76 26Q92 4 108 26" fill="none" stroke="var(--aksi)" stroke-width="2.5"/><g fill="var(--tinta)"><circle cx="12" cy="34" r="6"/><circle cx="44" cy="34" r="6"/><circle cx="76" cy="34" r="6"/></g><circle cx="108" cy="34" r="6" fill="none" stroke="var(--tinta)" stroke-width="2.5"/></svg>',
    logika: '<svg viewBox="0 0 84 52" height="52" aria-hidden="true"><path d="M42 9A21 21 0 0 1 42 43A21 21 0 0 1 42 9" fill="var(--aksi)"/><g fill="none" stroke="var(--tinta)" stroke-width="2.5"><circle cx="30" cy="26" r="21"/><circle cx="54" cy="26" r="21"/></g></svg>',
    analitis: '<svg viewBox="0 0 110 52" height="52" aria-hidden="true"><g fill="none" stroke="var(--tinta)" stroke-width="2.5"><rect x="2" y="12" width="28" height="28"/><rect x="76" y="12" width="28" height="28"/><path d="M83 19l14 14M97 19L83 33"/></g><rect x="38" y="11" width="30" height="30" fill="var(--aksi)"/><path d="M45 26l6 6 10-12" fill="none" stroke="var(--di-aksi)" stroke-width="3"/></svg>',
    figural: '<svg viewBox="0 0 110 52" height="52" aria-hidden="true"><g stroke="var(--tinta)" stroke-width="2.5" fill="none"><rect x="2" y="6" width="40" height="40"/><rect x="58" y="6" width="40" height="40"/></g><path d="M10 38V14l22 24z" fill="var(--tinta)"/><path d="M66 14h24L66 38z" fill="var(--aksi)"/></svg>',
  };
  const NAMA = { deret: 'Deret angka', logika: 'Silogisme, logika', analitis: 'Posisi orang', figural: 'Figural' };
  routes.home = function () {
    kepala('home');
    const P = projection(), wq = Object.keys(ST.wrong).filter((id) => getQ(id)).length, ada = ['TWK', 'TIU', 'TKP'].filter((k) => P[k] != null);
    const belum = ['TWK', 'TIU', 'TKP'].filter((k) => P[k] == null);
    const kr = ada.length ? kurang(Object.fromEntries(['TWK', 'TIU', 'TKP'].map((k) => [k, P[k] == null ? 999 : P[k]]))) : [];
    const j = new Date().getHours(), salam = j < 11 ? 'Pagi' : j < 15 ? 'Siang' : j < 19 ? 'Sore' : 'Malam', st = streak();
    const [k0, d0] = kr[0] || [], n0 = Math.ceil(d0 / 5);
    const h1 = !ada.length ? (Object.keys(ST.cat).length ? 'Latihan sudah jalan. Saatnya ukur lewat try out.' : 'Yuk mulai latihan pertamamu.') : !kr.length ? (ada.length < 3 ? `${ada.join(' dan ')} aman. Tinggal ukur ${belum.join(' dan ')}.` : 'Lolos semua ambang. Jaga terus.') : kr.length > 1 ? `${kr.map((x) => x[0]).join(' dan ')} masih di bawah ambang.` : belum.length ? `${k0} kurang ${k0 === 'TKP' ? d0 + ' poin' : n0 + ' soal'} dari ambang.` : k0 === 'TKP' ? `TKP kurang ${d0} poin lagi, terus lolos.` : `Kurang ${n0 === 1 ? 'satu' : n0} soal ${k0} lagi, terus lolos.`;
    const S = SES && !SES.done ? SES : null, nj = S ? Object.keys(S.a).length : 0;
    const tgl = P.to && new Date(P.to.ts).toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'short' });
    tulis(`<section class="tumpuk" style="gap:18px"><div class="tumpuk" style="gap:8px"><p class="redup" style="font-weight:600">${salam}, ${AKUN.info ? esc(AKUN.info.nama) : 'pejuang NIP'}${st > 1 ? `. ${st} hari beruntun` : ''}</p><h1>${h1}</h1></div>${ajakan()}
      ${S ? `<div class="form" style="display:flex;align-items:center;gap:14px;padding:14px"><span class="teks" style="flex:1;min-width:0"><b style="font-size:17px">${esc(S.title)}</b><span class="redup kecil">${nj} dari ${S.ids.length} soal${S.kind === 'to' ? ', sisa ' + fmtTime(remaining()) : ''}</span><span class="rel" style="margin-top:8px"><i style="width:${pct(nj, S.ids.length)}%"></i></span></span><button type="button" class="btn utama" data-go="#/sesi">Lanjutkan</button></div>` : ''}</section><div class="meja-kerja"><div class="kolom"><div class="u1">${menuHtml()}</div>
      <section class="pita u3"><div class="judul" style="margin-bottom:18px"><h2>${!ada.length ? 'Skormu belum diukur' : P.satu ? 'Try out terakhir' : 'Skor try out terbaru'}</h2>${tgl && P.satu ? `<span style="color:var(--di-pita2)">${tgl}</span>` : ''}</div>
      ${ada.length ? `<div class="tiga">${VIZ.gauge('TWK', P.TWK, 150, 65)}${VIZ.gauge('TIU', P.TIU, 175, 80)}${VIZ.gauge('TKP', P.TKP, 225, 166)}</div>` : '<p style="color:var(--di-pita2)">Skor di sini cuma diambil dari try out, karena waktunya jalan dan soalnya campur seperti ujian asli. Akurasi latihan dipakai buat mencari area lemah.</p>'}
      ${catatan(P)}<div style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:14px;margin-top:22px">${P.satu ? `<p style="display:flex;align-items:baseline;gap:8px"><span class="ang" style="font-size:40px" data-naik="${P.TWK + P.TIU + P.TKP}">${P.TWK + P.TIU + P.TKP}</span><span style="color:var(--di-pita2)">total dari 550</span></p>` : ''}
      ${ada.length === 3 ? '' : `<div class="deret-tombol" style="flex:1 1 100%"><button type="button" class="btn putih" data-to="skd">Try out SKD</button><button type="button" class="btn" data-to="${(belum.includes('TIU') ? 'TIU' : belum[0]).toLowerCase()}" style="background:transparent;color:#fff;border-color:var(--rel-pita)">Mini ${belum.includes('TIU') ? 'TIU' : belum[0]}</button></div>`}
      ${ada.length ? '<button type="button" class="btn putih" id="bh">Buka hasil</button>' : ''}</div></section>
      <section class="u4">${judul('Area lemah', 'akurasi semua latihan')}<div class="form lemah">${WEAK.map((c) => { const a = akCat('TIU:' + c); return `<button type="button" data-pr="tiu:${c}">${GBR[c]}<span><span class="ang">${a == null ? '–' : a + '%'}</span><b style="display:block;margin-top:4px">${NAMA[c]}</b></span></button>`; }).join('')}</div></section></div>
      <div class="kolom"><section class="u2" id="juara" hidden></section>
      <section class="u5">${judul('Lanjut ke mana?')}<div class="form">${[['#/review', 'ulang', 'Ulangi soal salah', 'Keluar setelah benar dua kali', wq], ['#/to', 'jam', 'Try out baru', 'SKD 110 soal, SKB 100 soal', ''], ['#/bank', 'cari', 'Jelajah bank soal', 'Cari berdasarkan kata atau bagian', BANK.length]].map(([h, i, a, b, n]) => `<a class="baris" href="${h}">${ik(i)}<span class="teks"><b>${a}</b><span class="redup kecil">${b}</span></span>${n === '' ? '' : `<span class="ang" style="font-size:26px">${n}</span>`}</a>`).join('')}</div></section>
      <section class="ruangan r3-ringkas u6" data-ruangan hidden>${judul('Ruang ujian', 'langsung, sekarang')}${wadahRuang(true)}<button type="button" class="btn lebar" data-go="#/ruang">Lihat seisi ruangan</button></section></div></div>`);
    bukaRuang(true); juara();
    if ($('#nanti')) $('#nanti').onclick = () => { if (AKUN.putus) { AKUN.lepas(); location.reload(); return; } ST.set.nanti = 1; save(); render(); };
    $$('[data-to]').forEach((b) => b.onclick = () => startTO(b.dataset.to));
    $$('[data-menu]').forEach((b) => b.onclick = () => mulaiMenu(+b.dataset.menu)); $$('[data-menu-to]').forEach((b) => b.onclick = () => startTO(b.dataset.menuTo));
    if ($('#bh')) $('#bh').onclick = () => openHistory(ST.tos.indexOf(P.to));
  };

  // tiga teratas minggu ini. Isi terakhir disimpan supaya layar tidak loncat tiap balik ke Beranda; kalau server tidak menjawab, bagiannya tidak muncul
  let JUARA = null;
  async function juara() {
    const el = $('#juara'), isi = () => { el.innerHTML = judul('Papan peringkat', 'poin minggu ini') + VIZ.juara({ isi: JUARA.isi, saya: JUARA.saya, akun: !!AKUN.info && !AKUN.putus }); el.hidden = false; $$('[data-go]', el).forEach((b) => b.onclick = () => go(b.dataset.go)); };
    if (JUARA) isi();
    try { JUARA = (await AKUN.papan()).poin; if (main().contains(el)) isi(); } catch (e) { /* tanpa server, Beranda tetap utuh */ }
  }

  // ---------- latihan ----------
  const KHUSUS = [['Posisi dan urutan', 'an', [['kursi', 'Duduk sebaris'], ['bundar', 'Meja bundar'], ['jadwal', 'Jadwal hari'], ['antre', 'Antrean'], ['peringkat', 'Peringkat nilai'], ['lantai', 'Lantai gedung']]], ['Deret', 'dr', [['bertingkat', 'Selisih bertingkat'], ['kaliTambah', 'Kali lalu tambah'], ['bergantian', 'Operasi bergantian'], ['selangSeling', 'Selang-seling'], ['fibonacci', 'Fibonacci'], ['kuadrat', 'Kuadrat'], ['prima', 'Selisih prima'], ['bertingkat3', 'Bertingkat tiga'], ['', 'Deret huruf']]], ['Logika', 'lg', [['silogisme', 'Silogisme'], ['proposisi', 'Implikasi dan negasi'], ['kuantor', 'Negasi semua, sebagian']]]];
  routes.latihan = function () {
    kepala('latihan');
    const L0 = Object.assign({ bag: 'TIU', mode: 'belajar', n: 15 }, ST.set.lat), hit = (f) => bankWhere(f).length;
    let T = [];
    if (L0.bag === 'TIU') T = Object.keys(CL).map((c) => { const n = hit((q) => q.s === 'TIU' && q.cl === c); return ['tiu:' + c, CL[c], !GEN_FOR[c] ? n + ' soal' : n ? n + ' di bank, sisanya otomatis' : 'dibuat otomatis', akCat('TIU:' + c)]; });
    else if (L0.bag === 'SKB') T = [...new Set(bankWhere((q) => q.j === 'SKB').map((q) => q.s))].map((s) => ['skb:' + s, s, hit((q) => q.j === 'SKB' && q.s === s) + ' soal', akCat('SKB:' + s)]);
    else T = [...new Set(bankWhere((q) => q.s === L0.bag).map(subTopik))].map((g) => [`grp:${L0.bag}|${g}`, g, hit((q) => q.s === L0.bag && subTopik(q) === g) + ' soal', akSub(L0.bag, g)]);
    T.sort((a, b) => (a[3] == null ? 999 : a[3]) - (b[3] == null ? 999 : b[3]));
    const baris = ([p, t, n, a]) => `<button type="button" class="baris topik" data-p="${esc(p)}"><span class="teks"><b>${esc(t)}</b><span class="redup kecil">${n}</span></span>${a == null ? '<span class="redup kecil">belum dikerjakan</span>' : `<span class="ang">${a}%</span>`}<span class="rel"><i style="width:${a || 0}%"></i></span></button>`;
    tulis(`<h1>Mau latihan apa?</h1>${tabel(L0.bag, [['TIU', 'TIU'], ['TWK', 'TWK'], ['TKP', 'TKP'], ['SKB', 'SKB Prakom']])}
      <div class="dua"><section>${judul('Topik', L0.bag === 'TKP' ? 'persen jawaban bernilai 5' : 'akurasi, terlemah di atas')}<div class="form">${T.map(baris).join('')}</div>
      ${L0.bag === 'TWK' || L0.bag === 'TKP' ? `<button type="button" class="btn lebar" data-p="sub:${L0.bag}" style="margin-top:10px">Campur semua topik ${L0.bag}</button>` : ''}</section>
      <section class="tumpuk" style="gap:24px"><div>${judul('Mode')}<div class="mode">${[['belajar', 'Belajar', 'Pembahasan langsung muncul'], ['kuis', 'Kuis', 'Pakai waktu, dibahas di akhir']].map(([id, l, k]) => `<button type="button" class="opsi" data-m="${id}" aria-pressed="${L0.mode === id}"><span class="bul"></span><span><b style="display:block">${l}</b><span class="kecil redup">${k}</span></span></button>`).join('')}</div></div>
      <div>${judul('Jumlah soal')}<div class="empat">${[10, 15, 20, 30].map((n) => `<button type="button" class="tombol-n" data-n="${n}" aria-pressed="${L0.n === n}"><span class="ang">${n}</span></button>`).join('')}</div></div>
      ${L0.bag === 'TIU' ? KHUSUS.map(([j, k, a]) => `<div>${judul(j + ' tertentu')}<div class="chips">${a.map(([x, l]) => `<button type="button" data-p="${x ? k + ':' + x : 'hr'}">${l}</button>`).join('')}</div></div>`).join('') : ''}</section></div>`);
    const set = (o) => { ST.set.lat = Object.assign(L0, o); save(); };
    $$('[data-t]').forEach((b) => b.onclick = () => { set({ bag: b.dataset.t }); routes.latihan(); });
    $$('[data-m]').forEach((b) => b.onclick = () => { set({ mode: b.dataset.m }); $$('[data-m]').forEach((x) => x.setAttribute('aria-pressed', x === b)); });
    $$('.tombol-n').forEach((b) => b.onclick = () => { set({ n: +b.dataset.n }); $$('.tombol-n').forEach((x) => x.setAttribute('aria-pressed', x === b)); });
    $$('[data-p]').forEach((b) => b.onclick = () => startPractice(b.dataset.p, L0.n, L0.mode));
  };
  function startPractice(pr, n, mode, mn) {
    const [kind, arg] = pr.split(':');
    let ids = [], title = '';
    if (kind === 'tiu') {
      title = 'Latihan ' + CL[arg];
      const bank = take(bankWhere((q) => q.s === 'TIU' && q.cl === arg), GEN_FOR[arg] ? Math.min(Math.round(n * 0.3), n) : n).map((q) => q.id);
      ids = bank;
      if (GEN_FOR[arg]) for (let i = ids.length; i < n; i++) { const id = freshGen(GEN_FOR[arg][i % GEN_FOR[arg].length]); if (id) ids.push(id); }
      ids = shuffle(ids);
    } else if (kind === 'an') { title = 'Latihan posisi & urutan'; for (let i = 0; i < n; i++) ids.push(freshGen('analitis', 'sc=' + arg)); }
    else if (kind === 'dr') { title = 'Latihan deret'; for (let i = 0; i < n; i++) ids.push(freshGen('deret', 'pola=' + arg)); }
    else if (kind === 'hr') { title = 'Latihan deret huruf'; for (let i = 0; i < n; i++) ids.push(freshGen('huruf')); }
    else if (kind === 'lg') { title = 'Latihan logika'; for (let i = 0; i < n; i++) ids.push(freshGen(arg)); }
    else if (kind === 'sub') { title = 'Latihan ' + arg; ids = take(bankWhere((q) => q.s === arg), n).map((q) => q.id); }
    else if (kind === 'grp') { const [s, g] = arg.split('|'); title = 'Latihan ' + g; ids = take(bankWhere((q) => q.s === s && subTopik(q) === g), n).map((q) => q.id); }
    else if (kind === 'skb') { title = 'SKB, ' + arg; ids = take(bankWhere((q) => q.s === arg), n).map((q) => q.id); }
    ids = ids.filter(Boolean);
    if (!ids.length) return toast('Soal untuk topik ini belum ada.');
    newSession({ kind: 'latihan', title, ids, mode, min: mode === 'kuis' ? Math.ceil(ids.length * 1) : 0, menu: mn });
  }

  // ---------- sesi (latihan, review, TO) ----------
  async function newSession(o) {
    if (SES && !SES.done && SES.kind === 'to' && !(await tanya('Batalkan try out yang berjalan?', `${SES.title} belum selesai dan jawabannya akan hilang.`, 'Batalkan dan lanjut', 'Kembali'))) return;
    SES = { kind: o.kind, type: o.type || null, title: o.title, ids: o.ids, i: 0, a: {}, rg: {}, t: {}, mode: o.mode || 'belajar', start: Date.now(), dur: o.min ? o.min * 60000 : 0, rec: {}, done: false, menu: o.menu };
    saveSes(); save();
    go('#/sesi');
  }
  let TIMER = null, qStart = 0, SARING = 'semua', FHASIL = 'semua';
  function stopTimer() { if (TIMER) clearInterval(TIMER); TIMER = null; flushTime(); }
  function flushTime() { if (SES && !SES.done && qStart) { const k = SES.i; SES.t[k] = (SES.t[k] || 0) + (Date.now() - qStart) / 1000; qStart = Date.now(); saveSes(); } }
  const ujian = () => SES.kind === 'to' || SES.mode === 'kuis';
  routes.sesi = function (n) {
    kepala(SES && SES.kind === 'to' ? 'to' : 'latihan');
    if (!SES) return go('#/');
    if (SES.done) return n ? showReview(+n - 1) : showResult();
    document.body.classList.add('penuh');
    qStart = Date.now(); SARING = 'semua';
    drawQ();
    TIMER = setInterval(tick, 1000); tick();
  };
  function remaining() { return SES.dur ? (SES.start + SES.dur - Date.now()) / 1000 : 0; }
  function tick() {
    if (!SES || SES.done) return;
    const el = $('#clock');
    if (SES.dur) {
      const r = remaining();
      if (el) { el.textContent = fmtTime(r); el.classList.toggle('mepet', r < 300); }
      if (r <= 0) { toast('Waktu habis.'); finish(); }
    } else if (el) el.textContent = fmtTime((SES.t[SES.i] || 0) + (Date.now() - qStart) / 1000);
  }
  function sectionOf(q) { return q.j === 'SKB' ? 'SKB' : q.s; }
  // kelompok berurutan (SKD: TWK, TIU, TKP). Kalau bagian tercampur, jadikan satu.
  function kelompok() {
    const g = []; SES.ids.forEach((id) => { const q = getQ(id), s = q ? sectionOf(q) : '-'; if (g.length && g[g.length - 1][0] === s) g[g.length - 1][1]++; else g.push([s, 1]); });
    return g.length > 4 ? [['Semua soal', SES.ids.length]] : g;
  }
  function opsiHtml(q, ans, buka, mati) {
    const tkp = q.s === 'TKP', nl = (k) => (q.sc ? q.sc[k] : k === q.k ? 5 : 1);
    const kls = (k) => (!buka ? '' : tkp ? (nl(k) === 5 ? ' benar' : k === ans && nl(k) <= 3 ? ' salah' : '') : k === q.k ? ' benar' : k === ans ? ' salah' : '');
    if (q.ofig) return `<div class="opsi-gbr">${q.o.map((o, k) => `<button type="button" class="opt${kls(k)}" data-k="${k}" aria-label="Pilihan ${L[k]}" aria-pressed="${!buka && ans === k}"${mati ? ' disabled' : ''}>${o}<span>${L[k]}</span></button>`).join('')}</div>`;
    return `<div class="form">${q.o.map((o, k) => `<button type="button" class="opsi opt${kls(k)}" data-k="${k}" aria-pressed="${!buka && ans === k}"${mati ? ' disabled' : ''}><span class="bul">${L[k]}</span><span class="ot">${optHtml(q, k)}${buka && k === ans ? '<b class="kecil" style="display:block">Pilihanmu</b>' : ''}</span>${buka && tkp ? `<span class="nilai" aria-label="nilai ${nl(k)}">${nl(k)}</span>` : ''}</button>`).join('')}</div>`;
  }
  function pasangGambar(root, q, buka) {
    VIZ.hidupkan(root);
    if (!q.ofig) return;
    const kiri = $$('.tanya .frow svg.fg', root).filter((s) => !s.querySelector('.qm')).map((s) => s.outerHTML), el = $('.banding', root);
    const isi = () => VIZ.banding(el.lastElementChild, kiri.length ? kiri : q.o, q.o, buka && /seri|jumlah/.test(q.tp) ? kiri.concat(q.o[q.k]) : null, buka ? q.k : 0);
    if (el.open) isi(); else el.ontoggle = isi;
  }
  const bandingHtml = (q, buka) => (q.ofig ? `<details class="banding"${buka ? ' open' : ''}><summary>Bandingkan gambar berdampingan</summary><div></div></details>` : '');
  function drawQ() {
    const i = SES.i, q = getQ(SES.ids[i]);
    if (!q) { SES.ids.splice(i, 1); if (!SES.ids.length) { SES = null; saveSes(); return go('#/'); } SES.i = Math.min(i, SES.ids.length - 1); saveSes(); return drawQ(); }
    if (ujian()) drawUjian(i, q); else drawBelajar(i, q);
    tick();
  }
  function drawUjian(i, q) {
    const G = kelompok(), n = SES.ids.length; let awal = 0; const mulai = G.map((g) => { const a = awal; awal += g[1]; return a; });
    tulis(`<div class="ujian"><header class="kepala"><div style="display:flex;align-items:center;justify-content:space-between;gap:12px"><div style="display:flex;align-items:baseline;gap:10px"><span class="ang jam" id="clock" role="timer"></span><span class="redup kecil">sisa waktu</span></div><button type="button" class="btn" id="fin" style="min-height:44px;padding:6px 14px">Selesai</button></div>
      <button type="button" id="strip" aria-label="Buka daftar nomor soal" style="display:block;width:100%;min-height:44px"><span class="tanda">${SES.ids.map((_, k) => `<i${mulai.indexOf(k) > 0 ? ' data-s' : ''}></i>`).join('')}</span><span class="redup" style="display:flex;gap:5px;font-size:13px;font-weight:600;margin-top:3px">${G.map((g) => `<span style="flex:${g[1]}">${g[0]}</span>`).join('')}</span></button></header>
      <div class="soal"><div style="display:flex;align-items:baseline;gap:10px"><span class="ang" style="font-size:38px">${i + 1}</span><span class="redup" style="font-weight:600">${esc(sectionOf(q))}, ${esc(topikOf(q))}</span></div><div class="tanya">${txt(q, 'q')}</div>${opsiHtml(q, SES.a[i], false)}${bandingHtml(q)}</div>
      <div class="bawah"><button type="button" class="btn hanya-hp" id="nomor" aria-label="Daftar nomor soal">${ik('grid')}</button><button type="button" class="btn" id="prev"${i ? '' : ' disabled'} aria-label="Soal sebelumnya">${ik('kiri')}</button><button type="button" class="btn ragu" id="rg" aria-pressed="${!!SES.rg[i]}">Ragu-ragu</button>${i < n - 1 ? `<button type="button" class="btn utama" id="next">Lanjut${ik('kanan')}</button>` : '<button type="button" class="btn utama" id="next" data-akhir>Selesai</button>'}</div>
      <button type="button" class="tirai hanya-hp" id="tirai" hidden aria-label="Tutup daftar nomor"></button>
      <aside class="lembar" aria-label="Daftar nomor soal"><div class="tumpuk" style="padding:14px 16px 10px"><div style="display:flex;align-items:center;justify-content:space-between;min-height:44px"><h2>Nomor soal</h2><button type="button" class="ikon hanya-hp" id="tutup" aria-label="Tutup">${ik('silang')}</button></div><div class="tab" id="saring"></div></div><div class="lembar-isi">${G.map((g, x) => `<section><h3 style="margin-bottom:8px">${g[0]}</h3><div class="no-grid">${Array.from({ length: g[1] }, (_, k) => `<button type="button" class="no" data-j="${mulai[x] + k}">${mulai[x] + k + 1}</button>`).join('')}</div></section>`).join('')}</div><div class="kecil ket-no"><span><i></i>Dijawab</span><span><i class="r"></i>Ragu-ragu</span><span><i class="k"></i>Belum</span></div></aside></div>`);
    const buka = (on) => { $('.lembar').dataset.buka = on ? 1 : 0; $('#tirai').hidden = !on; if (on) { const c = $('.no.kini'); if (c) c.scrollIntoView({ block: 'center' }); } };
    $$('.opt').forEach((b) => b.onclick = () => choose(+b.dataset.k));
    $$('.no').forEach((b) => b.onclick = () => moveTo(+b.dataset.j));
    $('#strip').onclick = $('#nomor').onclick = () => buka(true);
    $('#tutup').onclick = $('#tirai').onclick = () => buka(false);
    $('#prev').onclick = () => moveTo(i - 1);
    $('#next').onclick = () => (i < n - 1 ? moveTo(i + 1) : askFinish());
    $('#fin').onclick = askFinish;
    $('#rg').onclick = () => { SES.rg[i] = !SES.rg[i]; saveSes(); segarkan(); };
    pasangGambar(main(), q, false); segarkan();
    const c = $('.no.kini'); if (c && matchMedia('(min-width:900px)').matches) { const p = $('.lembar-isi'); p.scrollTop = c.offsetTop - p.offsetTop - p.clientHeight / 2; }
  }
  // perbarui tanda tanpa menggambar ulang, supaya posisi gulir tidak lompat
  function segarkan() {
    const i = SES.i, kls = (k) => (SES.rg[k] ? ' r' : SES.a[k] != null ? ' d' : '') + (k === i ? ' kini' : '');
    $$('.tanda i').forEach((e, k) => { e.className = kls(k) + (e.dataset.s != null ? ' s' : ''); });
    $$('.ujian .opt').forEach((b) => b.setAttribute('aria-pressed', SES.a[i] === +b.dataset.k));
    $('#rg').setAttribute('aria-pressed', !!SES.rg[i]);
    const ada = { semua: () => true, ragu: (k) => SES.rg[k], kosong: (k) => SES.a[k] == null };
    $$('.no').forEach((b) => { const k = +b.dataset.j; b.className = 'no' + kls(k); b.setAttribute('aria-label', `Soal ${k + 1}, ${SES.rg[k] ? 'ragu-ragu' : SES.a[k] != null ? 'sudah dijawab' : 'belum dijawab'}`); b.style.setProperty('display', ada[SARING](k) ? '' : 'none', 'important'); });
    $$('.lembar-isi section').forEach((s) => { s.hidden = !$$('.no', s).some((b) => b.style.display !== 'none'); });
    const N = (f) => SES.ids.filter((_, k) => ada[f](k)).length;
    $('#saring').innerHTML = [['semua', 'Semua'], ['ragu', 'Ragu-ragu'], ['kosong', 'Kosong']].map(([f, l]) => `<button type="button" data-f="${f}" aria-pressed="${f === SARING}">${l} ${N(f)}</button>`).join('');
    $$('#saring button').forEach((b) => b.onclick = () => { SARING = b.dataset.f; segarkan(); });
  }
  function drawBelajar(i, q) {
    const ans = SES.a[i], buka = ans != null, n = SES.ids.length;
    tulis(`<div class="belajar"><header class="atas"><button type="button" class="ikon" id="keluar" aria-label="Simpan dan keluar">${ik('silang')}</button><span class="rel" style="flex:1;height:10px"><i style="width:${pct(Object.keys(SES.a).length, n)}%;animation:none"></i></span><button type="button" class="btn" id="nomor" style="min-height:44px;padding:4px 12px;font-variant-numeric:tabular-nums" aria-label="Soal ${i + 1} dari ${n}, buka daftar nomor">${i + 1}/${n}</button></header>
      <div class="badan"><p class="redup" style="font-weight:600;display:flex;justify-content:space-between;gap:12px"><span>${esc(sectionOf(q))}, ${esc(q.tp || topikOf(q))}</span>${buka ? '' : '<span id="clock" style="font-variant-numeric:tabular-nums"></span>'}</p><div data-tp="${esc(q.tp || '')}" class="tumpuk" style="gap:18px"><div class="tanya">${txt(q, 'q')}</div>${opsiHtml(q, ans, buka, buka)}${buka ? '' : bandingHtml(q)}${buka ? explain(q, ans) : ''}</div></div>
      <div class="kaki"><div><button type="button" class="btn" id="prev" aria-label="Soal sebelumnya"${i ? '' : ' disabled'}>${ik('kiri')}</button><button type="button" class="btn${buka ? ' utama' : ''}" id="next" style="flex:1">${i < n - 1 ? (buka ? 'Soal berikutnya' : 'Lewati') : 'Selesai'}</button></div>${i ? '' : '<p class="hanya-lebar kecil redup" style="text-align:center;margin-top:8px">Di keyboard: A sampai E untuk menjawab, panah kiri dan kanan untuk pindah soal.</p>'}</div></div>`);
    $$('.opt').forEach((b) => b.onclick = () => choose(+b.dataset.k));
    $('#keluar').onclick = () => { flushTime(); go(SES.kind === 'review' ? '#/review' : '#/'); };
    $('#prev').onclick = () => moveTo(i - 1);
    $('#next').onclick = () => (i < n - 1 ? moveTo(i + 1) : askFinish());
    $('#nomor').onclick = async () => {
      const v = await lembar(`<h2>Nomor soal</h2><div class="no-grid">${SES.ids.map((id, k) => { const o = getQ(id), c = SES.a[k]; return `<button type="button" class="no${c != null ? ' d' : ''}${k === i ? ' kini' : ''}" data-v="${k}"${c != null && o && !isOk(o, c) && pts(o, c) <= 3 ? ' style="background:var(--merah)!important;border-color:var(--merah)!important"' : ''}>${k + 1}</button>`; }).join('')}</div><p class="kecil redup">Hijau benar, merah salah.</p><button type="button" class="btn" data-v="selesai">Selesaikan latihan</button>`);
      if (v === 'selesai') askFinish(); else if (v !== '') moveTo(+v);
    };
    pasangGambar(main(), q, buka);
  }
  function moveTo(j) { if (j < 0 || j >= SES.ids.length) return; flushTime(); SES.i = j; saveSes(); drawQ(); window.scrollTo(0, 0); }
  function choose(k) {
    const i = SES.i, q = getQ(SES.ids[i]);
    if (ujian()) { SES.a[i] = k; saveSes(); return segarkan(); }
    if (SES.a[i] != null) return;
    SES.a[i] = k; flushTime(); record(q, k, SES.t[i]); SES.rec[i] = 1; save(); saveSes(); drawQ();
    const v = $('.vonis'); if (v) v.scrollIntoView({ behavior: VIZ.diam() ? 'auto' : 'smooth', block: 'center' });
  }
  function explain(q, ans) {
    const kunci = L[q.s === 'TKP' && q.sc ? q.sc.indexOf(5) : q.k], salah = q.s === 'TKP' ? pts(q, ans) <= 3 : !isOk(q, ans);
    const v = ans == null ? [`Tidak dijawab, ${q.s === 'TKP' ? 'nilai 5 ada di' : 'kuncinya'} ${kunci}`, ''] : q.s === 'TKP' ? [`Nilaimu ${pts(q, ans)} dari 5`, pts(q, ans) === 5 ? 'Ini jawaban terbaik.' : `Jawaban terbaik ${kunci}.`] : isOk(q, ans) ? ['Benar', 'Cocokkan caramu dengan pembahasan ini.'] : [`Belum tepat, jawabannya ${kunci}`, ''];
    if (ans != null && salah && !SES.done) v[1] = (v[1] + ' Soal ini masuk antrean soal salah.').trim();
    const src = q.gen ? 'Soal dibuat otomatis oleh aplikasi, kuncinya dihitung program.' : q.own ? 'Soal orisinal buatan aplikasi ini, bukan soal resmi BKN.' : `Sumber: ${esc(q.src)}${q.url ? `, <a href="${esc(q.url)}" target="_blank" rel="noopener" style="text-decoration:underline">buka tautan</a>` : ''}`;
    return `<div class="vonis"><h2 style="color:var(--${ans == null ? 'tinta' : salah ? 'merah' : 'hijau'})">${v[0]}</h2>${v[1] ? `<p class="redup" style="margin-top:4px">${v[1]}</p>` : ''}</div>${bandingHtml(q, true)}<div class="bahas"><div class="etext">${txt(q, 'e')}</div>${q.s === 'TKP' && q.est ? '<p class="kecil redup">Nilai opsi selain yang terbaik adalah perkiraan.</p>' : ''}${q.ref ? `<p class="kecil"><b>Dasar:</b> ${esc(q.ref)}</p>` : ''}<p class="kecil redup">${src}</p>${q.s === 'TIU' && CL[q.cl] ? `<a class="btn" href="#/materi/${q.cl}">Buka materi ${esc(CL[q.cl])}</a>` : ''}</div>`;
  }
  async function askFinish() {
    const n = SES.ids.length, jw = Object.keys(SES.a).length, rg = Object.values(SES.rg).filter(Boolean).length, S = SES;
    if (ujian() || jw < n) {
      const v = await lembar(`<h2>Selesaikan sekarang?</h2><div style="display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px">${[[jw, 'dijawab'], [rg, 'ragu-ragu'], [n - jw, 'kosong']].map(([a, b]) => `<p><span class="ang" style="display:block;font-size:38px">${a}</span><span class="kecil redup">${b}</span></p>`).join('')}</div>${jw < n && ujian() ? '<p class="redup">Tidak ada nilai minus. Isi dulu yang kosong, siapa tahu benar.</p>' : ''}<div class="tumpuk" style="gap:8px">${jw < n ? '<button type="button" class="btn utama" data-v="isi">Isi yang kosong</button><button type="button" class="btn" data-v="ya">Selesaikan</button>' : '<button type="button" class="btn utama" data-v="ya">Selesaikan</button><button type="button" class="btn" data-v="">Kembali ke soal</button>'}</div>`);
      if (SES !== S || S.done) return;
      if (v === 'isi') return moveTo(S.ids.findIndex((_, k) => S.a[k] == null));
      if (v !== 'ya') return;
    }
    finish();
  }
  function finish() {
    flushTime(); stopTimer();
    const per = { TWK: 0, TIU: 0, TKP: 0, SKB: 0 }, cnt = { TWK: 0, TIU: 0, TKP: 0, SKB: 0 }, tsec = { TWK: 0, TIU: 0, TKP: 0, SKB: 0 }, right = { TWK: 0, TIU: 0, TKP: 0, SKB: 0 };
    const kenal = {}; SES.ids.forEach((id) => { const q = getQ(id); if (q && ST.ans[id]) kenal[sectionOf(q)] = (kenal[sectionOf(q)] || 0) + 1; });
    SES.ids.forEach((id, i) => {
      const q = getQ(id); if (!q) return;
      const s = sectionOf(q);
      const c = SES.a[i];
      per[s] += pts(q, c); cnt[s]++; tsec[s] += SES.t[i] || 0; if (c != null && isOk(q, c)) right[s]++;
      if (!SES.rec[i] && c != null) { record(q, c, SES.t[i]); SES.rec[i] = 1; }
    });
    SES.done = true; SES.end = Date.now();
    SES.res = { per, cnt, tsec, right };
    if (SES.kind === 'to') {
      const sc = { TWK: per.TWK, TIU: per.TIU, TKP: per.TKP, SKB: per.SKB, total: per.TWK + per.TIU + per.TKP };
      const pass = SES.type === 'skd' ? sc.TWK >= PASS.TWK && sc.TIU >= PASS.TIU && sc.TKP >= PASS.TKP : null;
      ST.tos.push({ ts: SES.start, type: SES.type, title: SES.title, sc, pass, dur: Math.round((SES.end - SES.start) / 1000), n: SES.ids.length, right, kenal, rg: Object.keys(SES.rg).filter((i) => SES.rg[i]).map(Number), items: SES.ids.map((id, i) => [id, SES.a[i] == null ? -1 : SES.a[i], Math.round(SES.t[i] || 0)]) });
      if (ST.tos.length > 40) ST.tos.shift();
    }
    if (SES.menu && ST.menu && ST.menu.hari === SES.menu.hari && Object.keys(SES.a).length >= SES.ids.length * 0.8) { const x = ST.menu.item.find((y) => y.j === SES.menu.j); if (x) x.done = 1; }
    save(); saveSes(); FHASIL = 'semua';
    go('#/sesi');
  }

  // ---------- hasil ----------
  const stat = (i) => { const q = getQ(SES.ids[i]), c = SES.a[i]; return c == null || !q ? 'em' : q.s === 'TKP' ? (pts(q, c) >= 4 ? 'ok' : 'no') : isOk(q, c) ? 'ok' : 'no'; };
  const FC = { semua: () => true, salah: (i) => stat(i) === 'no', kosong: (i) => stat(i) === 'em', ragu: (i) => SES.rg[i] };
  function showResult() {
    const R = SES.res, n = SES.ids.length, semua = SES.ids.map((_, i) => i), secs = Object.keys(R.cnt).filter((s) => R.cnt[s]), skd = SES.kind === 'to' && SES.type === 'skd';
    const c = { ok: 0, no: 0, em: 0 }; semua.forEach((i) => c[stat(i)]++);
    const detik = (s) => Math.round(R.tsec[s] / Math.max(1, R.cnt[s])) + ' dtk/soal', lama = fmtTime((SES.end - SES.start) / 1000);
    let atas;
    if (skd) {
      const kr = kurang(R.per), tot = R.per.TWK + R.per.TIU + R.per.TKP, aman = ['TWK', 'TIU', 'TKP'].filter((k) => R.per[k] >= PASS[k]);
      const tipis = ['TWK', 'TIU', 'TKP'].map((k) => [k, R.per[k] - PASS[k]]).sort((a, b) => a[1] - b[1])[0];
      atas = `<div style="display:flex;flex-wrap:wrap;gap:8px 40px;align-items:flex-end;margin-bottom:26px"><div style="display:flex;align-items:flex-end;gap:12px"><h1 class="ang besar" data-naik="${tot}">${tot}</h1><span style="color:var(--di-pita2);padding-bottom:4px">dari 550</span></div><div style="flex:1 1 280px;padding-top:14px"><h2 style="font-size:26px">${kr.length ? 'Belum lolos, ' + kr.map(([k, d]) => k + ' kurang ' + d).join(', ') + '.' : 'Lolos semua ambang.'}</h2><p style="color:var(--di-pita2);margin-top:4px">${kr.length ? (kr.length === 1 && kr[0][0] !== 'TKP' ? `Itu setara ${Math.ceil(kr[0][1] / 5)} soal benar lagi. ` : '') + (aman.length ? aman.join(' dan ') + ' sudah aman.' : 'Mulai dari topik terlemah di bawah.') : `Paling tipis ${tipis[0]}, lebih ${tipis[1]} poin.`}</p></div></div><div class="tiga">${VIZ.gauge('TWK', R.per.TWK, 150, 65)}${VIZ.gauge('TIU', R.per.TIU, 175, 80)}${VIZ.gauge('TKP', R.per.TKP, 225, 166)}</div>`;
    } else {
      const tkp = secs.length === 1 && secs[0] === 'TKP', skb = secs.length === 1 && secs[0] === 'SKB' && SES.kind === 'to', [a, b] = tkp ? [R.per.TKP, R.cnt.TKP * 5] : skb ? [R.per.SKB, R.cnt.SKB * 5] : [c.ok, n], p = pct(a, b);
      atas = `<p style="color:var(--di-pita2);font-weight:600;margin-bottom:14px">${esc(SES.title)}</p><div style="display:flex;flex-wrap:wrap;gap:8px 40px;align-items:flex-end"><div style="display:flex;align-items:flex-end;gap:12px"><h1 class="ang besar" data-naik="${a}">${a}</h1><span style="color:var(--di-pita2);padding-bottom:4px">dari ${b}</span></div><div style="flex:1 1 240px;padding-top:14px"><h2 style="font-size:24px">${tkp ? `Rata-rata ${(a / R.cnt.TKP).toFixed(1).replace('.', ',')} per soal.` : `${p}% ${skb ? 'dari nilai maksimal' : 'benar'}.`}</h2><p style="color:var(--di-pita2);margin-top:4px">${c.no} salah, ${c.em} kosong, selesai dalam ${lama}.</p></div></div>`;
    }
    const by = {}; semua.forEach((i) => { const q = getQ(SES.ids[i]); if (!q) return; const k = topikOf(q), b = by[k] || (by[k] = { s: sectionOf(q), n: 0, c: 0, p: 0 }); b.n++; b.p += pts(q, SES.a[i]); if (SES.a[i] != null && isOk(q, SES.a[i])) b.c++; });
    const rasio = (b) => (b.s === 'TKP' ? b.p / (b.n * 5) : b.c / b.n), tp = Object.entries(by).sort((a, b) => rasio(a[1]) - rasio(b[1])), wq = Object.keys(ST.wrong).length;
    const mi = SES.menu ? menuLanjut() : -1;
    if (SES.kind === 'to') kepala('to', '#/to', 'Semua try out');
    tulis(`<section class="pita">${atas}</section><div class="deret-tombol">${mi >= 0 ? `<button type="button" class="btn utama" id="ml">Lanjut: ${esc(menu().item[mi].t)}</button>` : SES.menu ? '<button type="button" class="btn utama" data-go="#/">Menu hari ini beres</button>' : ''}${wq ? `<button type="button" class="btn${SES.menu ? '' : ' utama'}" data-go="#/review">Ulangi soal salah</button>` : ''}<button type="button" class="btn" id="lagi">${SES.kind === 'to' ? 'Try out lagi' : 'Latihan lagi'}</button></div>
      <div class="dua"><div class="tumpuk jauh"><section>${judul('Peta jawaban', skd || SES.dur ? lama + (SES.dur ? ' dari ' + Math.round(SES.dur / 60000) + ' menit' : '') : '')}${VIZ.peta(semua.map((i) => ({ st: stat(i), t: Math.round(SES.t[i] || 0) })), kelompok().map(([s, j]) => [s, j, R.cnt[s] ? detik(s) : '']))}</section>
      <section>${judul('Skor per topik', 'terlemah di atas')}<ol class="form" style="padding:4px 14px">${tp.map(([k, b]) => `<li class="topik" style="padding:11px 0"><span><b>${esc(k)}</b> <span class="redup kecil">${b.s}</span></span><span class="ang" style="font-size:21px">${b.s === 'TKP' ? (b.p / b.n).toFixed(1).replace('.', ',') : b.c + '/' + b.n}</span><span class="rel"><i style="width:${Math.round(rasio(b) * 100)}%"></i></span></li>`).join('')}</ol>${R.cnt.TKP ? '<p class="kecil redup" style="margin-top:10px">TKP ditulis sebagai rata-rata nilai, maksimal 5. Ambangnya setara 3,7. Nilai di bawah 4 masuk filter Salah.</p>' : ''}</section></div>
      <section style="min-width:0">${judul('Pembahasan')}<div id="daftar"></div></section></div>`);
    
    let penuh = false;
    const daftar = () => {
      const I = semua.filter(FC[FHASIL]);
      $('#daftar').innerHTML = `<div style="margin-bottom:12px">${tabel(FHASIL, [['semua', 'Semua'], ['salah', 'Salah'], ['kosong', 'Kosong'], ['ragu', 'Ragu-ragu']].map(([f, l]) => [f, l + ' ' + semua.filter(FC[f]).length]))}</div>` + (I.length ? `<div class="form">${(penuh ? I : I.slice(0, 10)).map((i) => {
        const q = getQ(SES.ids[i]), a = SES.a[i], s = stat(i); if (!q) return '';
        const ket = a == null ? 'Kosong, ' + (q.s === 'TKP' ? 'nilai 5 di ' + L[q.sc ? q.sc.indexOf(5) : q.k] : 'kunci ' + L[q.k]) : q.s === 'TKP' ? `Nilai ${pts(q, a)} dari 5` : s === 'ok' ? 'Jawaban ' + L[a] : `Kamu ${L[a]}, kunci ${L[q.k]}`;
        return `<a class="baris" href="#/sesi/${i + 1}"><span class="ang" style="min-width:38px;font-size:23px">${i + 1}</span><span class="teks"><b>${esc(topikOf(q))}</b><span class="redup kecil">${ket}, ${Math.round(SES.t[i] || 0)} detik</span></span>${SES.rg[i] ? '<span class="status kurang">Ragu</span>' : ''}<span role="img" aria-label="${{ ok: 'Benar', no: 'Salah', em: 'Kosong' }[s]}" style="display:flex;color:var(--${{ ok: 'hijau', no: 'merah', em: 'redup' }[s]})">${ik({ ok: 'cek', no: 'silang', em: 'kosong' }[s], 'stroke-width:3.5')}</span></a>`;
      }).join('')}</div>${!penuh && I.length > 10 ? `<button type="button" class="btn lebar" id="buka" style="margin-top:10px">Tampilkan ${I.length} soal</button>` : ''}` : `<div class="form kosongan"><p>${{ salah: 'Tidak ada yang salah.', kosong: 'Tidak ada yang kosong.', ragu: 'Tidak ada yang ditandai ragu-ragu.' }[FHASIL] || 'Belum ada soal.'}</p></div>`);
      $$('#daftar [data-t]').forEach((b) => b.onclick = () => { FHASIL = b.dataset.t; penuh = false; daftar(); });
      if ($('#buka')) $('#buka').onclick = () => { penuh = true; daftar(); };
    };
    daftar();
    $$('.peta .kena').forEach((b) => b.onclick = () => go('#/sesi/' + (+b.dataset.r + 1)));
    if ($('#ml')) $('#ml').onclick = () => mulaiMenu(mi);
    $('#lagi').onclick = () => (SES.kind === 'to' && PACK[SES.type] ? startTO(SES.type) : go(SES.kind === 'review' ? '#/review' : '#/latihan'));
  }
  function showReview(i) {
    const q = getQ(SES.ids[i]); if (!q) return go('#/sesi');
    let I = SES.ids.map((_, k) => k).filter(FC[FHASIL]); if (!I.includes(i)) { FHASIL = 'semua'; I = SES.ids.map((_, k) => k); }
    const p = I.indexOf(i), a = SES.a[i] == null ? null : SES.a[i];
    document.body.classList.add('penuh');
    tulis(`<div class="belajar"><header class="atas"><a class="merek" href="#/sesi" style="gap:4px">${ik('kiri')}Hasil</a><span class="redup" style="font-weight:600">Soal ${i + 1}, ${Math.round(SES.t[i] || 0)} detik</span></header><div class="badan"><p class="redup" style="font-weight:600">${esc(sectionOf(q))}, ${esc(q.tp || topikOf(q))}</p><div data-tp="${esc(q.tp || '')}" class="tumpuk" style="gap:18px"><div class="tanya">${txt(q, 'q')}</div>${opsiHtml(q, a, true, true)}${explain(q, a)}</div></div><div class="kaki"><div><button type="button" class="btn" id="prev"${p ? '' : ' disabled'} aria-label="Pembahasan sebelumnya">${ik('kiri')}</button><button type="button" class="btn utama" id="next">${p < I.length - 1 ? 'Pembahasan berikutnya' : 'Kembali ke hasil'}</button></div></div></div>`);
    pasangGambar(main(), q, true);
    $('#prev').onclick = () => go('#/sesi/' + (I[p - 1] + 1));
    $('#next').onclick = () => go(p < I.length - 1 ? '#/sesi/' + (I[p + 1] + 1) : '#/sesi');
  }

  // ---------- try out ----------
  routes.to = function () {
    kepala('to');
    const paket = (k, soal, sub, u) => `<section class="paket ${u ? 'pita' : 'form'}"><h2>${k === 'skd' ? 'Try out SKD' : 'Try out SKB'}</h2><div style="display:flex;gap:28px;margin:14px 0 12px"><p><span class="ang" style="display:block;font-size:60px">${soal}</span>soal</p><p><span class="ang" style="display:block;font-size:60px">${PACK[k].min}</span>menit</p></div><p style="margin-bottom:18px;color:var(--${u ? 'di-pita2' : 'redup'})">${sub}</p><button type="button" class="btn ${u ? 'putih' : 'utama'} lebar" data-to="${k}">Mulai ${k.toUpperCase()}</button></section>`;
    const hist = ST.tos.map((t, i) => [t, i]).reverse().slice(0, 15), jalan = SES && !SES.done && SES.kind === 'to';
    tulis(`<h1>Simulasi CAT, waktunya beneran jalan.</h1>${jalan ? `<div class="form" style="display:flex;align-items:center;gap:14px;padding:14px"><span class="teks" style="flex:1"><b>${esc(SES.title)}</b><span class="redup kecil">masih berjalan, sisa ${fmtTime(remaining())}</span></span><button type="button" class="btn utama" data-go="#/sesi">Lanjutkan</button></div>` : ''}
      <div class="dua rapat">${paket('skd', 110, 'TWK 30, TIU 35, TKP 45. Ambang 65, 80, dan 166.', 1)}${paket('skb', 100, 'Pranata Komputer: jaringan, data, keamanan, RPL, SPBE.')}</div>
      <div class="dua"><section>${judul('Waktu mepet? Ambil yang mini')}<div class="form">${[['lemah', 'TO fokus area lemah', 30], ['tiu', 'Mini TO TIU', 35], ['twk', 'Mini TO TWK', 30], ['tkp', 'Mini TO TKP', 45]].map(([k, l, n]) => `<button type="button" class="baris" data-to="${k}"><b style="flex:1">${l}</b><span class="redup kecil">${n} soal, ${PACK[k].min} menit</span>${ik('kanan')}</button>`).join('')}</div>
      <p class="kecil redup" style="margin-top:12px">TWK dan TIU bernilai 5 kalau benar, TKP 1 sampai 5, tanpa nilai minus. Ambang mengikuti KepmenPANRB 674/2026, cek lagi di pengumuman resmi. Bank TWK berisi ${bankWhere((q) => q.s === 'TWK').length} soal dan TKP ${bankWhere((q) => q.s === 'TKP').length} soal, jadi sebagian akan muncul lagi.</p></section>
      <section>${judul('Riwayat', hist.length ? 'TWK, TIU, TKP' : '')}${hist.length ? `<div class="form">${hist.map(([t, i]) => { const sk = t.type === 'skd' ? t.sc.total : t.type === 'skb' ? t.sc.SKB : t.type === 'tkp' ? t.sc.TKP : (t.right.TIU || 0) + (t.right.TWK || 0); return `<button type="button" class="baris" data-ht="${i}"><span class="ang" style="font-size:27px;min-width:56px">${sk}</span><span class="teks"><b>${new Date(t.ts).toLocaleDateString('id-ID', { day: 'numeric', month: 'short' })}</b><span class="redup kecil">${t.type === 'skd' ? `${t.sc.TWK}, ${t.sc.TIU}, ${t.sc.TKP}` : esc(t.title) + (t.type === 'skb' ? ', dari ' + t.n * 5 : t.type === 'tkp' ? '' : ', benar dari ' + t.n)}</span></span>${t.type === 'skd' ? status(t) : ik('kanan')}</button>`; }).join('')}</div>` : '<div class="form kosongan"><p>Belum ada try out. Skor pertamamu nanti muncul di sini.</p></div>'}</section></div>`);
    $$('[data-to]').forEach((b) => b.onclick = () => startTO(b.dataset.to));
    $$('[data-ht]').forEach((b) => b.onclick = () => openHistory(+b.dataset.ht));
  };
  async function startTO(type) {
    const p = PACK[type];
    if (!(await tanya(p.title, `${p.sub.replace(/ · /g, ', ')}. Waktu langsung berjalan begitu kamu mulai dan tidak bisa dijeda.`, 'Mulai sekarang', 'Nanti dulu'))) return;
    newSession({ kind: 'to', type, title: p.title, ids: p.build().filter(Boolean), min: p.min });
  }
  function openHistory(idx) {
    const t = ST.tos[idx]; if (!t) return;
    if (SES && !SES.done && SES.kind === 'to') return toast('Selesaikan dulu try out yang sedang berjalan.');
    const a = {}, tm = {}; t.items.forEach(([, c, s], i) => { if (c >= 0) a[i] = c; tm[i] = s; });
    const ids = t.items.map((x) => x[0]);
    const per = { TWK: 0, TIU: 0, TKP: 0, SKB: 0 }, cnt = { TWK: 0, TIU: 0, TKP: 0, SKB: 0 }, tsec = { TWK: 0, TIU: 0, TKP: 0, SKB: 0 }, right = { TWK: 0, TIU: 0, TKP: 0, SKB: 0 };
    ids.forEach((id, i) => { const q = getQ(id); if (!q) return; const s = sectionOf(q); per[s] += pts(q, a[i]); cnt[s]++; tsec[s] += tm[i] || 0; if (a[i] != null && isOk(q, a[i])) right[s]++; });
    SES = { kind: 'to', type: t.type, title: t.title, ids, i: 0, a, rg: Object.fromEntries((t.rg || []).map((i) => [i, true])), t: tm, mode: 'ujian', start: t.ts, end: t.ts + t.dur * 1000, dur: (PACK[t.type] ? PACK[t.type].min : 0) * 60000, rec: Object.fromEntries(ids.map((x, i) => [i, 1])), done: true, res: { per, cnt, tsec, right } };
    saveSes(); FHASIL = 'semua'; go('#/sesi');
  }

  // ---------- ulangi soal salah ----------
  routes.review = function () {
    kepala('latihan', '#/', 'Beranda');
    const W = Object.entries(ST.wrong).sort((a, b) => a[1].ts - b[1].ts).filter(([id]) => getQ(id)), ids = W.map((w) => w[0]);
    if (!ids.length) return tulis('<h1>Antrean soal salah kosong.</h1><p class="redup">Soal yang kamu jawab salah otomatis masuk ke sini.</p><button type="button" class="btn utama" data-go="#/latihan" style="align-self:flex-start">Ke latihan</button>');
    const G = {}; ids.forEach((id) => { const k = catKey(getQ(id)); G[k] = (G[k] || 0) + 1; });
    const kali = (b) => `<span class="kali" role="img" aria-label="Benar ${b} dari 2 kali"><i class="${b > 0 ? 'on' : ''}"></i><i class="${b > 1 ? 'on' : ''}"></i></span>`, lama = (ts) => { const h = Math.floor((Date.now() - ts) / 864e5); return h < 1 ? 'hari ini' : h === 1 ? 'kemarin' : h < 14 ? h + ' hari lalu' : Math.floor(h / 7) + ' minggu lalu'; };
    tulis(`<section class="antre"><div class="tumpuk" style="gap:20px"><div style="display:flex;align-items:flex-end;gap:14px"><span class="ang besar" data-naik="${ids.length}">${ids.length}</span><h1 style="font-size:28px">soal nunggu dibenerin</h1></div><p style="display:flex;align-items:center;gap:12px">${kali(2)}<span class="redup">Benar dua kali, soalnya keluar dari antrean.</span></p></div><button type="button" class="btn utama" id="rall">Kerjakan ${Math.min(15, ids.length)} soal terlama</button></section>
      <div class="dua"><section>${judul('Per topik')}<div class="form">${Object.entries(G).sort((a, b) => b[1] - a[1]).map(([k, n]) => `<button type="button" class="baris" data-rk="${esc(k)}"><b style="flex:1">${esc(catLabel(k).replace(' · ', ', '))}</b><span class="ang" style="font-size:24px">${n}</span></button>`).join('')}</div></section>
      <section>${judul('Paling lama di antrean')}<div class="form">${W.slice(0, 8).map(([id, w]) => { const q = getQ(id); return `<div class="baris"><span class="teks"><b>${esc(q.tp || topikOf(q))}</b><span class="redup kecil">${esc(sectionOf(q))}, ${lama(w.ts)}</span></span>${kali(w.b)}</div>`; }).join('')}</div></section></div>`);
    $('#rall').onclick = () => newSession({ kind: 'review', title: 'Ulangi soal salah', ids: ids.slice(0, 15), mode: 'belajar' });
    $$('[data-rk]').forEach((b) => b.onclick = () => newSession({ kind: 'review', title: 'Ulangi ' + catLabel(b.dataset.rk).replace(' · ', ', '), ids: ids.filter((id) => catKey(getQ(id)) === b.dataset.rk).slice(0, 20), mode: 'belajar' }));
  };

  // ---------- materi ----------
  routes.materi = function (id) {
    const M = window.MATERI || [];
    if (id) {
      const m = M.find((x) => x.id === id); if (!m) return go('#/materi');
      kepala('materi', '#/materi', 'Semua materi');
      tulis(`<div class="bacaan"><article class="artikel"><h1>${esc(m.title)}</h1><p class="redup" style="font-size:18px">${esc(m.sub)}</p>${m.html}</article><aside class="samping">${m.pr ? `<div class="lengket"><button type="button" class="btn utama lebar" data-pr="${esc(m.pr)}" data-jml="10">Latihan topik ini</button></div>` : ''}<section class="hanya-lebar">${judul('Materi lain')}<div class="form">${M.filter((x) => x !== m).map((x) => `<a class="baris" href="#/materi/${x.id}"><b style="flex:1">${esc(x.title)}</b></a>`).join('')}</div></section></aside></div>`);
      $$('.artikel table').forEach((t) => { const w = document.createElement('div'); w.className = 'tblw'; t.replaceWith(w); w.appendChild(t); });
      $$('.artikel .dtab').forEach((d) => { // tabel selisih dalam materi memakai visual yang sama
        const b = $$('.dr b', d).map((e) => e.textContent), s = $$('.d1 i', d).map((e) => e.textContent), t = b.slice(0, -1).concat(String(+b[b.length - 2] + +s[s.length - 1]));
        d.className = 'dvwrap'; d.innerHTML = t.map((x) => `<g class="dn"><text>${x}</text></g>`).join('') + s.map((x) => `<text class="dl l1">${x}</text>`).join('');
      });
      VIZ.hidupkan(main());
      $$('[data-demo]').forEach((b) => b.onclick = () => demo(b));
      return;
    }
    kepala('materi');
    const lem = M.filter((m) => WEAK.includes(m.id)), lain = M.filter((m) => !WEAK.includes(m.id));
    const brs = (m, g) => `<a class="baris" href="#/materi/${m.id}">${g ? `<span style="width:76px;flex:none;display:flex;justify-content:center">${GBR[m.id].replace('height="52"', 'width="72" height="40"')}</span>` : ''}<span class="teks"><b>${esc(m.title)}</b><span class="redup kecil">${esc(m.sub)}</span></span>${g ? '' : ik('kanan')}</a>`;
    tulis(`<h1>Cara cepat, langsung ke triknya.</h1><div class="dua"><section>${judul('Buat area lemahmu')}<div class="form">${lem.map((m) => brs(m, 1)).join('')}</div></section><section>${judul('Lainnya')}<div class="form">${lain.map((m) => brs(m)).join('')}</div></section></div>`);
  };
  function demo(b) {
    const [type, opt] = b.dataset.demo.split('|'), q = getQ(freshGen(type, opt)), box = b.nextElementSibling; if (!q) return;
    box.innerHTML = `<div class="tumpuk" data-tp="${esc(q.tp)}" style="gap:16px;margin-top:8px"><div class="tanya">${q.q}</div>${opsiHtml(q, null, true, true)}<details><summary>Lihat pembahasan langkah demi langkah</summary><div class="bahas"><div class="etext">${q.e}</div></div></details></div>`;
    VIZ.hidupkan(box); b.textContent = 'Contoh lain';
  }

  // ---------- jelajah bank ----------
  routes.bank = function () {
    kepala('latihan', '#/latihan', 'Latihan');
    let bag = 'Semua', kata = '', batas = 30; const cocok = (q, b) => b === 'Semua' || sectionOf(q) === b;
    tulis(`<h1>Jelajah bank soal</h1><div class="saring"><div style="position:relative"><label for="bq" aria-label="Cari soal" style="position:absolute;left:14px;top:14px;display:flex">${ik('cari')}</label><input class="cari" id="bq" type="search" placeholder="Cari kata, misalnya RAID" autocomplete="off"></div>${tabel(bag, ['Semua', 'TWK', 'TIU', 'TKP', 'SKB'].map((b) => [b, b + ' ' + BANK.filter((q) => cocok(q, b)).length]))}</div><section id="bl"></section>`);
    const draw = () => {
      const r = BANK.filter((q) => cocok(q, bag) && (!kata || (q.q + ' ' + q.tp + ' ' + q.s).toLowerCase().includes(kata)));
      $('#bl').innerHTML = `<p class="redup kecil" style="margin-bottom:10px" aria-live="polite">${r.length} soal</p><div class="form">${r.slice(0, batas).map((q) => { const a = ST.ans[q.id]; return `<div style="border-bottom:1px solid var(--garis)"><button type="button" data-id="${esc(q.id)}" aria-expanded="false" class="bs"><span class="redup kecil bs-k"><span>${esc(q.s)}, ${esc(q.tp)}</span>${a ? `<span style="flex:none">benar ${a.c} dari ${a.n}</span>` : ''}</span><span class="potong" style="display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:2;overflow:hidden">${esc(q.q)}</span></button><div></div></div>`; }).join('') || '<div class="kosongan"><p><b>Belum ada yang cocok.</b><br>Coba kata yang lebih pendek atau pilih bagian lain.</p></div>'}</div>${r.length > batas ? `<button type="button" class="btn lebar" id="lebih" style="margin-top:10px">Tampilkan ${Math.min(30, r.length - batas)} lagi</button>` : ''}`;
      $$('#bl [data-id]').forEach((b) => b.onclick = () => {
        const q = BY[b.dataset.id], on = b.getAttribute('aria-expanded') !== 'true', isi = b.nextElementSibling;
        b.setAttribute('aria-expanded', on); $('.potong', b).style.webkitLineClamp = on ? 'unset' : 2;
        isi.innerHTML = on ? `<div class="tumpuk kecil bs-isi">${opsiHtml(q, null, true, true)}<p style="line-height:1.55">${txt(q, 'e')}</p>${q.own ? '<p class="redup">Soal tambahan, bukan dari bank soal kamu.</p>' : ''}</div>` : '';
      });
      if ($('#lebih')) $('#lebih').onclick = () => { batas += 30; draw(); };
    };
    $('#bq').oninput = (e) => { kata = e.target.value.trim().toLowerCase(); batas = 30; draw(); };
    $$('.tab [data-t]').forEach((b) => b.onclick = () => { bag = b.dataset.t; batas = 30; $$('.tab [data-t]').forEach((x) => x.setAttribute('aria-pressed', x === b)); draw(); });
    draw();
  };

  // ---------- progres ----------
  routes.progres = function () {
    kepala('progres');
    const S = ST.tos.filter((t) => t.type === 'skd' && serius(t)).slice(-12), SS = ['TIU', 'TWK', 'TKP'].map((k) => [k, skorSub(k).slice(-12)]).filter((x) => x[1].length), semuaT = SS.flatMap((x) => x[1]).sort((a, b) => a.ts - b.ts), B = ST.tos.filter((t) => t.type === 'skb').slice(-12), h14 = VIZ.hari14(ST.days), tg = (t) => new Date(t.ts).toLocaleDateString('id-ID', { day: 'numeric', month: 'short' });
    const T = Object.entries(ST.cat).filter(([, s]) => s.n).map(([k, s]) => [catLabel(k).replace(/^(TIU|SKB) · /, ''), s.n, k === 'TKP' ? pct(s.p, s.n * 5) : pct(s.c, s.n), Math.round(s.t / s.n)]).sort((a, b) => a[2] - b[2]);
    const akhir = semuaT[semuaT.length - 1], kr = SS.filter(([k, a]) => a[a.length - 1].v < PASS[k]).map((x) => x[0]), aman = SS.map((x) => x[0]).filter((k) => !kr.includes(k));
    const h1 = !T.length ? 'Belum ada data. Mulai satu latihan dulu.' : !akhir ? 'Latihanmu mulai kelihatan polanya.' : !kr.length ? (aman.length === 3 ? 'Tiga-tiganya di atas ambang.' : `${aman.join(' dan ')} di atas ambang.`) : aman.length ? `${aman.join(' dan ')} aman. ${kr.join(' dan ')} masih kurang.` : `${kr.join(' dan ')} masih di bawah ambang.`;
    const grs = '<div style="border-top:1px solid var(--garis)"></div>';
    tulis(`<h1>${h1}</h1><div class="dua lepas"><div class="kolom"><section class="u1">${judul('Riwayat skor try out', semuaT.length > 1 ? `${tg(semuaT[0])} sampai ${tg(akhir)}` : '')}${SS.length || B.length ? `<div class="form">${[...SS.map(([k, a]) => VIZ.garis(k, a.map((x) => ({ l: tg(x), v: x.v })), PASS[k])), ...(B.length ? [VIZ.garis('SKB, dari 500', B.map((t) => ({ l: tg(t), v: t.sc.SKB })), null)] : [])].join(grs)}</div>${S.length ? `<p class="kecil redup" style="margin-top:10px">Titik kosong berarti di bawah ambang. Mini TO ikut dihitung di subtesnya. Total try out SKD: ${S.map((t) => t.sc.total).join(', ')}.</p>` : ''}` : '<div class="form kosongan"><p>Grafik muncul setelah try out pertama.</p><button type="button" class="btn utama" data-go="#/to">Pilih try out</button></div>'}</section>
      <section class="u3"><div class="judul"><h2>14 hari terakhir</h2><span><span class="ang" style="font-size:26px">${h14.total}</span> <span class="redup kecil">soal</span></span></div><div class="form" style="padding:14px 12px 10px">${h14.html}</div></section></div>
      <div class="kolom"><section class="u2">${judul('Kemampuan TIU', 'akurasi per subtes')}<div class="form" style="padding:14px 6px 10px">${tiuRadar()}</div><p class="kecil redup" style="margin-top:10px">Titik kosong berarti di bawah 50% atau belum ada data.</p></section>
      <section class="u4">${judul('12 minggu terakhir')}<div class="form" style="padding:14px 14px 12px">${VIZ.heat(ST.days)}</div></section></div></div>
      ${T.length ? `<section>${judul('Akurasi dan waktu per topik')}<table class="data"><thead><tr><th scope="col" style="width:40%">Topik</th><th scope="col">Soal</th><th scope="col">Akurasi</th><th scope="col">Detik</th></tr></thead><tbody>${T.map(([a, b, c, d]) => `<tr><th scope="row">${esc(a).replace(/\//g, '/<wbr>')}</th><td>${b}</td><td><b>${c}%</b></td><td>${d}</td></tr>`).join('')}</tbody></table><p class="kecil redup" style="margin-top:10px">Jatah SKD sekitar 55 detik per soal. TKP dihitung dari persen nilai maksimal.</p></section>` : ''}
      <section class="form cadang"><div><h2>Cadangan data</h2><p class="redup" style="margin-top:6px">${AKUN.info ? 'Progresmu tersimpan di akun dan di perangkat ini. Akun dihapus setelah 5 hari tidak aktif, jadi ekspor kalau mau libur lama.' : 'Progres cuma tersimpan di browser ini. Ekspor sesekali, terutama sebelum ganti HP.'}</p></div><div class="deret-tombol"><button type="button" class="btn utama" id="exp">${ik('unduh')}Ekspor</button><button type="button" class="btn" id="bimp">${ik('unggah')}Impor</button></div><input type="file" id="imp" accept=".json" hidden><button type="button" id="rst" style="min-height:44px;color:var(--merah);font-weight:600">Hapus semua progres</button></section>`);
    $('#exp').onclick = () => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify(ST)], { type: 'application/json' })); a.download = 'cadangan-belajar-skd-' + today() + '.json'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); toast('Cadangan diekspor.'); };
    $('#bimp').onclick = () => $('#imp').click();
    $('#imp').onchange = async (e) => {
      const f = e.target.files[0]; e.target.value = ''; if (!f) return;
      let d; try { d = JSON.parse(await f.text()); if (!d.cat || typeof d.cat !== 'object') throw 0; } catch (x) { return toast('File ini bukan cadangan Gak Siap CPNS.'); }
      if (Object.keys(ST.cat).length && !(await tanya('Ganti progres di browser ini?', 'Progres yang sekarang akan ditimpa isi file cadangan.', 'Impor dan ganti'))) return;
      ST = Object.assign(blank(), d); save(); tema(); toast('Progres diimpor.'); render();
    };
    $('#rst').onclick = async () => { if (await tanya('Hapus semua progres?', 'Akurasi, riwayat try out, dan antrean soal salah hilang permanen. Ekspor dulu kalau ragu.', 'Hapus semua')) { const set = ST.set; ST = blank(); ST.set = set; SES = null; save(); saveSes(); toast('Progres dihapus.'); render(); } };
  };

  // ---------- halaman depan ----------
  const detailKursi = (o) => `<b>${esc(o.nama)}, kursi ${o.kursi}</b><br>${o.online ? 'Lagi belajar' : o.sisa >= 5 ? 'Baru saja istirahat' : `Kursi dicabut ${o.sisa} hari lagi kalau tidak muncul`}. ${o.hari ? o.hari + ' soal hari ini' : 'Belum mulai hari ini'}${o.runtun > 1 ? `, ${o.runtun} hari beruntun` : ''}.`;
  // satu ruang ujian per layar. RG.no = ruang yang dibuka (0 = biar server pilih yang paling ramai)
  const ISI_RUANG = 12; // sama dengan di server/index.js
  const RG = { no: 0, pilih: 0, tampak: 0, ringkas: false, hidup: null, orang: [] };
  const kursiku = () => (AKUN.info && !AKUN.putus ? AKUN.info.kursi : 0);
  const wadahRuang = (ringkas) => `<div id="rn" class="rn"></div>${ringkas ? '' : '<div id="rtab"></div>'}<div id="ruang"></div>${ringkas ? '' : '<p id="rket" class="rket" aria-live="polite">Membuka ruang ujian…</p>'}`;
  function bukaRuang(ringkas) {
    if (RG.hidup) RG.hidup.hentikan();
    Object.assign(RG, { no: Math.ceil(kursiku() / ISI_RUANG), pilih: 0, tampak: 0, ringkas, hidup: null });
    clearInterval(DENYUT); isiRuang(); DENYUT = setInterval(() => { if (!document.hidden) isiRuang(); }, 28000);
  }
  async function isiRuang() {
    let R; const minta = RG.no;
    try { R = await AKUN.ruang(minta); } catch (e) { const k = $('#rket'); if (k && !RG.tampak) k.textContent = 'Ruang ujian belum bisa dibuka. Kamu tetap bisa belajar seperti biasa.'; return; }
    const el = $('#ruang'); if (!el || minta !== RG.no) return;
    RG.no = R.no; RG.orang = R.orang; const saya = kursiku();
    $('#rn').innerHTML = [[R.belajar, 'lagi belajar'], [R.total, 'punya kursi'], [R.soal, 'soal hari ini']].map(([a, b]) => `<p><span class="ang">${a}</span>${b}</p>`).join('');
    const bungkus = el.closest('[data-ruangan]'); if (bungkus) bungkus.hidden = false;
    const ket = () => { const k = $('#rket'), x = RG.orang.find((y) => y.kursi === RG.pilih); if (k) k.innerHTML = x ? detailKursi(x) : RG.orang.length ? 'Ketuk orangnya buat lihat dia siapa. Geser buat memutar ruangannya.' : '<b>Ruangannya masih kosong.</b><br>Belum ada yang duduk di sini.'; };
    if (RG.tampak === R.no) RG.hidup.baru(R.orang);
    else {
      if (RG.hidup) RG.hidup.hentikan();
      RG.tampak = R.no;
      RG.hidup = VIZ.ruangHidup(el, { orang: R.orang, saya, no: R.no, ringkas: RG.ringkas, onHilang: () => { RG.tampak = 0; isiRuang(); }, onPilih: (k) => { RG.pilih = k || 0; ket(); } });
    }
    const t = $('#rtab'); if (t && (+t.dataset.n !== R.banyak || +t.dataset.no !== R.no)) {
      t.dataset.n = R.banyak; t.dataset.no = R.no; t.innerHTML = VIZ.ruangTab(R.banyak, R.no);
      $$('[data-ruang]', t).forEach((b) => b.onclick = () => { RG.no = +b.dataset.ruang; RG.pilih = 0; $$('[data-ruang]', t).forEach((x) => x.setAttribute('aria-pressed', x === b)); isiRuang(); });
    }
    ket();
    const rj = $('#rajin'); if (rj) rj.innerHTML = R.rajin.length ? judul('Paling rajin hari ini', 'jumlah soal') + `<ol class="form">${R.rajin.map((x, i) => `<li class="baris"><span class="ang" style="font-size:24px;width:26px;color:var(--aksi)">${i + 1}</span><b style="flex:1">${esc(x.nama)}</b><span class="ang" style="font-size:24px">${x.n}</span></li>`).join('')}</ol>` : '';
  }
  routes.ruang = function () {
    kepala('ruang', '#/', 'Beranda'); const k = kursiku();
    tulis(`<div class="ruangan kelas"><h1>Ruang ujian</h1>${wadahRuang()}<div class="deret-tombol">${k ? '<button type="button" class="btn" id="kk">Ke kursiku</button><button type="button" class="btn" data-go="#/akun">Ganti gaya</button>' : '<button type="button" class="btn utama" data-go="#/depan">Ambil kursimu</button>'}<button type="button" class="btn" data-go="#/papan">${ik('podium')}Papan peringkat</button></div><section id="rajin"></section></div>`);
    if (k) $('#kk').onclick = () => {
      const no = Math.ceil(k / ISI_RUANG), f = () => { if (RG.hidup && RG.orang.some((x) => x.kursi === k)) RG.hidup.pilih(k); else toast('Namamu lagi disembunyikan, jadi kursinya tampak kosong.'); };
      if (no === RG.tampak) f(); else { RG.no = no; RG.pilih = 0; isiRuang().then(f); }
    };
    bukaRuang(false);
  };
  // ---------- papan peringkat ----------
  let TABP = 'poin';
  const sisaMinggu = () => { const j = Math.floor((Date.parse(seninWIB() + 'T00:00:00+07:00') + 7 * 864e5 - Date.now()) / 36e5); return j >= 24 ? `${Math.floor(j / 24)} hari ${j % 24} jam` : j ? j + ' jam' : 'kurang dari sejam'; };
  routes.papan = async function () {
    kepala('papan', '#/', 'Beranda'); tulis('<section><h1>Papan peringkat</h1><p class="redup" style="margin-top:10px">Mengambil peringkat…</p></section>');
    const wadah = main().firstElementChild, ada = () => main().contains(wadah), punya = !!AKUN.info && !AKUN.putus; let P;
    const muat = async () => { if (punya) await AKUN.sinkron(); P = await AKUN.papan(); }; // kirim angka terbaru dulu supaya peringkatnya tidak tertinggal
    const gambar = () => {
      wadah.innerHTML = VIZ.papan({ tab: TABP, isi: P[TABP].isi, saya: P[TABP].saya, akun: punya, ikutTo: punya && AKUN.info.ikutTo, sisa: sisaMinggu() }) + (punya && !AKUN.info.tampil ? '<p class="kecil redup" style="margin-top:14px">Namamu sedang disembunyikan, jadi cuma kamu yang melihat peringkatmu. Bisa diubah di <a href="#/akun" style="color:var(--aksi);font-weight:700">halaman akun</a>.</p>' : '');
      $$('[data-go]', wadah).forEach((b) => b.onclick = () => go(b.dataset.go));
      VIZ.ombakHidup(wadah);
      $$('[data-papan]', wadah).forEach((b) => b.onclick = () => { TABP = b.dataset.papan; gambar(); const x = $(`[data-papan=${TABP}]`, wadah); if (x) x.focus({ preventScroll: true }); });
      $$('[data-ikut]', wadah).forEach((b) => b.onclick = async () => { b.disabled = true; const v = b.dataset.ikut === '1'; try { await AKUN.atur({ ikutTo: v }); await muat(); toast(v ? 'Skor try out-mu sekarang tampil.' : 'Skor try out-mu disembunyikan.'); } catch (e) { toast(e.message); } if (ada()) { gambar(); const x = $('[data-ikut]', wadah); if (x) x.focus({ preventScroll: true }); } });
    };
    try { await muat(); if (ada()) gambar(); } catch (e) { if (ada()) { wadah.innerHTML = `<h1>Papan peringkat</h1><p style="margin:10px 0 16px">${esc(e.message)}</p><button type="button" class="btn">Coba lagi</button>`; $('button', wadah).onclick = render; } }
  };

  const keForm = () => { const f = $('#fe'); f.scrollIntoView({ behavior: VIZ.diam() ? 'auto' : 'smooth', block: 'center' }); (f.value ? $('#fp') : f).focus({ preventScroll: true }); };
  function cicip() {
    const jenis = ['deret', 'silogisme', 'figural', 'deret', 'analitis'], q = getQ(freshGen(jenis[cicip.n = ((cicip.n == null ? -1 : cicip.n) + 1) % jenis.length])), el = $('#cicip'); if (!q || !el) return;
    const gbr = (a) => { el.innerHTML = `<div class="tumpuk" data-tp="${esc(q.tp)}" style="gap:16px"><p class="redup" style="font-weight:600">TIU, ${esc(q.tp)}</p><div class="tanya">${q.q}</div>${opsiHtml(q, a, a != null, a != null)}${a == null ? '' : `<h2 style="color:var(--${a === q.k ? 'hijau' : 'merah'})">${a === q.k ? 'Benar. Kelihatannya kamu agak siap.' : 'Belum tepat, jawabannya ' + L[q.k] + '. Makanya latihan di sini.'}</h2><div class="bahas"><div class="etext">${q.e}</div></div>`}<button type="button" class="btn${a == null ? '' : ' utama'}" id="cl">${a == null ? 'Ganti soal' : 'Soal lain'}</button></div>`; VIZ.hidupkan(el); $$('.opt', el).forEach((b) => b.onclick = () => gbr(+b.dataset.k)); $('#cl').onclick = cicip; };
    gbr(null);
  }
  routes.depan = function () {
    if (AKUN.info && !AKUN.putus) return go('#/akun');
    document.body.classList.add('penuh');
    const kenal = AKUN.email(); let mode = AKUN.putus || kenal ? 'masuk' : 'daftar'; const bawa = AKUN.adaTamu();
    tulis(`<div class="depan"><header class="atas">${MEREK}<div style="display:flex;align-items:center;gap:4px"><button type="button" class="btn" id="km" style="min-height:44px;padding:6px 16px">Masuk</button></div></header>
      <div class="depan-atas"><section class="tumpuk" style="gap:16px"><h1 class="raksasa">${kenal ? 'Halo lagi. Lanjut belajar?' : 'Gak siap CPNS? Sama. Belajar bareng di sini.'}</h1><p style="font-size:18px;max-width:46ch" class="redup">${kenal ? 'Emailmu sudah terisi, tinggal kata sandinya.' : 'Latihan SKD buat semua formasi dan SKB Pranata Komputer. Gratis semuanya, pembahasannya bisa diputar langkah demi langkah.'}</p>
      <form class="form" id="form" novalidate><div class="tab" id="fm" style="margin:0;padding:0;overflow:visible"></div>
      <label>Email<input class="isian" id="fe" name="email" type="email" autocomplete="username" inputmode="email" autocapitalize="none" spellcheck="false" required value="${esc(kenal)}"></label>
      <label>Kata sandi<span style="position:relative;display:block"><input class="isian" id="fp" name="password" type="password" minlength="8" required style="padding-right:84px"><button type="button" id="fl" aria-pressed="false" style="position:absolute;right:4px;top:4px;min-height:44px;padding:0 12px;font-weight:700;color:var(--aksi)">Lihat</button></span></label><p id="fcaps" class="kecil" role="status" style="margin-top:-6px;font-weight:600" hidden>Caps Lock sedang nyala.</p>
      <div><label class="centang"><input type="checkbox" id="fi" checked aria-describedby="fik"><span>Ingat saya di perangkat ini</span></label><p class="kecil redup" id="fik" style="padding-left:36px"></p></div>
      ${bawa ? '<label class="centang"><input type="checkbox" id="fb" checked><span>Bawa progres yang sudah ada di perangkat ini</span></label>' : ''}
      <p id="fg" role="alert" class="galat" hidden></p><button type="submit" class="btn utama lebar" id="fk"></button><p class="kecil redup" id="fc"></p></form>
      <button type="button" class="btn lebar" id="tk">Coba dulu tanpa akun</button></section>
      <section class="ruangan r3-ringkas">${judul('Ruang ujian', 'langsung, sekarang')}${wadahRuang(true)}<button type="button" class="btn lebar" data-go="#/ruang">Lihat seisi ruangan</button><div id="rajin"></div></section></div>
      <div class="depan-isi"><section>${judul('Coba satu soal', 'langsung kerjakan')}<div id="cicip"></div></section>
      <div class="tumpuk jauh"><section>${judul('Aturannya cuma satu')}<div class="form" style="padding:18px 16px"><p><b>Lima hari gak muncul, kursi dicabut.</b> Akun dan progresnya dihapus otomatis, biar kursinya bisa dipakai orang lain.</p><div class="lima">${[1, 2, 3, 4, 5].map((n) => `<span><i style="opacity:${(1.12 - n * 0.18).toFixed(2)}"></i>Hari ${n}</span>`).join('')}</div><p class="kecil redup">Cukup buka webnya sambil masuk akun, hitungannya mulai lagi dari awal. Progres di HP kamu tetap ada, jadi kalau kena cabut tinggal daftar ulang.</p></div></section>
      <section>${judul('Yang kelihatan orang lain')}<div class="form" style="padding:18px 16px"><p>Cuma nama, gaya orangnya, nomor kursi, jumlah soal, poin mingguan, dan hari beruntun. Skor try out baru tampil kalau kamu nyalakan sendiri. Namanya samaran acak, bisa kamu ganti atau disembunyikan. Emailmu tidak pernah ditampilkan.</p></div></section></div></div>
      <footer class="kecil redup"><p>Web latihan pribadi yang dibuka untuk umum. Bukan situs resmi BKN, BPS, atau instansi mana pun.</p><p>Yang disimpan: email, kata sandi yang sudah diacak satu arah, dan progres belajar. Alamat IP dicatat dalam bentuk acak maksimal sekitar sehari untuk menahan percobaan masuk beruntun. Tidak ada email yang dikirim, jadi kata sandi yang lupa tidak bisa dipulihkan.</p></footer></div>`);
    const petunjuk = () => { const n = $('#fp').value.length; return n && n < 8 ? `Kata sandinya kurang ${8 - n} karakter lagi.` : n ? 'Panjangnya sudah cukup. Tidak ada verifikasi email, jadi ingat baik-baik.' : 'Kata sandi minimal 8 karakter. Tidak ada verifikasi email, jadi ingat baik-baik.'; };
    const pasang = () => {
      const d = mode === 'daftar';
      $('#fm').innerHTML = [['daftar', 'Ambil kursi'], ['masuk', 'Masuk']].map(([m, l]) => `<button type="button" data-m="${m}" aria-pressed="${m === mode}">${l}</button>`).join('');
      $('#fk').textContent = d ? 'Ambil kursi gratis' : 'Masuk'; $('#fp').autocomplete = d ? 'new-password' : 'current-password';
      $('#fc').textContent = d ? petunjuk() : 'Lupa kata sandi? Tidak bisa dipulihkan. Daftar pakai email lain, atau tunggu 5 hari sampai akunnya terhapus.';
      $('#fg').hidden = true; $$('#fm button').forEach((b) => b.onclick = () => { mode = b.dataset.m; pasang(); });
    };
    pasang();
    const ketIngat = () => { $('#fik').textContent = $('#fi').checked ? 'Tidak perlu masuk lagi tiap buka webnya.' : 'Kamu keluar sendiri begitu browsernya ditutup. Cocok buat komputer bersama.'; }; ketIngat(); $('#fi').onchange = ketIngat;
    $('#fp').oninput = () => { if (mode === 'daftar') $('#fc').textContent = petunjuk(); };
    $('#fp').onkeydown = $('#fp').onkeyup = (e) => { if (e.getModifierState) $('#fcaps').hidden = !e.getModifierState('CapsLock'); }; $('#fp').onblur = () => { $('#fcaps').hidden = true; };
    $('#km').onclick = () => { mode = 'masuk'; pasang(); keForm(); };
    $('#fl').onclick = () => { const p = $('#fp'), on = p.type === 'password'; p.type = on ? 'text' : 'password'; $('#fl').textContent = on ? 'Tutup' : 'Lihat'; $('#fl').setAttribute('aria-pressed', on); };
    $('#tk').onclick = () => { try { localStorage.setItem(TAMU_OK, '1'); } catch (e) { /* tetap lanjut */ } if (AKUN.putus) { AKUN.lepas(); location.hash = '#/'; location.reload(); return; } go('#/'); };
    $('#form').onsubmit = async (e) => {
      e.preventDefault(); const em = $('#fe').value.trim(), pw = $('#fp').value, g = $('#fg'), k = $('#fk'), galat = (t, f) => { g.textContent = t; g.hidden = false; if (f) f.focus(); };
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(em)) return galat('Cek lagi emailnya, contoh: nama@gmail.com.', $('#fe'));
      if (pw.length < 8) return galat('Kata sandi minimal 8 karakter.', $('#fp'));
      const t = k.textContent; k.disabled = true; k.textContent = mode === 'daftar' ? 'Menyiapkan kursi…' : 'Membuka pintu…'; g.hidden = true;
      try { if (mode === 'daftar') await AKUN.daftar(em, pw, !$('#fb') || $('#fb').checked, $('#fi').checked); else await AKUN.masuk(em, pw, $('#fb') && $('#fb').checked, $('#fi').checked); try { sessionStorage.setItem('gsc.salam', mode); } catch (x) { /* tidak penting */ } location.hash = '#/'; location.reload(); } catch (x) { galat(x.message); k.disabled = false; k.textContent = t; if (x.kode === 409) { mode = 'masuk'; pasang(); galat(x.message); } }
    };
    cicip(); bukaRuang(true);
  };

  // ---------- akun ----------
  routes.akun = function () {
    const a = AKUN.info; if (!a || AKUN.putus) return go('#/depan');
    kepala('', '#/', 'Beranda');
    tulis(`<div class="dua lepas"><div class="kolom"><section class="pita u1"><p style="color:var(--di-pita2);font-weight:600">Kursi ${a.kursi}</p><h1 id="nm" style="margin:4px 0 14px">${esc(a.nama)}</h1><form id="gn" novalidate class="tumpuk" style="gap:10px"><label for="nb" class="kecil" style="color:var(--di-pita2)">Ganti nama, 3 sampai 20 karakter. Terlihat orang lain, jadi jangan pakai email.</label><input class="isian" id="nb" maxlength="20" autocomplete="off" value="${esc(a.nama)}" style="background:#fff;color:#0C2230;border-color:#fff"><p id="ng" role="alert" class="galat" hidden></p><div class="deret-tombol"><button type="submit" class="btn putih">Simpan nama</button><button type="button" class="btn" id="ac" style="background:transparent;color:#fff;border-color:var(--rel-pita)">Acak saja</button></div></form></section>
      <section class="u3">${judul('Akun')}<div class="form"><div class="baris"><span class="teks"><b>Email</b><span class="redup kecil" style="overflow-wrap:anywhere">${esc(a.email)}</span></span></div><label class="baris centang"><span class="teks"><b>Tampilkan aku ke orang lain</b><span class="redup kecil">Di ruang ujian dan papan peringkat: nama, gaya, kursi, jumlah soal, poin, dan hari beruntun</span></span><input type="checkbox" id="tp"${a.tampil ? ' checked' : ''}></label><button type="button" class="baris" id="kl"><b style="flex:1">Keluar</b>${ik('kanan')}</button></div>
      <button type="button" id="hp" style="min-height:44px;margin-top:10px;color:var(--merah);font-weight:600">Hapus akun</button></section></div>
      <div class="kolom"><section class="u2">${judul('Gayamu di ruang ujian')}<div class="form gaya" id="gy" role="group" aria-label="Pilih gaya">${VIZ.GAYA.map((g, i) => `<button type="button" data-gaya="${i}" aria-pressed="${i === a.gaya}">${VIZ.gaya(i)}<span>${g}</span></button>`).join('')}</div><button type="button" class="btn lebar" style="margin-top:10px" data-go="#/ruang">Lihat ruang ujian</button></section></div></div>`);
    const coba = async (f, t) => { try { await f(); if (t) toast(t); return true; } catch (e) { toast(e.message); return false; } };
    const namai = async (o, t) => { const g = $('#ng'); g.hidden = true; try { await AKUN.atur(o); $('#nm').textContent = $('#nb').value = AKUN.info.nama; tombolAkun(); toast(t); } catch (e) { g.textContent = e.message; g.hidden = false; } };
    $('#ac').onclick = () => namai({ acak: true }, 'Namamu diacak.');
    $('#gn').onsubmit = (e) => { e.preventDefault(); if ($('#nb').value.trim() === AKUN.info.nama) return toast('Namanya masih sama.'); namai({ nama: $('#nb').value }, 'Nama disimpan.'); };
    $('#tp').onchange = async (e) => { const v = e.target.checked; if (!await coba(() => AKUN.atur({ tampil: v }), v ? 'Kamu terlihat di ruang ujian dan papan peringkat.' : 'Namamu disembunyikan.')) e.target.checked = !v; };
    $('#kl').onclick = async () => { if (await tanya('Keluar dari akun ini?', 'Progres sudah tersimpan di akun dan dihapus dari perangkat ini. Sesi yang belum selesai ikut hilang.', 'Keluar') && await coba(AKUN.keluar)) { location.hash = '#/depan'; location.reload(); } };
    $('#hp').onclick = async () => { if (await tanya('Hapus akun?', 'Akun, kursi, dan progres di server hilang sekarang juga. Progres di perangkat ini tetap ada.', 'Hapus akun') && await coba(AKUN.hapus)) { location.hash = '#/'; location.reload(); } };
    $$('#gy button').forEach((b) => b.onclick = async () => { if (await coba(() => AKUN.atur({ gaya: +b.dataset.gaya }), 'Gayamu diganti.')) $$('#gy button').forEach((x) => x.setAttribute('aria-pressed', x === b)); });
  };

  // ---------- umum ----------
  const gelapSistem = matchMedia('(prefers-color-scheme: dark)');
  function tema() { const g = ST.set.theme ? ST.set.theme === 'dark' : gelapSistem.matches; document.documentElement.dataset.tema = g ? 'gelap' : 'terang'; $('meta[name=theme-color]').content = g ? '#0A1822' : '#E9F1F4'; return g; }
  tema(); gelapSistem.addEventListener('change', tema);
  $('#theme').onclick = () => { ST.set.theme = tema() ? 'light' : 'dark'; save(); tema(); };
  document.addEventListener('keydown', (e) => {
    if (location.hash !== '#/sesi' || !SES || SES.done || $('#lapis').firstChild || e.ctrlKey || e.metaKey || e.altKey || /INPUT|SELECT|TEXTAREA/.test(e.target.tagName)) return;
    const k = 'abcde'.indexOf(e.key.toLowerCase());
    if (k >= 0) { const b = $$('.opt')[k]; if (b && !b.disabled) b.click(); }
    if (e.key === 'ArrowRight' && SES.i < SES.ids.length - 1) moveTo(SES.i + 1);
    if (e.key === 'ArrowLeft') moveTo(SES.i - 1);
  });
  document.addEventListener('visibilitychange', () => { if (document.hidden) flushTime(); else qStart = Date.now(); });
  new ResizeObserver(() => document.documentElement.style.setProperty('--navh', innerWidth >= 900 ? '0px' : $('#nav').offsetHeight + 'px')).observe($('#nav'));

  // ---------- akun: tombol kepala dan sinkron ----------
  function tombolAkun() { const b = $('#akun'); b.setAttribute('aria-label', AKUN.info ? 'Akun ' + AKUN.info.nama : 'Masuk atau daftar'); b.href = AKUN.info && !AKUN.putus ? '#/akun' : '#/depan'; b.classList.toggle('ada', !!AKUN.info && !AKUN.putus); $('#akunt').textContent = AKUN.info && !AKUN.putus ? AKUN.info.nama : 'Masuk atau daftar'; }
  const ringkas = () => ({ total: Object.values(ST.cat).reduce((a, s) => a + s.n, 0), hari: today(), hariN: ST.days[today()] || 0, runtun: streak(), ...poinMinggu(), to: Math.max(0, ...ST.tos.filter((t) => t.type === 'skd' && serius(t)).map((t) => t.sc.total)) });
  const pasangAkun = () => AKUN.pasang({
    ambil: () => ST, ringkas, profil: () => { tombolAkun(); if (/^#?\/?$/.test(location.hash)) render(); },
    ganti: (d) => { const set = ST.set; ST = Object.assign(blank(), d); ST.set = Object.assign({}, d.set, set); simpanLokal(); if (!(SES && !SES.done && location.hash.startsWith('#/sesi')) && !$('#lapis').firstChild) render(); },
    putus: () => { tombolAkun(); if (/^#?\/?$/.test(location.hash)) render(); else toast('Sesi akun habis. Progres tetap tersimpan di perangkat ini.'); },
  });

  // ---------- muat data ----------
  Promise.all(['bank-1.json', 'bank-2.json', 'bank-3.json', 'bank-4.json', 'bank-5.json', 'extras.json'].map((f) => fetch(f).then((r) => { if (!r.ok) throw new Error(f); return r.json(); }))).then(async (parts) => {
    if (await AKUN.siap()) { location.hash = '#/depan'; location.reload(); return; }
    BANK = [].concat(...parts); BANK.forEach((q) => (BY[q.id] = q));
    tombolAkun(); render(); pasangAkun();
    try { const m = sessionStorage.getItem('gsc.salam'); sessionStorage.removeItem('gsc.salam'); if (m && AKUN.info) toast(m === 'daftar' ? `Kursi ${AKUN.info.kursi} punyamu. Halo, ${AKUN.info.nama}! Nama bisa diganti di menu akun.` : `Halo lagi, ${AKUN.info.nama}.`); } catch (e) { /* tidak penting */ }
  }).catch(() => { document.body.classList.remove('penuh'); main().innerHTML = '<p>Gagal memuat bank soal. Periksa koneksi lalu muat ulang halaman.</p>'; });
  // versi baru sudah tersimpan di belakang layar: tawarkan muat ulang, tapi jangan di tengah mengerjakan soal
  let VERSI = false;
  function tawarkanVersi() { $('#versi').hidden = !VERSI || (location.hash.startsWith('#/sesi') && !!SES && !SES.done); }
  $('#versi button').onclick = () => location.reload();
  if ('serviceWorker' in navigator) {
    const S = navigator.serviceWorker, lama = !!S.controller;
    S.addEventListener('controllerchange', () => { if (lama) { VERSI = true; tawarkanVersi(); } });
    S.register('sw.js').then((r) => document.addEventListener('visibilitychange', () => { if (!document.hidden) r.update().catch(() => {}); })).catch(() => {});
  }
})();
