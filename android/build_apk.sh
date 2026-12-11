#!/bin/sh
# kullanım: build_apk.sh <app_dir> <out.apk> <versionCode> <versionName>
# Linux ve Windows (Git Bash) üzerinde çalışır. SDK yolu: ANDROID_HOME (yoksa ANDROID_SDK_ROOT).
set -e
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
SDK="${ANDROID_HOME:-${ANDROID_SDK_ROOT:-$HOME/android/sdk}}"; BT="$SDK/build-tools/35.0.0"; AJ="$SDK/platforms/android-34/android.jar"
[ -f "$AJ" ] || { echo "HATA: Android SDK bulunamadı ($SDK). KURULUM.ps1 çalıştırın veya ANDROID_HOME ayarlayın."; exit 1; }
AAPT2="$BT/aapt2"; [ -f "$AAPT2.exe" ] && AAPT2="$AAPT2.exe"; ZA="$BT/zipalign"; [ -f "$ZA.exe" ] && ZA="$ZA.exe"
APP=$1; OUT=$2; VC=$3; VN=$4; W="$ROOT/.build/apk_$(basename "$APP")"
rm -rf "$W"; mkdir -p "$W/gen" "$W/cls" "$W/dex"
"$AAPT2" compile --dir "$APP/res" -o "$W/res.zip"
"$AAPT2" link -o "$W/base.apk" -I "$AJ" --manifest "$APP/AndroidManifest.xml" "$W/res.zip" --java "$W/gen" -A "$APP/assets" --min-sdk-version 24 --target-sdk-version 34 --version-code $VC --version-name $VN
javac -nowarn -source 11 -target 11 -cp "$AJ" -d "$W/cls" $(find "$W/gen" "$APP/src" -name '*.java') 2>&1 | grep -v -E 'JAVA_TOOL|_JAVA_OPTIONS|bootstrap|warning' || true
java -cp "$BT/lib/d8.jar" com.android.tools.r8.D8 --min-api 24 --lib "$AJ" --output "$W/dex" $(find "$W/cls" -name '*.class')
cp "$W/base.apk" "$W/u.apk"; (cd "$W/dex" && jar uf ../u.apk classes.dex 2>/dev/null || zip -q -u ../u.apk classes.dex)
"$ZA" -f 4 "$W/u.apk" "$W/a.apk"
KS="$ROOT/android/kul.jks"   # İMZA ANAHTARI: kaybolursa telefondaki oyun güncellenemez, silmeyin!
[ -f "$KS" ] || { echo "HATA: android/kul.jks yok. Yeni anahtar ÜRETİLMEZ (telefondaki oyun güncellenemez olur): Emre Bey'deki yedek kul.jks dosyasını android/ klasörüne koyun."; exit 1; }
java -jar "$BT/lib/apksigner.jar" sign --ks "$KS" --ks-pass pass:kuldiyari --key-pass pass:kuldiyari --out "$OUT" "$W/a.apk"
ls -la "$OUT"
