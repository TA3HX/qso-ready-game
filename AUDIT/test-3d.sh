#!/bin/bash
# 3D sürümü: 12 görev gerçek tıklamalarla, 1. görev sürükleyerek, kabloların masa ve cihaz içinden geçmediği ölçülür.
# Kullanım: AUDIT/test-3d.sh "kısa not"   (Chrome ve ekran kartı gerekir; her sayfa ~1 GB, bu yüzden aynı anda en çok 2)
R=$(cd "$(dirname "$0")/.." && pwd); T=$(date -u +%Y%m%dT%H%M%SZ); O="$R/AUDIT/tests/$T-3d.txt"; W=$(mktemp -d); cd "$R/qsoready/3d" || exit 1
PY=$(command -v python3 || command -v python); PYTHONUTF8=1 "$PY" build3d.py > "$W/build" 2>&1 || { cat "$W/build"; echo "HATA VAR: derleme"; exit 1; }
mkdir -p shots; export NODE_OPTIONS=; i=0
for c in "run.js m1,m2" "run.js m3" "run.js m4,m5" "run.js m7" "run.js m6,m8" "run.js m9" "run.js m10" "run.js m11" "run.js m12" "play.js" "run.js m1 tel" "run.js m3 tel" "run.js m7 tel" "stuck.js" "sweep.js t a" "sweep.js t b" "sweep.js t c" "sweep.js t d"; do
  while [ "$(jobs -rp | wc -l)" -ge 2 ]; do wait -n; done; i=$((i+1)); { echo "## $c"; timeout -k 2 110 node $c 2>&1 | grep -vE "^ +[0-9]+,[0-9]+$"; } > "$W/$(printf %02d $i)" & done; wait
{ echo "# $T  $1"; echo "## sha256 docs/3d/index.html"; sha256sum "$R/docs/3d/index.html"; cat "$W"/[0-9]*; } > "$O"
w=$(grep -c " KAZANDI" "$O"); p=$(grep -c "^kazandı true" "$O"); s=$(grep -c "bakış, 0 tanesinde" "$O"); k=$(grep -cE "^[0-9]+ deneme 0 takılma" "$O")
V=$([ "$w" = 15 ] && [ "$p" = 1 ] && [ "$s" = 4 ] && [ "$k" = 1 ] && ! grep -qE "crashed|kazanmadı" "$O" && echo "hata yok" || echo "HATA VAR (görev $w/15, sürükleme $p/1, kablo turu $s/4, tuş yeri $k/1)")
{ echo "## sonuç"; echo "$V"; } >> "$O"; echo "$O"; echo "$V"
