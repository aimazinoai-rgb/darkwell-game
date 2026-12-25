# sınıfın saçı ve sakalı: kafanın üstünden büyüyen tutam şeritleri (kendi kafasına tam oturur). Döner köşe, normal, uv, renk, üçgen
from kafa import *
import bpy; from mathutils import Vector; from mathutils.bvhtree import BVHTree
def tutamdoku(ad,W=1024,H=1024,S=8):
    """8 tutam; üst = kök (sık), alt = uç (seyrelir)"""
    from PIL import Image,ImageDraw,ImageFilter
    r=np.random.default_rng(3); a=Image.new('L',(W*2,H*2)); c=Image.new('L',(W*2,H*2),120); da=ImageDraw.Draw(a); dc=ImageDraw.Draw(c); w=W*2//S
    for s in range(S):
        n=int(74-5*s)
        for i in range(n):
            u=r.random(); x0=(.05+.90*u)*w; top=H*2*r.random()**2*.10; L=H*2*(.99-.42*r.random()**1.6*(1 if s<5 else 1.5)); bir=.5+(u-.5)*(.62 if s%2 else .82); f=r.uniform(.4,1.6); fz=r.random()*6; am=w*.018*r.random(); g=int(70+150*r.random()); P=[]
            for t in np.linspace(0,1,26): x=x0*(1-t**1.5)+bir*w*t**1.5+am*np.sin(fz+f*6*t); P.append((s*w+np.clip(x,3,w-4),top+(L-top)*t))
            for j in range(25): k=max(1,int(round(4.2*(1-(j/25)**2.4)))); da.line([P[j],P[j+1]],fill=255,width=k); dc.line([P[j],P[j+1]],fill=g,width=k)
    a=a.resize((W,H),Image.LANCZOS); c=c.resize((W,H),Image.LANCZOS); C=np.asarray(c); Image.fromarray(np.dstack([C,C,C,np.asarray(a)])).save(ad)
class Sac:
    def __init__(s,K,d,seed=1):
        F=[K.F[k] for k in K.yuz]; V=K.V[:NV]+d; s.V=V; s.bv=BVHTree.FromPolygons([tuple(p) for p in V],F); s.r=np.random.default_rng(seed); s.C0=pickle.load(open('/tmp/claude-0/x/hero/fit_m.pkl','rb'))[0][:NV]; T=[]
        for f in F:
            for j in range(1,len(f)-1): T.append((f[0],f[j],f[j+1]))
        T=np.array(T); s.T=T; A=np.cross(V[T[:,1]]-V[T[:,0]],V[T[:,2]]-V[T[:,0]]); s.ar=np.linalg.norm(A,axis=1); s.n=A/np.maximum(s.ar[:,None],1e-12); s.P=[];s.N=[];s.U=[];s.K=[];s.I=[];s.L=[];s.A=[];s.B=[];s.R=[]; s.say=0; sc=V[(s.C0[:,1]>1.66)&(np.arange(NV)<13380)&(K.ws[:NV].argmax(1)==K.names.index('Head'))]; s.mer=np.array([0,sc[:,1].max()-.10,sc[:,2].mean()])
    def ek(s,mask,n): # mask ortak koordinatta (m/f taban) → kök noktaları
        w=s.r.dirichlet([1,1,1],60000); i=s.r.choice(len(s.T),60000,p=s.ar/s.ar.sum()); t=s.T[i]; c=(s.C0[t]*w[...,None]).sum(1); p=(s.V[t]*w[...,None]).sum(1); m=mask(c)>s.r.random(len(c)); p,c,nn=p[m],c[m],s.n[i][m]; out=[]; # mavi gürültü: eşit serpme
        if not len(p): return p,c,nn
        sec=[0]; d=np.linalg.norm(p-p[0],axis=1)
        for _ in range(min(n,len(p))-1): j=int(d.argmax()); sec.append(j); d=np.minimum(d,np.linalg.norm(p-p[j],axis=1))
        return p[sec],c[sec],nn[sec]
    def buyut(s,mask,n,yon,boy,en,kat=(.004,.014),adim=8,cek=.0,dalga=0,koyu=(.42,1),uc=.55,tut=1.,seri=(0,8),renk=1,kabar=0,dus=0):
        p,c,nn=s.ek(mask,n)
        for q,cc,n0 in zip(p,c,nn):
            L=(boy(cc) if callable(boy) else boy)*s.r.uniform(.78,1.12); of=s.r.uniform(*kat); d=n0*.55+yon(cc); d/=np.linalg.norm(d); x=q-n0*.002; Y=[x.copy()]; h=L/adim; fz=s.r.random()*6.28
            for j in range(adim):
                t=(j+1)/adim; g0=dus*ss(.04,.32,t); y=yon(cc)*(1-g0)+np.array([0,-g0-cek*t*2,0]); d=d*(1-.55*tut)+y/np.linalg.norm(y)*.55*tut+s.r.normal(0,.05,3); d/=np.linalg.norm(d); x=x+d*h
                g=s.bv.find_nearest(Vector(x)); gp=np.array(g[0]);gn=np.array(g[1]); u=(x-gp)@gn; hed=of*min(1,.35+t*1.4)+kabar*np.sin(np.pi*min(1,t*1.2))
                if u<hed and np.linalg.norm(x-gp)<.06: x=x+gn*(hed-u); d=x-Y[-1]; d/=np.linalg.norm(d)
                elif dus and u>hed and np.linalg.norm(x-gp)<.09: x=x-gn*(u-hed)*.45*dus
                if dalga: x=x+np.cross(d,gn)*np.sin(fz+t*9)*dalga
                Y.append(x.copy())
            s.serit(np.array(Y),en*s.r.uniform(.8,1.2),koyu,uc,s.r.integers(*seri),renk*s.r.uniform(.78,1.18))
    def on(s,Y): return Y[:,1].max()<s.mer[1]-.055 or (Y[:,2].min()>-.05 and np.abs(Y[:,0]).max()<.105 and Y[:,1].max()<s.mer[1]+.075) # kukuletanın önünden görünen saç
    def serit(s,Y,en,koyu,uc,sira,renk,nor=None):
        m=len(Y); T=np.gradient(Y,axis=0); T/=np.linalg.norm(T,axis=1,keepdims=True); o=Y-s.mer; o[:,1]*=.6; o-=T*(o*T).sum(1,keepdims=True); o/=np.maximum(np.linalg.norm(o,axis=1,keepdims=True),1e-9); B=np.cross(T,o); t=np.linspace(0,1,m); w=en*(.75+.45*np.sin(np.pi*np.minimum(t*1.3,1)))*(1-(1-uc)*t**2); k0=s.say
        for i in range(m):
            for sg in(-1,0,1): s.P.append(Y[i]+B[i]*w[i]*sg*.5+o[i]*(0 if sg else w[i]*.16)); n=o[i]+B[i]*sg*.55; s.N.append(n/np.linalg.norm(n)); s.U.append(((sira+.5+sg*.49)/8,.004+.99*t[i])); s.K.append(renk*(koyu[0]+(koyu[1]-koyu[0])*ss(0,.45,t[i])))
        for i in range(m-1):
            for j in(0,1): a=k0+i*3+j; s.I+=[(a,a+1,a+4),(a,a+4,a+3)]
        for i in range(0,m-1,2): a=k0+i*3; b=k0+min(i+2,m-1)*3; s.L+=[(a,a+2,b+2),(a,b+2,b)]
        if Y[:,1].max()<s.mer[1]-.055: s.A+=[(a,b,c) for a,b,c in s.I[-(m-1)*4:]]
        if s.on(Y): s.B+=s.I[-(m-1)*4:]
        s.R+=[k0]*(m*3); s.say+=m*3
    def orgu(s,Y,r=.010,tur=5.,renk=1.,uc=.02): # üç kollu örgü + uçta püskül
        Y=np.array(Y,float); m=int(26*len(Y)/6)+10; t=np.linspace(0,1,m); k=np.linspace(0,1,len(Y)); L=np.stack([np.interp(t,k,Y[:,i]) for i in range(3)],1); L=np.stack([np.convolve(np.r_[[L[0,i]]*3,L[:,i],[L[-1,i]]*3],np.ones(7)/7,'valid') for i in range(3)],1); T=np.gradient(L,axis=0); T/=np.linalg.norm(T,axis=1,keepdims=True); R_=np.cross(T,[0,0,1.]); R_/=np.maximum(np.linalg.norm(R_,axis=1,keepdims=True),1e-6); O=np.cross(R_,T); inc=1-.45*t
        for q in range(3):
            f=2*np.pi*(t*tur+q/3); e=L+R_*(np.sin(f)*r*.62*inc)[:,None]+O*(np.sin(2*f)*r*.34*inc)[:,None]; k0=s.say; te=np.gradient(e,axis=0); te/=np.linalg.norm(te,axis=1,keepdims=True); a=np.cross(te,O); a/=np.linalg.norm(a,axis=1,keepdims=True); b=np.cross(te,a)
            for i in range(m):
                for j in range(6): g=j/5*2*np.pi; n=a[i]*np.cos(g)+b[i]*np.sin(g); s.P.append(e[i]+n*r*.62*inc[i]); s.N.append(n); s.U.append(((.5+.38*np.cos(g*.5))/8,.05+.35*((t[i]*tur*1.6)%1))); s.K.append(renk*(.55+.55*(np.sin(2*f[i])*.5+.5)))
            for i in range(m-1):
                for j in range(5): c=k0+i*6+j; s.I+=[(c,c+1,c+7),(c,c+7,c+6)]
            for i in range(0,m-1,2):
                for j in(0,2,4): c=k0+i*6+j; d=k0+min(i+2,m-1)*6+j; e2=min(j+2,5)-j; s.L+=[(c,c+e2,d+e2),(c,d+e2,d)]
            if Y[:,1].max()<s.mer[1]-.055: s.A+=s.I[-(m-1)*10:]
            if s.on(Y): s.B+=s.I[-(m-1)*10:]
            s.R+=[k0]*(m*6); s.say+=m*6
        for i in range(7): g=i/7*6.28; e=L[-1]; s.serit(np.array([e+T[-1]*uc*v*2.2+(R_[-1]*np.cos(g)+O[-1]*np.sin(g))*r*(.3+.5*np.sin(v*3)) for v in np.linspace(0,1,4)]),.012,(.7,1),.5,s.r.integers(4,8),renk)
    def bitir(s): return np.array(s.P),np.array(s.N),np.array(s.U),np.array(s.K),np.array(s.I),np.array(s.L),np.array(s.A).reshape(-1,3),np.array(s.B).reshape(-1,3),np.array(s.R)
nz=lambda *a: np.array(a,float)
def tepe(ust=1.700,yan=1.655,oy=.0): # saçlı deri: alın çizgisi ust, şakak yan; geriye doğru ense
    def f(c): x,y,z=c.T; ax=np.abs(x); al=y-(ust-oy*ss(.012,.045,ax)+.0*z)+.0; on=ss(-.004,.004,al); ar=ss(.016,.006,z)*0+(1-ss(.010,.030,z))*ss(yan-.05,yan-.035,y); kul=(ax>.066)&(np.abs(z+.0)<.022)&(y<1.652); en=ss(1.575,1.59,y); return np.clip(np.maximum(on,ar),0,1)*en*(~kul)
    return f
def yan(alt,ust,z0,z1): return lambda c: ((c[:,1]>alt)&(c[:,1]<ust)&(c[:,2]>z0)&(c[:,2]<z1)).astype(float)
cene=lambda ic=.0: (lambda c: (ss(1.525,1.535,c[:,1]+.25*np.clip(c[:,2]-.05,-.05,0))*(1-ss(1.578-ic,1.588-ic,c[:,1]+.35*np.clip(np.abs(c[:,0])-.03,0,1)*-1))*ss(.0,.02,c[:,2]-.0+0*c[:,0])*(np.hypot(c[:,0]/.026,(c[:,1]-1.568)/.0145)>1)))
biyik=lambda c: ((c[:,1]>1.5835)&(c[:,1]<1.5945)&(np.abs(c[:,0])<.028)&(c[:,2]>.07)).astype(float)
def buyucu_m(s):
    y=lambda c: nz(c[0]*4.5,-.30-.9*ss(1.70,1.62,c[1]),-1.0+.25*ss(1.70,1.62,c[1])); s.buyut(tepe(1.704,1.665,.012),560,y,lambda c:.27 if c[1]>1.66 else .20,.016,(.003,.016),9,cek=.75,dalga=.0009)
    s.buyut(cene(.010),300,lambda c: nz(-c[0]*6,-1,.20),lambda c:.032+.105*(1-ss(.0,.038,abs(c[0])))**1.2,.012,(.002,.009),7,cek=.3,dalga=.0005,uc=.40); s.buyut(biyik,70,lambda c: nz(np.sign(c[0]+1e-9)*(1.1+abs(c[0])*12),-.62,.06),lambda c:.026+.75*abs(c[0]),.0075,(.0015,.004),6,cek=.55,uc=.4)
def buyucu_f(s):
    y=lambda c: nz((np.clip(c[0]*60,-1,1) if abs(c[0])>.004 else np.sign(c[0]+1e-9))*(1.15 if c[2]>.0 and c[1]>1.68 else .3),(.10 if c[2]>.02 and c[1]>1.69 else -.75-.6*ss(1.72,1.66,c[1])),-.95 if c[2]>.02 else -.55); s.buyut(tepe(1.703,1.668,.010),620,y,lambda c:.33,.016,(.003,.015),10,cek=.9,dalga=.0014,kabar=.004,dus=1)
    for sg in(-1,1): p=s.V[int(np.argmin(np.linalg.norm(s.C0-[sg*.050,1.692,.045],axis=1)))]; s.orgu([p,p+[sg*.012,-.03,-.004],p+[sg*.018,-.075,-.004],p+[sg*.012,-.125,.018],p+[sg*.006,-.175,.030],p+[sg*.004,-.215,.032]],.0062,8)
def barbar_m(s):
    t=lambda c: tepe(1.700,1.9)(c)*(1-ss(.026,.034,np.abs(c[:,0])))*(c[:,1]>1.655); s.buyut(t,380,lambda c: nz(c[0]*5,.05-.5*ss(1.72,1.68,c[1]),-1.),.20,.015,(.004,.020),8,cek=.7,dalga=.0008,kabar=.013)
    s.buyut(cene(.008),380,lambda c: nz(c[0]*2,-1,.26),lambda c:.030+.045*(1-ss(0,.045,abs(c[0]))),.012,(.002,.012),6,cek=.2,dalga=.0009,uc=.5); s.buyut(biyik,84,lambda c: nz(np.sign(c[0]+1e-9)*(1.0+abs(c[0])*14),-.6,.10),lambda c:.024+.75*abs(c[0]),.0085,(.002,.006),6,cek=.65,uc=.45)
    for sg in(-1,1): p=s.V[int(np.argmin(np.linalg.norm(s.C0-[sg*.014,1.540,.080],axis=1)))]; s.orgu([p,p+[sg*.002,-.03,.014],p+[sg*.003,-.065,.018],p+[sg*.003,-.10,.016]],.0078,4)
def barbar_f(s):
    t=lambda c: tepe(1.700,1.9)(c)*(1-ss(.034,.042,np.abs(c[:,0])))*(c[:,1]>1.64); s.buyut(t,430,lambda c: nz(c[0]*3,-.05-.6*ss(1.72,1.67,c[1]),-1.),.27,.015,(.004,.017),9,cek=.8,dalga=.0016,kabar=.010)
    for sg in(-1,1):
        for k in range(2): p=s.V[int(np.argmin(np.linalg.norm(s.C0-[sg*(.052+.010*k),1.688-.020*k,.036-.016*k],axis=1)))]; b=np.array(s.bv.find_nearest(Vector(p+[sg*.01,0,-.045]))[0])+[sg*.007,0,0]; e=np.array(s.bv.find_nearest(Vector(p+[sg*.01,-.02,-.095]))[0])+[sg*.006,0,-.006]; s.orgu([p+[sg*.004,0,0],b,e,e+[0,-.05,-.012],e+[0,-.11,.0],e+[0,-.16,.004]],.0068,9)
kok=lambda s,*q: s.V[int(np.argmin(np.linalg.norm(s.C0-list(q),axis=1)))]
def nekro_m(s): # tepesi çıplak, yanlardan omza inen seyrek yağlı kara tutamlar
    t=lambda c: tepe(1.700,1.672)(c)*(c[:,1]<1.700)*(c[:,2]<.030); s.buyut(t,300,lambda c: nz(c[0]*3,-1.5,-.45),lambda c:.24,.012,(.002,.008),9,cek=1.1,dalga=.0010,uc=.15,dus=1)
def nekro_f(s): # ortadan ayrık, dümdüz, ağır kara saç; tek yanda kemik beyazı tutam
    y=lambda c: nz((np.clip(c[0]*60,-1,1) if abs(c[0])>.003 else np.sign(c[0]+1e-9))*(1.2 if c[2]>.0 and c[1]>1.68 else .2),-.25-1.1*ss(1.715,1.66,c[1]),-.70 if c[2]>.02 else -.35); s.buyut(tepe(1.704,1.670,.004),640,y,lambda c:.36,.014,(.003,.013),10,cek=1.1,dalga=.0004,uc=.2,dus=1)
    k0=s.say; b=lambda c: ((c[:,0]>.006)&(c[:,0]<.020)&(c[:,1]>1.700)&(c[:,2]>.03)).astype(float); s.buyut(b,30,y,.35,.013,(.014,.018),10,cek=1.1,dalga=.0004,uc=.2,dus=1,renk=5.)
def druid_m(s): # yele gibi kabarık saç, göğse inen gür sakal, iki yan örgü
    y=lambda c: nz(np.sign(c[0]+1e-9)*(.42 if c[2]>.02 else .0)+c[0]*2,(.12 if c[2]>.03 and c[1]>1.69 else -.45)-1.3*ss(1.715,1.64,c[1]),-1.1); s.buyut(tepe(1.703,1.668,.014),600,y,lambda c:.28,.017,(.005,.020),9,cek=1.1,dus=.7,dalga=.0026,kabar=.012,uc=.3)
    s.buyut(cene(.004),420,lambda c: nz(c[0]*7,-1,.30),lambda c:.050+.070*(1-ss(0,.045,abs(c[0]))),.013,(.003,.017),8,cek=.35,dalga=.0018,uc=.35); s.buyut(biyik,96,lambda c: nz(np.sign(c[0]+1e-9)*(1.0+abs(c[0])*14),-.62,.10),lambda c:.028+.8*abs(c[0]),.0085,(.002,.007),6,cek=.6,uc=.35)
    for sg in(-1,1): p=kok(s,sg*.060,1.690,.030); s.orgu([p,p+[sg*.014,-.03,.004],p+[sg*.022,-.075,.006],p+[sg*.018,-.125,.020],p+[sg*.012,-.17,.028]],.0072,6)
def druid_f(s): # dalgalı kızıl kahve saç, alnı dolanan ince örgü taç
    y=lambda c: nz((np.clip(c[0]*50,-1,1) if abs(c[0])>.004 else np.sign(c[0]+1e-9))*(1. if c[2]>.0 and c[1]>1.68 else .5),-.25-.8*ss(1.71,1.65,c[1]),-.9); s.buyut(tepe(1.703,1.668,.012),640,y,lambda c:.34,.016,(.004,.022),10,cek=.8,dalga=.0030,kabar=.009,uc=.25,dus=.8)
    Y=[]; a=np.linspace(-1.25,1.25,9)
    for q in a: p=np.array(s.bv.find_nearest(Vector(kok(s,np.sin(q)*.072,1.704-.010*abs(q),.02+np.cos(q)*.070)))[0]); Y.append(p+(p-s.mer)/np.linalg.norm(p-s.mer)*.010)
    s.orgu(Y,.0058,11,1.15)
def hacli_m(s): # kısa, geriye taranmış; kısa kesilmiş sakal
    s.buyut(tepe(1.700,1.664,.010),620,lambda c: nz(c[0]*4,.10-.9*ss(1.71,1.66,c[1]),-1.),lambda c:.060 if c[1]>1.69 else .034,.012,(.002,.013),6,cek=.35,dalga=.0006,kabar=.004,uc=.35)
    s.buyut(cene(.004),420,lambda c: nz(c[0]*3,-1,.18),lambda c:.016+.010*(1-ss(0,.03,abs(c[0]))),.0085,(.001,.005),5,cek=.2,dalga=.0003,uc=.4); s.buyut(biyik,80,lambda c: nz(np.sign(c[0]+1e-9)*(.9+abs(c[0])*12),-.7,.05),lambda c:.012+.35*abs(c[0]),.0065,(.001,.003),5,cek=.4,uc=.4)
def hacli_f(s): # çene hizasında küt saç, yandan ayrık
    y=lambda c: nz((1. if c[0]>.012 else -1.)*(1.1 if c[2]>.0 and c[1]>1.68 else .25),(.10 if c[2]>.02 and c[1]>1.69 else -.15)-1.0*ss(1.715,1.66,c[1]),-1.15 if c[2]>.02 else -.35); s.buyut(tepe(1.703,1.668,.010),620,y,lambda c:.185 if c[1]>1.69 else .125,.015,(.003,.016),9,cek=.95,dalga=.0008,kabar=.005,uc=.45,dus=1)
def kesis_m(s): # kazınmış baş, tepede tek at kuyruğu örgüsü; ince uzun bıyık ve çene ucunda örgülü sakal
    t=lambda c: ((np.hypot(c[:,0],c[:,2]+.030)<.028)&(c[:,1]>1.72)).astype(float); s.buyut(t,120,lambda c: nz(-c[0]*20,.55,-1.),.10,.013,(.006,.016),6,cek=.5,uc=.5)
    p=kok(s,0,1.745,-.045); s.orgu([p+[0,.004,0],p+[0,.012,-.030],p+[0,-.020,-.066],p+[0,-.090,-.074],p+[.004,-.17,-.066],p+[.008,-.24,-.060]],.0105,9)
    q=kok(s,0,1.540,.080); s.buyut(lambda c: cene(.006)(c)*(np.abs(c[:,0])<.014),110,lambda c: nz(-c[0]*20,-1,.3),lambda c:.045,.008,(.002,.007),6,cek=.3,uc=.5); s.orgu([q+[0,-.012,.006],q+[0,-.045,.014],q+[0,-.085,.014],q+[0,-.12,.010]],.0058,6)
    s.buyut(lambda c: biyik(c)*(np.abs(c[:,0])>.006),46,lambda c: nz(np.sign(c[0]+1e-9)*1.1,-1.1,.05),lambda c:.050+.6*abs(c[0]),.0050,(.001,.004),7,cek=.9,uc=.2)
def kesis_f(s): # yanları kazınmış; tepede sıkı topuz, enseye tek kalın örgü
    t=lambda c: tepe(1.702,1.9)(c)*(c[:,1]>1.690); s.buyut(t,420,lambda c: nz(-c[0]*9,.12,-1.),lambda c:.085+.35*max(c[2]+.02,0),.011,(.001,.007),8,cek=.7,dalga=.0002,uc=.5)
    p=kok(s,0,1.742,-.055); a=np.linspace(0,6.28*1.35,9); s.orgu([p+[np.cos(q)*.021,.013+.006*i/8,-.006+np.sin(q)*.021] for i,q in enumerate(a)],.0135,7); s.orgu([p+[0,.012,-.022],p+[0,-.030,-.048],p+[.004,-.095,-.054],p+[.014,-.16,-.046],p+[.022,-.23,-.036]],.0110,9)
def kan_m(s): # alnı sivri inen, geriye yapışık omuz boyu siyah saç; ince kesilmiş çene sakalı
    s.buyut(tepe(1.704,1.670,.012),640,lambda c: nz(c[0]*5+np.sign(c[0]+1e-9)*.10,.16-1.1*ss(1.715,1.65,c[1]),-1.05),lambda c:.24,.013,(.001,.009),10,cek=1.05,dalga=.0008,uc=.25,dus=.9)
    s.buyut(lambda c: cene(.004)(c)*(np.abs(c[:,0])<.026),260,lambda c: nz(-c[0]*10,-1,.25),lambda c:.022+.014*(1-ss(0,.02,abs(c[0]))),.0075,(.001,.005),5,cek=.25,dalga=.0003,uc=.35); s.buyut(biyik,70,lambda c: nz(np.sign(c[0]+1e-9)*1.2,-.45,.05),lambda c:.012+.45*abs(c[0]),.0052,(.001,.003),5,cek=.55,uc=.3)
def kan_f(s): # siyah saç geride, iki şakaktan arkaya dolanan örgü; önde tek kızıl tutam
    y=lambda c: nz(c[0]*5+np.sign(c[0]+1e-9)*.15,.16-1.1*ss(1.715,1.65,c[1]),-1.05); s.buyut(tepe(1.704,1.670,.004),640,y,lambda c:.33,.014,(.002,.014),10,cek=1.,dalga=.0010,kabar=.006,uc=.2,dus=.9)
    for sg in(-1,1): p=kok(s,sg*.050,1.700,.034); Y=[np.array(s.bv.find_nearest(Vector(p+[sg*.012*np.sin(v*3),-.012*v,-.10*v]))[0])+[sg*.012,.002,0] for v in np.linspace(0,1,5)]; s.orgu(Y+[Y[-1]+[sg*.004,-.05,-.012],Y[-1]+[sg*.006,-.12,-.004]],.0070,9)
def avci_m(s): # rüzgârda dağılmış kısa saç, üç günlük sakal
    s.buyut(tepe(1.701,1.662,.008),560,lambda c: nz(np.sin(c[0]*170+c[2]*90)*.7+.3,.45-1.2*ss(1.71,1.655,c[1]),(.35 if c[2]>.03 and c[1]>1.69 else -.8)),lambda c:.046+.018*np.sin(c[0]*300),.0125,(.003,.018),6,cek=.55,dalga=.0014,kabar=.005,uc=.3)
    s.buyut(cene(.004),520,lambda c: nz(c[0]*3,-1,.10),lambda c:.013,.0042,(.0004,.0018),4,cek=.2,uc=.15)
def avci_f(s): # sıkı arkaya örülmüş dört sıra, omuzdan öne düşen kalın örgü
    for x in(-.052,-.018,.018,.052):
        Y=[]
        for v in np.linspace(0,1,8): Y.append(np.array(s.bv.find_nearest(Vector(nz(x*(1-.25*v),1.706+.060*np.sin(v*2.6),.080-.165*v)))[0]))
        Y=[p+(p-s.mer)/np.linalg.norm(p-s.mer)*.004 for p in Y]; s.orgu(Y,.0084,6)
    s.buyut(tepe(1.703,1.664,.006),460,lambda c: nz(-c[0]*2,.0-.35*ss(1.71,1.66,c[1]),-1.),lambda c:.060,.0095,(.0005,.004),7,cek=.4,dalga=.0002,uc=.5)
    p=kok(s,.030,1.640,-.085); s.orgu([p+[0,.004,-.008],p+[.030,-.040,-.006],p+[.058,-.095,.030],p+[.060,-.15,.062],p+[.054,-.22,.072]],.0125,8)
def veba_m(s): # dökülmüş, seyrek ve yağlı uzun tutamlar; kirli seyrek keçi sakal
    s.buyut(lambda c: tepe(1.708,1.672)(c)*(s.r.random(len(c))<.55)*(~((np.abs(c[:,0])<.034)&(c[:,2]>.01))),210,lambda c: nz(c[0]*4,-.25-1.1*ss(1.715,1.65,c[1]),-.75),lambda c:.17,.0095,(.001,.007),9,cek=1.1,dalga=.0016,uc=.12,dus=1)
    s.buyut(lambda c: cene(.006)(c)*(np.abs(c[:,0])<.020),70,lambda c: nz(c[0]*5,-1,.2),lambda c:.040,.0060,(.001,.006),6,cek=.3,dalga=.0014,uc=.2)
def veba_f(s): # ustura ile düzensiz kesilmiş kısa saç, tek yanda uzun kalmış tutam
    s.buyut(tepe(1.702,1.662,.010),560,lambda c: nz(np.sin(c[0]*210)*.5,-.10-.9*ss(1.71,1.655,c[1]),(.25 if c[2]>.03 and c[1]>1.70 else -.8)),lambda c:.044+.014*np.sin(c[0]*400+c[2]*200),.0085,(.001,.007),6,cek=.4,dalga=.0004,uc=.25)
    s.buyut(lambda c: ((c[:,0]<-.045)&(c[:,1]>1.665)&(c[:,1]<1.705)&(c[:,2]>.005)&(c[:,2]<.040)).astype(float),60,lambda c: nz(-.25,-1.2,.05),lambda c:.17,.011,(.003,.010),9,cek=1.1,uc=.15,dus=1)
def firtina_m(s): # rüzgâr yana yatırmış kalın bükümlü tutamlar, bir yanı kısa; sıkı kısa sakal
    s.buyut(tepe(1.702,1.664,.010),300,lambda c: nz(1.0,.55-1.*ss(1.71,1.66,c[1]),-.55),lambda c:.13 if c[1]>1.69 else .05,.0125,(.006,.024),9,cek=.55,dalga=.0040,kabar=.014,uc=.55)
    s.buyut(cene(.004),420,lambda c: nz(c[0]*3,-1,.15),lambda c:.019+.012*(1-ss(0,.03,abs(c[0]))),.0062,(.001,.005),6,cek=.2,dalga=.0008,uc=.25); s.buyut(biyik,70,lambda c: nz(np.sign(c[0]+1e-9)*1.,-.7,.05),lambda c:.010+.3*abs(c[0]),.0055,(.001,.003),5,cek=.4,uc=.4)
def firtina_f(s): # rüzgâr alnından geriye açmış, gür dalgalı saç; şakakta yıldırımın ağarttığı tutam
    y=lambda c: nz(c[0]*9+.25,.75-1.1*ss(1.72,1.65,c[1]),-1.); s.buyut(tepe(1.704,1.670,.010),640,y,lambda c:.27,.0155,(.006,.026),10,cek=.55,dalga=.0044,kabar=.020,uc=.35,dus=.6)
    s.buyut(lambda c: ((c[:,0]>.018)&(c[:,0]<.036)&(c[:,1]>1.698)&(c[:,2]>.02)).astype(float),40,y,.27,.014,(.020,.028),10,cek=.55,dalga=.0044,kabar=.022,uc=.3,dus=.6,renk=4.5)
def simya_m(s): # tepesi açık, iki yanı kabarık kıvırcık; ucu burulmuş gür bıyık, kısa yuvarlak sakal
    s.buyut(lambda c: tepe(1.700,1.672)(c)*(c[:,1]<1.712)*(c[:,2]<.030),420,lambda c: nz(np.sign(c[0]+1e-9)*.1,-.35,-1.),lambda c:.042,.0095,(.002,.012),7,cek=.45,dalga=.0030,kabar=.004,uc=.5)
    s.buyut(cene(.004),380,lambda c: nz(c[0]*5,-1,.35),lambda c:.028+.018*(1-ss(0,.04,abs(c[0]))),.0100,(.002,.012),6,cek=.2,dalga=.0034,kabar=.004,uc=.5); s.buyut(biyik,110,lambda c: nz(np.sign(c[0]+1e-9)*1.6,(-.55 if abs(c[0])<.016 else .10),.14),lambda c:.030+.9*abs(c[0]),.0090,(.003,.009),7,cek=-.25,uc=.3)
def simya_f(s): # dağınık topuz, topuzda iki fırça; yüzün iki yanında kıvırcık tutam
    s.buyut(tepe(1.703,1.668,.010),560,lambda c: nz(-c[0]*5,.35,-.9),lambda c:.085,.0125,(.002,.014),8,cek=.35,dalga=.0024,kabar=.005,uc=.5)
    p=kok(s,0,1.728,-.070); s.orgu([p+[np.cos(q)*.026,.010+.010*np.sin(q*2),-.010+np.sin(q)*.024] for q in np.linspace(0,6.28*1.6,11)],.0150,8)
    for sg in(-1,1): s.buyut(lambda c,sg=sg: ((c[:,0]*sg>.048)&(c[:,1]>1.672)&(c[:,1]<1.704)&(c[:,2]>.006)&(c[:,2]<.036)).astype(float),34,lambda c,sg=sg: nz(sg*.35,-1.1,.12),lambda c:.105,.0095,(.003,.012),9,cek=.9,dalga=.0060,uc=.3,dus=1)
SAC={'monk_m':(kesis_m,(30,24,22)),'monk_f':(kesis_f,(28,22,22)),'bloodknight_m':(kan_m,(26,22,26)),'bloodknight_f':(kan_f,(30,18,22)),'hunter_m':(avci_m,(82,62,42)),'hunter_f':(avci_f,(44,32,26)),'plague_m':(veba_m,(118,112,90)),'plague_f':(veba_f,(92,82,64)),'tempest_m':(firtina_m,(34,30,34)),'tempest_f':(firtina_f,(52,50,58)),'alch_m':(simya_m,(158,84,38)),'alch_f':(simya_f,(150,76,36)),'sorc_m':(buyucu_m,(196,192,186)),'sorc_f':(buyucu_f,(38,28,44)),'barb_m':(barbar_m,(98,50,28)),'barb_f':(barbar_f,(150,74,34)),'necro_m':(nekro_m,(30,28,34)),'necro_f':(nekro_f,(22,20,26)),'druid_m':(druid_m,(96,74,48)),'druid_f':(druid_f,(118,62,32)),'crusader_m':(hacli_m,(150,116,74)),'crusader_f':(hacli_f,(190,150,92))}
def sac(K,c,g,d): s=Sac(K,d); SAC[c+'_'+g][0](s); return s.bitir()
