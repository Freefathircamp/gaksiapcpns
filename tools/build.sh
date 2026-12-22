#!/bin/sh
# Isi src/ -> site/. Kode masuk folder versi site/r/<V>/, V = sidik isi src/ dan bank soal, jadi satu halaman tidak pernah mencampur dua rilis.
# Versi yang sedang tayang (dibaca dari origin/main) ikut disimpan, karena beberapa detik setelah rilis masih ada yang memintanya.
# Minify opsional: butuh terser (npm i -g terser).
set -e
cd "$(dirname "$0")/.."
KODE="gen.js viz.js papan.js ruang.js materi.js akun.js app.js gaya.css papan.css ruang.css"
V=$(cat src/* site/bank-*.json site/extras.json tools/build.sh | git hash-object --stdin | cut -c1-10)
TAYANG=$(git show origin/main:site/index.html 2>/dev/null | sed -n 's|.*"r/\([0-9a-f]*\)/app\.js".*|\1|p')
R=site/r/$V; mkdir -p "$R"
cat src/gen-core.js src/gen-deret.js src/gen-analitis.js src/gen-logika.js src/gen-figural.js src/gen-numerik.js > "$R/gen.js"
for f in viz.js papan.js ruang.js materi.js akun.js app.js papan.css ruang.css; do cp "src/$f" "$R/$f"; done
sed 's|url(jakarta.woff2)|url(../../jakarta.woff2)|' src/gaya.css > "$R/gaya.css"
if command -v terser >/dev/null; then for f in "$R"/*.js; do terser "$f" -c -m -o "$f"; done; fi
cp src/jakarta.woff2 src/jakarta-LICENSE.txt src/manifest.webmanifest src/icon.svg site/
sed "s|__V__|$V|" src/sw.js > site/sw.js
cp src/index.html site/index.html
for f in $KODE; do sed "s|=\"$f\"|=\"r/$V/$f\"|" site/index.html > site/.i && mv site/.i site/index.html; done
# buang folder versi selain yang baru dan yang tayang
for d in site/r/*/; do n=$(basename "$d"); if [ "$n" != "$V" ] && [ "$n" != "$TAYANG" ]; then rm -r "site/r/$n"; fi; done
# berkas tanpa versi peninggalan skd-v12: dibuang begitu yang tayang sudah memakai folder versi
if [ -n "$TAYANG" ]; then for f in $KODE; do rm -f "site/$f"; done; fi
echo "versi $V, tayang ${TAYANG:-tanpa folder}"
