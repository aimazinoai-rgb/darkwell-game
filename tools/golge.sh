#!/bin/bash
# Oyundaki bütün özel gölgelendiricilerin tarifini toplar (sınıf takımları + boss dövüşleri) → public/assets/golge.json. Yeni efekt eklenince çalıştır. Sunucu 7777 açık olmalı.
cd "$(dirname "$0")/.."; O=${1:-/tmp/golge}; mkdir -p "$O"; export NODE_PATH=${NODE_PATH:-/opt/node22/lib/node_modules} O W=160 H=90 Q=2 ADET=8
{ for c in barb hunter plague necro crusader monk bloodknight tempest druid alch; do echo "$c takim28.mjs $c -"; done; echo "sorc sorc28.mjs sorc -"; for b in butcher:d1 bonequeen:d2 azgarath:d3 frostking:d4 mushking:d5 ashdragon:d6 ashking:d7; do echo "${b#*:} bosstel28.mjs sorc ${b%:*}"; done; echo "rift rift29.mjs sorc -"; } | xargs -P 3 -L 1 bash -c '[ -s "$O/$0.json" ] || BOSS=$3 GOLGE="$O/$0.json" timeout 280 node tools/film/film.cjs tools/film/$1 "$O/k_$0" $2 > "$O/$0.txt" 2>&1; echo "$0 $(tail -1 "$O/$0.txt" | cut -c1-80)"'
python3 tools/golge.py "$O"
