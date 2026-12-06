#!/bin/sh
# kullanım: make_update.sh <sürüm> "<notlar>" <apkVersionCode>
set -e; cd "$(dirname "$0")"; R=$(pwd); ./build.sh
U=.build/upd_$1/guncelleme; rm -rf .build/upd_$1; mkdir -p $U/public $U/apk
cp -r public/. $U/public/; cp dist/sim.bundle.js $U/; cp android/server/assets/sim.html $U/; cp android/KulDiyari.apk $U/apk/
printf '{"ver":"%s","notes":"%s","apk":%s}' "$1" "$2" "$3" > $U/version.json
mkdir -p out && rm -f out/BabaMasallari_guncelleme_$1.zip && (cd .build/upd_$1 && zip -qr "$R/out/BabaMasallari_guncelleme_$1.zip" guncelleme)
ls -la ./out/BabaMasallari_guncelleme_$1.zip
