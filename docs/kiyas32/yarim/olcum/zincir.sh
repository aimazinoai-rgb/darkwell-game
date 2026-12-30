S=/tmp/claude-0/s/287340615725/scratchpad/t
while read -r a; do [ -z "$a" ] && continue; echo "### $a"; bash $S/cek.sh $a < /dev/null; done < $S/liste > $S/film.txt 2>&1
