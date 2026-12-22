/* Visualisasi: cincin skor, radar, heatmap, grafik TO, strip soal, grid posisi, diagram Venn */
(function () {
  'use strict';
  const esc = (s) => String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const COL = { TWK: 'var(--twk)', TIU: 'var(--tiu)', TKP: 'var(--tkp)', SKB: 'var(--skb)' };

  // cincin progres dengan penanda ambang
  function ring(o) {
    const { val, max, pass, color, label, sub, size } = Object.assign({ size: 112 }, o);
    const R = 44, C = 2 * Math.PI * R, p = val == null ? 0 : Math.max(0, Math.min(1, val / max));
    const tick = pass != null ? (pass / max) * 360 - 90 : null;
    const ok = val != null && pass != null && val >= pass;
    let s = `<div class="ring${val == null ? ' empty' : ''}" style="--c:${color}"><svg viewBox="0 0 110 110" width="${size}" height="${size}"><circle cx="55" cy="55" r="${R}" class="rbg"/>`;
    s += `<circle cx="55" cy="55" r="${R}" class="rfg" stroke-dasharray="${C.toFixed(1)}" style="--off:${(C * (1 - p)).toFixed(1)};--full:${C.toFixed(1)}" transform="rotate(-90 55 55)"/>`;
    if (tick != null) { const a = (tick * Math.PI) / 180; s += `<line x1="${55 + 36 * Math.cos(a)}" y1="${55 + 36 * Math.sin(a)}" x2="${55 + 52 * Math.cos(a)}" y2="${55 + 52 * Math.sin(a)}" class="rtick"/>`; }
    s += `<text x="55" y="53" class="rgv" data-count="${val == null ? '' : Math.round(val)}">${val == null ? '–' : Math.round(val)}</text><text x="55" y="70" class="rgm">/ ${max}</text></svg>`;
    s += `<b>${esc(label)}</b>${sub ? `<span class="${ok ? 'okt' : pass != null && val != null ? 'not' : 'muted'}">${esc(sub)}</span>` : ''}</div>`;
    return s;
  }

  // radar keterampilan TIU
  function radar(items) {
    const n = items.length, cx = 150, cy = 128, R = 92;
    const pt = (i, r) => { const a = -Math.PI / 2 + (2 * Math.PI * i) / n; return [cx + r * Math.cos(a), cy + r * Math.sin(a)]; };
    let s = `<svg class="radar" viewBox="0 0 300 262">`;
    [0.25, 0.5, 0.75, 1].forEach((f) => { s += `<polygon class="rgrid" points="${items.map((_, i) => pt(i, R * f).join(',')).join(' ')}"/>`; });
    items.forEach((it, i) => { const [x, y] = pt(i, R); s += `<line class="rgrid" x1="${cx}" y1="${cy}" x2="${x}" y2="${y}"/>`; });
    const poly = items.map((it, i) => pt(i, R * Math.max(0.04, (it.v || 0) / 100)).join(',')).join(' ');
    s += `<polygon class="rarea" points="${poly}"/>`;
    items.forEach((it, i) => {
      const [x, y] = pt(i, R * Math.max(0.04, (it.v || 0) / 100));
      s += `<circle class="rdot${it.n ? '' : ' nod'}" cx="${x}" cy="${y}" r="4"/>`;
      const [lx, ly] = pt(i, R + 22);
      s += `<text class="rlab" x="${lx}" y="${ly}" text-anchor="${Math.abs(lx - cx) < 10 ? 'middle' : lx < cx ? 'end' : 'start'}">${esc(it.l)}</text><text class="rpct" x="${lx}" y="${ly + 12}" text-anchor="${Math.abs(lx - cx) < 10 ? 'middle' : lx < cx ? 'end' : 'start'}">${it.n ? it.v + '%' : 'belum'}</text>`;
    });
    return s + '</svg>';
  }

  // kalender aktivitas 12 minggu
  function heat(days) {
    const today = new Date(); today.setHours(0, 0, 0, 0);
    const start = new Date(today); start.setDate(start.getDate() - (7 * 12 - 1) - ((today.getDay() + 6) % 7) + 6);
    const key = (d) => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
    const max = Math.max(10, ...Object.values(days));
    let s = '<div class="heat">';
    const d = new Date(start);
    for (let w = 0; w < 12; w++) {
      s += '<div class="hw">';
      for (let k = 0; k < 7; k++) {
        const v = days[key(d)] || 0, fut = d > today;
        const lvl = fut ? -1 : v === 0 ? 0 : v < max * 0.25 ? 1 : v < max * 0.5 ? 2 : v < max * 0.75 ? 3 : 4;
        s += `<i class="h${lvl}" title="${key(d)}: ${v} soal"></i>`;
        d.setDate(d.getDate() + 1);
      }
      s += '</div>';
    }
    return s + '</div><div class="hleg small muted">Sedikit <i class="h1"></i><i class="h2"></i><i class="h3"></i><i class="h4"></i> Banyak</div>';
  }

  // grafik riwayat TO SKD (total + per subtes)
  function toChart(t) {
    if (!t.length) return '';
    const W = 340, H = 170, pl = 30, pr = 12, pt = 14, pb = 24, max = 550, min = 150;
    const x = (i) => pl + (t.length === 1 ? (W - pl - pr) / 2 : (i * (W - pl - pr)) / (t.length - 1));
    const y = (v) => H - pb - ((Math.max(min, Math.min(max, v)) - min) / (max - min)) * (H - pt - pb);
    let s = `<svg class="chart" viewBox="0 0 ${W} ${H}"><defs><linearGradient id="ga" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="var(--tiu)" stop-opacity=".35"/><stop offset="1" stop-color="var(--tiu)" stop-opacity="0"/></linearGradient></defs>`;
    [200, 300, 400, 500].forEach((g) => { s += `<line class="cg" x1="${pl}" x2="${W - pr}" y1="${y(g)}" y2="${y(g)}"/><text class="cl" x="${pl - 4}" y="${y(g) + 3}" text-anchor="end">${g}</text>`; });
    s += `<line class="pl" x1="${pl}" x2="${W - pr}" y1="${y(311)}" y2="${y(311)}"/><text class="cl warn" x="${W - pr}" y="${y(311) - 4}" text-anchor="end">ambang 311</text>`;
    const pts = t.map((v, i) => [x(i), y(v.sc.total)]);
    if (pts.length > 1) s += `<path class="area" d="M${pts[0][0]} ${H - pb} L${pts.map((p) => p.join(' ')).join(' L')} L${pts[pts.length - 1][0]} ${H - pb} Z"/><polyline class="ln" points="${pts.map((p) => p.join(',')).join(' ')}"/>`;
    t.forEach((v, i) => { s += `<circle cx="${pts[i][0]}" cy="${pts[i][1]}" r="5" class="${v.pass ? 'ok' : 'no'}"/><text x="${pts[i][0]}" y="${pts[i][1] - 9}" text-anchor="middle" class="cv">${v.sc.total}</text><text x="${pts[i][0]}" y="${H - 8}" text-anchor="middle" class="cl">${i + 1}</text>`; });
    return s + '</svg>';
  }
  // batang per subtes untuk TO terakhir vs ambang
  function subBars(sc) {
    const P = { TWK: [65, 150], TIU: [80, 175], TKP: [166, 225] };
    return '<div class="sbars">' + Object.keys(P).map((k) => {
      const [pass, max] = P[k], v = sc[k];
      return `<div class="sbx" style="--c:${COL[k]}"><div class="sbl"><b>${k}</b><span>${v} / ${max}</span></div><div class="sbt"><i style="--w:${Math.round((v / max) * 100)}%"></i><u style="left:${Math.round((pass / max) * 100)}%"></u></div></div>`;
    }).join('') + '</div>';
  }

  // strip soal: tinggi = waktu, warna = benar/salah/kosong
  function qstrip(items) {
    const mx = Math.max(60, ...items.map((x) => x.t));
    return '<div class="qstrip">' + items.map((x, i) => `<button class="qs ${x.st}" data-r="${i}" style="--h:${Math.max(8, Math.round((x.t / mx) * 100))}%" title="Soal ${i + 1}: ${x.t} dtk"><i></i></button>`).join('') + '</div><div class="small muted qsleg"><span class="lg ok"></span>benar <span class="lg no"></span>salah <span class="lg em"></span>kosong · tinggi batang = lama mengerjakan · ketuk untuk pembahasan</div>';
  }

  // donat benar/salah/kosong
  function donut(parts, center, sub) {
    const R = 40, C = 2 * Math.PI * R, tot = parts.reduce((a, p) => a + p.v, 0) || 1;
    let off = 0, s = `<svg class="donut" viewBox="0 0 100 100" width="120" height="120">`;
    parts.forEach((p) => { const len = (p.v / tot) * C; s += `<circle cx="50" cy="50" r="${R}" class="dseg ${p.c}" stroke-dasharray="${len.toFixed(2)} ${(C - len).toFixed(2)}" stroke-dashoffset="${(-off).toFixed(2)}" transform="rotate(-90 50 50)"/>`; off += len; });
    return s + `<text x="50" y="50" class="dv">${esc(center)}</text><text x="50" y="64" class="dm">${esc(sub)}</text></svg>`;
  }

  // ---------- hidrasi elemen interaktif di dalam pembahasan ----------
  function hydrate(root) {
    (root || document).querySelectorAll('.gviz[data-g]').forEach(gridViz);
    (root || document).querySelectorAll('canvas.venn[data-v]').forEach(venn);
    (root || document).querySelectorAll('[data-count]').forEach(countUp);
  }
  function countUp(el) {
    const to = +el.dataset.count; if (!to || el.dataset.done) return; el.dataset.done = 1;
    const t0 = performance.now(), dur = 900;
    const step = (t) => { const p = Math.max(0, Math.min(1, (t - t0) / dur)); el.textContent = Math.round(to * (1 - Math.pow(1 - p, 3))); if (p < 1) requestAnimationFrame(step); };
    requestAnimationFrame(step);
  }
  function gridViz(el) {
    if (el.dataset.done) return; el.dataset.done = 1;
    const g = JSON.parse(decodeURIComponent(el.dataset.g));
    const n = g.N.length; let i = 0, timer = null;
    el.innerHTML = `<div class="gvh"><b>Papan kemungkinan</b><span class="gvn"></span></div><div class="gvt"></div><div class="gvg" style="grid-template-columns:minmax(58px,auto) repeat(${n},1fr)"></div><div class="gvseat"></div><div class="gvc"><button class="btn sm" data-a="first" aria-label="Ke awal">⏮</button><button class="btn sm" data-a="prev" aria-label="Langkah sebelumnya">‹</button><button class="btn sm pri" data-a="play">▶ Putar</button><button class="btn sm" data-a="next" aria-label="Langkah berikutnya">›</button><button class="btn sm" data-a="last" aria-label="Ke akhir">⏭</button></div>`;
    const grid = el.querySelector('.gvg'), txt = el.querySelector('.gvt'), num = el.querySelector('.gvn'), seat = el.querySelector('.gvseat');
    const draw = () => {
      const cur = g.st[i].d, prev = i ? g.st[i - 1].d : cur;
      let h = '<span></span>' + g.pl.map((p) => `<span class="gph">${esc(p)}</span>`).join('');
      g.N.forEach((nm, v) => {
        const cnt = cur[v].toString(2).split('1').length - 1;
        h += `<span class="gpn${cnt === 1 ? ' fx' : ''}">${esc(nm)}</span>`;
        for (let k = 0; k < n; k++) {
          const on = (cur[v] >> k) & 1, was = (prev[v] >> k) & 1;
          const cls = !on ? (was ? 'x new' : 'x') : cnt === 1 ? 'fix' + ((prev[v] !== cur[v]) ? ' new' : '') : 'ok';
          h += `<span class="gc ${cls}">${!on ? '✕' : cnt === 1 ? '●' : ''}</span>`;
        }
      });
      grid.innerHTML = h;
      txt.innerHTML = g.st[i].t;
      num.textContent = `Langkah ${i + 1} dari ${g.st.length}`;
      const seats = []; g.N.forEach((nm, v) => { const b = cur[v]; if (b && !(b & (b - 1))) seats[Math.log2(b)] = nm; });
      seat.innerHTML = g.pl.map((p, k) => `<div class="${seats[k] ? 'on' : ''}"><small>${esc(p)}</small><b>${seats[k] ? esc(seats[k]) : '?'}</b></div>`).join('');
    };
    const stop = () => { if (timer) clearInterval(timer); timer = null; el.querySelector('[data-a=play]').textContent = '▶ Putar'; };
    el.querySelector('.gvc').onclick = (e) => {
      const a = e.target.closest('button') && e.target.closest('button').dataset.a; if (!a) return;
      if (a === 'play') { if (timer) return stop(); if (i >= g.st.length - 1) i = 0; e.target.textContent = '⏸ Jeda'; timer = setInterval(() => { if (i >= g.st.length - 1) return stop(); i++; draw(); }, 1300); draw(); return; }
      stop();
      if (a === 'first') i = 0; if (a === 'last') i = g.st.length - 1; if (a === 'prev') i = Math.max(0, i - 1); if (a === 'next') i = Math.min(g.st.length - 1, i + 1);
      draw();
    };
    draw();
  }
  function venn(cv) {
    if (cv.dataset.done) return; cv.dataset.done = 1;
    const v = JSON.parse(decodeURIComponent(cv.dataset.v));
    const dpr = window.devicePixelRatio || 1, W = 320, H = 250;
    cv.width = W * dpr; cv.height = H * dpr; cv.style.width = '100%'; cv.style.maxWidth = W + 'px';
    const c = cv.getContext('2d'); if (!c) return; c.scale(dpr, dpr);
    const cs = getComputedStyle(document.documentElement);
    const col = (n, d) => (cs.getPropertyValue(n) || d).trim() || d;
    const C = [[118, 96], [160, 168], [202, 96]], R = 70; // 0=S kiri atas, 1=M bawah, 2=P kanan atas
    const cols = [col('--twk', '#e11d48'), col('--tiu', '#4f46e5'), col('--tkp', '#059669')];
    const sum = {};
    for (let y = 0; y < H; y += 2) for (let x = 0; x < W; x += 2) {
      let rg = 0; C.forEach(([cx, cy], t) => { if ((x - cx) ** 2 + (y - cy) ** 2 <= R * R) rg |= 1 << t; });
      if (!rg) continue;
      const s = sum[rg] || (sum[rg] = [0, 0, 0]); s[0] += x; s[1] += y; s[2]++;
      if (v.sh.includes(rg)) { c.fillStyle = 'rgba(120,128,140,.42)'; c.fillRect(x, y, 2, 2); }
    }
    C.forEach(([cx, cy], t) => { c.beginPath(); c.arc(cx, cy, R, 0, 2 * Math.PI); c.lineWidth = 2.5; c.strokeStyle = cols[t]; c.stroke(); });
    c.font = '600 12px system-ui, sans-serif'; c.textAlign = 'center';
    const lab = (s) => (s.length > 22 ? s.slice(0, 21) + '…' : s);
    c.fillStyle = cols[0]; c.fillText(lab(v.t[0]), 88, 16);
    c.fillStyle = cols[2]; c.fillText(lab(v.t[2]), 232, 16);
    c.fillStyle = cols[1]; c.fillText(lab(v.t[1]), 160, 246);
    c.fillStyle = col('--tx', '#111');
    v.x.forEach((cand) => {
      cand.forEach((rg) => {
        const s = sum[rg]; if (!s) return;
        const x = s[0] / s[2], y = s[1] / s[2];
        c.font = '800 20px system-ui, sans-serif'; c.fillStyle = cand.length === 1 ? col('--tx', '#111') : '#d97706';
        c.fillText(cand.length === 1 ? '×' : '×?', x, y + 7);
      });
    });
  }

  window.VIZ = { ring, radar, heat, toChart, subBars, qstrip, donut, hydrate, COL };
})();
