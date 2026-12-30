# yalnız verilen kökün (kendi başlattığım) altındaki süreçlere oom_score_adj=900
f(){ echo 900 > /proc/$1/oom_score_adj 2>/dev/null; for c in $(pgrep -P $1); do f $c; done; }
f $1
