#!/bin/sh
set -e
cd "$(dirname "$0")"
npx esbuild client/main.js --bundle --format=esm --minify --target=es2020 --outfile=public/game.js --log-level=warning
mkdir -p dist/public dist/sounds
npx esbuild server/node.js --bundle --platform=node --format=cjs --minify --outfile=dist/server.cjs --log-level=warning
npx esbuild server/android.js --bundle --format=iife --minify --target=es2019 --outfile=dist/sim.bundle.js --log-level=warning
rm -rf dist/public; cp -rl public dist/public 2>/dev/null || cp -r public dist/public  # v25: 1,8 GB kopya yerine sabit bağ (derleme 2 dk → 3 sn)
