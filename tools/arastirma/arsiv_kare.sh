#!/bin/bash
# kare.sh <ad> <archive adresi> <sn...> : her saniyeden tek kare
export http_proxy=$HTTPS_PROXY; A=$1; U=$2; shift 2; R=$(curl -sIL -m 20 -o /dev/null -w '%{url_effective}' "$U")
for t in "$@"; do (timeout 45 ffmpeg -v error -ss $t -i "$R" -frames:v 1 -vf scale=640:-2 -y k/${A}_$(printf %05d $t).jpg 2>&1 | tail -1 | cut -c1-150) & done; wait; ls k/${A}_* 2>/dev/null | wc -l
