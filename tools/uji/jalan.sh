#!/bin/sh
# Jalankan semua uji: sh tools/uji/jalan.sh [tryout generator kunci skor menu akun papan versi]
# Butuh: python3 + playwright (chromium) + pillow, node, terser. WRANGLER bisa menunjuk ke wrangler yang sudah terpasang.
set -e
cd "$(dirname "$0")/../.."; AKAR=$PWD
export UJI_OUT="${UJI_OUT:-/tmp/gsc-uji}" WRANGLER_SEND_METRICS=false CI=1
W="${WRANGLER:-npx --yes wrangler}"; DAFTAR="${*:-tryout generator kunci skor menu akun papan versi}"
mkdir -p "$UJI_OUT"; sh tools/build.sh
PS=""; PW=""
beres(){ [ -z "$PS" ] || kill $PS 2>/dev/null || true; [ -z "$PW" ] || { pkill -P $PW 2>/dev/null || true; kill $PW 2>/dev/null || true; }; }
trap beres EXIT INT TERM
python3 -m http.server 8123 -d site >/dev/null 2>&1 & PS=$!
case " $DAFTAR " in *" akun "*|*" papan "*)
  rm -rf "$UJI_OUT/st"
  $W d1 migrations apply gaksiapcpns --local --persist-to "$UJI_OUT/st" >"$UJI_OUT/dev.log" 2>&1
  $W dev --local --persist-to "$UJI_OUT/st" --port 8787 --test-scheduled >>"$UJI_OUT/dev.log" 2>&1 & PW=$!
  for i in $(seq 60); do curl -sf http://localhost:8787/api/ruang >/dev/null && break; sleep 1; done;;
esac
sleep 1
echo "== bank"; python3 "$AKAR/tools/uji/bank.py"
for t in $DAFTAR; do echo "== $t"; python3 "$AKAR/tools/uji/$t.py"; done
