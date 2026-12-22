// Generator deret angka dan huruf
(function (G) {
  const { pack, fmtNum } = G.util;
  const diffs = (a) => a.slice(1).map((x, i) => x - a[i]);
  const row = (a) => a.map(fmtNum).join(', ');
  const PR = [2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37];

  // visual selisih: busur antarsuku, beranimasi
  function table(seq, levels) {
    const n = seq.length, gap = 62, W = 30 + n * gap, lv = Math.max(1, Math.min(levels, 3));
    const H = 50 + lv * 38;
    let s = `<svg class="dviz" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="Tabel selisih deret">`;
    const x = (i, l) => 30 + i * gap + (l * gap) / 2;
    seq.forEach((v, i) => { s += `<g class="dn" style="--d:${i * 0.08}s"><rect x="${x(i, 0) - 24}" y="8" width="48" height="30" rx="9"/><text x="${x(i, 0)}" y="28">${fmtNum(v)}</text></g>`; });
    let cur = seq, k = 0;
    for (let l = 1; l <= lv; l++) {
      const d = diffs(cur);
      const y0 = l === 1 ? 40 : 40 + (l - 1) * 38 - 4;
      d.forEach((v, i) => {
        const a = x(i, l - 1), b = x(i + 1, l - 1), m = x(i, l);
        s += `<path class="da l${l}" style="--d:${0.35 + k * 0.07}s" d="M${a + 6} ${y0} Q${m} ${y0 + 20} ${b - 6} ${y0}"/>`;
        s += `<text class="dl l${l}" style="--d:${0.5 + k * 0.07}s" x="${m}" y="${y0 + 28}">${v > 0 ? '+' : ''}${fmtNum(v)}</text>`;
        k++;
      });
      cur = d;
    }
    return '<div class="dvwrap">' + s + '</svg></div>';
  }

  // tiap pola: buat(r) -> {seq (termasuk jawaban di akhir), why, lv (tingkat tabel selisih), d}
  const P = {
    aritmetika(r) {
      const a = r.int(3, 60), d = r.pick([3, 4, 6, 7, 8, 9, 11, 12, 13, -4, -6, -7]);
      const s = []; for (let i = 0; i < 6; i++) s.push(a + (d < 0 ? 80 : 0) + i * d);
      return { seq: s, lv: 1, d: 1, why: 'Selisihnya tetap ' + (d > 0 ? '+' : '') + d + '. Ini deret aritmetika.', hint: 'Selisih tetap' };
    },
    geometri(r) {
      const a = r.int(2, 7), q = r.pick([2, 3, 2, 3, 4]);
      const s = []; let x = a; for (let i = 0; i < 6; i++) { s.push(x); x *= q; }
      if (s[5] > 9000) s.length = 5;
      return { seq: s, lv: 0, d: 1, why: 'Setiap suku dikali ' + q + '. Ini deret geometri. Cirinya selisih membesar cepat, jadi coba bagi suku dengan suku sebelumnya.', hint: 'Rasio tetap' };
    },
    bertingkat(r) {
      const a = r.int(2, 30), d0 = r.int(1, 7), dd = r.pick([1, 2, 3, 4, 5]);
      const s = [a]; let d = d0; for (let i = 0; i < 5; i++) { s.push(s[s.length - 1] + d); d += dd; }
      return { seq: s, lv: 2, d: 2, why: 'Selisih tingkat pertama bertambah ' + dd + ' setiap langkah (selisih tingkat kedua tetap ' + dd + '). Selisih berikutnya ' + (d - dd) + '.', hint: 'Selisih bertingkat dua' };
    },
    bertingkat3(r) {
      const a = r.int(1, 20), d0 = r.int(1, 5), e0 = r.int(1, 4), f = r.int(1, 3);
      const s = [a]; let d = d0, e = e0;
      for (let i = 0; i < 6; i++) { s.push(s[s.length - 1] + d); d += e; e += f; }
      return { seq: s, lv: 3, d: 3, why: 'Selisih tingkat pertama dan kedua belum tetap. Selisih tingkat ketiga tetap ' + f + '. Isi tabel dari bawah ke atas untuk mendapat suku berikutnya.', hint: 'Selisih bertingkat tiga' };
    },
    selisihKali(r) {
      const a = r.int(1, 20), d0 = r.int(1, 4), q = r.pick([2, 2, 3]);
      const s = [a]; let d = d0; for (let i = 0; i < 5; i++) { s.push(s[s.length - 1] + d); d *= q; }
      return { seq: s, lv: 1, d: 2, why: 'Selisihnya ' + diffs(s).slice(0, 4).join(', ') + ', yaitu selalu dikali ' + q + '. Selisih berikutnya ' + diffs(s)[4] + '.', hint: 'Selisih membentuk deret kali' };
    },
    kuadrat(r) {
      const st = r.int(1, 6), c = r.pick([0, 1, -1, 2, 3, -2, 5]);
      const s = []; for (let i = 0; i < 6; i++) s.push((st + i) * (st + i) + c);
      return { seq: s, lv: 2, d: 2, why: 'Suku ke-n = bilangan kuadrat ' + (c ? (c > 0 ? 'ditambah ' + c : 'dikurangi ' + -c) : '') + ': ' + s.slice(0, 4).map((x, i) => (st + i) + '² ' + (c ? (c > 0 ? '+ ' + c : '− ' + -c) : '') + '= ' + x).join('; ') + '. Tanda khasnya: selisih berupa bilangan ganjil berurutan.', hint: 'Bilangan kuadrat' };
    },
    kubik(r) {
      const st = r.int(1, 4), c = r.pick([0, 1, -1, 2]);
      const s = []; for (let i = 0; i < 5; i++) s.push((st + i) ** 3 + c);
      return { seq: s, lv: 3, d: 3, why: 'Suku-sukunya bilangan pangkat tiga ' + (c ? (c > 0 ? 'ditambah ' + c : 'dikurangi ' + -c) : '') + ': ' + s.slice(0, 3).map((x, i) => (st + i) + '³' + (c ? (c > 0 ? '+' + c : '−' + -c) : '') + '=' + x).join(', ') + '. Hafalkan 1, 8, 27, 64, 125, 216, 343, 512, 729, 1000.', hint: 'Bilangan pangkat tiga' };
    },
    prima(r) {
      const a = r.int(1, 30), o = r.int(0, 3);
      const s = [a]; for (let i = 0; i < 5; i++) s.push(s[s.length - 1] + PR[o + i]);
      return { seq: s, lv: 1, d: 2, why: 'Selisihnya ' + PR.slice(o, o + 4).join(', ') + ', yaitu bilangan prima berurutan. Selisih berikutnya ' + PR[o + 4] + '.', hint: 'Selisih prima' };
    },
    fibonacci(r) {
      const a = r.int(1, 6), b = r.int(a, a + 6);
      const s = [a, b]; for (let i = 0; i < 5; i++) s.push(s[s.length - 1] + s[s.length - 2]);
      return { seq: s, lv: 0, d: 2, why: 'Setiap suku adalah jumlah dua suku sebelumnya (pola Fibonacci): ' + s[2] + ' = ' + s[0] + ' + ' + s[1] + ', ' + s[3] + ' = ' + s[1] + ' + ' + s[2] + ', dan seterusnya.', hint: 'Jumlah dua suku sebelumnya' };
    },
    kaliTambah(r) {
      const a = r.int(1, 9), q = r.pick([2, 2, 3]), b = r.pick([1, -1, 2, 3, -2, 4, 5]);
      const s = [a]; for (let i = 0; i < 5; i++) s.push(s[s.length - 1] * q + b);
      if (s.some((x) => x <= 0) || s[5] > 5000) return null;
      return { seq: s, lv: 0, d: 2, why: 'Setiap suku = suku sebelumnya × ' + q + (b > 0 ? ' + ' : ' − ') + Math.abs(b) + '. Contoh: ' + s[1] + ' × ' + q + (b > 0 ? ' + ' : ' − ') + Math.abs(b) + ' = ' + s[2] + '. Cirinya: hasil bagi suku berurutan hampir tetap (mendekati ' + q + ').', hint: 'Kali lalu tambah' };
    },
    kaliNaik(r) {
      const a = r.int(1, 4), st = r.pick([1, 2]);
      const s = [a]; for (let i = 0; i < 5; i++) s.push(s[s.length - 1] * (st + i));
      if (s[5] > 20000) return null;
      return { seq: s, lv: 0, d: 2, why: 'Pengalinya naik satu demi satu: ×' + st + ', ×' + (st + 1) + ', ×' + (st + 2) + ', ×' + (st + 3) + ', lalu ×' + (st + 4) + '.', hint: 'Pengali bertambah' };
    },
    bergantian(r) {
      const a = r.int(2, 12), t = r.pick([['+', r.int(2, 9)], ['−', r.int(1, 5)]]), q = r.pick([2, 3]);
      const s = [a]; const ops = [];
      for (let i = 0; i < 6; i++) {
        const x = s[s.length - 1];
        if (i % 2 === 0) { s.push(x * q); ops.push('×' + q); } else { s.push(t[0] === '+' ? x + t[1] : x - t[1]); ops.push(t[0] + t[1]); }
      }
      if (s.some((x) => x <= 0) || s[6] > 5000) return null;
      return { seq: s, lv: 0, d: 2, why: 'Operasinya bergantian: ' + ops.slice(0, 5).join(', ') + ', lalu ' + ops[5] + '.', hint: 'Dua operasi bergantian' };
    },
    selangSeling(r) {
      const a = r.int(2, 20), d = r.int(2, 9), b = r.int(2, 9), q = r.pick([2, 3]), useGeo = r.chance(0.5), b2 = r.int(30, 90), d2 = r.pick([-3, -4, -5, -6, 5, 7]);
      const A = [], B = [];
      for (let i = 0; i < 4; i++) { A.push(a + i * d); B.push(useGeo ? b * q ** i : b2 + i * d2); }
      const s = []; for (let i = 0; i < 4; i++) { s.push(A[i]); s.push(B[i]); }
      s.length = 7;
      return { seq: s, lv: 0, d: 2, why: 'Ada dua deret yang diselang-seling. Suku ganjil (ke-1, 3, 5, ...): ' + A.join(', ') + ' (selalu +' + d + '). Suku genap: ' + B.slice(0, 3).join(', ') + (useGeo ? ' (selalu ×' + q + ')' : ' (selalu ' + (d2 > 0 ? '+' : '') + d2 + ')') + '. Suku ke-7 ikut deret ganjil.', hint: 'Dua deret diselang-seling' };
    },
  };
  const NAMES = Object.keys(P).filter((k) => k !== 'tambahPosisi');
  const WEIGHT = { aritmetika: 1, geometri: 1, bertingkat: 3, bertingkat3: 2, selisihKali: 2, kuadrat: 2, kubik: 1, prima: 2, fibonacci: 2, kaliTambah: 3, kaliNaik: 1, bergantian: 3, selangSeling: 3 };

  function pickPattern(r, want) {
    if (want && P[want]) return want;
    const bag = [];
    NAMES.forEach((n) => { for (let i = 0; i < (WEIGHT[n] || 1); i++) bag.push(n); });
    return r.pick(bag);
  }

  function distractors(r, seq, ans) {
    const dd = diffs(seq.slice(0, -1));
    const last = seq[seq.length - 2];
    const ld = dd[dd.length - 1];
    const c = [last + ld, ans + ld, ans - (ans - last) + (ans - last) * 2, ans + 1, ans - 1, ans + 2, ans - 2, ans + (dd[dd.length - 1] - (dd[dd.length - 2] || 0)), ans * 2 - last, ans + 3, ans - 3, Math.round(ans * 1.1), ans + 5, ans - 5, ans + 10];
    return r.shuffle(c.filter((x) => Number.isFinite(x) && x !== ans && x >= 0 && Number.isInteger(x)));
  }

  function deret(r, opt) {
    opt = opt || {};
    for (let tries = 0; tries < 30; tries++) {
      const name = pickPattern(r, opt.pola);
      const p = P[name](r);
      if (!p) continue;
      const seq = p.seq;
      const mode = opt.mode || (r.chance(0.2) && seq.length >= 6 ? 'tengah' : 'akhir');
      let q, o, ans, shown;
      if (mode === 'tengah' && !['selangSeling', 'bergantian'].includes(name)) {
        const pos = r.int(2, seq.length - 2);
        ans = seq[pos];
        shown = seq.map((x, i) => (i === pos ? '<b class="gap">x</b>' : fmtNum(x)));
        q = 'Perhatikan deret berikut.<div class="seq">' + shown.join(', ') + '</div>Nilai x yang tepat adalah...';
        const near = [ans + 1, ans - 1, ans + 2, ans - 2, ans + (seq[pos + 1] - seq[pos - 1]) / 2 | 0, ans + 3, ans - 3, ans + 4, ans * 2];
        o = pack(r, ans, r.shuffle(near.filter((x) => x > 0 && x !== ans)), fmtNum);
      } else {
        ans = seq[seq.length - 1];
        q = 'Perhatikan deret berikut.<div class="seq">' + seq.slice(0, -1).map(fmtNum).join(', ') + ', ...</div>Bilangan berikutnya adalah...';
        o = pack(r, ans, distractors(r, seq, ans), fmtNum);
      }
      if (!o) continue;
      const e = '<p><b>Pola:</b> ' + p.why + '</p>' + table(seq, Math.min(p.lv || 1, 3)) +
        '<p><b>Jawaban:</b> ' + fmtNum(ans) + '.</p>' +
        '<p class="tip">Urutan cek cepat: (1) selisih, (2) selisih dari selisih, (3) rasio/kali, (4) pola kuadrat atau pangkat tiga, (5) selang-seling suku ganjil-genap, (6) jumlah dua suku sebelumnya.</p>';
      return { c: 'deret', tp: 'Deret angka: ' + p.hint, d: p.d, q, o: o.o, k: o.k, e };
    }
    return null;
  }

  // deret huruf
  const ABC = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  function huruf(r) {
    for (let t = 0; t < 20; t++) {
      const kind = r.pick(['naik', 'bertingkat', 'dua']);
      let idx = [], why;
      if (kind === 'naik') {
        const a = r.int(0, 10), d = r.pick([2, 3, 4, 5, -2, -3]);
        for (let i = 0; i < 6; i++) idx.push(a + (d < 0 ? 25 : 0) + i * d);
        why = 'Lompatannya tetap ' + (d > 0 ? '+' + d : d) + ' huruf.';
      } else if (kind === 'bertingkat') {
        const a = r.int(0, 4), d0 = r.int(1, 2), dd = 1;
        let d = d0; idx.push(a); for (let i = 0; i < 5; i++) { idx.push(idx[idx.length - 1] + d); d += dd; }
        why = 'Lompatannya bertambah satu demi satu: +' + d0 + ', +' + (d0 + 1) + ', +' + (d0 + 2) + ', dan seterusnya.';
      } else {
        const a = r.int(0, 6), b = r.int(14, 25), d1 = r.pick([1, 2, 3]), d2 = r.pick([-1, -2]);
        for (let i = 0; i < 4; i++) { idx.push(a + i * d1); idx.push(b + i * d2); }
        idx.length = 7;
        why = 'Dua deret diselang-seling: huruf ke-1, 3, 5, ... maju ' + d1 + '; huruf ke-2, 4, 6, ... mundur ' + -d2 + '.';
      }
      if (idx.some((x) => x < 0 || x > 25)) continue;
      const lt = idx.map((i) => ABC[i]);
      const ans = lt[lt.length - 1], ai = idx[idx.length - 1];
      const wr = [ai + 1, ai - 1, ai + 2, ai - 2, ai + 3, ai - 3].filter((x) => x >= 0 && x <= 25).map((x) => ABC[x]);
      const o = pack(r, ans, r.shuffle(wr));
      if (!o) continue;
      const nums = idx.map((i, k) => lt[k] + '=' + (i + 1)).join(', ');
      return {
        c: 'deret', tp: 'Deret huruf', d: 2,
        q: 'Perhatikan deret huruf berikut.<div class="seq">' + lt.slice(0, -1).join(', ') + ', ...</div>Huruf berikutnya adalah...',
        o: o.o, k: o.k,
        e: '<p>Ubah huruf jadi angka urutan alfabet: ' + nums + '.</p><p><b>Pola:</b> ' + why + '</p><p><b>Jawaban:</b> ' + ans + '.</p><p class="tip">Hafalkan patokan: E=5, J=10, O=15, T=20, Y=25. Kalau lewat Z, kurangi 26.</p>',
      };
    }
    return null;
  }

  G.types.deret = { label: 'Deret angka', c: 'deret', make: deret };
  G.types.huruf = { label: 'Deret huruf', c: 'deret', make: huruf };
  G.deretPatterns = NAMES;
})(typeof window !== 'undefined' ? window.GEN : globalThis.GEN);
