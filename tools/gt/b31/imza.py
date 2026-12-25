# V31 sınıf imzaları: siyah siluetten sınıfı tanıtan omuz/boyun parçası (kendi üretimimiz; beden kalıbı MakeHuman CC0). Koordinat = kahramanın bağlama duruşu.
# python imza.py i_barb [res] → /tmp/claude-0/x/b30/<ad>; sonra node tools/gt/b30/paket.mjs i_barb 1024. Düğüm adı = bağlı olduğu kemik (spine_03, clavicle_l, clavicle_r, …)
import sys,os; sys.path[:0]=[os.path.join(os.path.dirname(os.path.abspath(__file__)),d) for d in('../b30','../b29')]
import esya as e
from esya import *
DY=.0086; X,Y,Z=np.eye(3); nr=lambda v:v/np.maximum(np.linalg.norm(v,axis=-1,keepdims=True),1e-9)
def kur(ad):
    V,F,w,names,W,_,_,sg=beden(); V=V+[0,DY,0]; E=Esya(ad); E.yaz0=1; H=lambda n:W[n][:3,3]+[0,DY,0]; o=mesh(V,F); N=norms(o); bpy.data.objects.remove(o)
    ko=w[:,[i for i,n in enumerate(names) if any(q in n for q in('lowerarm','hand','index','middle','ring','pinky','thumb','thigh','calf','foot','ball'))]].sum(1); return E,V,F,w,N,H,ko
def serp(V,N,m,ara,seed=1): # yüzeye eşit aralıklı tohum
    r=np.random.default_rng(seed); I=np.flatnonzero(m); r.shuffle(I); K=[]
    for i in I:
        if all(np.sum((V[i]-V[j])**2)>ara*ara for j in K): K.append(i)
    return np.array(K)
def tutam(p,n,t,L,r,kab,sar): # tek kürk tutamı: dipten kabarır, ucu sivrilip sarkar
    P=spline(np.array([p-n*.012,p+t*L*.30+n*kab,p+t*L*.72+n*kab*.95-Y*sar*.4,p+t*L*1.02+n*kab*.45-Y*sar]),6); q=np.linspace(0,1,6); return tube(P,r*np.array([.85,1.,.98,.80,.46,.05]),4,False,flat=.6)
def i_barb():
    """kan kızılı kurt postu (iki omuz + ense) ve sol omuzda dikenli demir: tek yanı ağır siluet"""
    E,V,F,w,N,H,ko=kur('i_barb'); E.bakis=(.35,.25); ua,nk,s3=H('upperarm_l'),H('neck_01'),H('spine_03'); r=np.random.default_rng(7)
    R=np.hypot(V[:,0],V[:,2]-nk[2]); alt=nk[1]-.125-.03*np.sin(V[:,0]*31)-np.where(V[:,2]<-.02,.10,0) # sırtta daha uzun iner
    m=(V[:,1]>alt)&(R>.062)&(V[:,1]<nk[1]+.055)&(np.abs(V[:,0])<ua[0]+.075)&(ko<.05)
    govdeT=KD(V[m])
    def post(col,tip): # dipte is karası, uçta kana bulanmış; tutam boyunca ince kıl
        def g(P,Nn): d=govdeT.query(P)[0]; q=fbm(P*np.array([150,34,150]),3,61); l=fbm(P*16,3,77); u=ss(.012,.060,d+l*.018); return dict(mic=q*.0022,c=mix(hx(col),hx(tip),u*(.55+.6*ss(-.3,.4,l)))*(.62+.5*ss(-.35,.4,q))[:,None],r=.93,m=0,cav=.35+.65*ss(.004,.035,d))
        return g
    v,f,_=shell(V,F,w,lambda C:(C[:,1]>nk[1]-.115-np.where(C[:,2]<-.02,.09,0))&(np.hypot(C[:,0],C[:,2]-nk[2])>.066)&(C[:,1]<nk[1]+.045)&(np.abs(C[:,0])<ua[0]+.045),.022,.006); E.p('Deri',v,f,post(0x17100d,0x2a120d),lv=2,dec=.35,grp='spine_03')
    K=serp(V,N,m,.0185,3); G={}
    for i in sorted(K,key=lambda i:V[i,1]):
        p=V[i]; n=N[i]; dis=nr(np.array([p[0],0,(p[2]-nk[2])*1.1])); t=nr(dis*.75-Y*.8+r.normal(size=3)*.16); t=nr(t-n*(t@n)*.75); om=np.exp(-((abs(p[0])-ua[0]+.015)/.075)**2)*(1 if p[1]>ua[1]-.05 else .5); en=ss(nk[1]-.03,nk[1]+.03,p[1])
        L=.090+.040*om+.03*r.random()+.025*en; kab=.026+.044*om+.018*en; b='spine_03' if abs(p[0])<ua[0]-.062 else 'clavicle_l' if p[0]>0 else 'clavicle_r'; G.setdefault(b,[]).append(tutam(p,n,t,L,.0185+.008*r.random(),kab*(.45+.6*r.random()),.018+.022*r.random()))
    for b,L in G.items(): v,f=join(L); E.p('Post_'+b,v,f,post(0x17100d,0x6a1a10),lv=1,dec=1.,grp=b,uvk=.8); say(b,len(L),'tutam')
    # sol omuz: üç kat dövme demir, tepesinde iri dikenler
    c=np.array([ua[0]-.006,ua[1]-.030,ua[2]+.004]); v,f,rm=pad(c,1,L=3,R=.150,flare=.028,thick=.011,span=.70,da=.47,a0=-.42,az=3.0); E.p('Demir',v,f,metal(0x3e3a38,0x4a2618,0x9a9088,rim=rm,k=41,bw=.016,ru=.75),lv=3,dec=.8,grp='clavicle_l.demir',uvk=1.4)
    D=[diken(c+nr(np.array([np.sin(a),np.cos(a),0])*1.+np.array([0,0,z]))*.160,(np.sin(a)*1.,np.cos(a)*.8+.25,z*1.6),L,.023,(0,.05,0)) for a,z,L in((.30,.0,.130),(.92,.32,.105),(.92,-.32,.105),(1.45,.0,.085))]; v,f=join(D); E.p('Diken',v,f,metal(0x5a524a,0x5e2a18,0xc8bcae,k=43,ru=.4),lv=2,grp='clavicle_l.demir')
    # göğüste çapraz zincir: postu tutan demir halkalar
    S=smooth(V,F,10); hat=[]
    for q in np.linspace(0,1,17):
        x=.150-.29*q; y=nk[1]-.075-.200*q; j=np.argmin((S[:,0]-x)**2+(S[:,1]-y)**2+np.where(S[:,2]>0,0,9)); hat.append([x,y,S[j,2]+.021])
    hat=spline(np.array(hat),18); T=nr(np.gradient(hat,axis=0)); Hk=[]
    for i,(p,t) in enumerate(zip(hat,T)): a=nr(np.cross(t,Z)) if i%2 else Z; q=np.linspace(0,2*np.pi,13); Hk.append(tube(np.array([p+t*np.cos(k)*.0165+a*np.sin(k)*.0105 for k in q]),np.full(13,.0042),6,False))
    v,f=join(Hk); E.p('Zincir',v,f,metal(0x3a3632,0x4e2616,0xa89c90,k=44,ru=.6),lv=1,grp='spine_03'); return E
def kemikM(P0=None,yes=.5): # eski kemik: çukurda kara is, sırtta soluk yeşil-sarı, boyuna çatlak
    def g(P,Nn): q=fbm(P*np.array([70,16,70]),4,91); l=fbm(P*22,3,17); c=ss(.18,.42,fbm(P*np.array([110,20,110]),3,33)); return dict(mic=q*.0016-c*.002,c=mix(hx(0x4a4a34),mix(hx(0x8a8c6c),hx(0xb4ae8e),ss(-.3,.5,l)),ss(-.7,.1,q)*(1-.5*c)),r=.72+.15*c,m=0,cav=1-.6*c)
    return g
def i_necro():
    """mezardan çıkmış kaburgalar: sırttan yükselip omuzların üstünden öne kıvrılır; ortada başı aşan omurga; altında yırtık kefen"""
    E,V,F,w,N,H,ko=kur('i_necro'); E.bakis=(.35,.25); ua,nk=H('upperarm_l'),H('neck_01'); r=np.random.default_rng(11); b=nk+np.array([0,-.16,-.135])
    # kefen: omuzdan sarkan yırtık şeritler
    def bez(P,Nn): d=ss(nk[1]-.42,nk[1]-.02,P[:,1]); q=fbm(P*np.array([190,190,190]),2,5); l=fbm(P*9,4,8); return dict(mic=q*.0012,c=mix(hx(0x0c0e0b),mix(hx(0x24251f),hx(0x46483a),ss(-.1,.5,l)),.35+.65*d)*(.75+.35*ss(-.4,.4,q))[:,None],r=.96,m=0,cav=1.)
    v,f,_=shell(V,F,w,lambda C:(C[:,1]>nk[1]-.105-np.where(C[:,2]<-.02,.10,0))&(np.hypot(C[:,0],C[:,2]-nk[2])>.062)&(C[:,1]<nk[1]+.05)&(np.abs(C[:,0])<ua[0]+.035),.016,.005); E.p('Kefen',v,f,bez,lv=2,dec=.4,grp='spine_03')
    R=np.hypot(V[:,0],V[:,2]-nk[2]); m=(np.abs(V[:,1]-(nk[1]-.085-np.where(V[:,2]<-.02,.06,0)))<.045)&(R>.07)&(np.abs(V[:,0])<ua[0]+.06)&(ko<.05); G={}
    for i in serp(V,N,m,.030,5):
        p=V[i]; n=N[i]; L=.17+.17*r.random()+(.10 if p[2]<-.02 else 0); g='spine_03' if abs(p[0])<ua[0]-.055 else 'clavicle_l' if p[0]>0 else 'clavicle_r'; t=nr(nr(np.array([p[0],0,p[2]-nk[2]]))*.22-Y+r.normal(size=3)*.06); q=np.linspace(0,1,7)
        S=spline(np.array([p-n*.004+Y*.02,p+n*.020-Y*.02,p+t*L*.5+n*.026+r.normal(size=3)*.006,p+t*L+n*.014+r.normal(size=3)*.012]),7); G.setdefault(g,[]).append(tube(S,(.017+.012*r.random())*np.array([.9,1,1,.9,.75,.5,.12]),6,False,flat=.22))
    for g,L in G.items(): v,f=join(L); E.p('Serit_'+g,v,f,bez,lv=1,dec=1.,grp=g,uvk=.8)
    # omurga: bel üstünden başın arkasına
    yol=spline(np.array([b+[0,-.30,.020],b+[0,-.18,-.006],b+[0,-.05,-.030],b+[0,.08,-.040],b+[0,.17,-.018],b+[0,.23,.030]]),15); T=nr(np.gradient(yol,axis=0)); O=[]
    for i,(p,t) in enumerate(zip(yol,T)):
        k=1-.55*(i/14)**1.5; q=np.linspace(-1,1,6); O.append(tube(np.array([p+t*a*.0145*k for a in q]),.021*k*np.array([.9,1.05,.80,.80,1.05,.9]),9,True)); g=nr(np.cross(t,X)); g=g*np.sign(-g[2] or 1)
        O.append(tube(np.array([p,p+g*.026*k,p+g*.056*k-t*.016*k]),.0105*k*np.array([1,.8,.12]),6,False,flat=.6))
        for sx in(1,-1): O.append(tube(np.array([p,p+X*sx*.024*k,p+X*sx*.043*k+g*.012*k]),.0090*k*np.array([1,.85,.3]),6,False))
    v,f=join(O); E.p('Omurga',v,f,kemikM(),lv=2,dec=.9,grp='spine_03')
    # kaburgalar: kürek kemiklerinden yelpaze gibi açılır, uçları kırık ve sivri; sol üst ikinci yarıdan kopuk
    K=[]
    for j,(a,ac,L,ka) in enumerate([(.22,108,.33,.025),(.40,80,.45,.031),(.58,54,.54,.035),(.76,29,.55,.032)]):
        p=yol[int(a*14)]
        for sx in(1,-1):
            LL=L*(1+r.normal()*.06); q=[p]
            for h in np.linspace(.12,1,8): w_=np.radians(ac+16-44*h+r.normal()*1.5); q.append(q[-1]+np.array([sx*np.sin(w_),np.cos(w_),-.30+.62*h])*LL/8*1.15)
            S=spline(np.array(q),18); u=np.linspace(0,1,18); rr=ka*(.80+.35*np.sin(np.minimum(1,u*1.9)*np.pi/2))*(1-u**2.2*.95)
            if j==2 and sx==1: S=S[:11]; rr=np.r_[rr[:9],rr[9]*.75,rr[10]*.3]
            K.append(tube(S,rr,8,True,flat=.55))
    v,f=join(K); E.p('Kaburga',v,f,kemikM(),lv=2,dec=1.,grp='spine_03'); return E
def kabukM():
    def fn(P,Nn): q=fbm(P*np.array([95,16,95]),5,6); l=fbm(P*22,3,4); d=fbm(P*np.array([230,40,230]),7,4); y=ss(.05,.55,l+.45*Nn[:,1]); c=mix(hx(0x1a130d),mix(hx(0x4a3a2a),hx(0x6a5844),ss(-.3,.6,d)),ss(-.45,.35,q)); return dict(mic=q*.0034+d*.0008+y*.0012,c=mix(c,mix(hx(0x2c3a14),hx(0x56642a),ss(-.4,.5,d)),y*.85),r=.95,m=0,cav=1.2)
    return fn
def i_druid():
    """ormanın üstünde büyüdüğü adam: omuzlarda ayı postu, posttan yana açılan yosunlu dal boynuzlar, dallardan sarkan yosun"""
    E,V,F,w,N,H,ko=kur('i_druid'); E.bakis=(.35,.25); ua,nk=H('upperarm_l'),H('neck_01'); r=np.random.default_rng(23)
    def post(P,Nn): q=fbm(P*np.array([210,60,210]),2,5); l=fbm(P*8,4,8); y=ss(.1,.6,l+.3*Nn[:,1]); c=mix(hx(0x120c08),mix(hx(0x3c2a1a),hx(0x6a4e32),ss(-.1,.6,l)),ss(-.6,.5,q)); return dict(mic=q*.0022,c=mix(c,hx(0x3c4a1c),y*.55),r=.98,m=0,cav=1.1)
    v,f,_=shell(V,F,w,lambda C:(C[:,1]>nk[1]-.150-np.where(C[:,2]<-.02,.12,0))&(np.hypot(C[:,0],C[:,2]-nk[2])>.060)&(C[:,1]<nk[1]+.05)&(np.abs(C[:,0])<ua[0]+.045+.012*np.sin(C[:,2]*90)),.026,.007); E.p('Post',v,f,post,lv=2,dec=.4,grp='spine_03')
    m=(V[:,1]>nk[1]-.185-np.where(V[:,2]<-.02,.13,0))&(V[:,1]<nk[1]+.045)&(np.hypot(V[:,0],V[:,2]-nk[2])>.062)&(np.abs(V[:,0])<ua[0]+.080)&(ko<.35); G={}
    for i in serp(V,N,m,.021,5):
        p=V[i]; n=N[i]; L=.060+.050*r.random()+(.05 if p[1]<nk[1]-.13 else 0); g='spine_03' if abs(p[0])<ua[0]-.055 else 'clavicle_l' if p[0]>0 else 'clavicle_r'; u=ss(ua[0]-.01,ua[0]+.05,abs(p[0])); L*=1+.75*u; t=nr(n*(.55+.25*u)+X*np.sign(p[0])*.9*u-Y*.95+r.normal(size=3)*.16)
        S=np.array([p+n*.010,p+n*.040+t*L*.30,p+n*.046+t*L*.72,p+n*.030+t*L*1.1-Y*.008]); G.setdefault(g,[]).append(tube(S,(.0125+.006*r.random())*np.array([1,1.05,.65,.08]),5,False,flat=.5))
    for g,L in G.items(): v,f=join(L); E.p('Tuy_'+g,v,f,post,lv=1,dec=1.,grp=g,uvk=.7)
    # dallar: her omuzdan bir ana dal yana ve yukarı, üç çatal; sol dal kırık
    yos=lambda P,Nn:dict(mic=fbm(P*260,3,3)*.0015,c=mix(hx(0x1c250c),hx(0x5a6a2c),ss(-.4,.5,fbm(P*60,4,4))),r=1.,m=0,cav=1.)
    for sx,g in((1,'clavicle_l'),(-1,'clavicle_r')):
        k0=np.array([sx*(ua[0]-.060),ua[1]+.030,ua[2]-.045]); D=[]; Q=[]
        ana=spline(np.array([k0-[sx*.05,.05,0],k0,k0+[sx*.10,.075,-.035],k0+[sx*.215,.115,-.030],k0+[sx*.300,.215,-.045],k0+[sx*.330,.345,-.020]]),20); n1=20 if sx<0 else 15
        rr=.040*(1-np.linspace(0,1,20)**1.4*.88)*(1+.10*np.sin(np.arange(20)*1.9)); ra=rr[:n1].copy();
        if n1<20: ra[-1]*=.35
        D.append(tube(ana[:n1],ra,9,True))
        for h,d,L,k in((.34,[.25,.95,-.12],.20,.024),(.52,[.55,.80,.20],.23,.022),(.62,[1.0,.10,-.10],.15,.018),(.80,[-.35,.90,.05],.13,.013)):
            j=int(h*19)
            if j>=n1-1: continue
            d=nr(np.array([sx*d[0],d[1],d[2]])+r.normal(size=3)*.06); y=nr(np.cross(d,[0,0,1.])); p=ana[j]; S=spline(np.array([p-d*.01,p+d*L*.35+y*.012,p+d*L*.68-y*.014,p+d*L+y*.022+Y*.02]),10); D.append(tube(S,k*(1-np.linspace(0,1,10)**1.3*.90),7,True))
            q=S[5]; e2=nr(d+y*sx*.9+r.normal(size=3)*.1); D.append(tube(np.array([q,q+e2*L*.22,q+e2*L*.42+Y*.01]),k*np.array([.55,.36,.06]),6,True)); Q+= [S[3],S[6]]
        v,f=join(D); E.p('Dal_'+g,v,f,kabukM(),lv=2,dec=1.,grp=g)
        Z_=[]
        for p in Q+[ana[7],ana[9],ana[11],ana[13]]:
            for _ in range(2): L=.07+.09*r.random(); o=r.normal(size=3)*.008; Z_.append(tube(np.array([p+o,p+o-Y*L*.35+r.normal(size=3)*.006,p+o-Y*L*.7+r.normal(size=3)*.008,p+o-Y*L]),(.010+.005*r.random())*np.array([1,1,.7,.1]),5,False,flat=.35))
        v,f=join(Z_); E.p('Yosun_'+g,v,f,yos,lv=1,dec=1.,grp=g,uvk=.7)
    return E
KUR={k:f for k,f in list(globals().items()) if k.startswith('i_')}
if __name__=='__main__':
    res=int(sys.argv[2]) if len(sys.argv)>2 else 1024
    for ad in sys.argv[1].split(','):
        e.G_.clear(); o=f'/tmp/claude-0/x/b30/{ad}'; os.makedirs(o,exist_ok=True); E=KUR[ad](); E.build(); E.unwrap(); E.bake(o,res,.008)
        yaz(E,o+'/ham.glb'); bak(E,o+'/g.png',*E.bakis); say('BITTI',ad)
