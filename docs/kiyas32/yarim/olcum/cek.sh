# cek.sh <pc|tel> <sahne> [ek env...]
echo 900 > /proc/self/oom_score_adj; cd /home/user/darkwell-game; S=/tmp/claude-0/s/287340615725/scratchpad/t; m=$1; s=$2; shift 2
export NODE_PATH=/opt/node22/lib/node_modules TOHUM=11 SAHNE=$s SURE=$S/sure.json
if [ $m = pc ]; then export Q=3 W=1280 H=720 ZOOM=.3; else export Q=1 DOKUN=1 HUD=1 W=915 H=412 ZOOM=.03; fi
for a in "$@"; do export "$a"; done
ek=$(echo "${YER:-}" | tr -d ':/'); O=$S/${m}_$s$ek; mkdir -p $O; date +%T; timeout 3000 node tools/film/film.cjs docs/img/taban_a1/taban_a1.mjs $O sorc 2>&1 | cut -c1-2500; date +%T; ls $O | wc -l
