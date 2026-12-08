#!/bin/sh
# Hafif sunucu APK'sı (oyun içeriği yok, ~1 MB): ./apk_slim.sh <versionCode>
# İçerik "Güncelleme Yükle" ile gelen zip'lerden (live/) okunur. APK sürümü 0.0.0 → yüklü içeriği asla silmez.
set -e
cd "$(dirname "$0")"
VC=${1:?versionCode gerekli}; VN=$(grep -o "VERSION = '[^']*'" shared/data.js | cut -d"'" -f2)
./build.sh
W=.build/slim_app; rm -rf "$W"; mkdir -p "$W/assets"
cp -r android/server/AndroidManifest.xml android/server/res android/server/src "$W/"
cp android/server/assets/sim.html dist/sim.bundle.js "$W/assets/"
echo '{"ver":"0.0.0","notes":"hafif APK: içerik güncelleme zip parçalarından"}' > "$W/assets/version.json"
mkdir -p out && sh android/build_apk.sh "$W" out/BabaMasallari_Sunucu_hafif.apk "$VC" "$VN-hafif"
