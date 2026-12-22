# Gak Siap CPNS

Web latihan pribadi SKD dan SKB CPNS (Pranata Komputer BPS).

- `site/` berisi file yang tayang di Cloudflare Pages (tanpa proses build).
- `src/` sumber kode. Jalankan `tools/build.sh` untuk memperbarui `site/`.
- Data soal ada di `site/bank-*.json` dan `site/extras.json`.
- Progres belajar tersimpan di browser (localStorage), tidak dikirim ke server mana pun.
- Tampilan ada di `src/gaya.css`. Warna terang dan gelap cukup diganti di dua blok pertama. Huruf Plus Jakarta Sans disimpan lokal (lisensi OFL, `jakarta-LICENSE.txt`).
