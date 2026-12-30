S=/tmp/claude-0/s/287340615725/scratchpad/t; cd /home/user/darkwell-game; echo 900 > /proc/self/oom_score_adj; while pgrep -f "^bash $S/zincir.sh" >/dev/null; do sleep 5; done
export NODE_PATH=/opt/node22/lib/node_modules TOHUM=11 ISIN=2 Q=1 DOKUN=1 W=915 H=412 ZOOM=.03
for b in ember wave grip ash rock; do echo "### $b"; BECERI=$b timeout 1200 node tools/film/film.cjs tools/film/yol31.mjs $S/yol_$b sorc 2>&1 | cut -c1-250; done > $S/yol.txt 2>&1
