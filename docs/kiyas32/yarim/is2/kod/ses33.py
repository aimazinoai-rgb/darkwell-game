# İş 2 ses bankası: zemine göre adım, malzemeye göre vuruş, 3 dosyalı seslere çeşit, mekân tekilleri, mekân yatakları, Gorvan dövüş yatağı.
# Hepsi gerçek kayıt (FSD50K, CC0/CC BY): kesme, süzme, perde, katman. Üretilmiş (osilatör) ses yok.
# python -I ses33.py oz.pkl ESKI(public/assets) SNDCIKTI(snd4) YATAKCIKTI [yalnız,şu,adlar]
import sys,os,re,json,pickle,subprocess,random,glob,numpy as np
from concurrent.futures import ProcessPoolExecutor
from scipy.signal import butter,sosfilt,resample,lfilter
Z=pickle.load(open(sys.argv[1],'rb')); ESKI,OUT,YAT=sys.argv[2:5]; SR=44100
KOTU=re.compile(r'renault|ford|puddle_|calves|ducati|pneumatic|bunny|chicken|fart|dish|tank|chihuahua|\bsyn|protest|teen|modem|tennis|golf|ping|basket|finger|knuckle|carrot|pistach|pop ?corn|toast|wine|spray|shower|sink|\bpool|tv|whistle|vacuum|computer|mouse|elevator|scissor|coin|squeez|soap|drill|shaver|typewriter|brushing|teeth|screwdriver|clock|chime|vinyl|rocket|socks|smudge|spoon|radiator|\bkid|anime|chair|flyby|rice|lettuce|pouring|wester|roll|mouth|two thumps|knocking|record|fruit|seamstress|cooker|capgun|weird|modulation|serrated|raptor|deer|pencil|marker|pen\b|lego|domino|dice|poker|chess|toilet|table ?tennis|pong|cutlery|laptop|keyboard|drawer|cabinet|stapler|book|box|locker|sauce',re.I)
def biq(b0,b1,b2,a0,a1,a2): return np.array([b0,b1,b2])/a0,np.array([a0,a1,a2])/a0
def _k():
    G,Q,f=3.999843853973347,.7071752369554196,1681.974450955533; A=10**(G/40); w=2*np.pi*f/SR; al=np.sin(w)/(2*Q); c=np.cos(w)
    s=biq(A*((A+1)+(A-1)*c+2*np.sqrt(A)*al),-2*A*((A-1)+(A+1)*c),A*((A+1)+(A-1)*c-2*np.sqrt(A)*al),(A+1)-(A-1)*c+2*np.sqrt(A)*al,2*((A-1)-(A+1)*c),(A+1)-(A-1)*c-2*np.sqrt(A)*al)
    f,Q=38.13547087602444,.5003270373238773; w=2*np.pi*f/SR; al=np.sin(w)/(2*Q); c=np.cos(w); return s,biq((1+c)/2,-(1+c),(1+c)/2,1+al,-2*c,1-al)
KW=_k()
def kag(y): return lfilter(*KW[1],lfilter(*KW[0],y))
def vur(y): # kısa sesin gürlüğü: 120 ms pencerede en yüksek K ağırlıklı düzey (dB)
    e=kag(np.asarray(y,np.float64))**2; n=min(len(e),int(.12*SR)); return -.691+10*np.log10(np.convolve(e,np.ones(n)/int(.12*SR),'valid').max()+1e-12)
def lufs(o): return -.691+10*np.log10(sum(np.mean(kag(c)**2) for c in o)+1e-12)
def mel(y):
    y=np.asarray(y,np.float64); i=int(np.abs(y).argmax()); q=y[max(0,i-600):i+15784]; q=np.pad(q,(0,16384-len(q)))*np.hanning(16384); P=np.abs(np.fft.rfft(q))**2+1e-15; H=P[np.fft.rfftfreq(16384,1/SR)>300]; return float(np.sort(H)[-20:].sum()/H.sum())
def fil(y,lo=0,hi=0,o=2):
    if lo: y=sosfilt(butter(o,lo,'hp',fs=SR,output='sos'),y)
    if hi: y=sosfilt(butter(o,min(hi,20000),'lp',fs=SR,output='sos'),y)
    return y
def atak(y): e=np.abs(y); return int(e.argmax())/SR
S={}
def sec(k,ez=1,at=9,snr=0,sn=(0,99)):
    if k not in S:
        L=[]
        for x in Z[k]:
            y=x[4]
            if KOTU.search(x[1]) and not k.startswith(('t_','y_','a_')): continue
            if np.mean(np.abs(y)>.985)>.002: continue
            L.append((x,mel(y),atak(y))) if len(y) else None
        S[k]=L
    q=[a[0] for a in S[k] if a[1]<=ez and a[2]<=at and a[0][5]>=snr and sn[0]<=len(a[0][4])/SR<=sn[1]]
    return q or [a[0] for a in S[k]]
SUZ=dict(tas=dict(ez=.4,at=.06),ahsap=dict(ez=.45,at=.05),celik=dict(ez=.55,at=.05),et=dict(ez=.45,at=.3),govde=dict(ez=.6,at=.08),kemik=dict(ez=.45,at=.25),kabuk=dict(ez=.45),buz=dict(ez=.5),cam=dict(ez=.5,at=.1),
 a_tas=dict(ez=.35,snr=16),a_ahsap=dict(ez=.6,snr=14),a_toprak=dict(ez=.35,snr=12),a_kum=dict(ez=.35,snr=8),a_kar=dict(ez=.35,snr=10),a_cakil=dict(ez=.35,snr=10),a_su=dict(ez=.45,snr=8),a_camur=dict(ez=.45,snr=8),a_dal=dict(ez=.4),a_yaprak=dict(ez=.35,snr=6),
 satir=dict(ez=.6,at=.12),patlama=dict(ez=.7),kor=dict(ez=.6),tutus=dict(ez=.6),su=dict(ez=.5),savur=dict(ez=.6))
KUL={}
def al(r,k,ad,p=1,lo=0,hi=0,sn=0,son=.3,tepe=False,**g):
    x=r.choice(sec(k,**(g or SUZ.get(k,{})))); y=np.asarray(x[4],np.float32); KUL.setdefault(x[0],(x[1],x[2],x[3],set()))[3].add(ad)
    if tepe: i=int(np.abs(y).argmax()); y=y[max(0,i-int(.006*SR)):]
    p*=r.uniform(.95,1.05); y=resample(y,max(64,int(len(y)/p))) if abs(p-1)>.01 else y
    y=fil(y,lo,hi)
    if sn: y=y[:int(sn*SR)]
    n=min(len(y),max(1,int(son*SR))); y=y.copy(); y[-n:]*=np.linspace(1,0,n)**1.6; y[:24]*=np.linspace(0,1,min(24,len(y)))[:len(y[:24])]; m=np.abs(y).max(); return y/m if m>0 else y
def kar(L):
    n=max(int(o*SR)+len(y) for y,_,o in L); m=np.zeros(n)
    for y,g,o in L: i=int(o*SR); m[i:i+len(y)]+=y*g
    return m
def bit(y,sur=1.4,lo=40):
    y=fil(y,lo); u=fil(y,300); a=y-u; eu,ea=np.sum(u**2)+1e-12,np.sum(a**2)+1e-12; h=min(.8,max(.32,eu/(eu+ea))); y=a+u*min(4,np.sqrt(h/(1-h)*ea/eu)); return np.tanh(y/np.abs(y).max()*sur)
def tepe_(y,f0,db,q=.9): # tek tepeli eşitleme
    A=10**(db/40); w=2*np.pi*f0/SR; al=np.sin(w)/(2*q); c=np.cos(w); b,a=biq(1+al*A,-2*c,1-al*A,1+al/A,-2*c,1-al/A); return lfilter(b,a,y)
# her yüzeyin ve malzemenin kendi ses rengi: [alt kesim, üst kesim, (merkez Hz, dB)…]
RENK={'ad_tas':(90,9000,(2200,7),(160,-5)),'ad_ahsap':(60,5000,(330,4),(3000,-3)),'ad_toprak':(60,2600,(260,3)),'ad_kul':(50,1500,(180,2)),'ad_kar':(140,5200,(900,6),(3500,-3)),'ad_cakil':(220,12000,(4200,8)),'ad_camur':(70,2800,(520,6)),'ad_su':(260,11000,(2300,6),(500,-4)),'ad_kemik':(160,9000,(1500,6)),'ad_yaprak':(260,12000,(5200,5)),
'ir_tas':(32,6000,(1400,3)),'ir_toprak':(32,2200),'ir_kar':(40,4200,(900,5)),'ir_su':(50,8000,(1800,6)),'ir_kemik':(40,7000,(1700,6)),
'm_tas':(70,6500,(650,4)),'ma_tas':(40,5500,(420,3)),'m_ahsap':(80,4200,(380,5)),'ma_ahsap':(45,3800,(260,4)),'m_buz':(260,14000,(5200,8)),'ma_buz':(60,13000,(4300,8)),'m_zirh':(120,9000,(1900,6),(380,-3)),'ma_zirh':(55,7500,(1300,6)),'m_kabuk':(150,6000,(1100,6),(4000,-4)),'ma_kabuk':(60,5000,(850,5)),'m_ruh':(120,3600,(700,3)),'m_kor':(45,7000,(3200,4))}
def renk(ad,y):
    R=RENK.get(ad)
    if not R: return y
    y=fil(y,R[0],R[1])
    for f0,db in R[2:]: y=tepe_(y,f0,db)
    return y
U=lambda r,a,b:r.uniform(a,b)
def adim(yuz,p=1,g=.5,hi=9000,ek=None): return lambda r,A:bit(kar([(A(yuz,p=p,hi=hi,sn=.42),1,0),(A('govde',p=.95,hi=420,sn=.1,son=.09,tepe=1),g,.0)]+(ek(r,A) if ek else [])),1.2,55)
def iri(yuz,g=1,ek=None): return lambda r,A:bit(kar([(A(yuz,p=.62,hi=5500,sn=.6),.9,0),(A('govde',p=.42,hi=380,sn=.4,tepe=1),g,0),(A('patlama',p=.8,hi=220,sn=.35,tepe=1),.55,0)]+(ek(r,A) if ek else [])),1.9,32)
# ad: (çeşit, tarif, hedef gürlük dB (120 ms K), ya da None = var olan aynı adlı kayıtların ortancası)
T={
'ad_tas':(12,adim('a_tas',.88),-20),'ad_ahsap':(12,adim('a_ahsap',.85,.6),-20),'ad_toprak':(12,adim('a_toprak',.88,.6),-20),'ad_kar':(12,adim('a_kar',.9,.35),-20),'ad_cakil':(12,adim('a_cakil',.9,.4),-20),
'ad_yaprak':(10,adim('a_yaprak',.9,.45,ek=lambda r,A:[(A('a_dal',hi=8000,sn=.2),.3,U(r,.02,.08))] if r.random()<.4 else []),-20),
'ad_su':(12,adim('a_su',.85,.45),-19),'ad_camur':(12,adim('a_camur',.75,.55,ek=lambda r,A:[(A('su',p=.6,hi=4000,sn=.25,son=.2),.5,.02)]),-19.5),
'ad_kemik':(12,adim('a_cakil',.95,.45,ek=lambda r,A:[(A('kemik',p=.95,sn=.16,son=.12,tepe=1),.8,U(r,.005,.03)),(A('a_dal',p=1.1,sn=.12,son=.1,tepe=1),.45,U(r,.04,.09))]),-19.5),
'ad_kul':(12,adim('a_kum',.75,.55,6000,ek=lambda r,A:[(A('kor',sn=.12,lo=700,son=.1),.22,U(r,.02,.1))] if r.random()<.5 else []),-20.5),
'ir_tas':(8,iri('a_tas',1,lambda r,A:[(A('tas',p=.8,sn=.5),.3,.04)]),-14),'ir_toprak':(8,iri('a_toprak'),-14.5),'ir_kar':(8,iri('a_kar',.8),-14.5),'ir_su':(8,iri('a_su',.8,lambda r,A:[(A('su',p=.55,sn=.5),.6,.02)]),-14),'ir_kemik':(8,iri('a_cakil',.9,lambda r,A:[(A('kemik',p=.7,sn=.3,tepe=1),.8,.02),(A('kemik',p=.85,sn=.2,tepe=1),.5,.09)]),-14),
# malzeme vuruşları: m_x hafif, m_x_a → ma_x ağır
'm_tas':(12,lambda r,A:bit(kar([(A('tas',p=.95,sn=.35,tepe=1),1,0),(A('govde',p=.85,hi=700,sn=.16,tepe=1),.6,0),(A('tas',p=1.25,lo=900,sn=.3),.35,U(r,.03,.08))]),1.7),-11.5),
'ma_tas':(10,lambda r,A:bit(kar([(A('tas',p=.68,sn=.7,tepe=1),1,0),(A('govde',p=.5,hi=600,sn=.35,tepe=1),.95,0),(A('tas',p=.85,sn=.9),.5,U(r,.05,.1)),(A('tas',p=1.15,lo=600,sn=.6),.3,U(r,.14,.24))]),2.1),-9),
'm_ahsap':(12,lambda r,A:bit(kar([(A('ahsap',p=.95,sn=.3,tepe=1),1,0),(A('govde',p=.95,hi=800,sn=.14,tepe=1),.5,0),(A('a_dal',p=1,sn=.15,son=.12,tepe=1),.35,U(r,.01,.04))]),1.6),-11.5),
'ma_ahsap':(10,lambda r,A:bit(kar([(A('ahsap',p=.66,sn=.5,tepe=1),1,0),(A('govde',p=.55,hi=700,sn=.3,tepe=1),.8,0),(A('a_dal',p=.7,sn=.3,tepe=1),.7,U(r,.015,.05)),(A('ahsap',p=1.1,sn=.25),.35,U(r,.1,.2))]),2),-9),
'm_buz':(12,lambda r,A:bit(kar([(A('buz',p=.85,sn=.35,tepe=1),1,0),(A('govde',p=.85,hi=800,sn=.15,tepe=1),.55,0),(A('cam',p=.75,lo=1200,hi=8000,sn=.25,tepe=1),.3,.01)]),1.6),-11.5),
'ma_buz':(10,lambda r,A:bit(kar([(A('buz',p=.6,sn=.7,tepe=1),1,0),(A('govde',p=.52,hi=650,sn=.35,tepe=1),.9,0),(A('cam',p=.6,hi=7000,sn=.6,tepe=1),.5,.012),(A('buz',p=1.05,sn=.4),.35,U(r,.08,.18))]),2),-9),
'm_kabuk':(12,lambda r,A:bit(kar([(A('kabuk',p=.85,sn=.25,tepe=1),1,0),(A('et',p=1,sn=.22,tepe=1),.5,.012),(A('govde',p=1,hi=900,sn=.12,tepe=1),.45,0)]),1.6),-11.5),
'ma_kabuk':(10,lambda r,A:bit(kar([(A('kabuk',p=.6,sn=.4,tepe=1),1,0),(A('kabuk',p=.8,sn=.3,tepe=1),.6,U(r,.02,.05)),(A('et',p=.7,sn=.45,tepe=1),.8,.02),(A('govde',p=.6,hi=700,sn=.3,tepe=1),.8,0)]),2),-9),
'm_zirh':(12,lambda r,A:bit(kar([(A('celik',p=.8,lo=250,hi=7000,sn=.3,son=.26,tepe=1),.85,0),(A('govde',p=.75,hi=800,sn=.2,tepe=1),.95,0),(A('zincir',p=.95,lo=700,sn=.22,son=.18),.25,U(r,.02,.05))]),1.7),-11.5),
'ma_zirh':(10,lambda r,A:bit(kar([(A('celik',p=.55,lo=140,hi=5500,sn=.55,son=.45,tepe=1),.9,0),(A('govde',p=.5,hi=700,sn=.35,tepe=1),1,0),(A('celik',p=.85,lo=700,hi=7000,sn=.22,son=.18,tepe=1),.4,U(r,.02,.045)),(A('zincir',p=.75,sn=.45),.35,.05)]),2.1),-9),
'm_ruh':(10,lambda r,A:bit(kar([(A('kumas',p=.7,sn=.3,tepe=1),.9,0),(A('savur',p=.55,hi=3000,sn=.35),.7,0),(A('nefes',p=.8,lo=300,sn=.5),.55,.01),(A('govde',p=.7,hi=500,sn=.15,tepe=1),.4,0)]),1.4),-12.5),
'm_kor':(12,lambda r,A:bit(kar([(A('tas',p=.8,sn=.35,tepe=1),1,0),(A('govde',p=.7,hi=700,sn=.2,tepe=1),.7,0),(A('kor',p=.8,sn=.3),.55,.01),(A('tutus',p=.85,hi=5000,sn=.35),.35,.02)]),1.7),-11),
# 3 kayıtlı sık sesler: aynı ada yeni çeşitler (eskiler durur)
'k_stick':(9,lambda r,A:bit(kar([(A('govde',p=1.05,hi=1100,sn=.12,tepe=1),.7,0),(A('et',p=1.05,sn=.18,tepe=1),.6,0),(A('kor',p=.9,sn=.4),.7,.02),(A('tutus',p=1.1,sn=.3),.35,.02)]),1.5),None),
'k_shatter':(9,lambda r,A:bit(kar([(A('cam',p=.7,hi=8000,sn=.7,tepe=1),1,0),(A('buz',p=.8,sn=.6,tepe=1),.8,.01),(A('govde',p=.7,hi=700,sn=.25,tepe=1),.6,0)]),1.8),None),
'gv_step':(9,lambda r,A:bit(kar([(A('a_tas',p=.55,hi=4500,sn=.6),.7,0),(A('govde',p=.4,hi=420,sn=.45,tepe=1),1,0),(A('patlama',p=.7,hi=240,sn=.45,tepe=1),.7,0),(A('zincir',p=.75,hi=6000,sn=.4),.22,.06)]),2.1,32),None),
'gv_chop':(5,lambda r,A:bit(kar([(A('satir',p=.7,sn=.5,tepe=1),1,0),(A('et',p=.7,sn=.4,tepe=1),.7,.01),(A('govde',p=.55,hi=700,sn=.35,tepe=1),.9,0),(A('celik',p=.7,lo=900,hi=7000,sn=.4,son=.35,tepe=1),.3,0)]),2.1),None),
'k_ember':(7,lambda r,A:bit(kar([(A('kor',p=.85,sn=.5),1,0),(A('kor',p=1,sn=.4),.6,U(r,.08,.2)),(A('tutus',p=.8,hi=4000,sn=.6),.45,0)]),1.4),None),
'k_thud':(7,lambda r,A:bit(kar([(A('govde',p=.55,hi=900,sn=.4,tepe=1),1,0),(A('govde',p=.8,hi=700,sn=.25,tepe=1),.4,.03)]),1.8),None),
'k_rockhit':(7,lambda r,A:bit(kar([(A('tas',p=.75,sn=.5,tepe=1),1,0),(A('govde',p=.6,hi=700,sn=.3,tepe=1),.8,0),(A('tas',p=1,sn=.5),.4,.08)]),1.9),None),
'k_crumble':(7,lambda r,A:bit(kar([(A('tas',p=.7,sn=1),.8,0),(A('tas',p=.85,sn=1),.6,U(r,.15,.3)),(A('tas',p=1.05,sn=.8),.4,U(r,.4,.7))]),1.6),None),
'k_bonebreak':(7,lambda r,A:bit(kar([(A('kemik',p=.65,sn=.4,tepe=1),1,0),(A('kemik',p=.9,sn=.3,tepe=1),.6,U(r,.03,.08)),(A('govde',p=.7,hi=800,sn=.25,tepe=1),.7,0)]),1.9),None),
'k_spark':(5,lambda r,A:bit(kar([(A('kor',p=1.1,lo=600,sn=.35),1,0),(A('celik',p=1.1,lo=2500,sn=.12,son=.1,tepe=1),.35,0)]),1.4),None),
# Gorvan sofrası: tekil dövüş sesleri uzaktan
}
TEK=dict(t_damla=(8,1.2,-17,700),t_kan=(5,1,-17,500),t_gicirti=(8,3.2,-18,180),t_agac=(6,2.6,-18,120),t_kapi=(5,3.5,-19,250),t_zincir=(6,2.4,-18,350),t_karga=(10,2.6,-18,500),t_baykus=(6,4,-19,180),t_kurt=(6,6,-19,200),t_kurbaga=(8,2.2,-19,180),t_sinek=(6,3,-21,150),t_at=(5,2.4,-19,200),t_ors=(5,1.8,-19,400),t_can=(4,6.5,-19,90),t_gong=(4,6.5,-19,50),t_yarasa=(5,1.8,-22,900),t_gok=(6,6,-18,40),t_gurle=(5,5,-18,30),t_leskus=(5,2.8,-19,500),t_cekirge=(5,2.4,-23,1500),t_gonul=(5,3,-20,120))
# iki kayıttan pişen tekiller
TK2={
't_kemik':(6,lambda r,A:bit(kar([(A('kemik',p=.9,sn=.25,tepe=1),1,0)]+[(A('kemik',p=U(r,.85,1.2),sn=.16,tepe=1),U(r,.25,.6),U(r,.1,.9)) for _ in range(4)]),1.3),-18),
't_tas':(6,lambda r,A:bit(kar([(A('tas',p=.9,sn=.6,tepe=1),1,0)]+[(A('tas',p=U(r,.9,1.3),sn=.35,tepe=1),U(r,.2,.55),U(r,.15,1.4)) for _ in range(4)]),1.3),-18),
't_buz':(6,lambda r,A:bit(kar([(A('buz',p=.55,sn=1,tepe=1),1,0),(A('buz',p=.75,sn=.7),.5,U(r,.2,.6)),(A('patlama',p=.6,hi=200,sn=1,tepe=1),.4,0)]),1.5),-17),
't_kor':(6,lambda r,A:bit(kar([(A('kor',p=.85,sn=.5),1,0),(A('kor',p=.95,sn=.4),.7,U(r,.1,.3)),(A('kor',p=1.05,sn=.3),.5,U(r,.35,.8))]),1.2),-19),
't_kabarcik':(6,lambda r,A:bit(kar([(A('a_camur',p=.55,hi=3000,sn=.5),1,0),(A('su',p=.5,hi=2500,sn=.7),.8,U(r,.1,.4)),(A('su',p=.6,hi=2500,sn=.5),.5,U(r,.5,.9))]),1.3),-18),
't_lav':(6,lambda r,A:bit(kar([(A('su',p=.38,hi=1500,sn=1.3),1,0),(A('tutus',p=.6,hi=2500,sn=1.2),.7,.1),(A('patlama',p=.7,hi=300,sn=1,tepe=1),.5,0)]),1.6),-17),
't_satir':(6,lambda r,A:bit(kar([(A('satir',p=.75,sn=.5,tepe=1),1,0),(A('et',p=.8,sn=.35,tepe=1),.6,.01)]),1.5),-18),
't_kumas':(5,lambda r,A:bit(kar([(A('kumas',p=.8,sn=1.4),1,0),(A('kumas',p=.9,sn=1),.6,U(r,.3,.6))]),1.2),-20),
}
def ir_(sn,hi,q): n=int(sn*SR); a=fil(q.randn(n)*np.exp(-np.linspace(0,6.5,n)),110,hi); return a/np.sqrt((a**2).sum())
N=int(64*SR)
def yerles(o,y,i,p): ix=(i+np.arange(len(y)))%o.shape[1]; o[0,ix]+=y*np.sqrt(1-p); o[1,ix]+=y*np.sqrt(p)
def zem(r,ad,k,db,ids=None,lo=0,hi=0,p=1,nef=0): # kesintisiz zemin: gerçek uzun kayıtlar çember üstünde eş güçlü geçişle dizilir; sağ ve sol kanal ayrı kesit
    L=[x for x in Z[k] if (not ids or x[0] in ids)]; o=np.zeros((2,N)); G=int(2.5*SR)
    H=[]
    for x in L:
        y=np.asarray(x[4],np.float64); y=y[int(.05*len(y)):int(.95*len(y))]
        if len(y)<2*SR: continue
        if p!=1: y=resample(y,int(len(y)/p))
        y=fil(y,lo or 40,hi); m=int(.2*SR); e=np.sqrt(np.convolve(y**2,np.ones(m)/m,'same'))+1e-9; med=np.median(e); y=y*np.minimum(1,(3*med/e))  # tek tük patırtı ve mikrofon darbesi bastırılır
        H.append((x,y/np.sqrt(np.mean(y**2)+1e-12)))
    if not H: raise SystemExit(f'{ad}: {k} boş')
    for c in (0,1):
        t=r.randrange(N); son=t+N
        while t<son:
            x,y=r.choice(H); KUL.setdefault(x[0],(x[1],x[2],x[3],set()))[3].add(ad); g=min(G,len(y)//3); n=min(len(y),int(r.uniform(9,18)*SR)); b=r.randrange(max(1,len(y)-n)); q=y[b:b+n].copy()
            if t+n-g>=son: n=max(2*g,son-t+g); q=y[b:b+n].copy(); n=len(q)
            w=np.ones(n); f=np.sin(np.linspace(0,np.pi/2,g)); w[:g]=f; w[-g:]=f[::-1]; q*=w; ix=(t+np.arange(n))%N; o[c,ix]+=q; t+=max(SR,n-g)
    if nef: w=1+nef*sum(np.sin(2*np.pi*(j*np.arange(N)/N+r.random()))/j for j in (2,3,5)); o*=np.maximum(.15,w) # rüzgâr soluk alır
    return o/np.sqrt(np.mean(o**2)+1e-12)*10**(db/20)
def ser(r,ad,k,db,ara,sn=2,uz=(.4,1),p=1,**g): # uzaklıkta seyrek olaylar (yatağın içinde, çok kısık)
    o=np.zeros((2,N)); t=r.uniform(0,ara)
    while t<64: d=r.uniform(*uz); y=fil(al(r,k,ad,p=p,sn=sn,**g),0,6500-5200*d)*(1.1-d*.8); yerles(o,y,int(t*SR),r.uniform(.1,.9)); t+=ara*r.uniform(.5,1.6)
    return o*10**(db/20)
def oda(o,r,sn,g,hi):
    q=np.random.RandomState(r.randrange(9**6)); w=np.zeros_like(o)
    for c in (0,1): i=np.zeros(N); a=ir_(sn,hi,q); i[:len(a)]=a; w[c]=np.fft.irfft(np.fft.rfft(o[c])*np.fft.rfft(i),N)
    return o+w*g
# mekân yatakları: (hedef LUFS, yankı sn, yankı payı, yankı tizi, katmanlar)
Y={
'd1_0':(-32,2.2,.55,5000,lambda r,a:zem(r,a,'y_ic',-40,hi=500)+zem(r,a,'y_damla',-32,['240607','271334'],lo=500)+ser(r,a,'t_damla',-15,1.8)+ser(r,a,'t_gicirti',-26,9,3)),
'd1_1':(-29,1.4,.3,2600,lambda r,a:zem(r,a,'y_kaynar',-27,['415893','415892','19841'],lo=120,hi=2200,p=.8)+zem(r,a,'y_ates',-33,['394754','420930','414984'],hi=3000)+zem(r,a,'y_sinek',-37,['75189','237039'],lo=150,hi=3500)+ser(r,a,'t_kan',-22,3.5)+ser(r,a,'satir',-27,11,.6,at=.12,ez=.6)),
'd1_2':(-28,2.6,.55,1400,lambda r,a:zem(r,a,'y_ates',-27,['387924','255333','255332'],hi=1100,p=.65)+zem(r,a,'y_gurle',-32,hi=180,p=.7)+ser(r,a,'t_zincir',-27,8,2)+ser(r,a,'kor',-27,1.4,.4)),
'd5':(-28,.8,.15,3000,lambda r,a:zem(r,a,'y_kurbaga',-33,hi=6000)+zem(r,a,'y_bocek',-37,['33794','35150','34647','222640'],hi=9000)+zem(r,a,'y_kaynar',-34,['260101','19841'],hi=1400,p=.6)+zem(r,a,'y_dere',-37,['405138','398878'],hi=2500)),
'd2':(-34,3.4,.8,1800,lambda r,a:zem(r,a,'y_islik',-34,['422864','422863','256862','211604'],hi=1600,p=.8,nef=.3)+zem(r,a,'y_ic',-40,hi=500)+ser(r,a,'kemik',-32,7,.4)+ser(r,a,'t_gonul',-34,14,3)),
'd4':(-28,2.4,.45,6000,lambda r,a:zem(r,a,'y_kutup',-30,['407013','407014','407010','407011'],lo=250,hi=3500,nef=.35)+zem(r,a,'y_islik',-28,['145230','327771','190678','190679'],lo=700,nef=.4)+ser(r,a,'buz',-20,6,1,p=.6)),
'd3':(-26,1.8,.35,2600,lambda r,a:zem(r,a,'y_kaynar',-26,['260101','16584','121895','412186'],lo=180,hi=1500,p=.45)+zem(r,a,'y_ates',-29,['387924','395883','255333'],hi=900,p=.6)+ser(r,a,'t_zincir',-26,10,2)+ser(r,a,'tutus',-26,6,1.4,p=.6)),
'd7':(-29,1.8,.35,3500,lambda r,a:zem(r,a,'y_ova',-29,['432056','42973','104078','244296','69509'],hi=1300,p=.75,nef=.35)+zem(r,a,'y_ates',-37,['157186','157185','4211'],lo=400,hi=6000)+zem(r,a,'y_bayrak',-36,['280205','371717'],hi=3000)+ser(r,a,'t_kapi',-30,17,3)),
'd6':(-27,3.6,.6,2600,lambda r,a:zem(r,a,'y_magara',-27,['343741','4204','46224'],lo=180,hi=2600,p=.75,nef=.3)+zem(r,a,'y_gurle',-30,hi=110,p=.55)+ser(r,a,'tas',-22,5,1)+ser(r,a,'nefes',-22,7,2.2,p=.5)),
'rift':(-30,4,.9,2600,lambda r,a:zem(r,a,'y_islik',-31,['410369','211604','190678'],p=.55,hi=2500,nef=.5)[:, ::-1]+zem(r,a,'y_gurle',-31,hi=180,p=.5)+ser(r,a,'cam',-28,8,.9,p=.5)[:, ::-1]),
'cave':(-30,2.8,.6,2600,lambda r,a:zem(r,a,'y_dere',-32,['212826','130368','58413'],hi=3500)+zem(r,a,'y_damla',-35,['102953','240607'],lo=400)+ser(r,a,'t_yarasa',-34,12,1.6)),
'raid':(-28,2.2,.4,2600,lambda r,a:zem(r,a,'y_kaynar',-25,['415893','412186','260101'],lo=160,hi=1800,p=.55)+zem(r,a,'y_gurle',-34,hi=150,p=.5)+ser(r,a,'t_kan',-20,1.6)+ser(r,a,'nefes',-26,8,2.2,p=.5)),
'ds':(-27,1.2,.2,6000,lambda r,a:zem(r,a,'y_ates',-28,['157186','414984','4211','255333'],lo=700)+zem(r,a,'y_gurle',-27,hi=110,p=.55)+ser(r,a,'kumas',-22,4,1.2)+ser(r,a,'t_gong',-24,16,6,p=.6)),
'bc':(-30,2.6,.55,2200,lambda r,a:zem(r,a,'y_islik',-34,['386515','422865','422866','45642'],hi=2500,nef=.4)+zem(r,a,'y_ic',-35,hi=1200)+ser(r,a,'t_kapi',-27,12,3)+ser(r,a,'t_zincir',-25,7,2)),
'arena':(-31,1.6,.35,4000,lambda r,a:zem(r,a,'y_ova',-28,['425044','180328','135447'],lo=60,hi=420,nef=.3)+zem(r,a,'y_ates',-34,['414984','264312','157186'],lo=1500)+zem(r,a,'y_bayrak',-34,['280205','181895'],lo=200,hi=3000)),
'koy':(-30,.5,.08,5000,lambda r,a:zem(r,a,'y_ates',-29,['394754','157186','234550','4211'],lo=250)+zem(r,a,'y_ova',-41,['350578','180328','337692'],hi=900)+zem(r,a,'y_bocek',-36,['146033','80842','4208'],lo=1500)+ser(r,a,'t_at',-26,13,2.4)+ser(r,a,'t_ors',-28,9,1.6)+ser(r,a,'t_gicirti',-31,12,2.5)),
'o_yol':(-31,.4,.05,6000,lambda r,a:zem(r,a,'y_saz',-28,lo=250,nef=.35)+zem(r,a,'y_ova',-38,['350578','180328','425044'],hi=900)+zem(r,a,'y_bocek',-37,['146033','216216','216217'],lo=1200)),
'o0':(-30,.6,.1,3500,lambda r,a:zem(r,a,'y_ova',-30,['23769','135447','69509'],lo=60,hi=700,nef=.45)+zem(r,a,'y_ates',-38,['157186','157185','70895'],lo=900)+ser(r,a,'t_agac',-19,5,2.6)+ser(r,a,'t_gicirti',-19,4,3,p=.7)),
'o1':(-31,.9,.15,6000,lambda r,a:zem(r,a,'y_islik',-27,['45642','190678','190679','422866'],lo=600,hi=9000,nef=.5)+zem(r,a,'y_ova',-42,['135447','244296'],hi=500,nef=.3)+ser(r,a,'kemik',-26,5,.4)),
'o2':(-28,.4,.06,3000,lambda r,a:zem(r,a,'y_sinek',-30,['75189','237039','17350','17349'],hi=6000)+zem(r,a,'y_kaynar',-33,['260101','19841','19842'],hi=1600,p=.55)+zem(r,a,'y_ova',-39,['350578'],hi=900)),
'o3':(-28,.8,.12,5000,lambda r,a:zem(r,a,'y_agac',-29,['79253','68749','238040','5997','17510'],nef=.45)+zem(r,a,'y_kutup',-34,['386537','400992'],hi=2500,nef=.5)),
'o4':(-30,1.4,.25,6000,lambda r,a:zem(r,a,'y_bayrak',-26,['280205','371717','181936','181895'],lo=140,hi=9000)+zem(r,a,'y_ova',-32,['213036','432056','69509'],lo=90,hi=1400,nef=.5)+ser(r,a,'t_kapi',-24,11,3)+ser(r,a,'t_zincir',-24,8,2)),
'o5':(-29,2.4,.5,3500,lambda r,a:zem(r,a,'y_gurle',-27,hi=130,p=.55)+zem(r,a,'y_ates',-34,['414984','157186','4211'],lo=1200)+zem(r,a,'y_karga',-33,['371314','121142','96950'],lo=500,hi=4500)+ser(r,a,'t_gong',-22,14,6,p=.7)),
}
def gorvan(r,ad): # Kasabın dövüş yatağı: ağır davul yerine kütük, satır, zincir ve ocak; ölçü 72 vuruş, insan eli gibi oynar
    bt=60/72; bars=19; n=int(bars*4*bt*SR); o=np.zeros((2,n)); A=lambda k,**g:al(r,k,ad,**g)
    K=[bit(kar([(A('govde',p=.38,hi=500,sn=.6,tepe=1),1,0),(A('ahsap',p=.45,hi=1400,sn=.5,tepe=1),.7,0),(A('patlama',p=.7,hi=180,sn=.7,tepe=1),.8,0)]),2.2,30) for _ in range(6)]; C=[bit(kar([(A('satir',p=.62,sn=.5,tepe=1),1,0),(A('celik',p=.6,lo=300,hi=5000,sn=.6,son=.5,tepe=1),.35,0)]),1.8) for _ in range(6)]; H=[A('ahsap',p=.6,hi=1800,sn=.25,tepe=1) for _ in range(5)]; Q=[A('zincir',p=.65,hi=5000,sn=1.2) for _ in range(5)]
    def v(L,b,g,p): y=r.choice(L)*g*r.uniform(.8,1.08); yerles(o,y,int((b*bt+r.gauss(0,.009))*SR)%n,p)
    for b in range(bars):
        for x in r.choice([[0,2.5],[0,1.5,3],[0,.75,2.5],[0,2,3.5]]): v(K,b*4+x,1 if x==0 else .7,.5)
        if b%2: v(C,b*4+r.choice([1,3]),.5,r.choice([.3,.7]))
        if b%4==3: [v(H,b*4+x,.3+.12*i,.35+.1*i) for i,x in enumerate((2.5,3,3.25,3.5,3.75))]
        else: [v(H,b*4+x,.2,r.choice([.25,.75])) for x in np.arange(.5,4,1) if r.random()<.6]
        if r.random()<.6: v(Q,b*4+r.uniform(0,3),.28,r.uniform(.15,.85))
    global N; e=N; N=n; o=oda(o,r,2.2,.32,1700); f=zem(r,ad,'y_ates',-26,['387924','255333','264312'],hi=2600,p=.7); N=e; o=np.tanh(o/np.abs(o).max()*1.9); return o*.7+f
def yaz(f,y,q=4):
    y=np.asarray(y,np.float32); c=1 if y.ndim==1 else 2; b=(y if c==1 else y.T.reshape(-1)).astype('<f4').tobytes(); subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(SR),'-ac',str(c),'-i','-','-c:a','libvorbis','-q:a',str(q),f],input=b,check=True)
def coz(f): return np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f,'-ac','1','-ar',str(SR),'-f','f32le','-'],capture_output=True).stdout,np.float32)
def denk(y,db): # hedef gürlüğe getir; tepe −1 dB'yi geçerse yumuşak sınır
    y=np.asarray(y,np.float64)*10**((db-vur(y))/20); m=np.abs(y).max(); return y if m<.89 else np.tanh(y/m*1.25)/np.tanh(1.25)*.89
def isle(j):
    tur,ad,i=j; r=random.Random(f'{ad}{i}is2'); np.random.seed(abs(hash(ad))%9999); KUL.clear()
    if tur=='yatak':
        if ad=='gorvan': o=gorvan(r,'savas_gorvan'); h=-22; f='savas_gorvan.ogg'
        else: h,sn,g,hi,fn=Y[ad]; o=oda(fn(r,'yer_'+ad),r,sn,g,hi); f=f'yer_{ad}.ogg'
        o=np.stack([fil(c,45) for c in o]); o*=10**((h-lufs(o))/20); m=np.abs(o).max(); o=o if m<.8 else np.tanh(o/.8)*.8; yaz(f'{YAT}/{f}',o,3)
        kisa=[10*np.log10(np.mean(o[:,a:a+SR*3]**2)+1e-12) for a in range(0,o.shape[1]-SR*3,SR*3)]; olc=(round(lufs(o),1),round(max(kisa)-min(kisa),1))
    else:
        f=f'{ad}_{i+1 if ad not in EK else i+21}.ogg'
        if ad in TEK:
            c,sn,db,lo=TEK[ad]; L=sorted(sec(ad,snr=8),key=lambda x:-x[5]); gor={}; M=[]
            for x in L: # her kaynaktan sırayla: önce ayrı kayıtlar
                gor[x[0]]=gor.get(x[0],0)+1; M.append((gor[x[0]],-x[5],x))
            M.sort(key=lambda q:q[:2])
            if i>=len(M): return None
            x=M[i][2]; KUL.setdefault(x[0],(x[1],x[2],x[3],set()))[3].add(ad); y=fil(np.asarray(x[4],np.float64),lo)[:int(sn*SR)]; k=min(len(y)//3,int(.35*SR)); y[-k:]*=np.linspace(1,0,k)**1.6
        else: _,t,db=(T.get(ad) or TK2[ad]); y=t(r,lambda k,**a:al(r,k,ad,**a))
        if db is None: db=float(np.median([vur(coz(q)) for q in (glob.glob(f'{ESKI}/snd3/{ad}_*.ogg') or glob.glob(f'{ESKI}/snd/{ad}_*.ogg'))]))
        y=denk(renk(ad,y),db); yaz(f'{OUT}/{f}',y); olc=(round(vur(y),1),round(len(y)/SR,2))
    return f,olc,{k:(v[0],v[1],v[2],sorted(v[3])) for k,v in KUL.items()}
EK={a for a,(_,_,d) in T.items() if d is None}
if __name__=='__main__':
    os.makedirs(OUT,exist_ok=True); os.makedirs(YAT,exist_ok=True); J=[('kisa',a,i) for a,v in [*T.items(),*TK2.items(),*TEK.items()] for i in range(v[0])]+[('yatak',a,0) for a in [*Y,'gorvan']]
    if len(sys.argv)>5: J=[j for j in J if j[1] in sys.argv[5].split(',')]
    C={}; F={}
    with ProcessPoolExecutor(int(os.environ.get('ISCI','2'))) as p:
        for q in p.map(isle,J,chunksize=2):
            if not q: continue
            F[q[0]]=q[1]
            for a,(t,u,l,s) in q[2].items(): C.setdefault(a,[t,u,l,set()])[3].update(s)
    if len(sys.argv)<=5:
        json.dump(sorted(f for f in F if not f.startswith(('yer_','savas_'))),open(f'{OUT}/manifest.json','w'))
        with open(f'{OUT}/CREDITS.md','w') as f:
            f.write('# Oyun sesleri (İş 2) kaynakları\n\nFSD50K (Fonseca ve ark.; https://zenodo.org/record/4060432, kopya: huggingface.co/datasets/Fhrozen/FSD50k) içinden yalnız CC0 ve CC BY Freesound kayıtları. Değişiklik: kesildi, süzüldü, perdesi ve düzeyi değiştirildi, katmanlandı. `yer_*` ve `savas_*` dosyaları public/assets/music içindedir. Araçlar: tools/gt/ses33_al.py, ses33.py\n\nCC BY 3.0: https://creativecommons.org/licenses/by/3.0/ · CC BY 4.0: https://creativecommons.org/licenses/by/4.0/\n\n| Freesound | Ad | Kaydeden | Lisans | Kullanıldığı ses |\n|---|---|---|---|---|\n')
            for a,(t,u,l,s) in sorted(C.items(),key=lambda q:int(q[0])): v=re.search(r'by/(\d\.\d)',l); f.write(f"| [{a}](https://freesound.org/s/{a}/) | {t.replace('|','/')} | {u} | {'CC0' if '/zero/' in l else 'CC BY '+(v[1] if v else '')} | {' '.join(sorted(s))} |\n")
    json.dump({f:o for f,o in F.items()},open(f'{YAT}/olcu.json','w')); print(len(F),'dosya',len(C),'kaynak'); print({f:o for f,o in F.items() if f.startswith(('yer_','savas'))})
