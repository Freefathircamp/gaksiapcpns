// Generator soal analitis: posisi duduk, antrean, jadwal, peringkat, meja bundar
(function (G) {
  const { pack, esc } = G.util;

  const NAMESETS = [
    ['A', 'B', 'C', 'D', 'E', 'F'], ['P', 'Q', 'R', 'S', 'T', 'U'], ['K', 'L', 'M', 'N', 'O', 'P'],
    ['Andi', 'Budi', 'Citra', 'Dewi', 'Eka', 'Fajar'], ['Gita', 'Hadi', 'Indah', 'Joko', 'Kiki', 'Lina'],
    ['Rani', 'Sari', 'Tono', 'Umar', 'Vina', 'Wawan'],
  ];
  const HARI = ['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];

  // kosakata tiap skenario (posisi internal 0..n-1)
  const SC = {
    kursi: {
      intro: (n, ns) => `${cap(numWord(n))} orang, yaitu ${list(ns)}, duduk sebaris pada kursi 1 sampai ${n} yang berurutan dari kiri ke kanan.`,
      pos: (k) => `kursi ${k + 1}`, at: (x, k) => `${x} duduk di kursi ${k + 1}`, notAt: (x, k) => `${x} tidak duduk di kursi ${k + 1}`,
      next: (x, y) => `${y} duduk tepat di sebelah kanan ${x}`, adj: (x, y) => `${x} duduk bersebelahan dengan ${y}`,
      notAdj: (x, y) => `${x} tidak duduk bersebelahan dengan ${y}`, before: (x, y) => `${x} duduk di sebelah kiri ${y} (tidak harus bersebelahan)`,
      end: (x) => `${x} duduk di salah satu ujung`, notEnd: (x) => `${x} tidak duduk di ujung`,
      gap: (x, y, g) => `Di antara ${x} dan ${y} ada tepat ${g} orang`, between: (x, y, z) => `${y} duduk di antara ${x} dan ${z} (tidak harus bersebelahan)`,
      ask: (k) => `Siapa yang duduk di kursi ${k + 1}?`, order: 'Susunan duduk yang mungkin, dari kursi 1 sampai kursi terakhir, adalah...', unit: 'kursi',
    },
    antre: {
      intro: (n, ns) => `${cap(numWord(n))} orang, yaitu ${list(ns)}, mengantre di satu loket. Posisi 1 paling depan dan posisi ${n} paling belakang.`,
      pos: (k) => `posisi ${k + 1}`, at: (x, k) => `${x} berada di posisi ${k + 1}`, notAt: (x, k) => `${x} tidak berada di posisi ${k + 1}`,
      next: (x, y) => `${y} tepat di belakang ${x}`, adj: (x, y) => `${x} dan ${y} berdiri berdekatan (tanpa orang di antaranya)`,
      notAdj: (x, y) => `Ada orang lain di antara ${x} dan ${y}`, before: (x, y) => `${x} berada di depan ${y} (tidak harus tepat di depannya)`,
      end: (x) => `${x} berada paling depan atau paling belakang`, notEnd: (x) => `${x} tidak paling depan dan tidak paling belakang`,
      gap: (x, y, g) => `Ada tepat ${g} orang di antara ${x} dan ${y}`, between: (x, y, z) => `${y} berada di antara ${x} dan ${z} dalam antrean`,
      ask: (k) => `Siapa yang berada di posisi ${k + 1}?`, order: 'Urutan antrean yang mungkin, dari paling depan ke paling belakang, adalah...', unit: 'posisi',
    },
    jadwal: {
      intro: (n, ns) => `${cap(numWord(n))} pegawai, yaitu ${list(ns)}, mendapat giliran presentasi pada hari ${HARI[0]} sampai ${HARI[n - 1]}, satu orang per hari.`,
      pos: (k) => `hari ${HARI[k]}`, at: (x, k) => `${x} presentasi pada hari ${HARI[k]}`, notAt: (x, k) => `${x} tidak presentasi pada hari ${HARI[k]}`,
      next: (x, y) => `${y} presentasi tepat sehari setelah ${x}`, adj: (x, y) => `${x} dan ${y} presentasi pada dua hari yang berurutan`,
      notAdj: (x, y) => `${x} dan ${y} tidak presentasi pada dua hari yang berurutan`, before: (x, y) => `${x} presentasi lebih dulu daripada ${y}`,
      end: (x) => `${x} presentasi pada hari pertama atau hari terakhir`, notEnd: (x) => `${x} tidak presentasi pada hari pertama maupun hari terakhir`,
      gap: (x, y, g) => `Ada tepat ${g} hari di antara jadwal ${x} dan jadwal ${y}`, between: (x, y, z) => `Jadwal ${y} berada di antara jadwal ${x} dan jadwal ${z}`,
      ask: (k) => `Siapa yang presentasi pada hari ${HARI[k]}?`, order: 'Jadwal yang mungkin, dari hari pertama sampai terakhir, adalah...', unit: 'hari',
    },
    lantai: {
      intro: (n, ns) => `${cap(numWord(n))} unit kerja, yaitu ${list(ns)}, menempati lantai 1 sampai ${n} sebuah gedung, satu unit per lantai. Lantai 1 paling bawah.`,
      pos: (k) => `lantai ${k + 1}`, at: (x, k) => `${x} berada di lantai ${k + 1}`, notAt: (x, k) => `${x} tidak berada di lantai ${k + 1}`,
      next: (x, y) => `${y} berada tepat satu lantai di atas ${x}`, adj: (x, y) => `Lantai ${x} dan lantai ${y} bersebelahan (selisih satu lantai)`,
      notAdj: (x, y) => `Lantai ${x} dan lantai ${y} tidak bersebelahan`, before: (x, y) => `${x} berada di lantai yang lebih rendah daripada ${y}`,
      end: (x) => `${x} berada di lantai paling bawah atau paling atas`, notEnd: (x) => `${x} tidak berada di lantai paling bawah maupun paling atas`,
      gap: (x, y, g) => `Ada tepat ${g} lantai di antara lantai ${x} dan lantai ${y}`, between: (x, y, z) => `${y} berada di antara lantai ${x} dan lantai ${z}`,
      ask: (k) => `Unit apa yang berada di lantai ${k + 1}?`, order: 'Susunan yang mungkin, dari lantai 1 ke lantai teratas, adalah...', unit: 'lantai',
    },
    peringkat: {
      intro: (n, ns) => `Nilai ujian ${numWord(n)} peserta, yaitu ${list(ns)}, berbeda semua. Peringkat 1 adalah nilai tertinggi dan peringkat ${n} terendah.`,
      pos: (k) => `peringkat ${k + 1}`, at: (x, k) => `${x} berada di peringkat ${k + 1}`, notAt: (x, k) => `${x} tidak berada di peringkat ${k + 1}`,
      next: (x, y) => `Nilai ${y} tepat satu peringkat di bawah ${x}`, adj: (x, y) => `Peringkat ${x} dan ${y} berurutan`,
      notAdj: (x, y) => `Peringkat ${x} dan ${y} tidak berurutan`, before: (x, y) => `Nilai ${x} lebih tinggi daripada nilai ${y}`,
      end: (x) => `${x} memperoleh nilai tertinggi atau terendah`, notEnd: (x) => `${x} bukan yang tertinggi dan bukan yang terendah`,
      gap: (x, y, g) => `Ada tepat ${g} peserta yang peringkatnya di antara ${x} dan ${y}`, between: (x, y, z) => `Nilai ${y} berada di antara nilai ${x} dan nilai ${z}`,
      ask: (k) => `Siapa yang berada di peringkat ${k + 1}?`, order: 'Urutan dari nilai tertinggi ke terendah yang mungkin adalah...', unit: 'peringkat',
    },
    bundar: {
      circ: true,
      intro: (n, ns) => `${cap(numWord(n))} orang, yaitu ${list(ns)}, duduk mengelilingi meja bundar pada kursi 1 sampai ${n} yang bernomor searah jarum jam. Kursi yang berhadapan: ${opPairs(n)}.`,
      pos: (k) => `kursi ${k + 1}`, at: (x, k) => `${x} duduk di kursi ${k + 1}`, notAt: (x, k) => `${x} tidak duduk di kursi ${k + 1}`,
      next: (x, y) => `${y} duduk tepat di sebelah ${x} searah jarum jam`,
      adj: (x, y) => `${x} duduk bersebelahan dengan ${y}`, notAdj: (x, y) => `${x} tidak duduk bersebelahan dengan ${y}`,
      opp: (x, y) => `${x} duduk berhadapan dengan ${y}`, notOpp: (x, y) => `${x} tidak duduk berhadapan dengan ${y}`,
      ask: (k) => `Siapa yang duduk di kursi ${k + 1}?`, order: 'Urutan duduk searah jarum jam mulai dari kursi 1 adalah...', unit: 'kursi',
    },
  };
  function opPairs(n) { const a = []; for (let i = 0; i < n / 2; i++) a.push(`${i + 1} dengan ${i + 1 + n / 2}`); return a.join(', '); }
  function numWord(n) { return ['nol', 'satu', 'dua', 'tiga', 'empat', 'lima', 'enam', 'tujuh'][n]; }
  function cap(s) { return s[0].toUpperCase() + s.slice(1); }
  function list(a) { return a.slice(0, -1).join(', ') + ', dan ' + a[a.length - 1]; }

  // ---------- semantik syarat ----------
  function dist(p, q, n, circ) { const d = Math.abs(p - q); return circ ? Math.min(d, n - d) : d; }
  function holds(c, pos, n, circ) {
    const p = pos[c.x], q = c.y !== undefined ? pos[c.y] : 0;
    switch (c.t) {
      case 'at': return p === c.k;
      case 'notAt': return p !== c.k;
      case 'next': return circ ? q === (p + 1) % n : q === p + 1;
      case 'adj': return dist(p, q, n, circ) === 1;
      case 'notAdj': return dist(p, q, n, circ) !== 1;
      case 'before': return p < q;
      case 'end': return p === 0 || p === n - 1;
      case 'notEnd': return p !== 0 && p !== n - 1;
      case 'gap': return Math.abs(p - q) === c.g + 1;
      case 'between': { const z = pos[c.z]; return (p < q && q < z) || (z < q && q < p); }
      case 'opp': return dist(p, q, n, circ) === n / 2;
      case 'notOpp': return dist(p, q, n, circ) !== n / 2;
    }
    return true;
  }
  function text(c, sc, N) {
    const f = SC[sc];
    const x = N[c.x], y = N[c.y], z = N[c.z];
    switch (c.t) {
      case 'at': return f.at(x, c.k);
      case 'notAt': return f.notAt(x, c.k);
      case 'next': return f.next(x, y);
      case 'adj': return f.adj(x, y);
      case 'notAdj': return f.notAdj(x, y);
      case 'before': return f.before(x, y);
      case 'end': return f.end(x);
      case 'notEnd': return f.notEnd(x);
      case 'gap': return f.gap(x, y, c.g);
      case 'between': return f.between(x, y, z);
      case 'opp': return f.opp(x, y);
      case 'notOpp': return f.notOpp(x, y);
    }
  }
  function perms(n) {
    const out = [];
    const a = [...Array(n).keys()];
    const rec = (k) => {
      if (k === n) { out.push(a.slice()); return; }
      for (let i = k; i < n; i++) { [a[k], a[i]] = [a[i], a[k]]; rec(k + 1); [a[k], a[i]] = [a[i], a[k]]; }
    };
    rec(0);
    return out; // pos[orang] = posisi
  }
  const PERM = {};
  function sols(cons, n, circ, extra) {
    const all = PERM[n] || (PERM[n] = perms(n));
    return all.filter((pos) => (!circ || pos[0] === 0) && cons.every((c) => holds(c, pos, n, circ)) && (!extra || extra.every((c) => holds(c, pos, n, circ))));
  }

  // ---------- penjelasan langkah demi langkah (propagasi domain) ----------
  function solveExplain(cons, n, circ, N, sc, maxLines) {
    const f = SC[sc];
    const lines = [];
    const full = (1 << n) - 1;
    const bits = (m) => { const r = []; for (let i = 0; i < n; i++) if (m & (1 << i)) r.push(i); return r; };
    const nm = (k) => f.pos(k).replace(f.unit + ' ', '');
    const posList = (m) => { const b = bits(m); const contig = b.length >= 3 && b[b.length - 1] - b[0] === b.length - 1; return contig ? nm(b[0]) + ' sampai ' + nm(b[b.length - 1]) : b.map(nm).join(' atau '); };
    const lg = (log, d, m) => { if (!log) return; log.push(m); (log.s || (log.s = [])).push(d.slice()); };
    function prop(dom, log) {
      let changed = true, guard = 0;
      // semua berbeda: posisi yang sudah pasti dicoret dari yang lain
      function excl() {
        let again = true;
        while (again) {
          again = false;
          for (let v = 0; v < n; v++) {
            const b = bits(dom[v]);
            if (b.length !== 1) continue;
            const hit = [];
            for (let w = 0; w < n; w++) if (w !== v && dom[w] & (1 << b[0])) { dom[w] &= ~(1 << b[0]); hit.push(w); }
            if (!hit.length) continue;
            changed = true; again = true;
            const dead = hit.find((w) => !dom[w]);
            if (dead !== undefined) { lg(log, dom, `${N[dead]} tidak kebagian tempat: <b>bertentangan</b>.`); return false; }
            const fixed = hit.filter((w) => bits(dom[w]).length === 1);
            let m = `${cap(f.pos(b[0]))} sudah milik ${N[v]}, jadi dicoret untuk yang lain.`;
            if (fixed.length) m += ' ' + fixed.map((w) => `${N[w]} tinggal <b>${f.pos(bits(dom[w])[0])}</b>.`).join(' ');
            lg(log, dom, m);
          }
        }
        return true;
      }
      while (changed && guard++ < 50) {
        changed = false;
        for (let ci = 0; ci < cons.length; ci++) {
          const c = cons[ci];
          const vars = [c.x]; if (c.y !== undefined) vars.push(c.y); if (c.z !== undefined) vars.push(c.z);
          // dukungan: periksa tiap nilai tiap variabel
          const nd = {};
          for (const v of vars) {
            let m = 0;
            for (const p of bits(dom[v])) {
              // cari penugasan variabel lain yang mendukung
              const others = vars.filter((w) => w !== v);
              const ok = (function rec(i, used, pos) {
                if (i === others.length) { return holds(c, pos, n, circ); }
                const w = others[i];
                for (const q of bits(dom[w])) { if (used & (1 << q)) continue; pos[w] = q; if (rec(i + 1, used | (1 << q), pos)) return true; }
                return false;
              })(0, 1 << p, Object.assign({}, { [v]: p }));
              if (ok) m |= 1 << p;
            }
            nd[v] = m;
          }
          for (const v of vars) {
            if (nd[v] !== dom[v]) {
              dom[v] = nd[v]; changed = true;
              if (!nd[v]) { lg(log, dom, `Syarat (${ci + 1}) tidak bisa dipenuhi untuk ${N[v]}: <b>bertentangan</b>.`); return false; }
              if (log) {
                const b = bits(nd[v]);
                lg(log, dom, b.length === 1 ? `Syarat (${ci + 1}) → ${N[v]} pasti di <b>${f.pos(b[0])}</b>.` : `Syarat (${ci + 1}) → ${N[v]} hanya mungkin di ${f.unit} ${posList(nd[v])}.`);
              }
            }
          }
          if (!excl()) return false;
        }
        if (!excl()) return false;
        for (let p = 0; p < n; p++) {
          const who = []; for (let v = 0; v < n; v++) if (dom[v] & (1 << p)) who.push(v);
          if (who.length === 0) { lg(log, dom, `${cap(f.pos(p))} tidak bisa diisi siapa pun: <b>bertentangan</b>.`); return false; }
          if (who.length === 1 && dom[who[0]] !== 1 << p) {
            dom[who[0]] = 1 << p; changed = true;
            lg(log, dom, `Hanya ${N[who[0]]} yang bisa menempati ${f.pos(p)}, jadi ${N[who[0]]} pasti di <b>${f.pos(p)}</b>.`);
          }
        }
      }
      return true;
    }
    const dom = Array(n).fill(full);
    lines.s = [];
    const ok = prop(dom, lines);
    const solved = (d) => d.every((m) => bits(m).length === 1);
    const out = { lines, branches: [] };
    if (ok && !solved(dom)) {
      // pecah kasus pada orang dengan kemungkinan paling sedikit
      let best = -1, bc = 99;
      for (let v = 0; v < n; v++) { const c = bits(dom[v]).length; if (c > 1 && c < bc) { bc = c; best = v; } }
      for (const p of bits(dom[best])) {
        const d2 = dom.slice(); d2[best] = 1 << p;
        const lgx = []; lgx.s = [];
        const d0 = d2.slice();
        const ok2 = prop(d2, lgx);
        let res;
        if (!ok2) res = 'gugur';
        else if (solved(d2)) res = 'valid';
        else res = 'terbuka';
        out.branches.push({ head: `Misalkan ${N[best]} di ${f.pos(p)}`, lines: lgx.slice(0, maxLines || 6), res, s: lgx.s || [], d0 });
      }
    }
    return out;
  }

  function diagram(pos, N, sc, n) {
    const f = SC[sc];
    const seat = []; pos.forEach((p, v) => (seat[p] = N[v]));
    if (f.circ) {
      // meja bundar sebagai SVG
      const R = 62, cx = 90, cy = 90;
      let s = `<svg class="fig" viewBox="0 0 180 180" width="180" height="180"><circle cx="${cx}" cy="${cy}" r="38" class="tbl"/>`;
      for (let i = 0; i < n; i++) {
        const a = -Math.PI / 2 + (2 * Math.PI * i) / n;
        const x = cx + R * Math.cos(a), y = cy + R * Math.sin(a);
        s += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="17" class="seat"/><text x="${x.toFixed(1)}" y="${(y + 4).toFixed(1)}" text-anchor="middle" class="st">${esc(seat[i].slice(0, 3))}</text><text x="${(cx + (R + 24) * Math.cos(a)).toFixed(1)}" y="${(cy + (R + 24) * Math.sin(a) + 3).toFixed(1)}" text-anchor="middle" class="sn">${i + 1}</text>`;
      }
      return s + '<text x="90" y="94" text-anchor="middle" class="sn">searah jarum jam →</text></svg>';
    }
    return '<div class="seats">' + seat.map((x, i) => `<div><small>${esc(f.pos(i).replace(f.unit + ' ', ''))}</small><b>${esc(x)}</b></div>`).join('') + '</div>';
  }

  // ---------- pembangkit syarat ----------
  function randCon(r, n, truth, circ) {
    const x = r.int(0, n - 1); let y = r.int(0, n - 1); while (y === x) y = r.int(0, n - 1);
    const p = truth[x], q = truth[y];
    const ts = circ ? ['at', 'next', 'adj', 'notAdj', 'opp', 'notOpp', 'notAt'] : ['at', 'next', 'next', 'adj', 'notAdj', 'notAdj', 'before', 'end', 'notEnd', 'gap', 'between', 'notAt'];
    const t = r.pick(ts);
    let c;
    switch (t) {
      case 'at': c = { t, x, k: p }; break;
      case 'notAt': { let k = r.int(0, n - 1); if (k === p) return null; c = { t, x, k }; break; }
      case 'next': c = circ ? { t, x, y: truth.indexOf((p + 1) % n) } : (p < n - 1 ? { t, x, y: truth.indexOf(p + 1) } : null); break;
      case 'adj': { const nb = circ ? [(p + 1) % n, (p + n - 1) % n] : [p - 1, p + 1].filter((k) => k >= 0 && k < n); c = { t, x, y: truth.indexOf(r.pick(nb)) }; break; }
      case 'notAdj': c = dist(p, q, n, circ) !== 1 ? { t, x, y } : null; break;
      case 'before': c = p < q ? { t, x, y } : { t, x: y, y: x }; break;
      case 'end': c = p === 0 || p === n - 1 ? { t, x } : null; break;
      case 'notEnd': c = p !== 0 && p !== n - 1 ? { t, x } : null; break;
      case 'gap': c = Math.abs(p - q) >= 3 ? { t, x, y, g: Math.abs(p - q) - 1 } : null; break;
      case 'between': { let z = r.int(0, n - 1); if (z === x || z === y) return null; const a = [p, q, truth[z]].sort((u, v) => u - v); const mid = truth.indexOf(a[1]); const ends = [x, y, z].filter((w) => w !== mid); c = { t, x: ends[0], y: mid, z: ends[1] }; break; }
      case 'opp': c = n % 2 === 0 ? { t, x, y: truth.indexOf((p + n / 2) % n) } : null; break;
      case 'notOpp': c = n % 2 === 0 && dist(p, q, n, circ) !== n / 2 ? { t, x, y } : null; break;
    }
    if (c && circ && c.t === 'at' && c.x === 0) return null;
    return c;
  }
  const key = (c) => JSON.stringify(c);

  function build(r, opt) {
    opt = opt || {};
    const scName = opt.sc || r.pick(['kursi', 'kursi', 'kursi', 'antre', 'jadwal', 'jadwal', 'lantai', 'peringkat', 'bundar', 'bundar']);
    const circ = !!SC[scName].circ;
    const n = scName === 'jadwal' ? r.pick([5, 5, 6]) : circ ? 6 : r.pick([5, 6, 6]);
    let N = r.pick(NAMESETS).slice(0, n);
    if (scName === 'lantai') N = ['Umum', 'Keuangan', 'Statistik', 'IT', 'Humas', 'Arsip'].slice(0, n).map((x) => 'Bagian ' + x);
    if (scName === 'lantai') N = r.shuffle(N);
    let truth = r.shuffle([...Array(n).keys()]);
    if (circ) { const off = truth[0]; truth = truth.map((p) => (p - off + n) % n); }
    const kind = opt.kind || r.pick(['siapa', 'siapa', 'susunan', 'pasti', 'jika', 'tidakMungkin']);
    const target = kind === 'susunan' ? r.int(1, 3) : kind === 'jika' || kind === 'tidakMungkin' ? r.int(2, 4) : r.int(1, 4);
    const cons = circ ? [{ t: 'at', x: 0, k: 0 }] : [];
    const seen = new Set();
    for (let it = 0; it < 80 && cons.length < 6; it++) {
      const c = randCon(r, n, truth, circ);
      if (!c || seen.has(key(c))) continue;
      // jangan terlalu banyak syarat "posisi pasti"
      if (c.t === 'at' && cons.filter((d) => d.t === 'at').length >= 1) continue;
      const before = sols(cons, n, circ).length;
      const after = sols(cons.concat([c]), n, circ).length;
      if (after === before) continue; // syarat tidak berguna
      seen.add(key(c)); cons.push(c);
      if (after <= target && cons.length >= 4) break;
    }
    const S = sols(cons, n, circ);
    if (S.length < 1 || S.length > 6 || cons.length < 4) return null;
    const f = SC[scName];
    const stem = `<p>${esc(f.intro(n, N))}</p><ol class="cons">${cons.map((c) => `<li>${esc(text(c, scName, N))}.</li>`).join('')}</ol>`;
    let q, o, extraExplain = '', usedCons = cons, Sx = S, hint = '';
    const seatOf = (sol, k) => N[sol.indexOf(k)];

    if (kind === 'siapa') {
      const fixed = []; for (let k = 0; k < n; k++) if (S.every((s) => s.indexOf(k) === S[0].indexOf(k)) && !cons.some((c) => c.t === 'at' && c.k === k)) fixed.push(k);
      if (!fixed.length) return null;
      const k = r.pick(fixed);
      const ans = seatOf(S[0], k);
      q = stem + `<p>${esc(f.ask(k))}</p>`;
      o = pack(r, ans, r.shuffle(N.filter((x) => x !== ans)));
      hint = `Yang ditanya ${f.pos(k)}.`;
    } else if (kind === 'susunan') {
      const ans = S[0];
      const fmt = (pos) => { const a = []; pos.forEach((p, v) => (a[p] = N[v])); return a.join(' – '); };
      const wrong = [];
      const all = PERM[n] || (PERM[n] = perms(n));
      const bad = r.shuffle(all.filter((p) => (!circ || p[0] === 0) && !S.some((s) => key(s) === key(p))));
      // utamakan yang hanya melanggar satu syarat (lebih menjebak)
      bad.sort((a, b) => cons.filter((c) => !holds(c, a, n, circ)).length - cons.filter((c) => !holds(c, b, n, circ)).length);
      for (const p of bad) { wrong.push(p); if (wrong.length >= 4) break; }
      o = pack(r, ans, wrong, fmt);
      q = stem + `<p>${esc(f.order)}</p>`;
      if (o) {
        extraExplain = '<p><b>Cek tiap opsi:</b></p><ul>' + o.raw.map((pos, i) => {
          const v = cons.findIndex((c) => !holds(c, pos, n, circ));
          return `<li>${'ABCDE'[i]}. ${v < 0 ? '<b>memenuhi semua syarat</b>' : 'melanggar syarat (' + (v + 1) + ')'}</li>`;
        }).join('') + '</ul><p class="tip">Untuk soal "susunan yang mungkin", cara tercepat adalah mencoret opsi: ambil satu syarat, coret semua opsi yang melanggarnya, lalu lanjut ke syarat berikutnya.</p>';
      }
    } else if (kind === 'pasti') {
      // pernyataan: X di posisi k / X bersebelahan Y / X di ujung
      const stm = [];
      for (let v = 0; v < n; v++) for (let k = 0; k < n; k++) stm.push({ s: f.at(N[v], k), test: (s) => s[v] === k });
      for (let v = 0; v < n; v++) for (let w = v + 1; w < n; w++) stm.push({ s: f.adj(N[v], N[w]), test: (s) => dist(s[v], s[w], n, circ) === 1 });
      const cTxt = new Set(cons.map((c) => text(c, scName, N)));
      const pool = stm.filter((x) => !cTxt.has(x.s));
      const T = pool.filter((x) => S.every(x.test)), F = pool.filter((x) => !S.every(x.test) && S.some(x.test)), F0 = pool.filter((x) => !S.some(x.test));
      if (!T.length) return null;
      const ans = r.pick(T);
      const wr = r.shuffle(F).slice(0, 2).concat(r.shuffle(F0)).slice(0, 6);
      o = pack(r, ans.s, r.shuffle(wr).map((x) => x.s));
      q = stem + '<p>Pernyataan yang <b>pasti benar</b> adalah...</p>';
      if (o) {
        extraExplain = '<p><b>Cek tiap opsi terhadap semua susunan yang mungkin:</b></p><ul>' + o.o.map((s, i) => {
          const it = stm.find((x) => x.s === s); const all = S.every(it.test), some = S.some(it.test);
          return `<li>${'ABCDE'[i]}. ${all ? '<b>selalu benar</b>' : some ? 'bisa benar, bisa salah (tidak pasti)' : 'pasti salah'}</li>`;
        }).join('') + '</ul>';
      }
    } else if (kind === 'jika') {
      if (S.length < 2) return null;
      // tambahan syarat yang membuat jawaban tunggal
      const sol = r.pick(S);
      const cand = [];
      for (let v = 0; v < n; v++) { const c = { t: 'at', x: v, k: sol[v] }; const s2 = sols(cons, n, circ, [c]); if (s2.length >= 1 && s2.length < S.length && !(circ && v === 0)) cand.push({ c, s2 }); }
      if (!cand.length) return null;
      const pick = r.pick(cand);
      const S2 = pick.s2;
      const fixed = []; for (let k = 0; k < n; k++) if (S2.every((s) => s.indexOf(k) === S2[0].indexOf(k)) && k !== pick.c.k && !cons.some((c) => c.t === 'at' && c.k === k)) fixed.push(k);
      if (!fixed.length) return null;
      const k = r.pick(fixed);
      const ans = seatOf(S2[0], k);
      q = stem + `<p>Jika ${esc(text(pick.c, scName, N))}, ${esc(f.ask(k)).replace(/^S/, 's').replace(/^U/, 'u')}</p>`;
      o = pack(r, ans, r.shuffle(N.filter((x) => x !== ans)));
      usedCons = cons.concat([pick.c]); Sx = S2;
      hint = `Tambahkan syarat dari soal: (${usedCons.length}) ${text(pick.c, scName, N)}.`;
    } else if (kind === 'tidakMungkin') {
      const ks = [...Array(n).keys()].filter((k) => !cons.some((c) => c.t === 'at' && c.k === k));
      for (const k of r.shuffle(ks)) {
        const can = N.filter((x, v) => S.some((s) => s[v] === k));
        const cannot = N.filter((x, v) => !S.some((s) => s[v] === k));
        if (can.length >= 4 && cannot.length >= 1) {
          const ans = r.pick(cannot);
          o = pack(r, ans, r.shuffle(can));
          q = stem + `<p>Siapa yang <b>tidak mungkin</b> berada di ${esc(f.pos(k))}?</p>`;
          extraExplain = `<p>Dari semua susunan yang mungkin, ${f.pos(k)} bisa diisi oleh ${can.join(', ')}. ${ans} tidak pernah bisa berada di sana.</p>`;
          break;
        }
      }
      if (!o) return null;
    }
    if (!o) return null;
    // penjelasan
    const ex = solveExplain(usedCons, n, circ, N, scName, 6);
    let e = '<p><b>Cara kerja:</b> tulis semua ' + f.unit + ' sebagai kotak kosong, pasang dulu syarat yang pasti (posisi tetap, ujung, "tepat di sebelah"), lalu pakai syarat larangan untuk mencoret kemungkinan.</p>';
    if (hint) e += `<p>${esc(hint)}</p>`;
    const full = (1 << n) - 1;
    const st = [{ t: 'Mulai: semua orang masih mungkin di semua ' + f.unit + '.', d: Array(n).fill(full) }];
    ex.lines.forEach((l, i) => st.push({ t: l, d: ex.lines.s[i] }));
    const vb = ex.branches.find((b) => b.res === 'valid') || ex.branches.find((b) => b.res === 'terbuka');
    if (vb) { st.push({ t: vb.head + (vb.res === 'valid' ? ' (kasus yang berhasil).' : ' (kasus yang tidak gugur).'), d: vb.d0 }); vb.lines.forEach((l, i) => vb.s[i] && st.push({ t: l, d: vb.s[i] })); }
    const pl = []; for (let k = 0; k < n; k++) pl.push(f.pos(k).replace(f.unit + ' ', ''));
    e += `<div class="gviz" data-g="${encodeURIComponent(JSON.stringify({ N, pl, u: f.unit, st }))}"></div>`;
    if (ex.lines.length) e += '<details class="steptxt"><summary>Langkah dalam bentuk teks</summary><ol class="steps">' + ex.lines.slice(0, 14).map((l) => `<li>${l}</li>`).join('') + '</ol></details>';
    if (ex.branches.length) {
      e += '<p>Belum tuntas, jadi kita coba kemungkinan:</p>';
      ex.branches.forEach((b) => {
        e += `<div class="case"><b>${esc(b.head)}:</b> <ul>${b.lines.map((l) => `<li>${l}</li>`).join('')}</ul><i>${b.res === 'gugur' ? 'Kasus ini gugur.' : b.res === 'valid' ? 'Kasus ini menghasilkan susunan yang memenuhi semua syarat.' : 'Masih ada beberapa kemungkinan dalam kasus ini.'}</i></div>`;
      });
    }
    e += `<p><b>Susunan yang memenuhi semua syarat${Sx.length > 1 ? ' (' + Sx.length + ' kemungkinan)' : ''}:</b></p>` + Sx.slice(0, 4).map((s) => diagram(s, N, scName, n)).join('');
    e += extraExplain;
    e += `<p><b>Jawaban: ${'ABCDE'[o.k]}</b> (${esc(o.o[o.k])}).</p>`;
    const label = { kursi: 'Posisi duduk sebaris', antre: 'Urutan antrean', jadwal: 'Jadwal', lantai: 'Susunan lantai', peringkat: 'Peringkat nilai', bundar: 'Meja bundar' }[scName];
    return { c: 'analitis', tp: 'Analitis: ' + label, d: cons.length >= 6 || circ ? 3 : 2, q, o: o.o, k: o.k, e };
  }

  function analitis(r, opt) {
    for (let t = 0; t < 40; t++) {
      const x = build(r, opt);
      if (x) return x;
    }
    return null;
  }
  G.types.analitis = { label: 'Analitis posisi', c: 'analitis', make: analitis };
  G.analitisInternal = { sols, holds, SC };
})(typeof window !== 'undefined' ? window.GEN : globalThis.GEN);
