# hepsi.sh "ad ad+u …" res [paralel=3]
D=$(cd $(dirname $0); pwd); cd /tmp/claude-0/x/b30; for a in $1; do rm -f $a.log; done; echo $1 | tr ' ' '\n' | xargs -P ${3:-3} -I{} sh -c "timeout 400 python3 $D/esya.py {} $2 > {}.log 2>&1"; for a in $1; do grep -h "Error\|HATA\|BITTI" $a.log | tail -2; done
