// Generator numerik: soal cerita dan berhitung cepat
(function (G) {
  const { pack, fmtNum } = G.util;
  const rp = (x) => 'Rp' + Math.round(x).toLocaleString('id-ID');
  const T = {
    persen(r) {
      const a = r.pick([20, 25, 30, 40, 50]), b = r.pick([10, 20, 25]), base = r.pick([200000, 400000, 500000, 800000]);
      const up = r.chance(0.5);
      const v = base * (1 + (up ? a : -a) / 100) * (1 - b / 100 * (up ? 1 : -1));
      const pct = Math.round((v / base - 1) * 1000) / 10;
      const q = `Harga sebuah barang ${rp(base)}. Harga itu ${up ? 'naik' : 'turun'} ${a}%, lalu ${up ? 'turun' : 'naik'} ${b}% dari harga sesudahnya. Harga akhir barang itu adalah...`;
      const W = [base * (1 + (up ? a - b : b - a) / 100), base, v + base * 0.02, v - base * 0.02, v + base * 0.05, base * (1 + (up ? a : -a) / 100)];
      const o = pack(r, v, r.shuffle(W), rp);
      if (!o) return null;
      return { tp: 'Persen bertingkat', q, o, e: `<p>Kalikan faktornya berurutan, jangan dijumlah: ${rp(base)} × ${(1 + (up ? a : -a) / 100).toString().replace('.', ',')} × ${(1 + (up ? -b : b) / 100).toString().replace('.', ',')} = <b>${rp(v)}</b> (perubahan ${fmtNum(pct)}% dari harga awal).</p><p class="tip">Jebakan umum: ${up ? 'naik ' + a + '% lalu turun ' + b + '% ≠ naik ' + (a - b) + '%' : 'turun ' + a + '% lalu naik ' + b + '% ≠ turun ' + (a - b) + '%'}, karena persen kedua dihitung dari harga yang sudah berubah.</p>` };
    },
    kerja(r) {
      const pairs = [[6, 12], [10, 15], [12, 24], [20, 30], [6, 3], [8, 24], [9, 18], [15, 10]];
      const [a, b] = r.pick(pairs);
      const t = (a * b) / (a + b);
      const q = `Andi dapat menyelesaikan sebuah pekerjaan dalam ${a} hari, sedangkan Budi dalam ${b} hari. Jika mereka bekerja bersama, pekerjaan itu selesai dalam...`;
      const o = pack(r, t, r.shuffle([(a + b) / 2, t + 1, t - 1, t + 2, Math.abs(a - b), t * 2]).filter((x) => x > 0), (x) => fmtNum(x) + ' hari');
      if (!o) return null;
      return { tp: 'Kerja bersama', q, o, e: `<p>Laju Andi 1/${a} pekerjaan per hari, laju Budi 1/${b}. Laju bersama = 1/${a} + 1/${b} = ${a + b}/${a * b}. Waktu = ${a * b}/${a + b} = <b>${fmtNum(t)} hari</b>.</p><p class="tip">Rumus cepat dua orang: (a × b) / (a + b).</p>` };
    },
    jarak(r) {
      const v1 = r.pick([40, 45, 50, 60]), v2 = r.pick([50, 60, 70, 80]), t = r.pick([1.5, 2, 2.5, 3]);
      const s = (v1 + v2) * t;
      const q = `Dua kendaraan berangkat bersamaan dari kota P dan kota Q yang berjarak ${s} km dan saling mendekat. Kecepatan kendaraan dari P ${v1} km/jam dan dari Q ${v2} km/jam. Keduanya bertemu setelah...`;
      const fm = (x) => fmtNum(x) + ' jam';
      const o = pack(r, t, r.shuffle([t + 0.5, t - 0.5, s / v2, s / v1, t + 1, s / Math.abs(v2 - v1)].filter((x) => x > 0 && x < 30)), fm);
      if (!o) return null;
      return { tp: 'Kecepatan saling mendekat', q, o, e: `<p>Saling mendekat berarti kecepatan dijumlah: ${v1} + ${v2} = ${v1 + v2} km/jam. Waktu = ${s} / ${v1 + v2} = <b>${fmtNum(t)} jam</b>.</p><p class="tip">Saling mendekat atau menjauh: kecepatan dijumlah. Searah (menyusul): kecepatan dikurangi.</p>` };
    },
    rata(r) {
      const n1 = r.pick([10, 20, 25, 30]), n2 = r.pick([15, 20, 30, 40]), m1 = r.int(60, 85), m2 = r.int(60, 85);
      if (m1 === m2) return null;
      const m = (n1 * m1 + n2 * m2) / (n1 + n2);
      if (Math.round(m * 10) !== m * 10) return null;
      const q = `Kelompok A terdiri atas ${n1} peserta dengan rata-rata nilai ${m1}, dan kelompok B terdiri atas ${n2} peserta dengan rata-rata ${m2}. Rata-rata nilai gabungan kedua kelompok adalah...`;
      const o = pack(r, m, r.shuffle([(m1 + m2) / 2, m + 1, m - 1, m + 0.5, m - 0.5, m + 2]), fmtNum);
      if (!o) return null;
      return { tp: 'Rata-rata gabungan', q, o, e: `<p>Total nilai = ${n1}×${m1} + ${n2}×${m2} = ${n1 * m1} + ${n2 * m2} = ${n1 * m1 + n2 * m2}. Rata-rata = ${n1 * m1 + n2 * m2} / ${n1 + n2} = <b>${fmtNum(m)}</b>.</p><p class="tip">Jangan langsung merata-ratakan ${m1} dan ${m2}: hasilnya ${fmtNum((m1 + m2) / 2)} hanya benar bila jumlah anggota kedua kelompok sama.</p>` };
    },
    banding(r) {
      const a = r.int(2, 5), b = r.int(2, 7); if (a === b) return null;
      const k = r.pick([4, 5, 6, 8, 10, 12]); const tot = (a + b) * k, diff = Math.abs(a - b) * k;
      const q = `Perbandingan uang Rina dan Sari adalah ${a} : ${b}. Selisih uang mereka Rp${(diff * 1000).toLocaleString('id-ID')}. Jumlah uang mereka berdua adalah...`;
      const v = tot * 1000;
      const o = pack(r, v, r.shuffle([v + diff * 1000, v - diff * 1000, a * k * 1000, b * k * 1000, v * 2, v + k * 1000]).filter((x) => x > 0), rp);
      if (!o) return null;
      return { tp: 'Perbandingan', q, o, e: `<p>Selisih bagian = ${Math.abs(a - b)} bagian = Rp${(diff * 1000).toLocaleString('id-ID')}, jadi 1 bagian = Rp${(k * 1000).toLocaleString('id-ID')}. Jumlah = ${a + b} bagian = <b>${rp(v)}</b>.</p><p class="tip">Ubah semua ke "bagian" dulu, cari nilai 1 bagian, baru hitung yang ditanya.</p>` };
    },
    pecahan(r) {
      const p = r.pick([[3, 8], [5, 6], [7, 12], [2, 9], [4, 15]]), qn = r.pick([[0.375, '0,375'], [0.8, '0,8'], [0.6, '0,6'], [0.25, '0,25']]);
      const x = r.pick([12, 15, 18, 25, 40]);
      const P = (p[0] / p[1]) * 100 + 0, Q = x;
      const vp = Math.round((p[0] / p[1]) * 1000) / 1000;
      const ans = vp > qn[0] ? 'P > Q' : vp < qn[0] ? 'P < Q' : 'P = Q';
      const o = pack(r, ans, r.shuffle(['P > Q', 'P < Q', 'P = Q', '2P = Q', 'Hubungan P dan Q tidak dapat ditentukan']));
      if (!o || P === Q) return null;
      return { tp: 'Perbandingan kuantitatif', q: `P = ${p[0]}/${p[1]} dan Q = ${qn[1]}. Hubungan yang tepat antara P dan Q adalah...`, o, e: `<p>Ubah ke desimal: ${p[0]}/${p[1]} ≈ ${fmtNum(p[0] / p[1])}${(p[0] / p[1]).toString().length > 6 ? ' (dibulatkan)' : ''}, sedangkan Q = ${qn[1]}. Jadi <b>${ans}</b>.</p><p class="tip">Hafalkan pecahan umum: 1/8 = 0,125; 3/8 = 0,375; 5/6 ≈ 0,833; 7/12 ≈ 0,583; 2/9 ≈ 0,222.</p>` };
    },
  };
  function numerik(r) {
    for (let i = 0; i < 30; i++) {
      const k = r.pick(Object.keys(T));
      const x = T[k](r);
      if (x) return { c: 'numerik', tp: x.tp, d: 2, q: x.q, o: x.o.o, k: x.o.k, e: x.e + `<p><b>Jawaban:</b> ${x.o.o[x.o.k]}.</p>` };
    }
    return null;
  }
  G.types.numerik = { label: 'Numerik', c: 'numerik', make: numerik };
})(typeof window !== 'undefined' ? window.GEN : globalThis.GEN);
