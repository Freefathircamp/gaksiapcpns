/* Belajar SKD & SKB: aplikasi utama (tanpa server, data di localStorage) */
(function () {
  'use strict';
  const GEN = window.GEN;
  const $ = (s, el) => (el || document).querySelector(s);
  const $$ = (s, el) => Array.from((el || document).querySelectorAll(s));
  const esc = (s) => String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const L = 'ABCDE';
  const KEY = 'skdprep.v1', SKEY = 'skdprep.sesi';
  const PASS = { TWK: 65, TIU: 80, TKP: 166 };
  const MAXS = { TWK: 150, TIU: 175, TKP: 225 };

  // ---------- penyimpanan ----------
  const blank = () => ({ ans: {}, cat: {}, wrong: {}, tos: [], days: {}, seed: 1, set: {} });
  let ST;
  try { ST = Object.assign(blank(), JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) { ST = blank(); }
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(ST)); } catch (e) { toast('Penyimpanan penuh. Hapus riwayat TO lama di menu Progres.'); } };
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

  // ---------- router ----------
  const routes = {};
  function go(h) { if (location.hash === h) render(); else location.hash = h; }
  window.addEventListener('hashchange', render);
  function setNav(n) { $$('.nav a').forEach((a) => a.classList.toggle('on', a.dataset.n === n)); }
  function render() {
    stopTimer();
    const h = location.hash.replace(/^#\/?/, '');
    const [r, ...args] = h.split('/');
    const fn = routes[r || 'home'] || routes.home;
    window.scrollTo(0, 0);
    fn(...args.map(decodeURIComponent));
  }
  const main = () => $('#main');

  // ---------- beranda ----------
  routes.home = function () {
    setNav('home');
    const tot = Object.values(ST.cat).reduce((a, s) => a + s.n, 0);
    const cor = Object.entries(ST.cat).filter(([k]) => !k.startsWith('TKP')).reduce((a, [, s]) => a + s.c, 0);
    const totNonTkp = Object.entries(ST.cat).filter(([k]) => !k.startsWith('TKP')).reduce((a, [, s]) => a + s.n, 0);
    const wq = Object.keys(ST.wrong).length;
    const lastTo = ST.tos.filter((t) => t.type === 'skd').slice(-1)[0];
    const weak = WEAK.map((c) => ({ c, s: ST.cat['TIU:' + c] || { n: 0, c: 0 } })).sort((a, b) => (a.s.n >= 5 ? a.s.c / a.s.n : 0.4) - (b.s.n >= 5 ? b.s.c / b.s.n : 0.4));
    let html = `<section class="hero"><h1>Halo, siap latihan hari ini?</h1><p>${SES && !SES.done ? 'Ada sesi yang belum selesai.' : 'Fokus utama: deret angka, logika, dan posisi orang.'}</p>
      ${SES && !SES.done ? `<button class="btn pri" data-go="#/sesi">Lanjutkan ${esc(SES.title)}</button>` : `<button class="btn pri" data-quick="${weak[0].c}">Latihan ${esc(CL[weak[0].c])}</button>`}</section>
      <div class="tiles">
        <div class="tile"><b>${tot}</b><span>soal dikerjakan</span></div>
        <div class="tile"><b>${totNonTkp ? pct(cor, totNonTkp) + '%' : '–'}</b><span>akurasi (tanpa TKP)</span></div>
        <div class="tile"><b>${streak()}</b><span>hari beruntun</span></div>
        <div class="tile"><b>${lastTo ? lastTo.sc.total : '–'}</b><span>skor TO SKD terakhir</span></div>
      </div>
      <h2>Area lemah kamu</h2><div class="grid2">` +
      weak.map(({ c, s }) => `<button class="card qk" data-quick="${c}"><b>${esc(CL[c])}</b><span>${s.n ? pct(s.c, s.n) + '% benar dari ' + s.n + ' soal' : 'Belum ada data'}</span><i class="bar"><i style="width:${s.n ? pct(s.c, s.n) : 0}%"></i></i></button>`).join('') +
      `</div><div class="row"><button class="btn" data-go="#/review"${wq ? '' : ' disabled'}>Ulangi soal yang salah (${wq})</button><button class="btn" data-go="#/to">Mulai try out</button></div>`;
    if (ST.tos.length) html += '<h2>Riwayat skor TO SKD</h2>' + toChart();
    html += `<h2>Cara pakai singkat</h2><ol class="small"><li>Baca materi cara cepat untuk topik lemah (menu Materi).</li><li>Latihan per topik dengan mode Belajar: pembahasan langsung muncul setelah menjawab.</li><li>Kerjakan try out berwaktu seminggu 2–3 kali, lalu ulangi soal yang salah.</li><li>Soal yang salah masuk antrean ulang dan keluar setelah dijawab benar dua kali.</li></ol>`;
    main().innerHTML = html;
    bindCommon();
  };
  function toChart() {
    const t = ST.tos.filter((x) => x.type === 'skd').slice(-12);
    if (!t.length) return '<p class="muted">Belum ada TO SKD lengkap.</p>';
    const W = 320, H = 140, pad = 26, max = 550, min = 200;
    const x = (i) => pad + (t.length === 1 ? (W - 2 * pad) / 2 : (i * (W - 2 * pad)) / (t.length - 1));
    const y = (v) => H - pad - ((Math.max(min, v) - min) / (max - min)) * (H - 2 * pad);
    const passY = y(311);
    let s = `<svg class="chart" viewBox="0 0 ${W} ${H}"><line x1="${pad}" x2="${W - pad}" y1="${passY}" y2="${passY}" class="pl"/><text x="${W - pad}" y="${passY - 4}" text-anchor="end" class="cl">jumlah ambang 311</text>`;
    s += `<polyline points="${t.map((v, i) => x(i) + ',' + y(v.sc.total)).join(' ')}" class="ln"/>`;
    t.forEach((v, i) => { s += `<circle cx="${x(i)}" cy="${y(v.sc.total)}" r="4" class="${v.pass ? 'ok' : 'no'}"/><text x="${x(i)}" y="${y(v.sc.total) - 8}" text-anchor="middle" class="cl">${v.sc.total}</text>`; });
    return s + '</svg><p class="small muted">Titik hijau: lolos ambang ketiga subtes. Titik merah: ada subtes di bawah ambang.</p>';
  }

  // ---------- latihan ----------
  routes.latihan = function () {
    setNav('latihan');
    const cnt = (f) => bankWhere(f).length;
    const tiuRows = Object.keys(CL).map((c) => {
      const nb = cnt((q) => q.s === 'TIU' && q.cl === c);
      const g = !!GEN_FOR[c];
      return `<button class="card" data-pr="tiu:${c}"><b>${esc(CL[c])}</b><span>${nb} soal bank${g ? ' + soal otomatis tanpa batas' : ''}</span>${statLine('TIU:' + c)}</button>`;
    }).join('');
    const skbSubs = [...new Set(bankWhere((q) => q.j === 'SKB').map((q) => q.s))];
    main().innerHTML = `<h1>Latihan per topik</h1>
      <div class="opts"><label>Jumlah soal <select id="pn"><option>10</option><option selected>15</option><option>20</option><option>30</option></select></label>
      <label>Mode <select id="pm"><option value="belajar">Belajar (pembahasan langsung)</option><option value="kuis">Kuis berwaktu (pembahasan di akhir)</option></select></label></div>
      <h2>TIU</h2><div class="grid2">${tiuRows}</div>
      <h3>Latihan khusus posisi & urutan</h3><div class="chips">${[['kursi', 'Duduk sebaris'], ['bundar', 'Meja bundar'], ['jadwal', 'Jadwal hari'], ['antre', 'Antrean'], ['peringkat', 'Peringkat nilai'], ['lantai', 'Lantai gedung']].map(([k, n]) => `<button class="chip" data-pr="an:${k}">${n}</button>`).join('')}</div>
      <h3>Latihan khusus deret</h3><div class="chips">${[['bertingkat', 'Selisih bertingkat'], ['kaliTambah', 'Kali lalu tambah'], ['bergantian', 'Operasi bergantian'], ['selangSeling', 'Selang-seling'], ['fibonacci', 'Fibonacci'], ['kuadrat', 'Kuadrat'], ['prima', 'Selisih prima'], ['bertingkat3', 'Bertingkat tiga']].map(([k, n]) => `<button class="chip" data-pr="dr:${k}">${n}</button>`).join('')}<button class="chip" data-pr="hr">Deret huruf</button></div>
      <h3>Latihan khusus logika</h3><div class="chips"><button class="chip" data-pr="lg:silogisme">Silogisme</button><button class="chip" data-pr="lg:proposisi">Implikasi & negasi</button><button class="chip" data-pr="lg:kuantor">Negasi semua/sebagian</button></div>
      <h2>TWK dan TKP</h2><div class="grid2">
        <button class="card" data-pr="sub:TWK"><b>TWK</b><span>${cnt((q) => q.s === 'TWK')} soal</span>${statLine('TWK')}</button>
        <button class="card" data-pr="sub:TKP"><b>TKP</b><span>${cnt((q) => q.s === 'TKP')} soal, skor 1–5</span>${statLine('TKP')}</button></div>
      <h2>SKB Pranata Komputer</h2><div class="grid2">${skbSubs.map((s) => `<button class="card" data-pr="skb:${esc(s)}"><b>${esc(s)}</b><span>${cnt((q) => q.s === s)} soal</span>${statLine('SKB:' + s)}</button>`).join('')}</div>
      <p><button class="btn" data-go="#/bank">Jelajah semua soal bank</button></p>`;
    bindCommon();
    $$('[data-pr]').forEach((b) => b.onclick = () => startPractice(b.dataset.pr, +$('#pn').value, $('#pm').value));
  };
  function statLine(k) { const s = ST.cat[k]; if (!s || !s.n) return '<em>belum dikerjakan</em>'; return `<em>${k === 'TKP' ? 'rata-rata skor ' + (s.p / s.n).toFixed(1) : pct(s.c, s.n) + '% benar'} · ${s.n} soal · ${Math.round(s.t / s.n)} dtk/soal</em>`; }
  function startPractice(pr, n, mode) {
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
    else if (kind === 'skb') { title = 'SKB · ' + arg; ids = take(bankWhere((q) => q.s === arg), n).map((q) => q.id); }
    ids = ids.filter(Boolean);
    if (!ids.length) return toast('Soal untuk topik ini belum ada.');
    newSession({ kind: 'latihan', title, ids, mode, min: mode === 'kuis' ? Math.ceil(ids.length * 1) : 0 });
  }

  // ---------- sesi (latihan, review, TO) ----------
  function newSession(o) {
    if (SES && !SES.done && SES.kind === 'to' && !confirm('Try out yang sedang berjalan akan dibatalkan. Lanjut?')) return;
    SES = { kind: o.kind, type: o.type || null, title: o.title, ids: o.ids, i: 0, a: {}, rg: {}, t: {}, mode: o.mode || 'belajar', start: Date.now(), dur: o.min ? o.min * 60000 : 0, rec: {}, done: false };
    saveSes(); save();
    go('#/sesi');
  }
  let TIMER = null, qStart = 0;
  function stopTimer() { if (TIMER) clearInterval(TIMER); TIMER = null; flushTime(); }
  function flushTime() { if (SES && !SES.done && qStart) { const k = SES.i; SES.t[k] = (SES.t[k] || 0) + (Date.now() - qStart) / 1000; qStart = Date.now(); saveSes(); } }
  routes.sesi = function () {
    setNav(SES && SES.kind === 'to' ? 'to' : 'latihan');
    if (!SES) return go('#/');
    if (SES.done) return showResult();
    qStart = Date.now();
    drawQ();
    TIMER = setInterval(tick, 1000); tick();
  };
  function remaining() { return SES.dur ? (SES.start + SES.dur - Date.now()) / 1000 : 0; }
  function tick() {
    if (!SES || SES.done) return;
    const el = $('#clock');
    if (SES.dur) {
      const r = remaining();
      if (el) { el.textContent = fmtTime(r); el.classList.toggle('warn', r < 300); }
      if (r <= 0) { toast('Waktu habis.'); finish(); }
    } else if (el) el.textContent = fmtTime((Date.now() - SES.start) / 1000);
    const qt = $('#qtime'); if (qt) qt.textContent = Math.round((SES.t[SES.i] || 0) + (Date.now() - qStart) / 1000) + ' dtk';
  }
  function sectionOf(q) { return q.j === 'SKB' ? 'SKB' : q.s; }
  function drawQ() {
    const i = SES.i, id = SES.ids[i], q = getQ(id);
    if (!q) { SES.ids.splice(i, 1); saveSes(); return drawQ(); }
    const cat = SES.kind === 'to' || SES.mode === 'kuis';
    const ans = SES.a[i];
    const revealed = !cat && ans != null;
    const opts = q.o.map((o, k) => {
      let cls = 'opt' + (q.ofig ? ' fig' : '');
      if (ans === k) cls += ' sel';
      if (revealed) { if (q.s === 'TKP') cls += ' tkp s' + (q.sc ? q.sc[k] : k === q.k ? 5 : 1); else if (k === q.k) cls += ' right'; else if (k === ans) cls += ' wrong'; }
      return `<button class="${cls}" data-k="${k}"${revealed ? ' disabled' : ''}><span class="lt">${L[k]}</span><span class="ot">${optHtml(q, k)}</span>${revealed && q.s === 'TKP' ? `<span class="sc">${q.sc ? q.sc[k] : ''}</span>` : ''}</button>`;
    }).join('');
    const nav = SES.ids.map((x, k) => `<button class="nb${k === i ? ' cur' : ''}${SES.a[k] != null ? ' done' : ''}${SES.rg[k] ? ' rg' : ''}" data-j="${k}">${k + 1}</button>`).join('');
    const sec = sectionOf(q);
    main().innerHTML = `<div class="qbar"><span class="ttl">${esc(SES.title)}</span><span id="clock" class="clock"></span><button class="btn sm" id="bnav">Nomor</button></div>
      <div class="prog"><i style="width:${pct(Object.keys(SES.a).length, SES.ids.length)}%"></i></div>
      <div id="navp" class="navp${$('#navp.on') ? ' on' : ''}">${nav}<p class="small muted">Hijau: sudah dijawab · Kuning: ragu-ragu</p></div>
      <article class="qcard"><div class="qmeta"><span class="tag">${esc(sec)}</span><span>Soal ${i + 1} dari ${SES.ids.length}</span>${cat ? '' : `<span class="muted">${esc(q.tp || '')}</span>`}<span id="qtime" class="muted"></span>${q.own || q.gen ? '<span class="tag own" title="Soal ini tidak berasal dari bank soal yang kamu kirim">Soal tambahan</span>' : ''}</div>
      <div class="qtext">${txt(q, 'q')}</div><div class="opts-list${q.ofig ? ' figs' : ''}">${opts}</div>
      ${revealed ? explain(q, ans) : ''}</article>
      <div class="qfoot"><button class="btn" id="prev"${i ? '' : ' disabled'}>‹ Sebelumnya</button>${cat ? `<button class="btn ${SES.rg[i] ? 'rgon' : ''}" id="rg">Ragu-ragu</button>` : ''}
      ${i < SES.ids.length - 1 ? '<button class="btn pri" id="next">Berikutnya ›</button>' : '<button class="btn pri" id="fin">Selesai</button>'}</div>
      ${cat ? '<p class="center"><button class="btn sm ghost" id="fin2">Selesai dan nilai</button></p>' : ''}`;
    $$('.opt').forEach((b) => b.onclick = () => choose(+b.dataset.k));
    $$('.nb').forEach((b) => b.onclick = () => moveTo(+b.dataset.j));
    $('#bnav').onclick = () => $('#navp').classList.toggle('on');
    $('#prev').onclick = () => moveTo(i - 1);
    if ($('#next')) $('#next').onclick = () => moveTo(i + 1);
    if ($('#fin')) $('#fin').onclick = () => askFinish();
    if ($('#fin2')) $('#fin2').onclick = () => askFinish();
    if ($('#rg')) $('#rg').onclick = () => { SES.rg[i] = !SES.rg[i]; saveSes(); drawQ(); };
    tick();
  }
  function moveTo(j) { if (j < 0 || j >= SES.ids.length) return; flushTime(); SES.i = j; saveSes(); drawQ(); window.scrollTo(0, 0); }
  function choose(k) {
    const i = SES.i, q = getQ(SES.ids[i]);
    const cat = SES.kind === 'to' || SES.mode === 'kuis';
    if (!cat && SES.a[i] != null) return;
    SES.a[i] = k;
    if (!cat) { flushTime(); record(q, k, SES.t[i]); SES.rec[i] = 1; save(); }
    saveSes(); drawQ();
    if (!cat) { const ex = $('.expl'); if (ex) ex.scrollIntoView({ behavior: 'smooth', block: 'nearest' }); }
  }
  function explain(q, ans) {
    const ok = isOk(q, ans);
    let head;
    if (ans == null || ans < 0) head = `<div class="verdict no">Tidak dijawab.${q.s === 'TKP' ? ' Opsi bernilai 5: ' + L[q.sc ? q.sc.indexOf(5) : q.k] : ' Jawaban: ' + L[q.k]}</div>`;
    else if (q.s === 'TKP') head = `<div class="verdict ${pts(q, ans) >= 4 ? 'ok' : 'no'}">Skor pilihanmu: ${pts(q, ans)} dari 5${q.est ? ' <small>(skor opsi selain jawaban terbaik adalah perkiraan)</small>' : ''}</div>`;
    else head = `<div class="verdict ${ok ? 'ok' : 'no'}">${ok ? 'Benar' : 'Belum tepat. Jawaban: ' + L[q.k]}</div>`;
    const src = q.gen ? '<p class="small muted">Soal dibuat otomatis oleh aplikasi ini (bukan dari bank soal kamu). Kunci dihitung oleh program.</p>' : q.own ? '<p class="small muted">Soal tambahan yang ditulis untuk latihan ini, bukan dari bank soal kamu.</p>' : `<p class="small muted">Sumber: ${esc(q.src)}${q.url ? ` · <a href="${esc(q.url)}" target="_blank" rel="noopener">tautan</a>` : ''}</p>`;
    return `<div class="expl">${head}<h4>Pembahasan</h4><div class="etext">${txt(q, 'e')}</div>${src}${q.s === 'TIU' && q.cl ? `<p><a href="#/materi/${q.cl}">Buka materi ${esc(CL[q.cl] || '')}</a></p>` : ''}</div>`;
  }
  function askFinish() {
    const empty = SES.ids.length - Object.keys(SES.a).length;
    const rg = Object.values(SES.rg).filter(Boolean).length;
    if ((SES.kind === 'to' || SES.mode === 'kuis') && !confirm(`Selesaikan sekarang?${empty ? '\n' + empty + ' soal belum dijawab.' : ''}${rg ? '\n' + rg + ' soal ditandai ragu-ragu.' : ''}`)) return;
    finish();
  }
  function finish() {
    flushTime(); stopTimer();
    const per = { TWK: 0, TIU: 0, TKP: 0, SKB: 0 }, cnt = { TWK: 0, TIU: 0, TKP: 0, SKB: 0 }, tsec = { TWK: 0, TIU: 0, TKP: 0, SKB: 0 }, right = { TWK: 0, TIU: 0, TKP: 0, SKB: 0 };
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
      ST.tos.push({ ts: SES.start, type: SES.type, title: SES.title, sc, pass, dur: Math.round((SES.end - SES.start) / 1000), n: SES.ids.length, right, items: SES.ids.map((id, i) => [id, SES.a[i] == null ? -1 : SES.a[i], Math.round(SES.t[i] || 0)]) });
      if (ST.tos.length > 40) ST.tos.shift();
    }
    save(); saveSes();
    go('#/sesi');
  }
  function showResult() {
    const R = SES.res;
    const secs = Object.keys(R.cnt).filter((s) => R.cnt[s]);
    let head = '';
    if (SES.kind === 'to' && SES.type === 'skd') {
      const tot = R.per.TWK + R.per.TIU + R.per.TKP;
      const pass = R.per.TWK >= PASS.TWK && R.per.TIU >= PASS.TIU && R.per.TKP >= PASS.TKP;
      head = `<div class="score ${pass ? 'ok' : 'no'}"><b>${tot}</b><span>dari 550 · ${pass ? 'lolos ambang batas' : 'belum lolos ambang batas'}</span></div>` +
        ['TWK', 'TIU', 'TKP'].map((s) => `<div class="sbar"><div class="sl"><b>${s}</b> ${R.per[s]} / ${MAXS[s]} <span class="${R.per[s] >= PASS[s] ? 'okt' : 'not'}">ambang ${PASS[s]}</span></div><i class="bar big"><i style="width:${pct(R.per[s], MAXS[s])}%"></i><u style="left:${pct(PASS[s], MAXS[s])}%"></u></i><div class="small muted">${s === 'TKP' ? 'Rata-rata skor ' + (R.per[s] / Math.max(1, R.cnt[s])).toFixed(2) + ' per soal' : R.right[s] + ' benar dari ' + R.cnt[s]} · rata-rata ${Math.round(R.tsec[s] / Math.max(1, R.cnt[s]))} dtk/soal</div></div>`).join('');
    } else {
      head = secs.map((s) => `<div class="sbar"><div class="sl"><b>${s}</b> ${s === 'TKP' ? 'skor ' + R.per[s] + ' dari ' + R.cnt[s] * 5 : R.right[s] + ' benar dari ' + R.cnt[s] + ' (' + pct(R.right[s], R.cnt[s]) + '%)'}</div><i class="bar big"><i style="width:${s === 'TKP' ? pct(R.per[s], R.cnt[s] * 5) : pct(R.right[s], R.cnt[s])}%"></i></i><div class="small muted">rata-rata ${Math.round(R.tsec[s] / Math.max(1, R.cnt[s]))} dtk/soal${s === 'SKB' ? ' · nilai ' + R.per[s] + ' dari ' + R.cnt[s] * 5 : ''}</div></div>`).join('');
    }
    // rincian per topik
    const by = {};
    SES.ids.forEach((id, i) => { const q = getQ(id); if (!q) return; const k = catKey(q); const b = by[k] || (by[k] = { n: 0, c: 0 }); b.n++; if (SES.a[i] != null && isOk(q, SES.a[i])) b.c++; });
    const topics = Object.entries(by).sort((a, b) => a[1].c / a[1].n - b[1].c / b[1].n).map(([k, b]) => `<li>${esc(catLabel(k))}: ${b.c}/${b.n}${k === 'TKP' ? ' bernilai 5' : ''}</li>`).join('');
    const list = SES.ids.map((id, i) => {
      const q = getQ(id); if (!q) return '';
      const c = SES.a[i]; const st = c == null ? 'kosong' : q.s === 'TKP' ? 'skor ' + pts(q, c) : isOk(q, c) ? 'benar' : 'salah';
      const cls = c == null ? 'em' : q.s === 'TKP' ? (pts(q, c) >= 4 ? 'ok' : 'no') : isOk(q, c) ? 'ok' : 'no';
      return `<button class="rv ${cls}${SES.rg[i] ? ' rg' : ''}" data-r="${i}"><b>${i + 1}</b><span>${esc(sectionOf(q))} · ${esc(q.tp || '')}</span><em>${st}</em></button>`;
    }).join('');
    main().innerHTML = `<h1>Hasil: ${esc(SES.title)}</h1><p class="muted small">Durasi ${fmtTime((SES.end - SES.start) / 1000)}</p>${head}
      <h2>Per topik (terlemah di atas)</h2><ul class="small">${topics}</ul>
      <h2>Pembahasan</h2><div class="chips"><button class="chip on" data-f="all">Semua</button><button class="chip" data-f="no">Salah</button><button class="chip" data-f="em">Kosong</button><button class="chip" data-f="rg">Ragu-ragu</button></div>
      <div class="rvlist">${list}</div><div id="rvbox"></div>
      <div class="row"><button class="btn pri" data-go="#/">Ke beranda</button><button class="btn" id="again">Ulangi dengan soal baru</button></div>`;
    bindCommon();
    $$('[data-f]').forEach((b) => b.onclick = () => { $$('[data-f]').forEach((x) => x.classList.toggle('on', x === b)); const f = b.dataset.f; $$('.rv').forEach((r) => r.style.display = f === 'all' || r.classList.contains(f) ? '' : 'none'); });
    $$('.rv').forEach((b) => b.onclick = () => showReview(+b.dataset.r));
    $('#again').onclick = () => {
      if (SES.kind === 'to') return startTO(SES.type);
      if (SES.kind === 'review') return go('#/review');
      go('#/latihan');
    };
  }
  function showReview(i) {
    const q = getQ(SES.ids[i]); const c = SES.a[i];
    const opts = q.o.map((o, k) => `<div class="opt ro${q.ofig ? ' fig' : ''}${q.s === 'TKP' ? ' tkp s' + (q.sc ? q.sc[k] : '') : k === q.k ? ' right' : k === c ? ' wrong' : ''}${k === c ? ' sel' : ''}"><span class="lt">${L[k]}</span><span class="ot">${optHtml(q, k)}</span>${q.s === 'TKP' ? `<span class="sc">${q.sc ? q.sc[k] : ''}</span>` : ''}</div>`).join('');
    const box = $('#rvbox');
    box.innerHTML = `<article class="qcard"><div class="qmeta"><span class="tag">${esc(sectionOf(q))}</span><span>Soal ${i + 1}</span><span class="muted">${esc(q.tp || '')}</span><span class="muted">${Math.round(SES.t[i] || 0)} dtk</span></div><div class="qtext">${txt(q, 'q')}</div><div class="opts-list${q.ofig ? ' figs' : ''}">${opts}</div>${explain(q, c == null ? null : c)}<button class="btn sm" id="rvclose">Tutup</button></article>`;
    box.scrollIntoView({ behavior: 'smooth' });
    $('#rvclose').onclick = () => { box.innerHTML = ''; };
  }

  // ---------- try out ----------
  routes.to = function () {
    setNav('to');
    const hist = ST.tos.slice().reverse().slice(0, 15).map((t, i) => `<tr><td>${new Date(t.ts).toLocaleDateString('id-ID', { day: 'numeric', month: 'short' })}</td><td>${esc(t.title)}</td><td>${t.type === 'skd' ? `${t.sc.TWK}/${t.sc.TIU}/${t.sc.TKP} = <b>${t.sc.total}</b>` : t.type === 'skb' ? `<b>${t.sc.SKB}</b> / ${t.n * 5}` : t.type === 'tkp' ? `<b>${t.sc.TKP}</b>` : `<b>${(t.right.TIU || 0) + (t.right.TWK || 0)}</b> benar dari ${t.n}`}</td><td>${t.pass === true ? '<span class="okt">lolos</span>' : t.pass === false ? '<span class="not">belum</span>' : ''}</td><td><button class="btn sm" data-ht="${ST.tos.length - 1 - i}">Bahas</button></td></tr>`).join('');
    main().innerHTML = `<h1>Try out</h1><p class="small muted">Tampilan dan aturan meniru CAT: waktu berjalan terus, soal bisa dilompati, ada tanda ragu-ragu, pembahasan muncul setelah selesai. TWK dan TIU bernilai 5 untuk jawaban benar. TKP bernilai 1 sampai 5. Ambang SKD 2026: TWK 65, TIU 80, TKP 166 (KepmenPANRB 674/2026, cek ulang di pengumuman resmi).</p>
      ${SES && !SES.done && SES.kind === 'to' ? `<div class="note">TO "${esc(SES.title)}" masih berjalan. <button class="btn sm pri" data-go="#/sesi">Lanjutkan</button></div>` : ''}
      <div class="grid2">${Object.entries(PACK).map(([k, p]) => `<button class="card" data-to="${k}"><b>${esc(p.title)}</b><span>${esc(p.sub)}</span></button>`).join('')}</div>
      <p class="small muted">Catatan: bank TWK berisi 48 soal dan TKP 55 soal, jadi TO berikutnya akan memakai sebagian soal yang sama. TIU selalu segar karena sebagian dibuat otomatis.</p>
      ${hist ? `<h2>Riwayat</h2><div class="tblw"><table><thead><tr><th>Tanggal</th><th>Paket</th><th>Skor</th><th></th><th></th></tr></thead><tbody>${hist}</tbody></table></div>` : ''}`;
    bindCommon();
    $$('[data-to]').forEach((b) => b.onclick = () => startTO(b.dataset.to));
    $$('[data-ht]').forEach((b) => b.onclick = () => openHistory(+b.dataset.ht));
  };
  function startTO(type) {
    const p = PACK[type];
    if (!confirm(`${p.title}\n${p.sub}\n\nWaktu mulai berjalan setelah kamu menekan OK.`)) return;
    const ids = p.build().filter(Boolean);
    newSession({ kind: 'to', type, title: p.title, ids, min: p.min });
  }
  function openHistory(idx) {
    const t = ST.tos[idx]; if (!t) return;
    if (SES && !SES.done && SES.kind === 'to') return toast('Selesaikan dulu try out yang sedang berjalan.');
    const a = {}, tm = {}; t.items.forEach(([, c, s], i) => { if (c >= 0) a[i] = c; tm[i] = s; });
    const ids = t.items.map((x) => x[0]);
    const per = { TWK: 0, TIU: 0, TKP: 0, SKB: 0 }, cnt = { TWK: 0, TIU: 0, TKP: 0, SKB: 0 }, tsec = { TWK: 0, TIU: 0, TKP: 0, SKB: 0 }, right = { TWK: 0, TIU: 0, TKP: 0, SKB: 0 };
    ids.forEach((id, i) => { const q = getQ(id); if (!q) return; const s = sectionOf(q); per[s] += pts(q, a[i]); cnt[s]++; tsec[s] += tm[i] || 0; if (a[i] != null && isOk(q, a[i])) right[s]++; });
    SES = { kind: 'to', type: t.type, title: t.title, ids, i: 0, a, rg: {}, t: tm, mode: 'ujian', start: t.ts, end: t.ts + t.dur * 1000, dur: 0, rec: Object.fromEntries(ids.map((x, i) => [i, 1])), done: true, res: { per, cnt, tsec, right } };
    saveSes(); go('#/sesi');
  }

  // ---------- review soal salah ----------
  routes.review = function () {
    setNav('home');
    const ids = Object.entries(ST.wrong).sort((a, b) => a[1].ts - b[1].ts).map(([id]) => id).filter((id) => getQ(id));
    if (!ids.length) { main().innerHTML = '<h1>Ulangi soal yang salah</h1><p>Antrean kosong. Soal yang kamu jawab salah akan masuk ke sini otomatis.</p><button class="btn" data-go="#/latihan">Ke latihan</button>'; return bindCommon(); }
    const groups = {}; ids.forEach((id) => { const k = catKey(getQ(id)); groups[k] = (groups[k] || 0) + 1; });
    main().innerHTML = `<h1>Ulangi soal yang salah</h1><p>${ids.length} soal di antrean. Soal keluar dari antrean setelah dijawab benar dua kali.</p>
      <div class="chips">${Object.entries(groups).map(([k, n]) => `<button class="chip" data-rk="${esc(k)}">${esc(catLabel(k))} (${n})</button>`).join('')}</div>
      <div class="row"><button class="btn pri" id="rall">Kerjakan 15 soal terlama</button></div>`;
    bindCommon();
    $('#rall').onclick = () => newSession({ kind: 'review', title: 'Ulangi soal salah', ids: ids.slice(0, 15), mode: 'belajar' });
    $$('[data-rk]').forEach((b) => b.onclick = () => newSession({ kind: 'review', title: 'Ulangi ' + catLabel(b.dataset.rk), ids: ids.filter((id) => catKey(getQ(id)) === b.dataset.rk).slice(0, 20), mode: 'belajar' }));
  };

  // ---------- materi ----------
  routes.materi = function (id) {
    setNav('materi');
    const M = window.MATERI || [];
    if (id) {
      const m = M.find((x) => x.id === id);
      if (!m) return go('#/materi');
      main().innerHTML = `<p><a href="#/materi">‹ Semua materi</a></p><article class="materi"><h1>${esc(m.title)}</h1>${m.html}</article>${m.pr ? `<div class="row sticky"><button class="btn pri" id="mpr">Latihan topik ini</button></div>` : ''}`;
      if (m.pr) $('#mpr').onclick = () => startPractice(m.pr, 10, 'belajar');
      $$('[data-demo]', main()).forEach((b) => b.onclick = () => demo(b));
      return;
    }
    main().innerHTML = '<h1>Materi cara cepat</h1><div class="grid2">' + M.map((m) => `<a class="card" href="#/materi/${m.id}"><b>${esc(m.title)}</b><span>${esc(m.sub)}</span></a>`).join('') + '</div>';
  };
  function demo(b) {
    const [type, opt] = b.dataset.demo.split('|');
    const id = freshGen(type, opt);
    const q = getQ(id);
    const box = b.nextElementSibling;
    box.innerHTML = `<div class="qcard demo"><div class="qtext">${q.q}</div><div class="opts-list${q.ofig ? ' figs' : ''}">${q.o.map((o, k) => `<div class="opt ro${q.ofig ? ' fig' : ''}${k === q.k ? ' right' : ''}"><span class="lt">${L[k]}</span><span class="ot">${o}</span></div>`).join('')}</div><details><summary>Lihat pembahasan langkah demi langkah</summary>${q.e}</details></div>`;
    b.textContent = 'Contoh lain';
  }

  // ---------- jelajah bank ----------
  routes.bank = function () {
    setNav('latihan');
    const subs = [...new Set(BANK.map((q) => q.s))];
    main().innerHTML = `<h1>Jelajah bank soal</h1><div class="opts"><label>Bagian <select id="bs"><option value="">Semua</option>${subs.map((s) => `<option>${esc(s)}</option>`).join('')}</select></label><label>Cari <input id="bq" type="search" placeholder="kata kunci"></label></div><div id="bl" class="blist"></div>`;
    const draw = () => {
      const s = $('#bs').value, k = $('#bq').value.toLowerCase();
      const r = BANK.filter((q) => (!s || q.s === s) && (!k || (q.q + ' ' + q.tp).toLowerCase().includes(k)));
      $('#bl').innerHTML = `<p class="small muted">${r.length} soal</p>` + r.slice(0, 80).map((q) => `<details class="bi"><summary><b>${esc(q.id)}</b> · ${esc(q.tp)} ${q.own ? '<span class="tag own">tambahan</span>' : ''}${ST.ans[q.id] ? ` <span class="tag ${ST.ans[q.id].c ? 'okb' : 'nob'}">${ST.ans[q.id].c}/${ST.ans[q.id].n}</span>` : ''}</summary><div class="qtext">${esc(q.q)}</div><ol type="A" class="small">${q.o.map((o, i) => `<li${i === q.k ? ' class="kk"' : ''}>${esc(o)}${q.sc ? ' <b>(' + q.sc[i] + ')</b>' : ''}</li>`).join('')}</ol><div class="etext small">${esc(q.e)}</div></details>`).join('') + (r.length > 80 ? '<p class="small muted">Menampilkan 80 pertama. Persempit pencarian.</p>' : '');
    };
    $('#bs').onchange = draw; $('#bq').oninput = draw; draw();
  };

  // ---------- progres ----------
  routes.progres = function () {
    setNav('progres');
    const rows = Object.entries(ST.cat).sort((a, b) => a[0].localeCompare(b[0])).map(([k, s]) => {
      const p = k === 'TKP' ? pct(s.p, s.n * 5) : pct(s.c, s.n);
      return `<tr><td>${esc(catLabel(k))}</td><td>${s.n}</td><td><i class="bar"><i style="width:${p}%"></i></i>${k === 'TKP' ? (s.p / s.n).toFixed(1) + '/5' : p + '%'}</td><td>${Math.round(s.t / s.n)} dtk</td></tr>`;
    }).join('');
    const days = Object.entries(ST.days).sort().slice(-14);
    const dmax = Math.max(1, ...days.map((d) => d[1]));
    main().innerHTML = `<h1>Progres</h1>${rows ? `<div class="tblw"><table><thead><tr><th>Topik</th><th>Soal</th><th>Hasil</th><th>Waktu</th></tr></thead><tbody>${rows}</tbody></table></div>` : '<p>Belum ada data. Mulai dari menu Latihan.</p>'}
      <p class="small muted">Target kecepatan SKD: sekitar 55 detik per soal (100 menit untuk 110 soal). TKP bisa lebih cepat agar ada sisa waktu untuk TIU.</p>
      ${days.length ? '<h2>Soal per hari (14 hari terakhir)</h2><div class="days">' + days.map(([d, n]) => `<div><i style="height:${Math.round((n / dmax) * 80) + 4}px"></i><small>${d.slice(8)}</small><em>${n}</em></div>`).join('') + '</div>' : ''}
      ${ST.tos.length ? '<h2>Skor TO SKD</h2>' + toChart() : ''}
      <h2>Cadangan data</h2><p class="small">Progres tersimpan di browser ini saja. Simpan cadangan sebelum ganti HP atau menghapus data browser.</p>
      <div class="row"><button class="btn" id="exp">Unduh cadangan</button><label class="btn">Pulihkan dari file<input type="file" id="imp" accept=".json" hidden></label><button class="btn danger" id="rst">Hapus semua progres</button></div>`;
    $('#exp').onclick = () => { const b = new Blob([JSON.stringify(ST)], { type: 'application/json' }); const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = 'cadangan-belajar-skd-' + today() + '.json'; a.click(); };
    $('#imp').onchange = (e) => { const f = e.target.files[0]; if (!f) return; f.text().then((t) => { try { const d = JSON.parse(t); if (!d.cat) throw 0; ST = Object.assign(blank(), d); save(); toast('Progres dipulihkan.'); render(); } catch (x) { toast('File cadangan tidak dikenali.'); } }); };
    $('#rst').onclick = () => { if (confirm('Hapus semua progres, riwayat TO, dan antrean soal salah? Tindakan ini tidak bisa dibatalkan.')) { ST = blank(); SES = null; save(); saveSes(); render(); } };
  };

  // ---------- umum ----------
  function bindCommon() {
    $$('[data-go]').forEach((b) => b.onclick = () => go(b.dataset.go));
    $$('[data-quick]').forEach((b) => b.onclick = () => startPractice('tiu:' + b.dataset.quick, 15, 'belajar'));
  }
  $('#theme').onclick = () => { const d = document.documentElement; const n = d.dataset.theme === 'dark' ? 'light' : 'dark'; d.dataset.theme = n; ST.set.theme = n; save(); };
  if (ST.set.theme) document.documentElement.dataset.theme = ST.set.theme;
  document.addEventListener('keydown', (e) => {
    if (location.hash !== '#/sesi' || !SES || SES.done || /INPUT|SELECT|TEXTAREA/.test(e.target.tagName)) return;
    const k = 'abcde'.indexOf(e.key.toLowerCase());
    if (k >= 0) { const b = $$('.opt')[k]; if (b && !b.disabled) b.click(); }
    if (e.key === 'ArrowRight') { const n = $('#next'); if (n) n.click(); }
    if (e.key === 'ArrowLeft') { const p = $('#prev'); if (p && !p.disabled) p.click(); }
  });
  document.addEventListener('visibilitychange', () => { if (document.hidden) flushTime(); else qStart = Date.now(); });

  // ---------- muat data ----------
  Promise.all(['bank-1.json', 'bank-2.json', 'bank-3.json', 'bank-4.json', 'extras.json'].map((f) => fetch(f).then((r) => { if (!r.ok) throw new Error(f); return r.json(); }))).then((parts) => {
    BANK = [].concat(...parts); BANK.forEach((q) => (BY[q.id] = q));
    render();
  }).catch(() => { main().innerHTML = '<p>Gagal memuat bank soal. Periksa koneksi lalu muat ulang halaman.</p>'; });
  if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
})();
