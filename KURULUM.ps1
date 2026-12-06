# Baba Masalları — Windows geliştirme ortamı kurulumu (yönetici gerekmez)
# Çalıştırma: powershell -ExecutionPolicy Bypass -File KURULUM.ps1
$ErrorActionPreference = 'Continue'
Set-Location $PSScriptRoot
function Ok($m){ Write-Host "  [TAMAM] $m" -ForegroundColor Green }
function Adim($m){ Write-Host "`n== $m ==" -ForegroundColor Cyan }

Adim "1/6 Temel programlar (Git, Node.js, Python, Java 17)"
foreach ($id in 'Git.Git','OpenJS.NodeJS.LTS','Python.Python.3.12','EclipseAdoptium.Temurin.17.JDK') {
  winget install --id $id -e --silent --accept-package-agreements --accept-source-agreements | Out-Null; Ok $id }
$env:Path = [Environment]::GetEnvironmentVariable('Path','Machine') + ';' + [Environment]::GetEnvironmentVariable('Path','User')

Adim "2/6 Android SDK (build-tools 35, platform 34, adb)"
$sdk = "$env:LOCALAPPDATA\Android\Sdk"
if (-not (Test-Path "$sdk\build-tools\35.0.0")) {
  New-Item -ItemType Directory -Force "$sdk\cmdline-tools" | Out-Null
  $zip = "$env:TEMP\cmdtools.zip"
  Invoke-WebRequest 'https://dl.google.com/android/repository/commandlinetools-win-11076708_latest.zip' -OutFile $zip
  Expand-Archive $zip "$sdk\cmdline-tools" -Force
  if (Test-Path "$sdk\cmdline-tools\latest") { Remove-Item "$sdk\cmdline-tools\latest" -Recurse -Force }
  Rename-Item "$sdk\cmdline-tools\cmdline-tools" 'latest'
  $sm = "$sdk\cmdline-tools\latest\bin\sdkmanager.bat"
  ("y`n" * 20) | & $sm --sdk_root=$sdk --licenses | Out-Null
  & $sm --sdk_root=$sdk 'build-tools;35.0.0' 'platforms;android-34' 'platform-tools'
}
[Environment]::SetEnvironmentVariable('ANDROID_HOME', $sdk, 'User'); $env:ANDROID_HOME = $sdk
$pt = "$sdk\platform-tools"; $up = [Environment]::GetEnvironmentVariable('Path','User')
if ($up -notlike "*$pt*") { [Environment]::SetEnvironmentVariable('Path', "$up;$pt", 'User') }
Ok "ANDROID_HOME = $sdk"

Adim "3/6 Proje paketleri (npm)"
npm ci; if ($LASTEXITCODE -ne 0) { npm install }; Ok "node_modules"

Adim "4/6 Test tarayıcısı (Playwright + Chromium) ve YouTube altyazı aracı"
python -m pip install --quiet playwright youtube-transcript-api; python -m playwright install chromium; Ok "Playwright"

Adim "5/6 Claude Code"
if (-not (Get-Command claude -ErrorAction SilentlyContinue)) { irm https://claude.ai/install.ps1 | iex }
Ok "Claude Code (ilk açılışta tarayıcıdan giriş yapacaksınız)"

Adim "6/6 Doğrulama: derleme + testler"
$p = $PSScriptRoot -replace '\\','/'
& "C:\Program Files\Git\bin\bash.exe" -lc "cd '$p' && ./build.sh && node --test test/sim.test.mjs | grep -E '^# (pass|fail)'"

Write-Host "`nKURULUM BİTTİ. Yeni bir PowerShell açın, bu klasöre gelin ve 'claude' yazın." -ForegroundColor Yellow
Write-Host "İlk mesaj önerisi:  CLAUDE.md'yi oku, v9 full sürüm işine devam et" -ForegroundColor Yellow
