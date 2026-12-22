#!/bin/sh
# Gabung generator dan salin file ke folder site/.
# Minify opsional: butuh terser (npm i -g terser).
set -e
cd "$(dirname "$0")/.."
cat src/gen-core.js src/gen-deret.js src/gen-analitis.js src/gen-logika.js src/gen-figural.js src/gen-numerik.js > site/gen.js
cp src/app.js src/viz.js src/papan.js src/papan.css src/ruang.js src/ruang.css src/akun.js src/materi.js src/index.html src/gaya.css src/jakarta.woff2 src/jakarta-LICENSE.txt src/sw.js src/manifest.webmanifest src/icon.svg site/
if command -v terser >/dev/null; then for f in gen.js app.js materi.js viz.js papan.js ruang.js akun.js; do terser site/$f -c -m -o site/$f; done; fi
