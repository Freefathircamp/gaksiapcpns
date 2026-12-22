# Handoff: branch `menu-ruang-soal`

Ditulis 22 Desember 2026. Aturan umum ada di `CLAUDE.md`.

## Posisi

- Keempat fitur (soal TWK/TKP, menu harian, ruang ujian 3D, papan peringkat) sudah digabung ke `main` dengan izin pemilik, 22 Desember 2026.
- Sudah tayang dengan izin pemilik, 22 Desember 2026: rapian tampilan laptop, kartu papan peringkat di Beranda (`VIZ.juara`), dan dua perbaikan bug (menu dari bank kosong, layar dinding ruang).
- Susunan laptop ada di akhir `src/gaya.css`: `.kolom` hilang di HP dan urutannya dari `u1`..`u6`; di laptop (1080px ke atas) tiap kolom mengalir sendiri.
- `0002_papan.sql` sudah diterapkan ke D1 asli lewat API. Catatan `d1_migrations` di sana **tidak ada**, jadi jangan jalankan `wrangler d1 migrations apply --remote` begitu saja: 0002 akan gagal karena kolomnya sudah ada. Migrasi berikutnya jalankan berkasnya saja: `npx wrangler d1 execute gaksiapcpns --remote --file server/migrations/NAMA.sql`.
- Ruang 3D baru diuji di Chromium komputer, belum di HP sungguhan. Pendaftaran di situs yang tayang juga belum pernah diuji dari sini.
- Sudah tayang dengan izin pemilik, 22 Desember 2026 (`skd-v10`): "Ingat saya" di halaman masuk, dan tawaran "Versi baru siap" (`#versi`, ditahan selama ada sesi soal yang terbuka).
- Sudah tayang dengan izin pemilik, 22 Desember 2026 (`skd-v11`): tiga teratas naik perahu kertas di atas ombak, menggantikan pose lipat tangan bertiga. Perahu dan orangnya difoto dari model 3D (`VIZ.perahu` di `ruang.js`), laut dan mercusuarnya SVG (`ombak` di `papan.js`), nama memakai margin persen supaya selalu di bawah perahunya.
- Sudah tayang dengan izin pemilik, 22 Desember 2026 (`skd-v12`): laut di papan bergerak (`ombakHidup` di `papan.js`). Semua bentuk adalah fungsi waktu `t`, sekitar 30 gambar per detik, berhenti saat tidak kelihatan atau `prefers-reduced-motion`. Kayuhan dayung = 5 pose yang difoto bergiliran lewat `VIZ.perahu(K, ayun)`.
- Sudah tayang dengan izin pemilik, 22 Desember 2026 (versi `9b1cd66375`): (1) folder versi `site/r/<versi>/` supaya halaman tidak mencampur dua rilis; `sw.js` menolak dipasang kalau halamannya belum versi yang sama, dan `index.html` memuat ulang sendiri kalau kode versinya belum ada di server (diuji di `versi`). (2) Pulau dan mercusuar digambar ulang (`PULAU` di `papan.js`). Berkas kode tanpa versi di akar `site/` sengaja masih ada untuk peralihan dari `skd-v12`; `build.sh` membuangnya di rilis sesudahnya.
- "Ingat saya" dimatikan = kue tanpa `Max-Age` bertanda `s` di ujung nilainya, tanpa kolom baru di D1. Saat browser dibuka lagi, `AKUN.siap()` membersihkan data akun di perangkat, kecuali ada progres yang belum terkirim. Browser yang disetel memulihkan tab bisa ikut memulihkan kuenya.

Permintaan pemilik: "boleh yang no 1 dan no 3. sekalian pengen ganti/nambah visualisasi ruangan dong, yang lebih menarik tapi gak alay. terus biar compe ada leaderboard?"
No 1 = perbanyak soal TWK dan TKP, no 3 = menu harian otomatis.

Rincian di bawah adalah catatan rancangan. Kalau berbeda dengan kode, kode yang berlaku.

## 1. Soal TWK dan TKP orisinal

Sekarang 406 soal: TWK 48, TKP 55, TIU 63, SKB 240. Target jangka panjang yang pernah ditawarkan 200 TWK + 200 TKP. Mulai sekitar 50 TWK + 30 TKP supaya pemilik bisa menilai mutunya.

Taruh di `site/bank-5.json`, formatnya:

```json
{"id":"TWK-A001","j":"SKD","s":"TWK","tp":"UUD 1945 kewenangan MK","d":2,"src":"Soal orisinal","q":"...","o":["","","","",""],"k":2,"e":"pembahasan","ref":"Pasal 24C ayat (1) UUD 1945","own":1}
```

- TKP: tambah `"sc":[1,5,2,4,3]` (poin tiap opsi, permutasi 1–5, `k` = yang bernilai 5), dan `e` diawali "Urutan poin: A=1 B=5 ...".
- `ref` field baru; perlu ditampilkan di `explain()` (`src/app.js`).
- `tp` menentukan subtopik lewat `subTopik()`:
  - TWK, dicek berurutan: Pancasila; UUD / Pasal / peraturan perundang; NKRI; Integritas / Gratif / Konflik; Bela; Nasional; Bahasa; selain itu "Sejarah kebangsaan".
  - TKP: Pelayanan; Jejaring; Sosial; Teknologi / TIK; Antirad; selain itu Profesionalisme.
- Panjang opsi seimbang (kunci jangan selalu yang terpanjang), letak kunci tersebar, soal hukum dicocokkan ke sumber resmi.
- Buat pemeriksa otomatis: 5 opsi unik, `k` 0–4, `sc` permutasi, id unik, sebaran kunci, tidak mirip soal lama.
- Hindari fakta yang gampang berubah atau diperdebatkan: ambang pencalonan presiden, jumlah provinsi, penulisan "Maha".

Sudah ada di bank TWK, jangan diulang: Pasal 1(3), 27/30, 28J, 31(4), 33, 34; MK dan MA, KY, DPD; Sutasoma, Piagam Jakarta; Wawasan Nusantara, urusan absolut, daerah khusus; parsel vendor, konflik kepentingan, spesifikasi merek, tanggal mundur, antrean titipan; kalimat efektif, kata baku, ejaan dokumen, kalimat ambigu; hoaks dan data palsu.

### Fakta yang sudah dicek

Gratifikasi (UU 31/1999 jo. UU 20/2001 Pasal 12B dan 12C; Peraturan KPK 2/2019 yang diubah Peraturan KPK 1/2026):
- Lapor ke KPK paling lambat 30 hari kerja sejak diterima. KPK menetapkan statusnya dalam 30 hari kerja sejak laporan diterima. Lewat UPG paling lama 10 hari kerja.
- Batas wajar: pernikahan/adat/agama Rp1,5 juta per pemberi; sesama rekan bukan uang Rp500 ribu per pemberi, total Rp1,5 juta setahun.
- Laporan tidak lengkap lebih dari 20 hari kerja tidak ditindaklanjuti.
- hukumonline kini menulis dasar pasalnya "jo. UU 1/2026". Cek dulu sebelum menulis rumusan pidananya.
- Naskah: https://peraturan.go.id/files/peraturan-kpk-no-1-tahun-2026.pdf

Bela negara (UU 23/2019, https://jdih.setkab.go.id/PUUdoc/175975/UU_Nomor_23_Tahun_2019.pdf):
- Pasal 6(2): pendidikan kewarganegaraan; pelatihan dasar kemiliteran secara wajib; pengabdian sebagai prajurit TNI sukarela atau wajib; pengabdian sesuai profesi.
- Pasal 7(3), nilai dasar: cinta tanah air; sadar berbangsa dan bernegara; setia pada Pancasila sebagai ideologi negara; rela berkorban; kemampuan awal bela negara.
- Pasal 4: ancaman militer, nonmiliter, hibrida.
- Komponen Utama = TNI. Cadangan = dikerahkan lewat mobilisasi, warga masuk secara sukarela (Pasal 28(2)). Pendukung = meningkatkan kekuatan komponen utama dan cadangan.

UUD 1945 (naskah satu kesatuan, https://jdih.bkn.go.id/common/dokumen/UUD NEGARA RI 1945.pdf). Ini ringkasan mesin, jadi kalau mengutip bunyi pasal, buka naskahnya:

| Pasal | Inti |
|---|---|
| 6A(3) | Menang bila >50% suara dan minimal 20% di lebih dari setengah jumlah provinsi |
| 7B(3), (4), (7) | DPR ke MK: 2/3 dari yang hadir, dihadiri 2/3 anggota. MK memutus maks. 90 hari. MPR: hadir 3/4, setuju 2/3 dari yang hadir |
| 7C | Presiden tidak dapat membekukan/membubarkan DPR |
| 8(1), (2), (3) | Presiden berhalangan tetap: diganti Wapres. Wapres kosong: MPR 60 hari, dua calon dari Presiden. Keduanya: Menlu, Mendagri, Menhan bersama; MPR 30 hari |
| 11(1) | Perang, damai, perjanjian: dengan persetujuan DPR |
| 13 | Duta: memperhatikan pertimbangan DPR |
| 14(1), (2) | Grasi dan rehabilitasi: pertimbangan MA. Amnesti dan abolisi: pertimbangan DPR |
| 18(5) | Otonomi seluas-luasnya, kecuali urusan yang ditentukan UU sebagai urusan Pusat |
| 18B(2) | Pengakuan kesatuan masyarakat hukum adat |
| 20(5) | RUU disetujui bersama tapi tidak disahkan 30 hari: sah menjadi UU, wajib diundangkan |
| 20A(1) | Fungsi DPR: legislasi, anggaran, pengawasan |
| 22 | Perpu saat kegentingan memaksa; persetujuan DPR di sidang berikut; kalau tidak, dicabut |
| 22C(2) | Anggota DPD tiap provinsi sama, total maks. 1/3 anggota DPR |
| 22E(1), (3), (4) | Luber jurdil tiap 5 tahun. DPR/DPRD: partai politik. DPD: perseorangan |
| 23(3) | RAPBN ditolak DPR: pakai APBN tahun lalu |
| 23E, 23F(1) | BPK bebas dan mandiri; anggotanya dipilih DPR memperhatikan pertimbangan DPD, diresmikan Presiden |
| 24A(1) | MA: kasasi, uji peraturan di bawah UU |
| 24C(1), (3) | MK: uji UU, sengketa kewenangan lembaga, pembubaran parpol, hasil pemilu. 9 hakim: 3 MA, 3 DPR, 3 Presiden |
| 28I(1) | Hak yang tidak dapat dikurangi dalam keadaan apa pun |
| 30(2)–(4) | Sishankamrata; TNI dan Polri kekuatan utama, rakyat pendukung |
| 32(1), (2) | Memajukan kebudayaan nasional; menghormati dan memelihara bahasa daerah |
| 37(1), (3), (4), (5) | Usul 1/3 anggota MPR; hadir 2/3; setuju 50% + 1 seluruh anggota; bentuk NKRI tidak dapat diubah |

Belum dicek: aturan EYD V. Rujukannya https://ejaan.kemendikdasmen.go.id.

## 2. Menu harian

"Hari ini: 10 soal posisi orang, 5 soal salah, 5 SKB", disusun dari area lemah.

- Simpan `ST.menu = {hari, item: [{j, p, n, done}]}`, dibuat sekali per hari (tanggal WIB) dan tidak berubah sampai besok.
- Isi: soal salah yang waktunya diulang (5–10), topik TIU terlemah (10), subtopik TWK/TKP terlemah (5), SKB terlemah (5–10). Kalau sudah lebih dari 7 hari sejak try out SKD, sarankan try out.
- Tiap butir memakai `startPractice(p, n, mode)`; bentuk `p`: `tiu:`, `an:`, `dr:`, `hr`, `lg:`, `sub:`, `grp:TWK|Topik`, `skb:`.
- Sesi membawa nomor butir; `finish()` menandai selesai kalau minimal 80% dijawab.
- Kartu di beranda: daftar, perkiraan menit, tombol "Kerjakan berikutnya". Pengguna baru tanpa data harus tetap dapat menu yang masuk akal.
- `ST.menu` ikut disinkron. Di `gabung()`: hari yang sama, `done` digabung; beda hari, ambil yang terbaru.

## 3. Ruang ujian

Pemilik suka konsep ruang ujian, menolak versi isometrik ("serem amat mukanya") dan yang terlalu penuh, lalu memilih 3D ringan dengan satu ruangan utuh.

- `src/ruang.js`: WebGL polos tanpa pustaka, sekitar 12 KB terkompres. `VIZ.ruangHidup(el, {orang, saya, no, ringkas, onPilih, onHilang})` mengembalikan `{baru, pilih, hentikan}`.
- 12 kursi per ruang (3 x 4). Angkanya ada di dua tempat dan harus sama: `ISI_RUANG` di `server/index.js` dan `src/app.js`.
- `ringkas` (beranda, halaman depan): dua baris saja, tempat duduk sendiri atau yang paling ramai.
- Gerak hanya dari kejadian: datang lewat pintu, pergi, diketuk, sesekali mengetik. Kalau tidak ada yang bergerak, tidak ada gambar baru yang dihitung.
- Layar di dinding = yang belajar dan soal hari ini di ruang itu. Jam, langit, dan cahaya mengikuti WIB. Oranye = kursi sendiri dan sisa 2 hari atau kurang.
- Dinding samping memudar kalau kamera ada di baliknya. Tanpa WebGL tampil daftar nama yang bisa diketuk.
- `VIZ.gaya(i)`: potret dari model yang sama, dipakai di halaman akun dan papan peringkat. Cadangannya `VIZ.siluet` di `papan.js`.

## 4. Leaderboard

- Mingguan, mulai lagi tiap Senin 00.00 WIB, supaya pendatang baru punya peluang.
- Poin = benar − salah/4, supaya asal klik tidak menguntungkan. Simpan `ST.poin[tanggal] = {b, s}`.
- TKP tidak punya benar/salah, jadi tentukan dulu cara hitungnya.
- Tab: Poin minggu ini, Skor try out (harus dinyalakan sendiri, bawaan mati), Beruntun. Tampil 10 besar + peringkat sendiri (`GET papan`).
- Hormati `tampil = 0`. Jangan kirim email atau id. Batasi nilai di server dengan `angka()`; angka tetap berasal dari browser, jadi bisa dicurangi. Ini hiburan, bukan penilaian resmi.
- Perbarui teks "Yang kelihatan orang lain" di halaman akun.

Migrasi `server/migrations/0002_papan.sql`: tambah kolom ke `akun`: `minggu`, `poin`, `to_skor`, `ikut_to`, `gaya`.

- Sudah diterapkan ke D1 asli, lihat "Posisi".
- Tambah kolom saja, dengan nilai bawaan, supaya versi yang sedang tayang tetap jalan.
- Migrasi berikutnya juga mengubah database asli, jadi minta izin pemilik dulu.

## 5. Penutup

1. Tambah uji untuk bank baru, menu, papan, dan `gabung()` dengan data baru; jalankan `sh tools/uji/jalan.sh`.
2. Lihat sendiri gambar layarnya di 360px, 390px, laptop, terang dan gelap.
3. Naikkan versi service worker, build, commit `site/`.
4. Kirim gambar ke pemilik, tunggu izin, migrasi D1, baru gabung ke `main`.

Rancangan layar lama ada di canvas Claude milik pemilik ("Gak Siap CPNS"), bukan di repo. Kode yang berlaku kalau keduanya berbeda.

## Ide lain, belum diminta

Target skor pribadi, ulangan berjarak, catatan alasan salah.
