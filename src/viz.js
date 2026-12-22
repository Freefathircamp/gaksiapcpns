/* Visualisasi: gauge skor, radar, riwayat, aktivitas, peta jawaban, dan pembahasan yang bisa diputar */
(function () {
  'use strict';
  const esc = (s) => String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const diam = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  const IK = {
    podium: 'M3 20v-7h6M9 20V5h6v15M15 10h6v10M2 20h20', cek: 'M4 13l5 5L20 6', silang: 'M6 6l12 12M18 6L6 18', turun: 'M12 5v14M6 13l6 6 6-6', kiri: 'M15 5l-7 7 7 7', kanan: 'M9 5l7 7-7 7', grid: 'M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z', ulang: 'M4 11a8 8 0 1 1 2 6M4 19v-5h5', unduh: 'M12 4v11M7 11l5 5 5-5M4 20h16', unggah: 'M12 16V5M7 9l5-5 5 5M4 20h16', kosong: 'M5 12h14', main: 'M7 4l13 8-13 8z', jeda: 'M8 5v14M16 5v14', jam: 'M12 5a8 8 0 1 0 0 16 8 8 0 0 0 0-16M12 9v4l3 2M9 2h6', cari: 'M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14M16 16l5 5' };
  const ik = (n, st) => `<svg class="ik" viewBox="0 0 24 24" aria-hidden="true"${st ? ` style="${st}"` : ''}><path d="${IK[n]}"/></svg>`;

  // panjang goresan = skor, karena pathLength = skor maksimal
  const ARC = 'M22.5 94.8 A50 50 0 1 1 97.5 94.8';
  function gauge(n, v, max, a) {
    const ada = v != null, ok = ada && v >= a, w = max / 62;
    const st = !ada ? '<span class="kecil">belum ada data</span>' : ok ? `<span class="status lolos">${ik('cek')}Lolos</span>` : `<span class="status kurang">${ik('turun')}Kurang ${a - v}</span>`;
    return `<div class="gauge"><svg viewBox="0 0 120 104" role="img" aria-label="${n} ${ada ? v : 'belum ada'} dari ${max}, ambang ${a}"><path class="g-rel" pathLength="${max}" d="${ARC}"/>${ada && !ok ? `<path class="g-kurang" pathLength="${max}" stroke-dasharray="0 ${v} ${a - v} 999" d="${ARC}"/>` : ''}${v ? `<path class="g-nilai" pathLength="${max}" stroke-dasharray="${v} 999" d="${ARC}"/>` : ''}<path class="g-ambang" pathLength="${max}" stroke-dasharray="0 ${(a - w / 2).toFixed(1)} ${w.toFixed(1)} 999" d="${ARC}"/><text class="ang" x="60" y="74" font-size="37">${ada ? v : '–'}</text></svg><b style="font-size:18px;line-height:1.1">${n}</b><span class="kecil" style="color:var(--di-pita2);margin-bottom:4px">ambang ${a}</span>${st}</div>`;
  }

  // radar 6 subtes TIU; it = [{l, v (0-100), n}]
  function radar(it) {
    const P = (i, r) => { const t = -Math.PI / 2 + (i * 2 * Math.PI) / it.length; return [179 + r * Math.cos(t), 150 + r * Math.sin(t)].map((x) => +x.toFixed(1)); };
    const poli = (f) => it.map((x, i) => P(i, f(x)).join(',')).join(' '), R = (x) => Math.max(3, x.v * 1.05);
    let s = `<svg viewBox="0 0 358 324" style="display:block;width:100%;max-width:460px;margin-inline:auto" role="img" aria-label="Kemampuan TIU: ${it.map((x) => x.l + ' ' + (x.n ? x.v + ' persen' : 'belum ada data')).join(', ')}">`;
    [25, 50, 75, 100].forEach((q) => { s += `<polygon points="${poli(() => q * 1.05)}" fill="${q === 100 ? 'var(--panel2)' : 'none'}" stroke="var(--garis)" stroke-width="1.5"/>`; });
    it.forEach((x, i) => { s += `<path d="M179 150L${P(i, 105).join(' ')}" stroke="var(--garis)" stroke-width="1.5"/>`; });
    s += `<g class="mekar"><polygon points="${poli(R)}" fill="var(--aksi)" fill-opacity=".2" stroke="var(--aksi)" stroke-width="3" stroke-linejoin="round"/>`;
    it.forEach((x, i) => { const [a, b] = P(i, R(x)); s += `<circle cx="${a}" cy="${b}" r="5" fill="${x.v < 50 ? 'var(--panel)' : 'var(--aksi)'}" stroke="var(--aksi)" stroke-width="2.5"/>`; });
    s += '</g>';
    it.forEach((x, i) => { const [a, b] = P(i, 122), an = i % 3 === 0 ? 'middle' : i < 3 ? 'start' : 'end', dy = i === 0 ? -14 : i === 3 ? 14 : 0; s += `<text x="${a}" y="${b + dy}" text-anchor="${an}" font-size="15" font-weight="600" fill="var(--tinta)">${esc(x.l)}</text><text x="${a}" y="${b + dy + 19}" text-anchor="${an}" font-size="${x.n ? 18 : 14}" font-weight="${x.n ? 800 : 500}" fill="var(--tinta)">${x.n ? x.v + '%' : 'belum'}</text>`; });
    return s + '</svg>';
  }

  // riwayat satu skor dengan garis ambang (ambang null = tanpa garis)
  function garis(nama, D, a) {
    const W = 358, h = 128, n = D.length, v = D.map((d) => d.v), semua = a == null ? v : v.concat(a);
    let lo = Math.min(...semua), hi = Math.max(...semua); if (hi - lo < 20) { lo -= 10; hi += 10; }
    const x = (i) => (n === 1 ? W / 2 : 22 + (i * (W - 44)) / (n - 1)), y = (q) => h - 32 - ((q - lo) / (hi - lo)) * (h - 62);
    const p = D.map((d, i) => [x(i), y(d.v)]);
    let s = `<div style="padding:12px 0 6px"><div class="judul" style="margin:0 14px 2px"><h3>${nama}</h3>${a == null ? '' : `<span class="redup kecil">ambang ${a}</span>`}</div><svg viewBox="0 0 ${W} ${h}" style="display:block;width:100%" role="img" aria-label="${nama}: ${D.map((d) => d.l + ' ' + d.v).join(', ')}${a == null ? '' : '. Ambang ' + a}">`;
    if (a != null) s += `<rect y="${y(a).toFixed(1)}" width="${W}" height="${(h - y(a)).toFixed(1)}" fill="var(--panel2)"/><path d="M0 ${y(a).toFixed(1)}H${W}" stroke="var(--tinta)" stroke-width="1.5" stroke-dasharray="5 4"/>`;
    if (n > 1) s += `<path class="garis" pathLength="1" d="M${p.map((q) => q.map((c) => c.toFixed(1)).join(' ')).join('L')}" fill="none" stroke="var(--aksi)" stroke-width="2.5" stroke-linejoin="round"/>`;
    p.forEach(([X, Y], i) => {
      const ok = a == null || v[i] >= a, tulis = n <= 7 || i === n - 1 || i % 2 === (n - 1) % 2;
      s += `<circle cx="${X.toFixed(1)}" cy="${Y.toFixed(1)}" r="5" fill="${ok ? 'var(--aksi)' : 'var(--panel)'}" stroke="var(--aksi)" stroke-width="2.5"><title>${esc(D[i].l)}: ${v[i]}</title></circle>`;
      if (tulis) s += `<text x="${X.toFixed(1)}" y="${(ok ? Y - 12 : Y + 23).toFixed(1)}" text-anchor="middle" font-size="15" style="paint-order:stroke;stroke:${ok ? 'var(--panel)' : 'var(--panel2)'};stroke-width:4px" font-weight="${i === n - 1 ? 800 : 600}" fill="var(--tinta)">${v[i]}</text>`;
    });
    return s + '</svg></div>';
  }

  const kunci = (d) => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  const BLN = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
  function heat(days) {
    const kini = new Date(); kini.setHours(0, 0, 0, 0);
    const awal = new Date(kini); awal.setDate(awal.getDate() - ((kini.getDay() + 6) % 7) - 77);
    const tgl = (n) => { const d = new Date(awal); d.setDate(d.getDate() + n); return d; };
    let s = '<div class="heat" role="img" aria-label="Jumlah soal per hari selama 12 minggu terakhir"><span></span>';
    for (let w = 0; w < 12; w++) { const d = tgl(w * 7); s += `<span class="redup" style="white-space:nowrap;width:0">${(w === 0 && d.getDate() <= 21) || (w > 0 && d.getDate() <= 7) ? BLN[d.getMonth()] : ''}</span>`; }
    ['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'].forEach((hr, r) => {
      s += `<span class="redup">${hr}</span>`;
      for (let w = 0; w < 12; w++) {
        const d = tgl(w * 7 + r), v = days[kunci(d)] || 0, nanti = d > kini;
        s += `<i class="${nanti ? 'nanti' : v === 0 ? '' : v < 20 ? 'h1' : v < 40 ? 'h2' : v < 80 ? 'h3' : 'h4'}"${nanti ? '' : ` title="${d.getDate()} ${BLN[d.getMonth()]}: ${v} soal"`}${+d === +kini ? ' style="outline:2px solid var(--tinta);outline-offset:1px"' : ''}></i>`;
      }
    });
    return s + `</div><div class="kecil redup" style="display:flex;align-items:center;gap:5px;margin-top:12px">Sedikit${['h1', 'h2', 'h3', 'h4'].map((c) => `<span class="heat" style="display:block;width:16px"><i class="${c}" style="display:block"></i></span>`).join('')}Banyak</div>`;
  }
  function hari14(days) {
    const D = []; for (let i = 13; i >= 0; i--) { const d = new Date(); d.setDate(d.getDate() - i); D.push([d.getDate(), days[kunci(d)] || 0]); }
    const mx = Math.max(10, ...D.map((d) => d[1]));
    return { total: D.reduce((a, d) => a + d[1], 0), html: `<div style="display:grid;grid-template-columns:repeat(14,minmax(0,1fr));gap:4px;height:150px" role="img" aria-label="Soal per hari, 14 hari terakhir: ${D.map((d) => d[1]).join(', ')}">${D.map(([t, v]) => `<div style="display:flex;flex-direction:column;justify-content:flex-end;align-items:center"><span class="ang" style="font-size:13px;margin-bottom:3px">${v}</span><i class="tumbuh" style="width:100%;height:${Math.max(2, Math.round((v / mx) * 100))}px;background:${v ? 'var(--aksi)' : 'var(--garis)'}"></i><span class="redup" style="font-size:13px;margin-top:4px">${t}</span></div>`).join('')}</div>` };
  }

  // peta jawaban: ke atas benar, ke bawah salah, tinggi = waktu. it = [{st, t}], grup = [[nama, jumlah, ket]]
  function peta(it, grup) {
    const jeda = 9, lb = (700 - (grup.length - 1) * jeda) / it.length, mx = Math.max(30, ...it.map((x) => x.t)), g = Math.min(lb * 0.78, 22);
    let X = 0, i = 0, s = '';
    grup.forEach(([, n], k) => {
      for (let j = 0; j < n; j++, i++) {
        const o = it[i], h = Math.max(6, (o.t / mx) * 66), x = (X + (lb - g) / 2).toFixed(1);
        s += o.st === 'ok' ? `<rect x="${x}" y="${(74 - h).toFixed(1)}" width="${g.toFixed(1)}" height="${h.toFixed(1)}" fill="var(--hijau)"/>` : o.st === 'no' ? `<rect x="${x}" y="78" width="${g.toFixed(1)}" height="${h.toFixed(1)}" fill="var(--merah)"/>` : `<rect x="${x}" y="71" width="${g.toFixed(1)}" height="10" fill="var(--kuning)" stroke="var(--tinta)"/>`;
        s += `<rect class="kena" data-r="${i}" x="${X.toFixed(1)}" y="8" width="${lb.toFixed(1)}" height="140"><title>Soal ${i + 1}, ${o.t} detik</title></rect>`;
        X += lb;
      }
      if (k < grup.length - 1) X += jeda;
    });
    const c = (q) => it.filter((x) => x.st === q).length;
    return `<div class="form" style="padding:14px 12px 12px"><svg class="peta" viewBox="0 6 700 144" preserveAspectRatio="none" role="img" aria-label="${c('ok')} benar, ${c('no')} salah, ${c('em')} kosong">${s}<path d="M0 76h700" stroke="var(--tinta)" stroke-width="2" vector-effect="non-scaling-stroke" pointer-events="none"/></svg><div style="display:flex;gap:4px;margin-top:4px">${grup.map(([n, j, k]) => `<span class="kecil" style="flex:${j};min-width:0"><b style="display:block">${esc(n)}</b><span class="redup">${esc(k)}</span></span>`).join('')}</div></div><p class="kecil redup" style="margin-top:10px">Batang ke atas benar (${c('ok')}), ke bawah salah (${c('no')}), kotak kuning kosong (${c('em')}). Makin panjang, makin lama dikerjakan.</p>`;
  }

  // ---------- pemutar langkah ----------
  function pemutar(el, n, mulai, gambar) {
    let i = mulai, t = null;
    const kt = document.createElement('div');
    kt.style.cssText = 'display:flex;flex-direction:column;gap:12px';
    kt.innerHTML = `<div class="langkah">${'<i></i>'.repeat(n)}</div><div class="putar"><button type="button" class="btn" data-a="-1" aria-label="Langkah sebelumnya">${ik('kiri')}</button><button type="button" class="btn utama" data-a="0"></button><button type="button" class="btn" data-a="1" aria-label="Langkah berikutnya">${ik('kanan')}</button></div>`;
    el.appendChild(kt);
    const b = kt.querySelectorAll('button'), seg = kt.querySelectorAll('.langkah i');
    const draw = () => {
      gambar(i);
      seg.forEach((s, k) => { s.dataset.on = k <= i ? 1 : 0; });
      b[0].disabled = i === 0; b[2].disabled = i === n - 1;
      b[1].innerHTML = t ? ik('jeda') + 'Jeda' : ik('main', 'fill:currentColor') + (i >= n - 1 ? 'Putar dari awal' : 'Putar');
    };
    const stop = () => { clearInterval(t); t = null; };
    kt.onclick = (e) => {
      const q = e.target.closest('button'); if (!q) return; const a = +q.dataset.a;
      if (a) { stop(); i = Math.max(0, Math.min(n - 1, i + a)); return draw(); }
      if (t) { stop(); return draw(); }
      if (i >= n - 1) i = 0;
      t = setInterval(() => { if (!el.isConnected) return stop(); i++; if (i >= n - 1) { i = n - 1; stop(); } draw(); }, 1600);
      draw();
    };
    draw();
  }

  // deret angka: busur selisih bertingkat, dibaca dari tabel buatan generator
  function deret(w) {
    if (w.dataset.done) return; w.dataset.done = 1;
    const T = [...w.querySelectorAll('.dn text')].map((e) => e.textContent), n = T.length;
    const lv = [1, 2, 3].map((l) => [...w.querySelectorAll('.dl.l' + l)].map((e) => e.textContent)).filter((a) => a.length);
    if (n < 3 || !lv.length) return;
    // letak suku yang ditanyakan: tanda .gap pada deret di soal, kalau tidak ada berarti suku terakhir
    const akar = w.closest('[data-tp]'), sq = akar && akar.querySelector('.seq'); let h = n - 1;
    if (sq && sq.querySelector('.gap')) { const c = sq.cloneNode(true); c.querySelector('.gap').textContent = '¿'; const k = c.textContent.split(/,\s+/).findIndex((x) => x.includes('¿')); if (k >= 0 && k < n) h = k; }
    const ujung = h === n - 1, kena = (i, l) => i <= h && h <= i + l;
    const g = 60, X = (i, l) => 30 + i * g + (l * g) / 2, W = n * g, fs = Math.min(23, 78 / Math.max(3, ...T.map((x) => x.length))), H = 64 + lv.length * 58;
    const ket = ['Tulis dulu deretnya, sisakan tempat untuk suku yang dicari.']; let s = '';
    T.forEach((v, i) => { const q = i === h; s += `<rect class="${q ? 'q' : ''}" x="${X(i, 0) - 26}" y="5" width="52" height="48" rx="12" fill="var(--panel)" stroke="${q ? 'var(--aksi)' : 'var(--garis)'}" stroke-width="2.5"/><text class="${q ? 'qt' : ''}" x="${X(i, 0)}" y="${29 + fs * 0.36}" font-size="${fs}">${esc(v)}</text>`; });
    const L = []; // langkah kemunculan tiap selisih
    lv.forEach((d, l) => { L[l] = d.map(() => 0); });
    let k = 0;
    const bebas = lv.map((d, l) => d.map((_, i) => i).filter((i) => !kena(i, l + 1)));
    bebas[0].forEach((i, x) => { L[0][i] = ++k; ket[k] = `${T[i]} ke ${T[i + 1]}: ${lv[0][i]}.${x === bebas[0].length - 1 && x ? ' Selisihnya ' + bebas[0].map((y) => lv[0][y]).join(', ') + '.' : ''}`; });
    bebas.slice(1).forEach((I, x) => { if (!I.length) return; k++; const a = I.map((i) => { L[x + 1][i] = k; return lv[x + 1][i]; }); ket[k] = `Cari selisih dari selisih: ${a.join(', ')}.${a.length > 1 && new Set(a).size === 1 ? ' Tetap, jadi ini polanya.' : ''}`; });
    k++; lv.forEach((d, l) => d.forEach((_, i) => { if (kena(i, l + 1)) L[l][i] = k; }));
    ket[k] = ujung ? `Lanjutkan polanya. Selisih berikutnya ${lv[0][n - 2]}.` : h ? `Selisih di kiri dan kanan suku yang hilang harus ikut pola: ${lv[0][h - 1]} dan ${lv[0][h]}.` : `Selisih setelah suku pertama harus ikut pola: ${lv[0][0]}.`;
    k++; ket[k] = h ? `${T[h - 1]} ditambah selisih ${lv[0][h - 1]} jadi ${T[h]}.` : `Jadi suku pertamanya ${T[0]}.`;
    lv.forEach((d, l) => d.forEach((v, i) => {
      const a = X(i, l), b = X(i + 1, l), m = X(i, l + 1), y = 59 + l * 58, c = l % 2 ? 'var(--tinta)' : 'var(--aksi)';
      s += `<path class="muncul" data-l="${L[l][i]}" pathLength="1" stroke-dasharray="1" d="M${a + 5} ${y} Q${m} ${y + 40} ${b - 5} ${y}" fill="none" stroke="${c}" stroke-width="3" stroke-linecap="round"/><text class="muncul" data-l="${L[l][i]}" x="${m}" y="${y + 46}" font-size="${Math.min(20, 100 / Math.max(4, v.length))}" style="fill:${c}">${esc(v)}</text>`;
    }));
    w.className = 'papan';
    w.innerHTML = `<svg class="gbr" viewBox="0 0 ${W} ${H}" role="img" aria-label="Deret ${esc(T.join(', '))} dengan selisih ${esc(lv[0].join(', '))}">${s}</svg><p class="ket" aria-live="polite"></p>`;
    const q = w.querySelector('.q'), qt = w.querySelector('.qt');
    pemutar(w, k + 1, k, (i) => {
      w.querySelectorAll('[data-l]').forEach((e) => { const on = i >= +e.dataset.l; if (e.tagName === 'path') { e.style.strokeDashoffset = on ? 0 : 1; e.style.opacity = on ? 1 : 0; } else e.style.opacity = on ? 1 : 0; });
      const j = i === k; q.setAttribute('fill', j ? 'var(--aksi)' : 'var(--panel)'); qt.textContent = j ? T[h] : '?'; qt.style.fill = j ? 'var(--di-aksi)' : 'var(--tinta)';
      w.querySelector('.ket').textContent = ket[i];
    });
  }

  // silogisme: daerah 1..7 = bit S(1), M(2), P(4)
  const VC = [[122, 128], [179, 218], [236, 128]];
  let vid = 0;
  function venn(cv) {
    const v = JSON.parse(decodeURIComponent(cv.dataset.v)), box = cv.closest('.vennbox') || cv.parentNode, id = 'vn' + ++vid;
    const C = (t, a) => `<circle cx="${VC[t][0]}" cy="${VC[t][1]}" r="82" ${a || ''}/>`;
    const sum = {}; for (let y = 40; y < 304; y += 3) for (let x = 36; x < 322; x += 3) { let r = 0; VC.forEach(([a, b], t) => { if ((x - a) ** 2 + (y - b) ** 2 < 6400) r |= 1 << t; }); if (r) { const q = sum[r] || (sum[r] = [0, 0, 0]); q[0] += x; q[1] += y; q[2]++; } }
    const pusat = (r) => [sum[r][0] / sum[r][2], sum[r][1] / sum[r][2]];
    const daerah = (r, isi) => { let s = `<rect width="358" height="330" fill="${isi}" mask="url(#${id}m${r})"/>`; [0, 1, 2].forEach((t) => { if ((r >> t) & 1) s = `<g clip-path="url(#${id}c${t})">${s}</g>`; }); return s; };
    const [S, M, P] = v.t, kosong = new Set(v.sh), langkah = [{ t: 'Gambar satu lingkaran untuk tiap kelompok.' }], sudah = new Set();
    [[M, P, 1, 2], [S, M, 0, 1]].forEach(([, , a, b]) => {
      [[a, b], [b, a]].forEach(([p, q]) => { const r = [1, 2, 3, 4, 5, 6, 7].filter((z) => (z >> p) & 1 && !((z >> q) & 1)); if (r.every((z) => kosong.has(z))) { r.forEach((z) => sudah.add(z)); langkah.push({ sh: r, t: `Semua ${v.t[p]} adalah ${v.t[q]}. Bagian ${v.t[p]} di luar ${v.t[q]} pasti kosong, jadi diarsir.` }); } });
      const r = [1, 2, 3, 4, 5, 6, 7].filter((z) => (z >> a) & 1 && (z >> b) & 1); if (r.every((z) => kosong.has(z))) { r.forEach((z) => sudah.add(z)); langkah.push({ sh: r, t: `Tidak ada ${v.t[a]} yang ${v.t[b]}. Irisannya pasti kosong, jadi diarsir.` }); }
    });
    const sisa = v.sh.filter((z) => !sudah.has(z)); if (sisa.length) langkah.push({ sh: sisa, t: 'Daerah yang diarsir ini juga pasti kosong menurut premis.' });
    v.x.forEach((c) => langkah.push({ x: c, t: c.length === 1 ? 'Premis "sebagian" memastikan ada anggota di daerah bertanda ×. Daerah lain yang mungkin sudah kosong.' : 'Premis "sebagian" memastikan ada anggota di salah satu daerah bertanda ×?, tapi belum tentu yang mana.' }));
    // kesimpulan S dan P, dua arah
    const semuaK = (a) => a.every((z) => kosong.has(z)), sifat = [(z) => (z & 5) === 5, (z) => (z & 5) === 1, (z) => (z & 5) === 4];
    // tiap kelompok dianggap punya anggota: kalau sisa daerahnya sudah mengunci hubungan S dan P, tandai
    if (![[1, 3], [4, 6], [5, 7]].some(semuaK) && !v.x.some((c) => sifat.some((f) => c.every(f)))) {
      const t = [1, 0, 2].find((q) => { const c = [1, 2, 3, 4, 5, 6, 7].filter((z) => (z >> q) & 1 && !kosong.has(z)); return c.length && sifat.some((f) => c.every(f)); });
      if (t != null) { const c = [1, 2, 3, 4, 5, 6, 7].filter((z) => (z >> t) & 1 && !kosong.has(z)); v.x.push(c); langkah.push({ x: c, t: `Kelompok ${v.t[t]} pasti punya anggota, dan daerahnya yang belum diarsir tinggal ini. Jadi anggotanya ada di sini.` }); }
    }
    const adaDi = (f) => v.x.some((c) => c.every(f));
    const akhir = semuaK([1, 3]) ? `Semua sisa ${S} ada di dalam ${P}. Jadi semua ${S} pasti ${P}.` : semuaK([4, 6]) ? `Semua sisa ${P} ada di dalam ${S}. Jadi semua ${P} pasti ${S}.` : semuaK([5, 7]) ? `Irisan ${S} dan ${P} kosong. Jadi tidak ada ${S} yang ${P}.` : adaDi((z) => (z & 5) === 5) ? `Tanda × ada di dalam ${S} sekaligus ${P}. Jadi sebagian ${S} pasti ${P}.` : adaDi((z) => (z & 5) === 1) ? `Tanda × ada di ${S} tapi di luar ${P}. Jadi sebagian ${S} pasti bukan ${P}.` : adaDi((z) => (z & 5) === 4) ? `Tanda × ada di ${P} tapi di luar ${S}. Jadi sebagian ${P} pasti bukan ${S}.` : `Tidak ada arsiran atau tanda × yang memastikan hubungan ${S} dan ${P}. Cocokkan tiap opsi dengan gambar ini.`;
    langkah.push({ t: akhir });
    let g = '';
    langkah.forEach((l, i) => {
      if (l.sh) g += `<g class="muncul" data-l="${i}">${l.sh.map((z) => daerah(z, `url(#${id}a)`)).join('')}</g>`;
      if (l.x) g += `<g class="muncul atas" data-l="${i}">${l.x.map((z) => { const [x, y] = pusat(z); return l.x.length === 1 ? `<circle cx="${x}" cy="${y}" r="14" fill="var(--aksi)"/><path d="M${x - 5.5} ${y - 5.5}l11 11M${x + 5.5} ${y - 5.5}l-11 11" stroke="var(--di-aksi)" stroke-width="3.5" stroke-linecap="round"/>` : `<rect x="${x - 17}" y="${y - 13}" width="34" height="26" rx="13" fill="var(--kuning)"/><text x="${x}" y="${y + 6}" font-size="17" style="fill:#241A00">×?</text>`; }).join('')}</g>`;
    });
    const lab = (s, x, y) => { const f = Math.min(15.5, 330 / Math.max(20, s.length)); return `<text x="${x}" y="${y}" font-size="${f}">${esc(s)}</text>`; };
    const arsir = `<pattern id="${id}a" width="9" height="9" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="9" height="9" fill="var(--rel)"/><path d="M0 0V9" stroke="var(--redup)" stroke-width="3"/></pattern>`;
    box.className = 'papan';
    box.innerHTML = `<svg class="gbr" viewBox="0 0 358 330" role="img" aria-label="Diagram Venn ${esc(v.t.join(', '))}"><defs>${arsir}${[0, 1, 2].map((t) => `<clipPath id="${id}c${t}">${C(t)}</clipPath>`).join('')}${[1, 2, 3, 4, 5, 6, 7].map((r) => `<mask id="${id}m${r}"><rect width="358" height="330" fill="#fff"/>${[0, 1, 2].filter((t) => !((r >> t) & 1)).map((t) => C(t, 'fill="#000"')).join('')}</mask>`).join('')}</defs>${g}<g fill="none" stroke-width="3">${C(0, 'stroke="var(--tinta)"')}${C(2, 'stroke="var(--aksi)"')}${C(1, 'stroke="var(--tinta)" stroke-dasharray="7 5"')}</g>${lab(S, 88, 30)}${lab(P, 270, 30)}${lab(M, 179, 324)}</svg><p class="ket" aria-live="polite" style="min-height:92px"></p>`;
    const sv = box.querySelector('svg'); box.querySelectorAll('.atas').forEach((e) => sv.appendChild(e));
    pemutar(box, langkah.length, langkah.length - 1, (i) => { box.querySelectorAll('[data-l]').forEach((e) => { e.style.opacity = i >= +e.dataset.l ? 1 : 0; }); box.querySelector('.ket').textContent = langkah[i].t; });
  }

  // posisi orang: kursi terisi + kemungkinan yang tercoret
  function posisi(el) {
    if (el.dataset.done) return; el.dataset.done = 1;
    const g = JSON.parse(decodeURIComponent(el.dataset.g)), m = g.pl.length, tunggal = (b) => b && !(b & (b - 1));
    const akar = el.closest('[data-tp]'), bundar = !!akar && /bundar/i.test(akar.dataset.tp), cons = akar ? akar.querySelectorAll('.cons li') : [];
    const singkat = m > 4 && g.pl.some((p) => !/\d/.test(p) && p.length > 5), pendek = (p) => (singkat ? p.slice(0, 3) : p);
    el.className = 'papan';
    el.innerHTML = `<div class="${bundar ? 'meja' : 'kursi'}"${bundar ? '' : ` style="grid-template-columns:repeat(${m},minmax(0,1fr))"`}></div><p class="ket" aria-live="polite"></p><div class="poss" style="grid-template-columns:minmax(44px,68px) repeat(${m},minmax(0,1fr))"></div>`;
    const [kursi, ket, papan] = el.children;
    pemutar(el, g.st.length, 0, (i) => {
      const kini = g.st[i].d, lalu = i ? g.st[i - 1].d : kini;
      kursi.innerHTML = (bundar ? `<svg viewBox="0 0 100 100" style="position:absolute;inset:0" aria-hidden="true"><circle cx="50" cy="50" r="23" fill="var(--panel2)" stroke="var(--garis)"/><path d="M43 45a9 9 0 1 1 0 10M43 60v-5h5" fill="none" stroke="var(--redup)" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" transform="rotate(180 50 50) translate(0 -1)"/></svg>` : '') + g.pl.map((p, k) => {
        const o = g.N.findIndex((_, v) => kini[v] === 1 << k), s = -Math.PI / 2 + (2 * Math.PI * k) / m;
        return `<div data-isi="${o < 0 ? 0 : 1}"${bundar ? ` style="left:${(50 + 38 * Math.cos(s)).toFixed(1)}%;top:${(50 + 38 * Math.sin(s)).toFixed(1)}%"` : ''}><span>${esc(pendek(p))}</span><b>${o < 0 ? '?' : esc(g.N[o])}</b></div>`;
      }).join('');
      ket.innerHTML = g.st[i].t;
      const c = (ket.textContent.match(/Syarat \((\d+)\)/) || [])[1]; cons.forEach((li, k) => li.classList.toggle('kini', k + 1 === +c));
      papan.innerHTML = '<span></span>' + g.pl.map((p) => `<span class="kp">${esc(pendek(p))}</span>`).join('') + g.N.map((nm, v) => `<b>${esc(nm)}</b>` + g.pl.map((p, k) => {
        const on = (kini[v] >> k) & 1, pas = on && tunggal(kini[v]), baru = kini[v] !== lalu[v] && (pas || (!on && (lalu[v] >> k) & 1));
        return `<span class="sel${pas ? ' pas' : on ? '' : ' x'}${baru ? ' baru' : ''}" role="img" aria-label="${esc(nm)}, ${esc(p)}: ${pas ? 'pasti' : on ? 'mungkin' : 'dicoret'}">${pas ? ik('cek', 'width:20px;height:20px;stroke-width:3.5') : on ? '' : ik('silang', 'width:16px;height:16px')}</span>`;
      }).join('')).join('');
    });
  }

  // figural: dua gambar besar berdampingan, garis bantu, dan putar seri
  function banding(el, kiri, opsi, seri, awal) {
    if (el.dataset.done) return; el.dataset.done = 1;
    let a = kiri.length - 1, b = awal || 0, bantu = true, t = null;
    const besar = (s) => (bantu ? s.replace('</svg>', '<path class="bantu" d="M-50 0H50M0 -50V50M-50 -50L50 50M50 -50L-50 50" fill="none"/></svg>') : s);
    const baris = (nm, arr, p, huruf) => `<div class="opsi-gbr" data-b="${nm}">${arr.map((s, i) => `<button type="button" aria-pressed="${i === p}" data-i="${i}" aria-label="${huruf ? 'Pilihan ' + 'ABCDE'[i] : 'Gambar ' + (i + 1)}">${s}<span class="kecil">${huruf ? 'ABCDE'[i] : i + 1}</span></button>`).join('')}</div>`;
    const draw = () => {
      el.innerHTML = `<div class="papan"><div class="judul" style="align-items:center;margin:0"><h3>Gambar ${a + 1} dan pilihan ${'ABCDE'[b]}</h3><button type="button" class="btn" data-g aria-pressed="${bantu}" style="min-height:44px;padding:6px 14px;font-size:15px">Garis bantu</button></div><div class="dua-gbr"><div data-kiri>${besar(kiri[a])}</div><div>${besar(opsi[b])}</div></div>${baris('a', kiri, a)}${baris('b', opsi, b, 1)}${seri ? `<button type="button" class="btn" data-p>${ik(t ? 'jeda' : 'main', t ? '' : 'fill:currentColor')}${t ? 'Berhenti' : 'Putar seri sampai jawaban'}</button>` : ''}</div>`;
    };
    el.onclick = (e) => {
      const q = e.target.closest('button'); if (!q) return;
      if (q.dataset.p != null) {
        if (t) { clearInterval(t); t = null; return draw(); }
        let f = 0; const maju = () => { if (!el.isConnected || f >= seri.length) { clearInterval(t); t = null; if (el.isConnected) draw(); return; } el.querySelector('[data-kiri]').innerHTML = besar(seri[f++]); };
        t = setInterval(maju, 800); draw(); maju(); return;
      }
      if (q.dataset.g != null) bantu = !bantu; else if (q.parentNode.dataset.b === 'a') a = +q.dataset.i; else b = +q.dataset.i;
      draw();
    };
    draw();
  }

  function naik(el, ke) {
    if (diam() || !ke) { el.textContent = ke; return; }
    const t0 = performance.now(); (function f(t) { const p = Math.min(1, Math.max(0, (t - t0) / 900)); el.textContent = Math.round(ke * (1 - Math.pow(1 - p, 3))); if (p < 1 && el.isConnected) requestAnimationFrame(f); })(t0);
  }
  function hidupkan(root) {
    root.querySelectorAll('.dvwrap').forEach(deret);
    root.querySelectorAll('canvas.venn[data-v]').forEach(venn);
    root.querySelectorAll('.gviz[data-g]').forEach(posisi);
    root.querySelectorAll('[data-naik]').forEach((e) => naik(e, +e.dataset.naik));
  }
  window.VIZ = { ik, gauge, radar, garis, heat, hari14, peta, banding, hidupkan, diam };
})();
