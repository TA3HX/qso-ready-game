#!/bin/bash
# Yayın: docs/index.html ve docs/3d/index.html'i sunucuya kopyalar, canlı sayfaların özetini yerel dosyalarla karşılaştırır.
# Kullanım: QSO_DEPLOY=kullanici@sunucu QSO_DIR=/sunucudaki/klasor AUDIT/deploy.sh   (SSH anahtarıyla; parola sorulmaz)
# Önce: AUDIT/test-all.sh "not" ve AUDIT/test-3d.sh "not" → "hata yok". Bu betik testleri çalıştırmaz, son test kaydının özetini denetler.
set -euo pipefail
R=$(cd "$(dirname "$0")/.." && pwd); URL=https://qsoready.aprsagent.com/
: "${QSO_DEPLOY:?QSO_DEPLOY=kullanici@sunucu verin}"; DIR=${QSO_DIR:?QSO_DIR=/sunucudaki/klasor verin}
sum(){ sha256sum "$1" | cut -d' ' -f1; }
# son test kaydı bu dosyayı sınamış ve temiz bitmiş olmalı; ikisi de geçmeden hiçbir şey kopyalanmaz
check(){ [ -n "$2" ] || { echo "DUR: $1 için test kaydı yok"; exit 1; }
  grep -q "$(sum "$R/$1")" "$2" || { echo "DUR: son test kaydı ($2) bu $1 dosyasını sınamamış"; exit 1; }
  tail -1 "$2" | grep -qx "hata yok" || { echo "DUR: son test kaydı 'hata yok' ile bitmiyor ($2)"; exit 1; }; }
check docs/index.html "$(ls -t "$R"/AUDIT/tests/*.txt | grep -v -- '-3d\.txt$' | head -1)"
check docs/3d/index.html "$(ls -t "$R"/AUDIT/tests/*-3d.txt | head -1)"
for p in index.html 3d/index.html; do
  scp -q -o BatchMode=yes "$R/docs/$p" "$QSO_DEPLOY:/tmp/qsoready-index.html"
  ssh -o BatchMode=yes "$QSO_DEPLOY" "install -D -m 644 /tmp/qsoready-index.html $DIR/$p && rm /tmp/qsoready-index.html"
  L=$(sum "$R/docs/$p"); C=$(curl -sS "$URL${p%index.html}" | sha256sum | cut -d' ' -f1)
  [ "$C" = "$L" ] && echo "yayında: $URL${p%index.html}  sha256 $L" || { echo "UYARI: canlı sayfa özeti farklı: $p ($C)"; exit 1; }
done
