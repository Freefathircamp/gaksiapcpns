# Gak Siap CPNS

Web latihan SKD dan SKB CPNS (Pranata Komputer BPS). Bisa dipakai tanpa akun, atau dengan akun supaya progres ikut pindah perangkat.

## Susunan

- `site/` berkas yang tayang. Dibuat oleh `tools/build.sh`, jangan diedit langsung.
- `src/` sumber tampilan. `gaya.css` (warna di blok-blok pertama), `viz.js` (grafik dan pembahasan), `akun.js` (akun dan sinkron), `app.js` (layar).
- `server/index.js` API akun di `/api/*`, jalan sebagai Cloudflare Worker.
- `server/migrations/` susunan tabel database D1.
- `wrangler.jsonc` setelan deploy. Push ke `main` otomatis tayang.
- `tools/uji/` uji otomatis, jalankan `sh tools/uji/jalan.sh`. Cara membaca hasilnya ada di `CLAUDE.md`.
- Data soal ada di `site/bank-*.json` dan `site/extras.json`.

## Akun

- Email dan kata sandi, tanpa verifikasi dan tanpa pemulihan sandi.
- Kata sandi diperberat dengan PBKDF2 di browser, lalu di-hash lagi dengan garam di server. Sandi asli tidak pernah dikirim.
- Akun yang 5 hari tidak aktif dihapus oleh tugas terjadwal tiap jam. Lamanya diatur `MAKS_DIAM` di `server/index.js`.
- Ruang ujian hanya menampilkan nama (samaran acak atau pilihan sendiri yang sudah disaring `cekNama`), nomor kursi, jumlah soal, dan hari beruntun.

## Coba di komputer sendiri

```
npx wrangler d1 migrations apply gaksiapcpns --local
npx wrangler dev
```

Huruf Plus Jakarta Sans disimpan lokal (lisensi OFL, `jakarta-LICENSE.txt`).
