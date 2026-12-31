#!/bin/bash
# Tüm regresyon testlerini çalıştırır, çıktıyı AUDIT/tests/ altına zaman damgalı yazar.
# Kullanım: AUDIT/test-all.sh "kısa not"
R=$(cd "$(dirname "$0")/.." && pwd); T=$(date -u +%Y%m%dT%H%M%SZ); O="$R/AUDIT/tests/$T.txt"
# v40: parts sit in closed drawers; the hook opens them all in the older tests (node needs a Windows-style path on Windows)
RW=$(cygpath -m "$R" 2>/dev/null || echo "$R"); export NODE_OPTIONS="--require \"$RW/AUDIT/pw-open-drawers.js\""
# v47: the build is a gate, and the sections run side by side (JOBS at a time); the record keeps their fixed order
PY=$(command -v python3 || command -v python); W=$(mktemp -d); JOBS=${JOBS:-3}
if ! (cd "$R/qsoready" && cat src/head.js src/tail.js > src/game.js && PYTHONUTF8=1 "$PY" build.py ../shackvault/out) > "$W/build" 2>&1; then cat "$W/build"; echo "HATA VAR: derleme çalışmadı, testler başlatılmadı"; exit 1; fi
s01(){ echo "## p6/tdocs.js (yayınlanan sayfa: tam belge, UTF-8, telefon genişliği, web fontu yok, dış istek yok)"; (cd "$R/p6" && timeout 100 node tdocs.js 2>&1 | grep -E " page | errs")
}
s02(){ echo "## p6/tfam.js (aprsagent.com aile görünümü: çubuk, alt bilgi, yasal bölüm, tema düğmesi, kontrast ≥ 4,5, telefonda 16 px)"; (cd "$R/p6" && timeout 100 node tfam.js 2>&1 | grep -E " light | dark | look | errs")
}
s03(){ echo "## p6/tdrw.js (çekmece dolabı: türe göre çekmeceler, akordeon, hatırlama, ipucu çekmecesi; değer tablosu kapalı ve A–Z; ® ve ©)"; (cd "$R/p6" && NODE_OPTIONS= timeout 100 node tdrw.js 2>&1 | grep -E " drawers | after | table | errs")
}
s04(){ echo "## p6/tamb.js (arka plan QSO sesi: telsiz açılınca başlar; ses kapalı veya Dinle açıkken susar; HF bilgisayarsız CW, HF bilgisayarla FT8, VHF/UHF FM)"; (cd "$R/p6" && timeout 100 node tamb.js 2>&1 | grep -E "^amb |errs")
}
s05(){ echo "## p6/tconv.js (görev 3: IC-705 / IC-7300 + SW-102HF + AH-705; adaptör çekmecesi dolu, zincir adaptörle kapanır ve RF antene ulaşır)"; (cd "$R/p6" && NODE_OPTIONS= timeout 100 node tconv.js 2>&1 | grep -E "errs|ERR")
}
s06(){ echo "## p6/trear.js (Hepsi görünümü: cihaz panelleri üst üste binmez, dizüstü yan yüzü en az 30 px; 390/1000/1280 px)"; (cd "$R/p6" && NODE_OPTIONS= timeout 100 node trear.js 2>&1 | grep -E "errs|ERR")
}
s07(){ echo "## p6/tswap.js (görev 12: başta masadaki telsizler çekmecede; kapatılıp çekmeceye bırakılan telsiz geri gelir ve yerine konur)"; (cd "$R/p6" && NODE_OPTIONS= timeout 100 node tswap.js 2>&1 | grep -E "^swap|errs|ERR")
}
s08(){ echo "## p6/tburn.js (görev 12: T adaptörüyle IC-7300 yanar; anahtara geçip IC-705 yayın yapınca yanmış telsiz masadayken görev kazanılmaz; T ve anahtar simgeleri SWR metre değil)"; (cd "$R/p6" && NODE_OPTIONS= timeout 240 node tburn.js 2>&1 | grep -E "errs|ERR")
}
s09(){ echo "## chk (metin taraması)"; (cd "$R/p5" && timeout 200 node chk.js 2>&1 | grep -E "^(tr|en) ")
}
s10(){ echo "## p4/t.js (M1-M3)"; (cd "$R/p4" && timeout 300 node t.js 2>&1 | grep -E "errs| win ")
}
s11(){ echo "## p5/t.js (M4)"; (cd "$R/p5" && timeout 300 node t.js 2>&1 | grep -E "errs|tune ok")
}
s12(){ echo "## p5/t5.js (Görev 5 telsiz kontrolü)"; (cd "$R/p5" && timeout 200 node t5.js 2>&1 | grep -E "errs|tune  |Tek kapı|One door")
}
s13(){ echo "## p5/t6.js (Görev 6 log akışı)"; (cd "$R/p5" && timeout 200 node t6.js 2>&1 | grep -E "errs|re-test")
}
s14(){ echo "## p5/tsb.js (serbest mod)"; (cd "$R/p5" && timeout 200 node tsb.js 2>&1 | grep -E "errs|won")
}
s15(){ echo "## p5/tsb2.js (serbest mod: tam istasyon, 6 durum, sıfırlama)"; (cd "$R/p5" && timeout 200 node tsb2.js 2>&1 | grep -E "^(loaded|cat|tune|reset|errs)")
}
s16(){ echo "## p5/tcons.js (bağlantı listesi, kablo vurgusu)"; (cd "$R/p5" && timeout 200 node tcons.js 2>&1 | grep -E "before|picked|cleared")
}
s17(){ echo "## p5/tfx.js (tutma halkası, parlama, ödül geri bildirimi)"; (cd "$R/p5" && timeout 200 node tfx.js 2>&1 | grep -E "ringDuring|errs")
}
s18(){ echo "## p5/tlight.js (otomatik adım ışığı)"; (cd "$R/p5" && timeout 200 node tlight.js 2>&1 | grep -E "^(tr|en) ")
}
s19(){ echo "## p5/tsb3.js (serbest mod: log paneli)"; (cd "$R/p5" && timeout 200 node tsb3.js 2>&1 | grep -E "^(tr|en) ")
}
s20(){ echo "## p6/tbug.js (hata bildir penceresi)"; (cd "$R/p6" && timeout 100 node tbug.js 2>&1 | grep -E "^(open|closed|errs)")
}
s21(){ echo "## p6/tnew.js (yeni telsiz/anten, bant, SWR)"; (cd "$R/p6" && timeout 200 node tnew.js 2>&1 | grep -E "tx  |errs")
}
s22(){ echo "## p6/tpick.js (başlangıç seçimi)"; (cd "$R/p6" && timeout 100 node tpick.js 2>&1 | grep -E "card|after go|errs")
}
s23(){ echo "## p6/t7.js (Görev 7: duplexer/triplexer)"; (cd "$R/p6" && timeout 200 node t7.js 2>&1 | grep -E "tx |errs")
}
s24(){ echo "## p6/t8.js (Görev 8: ağ, HRD ağdan, Remote Server)"; (cd "$R/p6" && timeout 200 node t8.js 2>&1 | grep -E "hrd up|remote|errs")
}
s25(){ echo "## p6/t9.js (Görev 9: tuner, dinleme sesi modu)"; (cd "$R/p6" && timeout 200 node t9.js 2>&1 | grep -E "listen crackle|mode1|tx tuned|errs")
}
s26(){ echo "## p6/tmob.js (dual-band mobil telsizler)"; (cd "$R/p6" && timeout 200 node tmob.js 2>&1 | grep -E " tx |errs")
}
s27(){ echo "## p6/tboth.js (Hepsi görünümü: ön+arka birlikte, seçim kalıcı)"; (cd "$R/p6" && timeout 100 node tboth.js 2>&1 | grep -E " ok |errs")
}
s28(){ echo "## p6/tusb.js (USB/CAT: IC-7300, IC-7610; fabrika menüsü; günlük görev tohumları)"; (cd "$R/p6" && timeout 200 node tusb.js 2>&1 | grep -E "bench|factory|after|errs|PAGEERR")
}
s29(){ echo "## p6/t10.js (Görev 10: duplexer ile iki anten)"; (cd "$R/p6" && timeout 200 node t10.js 2>&1 | grep -E "tx HF|tx 2m|errs|PAGEERR")
}
s30(){ echo "## p6/t11.js (Görev 11: triplexer ile üç anten)"; (cd "$R/p6" && timeout 200 node t11.js 2>&1 | grep -E "tx swapped|tx HF|tx 2m|tx 70cm|errs|PAGEERR")
}
s31(){ echo "## p6/tsb4.js (serbest kurulum: ikinci telsiz, etkin telsiz seçimi)"; (cd "$R/p6" && timeout 200 node tsb4.js 2>&1 | grep -E "chips|tx 705|705 no ant|7300 ant|errs|PAGEERR")
}
s32(){ echo "## p6/tgzv.js (Diamond GZV4000: arka terminal, serbest kurulum)"; (cd "$R/p6" && timeout 200 node tgzv.js 2>&1 | grep -E " wired| on |errs|PAGEERR")
}
s33(){ echo "## p6/t12.js (Görev 12: koaks anahtarı, bir anten iki telsiz)"; (cd "$R/p6" && timeout 200 node t12.js 2>&1 | grep -E "tx |knob|errs|PAGEERR")
}
s34(){ echo "## p6/tcat.js (katalog penceresi: oynanabilir kayıtlar, arama, tür süzgeci)"; (cd "$R/p6" && timeout 100 node tcat.js 2>&1 | tail -2)
}
s35(){ echo "## p6/t17.js (serbest kurulum: ＋/－ ile telsiz ve anten yuvası)"; (cd "$R/p6" && timeout 200 node t17.js 2>&1 | grep -E "start|radio|ant|errs|PAGEERR")
}
s36(){ echo "## p6/t18.js (görev çubuğu: tek Anten/Telsiz düğmesi + etiketli seçici)"; (cd "$R/p6" && timeout 200 node t18.js 2>&1 | grep -E "^(start|m3|3 antenna|1 antenna|share|switch|m1)|errs|PAGEERR")
}
s37(){ echo "## p6/t16.js (çekmece haznesi: sürükleyince beliren hazne, dokunarak da)"; (cd "$R/p6" && timeout 200 node t16.js 2>&1 | grep -E "after drop|after dock|dock while|errs|PAGEERR")
}
s38(){ echo "## p6/t15.js (IC-7300MK2: güç, yayın, USB-C)"; (cd "$R/p6" && timeout 250 node t15.js 2>&1 | grep -E "placed|wired|power on|tx on|usb|errs|PAGEERR")
}
s39(){ echo "## p6/t14.js (adaptörler: N ve BNC adaptörle IC-705 + X50N yayını)"; (cd "$R/p6" && timeout 250 node t14.js 2>&1 | grep -E "x50|adapter|feed|tx 705|errs|PAGEERR")
}
s40(){ echo "## p6/t13.js (hasar modeli: T yakar, koaks anahtarı ve duplexer korur)"; (cd "$R/p6" && timeout 250 node t13.js 2>&1 | grep -E "T wired| via T|duplexer tx|switch tx|chips|errs|PAGEERR")
}
s41(){ echo "## p6/scan.js (tr/en anahtar eşliği, her görev ve dil için metin taraması)"; (cd "$R/p6" && timeout 200 node scan.js 2>&1 | grep -E "^PARITY|^ERRS|bad\":\[[^]]" | sed 's/^ERRS 0 \[\]/errs []/')
}
s42(){ echo "## p6/fuzz.js (rastgele dokunma ve sürükleme, 2 ekran, tohum 1/3)"; (cd "$R/p6" && for sd in 1; do timeout 250 node fuzz.js $sd 2>&1 | grep -E "errs|CONSOLE|PAGEERR" | sed 's/^\(phone\|desk\) errs 0 \[\]/\1 errs []/'; done)
}
s43(){ echo "## p6/fuzz.js (rastgele dokunma ve sürükleme, 2 ekran, tohum 2/3)"; (cd "$R/p6" && for sd in 2; do timeout 250 node fuzz.js $sd 2>&1 | grep -E "errs|CONSOLE|PAGEERR" | sed 's/^\(phone\|desk\) errs 0 \[\]/\1 errs []/'; done)
}
s44(){ echo "## p6/fuzz.js (rastgele dokunma ve sürükleme, 2 ekran, tohum 3/3)"; (cd "$R/p6" && for sd in 3; do timeout 250 node fuzz.js $sd 2>&1 | grep -E "errs|CONSOLE|PAGEERR" | sed 's/^\(phone\|desk\) errs 0 \[\]/\1 errs []/'; done)
}
s45(){ echo "## p6/t19.js (ters kutup: telsiz açılmaz, uçlar düzelince açılır)"; (cd "$R/p6" && timeout 100 node t19.js 2>&1 | grep -E "rev blocked|after fix|errs|PAGEERR")
}
s46(){ echo "## p5/gpng.js (günlük kart: PNG kaydet, sahte downloads ile)"; (cd "$R/p5" && timeout 200 node gpng.js 2026-12-05 2>&1 | grep -E "save btn|saved|errs")
}
s47(){ echo "## p6/tfree.js (serbest kurulum: ikinci anten, dağıtıcı üzerinden yayın ve Tune, dağıtıcıyla iki anten; yanmış telsiz çıkınca mesaj)"; (cd "$R/p6" && NODE_OPTIONS= timeout 240 node tfree.js 2>&1 | grep -E "errs|ERR")
}
s48(){ echo "## p6/tgrab.js (yakın kablo uçları ve düğmeler: her biri kendi merkezinden tutulur; 4 telsiz, 3 görünüm, 2 ekran)"; (cd "$R/p6" && NODE_OPTIONS= timeout 200 node tgrab.js 2>&1 | grep -E "errs|ERR")
}
s49(){ echo "## p6/tval.js (kılavuzlardan düzeltilen değerler: menüler, eski kayıtlar, güç tuşu, metinler)"; (cd "$R/p6" && NODE_OPTIONS= timeout 100 node tval.js 2>&1 | grep -E "errs|ERR|BAD")
}
s50(){ echo "## p5/g.js (günlük, nadir arızalı günler dahil, bölüm 1/2)"; (cd "$R/p5" && timeout 400 node g2.js 2026-12-05,2027-01-27,2027-01-04,2026-12-07 2>&1 | grep -E "^20|  end|errs|faults seen")
}
s51(){ echo "## p5/g.js (günlük, nadir arızalı günler dahil, bölüm 2/2)"; (cd "$R/p5" && timeout 400 node g2.js 2027-01-08,2026-12-09,2026-12-10,2026-12-11 2>&1 | grep -E "^20|  end|errs|faults seen")
}
N=51
for n in $(seq -w 1 $N); do while [ "$(jobs -rp | wc -l)" -ge "$JOBS" ]; do wait -n; done; "s$n" > "$W/$n" 2>&1 & done; wait
{ echo "# $T  $1"; echo "## build"; cat "$W/build"
  echo "## sha256 qso-ready.html"; sha256sum "$R/qsoready/qso-ready.html"
  echo "## sha256 docs/index.html (yayınlanan sayfa)"; sha256sum "$R/docs/index.html"
  for n in $(seq -w 1 $N); do cat "$W/$n"; done
} > "$O" 2>&1; echo "$O"; grep -cE "errs \[\]" "$O" | sed 's/^/temiz errs satırı: /'; G=$(awk '/^## p5\/g.js/{f=1;next} f' "$O"); N=$(echo "$G" | grep -c "^  end"); D=$(echo "$G" | grep -cE "^20[0-9]{2}-"); echo "günlük görev: $(echo "$G" | grep -cE "^  end .*\"d+\"\]")/$D gün çözüldü"
# v48: a mission walk-through that ends without the mission done is a failure (lost clicks and stuck puzzles used to pass)
EKS=""; need(){ local c; c=$(grep -cE "$2" "$O"); [ "$c" -ge "$1" ] || EKS="$EKS\n  $3: $c/$1"; }
D1='"d+"\]'
need 5 "^[dm] m[123] win .*$D1" "görev 1-3"; need 2 "^[dm] tune ok .*$D1" "görev 4"; need 2 "^(ic705|ft891) tune .*$D1" "görev 5"; need 2 "^(tr|en) re-test .*$D1" "görev 6"
need 1 "^dup tx v71 70 .*$D1" "görev 7"; need 2 "^net(7610|705) remote .*$D1" "görev 8"; need 2 "^t9. tx tuned .*$D1" "görev 9"; need 2 "^[dm] tx 2m .*$D1" "görev 10"
need 2 "^[dm] tx 70cm .*\"d{9}\"\]" "görev 11"; need 2 "^[dm] tx 7300 pos 2 .*$D1" "görev 12"; need 8 "^  end .*$D1" "günlük görev"
BOS=$(awk '/^## /{if(h!=""&&h!~/build|sha256|chk|tcat|gpng|g\.js/&&c==0)print h;h=$0;c=0;next}/errs/{c++}END{if(h!=""&&h!~/build|sha256|chk|tcat|gpng|g\.js/&&c==0)print h}' "$O")
V=$(if [ "$N" != "$D" ] || [ "$D" != 8 ] || [ "$(grep -c "faults seen" "$O")" != 2 ]; then echo "HATA VAR (g2.js yarım kaldı)"; elif [ -n "$EKS" ]; then echo "HATA VAR (tamamlanmayan görev, olan/gereken):"; echo -e "$EKS"; elif [ -n "$BOS" ]; then echo "HATA VAR (errs satırı olmayan bölüm, test çökmüş olabilir):"; echo "$BOS"; elif grep -E "errs \[.+\]|errs [0-9]+ \[|CONSOLE|PAGEERR [A-Za-z]|Error" "$O"; then echo "HATA VAR"; else echo "hata yok"; fi)
echo "$V"; { echo "## sonuç"; echo "$V"; } >> "$O"
