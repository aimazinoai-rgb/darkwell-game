# V30 savaş sesi bankası: türü belli gerçek kayıtlardan (FSD50K, CC0/CC BY) KATMANLI vuruş, patlama, uyarı, davul ve savaş yatağı pişirir. Üretilmiş (osilatör) ses yok.
# python -I ses30.py oz.pkl ÇIKTI   (oz.pkl: ses30_al.py + ses30_olc.py çıktısı)
import sys,os,re,json,pickle,subprocess,random,numpy as np
from concurrent.futures import ProcessPoolExecutor
from scipy.signal import butter,sosfilt,resample
Z=pickle.load(open(sys.argv[1],'rb')); OUT=sys.argv[2]; SR=44100
KOTU=re.compile(r'renault|ford|\bcar|puddle|calves|horses|ducati|ferari|honda|pneumatic|bunny|chicken|fart|dish|tank|cats|chihuahua|\bsyn|snare|groove|bag zip|protest|firefight|child|teen|shit|HEY|hippodrome|modem|tennis|golf|ping|basket|ball bounce|finger|knuckle|egg|carrot|pistach|pop ?corn|toast|glass.?(clink|ping|tap)|wine|music|spray|toilet|shower|sink|skate|train|engine|motor|\bpool|tv|squeak|creak|whistle|vacuum|computer|mouse|elevator|scissor|coin sort|bike|cork|firecr|squeez|soap|drill|shaver|typewriter|toothbr|brushing|teeth|screwdriver|clock|chime|vinyl|crackle 2|poprock|rocket|running|_run|socks|smudge|saw ?on|spoon|\\bpan\\b|radiator|bicycle|\\bkid|anime|chair|wave|whistl|flyby|rice|lettuce|snaps|pat 0|pouring|empty gl|empty|ice in glass|container|wester|gustav|car noise|roll|mouth|two thumps|knocking|record|fruit|seamstress|gratin|drips|stove|cooker|capgun|weird|bottle ?rocket|skip|modulation|knife cutting|serrated|album|raptor|deer|box-growl',re.I)
def mel(y): # 300 Hz üstünde enerjinin birkaç tınıya toplanma oranı (ezgi/bip)
    y=np.asarray(y,np.float64); i=int(np.abs(y).argmax()); q=y[max(0,i-600):i+15784]; q=np.pad(q,(0,16384-len(q)))*np.hanning(16384); P=np.abs(np.fft.rfft(q))**2+1e-15; H=P[np.fft.rfftfreq(16384,1/SR)>300]; return float(np.sort(H)[-20:].sum()/H.sum())
def sec(k,ez=.4,**g):
    L=[]
    for x in Z[k]:
        o=x[0]
        if KOTU.search(x[2]) or o['clip']>.02: continue
        if all((o[a]>=lo and o[a]<=hi) for a,(lo,hi) in g.items()): L.append(x)
    return [x for x in L if mel(x[5])<ez] if ez else L
S={ # malzeme süzgeçleri: vuruş ani başlar, melodik değildir
'et':sec('et',ton=(0,.6),atak=(0,.25)),'govde':sec('govde',ez=.6,atak=(0,.06),low=(.2,1)),'kemik':sec('kemik',atak=(0,.05),ton=(0,.4)),
'celik':sec('celik',atak=(0,.04),ton=(0,.55),mer=(2500,9000)),'ahsap':sec('ahsap',atak=(0,.04),ton=(0,.6)),'tas':sec('tas',ton=(0,.6)),'tasani':sec('tas',atak=(0,.05),ton=(0,.6)),
'patlama':sec('patlama',ez=.6,atak=(0,.3),low=(.35,1),sn=(.6,9)),'gok':sec('gok',ez=.6,low=(.2,1)),'alev':sec('alev',ton=(0,.45)),'alevuz':sec('alev',ton=(0,.5),sn=(.5,9)),'cam':sec('cam',ton=(0,.45),atak=(0,.08)),
'kivil':sec('kivil',ton=(0,.5)),'savur':sec('savur',ton=(0,.6),sn=(.12,.7),mer=(700,7000)),'kukre':sec('kukre',ez=0,sn=(.6,9)),'ciglik':sec('ciglik',ez=0),'kalaba':sec('kalaba',sn=(3,99)),
'davul':sec('davul',ez=0,atak=(0,.05),low=(.5,1)),'can':sec('can',ez=0,sn=(2,99)),'zincir':sec('zincir',ez=0),'kumas':sec('kumas',ton=(0,.5)),'nefes':sec('nefes',ez=.6),'para':sec('para'),'su':sec('su'),'ruzgar':sec('ruzgar')}
print({k:len(v) for k,v in S.items()})
def fil(y,lo=0,hi=0):
    if lo: y=sosfilt(butter(2,lo,'hp',fs=SR,output='sos'),y)
    if hi: y=sosfilt(butter(2,hi,'lp',fs=SR,output='sos'),y)
    return y
KUL={}
def al(r,k,p=1,lo=0,hi=0,sn=0,son=.3,tepe=False,ad='uyari'):
    x=r.choice(S[k]); y=x[4+0] if isinstance(x[4],np.ndarray) else x[5]; y=np.asarray(y,np.float32); KUL.setdefault(x[1],(x[2],x[3],x[4] if isinstance(x[4],str) else '',set()))[3].add(ad)
    if tepe: # vuruş anından başlat
        i=int(np.abs(y).argmax()); y=y[max(0,i-int(.006*SR)):]; 
    p*=r.uniform(.94,1.06)
    if abs(p-1)>.01: y=resample(y,max(64,int(len(y)/p)))
    y=fil(y,lo,hi)
    if sn and len(y)>sn*SR: y=y[:int(sn*SR)]
    n=min(len(y),int(son*SR)); y=y.copy(); y[-n:]*=np.linspace(1,0,n)**1.6; y[:24]*=np.linspace(0,1,24)
    m=np.abs(y).max(); return y/m if m>0 else y
def kar(L): # [(ses, kazanç, başlangıç sn)]
    n=max(int(o*SR)+len(y) for y,_,o in L); m=np.zeros(n)
    for y,g,o in L: i=int(o*SR); m[i:i+len(y)]+=y*g
    return m
def bit(y,sur=1.6,lo=34,tepe=.92): # kütle: yumuşak doyum + kesik uç; 300 Hz üstü pay en az %30 (telefon hoparlöründe de duyulsun), en çok %75 (cılız kalmasın)
    y=fil(y,lo); u=fil(y,300); a=y-u; eu,ea=np.sum(u**2)+1e-12,np.sum(a**2)+1e-12; h=min(.75,max(.3,eu/(eu+ea))); y=a+u*min(4,np.sqrt(h/(1-h)*ea/eu)); y=np.tanh(y/np.abs(y).max()*sur); return y/np.abs(y).max()*tepe
def yanki(y,r,sn=1.2,g=.25,hi=2600):
    n=int(sn*SR); q=np.random.RandomState(r.randrange(9**6)); ir=fil(q.randn(n)*np.exp(-np.linspace(0,6.5,n)),120,hi); L=len(y)+n; N=1<<int(np.ceil(np.log2(L))); w=np.fft.irfft(np.fft.rfft(y,N)*np.fft.rfft(ir,N),N)[:L]; w/=np.abs(w).max()+1e-9
    o=np.zeros(L); o[:len(y)]=y; return o+w*g*np.abs(y).max()
def sis(r,k,sn,**a): # sona doğru büyüyen (ters çevrilmiş kuyruk): uyarı
    y=al(r,k,**a)
    while len(y)<sn*SR: y=np.concatenate([y,al(r,k,**a)])
    y=y[:int(sn*SR)][::-1].copy(); t=np.linspace(0,1,len(y)); return y*(.06+.94*t**2.2)
U=lambda r,a,b: r.uniform(a,b)
T={
'hit':(14,lambda r,A:bit(kar([(A('govde',p=.8,hi=1400,sn=.22,tepe=1),1,0),(A('et',lo=300,sn=.25,tepe=1),.55,.004),(A('celik',lo=2500,sn=.05,son=.04,tepe=1),.28,0)]),2)),
'k_wet':(12,lambda r,A:bit(kar([(A('et',p=.85,sn=.4,tepe=1),1,0),(A('govde',p=.8,hi=700,sn=.2,tepe=1),.7,0)]),1.7)),
'k_meat':(12,lambda r,A:bit(kar([(A('govde',p=.62,hi=900,sn=.35,tepe=1),1,0),(A('et',p=.7,sn=.5,tepe=1),.75,.006),(A('kemik',p=.8,sn=.16,tepe=1),.5,.012),(A('celik',lo=1800,sn=.07,son=.05,tepe=1),.3,0)]),2.2)),
'hitbone':(12,lambda r,A:bit(kar([(A('kemik',p=.8,sn=.22,tepe=1),1,0),(A('kemik',p=1.1,sn=.14,tepe=1),.5,U(r,.02,.05)),(A('govde',p=.9,hi=900,sn=.18,tepe=1),.8,0)]),1.8)),
'k_bone':(12,lambda r,A:bit(kar([(A('kemik',p=.65,sn=.3,tepe=1),1,0),(A('ahsap',p=.75,sn=.25,tepe=1),.5,.008),(A('kemik',p=.95,sn=.2,tepe=1),.6,U(r,.03,.07)),(A('govde',p=.65,hi=800,sn=.3,tepe=1),.9,0)]),2)),
'metal':(14,lambda r,A:bit(kar([(A('celik',p=.8,lo=250,hi=7500,sn=.42,son=.35,tepe=1),1,0),(A('govde',p=.75,hi=900,sn=.22,tepe=1),.95,0),(A('celik',p=.95,lo=900,hi=8000,sn=.2,son=.18,tepe=1),.4,U(r,.015,.04))]),2)),
'crit':(10,lambda r,A:bit(kar([(A('patlama',p=1.25,hi=500,sn=.45,tepe=1),.8,0),(A('govde',p=.55,hi=1100,sn=.35,tepe=1),1,0),(A('et',p=.75,sn=.4,tepe=1),.7,.008),(A('kemik',p=.7,sn=.25,tepe=1),.7,.014),(A('celik',lo=900,hi=8000,sn=.25,son=.2,tepe=1),.45,0)]),2.6)),
'bash':(12,lambda r,A:bit(kar([(A('govde',p=.55,hi=1300,sn=.4,tepe=1),1,0),(A('ahsap',p=.7,sn=.3,tepe=1),.6,.005),(A('tasani',p=.75,sn=.4,tepe=1),.35,.02)]),2.2)),
'slam':(10,lambda r,A:bit(kar([(A('patlama',p=.85,hi=900,sn=.9,tepe=1),1,0),(A('govde',p=.5,hi=900,sn=.4,tepe=1),.9,0),(A('tas',p=.8,sn=1.1,tepe=1),.6,.03),(A('tas',p=1,sn=1.2),.28,U(r,.12,.25))]),2.4)),
'quake':(6,lambda r,A:bit(kar([(A('gok',p=.7,hi=500,sn=2.4,tepe=1),1,0),(A('patlama',p=.65,hi=700,sn=1.6,tepe=1),1,0),(A('tas',p=.65,sn=1.5,tepe=1),.7,.04),(A('tas',p=.8,sn=1.5),.45,.4),(A('tas',p=.95,sn=1.2),.3,.85)]),2.4)),
'boom':(10,lambda r,A:bit(kar([(A('patlama',p=.85,sn=1.8,tepe=1),1,0),(A('patlama',p=.6,hi=400,sn=1.4,tepe=1),.8,.01),(A('alevuz',p=.7,sn=1),.5,.05),(A('tas',p=.95,sn=1.2),.35,U(r,.15,.3))]),2.6)),
'smallboom':(12,lambda r,A:bit(kar([(A('patlama',p=1.2,sn=.8,tepe=1),1,0),(A('alev',p=.8,sn=.6),.55,.02),(A('tas',p=1.1,sn=.6),.25,.1)]),2.2)),
'meteor':(6,lambda r,A:bit(kar([(sis(r,'alevuz',.55,p=.6),.6,0),(A('patlama',p=.7,sn=2,tepe=1),1,.5),(A('gok',p=.8,hi=600,sn=1.8,tepe=1),.7,.5),(A('tas',p=.75,sn=1.5),.6,.56),(A('alevuz',p=.65,sn=1.2),.5,.6)]),2.6)),
'swing':(14,lambda r,A:bit(kar([(A('savur',p=.72,hi=5000,sn=.34),1,0),(A('kumas',p=.8,sn=.2),.22,.02)]),1.3)),
'whirl':(10,lambda r,A:bit(kar([(A('savur',p=.62,hi=4500,sn=.4),1,0),(A('savur',p=.7,hi=5000,sn=.3),.7,.15),(A('zincir',p=.9,lo=900,sn=.4),.12,.05)]),1.4)),
'dash':(10,lambda r,A:bit(kar([(A('savur',p=.55,hi=3800,sn=.45),1,0),(A('kumas',p=.75,sn=.3),.5,.02),(A('govde',p=.9,hi=700,sn=.18,tepe=1),.6,U(r,.16,.22))]),1.5)),
'firebolt':(12,lambda r,A:bit(kar([(A('alev',p=.8,sn=.5),1,0),(A('savur',p=.6,hi=3000,sn=.4),.6,0),(A('patlama',p=1.5,hi=900,sn=.25,tepe=1),.45,0)]),1.7)),
'fireball':(10,lambda r,A:bit(kar([(A('alevuz',p=.62,sn=.9),1,0),(A('savur',p=.45,hi=2200,sn=.6),.7,0),(A('patlama',p=1.1,hi=600,sn=.4,tepe=1),.6,0)]),1.9)),
'c_fire':(10,lambda r,A:bit(kar([(A('alev',p=.72,sn=.45),1,0),(A('savur',p=.6,hi=2600,sn=.35),.55,0)]),1.6)),
'i_fire':(12,lambda r,A:bit(kar([(A('patlama',p=1.35,hi=1500,sn=.35,tepe=1),.9,0),(A('alev',p=.85,sn=.45,tepe=1),.9,0),(A('govde',p=.8,hi=800,sn=.2,tepe=1),.5,0)]),2)),
'frost':(10,lambda r,A:bit(kar([(A('cam',p=.62,hi=7500,sn=.8,tepe=1),1,0),(A('tasani',p=.8,sn=.5,tepe=1),.6,0),(A('govde',p=.6,hi=600,sn=.3,tepe=1),.7,0),(A('ruzgar',p=.9,lo=300,hi=4000,sn=.9),.3,0)]),1.9)),
'c_cold':(10,lambda r,A:bit(kar([(A('cam',p=.75,hi=8000,sn=.35,tepe=1),.7,0),(A('savur',p=.6,hi=4000,sn=.4),.8,0),(A('tasani',p=1.1,sn=.25,tepe=1),.35,.02)]),1.5)),
'i_cold':(12,lambda r,A:bit(kar([(A('cam',p=.7,hi=8000,sn=.45,tepe=1),1,0),(A('govde',p=.75,hi=900,sn=.22,tepe=1),.8,0),(A('tasani',p=1,sn=.3,tepe=1),.4,.012)]),1.9)),
'bolt':(10,lambda r,A:bit(kar([(A('kivil',p=.75,sn=.5,tepe=1),1,0),(A('patlama',p=1.3,hi=1200,sn=.5,tepe=1),.9,0),(A('gok',p=1,hi=900,sn=1.3,tepe=1),.6,.03)]),2.4)),
'c_lightning':(10,lambda r,A:bit(kar([(A('kivil',p=.85,sn=.35,tepe=1),1,0),(A('patlama',p=1.6,hi=1500,sn=.25,tepe=1),.7,0)]),2)),
'i_lightning':(12,lambda r,A:bit(kar([(A('kivil',p=.9,sn=.3,tepe=1),.9,0),(A('patlama',p=1.5,hi=1300,sn=.3,tepe=1),.8,0),(A('govde',p=.8,hi=900,sn=.2,tepe=1),.6,0)]),2.1)),
'c_blood':(10,lambda r,A:bit(kar([(A('et',p=.6,sn=.5),1,0),(A('savur',p=.6,hi=2600,sn=.35),.6,0)]),1.6)),
'i_blood':(12,lambda r,A:bit(kar([(A('et',p=.75,sn=.45,tepe=1),1,0),(A('govde',p=.7,hi=800,sn=.25,tepe=1),.8,0),(A('su',p=.7,sn=.3,tepe=1),.3,.02)]),1.9)),
'c_poison':(10,lambda r,A:bit(kar([(A('su',p=.55,sn=.6),.8,0),(A('et',p=.6,sn=.5),.6,.03),(A('savur',p=.55,hi=2000,sn=.4),.5,0)]),1.5)),
'i_poison':(12,lambda r,A:bit(kar([(A('su',p=.6,sn=.4,tepe=1),.8,0),(A('et',p=.7,sn=.4,tepe=1),.8,0),(A('govde',p=.8,hi=700,sn=.2,tepe=1),.6,0)]),1.7)),
'i_death':(10,lambda r,A:bit(kar([(A('kemik',p=.6,sn=.35,tepe=1),.8,0),(A('et',p=.6,sn=.5,tepe=1),.9,0),(A('patlama',p=1.1,hi=500,sn=.5,tepe=1),.8,0),(A('nefes',p=.6,sn=.8),.25,.1)]),2)),
'c_death':(10,lambda r,A:bit(kar([(A('nefes',p=.55,sn=.9),.7,0),(A('savur',p=.5,hi=2200,sn=.5),.8,0),(A('kemik',p=.7,sn=.3),.5,.05)]),1.5)),
'c_holy':(8,lambda r,A:bit(kar([(A('savur',p=.6,hi=5000,sn=.4),.7,0),(A('celik',p=.55,lo=500,hi=6000,sn=.7,son=.6,tepe=1),.6,.02),(A('alev',p=1,lo=900,sn=.4),.35,0)]),1.4)),
'i_holy':(10,lambda r,A:bit(kar([(A('govde',p=.65,hi=1000,sn=.3,tepe=1),1,0),(A('celik',p=.6,lo=400,hi=6500,sn=.5,son=.42,tepe=1),.55,0),(A('patlama',p=1.3,hi=700,sn=.4,tepe=1),.6,0)]),2)),
'arrow':(12,lambda r,A:bit(kar([(A('ahsap',p=1.15,sn=.07,son=.05,tepe=1),.7,0),(A('govde',p=1.3,hi=900,sn=.09,tepe=1),.7,0),(A('savur',p=1.05,hi=7000,sn=.24),.75,.012)]),1.5)),
'multishot':(8,lambda r,A:bit(kar(sum([[(A('ahsap',p=1.15,sn=.07,son=.05,tepe=1),.7,i*.035),(A('savur',p=1,hi=7000,sn=.24),.7,i*.035+.01)] for i in range(3)],[])+[(A('govde',p=1.1,hi=900,sn=.12,tepe=1),.7,0)]),1.6)),
'trap':(8,lambda r,A:bit(kar([(A('celik',p=.7,sn=.2,tepe=1),1,0),(A('zincir',p=.8,sn=.4),.35,.03),(A('ahsap',p=.8,sn=.2,tepe=1),.6,.05)]),1.7)),
'poison':(8,lambda r,A:bit(kar([(A('su',p=.5,sn=.7),1,0),(A('su',p=.65,sn=.6),.7,.15),(A('nefes',p=.55,sn=.9),.4,.05)]),1.5)),
'pestilence':(6,lambda r,A:bit(kar([(A('kukre',p=.55,hi=1600,sn=1.6),.7,0),(A('su',p=.45,sn=.9),.7,.1),(A('nefes',p=.45,sn=1.2),.6,.2),(A('patlama',p=.8,hi=400,sn=.9,tepe=1),.7,0)]),1.9)),
'shroud':(8,lambda r,A:bit(kar([(A('kumas',p=.6,sn=.7),1,0),(A('savur',p=.45,hi=2000,sn=.6),.8,.02),(A('nefes',p=.6,sn=.8),.4,.1)]),1.4)),
's_kalkan':(8,lambda r,A:bit(kar([(A('celik',p=.55,lo=150,hi=5000,sn=.6,son=.5,tepe=1),1,0),(A('govde',p=.55,hi=800,sn=.35,tepe=1),1,0),(A('zincir',p=.7,sn=.6),.35,.05)]),2)),
's_tas':(8,lambda r,A:bit(kar([(A('tasani',p=.6,sn=.8,tepe=1),1,0),(A('tas',p=.75,sn=.8),.6,.12),(A('govde',p=.5,hi=700,sn=.35,tepe=1),.9,0)]),2)),
's_guc':(8,lambda r,A:yanki(bit(kar([(A('ciglik',p=.7,hi=5000,sn=1.1),1,0),(A('kukre',p=.7,hi=1800,sn=1.1),.6,.02),(A('patlama',p=.8,hi=350,sn=.8,tepe=1),.9,.03)]),2),r,1,.2)),
'warcry':(8,lambda r,A:yanki(bit(kar([(A('ciglik',p=.68,hi=5000,sn=1.3),1,0),(A('ciglik',p=.8,hi=4000,sn=1.2),.45,.06),(A('patlama',p=.75,hi=350,sn=.9,tepe=1),.9,.05)]),2.1),r,1.4,.28)),
'summon':(8,lambda r,A:bit(kar([(A('tas',p=.7,sn=1),.9,0),(A('kemik',p=.65,sn=.3),.7,.18),(A('kemik',p=.75,sn=.3),.6,.36),(A('nefes',p=.45,sn=1.2),.5,.1),(A('patlama',p=.8,hi=350,sn=.8,tepe=1),.7,0)]),1.8)),
'urnbreak':(14,lambda r,A:bit(kar([(A('ahsap',p=.85,sn=.35,tepe=1),1,0),(A('tasani',p=1.15,sn=.35,tepe=1),.6,.01),(A('ahsap',p=1.1,sn=.25),.4,U(r,.06,.14)),(A('govde',p=.9,hi=900,sn=.2,tepe=1),.6,0)]),1.8)),
'bonedie':(10,lambda r,A:bit(kar([(A('kemik',p=.7,sn=.3,tepe=1),1,0)]+[(A('kemik',p=U(r,.8,1.2),sn=.18,tepe=1),U(r,.3,.6),U(r,.08,.6)) for _ in range(6)]+[(A('govde',p=.8,hi=800,sn=.25,tepe=1),.8,.1)]),1.7)),
'ceset':(12,lambda r,A:bit(kar([(A('govde',p=.6,hi=900,sn=.4,tepe=1),1,0),(A('zincir',p=.8,sn=.4),.22,.02),(A('kumas',p=.7,sn=.4),.35,0),(A('govde',p=.8,hi=700,sn=.25,tepe=1),.45,U(r,.13,.22))]),1.8)),
'drop':(10,lambda r,A:bit(kar([(A('kumas',p=.8,sn=.25,tepe=1),.7,0),(A('govde',p=1,hi=1200,sn=.18,tepe=1),1,0)]),1.4)),
'drop_weapon':(10,lambda r,A:bit(kar([(A('celik',p=.8,hi=8000,sn=.5,son=.4,tepe=1),1,0),(A('celik',p=.95,hi=8000,sn=.3,son=.25,tepe=1),.45,U(r,.1,.18)),(A('govde',p=.9,hi=900,sn=.15,tepe=1),.6,0)]),1.6)),
'drop_armor':(10,lambda r,A:bit(kar([(A('govde',p=.7,hi=1200,sn=.3,tepe=1),1,0),(A('celik',p=.6,hi=5000,sn=.35,son=.3,tepe=1),.6,.004),(A('zincir',p=.8,sn=.4),.3,.03)]),1.7)),
'gold':(10,lambda r,A:bit(kar([(A('para',p=.85,hi=9000,sn=.5),1,0),(A('para',p=.9,hi=9000,sn=.4),.6,U(r,.06,.14))]),1.1)),
'pickup':(8,lambda r,A:bit(kar([(A('kumas',p=.9,sn=.3),1,0),(A('zincir',p=1,sn=.25),.2,.03)]),1.2)),
'equip':(10,lambda r,A:bit(kar([(A('kumas',p=.8,sn=.35),.8,0),(A('celik',p=.75,hi=5500,sn=.25,son=.2,tepe=1),.7,.08),(A('govde',p=.9,hi=800,sn=.15,tepe=1),.5,.08)]),1.4)),
'rare':(6,lambda r,A:yanki(bit(kar([(A('govde',p=.6,hi=900,sn=.3,tepe=1),1,0),(A('celik',p=.62,lo=300,hi=7000,sn=.7,son=.6,tepe=1),.6,.01)]),1.7),r,1,.22)),
'legend':(6,lambda r,A:yanki(bit(kar([(A('patlama',p=.7,hi=500,sn=1,tepe=1),1,0),(A('celik',p=.45,lo=150,hi=6000,sn=1,son=.9,tepe=1),.7,.01),(A('can',p=.55,hi=3000,sn=2.6,son=2.2,tepe=1),.45,.03)]),2),r,2.2,.35)),
'essiz':(5,lambda r,A:yanki(bit(kar([(A('gok',p=.75,hi=900,sn=2.4,tepe=1),1,0),(A('patlama',p=.6,hi=500,sn=1.2,tepe=1),.9,0),(A('can',p=.42,hi=2600,sn=3.4,son=3,tepe=1),.65,.04),(A('celik',p=.4,lo=150,hi=5000,sn=1,son=.9,tepe=1),.5,.02)]),2.1),r,2.8,.42)),
'levelup':(4,lambda r,A:yanki(bit(kar([(A('gok',p=.8,hi=900,sn=2,tepe=1),.9,0),(A('can',p=.5,hi=3500,sn=3,son=2.6,tepe=1),.7,.02),(A('ciglik',p=.6,hi=3000,sn=1),.35,.1),(A('alevuz',p=.6,sn=1.2),.5,0)]),1.9),r,2.4,.35)),
'ui':(6,lambda r,A:bit(kar([(A('ahsap',p=1.1,hi=5000,sn=.05,son=.04,tepe=1),1,0)]),1,60,.5)),
'nores':(4,lambda r,A:bit(kar([(A('govde',p=1,hi=900,sn=.12,tepe=1),1,0)]),1.2,60,.7)),
'orb':(6,lambda r,A:bit(kar([(A('nefes',p=.8,sn=.4),.8,0),(A('su',p=.9,sn=.25),.35,.04)]),1.1,60,.7)),
'portal':(4,lambda r,A:yanki(bit(kar([(sis(r,'ruzgar',1.1,p=.6),1,0),(A('patlama',p=.7,hi=500,sn=1,tepe=1),.9,1.05),(A('nefes',p=.4,sn=1.2),.4,.3)]),1.8),r,1.8,.3)),
'anvil':(6,lambda r,A:bit(kar([(A('celik',p=.8,hi=8000,sn=.8,son=.7,tepe=1),1,0),(A('govde',p=.8,hi=800,sn=.2,tepe=1),.7,0)]),1.6)),
'savusma':(10,lambda r,A:bit(kar([(A('celik',p=.7,lo=200,hi=7000,sn=.5,son=.42,tepe=1),1,0),(A('govde',p=.6,hi=900,sn=.3,tepe=1),1,0),(A('kivil',p=1,lo=2000,sn=.12,tepe=1),.3,0)]),2.2)),
# tehlike uyarıları: 1,5 sn'de büyür, sonunda kesilir; tür = saldırının malzemesi
'uy_yer':(6,lambda r,A:bit(kar([(sis(r,'tas',1.5,p=.6),.9,0),(sis(r,'patlama',1.5,p=.55,hi=500),1,0),(sis(r,'kukre',1.5,p=.55,hi=1200),.4,0)]),1.9)),
'uy_ates':(6,lambda r,A:bit(kar([(sis(r,'alevuz',1.5,p=.6),1,0),(sis(r,'patlama',1.5,p=.6,hi=500),.8,0)]),1.8)),
'uy_soguk':(5,lambda r,A:bit(kar([(sis(r,'cam',1.5,p=.6,hi=6000),.7,0),(sis(r,'ruzgar',1.5,p=.8),.9,0),(sis(r,'patlama',1.5,p=.6,hi=400),.8,0)]),1.7)),
'uy_simsek':(5,lambda r,A:bit(kar([(sis(r,'kivil',1.5,p=.7),.8,0),(sis(r,'gok',1.5,p=.8,hi=900),1,0)]),1.9)),
'uy_zehir':(5,lambda r,A:bit(kar([(sis(r,'su',1.5,p=.5),.8,0),(sis(r,'nefes',1.5,p=.5),.7,0),(sis(r,'patlama',1.5,p=.55,hi=400),.7,0)]),1.7)),
}
def dok(sn,r,yog,ref): # savaş yatağı: yüzlerce ayrı gerçek olay (çelik, darbe, haykırış, hırlama) uzaklığa göre donuklaşır, yankılanır; başı sonuna bağlanır
    n=int(sn*SR); o=np.zeros((2,n)); w=np.zeros((2,n))
    for k,c,g,a in (('celik',2.6,.32,dict(p=.8,lo=250,hi=6000,sn=.5,tepe=1)),('govde',3.2,.55,dict(p=.65,hi=1200,sn=.35,tepe=1)),('et',1.2,.3,dict(p=.75,sn=.4,tepe=1)),('kemik',1,.25,dict(p=.8,sn=.25,tepe=1)),('ciglik',.75,.34,dict(p=.75,hi=4500,sn=1.3)),('kukre',.7,.45,dict(p=.65,hi=2500,sn=1.6)),('savur',1.5,.2,dict(p=.65,hi=3500,sn=.35)),('patlama',.16,.7,dict(p=.75,hi=700,sn=1.6,tepe=1))):
        for _ in range(int(sn*c*yog)):
            d=r.uniform(.25,1); y=fil(al(r,k,ad='yatak',**a),0,5200-3900*d)*g*(1.15-d)*r.uniform(.6,1.2); p=r.uniform(.12,.88); i=r.randrange(n); ix=(i+np.arange(len(y)))%n
            o[0,ix]+=y*np.sqrt(1-p); o[1,ix]+=y*np.sqrt(p); w[0,ix]+=y*d*np.sqrt(1-p); w[1,ix]+=y*d*np.sqrt(p)
    q=np.random.RandomState(r.randrange(9**6)); m=int(1.8*SR)
    for c in (0,1):
        ir=np.zeros(n); ir[:m]=fil(q.randn(m)*np.exp(-np.linspace(0,6.5,m)),140,2200); v=np.fft.irfft(np.fft.rfft(w[c])*np.fft.rfft(ir),n); o[c]+=v/(np.abs(v).max()+1e-9)*np.abs(o[c]).max()*.5
    o=np.stack([fil(q,90) for q in o]); o=np.tanh(o/np.sqrt(np.mean(o**2))*ref); return o/np.abs(o).max()*.9
def davul(sn,r,kat): # insan eliyle vurulan ağır davul: ölçü her dört vuruşta değişir, zaman ve güç oynar; döngü başı/sonu bitişik
    n=int(sn*SR); o=np.zeros((2,n)); bpm=r.choice([76,80,84,88]) ; bt=60/bpm; bars=max(1,round(sn/(bt*4))); bt=sn/(bars*4); K=[al(r,'davul',p=.7,ad='davul',sn=.9,son=.7,tepe=True) for _ in range(5)]; H=[al(r,'davul',p=1.05,ad='davul',sn=.8,son=.5,tepe=True) for _ in range(4)]; G=[al(r,'govde',p=.5,hi=900,ad='davul',sn=.3,tepe=True) for _ in range(4)]
    def v(L,t,g,p):
        y=r.choice(L)*g*r.uniform(.75,1.1); i=int((t+r.gauss(0,.011))*SR); ix=(i+np.arange(len(y)))%n; o[0,ix]+=y*np.sqrt(1-p); o[1,ix]+=y*np.sqrt(p)
    for b in range(bars):
        D=r.choice([[0,2.5],[0,1.5,3],[0,3,3.5],[0,2]]) if kat==0 else r.choice([[0,.75,1.5,2.5,3.25],[0,1,1.5,2,3,3.5],[0,.5,1.5,2,2.75,3.5],[0,1.5,2.25,3,3.5,3.75]])
        for x in D: v(K,(b*4+x)*bt,1 if x==0 else .72,.5); v(G,(b*4+x)*bt,.6,.5)
        if kat:
            for x in np.arange(0,4,.5):
                if r.random()<.6: v(H,(b*4+x)*bt,.34 if x%1 else .22,r.choice([.25,.75]))
            if b%4==3:
                for x in (3,3.25,3.5,3.75): v(H,(b*4+x)*bt,.3+.1*(x-3)*4,.5)
    q=np.random.RandomState(r.randrange(9**6)); m=int(2.4*SR)
    for c in (0,1):
        ir=np.zeros(n); ir[:m]=fil(q.randn(m)*np.exp(-np.linspace(0,6.5,m)),60,1800); w=np.fft.irfft(np.fft.rfft(o[c])*np.fft.rfft(ir),n); o[c]+=w/(np.abs(w).max()+1e-9)*np.abs(o[c]).max()*.4
    o=np.tanh(o/np.abs(o).max()*1.7); return o/np.abs(o).max()*.9
def yaz(f,y):
    y=np.asarray(y,np.float32); c=1 if y.ndim==1 else 2; b=(y if c==1 else y.T.reshape(-1)).astype('<f4').tobytes()
    subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(SR),'-ac',str(c),'-i','-','-c:a','libvorbis','-q:a','5',f],input=b,check=True)
def is_(j):
    ad,i=j; r=random.Random(f'{ad}{i}v30'); np.random.seed(i); KUL.clear()
    if ad=='yatak': y=dok(22,r,[.45,1.1][i%2],[.5,.75][i%2])
    elif ad=='davul': y=davul(18,r,i%2)
    else: y=T[ad][1](r,lambda k,**a: al(r,k,ad=ad,**a))
    f=f'{ad}_{i+1}.ogg'; yaz(f'{OUT}/{f}',y); return f,{k:(v[0],v[1],v[2],sorted(v[3])) for k,v in KUL.items()}
if __name__=='__main__':
    os.makedirs(OUT,exist_ok=True); J=[(a,i) for a,(n,_) in T.items() for i in range(n)]+[('yatak',i) for i in range(6)]+[('davul',i) for i in range(8)]
    if len(sys.argv)>3: J=[j for j in J if j[0] in sys.argv[3].split(',')]
    C={}; F=[]
    with ProcessPoolExecutor(4) as p:
        for f,k in p.map(is_,J,chunksize=8):
            F.append(f)
            for a,(t,u,l,s) in k.items(): C.setdefault(a,[t,u,l,set()])[3].update(s)
    json.dump(sorted(os.listdir(OUT) if len(sys.argv)>3 else F),open(f'{OUT}/manifest.json','w')) if len(sys.argv)<=3 else None
    if len(sys.argv)<=3:
        with open(f'{OUT}/CREDITS.md','w') as f:
            f.write('# V30 ses bankası kaynakları\n\nFSD50K (Fonseca ve ark.) içinden yalnız CC0 ve CC BY Freesound kayıtları; kesildi, süzüldü, katmanlandı.\n\n| Freesound | Ad | Kaydeden | Lisans | Kullanıldığı ses |\n|---|---|---|---|---|\n')
            for a,(t,u,l,s) in sorted(C.items(),key=lambda q:int(q[0])): f.write(f"| [{a}](https://freesound.org/s/{a}/) | {t.replace('|','/')} | {u} | {'CC0' if '/zero/' in l else 'CC BY'} | {' '.join(sorted(s))} |\n")
    print(len(F),'dosya',len(C),'kaynak')
