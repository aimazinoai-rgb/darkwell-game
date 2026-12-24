#!/bin/bash
# Birikimli güncelleme zip'i: ./tools/pack_up.sh <taban commit> <sürüm> "not"  → out/BabaMasallari_guncelleme_<sürüm>.zip
set -e; cd "$(dirname "$0")/.."; T=$(mktemp -d); G="$T/guncelleme"; mkdir -p "$G" out
./build.sh; grep -q "VERSION = '$2'" shared/data.js || { echo "HATA: VERSION $2 değil"; exit 1; }
git diff --quiet HEAD -- public server shared client || { echo "HATA: işlenmemiş değişiklik var"; exit 1; }
git diff --no-renames --name-only --diff-filter=AM "$1" HEAD -- public | node tools/pack_ele.mjs | tar cf - -T - | tar xf - -C "$G"
cp android/server/assets/sim.html "$G/sim.html"; cp dist/sim.bundle.js "$G/sim.bundle.js"
printf '{"ver":"%s","notes":"%s","apk":101}' "$2" "$3" > "$G/version.json"
Z="$PWD/out/BabaMasallari_guncelleme_$2.zip"; rm -f "$Z"; (cd "$T" && zip -q9r "$Z" guncelleme); rm -rf "$T"; unzip -tq "$Z"; ls -la "$Z" | awk '{print $5/1048576 " MiB"}'
