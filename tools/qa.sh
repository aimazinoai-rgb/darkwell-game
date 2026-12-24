#!/bin/sh
# Her geliştirmeden sonra hata kontrolü: derleme + birim testleri + sunucu hata günlüğü + tarayıcı (çökme, kopma, sızıntı, telefon bütçesi).
# Kullanım: ./tools/qa.sh [sınıf]   (çıkış 0 = temiz, 1 = HATA var → teslim etme)
cd "$(dirname "$0")/.." || exit 1
LOG=${TMPDIR:-/tmp}/qa_srv.log; bad=0
./build.sh >/dev/null 2>&1 || { echo "HATA  derleme"; exit 1; }
T=$(node --test --test-reporter=tap test/sim.test.mjs test/dovus29.test.mjs test/gol28.test.mjs test/acilis28.test.mjs test/boss28.test.mjs test/ai.test.mjs test/phys.test.mjs test/village.test.mjs test/moves.test.mjs test/legs.test.mjs test/legs28.test.mjs test/dizilim29.test.mjs test/iz29.test.mjs test/uyum.test.mjs test/ceset29.test.mjs test/denetci.test.mjs test/fate.test.mjs test/skills27.test.mjs test/forms27.test.mjs test/kit28.test.mjs test/kit28x.test.mjs test/bosslar28.test.mjs test/mahzen.test.mjs test/wits.test.mjs test/story27.test.mjs 2>&1); F=$(echo "$T" | sed -n 's/^# fail //p')
[ "$F" = "0" ] && echo "TAMAM birim testleri: $(echo "$T" | sed -n 's/^# pass //p') geçti" || { echo "HATA  birim testleri: $F başarısız"; echo "$T" | grep "^not ok" | head -5; bad=1; }
P=$(timeout 200 node test/pace.mjs 3 | tail -1); echo "$P" | node -e 'const j=JSON.parse(require("fs").readFileSync(0,"utf8").replace(/^\S+ \S+ /,""));const ok=j.kills>=100&&j.death<=6&&j.ups>=5;console.log((ok?"TAMAM":"HATA ")+" oyun zevki (yeni oyuncu, ilk 3 dk): "+j.kills+" öldürme, "+j.multi+" toplu katliam, "+j.ups+" eşya yükseltme, "+j.death+" ölüm");process.exit(ok?0:1)' || bad=1
pkill -f "^node dist/server.cjs" 2>/dev/null; KUL_DEBUG=1 node dist/server.cjs --sunucu --acma > "$LOG" 2>&1 & SP=$!; sleep 3
NODE_PATH=${NODE_PATH:-/opt/node22/lib/node_modules} node tools/qa.cjs "$1" || bad=1
E=$(grep -E "Mesaj hatası|Tick hatası|Yönetici hatası|Kayıt hatası|TypeError|ReferenceError" "$LOG" | head -3)
[ -z "$E" ] && echo "TAMAM sunucu günlüğü: hata yok" || { echo "HATA  sunucu günlüğü: $E"; bad=1; }
kill $SP 2>/dev/null; exit $bad
