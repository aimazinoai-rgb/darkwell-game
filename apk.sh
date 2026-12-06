#!/bin/sh
# Tam sunucu APK üretimi: ./apk.sh <versionCode> ["sürüm notu"]   (sürüm adı shared/data.js VERSION'dan okunur)
set -e
cd "$(dirname "$0")"
VC=${1:?versionCode gerekli, ör: ./apk.sh 36 "notlar"}; VN=$(grep -o "VERSION = '[^']*'" shared/data.js | cut -d"'" -f2); NOTES=${2:-""}
./build.sh
node --test test/sim.test.mjs >/dev/null || { echo "HATA: testler geçmedi"; node --test test/sim.test.mjs | grep -E "^not ok|error:"; exit 1; }
rm -rf android/server/assets/public && cp -r public android/server/assets/public && cp dist/sim.bundle.js android/server/assets/
node -e "require('fs').writeFileSync('android/server/assets/version.json', JSON.stringify({ver: process.argv[1], notes: process.argv[2]}))" "$VN" "$NOTES"
mkdir -p out && sh android/build_apk.sh android/server out/BabaMasallari_Sunucu.apk "$VC" "$VN"
echo "Tamam: out/BabaMasallari_Sunucu.apk  sürüm $VN  kod $VC"
