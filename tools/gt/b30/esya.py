# V30 eşya modelleri (kendi üretimimiz; beden kalıbı MakeHuman CC0): çok ayrıntılı biçim → normal/renk/pürüz/kor dokusuna pişer.
# python esya.py <ad>[,ad…] [res]  → /tmp/claude-0/x/b30/<ad>/{ham.glb,c,n,o,e.png,g.png}; sonra node tools/gt/b30/paket.mjs <ad>. "+u" = usta (efsanevi ve üstü).
import sys,os; sys.path.insert(0,os.path.join(os.path.dirname(os.path.abspath(__file__)),'../b29'))
from malz import *
import lib, anim
_tb=lib.tube; tube=lambda p,r,n=12,cap=True,**k:_tb(np.asarray(p,float),np.broadcast_to(np.asarray(r,float),(len(p),)),n,cap,**k)
R=np.random.default_rng(30); I4=np.eye(4)
class Esya(Boss):
    def __init__(s,key): super().__init__(key,['r'],{'r':I4},None); s.gain=1.25; s.taban=0; s.ext=.006; s.mar=2; s.pm=.006; s.don=np.eye(3); s.mer=np.zeros(3)
    def apose(s):
        for p in s.P: p['V0']=p['V']
    def p(s,name,v,f,g,lv=2,dec=1.,k=1.,simple=False,uvk=1.,grp=None,flat=False):
        """k: desen ölçeği (küçük parçada desen de küçülür)"""
        def sc(P,N):
            o=dict(g(P*k,N)); 
            for q in('mic','mac'):
                if q in o: o[q]=np.asarray(o[q])/k
            return o
        ek=1 if s.taban else 0; lv=lv+(2 if len(f)<900 and ek and lv<4 else ek if lv<4 else 0)
        s.add(name,v,f,'r',sc,lv=4 if flat and len(f)<90 else 3 if flat else lv,dec=dec,simple=simple or flat,base=s.taban if lv>1 and not flat else 0,uvk=uvk,grp=grp)
G_={}
def beden(kadin=0):
    """(V,F,ağırlık,adlar,W,parmak kıvrımlı V, kıvrımlı W)"""
    if 'b' in G_: return G_['b']
    V,F,ws,names,W,rig=body([('macrodetails/caucasian-male-young',.7),('macrodetails/universal-male-young-maxmuscle-averageweight',.5)],{'hand':(1.05,1.12),'finger':(1.02,1.22)})
    r=anim.Rig(names,W,rig); L={n:r.Q[n].copy() for n in names}; pp=r.L['pelvis'].copy(); sg=np.sign(W['hand_l'][0,3])
    for a,d in(('index',.30),('middle',.38),('ring',.46),('pinky',.55)):
        for j,m in((1,1.),(2,1.35),(3,1.)):
            n=f'{a}_0{j}_l'
            if n in L: r.rot(L,pp,n,anim.rv([0,0,1],-sg*d*m))
    if 'thumb_02_l' in L: r.rot(L,pp,'thumb_02_l',anim.rv([0,0,1],-sg*.25))
    w=ws/np.maximum(ws.sum(1,keepdims=True),1e-9); V2=anim.skin(r,V,w,L,pp); Rr,T=r.fk(L,pp); G_['b']=(np.asarray(V,float),F,w,names,W,np.asarray(V2,float),{n:np.asarray(T[n],float) for n in names},sg); return G_['b']
def duz(col,r=.6,m=0.,e=None,n=.002,f=30,var=.35): # düz malzeme: hafif lekeli
    def g(P,N): q=fbm(P*f,4,91); o=dict(mic=q*n,c=mix(hx(col),hx(col)*(1-var),ss(-.3,.4,q)),r=np.clip(r+q*.15,.04,1),m=m,cav=.8+.2*ss(-.4,.2,q)); return o if e is None else {**o,'e':e(P,N,q)}
    return g
def tas(col=0xd8d8d8,rough=.12,glow=.35):
    """kesme taş: içeride damar ve buğu; rengi oyunda verilir (açık gri pişer)"""
    def g(P,N): n=fbm(P*22,4,81); d,_,_=cells(P,.05,82,.7); v=ss(.0035,0,d); c=mix(hx(col),hx(0x4a4a4a),ss(-.1,.5,n)*.8); h=(.12+.88*ss(.0,-.45,n)+v*.6)*glow; return dict(mic=-v*.0006,c=c,r=rough+.25*ss(.1,.5,n),m=0,cav=1,e=h[:,None]*np.ones(3))
    return g
def kristal(c,s,n=16,seed=1,kes=.0):
    """dışbükey kesme taş, her yüz ayrı"""
    from scipy.spatial import ConvexHull
    r=np.random.default_rng(seed); p=r.normal(size=(n,3)); p/=np.linalg.norm(p,axis=1)[:,None]; p*=1-kes*r.random((n,1)); return yuzle(p*np.asarray(s),c)
def yuzle(p,c=(0,0,0)):
    from scipy.spatial import ConvexHull
    p=np.asarray(p,float); h=ConvexHull(p); V=[];F=[]
    for t,eq in zip(h.simplices,h.equations):
        a=p[t]; a=a if np.dot(np.cross(a[1]-a[0],a[2]-a[0]),eq[:3])>0 else a[::-1]; F.append((len(V),len(V)+1,len(V)+2)); V+=list(a+np.asarray(c))
    return np.array(V),F
def bant(c,ux,uy,rx,ry,h,th,n=28,prof=(.0,1.,1.,.0),tilt=None):
    """elips kemer/kayış: eksen ux×uy"""
    ux,uy=np.asarray(ux,float),np.asarray(uy,float); z=np.cross(ux,uy); m=len(prof); V=[];F=[]
    for i in range(n):
        a=i/n*2*np.pi; d=ux*np.cos(a)*rx+uy*np.sin(a)*ry; e=d/np.linalg.norm(d); 
        for j in range(m): V.append(np.asarray(c)+d+z*(j/(m-1)-.5)*h+e*th*prof[j]+(tilt(a)*z if tilt else 0))
        for j in range(m): V.append(np.asarray(c)+d-e*th*.4+z*(.5-j/(m-1))*h*.96+(tilt(a)*z if tilt else 0))
    k=2*m
    for i in range(n):
        for j in range(k): a,b=i*k+j,i*k+(j+1)%k; c2,d2=((i+1)%n)*k+j,((i+1)%n)*k+(j+1)%k; F.append((a,b,d2,c2))
    V=np.array(V); 
    f=F[0]; nn=np.cross(V[f[1]]-V[f[0]],V[f[3]]-V[f[0]]); 
    if np.dot(nn,V[f[0]]-np.asarray(c))<0 and prof[0]<prof[1]: F=[q[::-1] for q in F]
    return V,F
def toka(c,n,up,w,h,t=.0035):
    """çerçeveli kayış tokası (n: dışa bakan yön)"""
    n=np.asarray(n,float);n/=np.linalg.norm(n);up=np.asarray(up,float);up-=n*np.dot(up,n);up/=np.linalg.norm(up);x=np.cross(up,n); c=np.asarray(c,float)+n*t; q=[c+x*w*a+up*h*b for a,b in((-1,-1),(1,-1),(1,1),(-1,1))]; P=[]
    for i in range(4):
        a,b=q[i],q[(i+1)%4]; P+=[a+(b-a)*u for u in(.08,.36,.64,.92)]
    P.append(P[0]); L=[tube(np.array(P),np.full(len(P),t),8),tube(np.array([c-x*w*.1-up*0,c+x*w*.5+n*t*.6,c+x*w*1.12]),np.array([t*.7,t*.7,t*.45]),6)]; return join(L)
def percin(ps,ns,r): return join([sphere(tuple(np.asarray(p)+np.asarray(n)*r*.2),r,8,5) for p,n in zip(ps,ns)])
def diken(p,d,L,r,egri=(0,0,0),n=9): d=np.asarray(d,float);d/=np.linalg.norm(d);p=np.asarray(p,float); return horn(np.array([p-d*L*.12,p+d*L*.45+np.asarray(egri)*L*.35,p+d*L+np.asarray(egri)*L]),r,n,8,.03,.85)
DEMIR=dict(col=0x5c5650,rust=0x5a2c14,bright=0xc4bcb0); USTA=dict(col=0x3a3636,rust=0x2a1610,bright=0xd6cec2,trim=0x9c7434)
def ir(u,k,rim=None,**q): b=dict(USTA if u else DEMIR); b.update(q); b.setdefault('eng',.9 if u else 0); b.setdefault('dent',.45 if u else 1.); b.setdefault('ru',.3 if u else .6); b['bw']=b.get('bw',.016)*1.7; g=metal(rim=None if rim is None else rim*1.7,k=k,**b); return lambda P,N:(lambda o:{**o,'mic':np.asarray(o['mic'])/1.7})(dict(g(P*1.7,N))) # lekeler küçük parçada ufalsın
def yarim(a,b,pr,yon,ac,n=9,kal=.0025,ex=(1,1),ham=False):
    """a→b ekseni boyunca yalnız 'yon' tarafını örten kavisli levha → (V,F,kenar)"""
    a,b=np.asarray(a,float),np.asarray(b,float); u=b-a; T=u/np.linalg.norm(u); y=np.asarray(yon,float); y-=T*np.dot(y,T); y/=np.linalg.norm(y); x=np.cross(T,y); V=[];F=[]
    for t,r in pr:
        for k in range(n): q=(k/(n-1)-.5)*ac; V.append(a+u*t+(y*np.cos(q)*ex[1]+x*np.sin(q)*ex[0])*r)
    for i in range(len(pr)-1):
        for k in range(n-1): F.append((i*n+k,i*n+k+1,(i+1)*n+k+1,(i+1)*n+k))
    V=np.array(V); f=F[len(F)//2]; nn=np.cross(V[f[1]]-V[f[0]],V[f[2]]-V[f[0]])
    if np.dot(nn,y)<0: F=[q[::-1] for q in F]
    if ham: return V,F
    r=rimpts(V,F); v,f=solid(V,F,kal,1); return v,f,r
# ---------------------------------------------------------------- eldivenler
def eldiven(tur,u):
    V0,F,w,names,W,V,T,sg=beden(); E=Esya(f'g_{tur}'+('_u' if u else '')); H,K=T['hand_l'],T['middle_01_l']; el=T['lowerarm_l']; ek=(H-el)/np.linalg.norm(H-el); up=np.array([0,1.,0])
    bas=H-ek*(.105 if tur!='deri' else .075); ix=[i for i,n in enumerate(names) if n.endswith('_l') and any(q in n for q in('hand','lowerarm','index','middle','ring','pinky','thumb'))]; hw=w[:,ix].sum(1)
    al=lambda C:(np.dot(C-bas,ek)>0)
    S=smooth(V,F,3,.4); v,f,_=shell(S,F,w,al,.0032,0); rk=rimpts(v,f)
    E.don=np.stack([np.cross(-ek,up),-ek,up]); E.bakis=(.35,.18)
    # parmak iskeleti
    PR=[]
    for a in('thumb','index','middle','ring','pinky'):
        q=[T[f'{a}_0{j}_l'] for j in(1,2,3)]; q.append(q[2]+(q[2]-q[1])*.82); PR.append((a,q))
    lg=0x2c1c14 if tur!='pence' else 0x2a211b
    if u: lg=0x1c1412
    ld=leather(lg,31); dk=KD(np.concatenate([np.linspace(q[i],q[i+1],24) for a,q in PR for i in range(3)]))
    def deri(P,N): # parmak yanında dikiş, eklemde kırışık
        o=ld(P*2.,N); o['mic']=o['mic']/2; d,i=dk.query(P); e=np.abs(N[:,1]); s=ss(.10,.03,np.abs(N[:,1]-.05))*(np.sin(P@ek*1500)>-.2)*ss(.02,.012,d); o['mic']=o['mic']+s*.0009; o['c']=mix(o['c'],hx(0x7a6242),s*.75); kr=ridge(P*np.array([160,40,60]),2,93)*ss(.0,.5,-N[:,1]+.4); o['mic']=o['mic']+kr*.0006; o['r']=.62-.12*ss(.1,.6,fbm(P*60,3,94)); return o
    E.p('Deri',v,f,deri,lv=2,dec=.55,uvk=1.2)
    cz=lambda t:H-ek*t # kol ekseni
    yan=np.cross(ek,up); yan/=np.linalg.norm(yan)
    if tur=='plaka':
        # kolluk: dışa açılan üç binişik levha + bordür
        for i,(a,b,r0,r1) in enumerate(((.012,.050,.040,.047),(.042,.084,.046,.055),(.076,.128,.053,.070))):
            v,f,r=yarim(cz(a),cz(b),[(0,r0),(.25,r0*1.03),(.7,r1*.97),(1,r1)],up,5.4 if i<2 else 5.0,17,.0028,(1,.86)); E.p(f'Kol{i}',v,f,ir(u,40+i,r*2.2,bw=.012,dent=.8),lv=2,k=2.2,dec=.8)
        # el üstü: bilekten boğuma üç levha
        kn=[T[f'{a}_01_l'] for a in('index','middle','ring','pinky')]; m0=np.mean(kn,0); wd=np.linalg.norm(kn[0]-kn[3])
        for i,(a,b) in enumerate(((-.02,.36),(.28,.68),(.60,1.04))):
            A=H+(m0-H)*a+up*-.006;B_=H+(m0-H)*b+up*-.006; v,f,r=yarim(A,B_,[(0,.0385+.002*i),(.5,.041+.002*i),(1,.0425+.002*i)],up,2.5,13,.0024,(1.12,.60)); E.p(f'Ust{i}',v,f,ir(u,50+i,r*2.6,bw=.010,dent=.7),lv=2,k=2.6,dec=.8)
        for q in range(4): # boğum kabaraları / dikenleri
            d=up*.9+ek*.35; c=kn[q]+up*.0165
            v,f=sphere(tuple(c),.0098,12,8); E.p(f'Bogum{q}',v,f,ir(u,60+q,eng=0),lv=1,k=3)
            if u: v,f=diken(c+up*.004,d,.030 if q in(1,2) else .024,.0068,ek*.25); E.p(f'Diken{q}',v,f,ir(0,64+q,col=0x8a8278),lv=1,k=3)
        for a,q in PR:
            for i in range(3):
                L=np.linalg.norm(q[i+1]-q[i]); r=(.0122,.0112,.0103)[i]*(1.12 if a=='thumb' else .95 if a=='pinky' else 1.02); y=up if a!='thumb' else up*.5+np.array([0,0,.7]); d=(q[i+1]-q[i])/L
                v,f,rr=yarim(q[i]-d*.003,q[i+1]+d*(.006 if i<2 else .001),[(0,r*1.02),(.45,r*.98),(.86,r*1.08),(1,r*(1.13 if i<2 else .55))],y,3.7,9,.0016); E.p(f'P{a}{i}',v,f,ir(u,70+i,rr*5,bw=.010,eng=0,dent=.6),lv=2,k=5,dec=.7)
    elif tur=='pence':
        # deri sargılar + demir parmaklık + kanca pençeler
        for i in range(5): t=.004+i*.021; v,f=bant(cz(t),up,yan,.036+.0022*i,.040+.0024*i,.019,.0034,26,tilt=lambda a,i=i:.005*np.sin(a+i*1.7)); E.p(f'Sargi{i}',v,f,cloth(0x5a4a38 if not u else 0x3a1c18,0x1c1410,9,-9,k=i),lv=2,k=1.6,dec=.6)
        kn=[T[f'{a}_01_l'] for a in('index','middle','ring','pinky')]; m0=np.mean(kn,0); v,f,r=yarim(H+(m0-H)*.35-up*.006,H+(m0-H)*1.08-up*.006,[(0,.036),(.5,.043),(1,.045)],up,2.5,13,.003,(1.12,.60)); E.p('Plaka',v,f,ir(u,44,r*2.6,bw=.010),lv=2,k=2.6)
        for a,q in PR:
            d=(q[3]-q[2])/np.linalg.norm(q[3]-q[2]); y=up if a!='thumb' else up*.5+np.array([0,0,.7]); v,f,rr=yarim(q[2]-d*.004,q[3]+d*.002,[(0,.0118),(.5,.0112),(1,.0098)],y,4.6,11,.0018); E.p(f'Yuk{a}',v,f,ir(u,80,rr*5,bw=.012,eng=0),lv=2,k=5); s=(.052 if a!='thumb' else .040)*(1.25 if u else 1)
            v,f=horn(np.array([q[2]+y*.009,q[3]+y*.010+d*.002,q[3]+d*s*.55+y*.002,q[3]+d*s*.9-up*s*.55]),.0068,20,10,.03,.75); E.p(f'Penc{a}',v,f,steel(None,None,0x6e6860,82,ru=.4,blood=.55 if not u else .2) if not u else bone(0x8e7c5c,0x1a100a,7),lv=1,k=4)
            if a!='thumb' and u: v,f=diken(T[f'{a}_01_l']+up*.012,up+ek*.3,.02,.005); E.p(f'Dk{a}',v,f,bone(0x8e7c5c,0x1a100a,8),lv=1,k=4)
    else:
        # deri: kıvrık bilek, iki kayış, boğumda dikili ped, sırtta örgü
        v,f=bant(cz(.070),up,yan,.041,.046,.040,.0055,30,(.1,.8,1.,.8,.1)); E.p('Kivrik',v,f,leather(0x3c281a if not u else 0x2a1a14,33,rimpts(v,f)),lv=2,k=2,dec=.7)
        for t,wv in((.006,.0),(.034,.4)):
            v,f=bant(cz(t),up,yan,.0345+t*.06,.0385+t*.07,.013,.0040,26); E.p(f'Kay{t}',v,f,leather(0x1c120c,35),lv=2,k=2.4,dec=.6); v,f=toka(cz(t)+up*(.0385+t*.06),up,ek,.0085,.0095,.0017); E.p(f'Toka{t}',v,f,ir(u,45,col=0x8a7040 if u else 0x6a645c),lv=1,k=4,dec=.6)
        kn=[T[f'{a}_01_l'] for a in('index','middle','ring','pinky')]; m0=np.mean(kn,0)
        v,f,r=yarim(H+(m0-H)*.18-up*.006,H+(m0-H)*.96-up*.006,[(0,.033),(.4,.039),(1,.0425)],up,2.2,13,.0035,(1.12,.60)); E.p('Ped',v,f,leather(0x4a3222 if not u else 0x331a16,36,r*2.4),lv=2,k=2.4)
        ps=[H+(m0-H)*t+yan*s*.017+up*(.0205) for t in(.35,.6,.85) for s in(-1,0,1)]; v,f=percin(ps,[up]*9,.0032); E.p('Percin',v,f,ir(u,46,col=0xa07a3c if u else 0x7c766c),lv=1,k=4)
        for q in range(4): v,f=sphere(tuple(kn[q]+up*.0135),.0088,10,7); E.p(f'Bg{q}',v,f,leather(0x4a3222 if not u else 0x331a16,37) if not u else ir(1,47,eng=0),lv=2,k=3)
    return E
# ---------------------------------------------------------------- çizmeler
def cizme(tur,u):
    V0,F,w,names,W,V,T,sg=beden(); E=Esya(f'b_{tur}'+('_u' if u else '')); f0,cf,top=T['foot_l'],T['calf_l'],T['ball_l']; ix=[i for i,n in enumerate(names) if n.endswith('_l') and any(q in n for q in('foot','calf','ball'))]; hw=w[:,ix].sum(1); yl=f0[1]+(cf[1]-f0[1])*(.80 if tur!='sargi' else .62)
    al=lambda C:(C[:,1]<yl)&(C[:,0]*sg>0); S=smooth(V,F,20,.5).copy(); bl=np.nonzero((V[:,0]*sg>0)&(V[:,1]<f0[1]+.03)&(V[:,2]>top[2]-.06))[0]; from scipy.spatial import ConvexHull as CH; hu=CH(S[bl]).equations; om=S[bl].mean(0) # parmaklar tek bir ayakkabı burnunda toplanır: noktalar dışbükey kabuğa itilir
    for i in bl:
        C=np.array([om[0]+(S[i,0]-om[0])*.25,n0_+.022 if (n0_:=V[:,1].min()) or 1 else 0,min(S[i,2],top[2]+.02)]); d=S[i]-C; q=hu[:,:3]@d; t=np.min(np.where(q>1e-6,-(hu[:,:3]@C+hu[:,3])/np.maximum(q,1e-6),9)); S[i]=S[i]+(C+d*np.clip(t,.6,4)*.99-S[i])*ss(top[2]-.06,top[2]-.015,V[i,2])
    S=smooth(S,F,14,.5)
    n0=S[:,1].min(); off=lambda P:.008+.007*ss(f0[1]+.01,f0[1]-.05,P[:,1])
    v,f,_=shell(S,F,w,al,off,0); v[:,1]=np.maximum(v[:,1],n0+.001); A=v; zc=lambda y:(lambda q:((q[:,0].max()+q[:,0].min())/2,(q[:,2].max()+q[:,2].min())/2,np.ptp(q[:,0])/2,np.ptp(q[:,2])/2))(A[np.argsort(np.abs(A[:,1]-y))[:26]])
    lk=0x2e1d14 if not u else 0x1c1312; ld=leather(lk,51)
    def deri(P,N):
        o=ld(P*1.4,N); o['mic']=o['mic']/1.4; kr=ridge(P*np.array([14,75,14]),3,95)*ss(f0[1]+.13,f0[1]+.02,P[:,1])*ss(f0[1]-.05,f0[1]+.0,P[:,1]); o['mic']=o['mic']+kr*.0028; s=ss(.0018,.0006,np.abs(P[:,0]-f0[0]-.0))*(np.sin(P[:,1]*900)>-.3)*(P[:,2]<f0[2]); o['c']=mix(o['c'],hx(0x7a6242),s*.7); cam=ss(f0[1]+.02,n0,P[:,1]+.03*fbm(P*18,3,96)); o['c']=mix(o['c'],hx(0x2c241b),cam*.7); o['r']=.6+.3*cam; return o
    if tur!='sargi': E.p('Deri',v,f,deri,lv=2,dec=.45,uvk=1.2)
    # taban: ayak izinin dış çizgisi
    from scipy.spatial import ConvexHull
    q=A[A[:,1]<n0+.05][:,[0,2]]; h=q[ConvexHull(q).vertices]; c=h.mean(0); h=c+(h-c)*1.03; ar=h[(np.arange(0,len(h),max(1,len(h)//26)))]; m=len(ar); TV=[];TF=[]
    for y,s in((n0-.018,.97),(n0-.012,1.),(n0+.002,1.),(n0+.006,.98)): TV+=[(c[0]+(x-c[0])*s,y,c[1]+(z-c[1])*s) for x,z in ar]
    for i in range(3):
        for k in range(m): TF.append((i*m+k,i*m+(k+1)%m,(i+1)*m+(k+1)%m,(i+1)*m+k))
    TF+=[tuple(range(m))[::-1],tuple(range(3*m,4*m))]; TV=np.array(TV); fq=TF[0]; nn=np.cross(TV[fq[1]]-TV[fq[0]],TV[fq[3]]-TV[fq[0]])
    if np.dot(nn,TV[fq[0]]-[c[0],0,c[1]])<0: TF=[x[::-1] for x in TF]
    E.p('Taban',TV,TF,leather(0x1a110b,52),lv=2,simple=True,k=1.5)
    X=np.array([1.,0,0]);Z=np.array([0,0,1.]);Y=np.array([0,1.,0])
    def kus(y,h,th,g,ad,ek=1.03,**k): x,z,rx,rz=zc(y); v,f=bant((x,y,z),Z,X,rz*ek,rx*ek,h,th,32,**k); E.p(ad,v,f,g,lv=2,k=1.6,dec=.6); return x,z,rx*ek,rz*ek
    if tur=='deri':
        kus(yl-.022,.058,.007,leather(0x4a3020 if not u else 0x3a1f1a,53),'Kivrik',1.02,prof=(.0,.8,1.,1.1,.9,.1))
        for i,y in enumerate((f0[1]+.045,f0[1]+.12,f0[1]+.195)):
            x,z,rx,rz=kus(y,.021,.0048,leather(0x18100b,54+i),f'Kay{i}'); v,f=toka((x+rx*.52*sg,y,z+rz*.86),(.5*sg,0,.86),Y,.013,.013,.0024); E.p(f'Toka{i}',v,f,ir(u,55,col=0x9a7638 if u else 0x6a645c),lv=1,k=3,dec=.6)
        if u:
            x,z,rx,rz=zc(f0[1]+.16); v,f,r=yarim((x,f0[1]+.02,z),(x,yl-.04,z),[(0,rz*1.1),(.3,rz*1.16),(.8,rz*1.2),(1,rz*1.1)],Z,1.9,11,.004,(.95,1)); E.p('Kaval',v,f,ir(1,56,r*1.8,bw=.012),lv=2,k=1.8)
        v,f=(lambda zz,sl:bant(((sl[:,0].max()+sl[:,0].min())/2,n0+np.ptp(sl[:,1])*.5,zz),X,Y,np.ptp(sl[:,0])/2*1.12,np.ptp(sl[:,1])*.56,.024,.004,26))(f0[2]+.075,A[(np.abs(A[:,2]-f0[2]-.075)<.016)&(A[:,1]<f0[1]+.05)]); E.p('Ayakkay',v,f,leather(0x18100b,58),lv=2,k=1.6,dec=.6)
    elif tur=='plaka':
        x,z,rx,rz=zc(f0[1]+.17); 
        for i,(a,b,s0,s1) in enumerate(((.015,.115,1.14,1.18),(.10,.20,1.2,1.26))): v,f,r=yarim((x,f0[1]+a,z),(x,f0[1]+b,z),[(0,rz*s0*1.03),(.15,rz*s0),(.8,rz*s1),(1,rz*s1*1.04)],Z,4.6,19,.004,(.92,1)); E.p(f'Kaval{i}',v,f,ir(u,60+i,r*1.6,bw=.013),lv=2,k=1.6,dec=.8)
        v,f,r=yarim((x,f0[1]+.185,z),(x,yl+.045,z),[(0,rz*1.27),(.4,rz*1.36),(.8,rz*1.36),(1,rz*1.2)],Z,2.6,15,.005,(.98,1.08)); E.p('Diz',v,f,ir(u,63,r*1.6,bw=.014),lv=2,k=1.6)
        zt=A[A[:,1]<n0+.05][:,2].max(); zb=f0[2]+.012; N_=6
        for i in range(N_): # ayak üstü binişik levhalar, burun sivri
            t0,t1=i/N_,(i+1.35)/N_; za,zb_=zb+(zt+.012-zb)*t0,zb+(zt+.012-zb)*min(1.06,t1); sl=A[(np.abs(A[:,2]-(za+zb_)/2)<.014)&(A[:,1]<f0[1]+.03)]; w_=np.ptp(sl[:,0])/2 if len(sl)>3 else .03; hh=max(.03,(sl[:,1].max()-n0) if len(sl)>3 else .03); cx=sl[:,0].mean() if len(sl)>3 else f0[0]
            V1,Fh=yarim((cx,n0+.004,za),(cx,n0+.004,zb_),[(0,1.10),(.6,1.12),(1,1.16 if i<N_-1 else .45)],Y,3.3,17,0,(w_*1.0,hh*1.0),True)
            v,f=solid(V1,Fh,.0032,1); E.p(f'Ayak{i}',v,f,ir(u,64+i,rimpts(V1,Fh)*2,bw=.010,eng=0),lv=2,k=2,dec=.8)
        if u:
            for i,(yy,l) in enumerate(((yl+.005,.05),(f0[1]+.13,.036))): v,f=diken((x,yy,z+rz*1.3),(0,.35,1),l,.011,(0,.25,0)); E.p(f'Dk{i}',v,f,ir(0,69,col=0x8a8278),lv=1,k=2)
        x,z,rx,rz=zc(f0[1]+.06); v,f=bant((x,f0[1]+.055,z),Z,X,rz*1.02,rx*1.04,.018,.004,28); E.p('Kay',v,f,leather(0x18100b,57),lv=2,k=1.6)
    else:
        # sargı: iç ayak + bacağı saran yırtık bez şeritleri, deri kayış
        cl=cloth(0x5c5040 if not u else 0x3a2a40,0x1e1712,yl,n0,k=5); E.p('Ic',v,f,cloth(0x3a3026,0x16100c,yl,n0,k=6),lv=2,dec=.45)
        for i in range(9): y=n0+.075+i*(yl-n0-.09)/8; x,z,rx,rz=zc(y); v,f=bant((x,y,z),Z,X,rz*1.04,rx*1.04,.040,.0035,30,(.1,1.,.9,1.05,.2),tilt=lambda a,i=i:.013*np.sin(a+i*.9)*(1 if i%2 else -1)); E.p(f'Sr{i}',v,f,cloth((0x5c5040,0x66563f,0x4c4236)[i%3] if not u else (0x3a2a40,0x46304a,0x2c2234)[i%3],0x1e1712,yl,n0,k=i),lv=2,dec=.5,k=1.3)
        zt=A[A[:,1]<n0+.05][:,2].max()
        for i,zz in enumerate((f0[2]+.055,f0[2]+.095,zt-.045)): sl=A[(np.abs(A[:,2]-zz)<.014)&(A[:,1]<f0[1]+.03)]; w_,hh,cx=np.ptp(sl[:,0])/2,np.ptp(sl[:,1])/2,sl[:,0].mean(); v,f=bant((cx,n0+hh*.98,zz),X,Y,w_*1.05,hh*1.12,.022,.004,26,tilt=lambda a,i=i:.010*np.sin(a)*(1 if i%2 else -1)); E.p(f'As{i}',v,f,leather(0x24170f if not u else 0x1a1014,59),lv=2,k=1.6,dec=.6)
        for i,y in enumerate((f0[1]+.07,yl-.02)): x,z,rx,rz=kus(y,.015,.0048,leather(0x24170f,58),f'Kb{i}',1.08); v,f=toka((x,y,z+rz*1.0),Z,Y,.010,.010,.0021); E.p(f'Tk{i}',v,f,ir(u,55,col=0x9a7638 if u else 0x6a645c),lv=1,k=3,dec=.6)
        if u: v,f=kafatasi((x,yl-.02,z+rz*1.12),.026)[:2]; E.p('Kafa',v,f,kafam([(x,yl-.02,z+rz*1.12)]) if 0 else bone(0x8d7f63,0x1a100a,9),lv=1,k=2)
    return E
exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'esya2.py')).read())
def yaz(E,out):
    A=np.concatenate([arr(o) for o in E.L]); E.mer=(A.min(0)+A.max(0))/2*(not getattr(E,'yaz0',0)) # yaz0: bağlama duruşunda kalır (V31 imza)
    P,N_,U,WW,I=[],[],[],[],[]; import struct
    buf=bytearray();BV=[];AC=[]
    def add(a,ct,ty,tgt,mm=False):
        while len(buf)%4: buf.extend(b'\0')
        BV.append({'buffer':0,'byteOffset':len(buf),'byteLength':a.nbytes,'target':tgt}); buf.extend(a.tobytes()); x={'bufferView':len(BV)-1,'componentType':ct,'count':len(a),'type':ty}
        if mm: x['min']=a.min(0).tolist();x['max']=a.max(0).tolist()
        AC.append(x); return len(AC)-1
    MS=[];nt=0
    for g in dict.fromkeys(p['grp'] for p in E.P):
        P,N_,U,I,tp,w4=geo(E,[o for o,p in zip(E.L,E.P) if p['grp']==g]); P=(P-E.mer)@E.don.T; N_=N_@E.don.T; nt+=len(I)//3
        MS.append({'name':g or 'govde','primitives':[{'attributes':{'POSITION':add(P.astype('<f4'),5126,'VEC3',34962,True),'NORMAL':add(N_.astype('<f4'),5126,'VEC3',34962),'TEXCOORD_0':add(U.astype('<f4'),5126,'VEC2',34962)},'indices':add(I.astype('<u4'),5125,'SCALAR',34963),'material':0}]})
    J={'asset':{'version':'2.0','copyright':'Baba Masalları (beden kalıbı MakeHuman CC0)'},'scene':0,'scenes':[{'nodes':list(range(len(MS)))}],'nodes':[{'name':m['name'],'mesh':i} for i,m in enumerate(MS)],'meshes':MS,'materials':[{'name':E.key,'doubleSided':True,'pbrMetallicRoughness':{}}],'accessors':AC,'bufferViews':BV,'buffers':[{'byteLength':0}]}
    buf.extend(b'\0'*(-len(buf)%4)); J['buffers'][0]['byteLength']=len(buf); js=json.dumps(J).encode(); js+=b' '*(-len(js)%4); open(out,'wb').write(struct.pack('<4sII',b'glTF',2,28+len(js)+len(buf))+struct.pack('<I4s',len(js),b'JSON')+js+struct.pack('<I4s',len(buf),b'BIN\0')+bytes(buf)); say(E.key,nt,'üçgen')
def bak(E,out,yaw=.7,pitch=.3): # önizleme
    sc=bpy.context.scene; [setv(o,(arr(o)-E.mer)@E.don.T) for o in E.L]; P=np.concatenate([arr(o) for o in E.L]); c=(P.min(0)+P.max(0))/2; d=np.linalg.norm(np.ptp(P,axis=0)); cd=bpy.data.cameras.new('k'); co=bpy.data.objects.new('k',cd); sc.collection.objects.link(co); sc.camera=co; cd.lens=85; di=d*2.25; q=np.array([np.sin(yaw)*np.cos(pitch),np.sin(pitch),np.cos(yaw)*np.cos(pitch)]); co.location=Vector(c+q*di); z=Vector(q); x=Vector((0,1,0)).cross(z).normalized(); y=z.cross(x); from mathutils import Matrix; co.rotation_mode='QUATERNION'; co.rotation_quaternion=Matrix((x,y,z)).transposed().to_quaternion()
    for dr,pw,cl in(((.8,1.2,.7),5.,(1,.86,.7)),((-1.2,.5,-.6),7.,(.55,.7,1)),((-.8,.1,1.),1.2,(1,.7,.5))): l=bpy.data.lights.new('l','SUN'); l.energy=pw; l.color=cl; l.angle=.25; lo=bpy.data.objects.new('l',l); lo.rotation_mode='QUATERNION'; lo.rotation_quaternion=Vector(dr).to_track_quat('Z','Y'); sc.collection.objects.link(lo)
    sc.world.use_nodes=True; sc.world.node_tree.nodes['Background'].inputs[0].default_value=(.045,.045,.055,1); sc.render.resolution_x=sc.render.resolution_y=360; sc.cycles.samples=48; sc.cycles.use_denoising=False; sc.cycles.sample_clamp_direct=3; sc.view_settings.view_transform='AgX'; sc.render.filepath=out; sc.render.image_settings.file_format='PNG'; bpy.ops.render.render(write_still=True)
if __name__=='__main__':
    res=int(sys.argv[2]) if len(sys.argv)>2 else 1024
    for ad in sys.argv[1].split(','):
        G_.clear(); f,_,u=ad.partition('+'); o=f'/tmp/claude-0/x/b30/{ad.replace("+","_")}'; os.makedirs(o,exist_ok=True)
        try: E=KUR[f](1 if u else 0); E.build(); E.unwrap(); E.bake(o,res,E.__dict__.get('ext',.006)); yaz(E,o+'/ham.glb'); bak(E,o+'/g.png',*getattr(E,'bakis',(.7,.3))); say('BITTI',ad)
        except Exception as x: import traceback; traceback.print_exc(); say('HATA',ad)
