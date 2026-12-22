-- gaya orang di ruang ujian dan angka papan peringkat. Kolom baru saja, semua ada nilai bawaannya.
-- gaya -1 = belum memilih; poin disimpan dalam seperempat poin supaya tetap bilangan bulat.
ALTER TABLE akun ADD COLUMN gaya INTEGER NOT NULL DEFAULT -1;
ALTER TABLE akun ADD COLUMN minggu TEXT NOT NULL DEFAULT '';
ALTER TABLE akun ADD COLUMN poin INTEGER NOT NULL DEFAULT 0;
ALTER TABLE akun ADD COLUMN to_skor INTEGER NOT NULL DEFAULT 0;
ALTER TABLE akun ADD COLUMN ikut_to INTEGER NOT NULL DEFAULT 0;
