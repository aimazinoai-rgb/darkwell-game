#!/bin/sh
# Masaüstü başlatıcı exe → out/BabaMasallari_Masaustu.zip. Aynı Node sürümünün resmî Windows dosyası indirilir ve özeti doğrulanır.
set -e
cd "$(dirname "$0")/../.."; V=$(node -v); B=${TMPDIR:-/tmp}/bm_win; mkdir -p "$B" out; U=https://nodejs.org/dist/$V
O=$(curl -fsS "$U/SHASUMS256.txt" | awk '$2=="win-x64/node.exe"{print $1}'); [ -n "$O" ]
echo "$O  $B/node.exe" | sha256sum -c - >/dev/null 2>&1 || curl -fsS -o "$B/node.exe" "$U/win-x64/node.exe"; echo "$O  $B/node.exe" | sha256sum -c -
cp tools/win/baslat.cjs "$B/baslat.cjs"; printf '{"main":"%s/baslat.cjs","output":"%s/sea.blob","disableExperimentalSEAWarning":true}' "$B" "$B" > "$B/sea.json"
node --experimental-sea-config "$B/sea.json"; cp "$B/node.exe" "$B/BabaMasallari.exe"
npx --yes postject@1.0.0-alpha.6 "$B/BabaMasallari.exe" NODE_SEA_BLOB "$B/sea.blob" --sentinel-fuse NODE_SEA_FUSE_fce680ab2cc467b6e072b8b5df1996b2
rm -f out/BabaMasallari_Masaustu.zip; (cd "$B" && zip -9q "$OLDPWD/out/BabaMasallari_Masaustu.zip" BabaMasallari.exe); ls -la out/BabaMasallari_Masaustu.zip
