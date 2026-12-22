// Generator soal latihan: utilitas bersama
(function (G) {
  function rng(seed) {
    let a = seed >>> 0;
    const f = function () {
      a = (a + 0x6D2B79F5) >>> 0;
      let t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
    f.int = (lo, hi) => lo + Math.floor(f() * (hi - lo + 1));
    f.pick = (arr) => arr[Math.floor(f() * arr.length)];
    f.shuffle = (arr) => {
      const a2 = arr.slice();
      for (let i = a2.length - 1; i > 0; i--) {
        const j = Math.floor(f() * (i + 1));
        [a2[i], a2[j]] = [a2[j], a2[i]];
      }
      return a2;
    };
    f.chance = (p) => f() < p;
    return f;
  }
  const L = 'ABCDE';
  // susun 5 opsi: benar + 4 pengecoh, acak urutan
  function pack(r, correct, wrongs, fmt) {
    fmt = fmt || ((x) => String(x));
    const seen = new Set([fmt(correct)]);
    const ws = [];
    for (const w of wrongs) {
      const s = fmt(w);
      if (!seen.has(s)) { seen.add(s); ws.push(w); }
      if (ws.length === 4) break;
    }
    if (ws.length < 4) return null;
    const all = r.shuffle([{ v: correct, ok: true }].concat(ws.map((v) => ({ v, ok: false }))));
    return { o: all.map((x) => fmt(x.v)), k: all.findIndex((x) => x.ok), raw: all.map((x) => x.v) };
  }
  function fmtNum(x) {
    if (typeof x !== 'number') return String(x);
    if (Number.isInteger(x)) return x.toLocaleString('id-ID');
    return (Math.round(x * 100) / 100).toLocaleString('id-ID');
  }
  const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  G.util = { rng, pack, fmtNum, L, esc };
  G.types = G.types || {};
})(typeof window !== 'undefined' ? (window.GEN = window.GEN || {}) : (globalThis.GEN = globalThis.GEN || {}));
