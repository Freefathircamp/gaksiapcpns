/* Ruang ujian 3D: WebGL polos tanpa pustaka, dimuat setelah viz.js, gayanya di ruang.css.
   VIZ.ruangHidup(el, {orang, saya, no, ringkas, onPilih, onHilang}) -> {hentikan, pilih, baru}
     no = nomor ruang (12 kursi, 3 kolom x 4 baris). ringkas = 2 baris teramai saja.
     Tanpa WebGL, wadahnya diisi daftar nama yang sama-sama bisa diketuk.
   VIZ.gaya(i) = potret satu gaya, VIZ.GAYA = namanya, VIZ.ruangTab(jumlah, aktif) = pilihan ruang. */
(function () {
  'use strict';
  const { sin, cos, tan, PI, min, max, abs, hypot, floor, round } = Math;
  const GAYA = ['Rambut pendek', 'Hijab', 'Rambut panjang', 'Kuncir kuda', 'Rambut keriting', 'Cepol'], ISI = 12;
  const esc = (t) => String(t).replace(/[&<>"']/g, (c) => '&#' + c.charCodeAt(0) + ';');
  const ket = (q) => (q.online ? (q.hari ? `${q.hari} soal hari ini` : 'belum mulai hari ini') : q.sisa >= 5 ? 'baru saja istirahat' : `lagi pergi, sisa ${q.sisa} hari`);
  const hex = (h) => [1, 3, 5].map((i) => parseInt(h.substr(i, 2), 16) / 255);
  const jepit = (x, a, b) => max(a, min(b, x));

  // ---------- matriks kecil (kolom dulu) ----------
  const kali = (a, b) => { const o = new Float32Array(16); for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) o[c * 4 + r] = a[r] * b[c * 4] + a[4 + r] * b[c * 4 + 1] + a[8 + r] * b[c * 4 + 2] + a[12 + r] * b[c * 4 + 3]; return o; };
  const taruh = (x, y, z, ry, s) => { const c = cos(ry || 0), n = sin(ry || 0), k = s == null ? 1 : s; return new Float32Array([c * k, 0, -n * k, 0, 0, k, 0, 0, n * k, 0, c * k, 0, x, y, z, 1]); };
  const putarX = (a) => { const c = cos(a), n = sin(a); return new Float32Array([1, 0, 0, 0, 0, c, n, 0, 0, -n, c, 0, 0, 0, 0, 1]); };
  const putarZ = (a) => { const c = cos(a), n = sin(a); return new Float32Array([c, n, 0, 0, -n, c, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]); };

  // ---------- pembuat bentuk ----------
  function Bentuk() {
    const p = [], n = [], w = [], u = [], ix = []; let e = 0; // e = seberapa menyala sendiri
    const titik = (P, N, C, a, uv) => { p.push(...P); n.push(...N); w.push(C[0], C[1], C[2], a == null ? 1 : a); u.push(uv ? uv[0] : -1, uv ? uv[1] : 0, e); return p.length / 3 - 1; };
    const o = {
      nyala(x) { e = x; return o; },
      bola(c, r, warna, sg) { // r = angka atau [rx,ry,rz]
        const R = r.length ? r : [r, r, r], C = hex(warna), S = sg || 18, T = round(S * 0.7), d = p.length / 3;
        for (let i = 0; i <= T; i++) for (let j = 0; j <= S; j++) { const a = i / T * PI, b = j / S * 2 * PI, x = sin(a) * cos(b), y = cos(a), z = sin(a) * sin(b), l = hypot(x / R[0], y / R[1], z / R[2]); titik([c[0] + x * R[0], c[1] + y * R[1], c[2] + z * R[2]], [x / R[0] / l, y / R[1] / l, z / R[2] / l], C); }
        for (let i = 0; i < T; i++) for (let j = 0; j < S; j++) { const a = d + i * (S + 1) + j, b = a + S + 1; ix.push(a, a + 1, b, b, a + 1, b + 1); }
        return o;
      },
      bubut(c, prof, warna, pipih) { // prof = [[jari, tinggi], ...] dari bawah ke atas
        const C = hex(warna), S = 22, d = p.length / 3, q = pipih || 1;
        prof.forEach(([r, y], i) => { const a = prof[max(0, i - 1)], b = prof[min(prof.length - 1, i + 1)], dy = b[1] - a[1], dr = b[0] - a[0], l = hypot(dy, dr) || 1; for (let j = 0; j <= S; j++) { const t = j / S * 2 * PI; titik([c[0] + cos(t) * r, c[1] + y, c[2] + sin(t) * r * q], [cos(t) * dy / l, -dr / l, sin(t) * dy / l], C); } });
        for (let i = 0; i < prof.length - 1; i++) for (let j = 0; j < S; j++) { const a = d + i * (S + 1) + j, b = a + S + 1; ix.push(a, b, a + 1, b, b + 1, a + 1); }
        return o;
      },
      kotak(c, s, r, warna) { // kotak bersudut tumpul
        const C = hex(warna), h = s.map((x) => x / 2), R = min(r, ...h.map((x) => x * 0.999)), t = h.map((k) => [-k, -k + R * 0.3, -k + R, k - R, k - R * 0.3, k]);
        for (let ax = 0; ax < 3; ax++) for (const sg of [-1, 1]) {
          const U = (ax + 1) % 3, V = (ax + 2) % 3, d = p.length / 3;
          for (let i = 0; i < 6; i++) for (let j = 0; j < 6; j++) { const q = []; q[ax] = sg * h[ax]; q[U] = t[U][i]; q[V] = t[V][j]; const k = q.map((x, m) => jepit(x, -(h[m] - R), h[m] - R)), v = q.map((x, m) => x - k[m]), l = hypot(...v) || 1; titik(q.map((x, m) => c[m] + k[m] + v[m] / l * R), v.map((x) => x / l), C); }
          for (let i = 0; i < 5; i++) for (let j = 0; j < 5; j++) { const a = d + i * 6 + j, b = a + 6; if (sg > 0) ix.push(a, b, a + 1, b, b + 1, a + 1); else ix.push(a, a + 1, b, b, a + 1, b + 1); }
        }
        return o;
      },
      batang(a, b, r, warna) { // batang berujung bulat dari a ke b
        const C = hex(warna), D = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], L = hypot(...D) || 1, z = D.map((x) => x / L), t = abs(z[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0];
        const X = [t[1] * z[2] - t[2] * z[1], t[2] * z[0] - t[0] * z[2], t[0] * z[1] - t[1] * z[0]], lx = hypot(...X); X.forEach((v, i) => { X[i] = v / lx; });
        const Y = [z[1] * X[2] - z[2] * X[1], z[2] * X[0] - z[0] * X[2], z[0] * X[1] - z[1] * X[0]], S = 12, d = p.length / 3, ring = [];
        for (let i = 0; i <= 4; i++) ring.push([a, -cos(i / 4 * PI / 2), sin(i / 4 * PI / 2)]);
        for (let i = 0; i <= 4; i++) ring.push([b, sin(i / 4 * PI / 2), cos(i / 4 * PI / 2)]);
        ring.forEach(([o0, k, q]) => { for (let j = 0; j <= S; j++) { const h = j / S * 2 * PI, N = [0, 1, 2].map((m) => X[m] * cos(h) * q + Y[m] * sin(h) * q + z[m] * k); titik(N.map((v, m) => o0[m] + v * r), N, C); } });
        for (let i = 0; i < ring.length - 1; i++) for (let j = 0; j < S; j++) { const q = d + i * (S + 1) + j, s = q + S + 1; ix.push(q, q + 1, s, s, q + 1, s + 1); }
        return o;
      },
      bidang(c, w0, h0, uv, warna) { // tegak menghadap +z, bergambar dari atlas
        const C = hex(warna || '#ffffff'), d = p.length / 3, a = w0 / 2, b = h0 / 2;
        [[-a, -b, 0, 1], [a, -b, 1, 1], [a, b, 1, 0], [-a, b, 0, 0]].forEach(([x, y, s, t]) => titik([c[0] + x, c[1] + y, c[2]], [0, 0, 1], C, 1, uv && [uv[0] + s * uv[2], uv[1] + t * uv[3]]));
        ix.push(d, d + 1, d + 2, d, d + 2, d + 3); return o;
      },
      segi(q, warna) { // bidang datar terlipat, sisi depannya menghadap -z
        const C = hex(warna), d = p.length / 3, a = q[0], b = q[1], c = q[2], u = b.map((v, i) => v - a[i]), v = c.map((x, i) => x - a[i]);
        let N = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]; const l = (hypot(...N) || 1) * (N[2] > 0 ? -1 : 1); N = N.map((x) => x / l);
        q.forEach((t) => titik(t, N, C)); for (let i = 1; i < q.length - 1; i++) ix.push(d, d + i, d + i + 1); return o;
      },
      noda(c, rx, rz, warna, a, isi) { // lingkaran lembut di lantai: bayangan atau cahaya
        const C = hex(warna), S = 28, d = titik(c, [0, 1, 0], C, a), m = isi || 0;
        for (let j = 0; j <= S; j++) { const t = j / S * 2 * PI; titik([c[0] + cos(t) * rx * m, c[1], c[2] + sin(t) * rz * m], [0, 1, 0], C, a); titik([c[0] + cos(t) * rx, c[1], c[2] + sin(t) * rz], [0, 1, 0], C, 0); }
        for (let j = 0; j < S; j++) { const q = d + 1 + j * 2; ix.push(d, q + 2, q, q, q + 2, q + 1, q + 1, q + 2, q + 3); }
        return o;
      },
      petak(q, warna, a) { const C = hex(warna), d = p.length / 3; q.forEach((v) => titik([v[0], 0.01, v[1]], [0, 1, 0], C, a)); ix.push(d, d + 1, d + 2, d, d + 2, d + 3); return o; },
      hasil: () => ({ p, n, w, u, ix }),
    };
    return o;
  }

  const VS = 'attribute vec3 p,n;attribute vec4 w;attribute vec3 u;uniform mat4 VP,M;varying vec4 c;varying vec3 t,g;varying vec3 q;void main(){vec4 a=M*vec4(p,1.);gl_Position=VP*a;c=w;t=u;g=mat3(M[0].xyz,M[1].xyz,M[2].xyz)*n;q=a.xyz;}';
  const FS = 'precision mediump float;varying vec4 c;varying vec3 t,g,q;uniform sampler2D A;uniform float G,K;void main(){vec3 n=normalize(g);float s=dot(n,normalize(vec3(-.45,.85,.55)))*.5+.5;vec3 b=c.rgb;if(t.x>=0.)b=texture2D(A,t.xy).rgb;vec3 siang=b*mix(vec3(.62,.70,.80),vec3(1.06,1.04,1.),smoothstep(.12,.92,s));float m=max(0.,-n.z)*.5+max(0.,n.y)*.12;vec3 malam=b*(mix(vec3(.24,.29,.36),vec3(.62,.70,.79),smoothstep(.1,.95,s))+vec3(.35,.6,.8)*m);vec3 o=mix(mix(siang,malam,G),b,t.z);gl_FragColor=vec4(o*c.a*K,c.a*K);}';

  const KULIT = ['#F0C5A0', '#DDA57C', '#C68B62'], RB = ['#22313B', '#3B2A22', '#22313B'];
  const X = (i) => (i % 3 - 1) * 2.15;

  // orang mainan: kepala besar, mata dua titik. Menghadap -z (ke meja)
  function orang(g, k) {
    const b = Bentuk(), kl = KULIT[k % 3], r = RB[k % 3], y = 1.36;
    b.bubut([0, 0.56, 0], [[0.02, 0], [0.24, 0.01], [0.29, 0.08], [0.3, 0.2], [0.27, 0.36], [0.2, 0.47], [0.1, 0.53], [0.02, 0.54]], '#FBFDFE', 0.82);
    b.bola([0, y, 0], [0.35, 0.33, 0.34], kl, 24);
    if (g === 1) {
      b.bola([0, y + 0.02, 0.055], [0.385, 0.375, 0.365], '#3E8FBA', 26).bubut([0, 0.86, 0.02], [[0.36, 0], [0.37, 0.03], [0.33, 0.14], [0.27, 0.26], [0.26, 0.36]], '#3E8FBA', 0.92);
    } else {
      b.bola([-0.345, y - 0.03, 0.01], 0.06, kl, 10).bola([0.345, y - 0.03, 0.01], 0.06, kl, 10);
      if (g === 4) [[0, 0.3, 0.02], [-0.2, 0.24, 0], [0.2, 0.24, 0], [-0.29, 0.1, 0.12], [0.29, 0.1, 0.12], [-0.14, 0.26, 0.2], [0.14, 0.26, 0.2], [0, 0.12, 0.29], [-0.2, 0.02, 0.25], [0.2, 0.02, 0.25], [0, -0.06, 0.28], [-0.1, 0.27, -0.16], [0.11, 0.27, -0.16]].forEach((q) => b.bola([q[0], y + q[1], q[2]], 0.145, '#4A3226', 12));
      else b.bola([0, y + 0.055, 0.055], [0.375, 0.345, 0.355], r, 26);
      if (g === 2) b.kotak([0, y - 0.2, 0.22], [0.6, 0.62, 0.24], 0.12, r).bola([-0.3, y - 0.12, 0.06], [0.09, 0.3, 0.13], r, 12).bola([0.3, y - 0.12, 0.06], [0.09, 0.3, 0.13], r, 12);
      if (g === 3) b.bola([0, y + 0.16, 0.42], 0.075, '#6FC4F0', 12).bola([0, y - 0.04, 0.52], [0.115, 0.25, 0.115], r, 14);
      if (g === 5) b.bola([0, y + 0.42, 0.06], 0.155, r, 16).bubut([0, y + 0.31, 0.06], [[0.1, 0], [0.12, 0.025], [0.1, 0.05]], '#6FC4F0');
    }
    b.bola([-0.12, y - 0.035, -0.325], [0.034, 0.044, 0.025], '#1B2A34', 10).bola([0.12, y - 0.035, -0.325], [0.034, 0.044, 0.025], '#1B2A34', 10);
    b.bola([-0.2, y - 0.11, -0.283], [0.045, 0.028, 0.02], '#EFA08C', 10).bola([0.2, y - 0.11, -0.283], [0.045, 0.028, 0.02], '#EFA08C', 10);
    return b.hasil();
  }
  const kakiDuduk = () => Bentuk().batang([-0.13, 0.55, -0.05], [-0.14, 0.53, -0.38], 0.095, '#24465C').batang([0.13, 0.55, -0.05], [0.14, 0.53, -0.38], 0.095, '#24465C').batang([-0.14, 0.5, -0.4], [-0.14, 0.16, -0.4], 0.075, '#24465C').batang([0.14, 0.5, -0.4], [0.14, 0.16, -0.4], 0.075, '#24465C').bola([-0.14, 0.08, -0.44], [0.09, 0.075, 0.14], '#F4F8FA', 12).bola([0.14, 0.08, -0.44], [0.09, 0.075, 0.14], '#F4F8FA', 12).hasil();
  const kakiJalan = () => Bentuk().batang([0, 0, 0], [0, -0.42, 0], 0.088, '#24465C').bola([0, -0.51, -0.05], [0.09, 0.075, 0.14], '#F4F8FA', 12).hasil();
  // lengan berporos di bahu, terulur ke depan
  const lengan = (k, s) => Bentuk().batang([0, 0, 0], [s * 0.03, -0.13, -0.2], 0.082, '#FBFDFE').batang([s * 0.03, -0.13, -0.2], [s * -0.05, -0.12, -0.42], 0.075, '#FBFDFE').bola([s * -0.055, -0.12, -0.5], 0.078, KULIT[k % 3], 12).hasil();
  function kursi(w) { return Bentuk().kotak([0, 0.48, 0], [0.62, 0.11, 0.58], 0.05, w).kotak([0, 0.83, 0.33], [0.56, 0.42, 0.1], 0.05, w).batang([0, 0.5, 0.3], [0, 0.7, 0.35], 0.035, '#5F7F91').batang([0, 0.1, 0], [0, 0.45, 0], 0.045, '#5F7F91').bubut([0, 0, 0], [[0.3, 0.02], [0.31, 0.05], [0.28, 0.08], [0.02, 0.1]], '#5F7F91').hasil(); }

  function mesin(gl) {
    const pr = gl.createProgram();
    [[gl.VERTEX_SHADER, VS], [gl.FRAGMENT_SHADER, FS]].forEach(([t, s]) => { const h = gl.createShader(t); gl.shaderSource(h, s); gl.compileShader(h); if (!gl.getShaderParameter(h, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(h)); gl.attachShader(pr, h); });
    gl.linkProgram(pr); gl.useProgram(pr);
    const L = (n) => gl.getUniformLocation(pr, n), uVP = L('VP'), uM = L('M'), uG = L('G'), uK = L('K'), at = ['p', 'n', 'w', 'u'].map((n) => gl.getAttribLocation(pr, n));
    const buat = (d) => { const b = [d.p, d.n, d.w, d.u].map((a) => { const q = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, q); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(a), gl.STATIC_DRAW); return q; }), i = gl.createBuffer(); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, i); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(d.ix), gl.STATIC_DRAW); return { b, i, n: d.ix.length }; };
    const buang = (m) => { if (m) { m.b.forEach((x) => gl.deleteBuffer(x)); gl.deleteBuffer(m.i); } };
    const gambar = (m, M, k) => { if (!m) return; m.b.forEach((b, i) => { gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.enableVertexAttribArray(at[i]); gl.vertexAttribPointer(at[i], [3, 3, 4, 3][i], gl.FLOAT, false, 0, 0); }); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, m.i); gl.uniformMatrix4fv(uM, false, M); gl.uniform1f(uK, k == null ? 1 : k); gl.drawElements(gl.TRIANGLES, m.n, gl.UNSIGNED_SHORT, 0); };
    gl.enable(gl.DEPTH_TEST); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    return { buat, buang, gambar, uVP, uG };
  }

  function hidupkan(el, o) {
    const N = o.baris, U = (4 - N) * 1.475, Z = (i) => (floor(i / 3) - (N - 1) / 2) * 2.95 + 0.5; // U = seberapa dinding depan dan belakang maju
  // jalur dari pintu ke kursi, lewat lorong antar meja
  const PINTU = [-4.15, 6.1 - U];
  function jalur(i) {
    const x = X(i), z = Z(i), a = i % 3 === 2 ? 1.075 : -1.075, T = [PINTU, [a, 6.1 - U], [a, z + 1], [x, z + 1], [x, z + 0.06]], L = [0]; for (let k = 1; k < T.length; k++) L.push(L[k - 1] + hypot(T[k][0] - T[k - 1][0], T[k][1] - T[k - 1][1])); const P = L[L.length - 1];
    return { P, di(m) { const s = m * P; let k = 1; while (k < T.length - 1 && L[k] < s) k++; const u = jepit((s - L[k - 1]) / (L[k] - L[k - 1] || 1), 0, 1), A = T[k - 1], B = T[k]; return [A[0] + (B[0] - A[0]) * u, A[1] + (B[1] - A[1]) * u, Math.atan2(-(B[0] - A[0]), -(B[1] - A[1]))]; } };
  }

    const cv = document.createElement('canvas'), gl = cv.getContext('webgl', { antialias: true, alpha: true, premultipliedAlpha: true }); if (!gl) return null;
    const diam = matchMedia('(prefers-reduced-motion: reduce)');
    el.classList.add('r3'); cv.setAttribute('aria-hidden', 'true'); el.append(cv);
    const lap = document.createElement('div'); lap.className = 'r3-lap'; el.append(lap);
    const bub = document.createElement('div'); bub.className = 'r3-bub'; bub.setAttribute('role', 'status'); el.append(bub);

    const M0 = mesin(gl), { buat, buang, gambar, uVP, uG } = M0;

    // angka di layar dan jam dinding digambar ke satu tekstur
    const ta = document.createElement('canvas'); ta.width = ta.height = 1024; const x2 = ta.getContext('2d'), tex = gl.createTexture(), sel = (i) => [(i % 4) / 4, floor(i / 4) / 4, 0.25, 0.25 * 0.7];
    const kini = () => { const d = o.jam != null ? o.jam : (Date.now() / 36e5 + 7) % 24; return ((d % 24) + 24) % 24; };
    function tekstur() {
      x2.textAlign = 'center'; x2.textBaseline = 'middle';
      D.forEach((d, i) => {
        const a = (i % 4) * 256, b = floor(i / 4) * 256, q = d.o; x2.fillStyle = q && q.online ? '#ffffff' : '#17384D'; x2.fillRect(a, b, 256, 180); if (!q) return;
        if (q.online) { x2.fillStyle = q.kursi === o.saya ? '#FF8A3D' : '#6FC4F0'; x2.fillRect(a, b, 256, 26); x2.fillStyle = '#0B5E85'; x2.font = '800 118px "Plus Jakarta Sans",system-ui,sans-serif'; x2.fillText(q.hari, a + 128, b + 108); }
        else for (let k = 0; k < 5; k++) { x2.fillStyle = k < q.sisa ? (q.sisa <= 2 ? '#FF8A3D' : '#8FC3DC') : '#2B5269'; x2.beginPath(); x2.arc(a + 48 + k * 40, b + 90, 13, 0, 7); x2.fill(); }
      });
      const on = D.filter((d) => d.o && d.o.online), jml = D.reduce((t, d) => t + (d.o ? d.o.hari : 0), 0); x2.fillStyle = '#0B3B58'; x2.fillRect(256, 768, 768, 256); x2.fillStyle = '#6FC4F0'; x2.fillRect(256, 1004, 768, 20);
      x2.textAlign = 'left'; x2.fillStyle = '#ffffff'; x2.font = '800 104px "Plus Jakarta Sans",system-ui,sans-serif'; x2.fillText(on.length + ' belajar', 300, 846); x2.fillStyle = '#BFE3F2'; x2.font = '700 66px "Plus Jakarta Sans",system-ui,sans-serif'; x2.fillText(jml + ' soal hari ini', 302, 944);
      const h = kini(), a = 0, b = 768; x2.fillStyle = G ? '#D9E8EF' : '#ffffff'; x2.fillRect(a, b, 256, 256); x2.strokeStyle = '#0C2230'; x2.lineCap = 'round';
      const jr = (s, r, w) => { x2.lineWidth = w; x2.beginPath(); x2.moveTo(a + 128, b + 128); x2.lineTo(a + 128 + sin(s * 2 * PI) * r, b + 128 - cos(s * 2 * PI) * r); x2.stroke(); }; jr(h / 12, 50, 15); jr(h % 1, 84, 10);
      gl.bindTexture(gl.TEXTURE_2D, tex); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, ta); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    }

    // ---------- keadaan ----------
    const D = Array.from({ length: N * 3 }, (_, i) => ({ i, jl: jalur(i), arah: null, o: null, ada: 0, muncul: 0, putar: 0, tuju: 0, ketik: 0, lambai: 0 }));
    let menit = -1, jamLalu = -1, kiri = null, kanan = null, daun1 = 0, mx = 0, G = document.documentElement.dataset.tema === 'gelap' ? 1 : 0, ruangan = null, noda = null, pilih = 0, yaw = -0.1, yawT = -0.1, zum = 0, fokus = [0, 0, 0], laju = 0, W = 1, H = 1, VP = null, raf = 0, lalu = 0, tampak = true, mati = false, ketikT = 0;
    const milik = { biasa: buat(kursi('#4F8CAB')), aku: buat(kursi('#FF8A3D')), pergi: buat(kursi('#9DB9C6')), duduk: buat(kakiDuduk()), jalan: buat(kakiJalan()), pintu: buat(Bentuk().kotak([0, 1.06, 0.56], [0.08, 2.08, 1.1], 0.025, '#0B6A94').kotak([0, 1.5, 0.56], [0.1, 0.66, 0.5], 0.02, '#BFE3F2').bola([0.09, 1.02, 0.98], 0.055, '#F4F8FA', 10).hasil()) };

    function bangun() {
      buang(ruangan); buang(noda);
      const b = Bentuk(), s = Bentuk(), lt = G ? '#234A60' : '#DCE8ED';
      const dd = G ? '#2C586F' : '#F3F8FA', ds = G ? '#264E65' : '#E6F0F4', lis = '#0B5E85', ky = G ? '#6E5A48' : '#D9B48C', kt = G ? '#5B4A3C' : '#C49A6C', h = kini(), malam = h < 5.5 || h >= 18.2, langit = malam ? '#12344B' : h < 9 ? '#BFE3F2' : h < 16 ? '#8ED0F0' : '#F5C9A0';
      buang(kiri); buang(kanan); const ki = Bentuk(), kn = Bentuk();
      b.kotak([0, -0.15, 0.4], [7.6, 0.3, 13.4 - 2 * U], 0.1, lt);
      // dinding depan: layar info, jam, bendera, tanaman, lemari berkas
      b.kotak([0, 1.35, -6.3 + U], [7.6, 3, 0.2], 0.05, dd).kotak([0, 0.13, -6.18 + U], [7.4, 0.26, 0.06], 0.02, lis);
      b.kotak([-0.25, 1.72, -6.17 + U], [3.7, 1.32, 0.1], 0.05, '#1D3B4D').nyala(0.9).bidang([-0.25, 1.72, -6.11 + U], 3.54, 1.18, [0.25, 0.75, 0.75, 0.25]);
      b.nyala(0.6).bola([2.7, 1.85, -6.17 + U], [0.5, 0.5, 0.06], lis, 28).bola([2.7, 1.85, -6.14 + U], [0.43, 0.43, 0.05], G ? '#D9E8EF' : '#ffffff', 28).bidang([2.7, 1.85, -6.075 + U], 0.56, 0.56, [0.01, 0.76, 0.23, 0.23]).nyala(0);
      b.batang([-3.2, 0.05, -5.75 + U], [-3.2, 2.1, -5.75 + U], 0.03, kt).bubut([-3.2, 0, -5.75 + U], [[0.2, 0], [0.2, 0.05], [0.05, 0.09]], kt).bola([-3.2, 2.14, -5.75 + U], 0.055, '#F0C24B', 10).kotak([-2.88, 1.86, -5.75 + U], [0.6, 0.2, 0.035], 0.015, '#D63A3A').kotak([-2.88, 1.66, -5.75 + U], [0.6, 0.2, 0.035], 0.015, '#ffffff');
      b.kotak([2.2, 0.42, -5.9 + U], [1.5, 0.84, 0.5], 0.04, G ? '#557A8E' : '#C5D8E1').kotak([1.83, 0.42, -5.64 + U], [0.68, 0.68, 0.04], 0.015, G ? '#648A9E' : '#DCE9EF').kotak([2.57, 0.42, -5.64 + U], [0.68, 0.68, 0.04], 0.015, G ? '#648A9E' : '#DCE9EF');
      [['#0B6A94', 0.3], ['#6FC4F0', 0.26], ['#FF8A3D', 0.31], ['#F4F8FA', 0.27], ['#0B6A94', 0.29]].forEach(([w, t], k) => b.kotak([1.68 + k * 0.11, 0.84 + t / 2, -5.9 + U], [0.09, t, 0.26], 0.012, w));
      const daun = (x, z, k) => { b.bubut([x, 0, z], [[0.02, 0.01], [0.17 * k, 0.01], [0.23 * k, 0.36 * k], [0.2 * k, 0.36 * k], [0.02, 0.33 * k]], '#F4F8FA'); for (let q = 0; q < 7; q++) { const t = q / 7 * 6.28, r = (q % 2 ? 0.3 : 0.2) * k, y = (q % 2 ? 0.72 : 0.95) * k; b.batang([x, 0.32 * k, z], [x + cos(t) * r * 0.7, y - 0.1 * k, z + sin(t) * r * 0.7], 0.016, '#3E7D5E').bola([x + cos(t) * r, y, z + sin(t) * r], [0.13 * k, 0.17 * k, 0.13 * k], q % 2 ? '#4F9A74' : '#3F8765', 10); } };
      daun(3.35, -5.8 + U, 1); daun(-3.35, 4.7 - U, 0.95);
      // belakang: rak tas, galon, tempat sampah, keset
      b.kotak([1.5, 0.06, 6.72 - U], [3.1, 0.07, 0.42], 0.02, ky).kotak([1.5, 0.52, 6.72 - U], [3.1, 0.06, 0.42], 0.02, ky); [0, 1, 2, 3, 4].forEach((k) => b.kotak([-0.02 + k * 0.76, 0.28, 6.72 - U], [0.06, 0.5, 0.42], 0.015, ky));
      [['#0B6A94', 0.36], ['#FF8A3D', 1.12], ['#24465C', 2.64]].forEach(([w, x]) => b.kotak([x, 0.27, 6.7 - U], [0.46, 0.38, 0.32], 0.09, w).kotak([x, 0.2, 6.9 - U], [0.3, 0.17, 0.06], 0.025, w));
      b.kotak([1.1, 0.64, 6.7 - U], [0.34, 0.18, 0.26], 0.04, '#6FC4F0');
      b.kotak([3.4, 0.45, 5.2 - U], [0.4, 0.9, 0.4], 0.05, '#F4F8FA').kotak([3.19, 0.62, 5.2 - U], [0.03, 0.2, 0.28], 0.01, '#1D3B4D').bubut([3.4, 0.9, 5.2 - U], [[0.09, 0], [0.18, 0.08], [0.18, 0.42], [0.15, 0.47], [0.02, 0.48]], '#6FC4F0');
      b.bubut([-3.42, 0, 3.95 - U], [[0.02, 0.01], [0.15, 0.01], [0.19, 0.44], [0.16, 0.44], [0.13, 0.05]], '#4F7387');
      b.kotak([-3.05, 0.01, 6.1 - U], [0.8, 0.035, 1.05], 0.015, G ? '#8A6A4E' : '#C8A27A');
      // dinding kiri: pintu dan papan pengumuman
      const wx = -3.75; ki.kotak([wx, 1.35, -0.4], [0.14, 3, 11.8 - 2 * U], 0.04, ds).kotak([wx, 2.5, 6.1 - U], [0.14, 0.7, 1.24], 0.04, ds).kotak([wx, 1.35, 6.9 - U], [0.14, 3, 0.4], 0.04, ds).kotak([wx + 0.08, 0.13, -0.4], [0.05, 0.26, 11.7 - 2 * U], 0.02, lis);
      ki.kotak([wx + 0.02, 1.08, 5.5 - U], [0.2, 2.16, 0.08], 0.02, '#ffffff').kotak([wx + 0.02, 1.08, 6.7 - U], [0.2, 2.16, 0.08], 0.02, '#ffffff').kotak([wx + 0.02, 2.17, 6.1 - U], [0.2, 0.08, 1.28], 0.02, '#ffffff');
      ki.kotak([wx + 0.1, 1.65, 0.4 - U * 0.3], [0.06, 1.1, 2.3], 0.025, kt); [['#ffffff', -0.35, 1.8, 0.5], ['#BFE3F2', 0.25, 1.62, 0.62], ['#ffffff', 0.85, 1.86, 0.42], ['#FFD9BF', 0.95, 1.38, 0.34], ['#ffffff', -0.3, 1.3, 0.34]].forEach(([w, z, y, t]) => ki.kotak([wx + 0.145, y, z - U * 0.3], [0.02, t, 0.42], 0.006, w));
      // dinding kanan: dua jendela dan AC. Langitnya mengikuti jam WIB
      const wk = 3.75, jd = N > 2 ? [-2.6, 2.3] : [0.3]; kn.kotak([wk, 1.35, 0.4], [0.14, 3, 13.4 - 2 * U], 0.04, ds).kotak([wk - 0.08, 0.13, 0.4], [0.05, 0.26, 13.2 - 2 * U], 0.02, lis);
      jd.forEach((z) => { kn.kotak([wk - 0.07, 1.6, z], [0.1, 1.5, 2.7], 0.03, '#ffffff').nyala(malam ? 0.6 : 0.9); [-0.64, 0.64].forEach((q) => kn.kotak([wk - 0.11, 1.6, z + q], [0.06, 1.28, 1.16], 0.015, langit)); kn.nyala(0).kotak([wk - 0.16, 0.86, z], [0.26, 0.06, 2.8], 0.02, '#ffffff'); [-1.42, 1.42].forEach((q) => kn.kotak([wk - 0.17, 1.62, z + q], [0.12, 1.62, 0.34], 0.05, G ? '#4B8CAE' : '#9CCDE4')); });
      kn.nyala(0.9).bola([wk - 0.14, malam || (h > 9 && h < 16) ? 1.95 : 1.35, jd[jd.length - 1] - 0.5], [0.02, 0.17, 0.17], malam ? '#F4F1DC' : '#ffffff', 18).nyala(0);
      if (N > 2) kn.kotak([wk - 0.22, 2.42, -0.15], [0.34, 0.42, 1.35], 0.09, '#ffffff').kotak([wk - 0.4, 2.29, -0.15], [0.03, 0.05, 1.1], 0.01, '#8FB1C2');
      if (!malam) jd.forEach((z) => [-0.64, 0.64].forEach((q) => { const k = h < 12 ? 0.9 : -0.9, a = z + q; s.petak([[3.5, a - 0.5], [1.5, a - 0.5 + k], [1.5, a + 0.5 + k], [3.5, a + 0.5]], h < 16 ? '#FFF6D8' : '#FFC890', G ? 0.1 : 0.5); }));
      kiri = buat(ki.hasil()); kanan = buat(kn.hasil());
      D.forEach((d) => {
        const x = X(d.i), z = Z(d.i), q = d.o;
        if (!q) { b.kotak([x, 0.004, z + 0.02], [1.15, 0.03, 1.3], 0.014, G ? '#235069' : '#CDDDE4'); return; }
        const on = q.online, mj = on ? '#FFFFFF' : G ? '#54788C' : '#C9D9E0', kk = on ? '#8FB1C2' : '#A9C0CB';
        b.kotak([x, 0.8, z - 0.72], [1.5, 0.09, 0.78], 0.04, mj); [[-0.66, -1.02], [0.66, -1.02], [-0.66, -0.42], [0.66, -0.42]].forEach(([a, c]) => b.batang([x + a, 0.04, z + c], [x + a, 0.76, z + c], 0.032, kk));
        b.batang([x, 0.85, z - 0.92], [x, 1.02, z - 0.92], 0.045, '#1D3B4D').kotak([x, 0.86, z - 0.9], [0.4, 0.03, 0.24], 0.014, '#1D3B4D').kotak([x, 1.33, z - 0.92], [1.02, 0.74, 0.08], 0.05, '#1D3B4D');
        b.nyala(on ? 1 : 0.35).bidang([x, 1.33, z - 0.872], 0.92, 0.645, sel(d.i)).nyala(0);
        if (on) b.kotak([x, 0.86, z - 0.52], [0.56, 0.03, 0.18], 0.014, '#BDD0DA').bubut([x + 0.52, 0.84, z - 0.6], [[0.065, 0], [0.075, 0.15], [0.06, 0.15], [0.055, 0.02]], d.i % 2 ? '#6FC4F0' : '#F2B7A0');
        s.noda([x, 0.012, z - 0.65], 1.05, 0.72, G ? '#03131E' : '#456B80', G ? 0.35 : 0.26, 0.45).noda([x, 0.014, z + 0.08], 0.52, 0.5, G ? '#03131E' : '#456B80', G ? 0.4 : 0.3, 0.35);
        if (G && on) s.noda([x, 0.018, z - 0.1], 1.25, 1.2, '#6FC4F0', 0.2, 0.1);
        if (q.kursi === o.saya) s.noda([x, 0.02, z], 1.12, 1.2, '#FF8A3D', 0.3, 0.72);
      });
      ruangan = buat(b.hasil()); const hs = s.hasil(); noda = hs.ix.length ? buat(hs) : null; tekstur();
    }

    // ---------- kamera ----------
    const F = tan(0.26), UJUNG = []; [-3.8, 3.8].forEach((x) => { UJUNG.push([x, 0, 7.1 - U], [x, -0.3, 7.1 - U], [x, 2.85, 7.1 - U], [x, 2.85, -6.4 + U]); });
    function pandang(a, r, t) {
      const c = cos(a), e = [t[0] + sin(yaw) * c * r, t[1] + sin(a) * r, t[2] + cos(yaw) * c * r], f = t.map((v, i) => (v - e[i]) / r), l = hypot(f[0], f[2]), s = [-f[2] / l, 0, f[0] / l];
      const u = [s[1] * f[2] - s[2] * f[1], s[2] * f[0] - s[0] * f[2], s[0] * f[1] - s[1] * f[0]], dt = (p, q) => p[0] * q[0] + p[1] * q[1] + p[2] * q[2], k = 1 / F, n = 1, j = 80;
      return kali(new Float32Array([k * H / W, 0, 0, 0, 0, k, 0, 0, 0, 0, (j + n) / (n - j), -1, 0, 0, 2 * j * n / (n - j), 0]), new Float32Array([s[0], u[0], -f[0], 0, s[1], u[1], -f[1], 0, s[2], u[2], -f[2], 0, -dt(s, e), -dt(u, e), dt(f, e), 1]));
    }
    const kotakan = (M) => { let a = 9, b = -9, c = 9, d = -9; UJUNG.forEach(([x, y, z]) => { const w = M[3] * x + M[7] * y + M[11] * z + M[15], p = (M[0] * x + M[4] * y + M[8] * z + M[12]) / w, q = (M[1] * x + M[5] * y + M[9] * z + M[13]) / w; a = min(a, p); b = max(b, p); c = min(c, q); d = max(d, q); }); return [a, b, c, d]; };
    function kamera() {
      const T = [0, 0.6, 0.4]; let r0 = 8, r1 = 60;
      for (let i = 0; i < 14; i++) { const r = (r0 + r1) / 2, [a, b, c, d] = kotakan(pandang(0.88, r, T)); if (b - a < 1.94 && d - c < 1.9) r1 = r; else r0 = r; }
      const m = pandang(0.88, r1, T), [a, b, c, d] = kotakan(m), z = zum, t = T.map((v, i) => v + ([fokus[0], 0.95, fokus[2] + 0.15][i] - v) * z);
      VP = pandang(0.88 - z * 0.4, r1 + (min(11.5, r1 * 0.5) - r1) * z, t);
      const ak = 0.88 - z * 0.4, rk = r1 + (min(11.5, r1 * 0.5) - r1) * z; mx = t[0] + sin(yaw) * cos(ak) * rk;
      const gx = -(a + b) / 2 * (1 - z), gy = -(c + d) / 2 * (1 - z); for (let i = 0; i < 4; i++) { VP[i * 4] += gx * VP[i * 4 + 3]; VP[i * 4 + 1] += gy * VP[i * 4 + 3]; }
    }
    const layar = (x, y, z) => { const w = VP[3] * x + VP[7] * y + VP[11] * z + VP[15]; return [((VP[0] * x + VP[4] * y + VP[8] * z + VP[12]) / w + 1) / 2 * W, (1 - (VP[1] * x + VP[5] * y + VP[9] * z + VP[13]) / w) / 2 * H]; };

    // ---------- label ----------
    const kembar = (q) => D.some((d) => d.o && d.o !== q && d.o.nama.split(' ')[0] === q.nama.split(' ')[0]);
    function label() {
      const f = document.activeElement && document.activeElement.dataset ? document.activeElement.dataset.r3 : 0;
      lap.innerHTML = ''; D.forEach((d) => { d.el = null; if (!d.o) return; const b = document.createElement('button'), q = d.o; b.type = 'button'; b.dataset.r3 = q.kursi; b.className = 'r3-nm' + (q.kursi === o.saya ? ' aku' : '') + (q.online ? '' : ' pergi'); b.textContent = q.kursi === o.saya ? 'Kamu' : q.nama.split(' ').slice(0, kembar(q) ? 3 : 1).join(' '); b.setAttribute('aria-label', `${q.nama}, kursi ${q.kursi}, ${ket(q)}`); b.setAttribute('aria-pressed', q.kursi === pilih); b.onclick = (e) => { if (e.detail === 0) setPilih(q.kursi === pilih ? 0 : q.kursi); }; lap.append(b); d.el = b; if (+f === q.kursi) b.focus({ preventScroll: true }); });
    }
    function setPilih(k) {
      const d = D.find((x) => x.o && x.o.kursi === k); pilih = d ? k : 0;
      D.forEach((x) => { x.tuju = d === x && x.o.online ? 1 : 0; if (x.el) x.el.setAttribute('aria-pressed', x === d); });
      if (d) { fokus = [X(d.i), 0, Z(d.i)]; bub.replaceChildren(Object.assign(document.createElement('b'), { textContent: d.o.nama }), document.createTextNode(ket(d.o))); d.lambai = d.o.online && !diam.matches ? 1 : 0; }
      bub.classList.toggle('on', !!d); if (o.onPilih) o.onPilih(pilih); jalan();
    }

    // ---------- gambar ----------
    function gambarSemua(t) {
      const dp = min(2, devicePixelRatio || 1); if (cv.width !== round(W * dp) || cv.height !== round(H * dp)) { cv.width = round(W * dp); cv.height = round(H * dp); }
      gl.viewport(0, 0, cv.width, cv.height); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); kamera(); gl.uniformMatrix4fv(uVP, false, VP); gl.uniform1f(uG, G);
      gambar(ruangan, taruh(0, 0, 0)); if (noda) { gl.depthMask(false); gambar(noda, taruh(0, 0, 0)); gl.depthMask(true); }
      D.forEach((d) => {
        if (!d.o && d.muncul <= 0) return; const x = X(d.i), z = Z(d.i), p = d.putar * PI * 0.92, sg = d.i % 3 === 2 ? 1 : -1;
        if (d.o) gambar(d.o.kursi === o.saya ? milik.aku : d.o.online ? milik.biasa : milik.pergi, taruh(x, 0, z + 0.06, p * sg));
        if (d.muncul > 0 && d.m) {
          const m = d.muncul, jl = m < 1, q = jl ? d.jl.di(m) : [x, z + 0.06, 0], ay = jl ? sin(m * d.jl.P * 5.2) : 0, kt = d.ketik > 0 ? sin(t / 55) * 0.05 : 0, kb = jl ? min(1, m * d.jl.P / 0.7) : 1;
          if (jl) { if (d.arah == null) d.arah = q[2]; let e = q[2] + (d.ada ? 0 : PI) - d.arah; e = Math.atan2(sin(e), cos(e)); d.arah += e * 0.2; } else d.arah = null;
          const B = taruh(q[0], abs(ay) * 0.045 + abs(kt) * 0.15, q[1], jl ? d.arah : p * sg), bahu = (s0, a, r, y, zz) => kali(kali(B, taruh(s0, y, zz)), kali(putarZ(r || 0), putarX(a)));
          gambar(d.m, B, kb); if (jl) { gambar(milik.jalan, bahu(0.13, ay * 0.6, 0, 0.57, 0), kb); gambar(milik.jalan, bahu(-0.13, -ay * 0.6, 0, 0.57, 0), kb); } else gambar(milik.duduk, B);
          const tr = jl ? -1 : -d.putar * 0.75;
          gambar(d.ka, bahu(0.25, tr + kt - ay * 0.35, 0, 0.94, -0.02), kb); gambar(d.ki, bahu(-0.25, d.lambai > 0 ? -0.35 * d.putar : tr - kt + ay * 0.35, d.lambai > 0 ? d.putar * (2.35 + sin(d.lambai * 22) * 0.28) : 0, 0.94, -0.02), kb);
        }
      });
      // dinding samping memudar kalau kamera ada di baliknya, supaya isinya tetap terlihat
      const pd = (v) => { const u = jepit((v - 2.9) / 1.3, 0, 1); return 1 - u * u * (3 - 2 * u); }, pk = pd(-mx), pn = pd(mx);
      if (pk > 0.01) { gambar(kiri, taruh(0, 0, 0), pk); gambar(milik.pintu, taruh(-3.75, 0, 5.54 - U, daun1 * 1.35), pk); } if (pn > 0.01) gambar(kanan, taruh(0, 0, 0), pn);
      // label dan balon menempel ke tempatnya
      D.forEach((d) => { if (!d.el) return; const q = layar(X(d.i), 0.62, Z(d.i) + 0.45); d.el.style.transform = `translate(${q[0].toFixed(1)}px,${q[1].toFixed(1)}px) translate(-50%,-50%)`; d.el.style.opacity = max(0, 1 - zum * 2.5); });
      const d = D.find((q) => q.o && q.o.kursi === pilih); if (d) { const q = layar(X(d.i), d.o.online ? 2.1 : 1.95, Z(d.i)), l = bub.offsetWidth / 2 + 8; bub.style.transform = `translate(${jepit(q[0], l, W - l).toFixed(1)}px,${max(q[1], bub.offsetHeight + 6).toFixed(1)}px) translate(-50%,-100%)`; }
    }
    function maju(t) {
      raf = 0; if (mati) return; const dt = min(0.05, (t - (lalu || t)) / 1000 || 0.016), cepat = diam.matches; lalu = t; let sibuk = tarik.on;
      const dekat = (a, b, k) => { if (cepat || abs(a - b) < 0.0015) return b; sibuk = true; return a + (b - a) * (1 - Math.exp(-dt * k)); };
      if (!tarik.on && abs(laju) > 0.02 && !cepat) { yawT = jepit(yawT + laju * dt, -0.55, 0.55); laju *= Math.exp(-dt * 4); sibuk = true; }
      yaw = dekat(yaw, yawT, 16); zum = dekat(zum, pilih ? 1 : 0, 6);
      D.forEach((d) => {
        d.putar = dekat(d.putar, d.tuju, 7);
        const m = d.ada ? 1 : 0; if (d.muncul !== m && m && !d.muncul && !cepat && D.some((q) => q !== d && q.ada && q.muncul > 0 && q.muncul * q.jl.P < 1.3)) sibuk = true; else if (d.muncul !== m) { d.muncul = cepat ? m : m ? min(1, d.muncul + dt * 3.4 / d.jl.P) : max(0, d.muncul - dt * 3.4 / d.jl.P); sibuk = true; }
        if (d.lambai > 0) { d.lambai = max(0, d.lambai - dt * 0.55); sibuk = true; } if (d.ketik > 0) { d.ketik -= dt; sibuk = true; }
      });
      daun1 = dekat(daun1, D.some((d) => d.muncul > 0 && d.muncul < 1 && d.muncul * d.jl.P < 1.9) ? 1 : 0, 7);
      gambarSemua(t); if (sibuk && tampak) raf = requestAnimationFrame(maju); else lalu = 0;
    }
    const jalan = () => { if (!raf && !mati) raf = requestAnimationFrame(maju); };

    // ---------- sentuhan: geser menyamping memutar, ketuk memilih, gulir halaman tetap jalan ----------
    const tarik = { on: false, id: null, x: 0, y: 0, y0: 0, t: 0, geser: 0 };
    const mulai = (e) => { if (e.button > 0 || tarik.id != null) return; Object.assign(tarik, { id: e.pointerId, x: e.clientX, x0: e.clientX, y0: e.clientY, t: e.timeStamp, geser: 0 }); laju = 0; };
    const gerak = (e) => {
      if (e.pointerId !== tarik.id) return; const dx = e.clientX - tarik.x; tarik.geser = max(tarik.geser, hypot(e.clientX - tarik.x0, e.clientY - tarik.y0));
      if (!tarik.on && tarik.geser > 7) { tarik.on = true; try { el.setPointerCapture(e.pointerId); } catch (x) { /* sudah lepas */ } el.classList.add('r3-geser'); }
      if (tarik.on) { const g = -dx / W * 2.1, d = max(8, e.timeStamp - tarik.t); yawT = jepit(yawT + g, -0.55, 0.55); laju = laju * 0.6 + (g / d * 1000) * 0.4; jalan(); } tarik.x = e.clientX; tarik.t = e.timeStamp;
    };
    const lepas = (e) => {
      if (e.pointerId !== tarik.id) return; const ketuk = !tarik.on && tarik.geser <= 7 && e.type === 'pointerup'; tarik.id = null; if (tarik.on && e.timeStamp - tarik.t > 80) laju = 0; tarik.on = false; el.classList.remove('r3-geser'); jalan(); if (!ketuk) return;
      const r = el.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top; let b = null, j = 1e9;
      D.forEach((d) => { if (!d.o) return; const a = layar(X(d.i), 1.3, Z(d.i) - 0.35), c = layar(X(d.i), 0, Z(d.i) + 0.7), k = jepit((y - a[1]) / (c[1] - a[1]), 0, 1), q = hypot(x - a[0] - (c[0] - a[0]) * k, (y - a[1] - (c[1] - a[1]) * k)); if (q < j) { j = q; b = d; } });
      setPilih(b && j < max(34, W * 0.105 * (1 + zum)) && b.o.kursi !== pilih ? b.o.kursi : 0);
    };
    el.addEventListener('pointerdown', mulai); el.addEventListener('pointermove', gerak); el.addEventListener('pointerup', lepas); el.addEventListener('pointercancel', lepas);
    el.onkeydown = (e) => { if (e.key === 'Escape' && pilih) setPilih(0); if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { yawT = jepit(yawT + (e.key === 'ArrowLeft' ? -0.2 : 0.2), -0.55, 0.55); e.preventDefault(); jalan(); } };

    // sesekali satu orang mengetik; di luar itu tidak ada yang digambar ulang, jadi hemat baterai
    ketikT = setInterval(() => { if (!el.isConnected) return hentikan(); if (document.hidden || !tampak || diam.matches || pilih) return; const a = D.filter((d) => d.o && d.o.online && d.muncul === 1); if (a.length) { a[floor(Math.random() * a.length)].ketik = 1.1; jalan(); } }, 1600);
    // tema berganti: warnai ulang. Konteks 3D diambil sistem (HP lama, tab lama ditinggal): minta dibangun lagi
    const mo = new MutationObserver(() => { G = document.documentElement.dataset.tema === 'gelap' ? 1 : 0; bangun(); jalan(); }); mo.observe(document.documentElement, { attributes: true, attributeFilter: ['data-tema'] });
    const hilang = () => { const f = () => { if (document.hidden) return document.addEventListener('visibilitychange', f, { once: true }); if (!mati && el.isConnected && o.onHilang) o.onHilang(); }; setTimeout(f, 400); }; cv.addEventListener('webglcontextlost', hilang);
    const io = new IntersectionObserver((e) => { tampak = e[0].isIntersecting; if (tampak) jalan(); }); io.observe(el);
    const ro = new ResizeObserver(() => { W = el.clientWidth || 1; H = el.clientHeight || 1; jalan(); }); ro.observe(el);

    function baru(L, pertama) {
      const a0 = o.awal || 1; let ubah = false;
      D.forEach((d) => {
        const q = L.find((x) => x.kursi === a0 + d.i) || null, s = JSON.stringify(q); if (s === d.s) return; ubah = true; const on = !!(q && q.online), g = q ? (q.gaya | 0) % 6 : 0;
        if (on && (!d.m || d.g !== g)) { [d.m, d.ka, d.ki].forEach(buang); d.g = g; d.m = buat(orang(g, d.i)); d.ka = buat(lengan(d.i, 1)); d.ki = buat(lengan(d.i, -1)); }
        d.o = q; d.s = s; d.ada = on; if (pertama || diam.matches) d.muncul = on ? 1 : 0;
      });
      const mn = floor(kini() * 60), jm = floor(kini() * 2); if (!ubah && !pertama && jm === jamLalu && mn !== menit) { tekstur(); jalan(); } ubah = ubah || jm !== jamLalu; menit = mn; jamLalu = jm;
      if (ubah || pertama) { bangun(); label(); if (pilih) setPilih(pilih); jalan(); }
    }
    W = el.clientWidth || 1; H = el.clientHeight || 1; baru(o.orang, true);
    if (document.fonts && document.fonts.ready) document.fonts.load('800 100px "Plus Jakarta Sans"').then(() => { if (!mati) { tekstur(); jalan(); } }).catch(() => {});
    return {
      baru: (L) => baru(L), pilih: (k) => setPilih(k || 0),
      hentikan,
    };
    function hentikan() { if (mati) return; mati = true; mo.disconnect(); cv.removeEventListener('webglcontextlost', hilang); cancelAnimationFrame(raf); clearInterval(ketikT); io.disconnect(); ro.disconnect(); const k = gl.getExtension('WEBGL_lose_context'); if (k) k.loseContext(); el.replaceChildren(); el.classList.remove('r3'); el.onkeydown = null; ['pointerdown', 'pointermove', 'pointerup', 'pointercancel'].forEach((n, i) => el.removeEventListener(n, [mulai, gerak, lepas, lepas][i])); }
  }

  // tanpa WebGL: daftar nama, isinya sama
  function daftar(el, o) {
    let L = o.orang, pilih = 0;
    const tulis = () => { el.innerHTML = L.length ? `<ul class="r3-daftar">${L.map((q) => `<li><button type="button" data-k="${q.kursi}" aria-pressed="${q.kursi === pilih}" class="${q.online ? '' : 'pergi'}${q.kursi === o.saya ? ' aku' : ''}"><b>${esc(q.nama)}</b><span>${ket(q)}</span></button></li>`).join('')}</ul>` : ''; };
    const set = (k) => { pilih = L.some((q) => q.kursi === k) ? k : 0; tulis(); if (o.onPilih) o.onPilih(pilih); };
    el.onclick = (e) => { const b = e.target.closest('[data-k]'); if (b) { const k = +b.dataset.k; set(k === pilih ? 0 : k); const f = el.querySelector(`[data-k="${k}"]`); if (f) f.focus(); } };
    tulis(); return { baru: (q) => { L = q; if (!L.some((x) => x.kursi === pilih)) pilih = 0; tulis(); }, pilih: set, hentikan() { el.onclick = null; el.replaceChildren(); } };
  }

  function ruangHidup(el, o) {
    const awal = (max(1, o.no | 0) - 1) * ISI + 1, p = Object.assign({}, o, { awal, baris: 4 });
    if (o.ringkas) { // dua baris: tempat dudukku, atau yang paling ramai
      const nilai = [0, 1, 2].map((b) => o.orang.reduce((t, q) => { const k = floor((q.kursi - awal) / 3) - b; return k === 0 || k === 1 ? t + (q.kursi === o.saya ? 99 : q.online ? 2 : 0.5) : t; }, 0));
      p.baris = 2; p.awal = awal + nilai.indexOf(max(...nilai)) * 3;
    }
    let H = null; try { H = hidupkan(el, p); } catch (e) { console.warn('ruang 3D gagal', e); el.replaceChildren(); el.classList.remove('r3'); }
    return H || daftar(el, o);
  }

  // potret tiap gaya, difoto sekali dari model yang sama
  let FOTO = null;
  function foto() {
    const cv = document.createElement('canvas'); cv.width = cv.height = 144; const gl = cv.getContext('webgl', { antialias: true, alpha: true, preserveDrawingBuffer: true }); if (!gl) return [];
    const m = mesin(gl), t = gl.createTexture(), h = []; gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, 1, 1, 0, gl.RGB, gl.UNSIGNED_BYTE, new Uint8Array(3)); gl.viewport(0, 0, 144, 144); gl.uniform1f(m.uG, 0);
    const k = 1 / 0.7; m.gambarVP = new Float32Array([k, 0, 0, 0, 0, k, 0, 0, 0, 0, -0.2, 0, 0, -1.28 * k, 0, 1]); gl.uniformMatrix4fv(m.uVP, false, m.gambarVP);
    for (let i = 0; i < 6; i++) { gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); const b = m.buat(orang(i, i)); m.gambar(b, taruh(0, 0, 0, PI * (i === 3 ? 0.62 : 0.85))); h.push(cv.toDataURL()); }
    const x = gl.getExtension('WEBGL_lose_context'); if (x) x.loseContext(); return h;
  }
  // tiga teratas di papan peringkat, masing-masing di perahu kertasnya. Semua model menghadap -z, lalu diputar ke penonton
  function penumpang(g, k, dayung, ayun) { // dayung: 0 = melipat tangan, 1 atau -1 = mendayung di sisi itu. ayun -1..1 = posisi kayuhannya
    const b = Bentuk(), kl = KULIT[k % 3], y = 1.36, bj = g === 1 ? '#3E8FBA' : '#F3F8FA';
    const lengan2 = (s, siku, ujung) => {
      b.batang([s * 0.245, 0.97, 0], siku, 0.088, bj);
      if (g === 1) b.batang(siku, ujung, 0.073, bj); else { const m = siku.map((v, i) => v + (ujung[i] - v) * 0.28); b.batang(siku, m, 0.086, bj).batang(m, ujung, 0.064, kl); }
      b.bola(ujung.map((v, i) => v + (ujung[i] - siku[i]) * 0.12), dayung ? 0.085 : [0.082, 0.068, 0.068], kl, 14);
    };
    if (dayung) {
      const d = dayung, q = ayun || 0, A = [-d * (0.2 - q * 0.07), 1.0 - q * 0.05, -0.42 - q * 0.05], B = [d * (0.9 + q * 0.2), 0.3 + q * 0.1, -0.62], di = (t) => A.map((v, i) => v + (B[i] - v) * t);
      b.batang(A, B, 0.03, '#C49A6C').bola(A, 0.05, '#C49A6C', 10).batang(di(0.92), di(1.2), 0.085, '#D9B48C');
      lengan2(-d, [-d * 0.36, 0.76, -0.16], di(0.08)); lengan2(d, [d * 0.4, 0.78, -0.2], di(0.42));
    } else [1, -1].forEach((s) => lengan2(s, [s * 0.345, 0.755, -0.17], s > 0 ? [-0.15, 0.875, -0.335] : [0.13, 0.795, -0.375]));
    [1, -1].forEach((s) => b.batang([s * 0.08, y + 0.066, -0.322], [s * 0.155, y + 0.066, -0.304], 0.011, g === 4 ? '#4A3226' : '#22313B'));
    const S = [[-0.052, -0.118], [-0.018, -0.137], [0.022, -0.136], [0.058, -0.108]].map(([x, h]) => [x, y + h, -0.327 + abs(h + 0.03) * 0.2]); for (let i = 0; i < 3; i++) b.batang(S[i], S[i + 1], 0.0085, '#8A4B3C');
    return b.hasil();
  }
  function perahuKertas(panji) {
    const b = Bentuk(), g = '#C9DBE4', L = [];
    const H = [1.06, 0.62, 0], E = [-1.06, 0.62, 0], ka = [0.52, 0, -0.16], ki = [-0.52, 0, -0.16], ta = [0.5, 0.4, -0.44], ti = [-0.5, 0.4, -0.44], tb = [0.5, 0.4, 0.44], tc = [-0.5, 0.4, 0.44];
    b.segi([E, tc, tb, H], '#B7CCD7').segi([tc, tb, [0.5, 0, 0.16], [-0.5, 0, 0.16]], '#B7CCD7');
    b.nyala(0.72).segi([ki, ka, ta, ti], '#FFFFFF').segi([ka, H, ta], '#D3E4EC').segi([ki, ti, E], '#EDF5F8').segi([[-0.5, 0.4, -0.44], [0.5, 0.4, -0.44], [0, 0.07, -0.235]], '#EAF3F7').nyala(0);
    L.push([E, ti], [ti, ta], [ta, H], [ka, ta], [ki, ti], [ti, [0, 0.07, -0.24]], [ta, [0, 0.07, -0.24]]); L.forEach(([p, q]) => b.batang(p, q, 0.009, g));
    if (panji) b.batang([0.72, 0.5, 0.1], [0.72, 1.62, 0.1], 0.022, '#F4F8FA').bola([0.72, 1.65, 0.1], 0.04, '#F4F8FA', 10); // kainnya digambar papan.js supaya bisa berkibar
    return b.hasil();
  }
  const KAPAL = {};
  // K = [{gaya, aku} atau null (perahu kosong), ...] urut peringkat -> [gambar, ...]. ayun = posisi dayung. Satuan gambarnya 2.6 x 2.3, lunas di 0.3 dari bawah
  function perahu(K, ayun) {
    const nama = K.map((q, i) => (q ? [i, q.gaya, q.aku ? 1 : 0, i ? ayun || 0 : 0].join() : 'kosong' + i)); if (nama.every((n) => KAPAL[n])) return nama.map((n) => KAPAL[n]);
    const W = 624, H = 552, cv = document.createElement('canvas'); cv.width = W; cv.height = H; const gl = cv.getContext('webgl', { antialias: true, alpha: true, preserveDrawingBuffer: true }); if (!gl) return [];
    const m = mesin(gl), t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, 1, 1, 0, gl.RGB, gl.UNSIGNED_BYTE, new Uint8Array(3)); gl.viewport(0, 0, W, H); gl.uniform1f(m.uG, 0);
    gl.uniformMatrix4fv(m.uVP, false, kali(new Float32Array([1 / 1.3, 0, 0, 0, 0, 1 / 1.15, 0, 0, 0, 0, -0.2, 0, 0, -0.85 / 1.15, 0, 1]), putarX(0.2))); gl.clearColor(0, 0, 0, 0);
    K.forEach((q, i) => {
      if (KAPAL[nama[i]]) return;
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); const M = taruh(0, 0, 0, PI + [0.16, 0.2, -0.16][i]);
      m.gambar(m.buat(perahuKertas(q && (i === 0 || q.aku))), M);
      if (q) { const n = GAYA[q.gaya] ? +q.gaya : 0, O = kali(M, taruh(0, -0.3, 0, [0.06, 0.05, -0.05][i])); m.gambar(m.buat(orang(n, n)), O); m.gambar(m.buat(penumpang(n, n, [0, 1, -1][i], ayun)), O); }
      KAPAL[nama[i]] = cv.toDataURL();
    });
    const x = gl.getExtension('WEBGL_lose_context'); if (x) x.loseContext(); return nama.map((n) => KAPAL[n]);
  }
  function gaya(i) {
    const n = GAYA[i] ? +i : 0; if (!FOTO) try { FOTO = foto(); } catch (e) { FOTO = []; }
    return FOTO[n] ? `<img class="pp-org" src="${FOTO[n]}" alt="" width="36" height="36">` : VIZ.siluet(n);
  }
  function ruangTab(jumlah, aktif) {
    const n = max(1, jumlah | 0); if (n < 2) return '';
    return `<div class="tab" role="group" aria-label="Pilih ruang ujian">${Array.from({ length: n }, (_, i) => `<button type="button" data-ruang="${i + 1}" aria-pressed="${i + 1 === aktif}">Ruang ${i + 1}</button>`).join('')}</div>`;
  }
  Object.assign(window.VIZ, { ruangHidup, ruangTab, gaya, perahu, GAYA });
})();
