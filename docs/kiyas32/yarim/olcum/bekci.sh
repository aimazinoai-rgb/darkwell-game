# yalnız KENDİ film sürecimi (cek.sh altındaki node film.cjs) durdurur; ses üretimine yer açar
S=/tmp/claude-0/s/287340615725/scratchpad/t
while :; do
  a=$(awk '/MemAvailable/{print int($2/1024)}' /proc/meminfo)
  if [ $a -lt 2800 ] && pgrep -f "/ses/ortam/bin/python" >/dev/null; then
    p=$(pgrep -f "^node tools/film/film.cjs docs/img/taban_a1/taban_a1.mjs $S/"); [ -n "$p" ] && { echo "$(date +%T) bos ${a}MB, kendi çekimimi durdurdum: $(tr '\0' ' ' </proc/$p/cmdline | cut -c60-200)" >> $S/bekci.txt; kill $p; sleep 8; }
  fi; sleep 1; done
