#!/bin/bash
# bir takım yüzü baştan üretir: ./pisir.sh sorc:m sorc:f barb:m barb:f  (2 işlemci; dosya: /tmp/claude-0/x/yuz/pisir.txt)
cd "$(dirname "$0")"; A=("$@"); n=$(( (${#A[@]}+1)/2 )); { python3 doku.py "${A[@]:0:n}" & [ ${#A[@]} -gt $n ] && python3 doku.py "${A[@]:n}" & wait; python3 disa.py "$@"; cd ../../..; B=("${A[@]/:/_}"); node tools/gt/yuz31/paket.mjs "${B[@]:0:n}" & [ ${#A[@]} -gt $n ] && node tools/gt/yuz31/paket.mjs "${B[@]:n}" & wait; echo "BİTTİ"; } 2>&1 | grep -v "Encoding\|basis_\|Slice" > /tmp/claude-0/x/yuz/pisir.txt
