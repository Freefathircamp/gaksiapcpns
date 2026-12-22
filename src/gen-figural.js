// Generator soal figural (gambar SVG): seri, analogi, ketidaksamaan, jumlah sisi
(function (G) {
  const { pack } = G.util;
  // bentuk tak simetris (kiral), koordinat -35..35, pusat 0,0
  const GLYPH = [
    { n: 'bendera', fl: 1, d: '<path d="M-6 30 L-6 -30" class="ln"/><path d="M-6 -30 L24 -18 L-6 -6 Z" class="sh"/><circle cx="-6" cy="30" r="5" class="sh"/>' },
    { n: 'huruf L', fl: 1, d: '<path d="M-20 -32 L-8 -32 L-8 16 L18 16 L18 28 L-20 28 Z" class="sh"/><circle cx="-14" cy="-24" r="4" class="dot2"/>' },
    { n: 'panah', d: '<path d="M0 30 L0 -28" class="ln"/><path d="M0 -30 L16 -12" class="ln"/><rect x="-6" y="22" width="12" height="10" class="sh"/>' },
    { n: 'huruf F', d: '<path d="M-14 30 L-14 -30 L20 -30 M-14 -4 L12 -4" class="ln w"/>' },
    { n: 'kail', d: '<path d="M10 -30 L10 14 A12 12 0 0 1 -14 14 L-14 6" class="ln w"/><circle cx="10" cy="-30" r="5" class="sh"/>' },
    { n: 'segitiga bertitik', fl: 1, d: '<path d="M-26 26 L26 26 L-26 -26 Z" class="sh"/><circle cx="10" cy="17" r="5" class="dot2"/>' },
  ];
  const DOTR = 40;
  function frame(st, opts) {
    opts = opts || {};
    const g = GLYPH[st.g];
    const fillCls = st.f ? ' fill' : '';
    let s = `<svg class="fg${fillCls}" viewBox="-50 -50 100 100" width="64" height="64"><rect x="-48" y="-48" width="96" height="96" rx="6" class="bx"/>`;
    if (st.sides) {
      const pts = []; for (let i = 0; i < st.sides; i++) { const a = -Math.PI / 2 + (2 * Math.PI * i) / st.sides; pts.push((28 * Math.cos(a)).toFixed(1) + ',' + (28 * Math.sin(a)).toFixed(1)); }
      s += `<polygon points="${pts.join(' ')}" class="sh"/>`;
      for (let i = 0; i < st.dots; i++) { const a = (2 * Math.PI * i) / Math.max(st.dots, 1); const rr = st.dots === 1 ? 0 : 11; s += `<circle cx="${(rr * Math.cos(a)).toFixed(1)}" cy="${(rr * Math.sin(a)).toFixed(1)}" r="4" class="dk"/>`; }
    } else {
      s += `<g transform="rotate(${norm(st.t)}) scale(${st.m},1)">${g.d}</g>`;
    }
    if (st.p !== undefined && st.p !== null) {
      const a = (st.p * 45 * Math.PI) / 180;
      s += `<circle cx="${(DOTR * Math.cos(a)).toFixed(1)}" cy="${(DOTR * Math.sin(a)).toFixed(1)}" r="5" class="dot"/>`;
    }
    return s + '</svg>';
  }
  const q = () => '<svg class="fg" viewBox="-50 -50 100 100" width="64" height="64"><rect x="-48" y="-48" width="96" height="96" rx="6" class="bx q"/><text x="0" y="12" text-anchor="middle" class="qm">?</text></svg>';
  const norm = (t) => ((t % 360) + 360) % 360;
  const sig = (st) => st.sides ? `s${st.sides}d${st.dots}p${st.p}` : `${st.g}|${norm(st.t)}|${st.m}|${st.f ? 1 : 0}|${st.p === undefined ? '' : ((st.p % 8) + 8) % 8}`;
  const row = (arr) => '<div class="frow">' + arr.join('') + '</div>';
  const dirTxt = (d) => (d > 0 ? 'searah jarum jam' : 'berlawanan arah jarum jam');

  function seri(r) {
    const g = r.int(0, GLYPH.length - 1);
    const step = r.pick([45, 90, -90, 90, -45]);
    const useDot = r.chance(0.75), dstep = r.pick([1, -1, 2, -2]), useFill = !!GLYPH[g].fl && r.chance(0.4);
    const t0 = r.pick([0, 45, 90, 135, 180, 270]), p0 = r.int(0, 7);
    const S = [];
    for (let i = 0; i < 5; i++) S.push({ g, t: t0 + i * step, m: 1, f: useFill ? i % 2 === 0 : false, p: useDot ? p0 + i * dstep : undefined });
    const ans = S[4];
    const W = [
      Object.assign({}, ans, { t: ans.t + step }), Object.assign({}, ans, { t: ans.t - step }), Object.assign({}, ans, { m: -1, t: -ans.t }),
      Object.assign({}, ans, { t: ans.t + 180 }),
    ];
    if (useDot) W.push(Object.assign({}, ans, { p: ans.p + 1 }), Object.assign({}, ans, { p: ans.p - 1 }));
    if (useFill) W.push(Object.assign({}, ans, { f: !ans.f }));
    const o = pack(r, ans, r.shuffle(W), (x) => frame(x));
    if (!o) return null;
    const stem = '<p>Gambar berikutnya dari seri di bawah adalah...</p>' + row(S.slice(0, 4).map((x) => frame(x)).concat([q()]));
    let why = `<li>Bentuk ${GLYPH[g].n} berputar ${Math.abs(step)}° ${dirTxt(step)} setiap langkah.</li>`;
    if (useDot) why += `<li>Titik di tepi kotak bergeser ${Math.abs(dstep)} posisi (1 posisi = 45°) ${dirTxt(dstep)} setiap langkah.</li>`;
    if (useFill) why += '<li>Warna bentuk berganti-ganti: gelap, terang, gelap, terang, lalu gelap.</li>';
    const e = `<p><b>Aturan seri:</b></p><ul>${why}</ul><p>Gambar ke-5 adalah hasil menerapkan semua aturan sekali lagi pada gambar ke-4.</p>${row([frame(ans)])}<p class="tip">Lacak satu unsur dulu (misalnya arah ujung bentuk), coret opsi yang salah, lalu cek unsur berikutnya (titik, warna). Waspadai opsi yang merupakan <b>cermin</b> dari jawaban: bentuknya mirip tetapi terbalik kiri-kanan, dan itu tidak bisa didapat hanya dengan memutar.</p>`;
    return { c: 'figural', tp: 'Figural: seri', d: useDot && useFill ? 3 : 2, q: stem, o: o.o, k: o.k, e, ofig: true };
  }

  const TRANS = [
    { n: 'diputar 90° searah jarum jam', f: (s) => Object.assign({}, s, { t: s.t + 90 }) },
    { n: 'diputar 90° berlawanan arah jarum jam', f: (s) => Object.assign({}, s, { t: s.t - 90 }) },
    { n: 'diputar 180°', f: (s) => Object.assign({}, s, { t: s.t + 180 }) },
    { n: 'dicerminkan kiri-kanan', f: (s) => Object.assign({}, s, { t: -s.t, m: -s.m }) },
    { n: 'dicerminkan atas-bawah', f: (s) => Object.assign({}, s, { t: 180 - s.t, m: -s.m }) },
    { n: 'warnanya dibalik', f: (s) => Object.assign({}, s, { f: !s.f }) },
    { n: 'diputar 90° searah jarum jam lalu warnanya dibalik', f: (s) => Object.assign({}, s, { t: s.t + 90, f: !s.f }) },
    { n: 'diputar 45° searah jarum jam', f: (s) => Object.assign({}, s, { t: s.t + 45 }) },
  ];
  function analogi(r) {
    const g1 = r.int(0, GLYPH.length - 1); let g2 = r.int(0, GLYPH.length - 1); while (g2 === g1) g2 = r.int(0, GLYPH.length - 1);
    const fl = GLYPH[g1].fl && GLYPH[g2].fl;
    const TR = fl ? TRANS : TRANS.filter((x) => !/warna/.test(x.n));
    const ti = r.int(0, TR.length - 1), T = TR[ti];
    const A = { g: g1, t: r.pick([0, 90, 45]), m: 1, f: fl && r.chance(0.5) }, C = { g: g2, t: r.pick([0, 90, 180, 270]), m: 1, f: fl && r.chance(0.5) };
    const B = T.f(A), ans = T.f(C);
    if (sig(A) === sig(B)) return null;
    const W = TR.filter((x, i) => i !== ti).map((x) => x.f(C)).concat([C]);
    const o = pack(r, ans, r.shuffle(W), (x) => frame(x));
    if (!o) return null;
    const stem = '<p>Hubungan gambar 1 dengan gambar 2 sama dengan hubungan gambar 3 dengan gambar yang dicari.</p><div class="frow">' + frame(A) + '<span class="op">:</span>' + frame(B) + '<span class="op">=</span>' + frame(C) + '<span class="op">:</span>' + q() + '</div>';
    const e = `<p><b>Aturan:</b> gambar 2 adalah gambar 1 yang ${T.n}. Terapkan perubahan yang sama pada gambar 3.</p>${row([frame(ans)])}<p class="tip">Bedakan putaran dan cerminan: setelah diputar berapa derajat pun, bentuk tetap "menghadap" ke sisi yang sama relatif terhadap dirinya. Cerminan membalik sisi itu. Cek satu ciri yang tidak simetris (misalnya titik atau ujung bendera).</p>`;
    return { c: 'figural', tp: 'Figural: analogi', d: /cermin/.test(T.n) ? 3 : 2, q: stem, o: o.o, k: o.k, e, ofig: true };
  }

  function beda(r) {
    const g = r.int(0, GLYPH.length - 1);
    const ts = r.shuffle([0, 45, 90, 135, 180, 225, 270, 315]).slice(0, 5);
    const f = r.chance(0.3);
    const ans = { g, t: ts[0], m: -1, f };
    const others = ts.slice(1).map((t) => ({ g, t, m: 1, f }));
    const all = r.shuffle([ans].concat(others));
    const o = { o: all.map((x) => frame(x)), k: all.indexOf(ans) };
    const e = `<p>Empat gambar adalah bentuk ${GLYPH[g].n} yang sama, hanya diputar dengan sudut berbeda. Satu gambar adalah <b>cerminan</b> (terbalik kiri-kanan), sehingga tidak bisa didapat hanya dengan memutar. Itulah jawabannya.</p><p class="tip">Teknik: putar bayangan opsi di kepala sampai posisinya sama dengan opsi lain, lalu bandingkan sisi tempat ciri khasnya (titik, sirip, kaki). Kalau ciri itu ada di sisi yang berlawanan, gambar itu cerminan.</p>`;
    return { c: 'figural', tp: 'Figural: ketidaksamaan', d: 2, q: '<p>Di antara gambar berikut, gambar yang <b>berbeda</b> dari yang lain adalah...</p>', o: o.o, k: o.k, e, ofig: true };
  }

  function hitung(r) {
    const s0 = r.int(3, 4), ds = 1, d0 = r.int(0, 1), dd = 1;
    const dir = r.chance(0.5);
    const S = [];
    for (let i = 0; i < 5; i++) S.push({ sides: dir ? s0 + i * ds : s0 + 4 - i * ds, dots: d0 + i * dd, p: undefined });
    if (S.some((x) => x.sides < 3 || x.sides > 9 || x.dots > 9)) return null;
    const ans = S[4];
    const W = [{ sides: ans.sides + 1, dots: ans.dots }, { sides: ans.sides - 1, dots: ans.dots }, { sides: ans.sides, dots: ans.dots - 1 }, { sides: ans.sides, dots: ans.dots + 1 }, { sides: ans.sides + 1, dots: ans.dots + 1 }].filter((x) => x.sides >= 3 && x.dots >= 0);
    const o = pack(r, ans, r.shuffle(W), (x) => frame(x));
    if (!o) return null;
    const e = `<p><b>Aturan:</b> jumlah sisi bangun ${dir ? 'bertambah' : 'berkurang'} satu (${S.map((x) => x.sides).join(', ')}), dan jumlah titik di dalamnya bertambah ${dd} (${S.map((x) => x.dots).join(', ')}).</p>${row([frame(ans)])}<p class="tip">Pada seri figural, hitung unsur yang bisa dihitung: sisi, titik, garis, bagian yang diarsir. Sering ada dua pola yang berjalan bersamaan.</p>`;
    return { c: 'figural', tp: 'Figural: pola jumlah', d: 1, q: '<p>Gambar berikutnya dari seri di bawah adalah...</p>' + row(S.slice(0, 4).map((x) => frame(x)).concat([q()])), o: o.o, k: o.k, e, ofig: true };
  }

  function figural(r, opt) {
    const kinds = { seri, analogi, beda, hitung };
    for (let t = 0; t < 30; t++) {
      const k = (opt && opt.kind) || r.pick(['seri', 'seri', 'seri', 'analogi', 'analogi', 'beda', 'hitung']);
      const x = kinds[k](r);
      if (x) return x;
    }
    return null;
  }
  G.types.figural = { label: 'Figural', c: 'figural', make: figural };
})(typeof window !== 'undefined' ? window.GEN : globalThis.GEN);
