#!/bin/bash
# sayfa.sh <kare klasörlerinin kökü> <çıktı klasörü> : kontak sayfalarını üretir (tel_*, pc_*, yol_* klasörlerinden; olanları)
K="python3 -I $(dirname "$0")/kontak.py"; R=$1; O=$2; mkdir -p $O; g(){ [ -d $R/$1 ] && [ -n "$(ls $R/$1)" ]; }
for m in tel pc; do
  g ${m}_beceri && { a=(); n=0; for b in 0 1 2 3 4; do f=($R/${m}_beceri/b${b}_*.jpg); A=(Kor Donan El KulAdimi DusenDag); for i in 1 3 5 7 10 14 19 24; do [ -f "${f[$i]}" ] && a+=("${f[$i]}:${A[$b]} $((i*33))ms"); done; done; KES=.08,.08,.86,.78 $K $O/beceri_$m.jpg 8 236 "${a[@]}"; }
  g ${m}_kalabalik && { a=(); for i in 0 1 2 3 4 5 6 7 8 9; do a+=("$R/${m}_kalabalik/k${i}_tam.jpg:$((i+1))"); done; KES=.1,.05,.85,.9 $K $O/kalabalik_$m.jpg 5 372 "${a[@]}"; }
  g ${m}_gorvan && { d=$R/${m}_gorvan; $K $O/gorvan_$m.jpg 3 560 $d/g0_giris.jpg $d/g1_bas_6.jpg $d/g1_bas_10.jpg $d/g2_orta_les1.jpg $d/g2_orta_les2.jpg $d/g2_orta_sonra.jpg $d/g3_son_halka04.jpg $d/g3_son_halka30.jpg $d/g3_son_halka36.jpg; }
  g ${m}_olum && { a=(); for f in $R/${m}_olum/o*.jpg; do t=$(basename $f .jpg); a+=("$f:olum +${t#*_}sn"); done; $K $O/olum_$m.jpg 4 440 "${a[@]}"; }
done
a=(); for b in ember wave grip ash rock; do i=0; for f in $R/yol_$b/*.jpg; do [ -f $f ] && a+=("$f:$b yol$((i/2+1)) $([ $((i%2)) = 0 ] && echo basi || echo sonu)"); i=$((i+1)); done; done; [ ${#a[@]} -gt 0 ] && KES=.15,.05,.85,.9 $K $O/yollar_tel.jpg 6 300 "${a[@]}"
ls -la $O/*.jpg | awk '{print $5,$9}'
