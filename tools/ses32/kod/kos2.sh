#!/bin/bash
# kos.sh <S> <is adi> : uret + olc, sirayla; bellek bitip olurse yeniden dener
S=$1; N=$2; cd $S/kod; export OMP_WAIT_POLICY=passive GOMP_SPINCOUNT=0 IP=3 OMP_NUM_THREADS=2 HF_HUB_OFFLINE=1
echo 700 > /proc/self/oom_score_adj; exec 9>$S/kilit; flock 9
for k in 1 2 3 4; do $S/ortam/bin/python uret.py $S $S/$N.json >> $S/$N.log 2>&1 && break; echo "OLDU $k" >> $S/$N.log; sleep 20; done
$S/ortam/bin/python olc.py $S $S/$N.json $S/ham wav > $S/$N.olc.log 2>$S/$N.err
