// API akun Gak Siap CPNS. Berkas statis dilayani langsung oleh Cloudflare; hanya /api/* yang lewat sini.
const HARI = 864e5, MAKS_DIAM = 5 * HARI, ONLINE = 6 * 60e3, MAKS_BADAN = 700_000, GAYA = 6;
const HEWAN = 'Rusa Elang Tupai Kancil Komodo Kucing Panda Penyu Lebah Semut Bangau Gajah Kelinci Kuskus Tapir Merak Lutung Trenggiling Anoa Beruang Hiu Musang Kakaktua Jalak'.split(' ');
const SIFAT = 'Tekun Rajin Santuy Gigih Cermat Kalem Sigap Ulet Jeli Tangguh Ceria Fokus Telaten Mantap Gesit Sabar Optimis Teliti'.split(' ');

class Galat extends Error { constructor(kode, pesan, isi) { super(pesan); this.kode = kode; this.isi = isi; } }
const enc = new TextEncoder();
const hex = (b) => [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, '0')).join('');
const acak = (n) => hex(crypto.getRandomValues(new Uint8Array(n)));
const pilih = (a) => a[crypto.getRandomValues(new Uint32Array(1))[0] % a.length];
const sha = async (s) => hex(await crypto.subtle.digest('SHA-256', enc.encode(s)));
const namaBaru = () => `${pilih(HEWAN)} ${pilih(SIFAT)} ${10 + (crypto.getRandomValues(new Uint8Array(1))[0] % 90)}`;
// nama pilihan sendiri tampil ke umum, jadi disaring. BAGIAN: dicari di mana saja; UTUH: hanya kalau berdiri sebagai satu kata.
const BAGIAN = 'kontol memek ngentot ngewe bangsat bajingan anjing anjir goblok tolol jembut pepek itil pelacur lonte perek jablay kampret keparat fuck bitch nigger porn bokep hitler'.split(' ');
const UTUH = 'asu babi tai titit toket sange coli kimak puki pukimak dick cunt shit sex seks nazi admin administrator moderator official resmi panitia bkn bps menpan menpanrb panrb kemenpan'.split(' ');
function cekNama(x) {
  const n = String(x || '').normalize('NFKC').replace(/\s+/g, ' ').trim();
  if (n.length < 3 || n.length > 20) throw new Galat(400, 'Nama harus 3 sampai 20 karakter.');
  if (!/^[\p{L}\p{N}][\p{L}\p{N} ._'-]*$/u.test(n) || !/\p{L}/u.test(n)) throw new Galat(400, 'Nama cuma boleh huruf, angka, spasi, titik, strip, dan garis bawah.');
  if (/\.(com|id|net|org|xyz|io|me|co)\b|www\.|\d{8,}/i.test(n)) throw new Galat(400, 'Jangan pakai tautan atau nomor telepon sebagai nama.');
  const k = n.toLowerCase().replace(/[013457]/g, (c) => ({ 0: 'o', 1: 'i', 3: 'e', 4: 'a', 5: 's', 7: 't' }[c])), rapat = k.replace(/[^\p{L}]/gu, '').replace(/(.)\1+/gu, '$1');
  if (BAGIAN.some((b) => rapat.includes(b.replace(/(.)\1+/g, '$1'))) || k.split(/[^\p{L}]+/u).some((w) => UTUH.includes(w)) || UTUH.includes(rapat)) throw new Galat(400, 'Nama itu tidak bisa dipakai. Coba yang lain.');
  return n;
}
const tanggalWIB = (t) => new Date(t + 7 * 36e5).toISOString().slice(0, 10);

// Kata sandi sudah diperberat 210 ribu putaran di browser, jadi server tidak pernah menerima sandi aslinya.
// Di sini cukup hash bergaram yang ringan supaya muat di batas CPU paket gratis.
async function hashSandi(kunci, garam) {
  const k = await crypto.subtle.importKey('raw', enc.encode(kunci), 'PBKDF2', false, ['deriveBits']);
  return hex(await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: enc.encode(garam), iterations: 5000 }, k, 256));
}
function sama(a, b) { if (a.length !== b.length) return false; let x = 0; for (let i = 0; i < a.length; i++) x |= a.charCodeAt(i) ^ b.charCodeAt(i); return x === 0; }

const balas = (isi, kode = 200, kue) => new Response(JSON.stringify(isi), { status: kode, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', 'x-content-type-options': 'nosniff', ...(kue ? { 'set-cookie': kue } : {}) } });
// sebentar = "Ingat saya" dimatikan: kuenya tanpa Max-Age, jadi hilang begitu browser ditutup. Tandanya huruf s di ujung nilai kue
const kue = (t, sebentar) => `sesi=${t}${t && sebentar ? 's' : ''}; Path=/; HttpOnly; Secure; SameSite=Lax${t && sebentar ? '' : `; Max-Age=${t ? MAKS_DIAM / 1000 : 0}`}`;
const profil = (a) => ({ id: a.id, email: a.email, nama: a.nama, kursi: a.kursi, tampil: !!a.tampil, gaya: gayaOrang(a), ikutTo: !!a.ikut_to });

async function badan(req) {
  if (!(req.headers.get('content-type') || '').startsWith('application/json')) throw new Galat(415, 'Format tidak didukung.');
  if (+req.headers.get('content-length') > MAKS_BADAN) throw new Galat(413, 'Data progres terlalu besar.');
  const t = await req.text(); if (t.length > MAKS_BADAN) throw new Galat(413, 'Data progres terlalu besar.');
  try { const d = JSON.parse(t); if (d && typeof d === 'object') return d; } catch (e) { /* lanjut ke galat */ }
  throw new Galat(400, 'Permintaan tidak terbaca.');
}
function kredensial(d) {
  const email = String(d.email || '').trim().toLowerCase(), kunci = String(d.kunci || '');
  if (email.length > 200 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new Galat(400, 'Cek lagi emailnya.');
  if (!/^[0-9a-f]{64}$/.test(kunci)) throw new Galat(400, 'Kata sandi tidak terbaca. Muat ulang halaman lalu coba lagi.');
  return { email, kunci, sebentar: d.ingat === false };
}
// batas percobaan per kunci; alamat IP hanya disimpan dalam bentuk hash dan dibuang setelah sehari
async function batasi(env, kunci, maks, jendela) {
  const kini = Date.now();
  const r = await env.DB.prepare('SELECT COUNT(*) n FROM coba WHERE kunci = ? AND waktu > ?').bind(kunci, kini - jendela).first();
  if (r.n >= maks) throw new Galat(429, 'Terlalu banyak percobaan. Tunggu beberapa menit lalu coba lagi.');
  await env.DB.prepare('INSERT INTO coba (kunci, waktu) VALUES (?, ?)').bind(kunci, kini).run();
}
const ip = async (req) => (await sha('gsc|' + tanggalWIB(Date.now()) + '|' + (req.headers.get('cf-connecting-ip') || 'lokal'))).slice(0, 32);

async function hapusAkun(env, id) { await env.DB.batch(['DELETE FROM sesi WHERE akun = ?', 'DELETE FROM progres WHERE akun = ?', 'DELETE FROM akun WHERE id = ?'].map((q) => env.DB.prepare(q).bind(id))); }
async function bersihkan(env) {
  const b = Date.now() - MAKS_DIAM;
  await env.DB.batch([
    env.DB.prepare('DELETE FROM sesi WHERE akun IN (SELECT id FROM akun WHERE terakhir < ?)').bind(b),
    env.DB.prepare('DELETE FROM progres WHERE akun IN (SELECT id FROM akun WHERE terakhir < ?)').bind(b),
    env.DB.prepare('DELETE FROM akun WHERE terakhir < ?').bind(b),
    env.DB.prepare('DELETE FROM coba WHERE waktu < ?').bind(Date.now() - HARI),
  ]);
}
async function bukaSesi(env, id) { const t = acak(32); await env.DB.prepare('INSERT INTO sesi (token, akun, dibuat) VALUES (?, ?, ?)').bind(await sha(t), id, Date.now()).run(); return t; }

// akun dari kue sesi; sekaligus mencatat kapan terakhir aktif (paling sering semenit sekali)
async function siapa(req, env) {
  const [, t, s] = (req.headers.get('cookie') || '').match(/(?:^|;\s*)sesi=([0-9a-f]{64})(s?)(?:;|$)/) || []; if (!t) return null;
  const a = await env.DB.prepare('SELECT a.* FROM sesi s JOIN akun a ON a.id = s.akun WHERE s.token = ?').bind(await sha(t)).first(); if (!a) return null;
  const kini = Date.now();
  if (kini - a.terakhir > MAKS_DIAM) { await hapusAkun(env, a.id); return null; }
  if (kini - a.terakhir > 60e3) { await env.DB.prepare('UPDATE akun SET terakhir = ? WHERE id = ?').bind(kini, a.id).run(); a.terakhir = kini; }
  a.token = t; a.sebentar = !!s; return a;
}
async function wajib(req, env) { const a = await siapa(req, env); if (!a) throw new Galat(401, 'Sesi habis. Masuk lagi, ya.'); return a; }

// Ruang ujian: 12 kursi per ruang (src/app.js memakai angka yang sama). Tanpa nomor ruang, yang dibuka ruang paling ramai.
const ISI_RUANG = 12, JEDA = 10e3;
let RUANG = {}, PAPAN = null; // simpanan 10 detik supaya banyak penonton tidak membebani database
const lupaRuang = () => { RUANG = {}; PAPAN = null; };
const gayaOrang = (a) => (a.gaya >= 0 ? a.gaya : a.kursi % GAYA);
async function ruang(env, no) {
  const kini = Date.now(), ada = RUANG[no]; if (ada && kini - ada.t < JEDA) return ada.isi;
  const hidup = kini - MAKS_DIAM, tgl = tanggalWIB(kini);
  const [j, m, r] = await env.DB.batch([
    env.DB.prepare('SELECT COUNT(*) total, COALESCE(SUM(terakhir > ?1), 0) belajar, COALESCE(SUM(CASE WHEN hari = ?2 THEN hari_n ELSE 0 END), 0) soal, COALESCE(MAX(kursi), 1) maks FROM akun WHERE terakhir > ?3').bind(kini - ONLINE, tgl, hidup),
    env.DB.prepare(`SELECT (kursi - 1) / ${ISI_RUANG} + 1 no FROM akun WHERE terakhir > ?1 AND tampil = 1 GROUP BY no ORDER BY SUM(terakhir > ?2) DESC, COUNT(*) DESC, no LIMIT 1`).bind(hidup, kini - ONLINE),
    env.DB.prepare('SELECT nama, hari_n n FROM akun WHERE terakhir > ? AND tampil = 1 AND hari = ? AND hari_n > 0 ORDER BY hari_n DESC LIMIT 5').bind(hidup, tgl),
  ]);
  const { maks, ...jumlah } = j.results[0], banyak = Math.ceil(maks / ISI_RUANG), n = Math.min(no || (m.results[0] || { no: 1 }).no, banyak);
  const o = await env.DB.prepare('SELECT nama, kursi, hari, hari_n, runtun, total, terakhir, gaya FROM akun WHERE terakhir > ? AND tampil = 1 AND kursi BETWEEN ? AND ? ORDER BY kursi').bind(hidup, (n - 1) * ISI_RUANG + 1, n * ISI_RUANG).all();
  const isi = {
    ...jumlah, rajin: r.results, no: n, banyak,
    orang: o.results.map((a) => ({ nama: a.nama, kursi: a.kursi, gaya: gayaOrang(a), hari: a.hari === tgl ? a.hari_n : 0, runtun: a.runtun, total: a.total, online: kini - a.terakhir < ONLINE, sisa: Math.max(1, Math.ceil((a.terakhir + MAKS_DIAM - kini) / HARI)) })),
  };
  if (Object.keys(RUANG).length > 50) RUANG = {};
  RUANG[no] = { t: kini, isi }; return isi;
}

// Papan peringkat: 10 besar tiap papan. Angkanya dikirim browser, jadi ini hiburan, bukan penilaian.
const seninWIB = (t) => { const d = new Date(t + 7 * 36e5); return new Date(d - ((d.getUTCDay() + 6) % 7) * HARI).toISOString().slice(0, 10); };
async function papan(env, a) {
  const kini = Date.now(), hidup = kini - MAKS_DIAM, minggu = seninWIB(kini), tgl = tanggalWIB(kini), kmrn = tanggalWIB(kini - HARI);
  // hari beruntun cuma sah kalau masih nyambung sampai hari ini atau kemarin
  const SAH = { poin: ['poin', 'minggu = ? AND poin > 0', [minggu]], to: ['to_skor', 'ikut_to = 1 AND to_skor > 0', []], runtun: ['runtun', '(hari = ? OR (hari = ? AND hari_n > 0)) AND runtun > 0', [tgl, kmrn]] };
  if (!PAPAN || kini - PAPAN.t > JEDA || PAPAN.minggu !== minggu) {
    const r = await env.DB.batch(Object.values(SAH).map(([k, w, b]) => env.DB.prepare(`SELECT nama, kursi, gaya, ${k} nilai FROM akun WHERE terakhir > ? AND tampil = 1 AND ${w} ORDER BY nilai DESC, kursi LIMIT 10`).bind(hidup, ...b)));
    PAPAN = { t: kini, minggu, isi: Object.keys(SAH).map((k, i) => [k, r[i].results]) };
  }
  const milik = a && { poin: a.minggu === minggu ? a.poin : 0, to: a.ikut_to ? a.to_skor : 0, runtun: a.hari === tgl || (a.hari === kmrn && a.hari_n > 0) ? a.runtun : 0 };
  const atas = a && await env.DB.batch(Object.entries(SAH).map(([id, [k, w, b]]) => env.DB.prepare(`SELECT COUNT(*) n FROM akun WHERE terakhir > ? AND tampil = 1 AND ${w} AND ${k} > ?`).bind(hidup, ...b, milik[id])));
  const jadi = (id, v) => (id === 'poin' ? v / 4 : v);
  return Object.fromEntries(PAPAN.isi.map(([id, L], i) => [id, {
    isi: L.map((x) => ({ nama: x.nama, nilai: jadi(id, x.nilai), gaya: gayaOrang(x), saya: !!a && a.kursi === x.kursi })),
    saya: a && milik[id] > 0 ? { pos: atas[i].results[0].n + 1, nilai: jadi(id, milik[id]) } : null,
  }]));
}

const angka = (x, maks) => Math.max(0, Math.min(maks, Math.floor(+x) || 0));
const RUTE = {
  'GET ruang': async (req, env) => balas(await ruang(env, angka(new URL(req.url).searchParams.get('no'), 1e4))),
  'GET papan': async (req, env) => balas(await papan(env, await siapa(req, env))),
  'GET saya': async (req, env) => { const a = await siapa(req, env); return balas({ akun: a && profil(a) }, 200, a ? kue(a.token, a.sebentar) : undefined); },
  'POST daftar': async (req, env) => {
    const { email, kunci, sebentar } = kredensial(await badan(req));
    await batasi(env, 'daftar|' + (await ip(req)), 30, HARI); // longgar karena operator seluler sering berbagi satu IP
    const ada = await env.DB.prepare('SELECT id, terakhir FROM akun WHERE email = ?').bind(email).first();
    if (ada) { if (Date.now() - ada.terakhir > MAKS_DIAM) await hapusAkun(env, ada.id); else throw new Galat(409, 'Email ini sudah punya kursi. Masuk saja.'); }
    const id = acak(12), garam = acak(16), sandi = await hashSandi(kunci, garam), kini = Date.now();
    for (let i = 0; ; i++) {
      try { // kursi = nomor kosong terkecil
        await env.DB.prepare('INSERT INTO akun (id, email, nama, kursi, garam, sandi, dibuat, terakhir) SELECT ?1, ?2, ?3, MIN(k + 1), ?4, ?5, ?6, ?6 FROM (SELECT 0 k UNION SELECT kursi FROM akun) WHERE k + 1 NOT IN (SELECT kursi FROM akun)').bind(id, email, namaBaru(), garam, sandi, kini).run();
        break;
      } catch (e) {
        if (/akun\.email/.test(String(e))) throw new Galat(409, 'Email ini sudah punya kursi. Masuk saja.');
        if (i > 3 || !/UNIQUE/.test(String(e))) throw e;
      }
    }
    lupaRuang();
    return balas({ akun: profil(await env.DB.prepare('SELECT * FROM akun WHERE id = ?').bind(id).first()) }, 201, kue(await bukaSesi(env, id), sebentar));
  },
  'POST masuk': async (req, env) => {
    const { email, kunci, sebentar } = kredensial(await badan(req));
    await batasi(env, 'masuk|' + (await ip(req)), 20, 15 * 60e3); await batasi(env, 'masuk|' + (await sha(email)), 10, 15 * 60e3);
    const a = await env.DB.prepare('SELECT * FROM akun WHERE email = ? AND terakhir > ?').bind(email, Date.now() - MAKS_DIAM).first();
    const h = await hashSandi(kunci, a ? a.garam : 'kosong');
    if (!a || !sama(h, a.sandi)) throw new Galat(401, 'Email atau kata sandi salah. Kalau 5 hari tidak aktif, akunnya sudah dihapus dan kamu bisa daftar lagi.');
    await env.DB.prepare('UPDATE akun SET terakhir = ? WHERE id = ?').bind(Date.now(), a.id).run(); lupaRuang();
    return balas({ akun: profil(a) }, 200, kue(await bukaSesi(env, a.id), sebentar));
  },
  'POST keluar': async (req, env) => { const a = await siapa(req, env); if (a) await env.DB.prepare('DELETE FROM sesi WHERE token = ?').bind(await sha(a.token)).run(); return balas({ ok: true }, 200, kue('')); },
  'POST hadir': async (req, env) => { const a = await wajib(req, env); return balas({ ok: true }, 200, kue(a.token, a.sebentar)); },
  'PATCH saya': async (req, env) => {
    const a = await wajib(req, env), d = await badan(req);
    if (d.acak) await env.DB.prepare('UPDATE akun SET nama = ? WHERE id = ?').bind(namaBaru(), a.id).run();
    else if (d.nama !== undefined) {
      const n = cekNama(d.nama); await batasi(env, 'nama|' + a.id, 20, HARI);
      if (await env.DB.prepare('SELECT 1 FROM akun WHERE lower(nama) = lower(?) AND id <> ?').bind(n, a.id).first()) throw new Galat(409, 'Nama itu sudah dipakai orang lain.');
      await env.DB.prepare('UPDATE akun SET nama = ? WHERE id = ?').bind(n, a.id).run();
    }
    if (typeof d.ikutTo === 'boolean') await env.DB.prepare('UPDATE akun SET ikut_to = ? WHERE id = ?').bind(d.ikutTo ? 1 : 0, a.id).run();
    if (Number.isInteger(d.gaya) && d.gaya >= 0 && d.gaya < GAYA) await env.DB.prepare('UPDATE akun SET gaya = ? WHERE id = ?').bind(d.gaya, a.id).run();
    if (typeof d.tampil === 'boolean') await env.DB.prepare('UPDATE akun SET tampil = ? WHERE id = ?').bind(d.tampil ? 1 : 0, a.id).run();
    lupaRuang();
    return balas({ akun: profil(await env.DB.prepare('SELECT * FROM akun WHERE id = ?').bind(a.id).first()) });
  },
  'DELETE saya': async (req, env) => { const a = await wajib(req, env); await badan(req); await hapusAkun(env, a.id); lupaRuang(); return balas({ ok: true }, 200, kue('')); },
  'GET progres': async (req, env) => { const a = await wajib(req, env); const p = await env.DB.prepare('SELECT versi, data FROM progres WHERE akun = ?').bind(a.id).first(); return balas(p || { versi: 0, data: null }); },
  'PUT progres': async (req, env) => {
    const a = await wajib(req, env), d = await badan(req), dasar = angka(d.versi, 1e9);
    if (typeof d.data !== 'string' || !/^(gz|js):/.test(d.data)) throw new Galat(400, 'Data progres tidak terbaca.');
    const r = await env.DB.prepare('INSERT INTO progres (akun, versi, data) SELECT ?1, ?2 + 1, ?3 WHERE ?2 = 0 OR EXISTS (SELECT 1 FROM progres WHERE akun = ?1) ON CONFLICT (akun) DO UPDATE SET versi = versi + 1, data = excluded.data WHERE progres.versi = ?2').bind(a.id, dasar, d.data).run();
    if (!r.meta.changes) { const p = await env.DB.prepare('SELECT versi, data FROM progres WHERE akun = ?').bind(a.id).first(); throw new Galat(409, 'Ada progres lebih baru dari perangkat lain.', p || { versi: 0, data: null }); }
    const s = d.ringkas || {}, hari = /^\d{4}-\d\d-\d\d$/.test(s.hari) ? s.hari : '', minggu = s.minggu === seninWIB(Date.now()) ? s.minggu : '';
    await env.DB.prepare('UPDATE akun SET total = ?, hari = ?, hari_n = ?, runtun = ?, minggu = ?, poin = ?, to_skor = ? WHERE id = ?').bind(angka(s.total, 1e6), hari, angka(s.hariN, 2000), angka(s.runtun, 5000), minggu, minggu ? angka(s.poin, 40000) : 0, angka(s.to, 550), a.id).run();
    return balas({ versi: dasar + 1 }, 200, kue(a.token, a.sebentar));
  },
};

export default {
  async fetch(req, env) {
    const u = new URL(req.url);
    if (!u.pathname.startsWith('/api/')) return env.ASSETS.fetch(req);
    try {
      const f = RUTE[req.method + ' ' + u.pathname.slice(5)]; if (!f) throw new Galat(404, 'Alamat tidak ditemukan.');
      if (req.method !== 'GET') { const o = req.headers.get('origin'); if (!o || new URL(o).host !== u.host) throw new Galat(403, 'Permintaan ditolak.'); }
      return await f(req, env);
    } catch (e) {
      if (e instanceof Galat) return balas({ galat: e.message, ...(e.isi || {}) }, e.kode);
      console.error(e && e.stack || e); return balas({ galat: 'Server lagi bermasalah. Coba sebentar lagi.' }, 500);
    }
  },
  async scheduled(_, env) { await bersihkan(env); },
};
