# bütün eşyaları tam çözünürlükte üretir ve paketler
D=$(cd $(dirname $0); pwd); L="g_plaka g_pence g_deri b_plaka b_deri b_sargi c_plaka c_zincir c_deri c_cubbe h_kukul h_buyucu"; U=$(for a in $L; do echo -n "$a+u "; done); K="m_bless m_soul m_chaos m_life m_rift m_sigil m_creation m_efsane k_scale k_fang k_ember k_sinew k_rune k_ward k_marrow k_hex"
bash $D/hepsi.sh "$L $U" 1024 3; bash $D/hepsi.sh "$K" 512 3
cd $D/../../..; for a in $L $U $K; do echo ${a/+/_}; done | xargs -P 3 -I{} sh -c 'case {} in m_*|k_*) node tools/gt/b30/paket.mjs {} 512;; *) node tools/gt/b30/paket.mjs {} 1024;; esac'
echo TAM
