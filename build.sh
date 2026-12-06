#!/bin/sh
set -e
cd "$(dirname "$0")"
npx esbuild client/main.js --bundle --format=esm --minify --target=es2020 --outfile=public/game.js --log-level=warning
mkdir -p dist/public dist/sounds
npx esbuild server/node.js --bundle --platform=node --format=cjs --minify --outfile=dist/server.cjs --log-level=warning
npx esbuild server/android.js --bundle --format=iife --minify --target=es2019 --outfile=dist/sim.bundle.js --log-level=warning
cp -r public/. dist/public/
