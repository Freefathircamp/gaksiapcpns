// Generator logika deduktif: silogisme kategoris dan logika proposisi
(function (G) {
  const { pack, esc } = G.util;

  // ---------- silogisme kategoris ----------
  const TERMS = [
    'petugas sensus', 'pegawai teladan', 'peserta pelatihan', 'analis data', 'pengguna aplikasi', 'pembaca laporan',
    'anggota tim TI', 'pemilik sertifikat', 'pegawai baru', 'peserta rapat', 'penerima beasiswa', 'pelari pagi',
    'pengemudi ojek daring', 'guru honorer', 'pemain catur', 'mahasiswa statistika', 'relawan bencana', 'pedagang pasar',
    'penulis artikel', 'pemrogram', 'pejabat struktural', 'penghuni asrama', 'pelanggan premium', 'anggota koperasi',
  ];
  const SENT = {
    A: (x, y) => `Semua ${x} adalah ${y}`,
    E: (x, y) => `Tidak ada ${x} yang merupakan ${y}`,
    I: (x, y) => `Sebagian ${x} adalah ${y}`,
    O: (x, y) => `Sebagian ${x} bukan ${y}`,
  };
  // model: bitmask 7 region (region r=1..7, bit i r = anggota term i)
  const MODELS = [];
  for (let m = 0; m < 128; m++) {
    const has = (r) => (m >> (r - 1)) & 1;
    let ok = true;
    for (let t = 0; t < 3; t++) { let any = false; for (let r = 1; r < 8; r++) if (has(r) && (r >> t) & 1) any = true; if (!any) ok = false; }
    if (ok) MODELS.push(m);
  }
  function truthIn(st, m) {
    const has = (r) => (m >> (r - 1)) & 1;
    const inA = (r) => (r >> st.a) & 1, inB = (r) => (r >> st.b) & 1;
    let ex = false;
    for (let r = 1; r < 8; r++) {
      if (!has(r)) continue;
      if (st.f === 'A' && inA(r) && !inB(r)) return false;
      if (st.f === 'E' && inA(r) && inB(r)) return false;
      if (st.f === 'I' && inA(r) && inB(r)) ex = true;
      if (st.f === 'O' && inA(r) && !inB(r)) ex = true;
    }
    return st.f === 'A' || st.f === 'E' ? true : ex;
  }
  function status(prem, st) {
    const ms = MODELS.filter((m) => prem.every((p) => truthIn(p, m)));
    const t = ms.filter((m) => truthIn(st, m)).length;
    return t === ms.length ? 'benar' : t === 0 ? 'salah' : 'mungkin';
  }
  const REL = {
    A: (x, y) => `seluruh ${x} berada di dalam ${y}`,
    E: (x, y) => `${x} dan ${y} sama sekali tidak beririsan`,
    I: (x, y) => `ada ${x} yang juga ${y} (beririsan)`,
    O: (x, y) => `ada ${x} yang berada di luar ${y}`,
  };
  function silogisme(r) {
    for (let tries = 0; tries < 50; tries++) {
      const T = r.shuffle(TERMS).slice(0, 3); // 0=S,1=M,2=P
      const F = ['A', 'A', 'A', 'E', 'I', 'I', 'O'];
      const p1 = r.chance(0.7) ? { f: r.pick(F), a: 1, b: 2 } : { f: r.pick(F), a: 2, b: 1 };
      const p2 = r.chance(0.7) ? { f: r.pick(F), a: 0, b: 1 } : { f: r.pick(F), a: 1, b: 0 };
      const prem = r.chance(0.5) ? [p1, p2] : [p2, p1];
      if (!MODELS.some((m) => prem.every((p) => truthIn(p, m)))) continue;
      const cands = [];
      for (const f of 'AEIO') for (const [a, b] of [[0, 2], [2, 0], [0, 1], [1, 0], [1, 2], [2, 1]]) cands.push({ f, a, b });
      const isPrem = (c) => prem.some((p) => p.f === c.f && p.a === c.a && p.b === c.b);
      const SP = cands.filter((c) => (c.a === 0 && c.b === 2) || (c.a === 2 && c.b === 0));
      const valid = SP.filter((c) => status(prem, c) === 'benar');
      // kesimpulan paling kuat: utamakan A/E
      valid.sort((x, y) => 'AEIO'.indexOf(x.f) - 'AEIO'.indexOf(y.f) + (x.a === 0 ? -0.5 : 0.5) - (y.a === 0 ? -0.5 : 0.5));
      const NONE = 'Tidak dapat ditarik kesimpulan yang pasti';
      const fmt = (c) => (c === NONE ? NONE : SENT[c.f](T[c.a], T[c.b]));
      let correct;
      if (valid.length) {
        // hindari kesimpulan yang lemah bila yang kuat ada
        correct = valid[0];
      } else {
        if (!r.chance(0.35)) continue; // sebagian soal saja yang tanpa kesimpulan
        correct = NONE;
      }
      const wrongPool = r.shuffle(cands.filter((c) => !isPrem(c) && status(prem, c) !== 'benar'));
      // utamakan pengecoh yang menyangkut S dan P
      wrongPool.sort((x, y) => (((x.a === 0 && x.b === 2) || (x.a === 2 && x.b === 0)) ? 0 : 1) - (((y.a === 0 && y.b === 2) || (y.a === 2 && y.b === 0)) ? 0 : 1));
      let wrong = wrongPool.slice(0, 3);
      if (correct !== NONE && r.chance(0.5)) wrong.push(NONE); else wrong.push(wrongPool[3]);
      const o = pack(r, correct, wrong, fmt);
      if (!o) continue;
      const stem = `<ol class="cons">${prem.map((p) => `<li>${esc(SENT[p.f](T[p.a], T[p.b]))}.</li>`).join('')}</ol><p>Kesimpulan yang <b>pasti benar</b> adalah...</p>`;
      const sh = [], xs = [];
      for (let rg = 1; rg < 8; rg++) if (prem.some((p) => (p.f === 'A' && (rg >> p.a) & 1 && !((rg >> p.b) & 1)) || (p.f === 'E' && (rg >> p.a) & 1 && (rg >> p.b) & 1))) sh.push(rg);
      prem.forEach((p) => { if (p.f === 'I' || p.f === 'O') { const c = []; for (let rg = 1; rg < 8; rg++) if ((rg >> p.a) & 1 && (p.f === 'I' ? (rg >> p.b) & 1 : !((rg >> p.b) & 1)) && !sh.includes(rg)) c.push(rg); xs.push(c); } });
      const venn = `<div class="vennbox"><canvas class="venn" width="320" height="250" data-v="${encodeURIComponent(JSON.stringify({ t: T, sh, x: xs }))}"></canvas><p class="small muted">Diagram Venn: area abu-abu pasti kosong. Tanda × berarti pasti ada anggotanya; ×? berarti ada di salah satu area bertanda, belum pasti yang mana.</p></div>`;
      let e = venn + '<p><b>Ubah tiap premis menjadi gambar himpunan:</b></p><ul>' + prem.map((p) => `<li>${esc(SENT[p.f](T[p.a], T[p.b]))} → ${esc(REL[p.f](T[p.a], T[p.b]))}.</li>`).join('') + '</ul>';
      if (correct === NONE) {
        e += `<p>Hubungan ${esc(T[0])} dan ${esc(T[2])} tidak terkunci: ada gambar yang membuat setiap pilihan benar, dan ada gambar yang membuatnya salah. ${reasonNone(prem)}</p>`;
      } else {
        e += `<p>${esc(reasonValid(prem, correct, T))}</p>`;
      }
      e += '<p><b>Status tiap opsi:</b></p><ul>' + o.raw.map((c, i) => {
        if (c === NONE) return `<li>${'ABCDE'[i]}. "${NONE}": ${correct === NONE ? '<b>benar</b>, karena tidak ada kesimpulan yang pasti.' : 'salah, karena ada kesimpulan yang pasti.'}</li>`;
        const s = status(prem, c);
        return `<li>${'ABCDE'[i]}. ${s === 'benar' ? '<b>pasti benar</b>' : s === 'salah' ? 'pasti salah' : 'belum tentu (bisa benar, bisa salah)'}</li>`;
      }).join('') + '</ul>';
      e += '<p class="tip">Aturan cepat: dua premis "sebagian" → tidak ada kesimpulan. Dua premis negatif → tidak ada kesimpulan. Ada satu premis negatif → kesimpulan negatif. Ada satu premis "sebagian" → kesimpulan "sebagian". "Semua A adalah B" tidak bisa dibalik menjadi "Semua B adalah A".</p>';
      return { c: 'logika', tp: 'Silogisme', d: correct === NONE ? 3 : 2, q: stem, o: o.o, k: o.k, e };
    }
    return null;
  }
  function reasonNone(prem) {
    const neg = prem.filter((p) => p.f === 'E' || p.f === 'O').length;
    const part = prem.filter((p) => p.f === 'I' || p.f === 'O').length;
    if (neg === 2) return 'Kedua premis negatif, jadi tidak ada penghubung yang pasti.';
    if (part === 2) return 'Kedua premis memakai "sebagian", jadi bagian yang dibicarakan bisa saja berbeda.';
    return 'Istilah tengah tidak pernah dibicarakan secara utuh ("semua"/"tidak ada") pada bagian yang menghubungkan, jadi kedua himpunan ujung bisa bersentuhan bisa juga tidak.';
  }
  function reasonValid(prem, c, T) {
    const S = T[0], M = T[1], P = T[2];
    const f = (x) => prem.find((p) => p.f === x.f && p.a === x.a && p.b === x.b);
    if (c.f === 'A') return `Rantai: semua ${S} berada di dalam ${M}, dan seluruh ${M} berada di dalam ${P}. Maka semua ${S} pasti berada di dalam ${P}.`;
    if (c.f === 'E') return f({ f: 'E', a: 1, b: 2 }) || f({ f: 'E', a: 2, b: 1 })
      ? `Semua ${S} berada di dalam ${M}, sedangkan ${M} terpisah total dari ${P}. Maka tidak ada ${S} yang menyentuh ${P}.`
      : `Semua ${P} berada di dalam ${M}, sedangkan ${S} terpisah total dari ${M}. Maka ${S} juga terpisah dari ${P}.`;
    if (c.f === 'I') return `Ada ${c.a === 0 ? S : P} yang pasti ikut masuk ke ${c.a === 0 ? P : S} melalui ${M}: bagian yang beririsan dengan ${M} terbawa ke himpunan yang memuat seluruh ${M}. Maka "${SENT.I(T[c.a], T[c.b])}" pasti benar.`;
    const X = T[c.a], Y = T[c.b];
    const pm = (u) => prem.find((p) => (p.a === u && p.b === 1) || (p.a === 1 && p.b === u));
    const px = pm(c.a), py = pm(c.b);
    if (px && py && py.f === 'E' && px.f !== 'E' && !(px.f === 'O')) return `Ada ${X} yang juga ${M}. Karena ${M} dan ${Y} terpisah total, ${X} yang itu pasti bukan ${Y}. Maka "${SENT.O(X, Y)}" pasti benar.`;
    if (px && py && px.f === 'O' && px.a === c.a && py.f === 'A' && py.a === c.b) return `Ada ${X} yang berada di luar ${M}. Karena seluruh ${Y} berada di dalam ${M}, ${X} yang di luar ${M} itu pasti bukan ${Y}. Maka "${SENT.O(X, Y)}" pasti benar.`;
    if (px && py && px.f === 'A' && px.a === 1 && py.f === 'O' && py.a === 1) return `Ada ${M} yang bukan ${Y}. Karena semua ${M} adalah ${X}, ${M} yang itu juga ${X} sekaligus bukan ${Y}. Maka "${SENT.O(X, Y)}" pasti benar.`;
    return `Pada diagram, bagian ${X} yang di luar ${Y} pasti berisi anggota. Maka "${SENT.O(X, Y)}" pasti benar.`;
  }

  // ---------- logika proposisi ----------
  const ATOMS = [
    ['server diperbarui', 'server tidak diperbarui'], ['layanan berjalan normal', 'layanan tidak berjalan normal'],
    ['data tervalidasi', 'data tidak tervalidasi'], ['laporan terbit tepat waktu', 'laporan tidak terbit tepat waktu'],
    ['rapat ditunda', 'rapat tidak ditunda'], ['petugas lapangan lengkap', 'petugas lapangan tidak lengkap'],
    ['anggaran cair', 'anggaran tidak cair'], ['survei dilaksanakan', 'survei tidak dilaksanakan'],
    ['Rina lembur', 'Rina tidak lembur'], ['jaringan stabil', 'jaringan tidak stabil'],
    ['hujan turun', 'hujan tidak turun'], ['pelatihan diadakan', 'pelatihan tidak diadakan'],
    ['Dodi lulus SKD', 'Dodi tidak lulus SKD'], ['harga cabai naik', 'harga cabai tidak naik'],
  ];
  const at = (i, neg) => ({ t: 'at', i, neg: !!neg });
  const imp = (a, b) => ({ t: 'imp', a, b });
  const and = (a, b) => ({ t: 'and', a, b });
  const or = (a, b) => ({ t: 'or', a, b });
  const not = (a) => (a.t === 'at' ? at(a.i, !a.neg) : { t: 'not', a });
  function ev(f, v) {
    switch (f.t) {
      case 'at': return f.neg ? !v[f.i] : v[f.i];
      case 'imp': return !ev(f.a, v) || ev(f.b, v);
      case 'and': return ev(f.a, v) && ev(f.b, v);
      case 'or': return ev(f.a, v) || ev(f.b, v);
      case 'not': return !ev(f.a, v);
      case 'none': return true;
    }
  }
  function assigns(k) { const out = []; for (let m = 0; m < 1 << k; m++) { const v = []; for (let i = 0; i < k; i++) v.push(!!((m >> i) & 1)); out.push(v); } return out; }
  function entails(prem, f, k) { return assigns(k).every((v) => !prem.every((p) => ev(p, v)) || ev(f, v)); }
  function equiv(f, g, k) { return assigns(k).every((v) => ev(f, v) === ev(g, v)); }
  function render(f, A) {
    switch (f.t) {
      case 'at': return A[f.i][f.neg ? 1 : 0];
      case 'imp': return `jika ${render(f.a, A)}, maka ${render(f.b, A)}`;
      case 'and': return `${render(f.a, A)} dan ${render(f.b, A)}`;
      case 'or': return `${render(f.a, A)} atau ${render(f.b, A)}`;
      case 'not': return `tidak benar bahwa ${render(f.a, A)}`;
      case 'none': return f.s;
    }
  }
  const capi = (s) => s[0].toUpperCase() + s.slice(1);

  function proposisi(r) {
    const kind = r.pick(['mp', 'mt', 'mt', 'hs', 'hsmt', 'hsmt', 'ds', 'salah', 'salah', 'negasi', 'negasi', 'setara']);
    const A = r.shuffle(ATOMS).slice(0, 3);
    const p = at(0), q = at(1), rr = at(2);
    const k = 3;
    const NONE = { t: 'none', s: 'tidak dapat ditarik kesimpulan yang pasti' };
    let prem = [], correct, pool, stem, why, tp = 'Logika proposisi';
    switch (kind) {
      case 'mp': prem = [imp(p, q), p]; correct = q; why = 'Modus ponens: p → q, dan p benar, maka q benar.'; tp = 'Modus ponens'; break;
      case 'mt': prem = [imp(p, q), not(q)]; correct = not(p); why = 'Modus tollens: p → q, dan q salah, maka p salah.'; tp = 'Modus tollens'; break;
      case 'hs': prem = [imp(p, q), imp(q, rr)]; correct = r.chance(0.5) ? imp(p, rr) : imp(not(rr), not(p)); why = 'Silogisme (rantai): p → q dan q → r, maka p → r. Kontraposisinya ¬r → ¬p juga setara.'; tp = 'Silogisme hipotetis'; break;
      case 'hsmt': prem = [imp(p, q), imp(q, rr), not(rr)]; correct = not(p); why = 'Rantai p → q → r. Karena r salah, q salah (modus tollens), lalu p juga salah.'; tp = 'Rantai modus tollens'; break;
      case 'ds': prem = [or(p, q), not(p)]; correct = q; why = 'Silogisme disjungtif: p atau q, dan p salah, maka q pasti benar.'; tp = 'Silogisme disjungtif'; break;
      case 'salah': {
        const sub = r.pick(['kons', 'ant']);
        prem = sub === 'kons' ? [imp(p, q), q] : [imp(p, q), not(p)];
        correct = NONE; tp = 'Jebakan implikasi';
        why = sub === 'kons' ? 'Ini jebakan "membenarkan akibat". Dari p → q dan q benar, p bisa benar bisa salah. Contoh: jalan basah tidak selalu karena hujan.' : 'Ini jebakan "menyangkal sebab". Dari p → q dan p salah, q bisa benar bisa salah.';
        break;
      }
    }
    let o, e;
    if (kind === 'negasi' || kind === 'setara') {
      const base = r.pick(kind === 'negasi' ? ['imp', 'and', 'or', 'imp'] : ['imp']);
      const F = base === 'imp' ? imp(p, q) : base === 'and' ? and(p, q) : or(p, q);
      const target = kind === 'negasi' ? { t: 'not', a: F } : F;
      const cands = [imp(p, q), imp(q, p), imp(not(p), not(q)), imp(not(q), not(p)), imp(p, not(q)), and(p, not(q)), and(not(p), q), and(not(p), not(q)), or(not(p), q), or(p, not(q)), or(not(p), not(q)), and(p, q), or(p, q), imp(q, not(p))];
      const good = cands.filter((c) => equiv(c, target, 2));
      const bad = r.shuffle(cands.filter((c) => !equiv(c, target, 2) && !(kind === 'setara' && JSON.stringify(c) === JSON.stringify(F))));
      if (!good.length) return null;
      correct = r.pick(good);
      o = pack(r, correct, bad, (f) => capi(render(f, A)));
      if (!o) return null;
      const s = capi(render(F, A));
      stem = kind === 'negasi' ? `<p>Ingkaran (negasi) dari pernyataan "<i>${esc(s)}</i>" adalah...</p>` : `<p>Pernyataan yang setara (ekuivalen) dengan "<i>${esc(s)}</i>" adalah...</p>`;
      const rule = kind === 'negasi'
        ? { imp: 'Negasi dari "jika p maka q" adalah "p dan tidak q". Ingat: implikasi hanya salah saat sebab terjadi tetapi akibat tidak terjadi.', and: 'Hukum De Morgan: negasi "p dan q" adalah "tidak p atau tidak q". Ingat: negasi mengubah "dan" menjadi "atau".', or: 'Hukum De Morgan: negasi "p atau q" adalah "tidak p dan tidak q".' }[base]
        : '"Jika p maka q" setara dengan kontraposisinya "jika tidak q maka tidak p", dan juga setara dengan "tidak p atau q". Konvers (q → p) dan invers (¬p → ¬q) TIDAK setara.';
      e = `<p><b>Aturan:</b> ${rule}</p><p>Dengan p = "${esc(A[0][0])}", q = "${esc(A[1][0])}".</p><p><b>Jawaban:</b> ${esc(o.o[o.k])}.</p>`;
      tp = kind === 'negasi' ? 'Negasi pernyataan majemuk' : 'Ekuivalensi implikasi';
      return { c: 'logika', tp, d: 2, q: stem, o: o.o, k: o.k, e: e + tableNote() };
    }
    // kandidat kesimpulan
    const lits = [p, not(p), q, not(q), rr, not(rr)];
    const imps = [imp(p, rr), imp(rr, p), imp(not(p), not(rr)), imp(not(rr), not(p)), imp(q, p), imp(not(p), not(q)), imp(p, not(q)), and(p, q), and(not(p), not(q))];
    pool = lits.concat(imps).filter((c) => !prem.some((x) => JSON.stringify(x) === JSON.stringify(c)));
    const uses = (f, i) => (f.t === 'at' ? f.i === i : f.a ? uses(f.a, i) || (f.b ? uses(f.b, i) : false) : false);
    const usesR = prem.some((x) => uses(x, 2));
    pool = pool.filter((c) => usesR || !uses(c, 2));
    const bad = r.shuffle(pool.filter((c) => !entails(prem, c, k)));
    let wrongs = bad.slice(0, 3);
    if (correct !== NONE) wrongs.push(NONE); else wrongs.push(bad[3]);
    if (correct === NONE && pool.some((c) => entails(prem, c, k))) {
      // jangan sampai ada opsi lain yang sah
      wrongs = bad.slice(0, 4);
    }
    o = pack(r, correct, r.shuffle(wrongs), (f) => capi(render(f, A)));
    if (!o) return null;
    stem = '<p>Diketahui premis-premis berikut.</p><ol class="cons">' + prem.map((x) => `<li>${esc(capi(render(x, A)))}.</li>`).join('') + '</ol><p>Kesimpulan yang sah adalah...</p>';
    e = `<p>Misalkan p = "${esc(A[0][0])}", q = "${esc(A[1][0])}"${usesR ? `, r = "${esc(A[2][0])}"` : ''}.</p><p><b>Pola:</b> ${why}</p><p><b>Jawaban:</b> ${esc(o.o[o.k])}.</p>`;
    e += '<p><b>Status tiap opsi:</b></p><ul>' + o.raw.map((c, i) => `<li>${'ABCDE'[i]}. ${c === NONE ? (correct === NONE ? '<b>benar</b>' : 'salah, karena ada kesimpulan yang sah') : entails(prem, c, k) ? '<b>sah</b>' : 'tidak sah (premis bisa benar sementara opsi ini salah)'}</li>`).join('') + '</ul>' + tableNote();
    return { c: 'logika', tp, d: kind === 'hsmt' || kind === 'salah' ? 3 : 2, q: stem, o: o.o, k: o.k, e };
  }
  function tableNote() {
    return '<p class="tip">Pola sah: modus ponens (p→q, p ⇒ q), modus tollens (p→q, ¬q ⇒ ¬p), silogisme (p→q, q→r ⇒ p→r), disjungtif (p∨q, ¬p ⇒ q). Pola TIDAK sah: (p→q, q ⇒ p) dan (p→q, ¬p ⇒ ¬q).</p>';
  }

  // negasi kuantor
  function kuantor(r) {
    const T = r.shuffle(TERMS).slice(0, 2);
    const kind = r.pick(['semua', 'sebagian', 'tidakada']);
    let s, good, bads;
    const [x, y] = T;
    if (kind === 'semua') { s = `Semua ${x} adalah ${y}`; good = [`Sebagian ${x} bukan ${y}`, `Ada ${x} yang bukan ${y}`]; bads = [`Semua ${x} bukan ${y}`, `Tidak ada ${x} yang merupakan ${y}`, `Sebagian ${x} adalah ${y}`, `Semua ${y} bukan ${x}`, `Semua ${y} adalah ${x}`]; }
    else if (kind === 'sebagian') { s = `Sebagian ${x} adalah ${y}`; good = [`Tidak ada ${x} yang merupakan ${y}`, `Semua ${x} bukan ${y}`]; bads = [`Sebagian ${x} bukan ${y}`, `Semua ${x} adalah ${y}`, `Sebagian ${y} bukan ${x}`, `Semua ${y} adalah ${x}`]; }
    else { s = `Tidak ada ${x} yang merupakan ${y}`; good = [`Sebagian ${x} adalah ${y}`, `Ada ${x} yang merupakan ${y}`]; bads = [`Semua ${x} adalah ${y}`, `Sebagian ${x} bukan ${y}`, `Semua ${y} bukan ${x}`, `Tidak ada ${y} yang merupakan ${x}`]; }
    const o = pack(r, r.pick(good), r.shuffle(bads));
    if (!o) return null;
    const rule = { semua: 'Negasi "semua A adalah B" adalah "ada/sebagian A bukan B". Cukup satu contoh yang melanggar untuk membantah "semua".', sebagian: 'Negasi "sebagian A adalah B" adalah "tidak ada A yang B" (atau "semua A bukan B").', tidakada: 'Negasi "tidak ada A yang B" adalah "ada/sebagian A adalah B".' }[kind];
    return { c: 'logika', tp: 'Negasi kuantor', d: 1, q: `<p>Ingkaran dari pernyataan "<i>${esc(s)}</i>" adalah...</p>`, o: o.o, k: o.k, e: `<p><b>Aturan:</b> ${rule}</p><p class="tip">Pasangan negasi: semua ↔ ada yang tidak; ada ↔ tidak ada. "Semua A bukan B" adalah lawan, bukan negasi dari "semua A adalah B".</p><p><b>Jawaban:</b> ${esc(o.o[o.k])}.</p>` };
  }

  G.types.silogisme = { label: 'Silogisme', c: 'logika', make: (r) => { for (let i = 0; i < 20; i++) { const x = silogisme(r); if (x) return x; } return null; } };
  G.types.proposisi = { label: 'Logika proposisi', c: 'logika', make: (r) => { for (let i = 0; i < 20; i++) { const x = proposisi(r); if (x) return x; } return null; } };
  G.types.kuantor = { label: 'Negasi kuantor', c: 'logika', make: (r) => { for (let i = 0; i < 20; i++) { const x = kuantor(r); if (x) return x; } return null; } };
})(typeof window !== 'undefined' ? window.GEN : globalThis.GEN);
