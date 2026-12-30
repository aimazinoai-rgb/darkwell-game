# İş 2 ses kaynağı: FSD50K (Freesound CC0 / CC BY) içinden adı ve etiketiyle seçilmiş kayıtlar → olaylara kes, .pkl
# python -I ses33_al.py META ÇIKTI.pkl    (META: dev.csv eval.csv dev_clips_info_FSD50K.json eval_clips_info_FSD50K.json)
import json,re,sys,csv,io,urllib.request,pickle,numpy as np,soundfile as sf
from concurrent.futures import ThreadPoolExecutor
from scipy.signal import resample_poly
M,OUT=sys.argv[1:3]; SR=44100; I={}
for s in ('dev','eval'):
    L={r['fname']:set(r['labels'].split(',')) for r in csv.DictReader(open(f'{M}/{s}.csv'))}
    for k,v in json.load(open(f'{M}/{s}_clips_info_FSD50K.json')).items(): I[k]=(v['title'],v['uploader'],v['license'],s,L.get(k,set()))
YUR={'Walk_and_footsteps','Run'}
BF=r'heel|squeak|carpet|child|kid|scream|dog|horse|cow|chicken|bird|music|loop|synth|breath|zip|traffic|car |keys|voice|talk|people|crowd|toy|game|robot|metal|ladder|elevator|squirrel|flip|slipper|bare.?feet|barefoot|socks|lino|corrida|jogger|thunder|door|glitch|mask|clog|monkey|ballerina|onoff|shuffle|trip|tram'
BA=r'synth|cartoon|8.?bit|beep|music|melod|chord|snare|kick|drum|bass|laser|sci.?fi|robot|toy|comic|funny|guitar|piano|retro|phone|\bcar\b|cars|traffic|toilet|baby|laugh|electronic|processed|radio|train|engine|motor|plane|speech|talk|voice|people|kids|child|city|urban|street|tv\b|computer|fan\b|fridge|kitchen|shower|sink|faucet|bath|game|glitch|modem|ship|boat|bus\b|school|remix|fx\b|bowling|gun|coffee|cork|egg|carrot|snack|chips|firecr|firework|skate|bike|bicyc|glass|bottle|zip'
def ara(lb,rx,bn,n):
    r,b=re.compile(rx,re.I),re.compile(bn,re.I); o=[]
    for k,(t,u,l,s,e) in I.items():
        t=t.replace('_',' ')
        if ('/by/' in l or '/zero/' in l) and (not lb or e&lb) and r.search(t) and not b.search(t) and not e&{'Music','Musical_instrument','Speech','Human_voice','Vehicle','Laughter'}: o.append(k)
    return o[:n]
no=lambda s:s.split()
# ad: (klipler, olay süresi en çok, klip başına olay); süre 0 = uzun yatak (kesilmez)
R={
# adımlar
'a_tas':(ara(YUR,r'tile|concret|beton|stone|pav(ing|ement)|cement|cobble|basement|cave',BF+r'|snow|gravel|grass|wood|leaves|stony|beach|river',46),.42,8),
'a_ahsap':(ara(YUR,r'wood|mader|parquet|plank|\bdeck|dock|wharf',BF+r'|snow|wooded|Wet',44),.42,8),
'a_toprak':(ara(YUR,r'dirt|soil|earth|ground|grass|\bpath|trail',BF+r'|snow|wood|gravel|wet|play|paving',40),.45,8),
'a_kum':(no('335181 74924 321841 278925 278926 278928 278931'),.45,8),
'a_kar':(ara(YUR|{'Crushing'},r'snow|schnee',BF,40),.5,8),
'a_buz':(no('416967 405633 405632 405634 263920'),.45,8),
'a_cakil':(ara(YUR,r'gravel|pebble|stony|rocky beach|grava|rubble',BF+r'|snow|leather bag|climbing',34),.45,8),
'a_su':(no('249930 194991 194993 404472 389300 189229 335760 343367 258004'),.6,10),
'a_camur':(no('85604 30934 148972 172892 187618 259658 259657'),.55,10),
'a_dal':(no('257094 257093 257092 257100 257101 257104 257105 322415 164472 144890 144945 82802 319231 319230 354095 354102 354103 415289 415284 68690 378287 278875 212829'),.4,4),
'a_yaprak':(no('421791 62303 27977 85601 85602 106115 422739 422745 379175 235514 207125 259697'),.45,8),
# malzeme
'kemik':(no('395423 362967 249811 333910 362965 257926 362974 362970 362969 202102 362971 362966 379342 362964 403642 403645 403644 403643 403646 355052 382258 234235 264480 160828 114244 114245 114242 114246 379012 234613 134025 21915'),.6,5),
'kabuk':(no('336625 336627 336624 336623 336619 336622 336615 114244 114245 114242 114246 379012 379010 234613 378288 264480 382258 352207 257792 71901'),.45,5),
'tas':(ara(None,r'rock|stone|rubble|debris|boulder|brick|concrete|slate|marble',BA+r'|walk|step|foot|run|rock.?(band|n)|beach|metal|grind|sharpen|mow|shape|sliding door',120),1.4,3),
'ahsap':(ara(None,r'wood|crate|barrel|plank|timber|\blog\b|axe',BA+r'|walk|step|foot|run|woods|wind|door|bird|block|squeak|creak|saw|flute|chime|stick|clave|pecker|instrument|fire|burn|stove|flame|hammering',130),.7,3),
'celik':(ara(None,r'sword|blade|armou?r|shield|clang|clank|anvil|steel|\biron\b|metal.?(hit|impact|clash|bang|plate)',BA+r'|door|walk|step|gate|bell|scrape|sharp|draw|sheath|electric|spoon|cup|pan\b|solder|Pneu|weld|burn',130),1.1,3),
'et':(ara(None,r'flesh|gore|splat|stab|meat|butcher|squelch|wet.?(hit|impact|smack|slap)|watermelon|cabbage|melon|punch',BA+r'|walk|step|foot|eat|chew|fry|cook|sizzl|grill|lunch|water\)',70),.6,3),
'govde':(ara(None,r'body.?(fall|hit|impact|slam)|thud|thump|heavy.?(impact|hit|drop)|(impact|hit).?heavy|sandbag|punching|drop.*(bag|sack)',BA+r'|step|foot|heart|door|locker',90),.6,2),
'buz':(no('426204 426205 420877 420876 420878 406071 406073 406074 406076 28658 329744 263905 262635 263925 263931 177214 262632 262634 211163 211165 420558 101734 267573 342546 398878'),1.0,4),
'cam':(ara({'Shatter','Glass','Crack'},r'shatter|smash|break','plate|dish|kids|plastic|music|synth|light ?bulb|remix|door',50),.9,2),
'kumas':(no('280205 244978 244976 244979 244977 389170 161415 367328 371717 181936'),1.6,3),
'zincir':(no('431156 386213 340534 104003 238403 386173 386172 147589 138341'),1.8,3),
'savur':(ara({'Whoosh_and_swoosh_and_swish'},r'whoosh|swoosh|swish|swing|air','laser|sci|synth|fire|flame|car|zorro',50),.5,2),
'su':(ara({'Splash_and_splatter','Liquid','Gurgling'},r'splash|plop|slosh|puddle|mud|bubble|gurgl',BA+r'|dive|pool|swim|bucket|fountain|wave|cup|drain|stomach|bong|straw|pour',60),1.0,3),
'nefes':(no('400150 426229 169747 257787 416849 416848 416851 416856 416857 416854 416855 9991 9992 9982 343909'),2.2,2),
'patlama':(ara({'Explosion','Boom'},r'explo|blast|boom|detonat|impact',BA+r'|shot|synth|cine|mouth',60),2.6,1),
'davul':(no('99907 103995 73010 193524 207935 49748 207936 100930 171505 13344 186658 186657 373914 373928 373915 373929'),2.2,2),
'satir':(no('269483 269484 386222 386223 386224 240980 240984 240982 320376 320377 158972 158973 194652 194655 194653 194654 85534 378296 258039 258037 258040 234590 234588'),.9,3),
'kor':(no('399208 399212 399213 399214 399220 399210 399219 399211 399215 399218 399216 399217 348936 348935 422850 422851 422741 422742 190073 190074 190075 190076 157186 157185 164471 351422'),.5,6),
'tutus':(ara({'Fire','Whoosh_and_swoosh_and_swish'},r'fire.*(whoosh|burst|start|ball|breath)|whoosh.*fire|torch|flame|ignit|flare','gun|alarm|truck|synth|music|loop|match|lighter|zippo|stove|spell',50),1.6,2),
# seyrek tekiller
't_damla':(no('207572 207569 207599 207607 207616 207600 207584 207603 207597 207582 207611 207612 207571 207574 207573 207601 207598 166950 166951 166315 166316 166317 166318 166320 166322 166325 46267 46269 46270 46271 119938 71924 240607 102953 85886'),1.2,2),
't_kan':(no('270483 270484 270485 270486 270488 270489'),1.0,2),
't_gicirti':(no('264154 264135 264156 264163 264159 323724 323723 24244 24245 24246 24247 24249 335575 268238 36920 318892 95264 70112 273466 270243'),3.2,2),
't_agac':(no('95264 91444 354098 354104 183451 183453 400653 70112'),2.6,2),
't_kapi':(no('394673 274085 433749 172407 399453 399449'),3.5,2),
't_zincir':(no('431156 386213 238403 386173 386172 147589'),2.4,3),
't_karga':(no('391841 414320 418262 371314 54973 219599 124925 67356 270443 159426 70193 70192 274078 69575 342129 66763 361470 56234 213133 213137 213138 346318 275466'),2.8,2),
't_baykus':(no('398734 429150 115608 110988 59517 42917 69508 51690 49986 194944 72718 415153'),4,2),
't_kurt':(no('398430 399184 399186 378334 50336 220104 220105 220106 213140 432757 432758 68067'),6,1),
't_kurbaga':(no('91543 80789 377109 393510 393509 55126 55127 188768 251495 66948 32852 110939'),2.4,3),
't_sinek':(no('75189 237039 17585 19501 7973 321868 243490 395593 57789 103048 19098'),3.2,2),
't_at':(no('392307 397236 32043 419231 149024 322450 322445'),2.6,2),
't_ors':(no('386117 386116 386119 386114 386111 420102 434339 386103'),1.8,3),
't_can':(no('412918 55044 160689 426216 426217 76214'),7,1),
't_gong':(no('375533 375540 375534 375537 379865 365035 413624 413616'),7,1),
't_yarasa':(no('41852 43822 43823 134791 288941'),2,3),
't_gok':(no('360297 434352 414064 122089 332118 399326 399327 132861 86291 121371 234736 30216 39877'),6,1),
't_gurle':(no('431390 51429 127976 127975 156338 156323 132861 86291 121371'),5,1),
't_kafes':(no('394673 172407 433749 386172 386173'),2.5,2),
't_leskus':(no('69504 69357 362426 319619 188041 86663 39338'),3,2),
't_cekirge':(no('400663 428679 164482 77719 129340 80842 32244 164485 102576'),2.4,2),
't_gonul':(no('400150 426229 257787 169747'),3,2),
# yataklar (uzun)
'y_islik':(no('422864 422865 422866 422863 45642 190678 190679 327771 145230 256862 211604 410369'),0,1),
'y_ova':(no('425044 432056 42973 180328 350578 23769 135447 337692 104078 244296 213036 213037 75642 351503 69509'),0,1),
'y_kutup':(no('407013 407014 407010 407011 407012 407028 407029 400992 333900 237324 386537'),0,1),
'y_ic':(no('386515 320693 392725 211604'),0,1),
'y_saz':(no('411846 323629 424740 380941'),0,1),
'y_agac':(no('79253 68749 238040 5997 17510 361120 336652 91444'),0,1),
'y_damla':(no('386518 371830 129305 240607 271334 392668 102953 53584 270440 129322 121357'),0,1),
'y_dere':(no('212826 130368 58413 405138 336848 398878 405137 343741'),0,1),
'y_ates':(no('394754 420930 393076 414984 264312 255333 255332 28314 249418 387924 4211 203173 157186 157185 234550 216829 70895 150864 395883 147252 409742'),0,1),
'y_kaynar':(no('415893 415892 19841 19842 19843 260101 412186 135866 167474 167476 16584 121895 248295 66787 160687'),0,1),
'y_bocek':(no('33794 35150 34647 210585 146033 80842 4208 216216 216217 167870 222640 248103 370864'),0,1),
'y_kurbaga':(no('274216 18781 149092 209609 348266 80786 194774 418797 396491 396490 134742'),0,1),
'y_sinek':(no('75189 237039 17350 17349 421726 243490 80783 130891'),0,1),
'y_bayrak':(no('280205 371717 181895 181936 152514 78430'),0,1),
'y_gurle':(no('127976 127975 156338 156323 51429 431390'),0,1),
'y_karga':(no('371314 121142 96950 222039 403978 94924 270443'),0,1),
'y_magara':(no('343741 4204 46224 130369 348826 279047'),0,1),
}
def olay(y,mx,n):
    h=441; r=np.sqrt(np.convolve(y**2,np.ones(h*2)/(h*2),'same')[::h]+1e-12); pk=r.max(); fl=np.percentile(r,10)
    if pk<.003: return []
    o=[]; used=np.zeros(len(r),bool); L=int(mx*SR/h)
    for _ in range(n):
        q=np.where(used,0,r); i=int(q.argmax())
        if q[i]<pk*.25: break
        a=i
        while a>0 and r[a-1]>max(r[i]*.06,fl*1.2) and i-a<int(min(.5,mx*.5)*SR/h) and not used[a-1]: a-=1
        b=i
        while b<len(r)-1 and r[b+1]>max(r[i]*.02,fl*1.25) and b-a<L and not used[b+1]: b+=1
        used[max(0,a-2):b+3]=True; s=y[max(0,(a-1)*h):(b+1)*h].copy()
        if len(s)<.05*SR: continue
        k=min(len(s)//3,int(.08*SR)); s[-k:]*=np.linspace(1,0,k)**1.5; s[:48]*=np.linspace(0,1,48); o.append((s,float(20*np.log10(r[i]/(fl+1e-7)))))
    return o
def get(j):
    n,k,mx,ne=j
    if k not in I: return n,k,None
    t,u,l,s,_=I[k]
    if not('/by/' in l or '/zero/' in l): return n,k,None
    for _ in range(4):
        try:
            y,sr=sf.read(io.BytesIO(urllib.request.urlopen(f'https://huggingface.co/datasets/Fhrozen/FSD50k/resolve/main/clips/{s}/{k}.wav',timeout=40).read()),dtype='float32',always_2d=True); y=y.mean(1)
            if sr!=SR: y=resample_poly(y,SR,sr).astype(np.float32)
            return n,k,[(y,0.)] if not mx else olay(y,mx,ne)
        except Exception as e: import time; time.sleep(2)
    return n,k,'HATA'
J=[(n,k,mx,ne) for n,(L,mx,ne) in R.items() for k in L]; D={}; atla=[]; print(len(J),flush=True)
with ThreadPoolExecutor(8) as ex:
    for i,(n,k,E) in enumerate(ex.map(get,J)):
        if E is None or E=='HATA': atla.append((n,k,E)); continue
        for y,snr in E: D.setdefault(n,[]).append((k,I[k][0],I[k][1],I[k][2],y,snr))
        if i%100==0: print(i,flush=True)
pickle.dump(D,open(OUT,'wb')); print({k:len(v) for k,v in D.items()}); print('alınmayan',atla)
