# Gak Siap CPNS

Web latihan SKD/SKB CPNS (Pranata Komputer BPS). HTML/CSS/JS biasa tanpa framework, jalan di Cloudflare Worker + D1.
Tayang di https://gaksiapcpns.alfthr378.workers.dev. Bahasa ke pemilik dan di layar: Indonesia, santai tapi rapi.

Pekerjaan yang sedang berjalan: baca `docs/HANDOFF.md`.

## Aturan kerja

- **Push ke `main` = langsung tayang** (Cloudflare build otomatis). Kerja di branch, tunjukkan gambar layarnya, lalu minta izin sebelum gabung ke `main`.
- Edit `src/`, jangan `site/r/`, `site/sw.js`, `site/index.html` (hasil build). Pengecualian: `site/bank-*.json` dan `site/extras.json` memang sumbernya di situ.
- Setelah mengubah `src/`: `sh tools/build.sh` (butuh `npm i -g terser`), dan commit hasil `site/` juga, karena Cloudflare hanya menjalankan `npx wrangler deploy`.
- Versi rilis dihitung sendiri oleh `tools/build.sh` dari isi `src/` dan bank soal: kodenya masuk `site/r/<versi>/`, dan versi yang sedang tayang (dari `origin/main`) ikut disimpan. Commit seluruh `site/`. `git fetch origin main` dulu sebelum build terakhir. Berkas kode baru harus masuk `KODE` di `build.sh` dan `src/sw.js` serta `src/index.html`; bank soal baru masuk `FILES` di `sw.js` dan `Promise.all` di akhir `src/app.js`.
- Repo ini **publik**. Jangan commit rahasia, token, email, atau data pengguna.
- Jangan membuat akun atau mengetik kata sandi di situs yang tayang. Uji akun pakai wrangler lokal.

## Peta berkas

- `src/app.js`: semua layar (`routes.*`), progres `ST`, sesi soal, skor. `src/viz.js`: grafik dan pembahasan bergerak (`VIZ`). `src/ruang.js`: ruang ujian 3D. `src/papan.js`: menu harian dan papan peringkat. `src/akun.js`: akun dan sinkron (`AKUN`). `src/materi.js`: isi materi. `src/gen-*.js`: generator soal TIU, sudah teruji; jangan diubah tanpa menjalankan uji `kunci`.
- `src/gaya.css`: token warna di dua blok pertama, sisanya komponen.
- `server/index.js`: API `/api/*`, objek `RUTE`. `server/migrations/`: tabel D1.
- `tools/uji/`: uji otomatis.

## Uji

```
pip install playwright pillow && playwright install chromium
npm i -g terser
sh tools/uji/jalan.sh                 # semua, sekitar 5 menit
sh tools/uji/jalan.sh tryout skor     # sebagian: tryout generator kunci skor menu akun papan versi
```

Hasil masuk `/tmp/gsc-uji` (gambar layar juga). Skripnya mencetak nilai, bukan pass/fail, jadi baca keluarannya. Yang benar:
- `tryout`: 110 soal, setelah reload `108 1`, skor 440 (140/75/225).
- `generator`: `galat: []`, `deretBeda: [0]`, `impor sama True`.
- `kunci`: 500 venn dan 500 deret, `bedaVenn` 0, `nb` 0.
- `skor`: bandingkan judul dan pita tiap skenario; daftar galat `[]`.
- `akun`: `sandi asli tersimpan? False`, `data sama True`, jumlah a = c = 890, `email bocor? False`, 403/403/401/404, 429 setelah 10 kali gagal, akun diam 6 hari terhapus.
- `menu`, `papan`, `versi`: angka harapan tertulis di sebelah hasilnya.
- Baris terakhir adalah galat konsol. 404 pada uji statis wajar (`/api` tidak ada di server statis); 401 dan 409 pada uji `akun` memang disengaja. Selain itu, dan tulisan `meluber`, berarti rusak.

## Desain "Laut"

- Pemilik menolak desain pertama (merah muda ala LJK) dan suka sekali yang sekarang. Pertahankan.
- Huruf Plus Jakarta Sans lokal. Biru laut `--aksi`, pita biru tua `--pita`. Oranye `--penanda` hanya untuk ambang dan sisa hari. Hijau, kuning, merah hanya untuk status.
- Hindari kesan template AI: tanpa gradien ungu-biru, tanpa kartu putih seragam berbayang, tanpa emoji sebagai ikon.
- Utamanya HP 360–430px. Tombol minimal 44px, mode terang dan gelap, tidak boleh meluber ke samping, animasi harus ada artinya dan mati saat `prefers-reduced-motion`.
- Pemilik suka melihat rancangan layar baru, bukan cuma kodenya. Kirim gambar layar sebelum minta izin gabung.

## Keputusan yang sudah diambil

- Skor hanya dari try out SKD dan mini try out TWK/TIU/TKP. Latihan hanya untuk mencari area lemah.
- Akun cukup email + kata sandi, tanpa verifikasi. Tidak aktif 5 hari dihapus cron tiap jam. Gratis untuk siapa saja.
- Kata sandi: PBKDF2 210 ribu putaran di browser, lalu 5000 di server. Yang di server sengaja kecil karena batas CPU paket gratis.
- Email tidak pernah tampil ke orang lain. Nama bisa diganti, disaring `cekNama`.
- Dua perangkat digabung berdasarkan selisih dari `gsc.dasar` (`gabung` di `akun.js`). Data baru di `ST` harus ikut ditangani di sana, kalau tidak hitungannya hilang atau dobel.
- Tidak mengambil soal dari situs lain karena hak cipta. Semua soal tambahan orisinal (`own: 1`).
