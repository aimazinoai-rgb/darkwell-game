# v25 kahraman dokuları: <mat>_{c,n,o}.png  (o: R=1 G=pürüz B=metal)
import numpy as np,pickle,sys
from PIL import Image,ImageFilter,ImageDraw
H='/tmp/claude-0/x/hero/'; T=H+'t/'; rng=np.random.default_rng(3); D='/tmp/claude-0/x/src/mpfb/src/mpfb/data/textures/'
def noise(n,o=5,b=4,per=.55,seed=0):
    r=np.random.default_rng(seed); s=np.zeros((n,n)); a=1;tot=0
    for k in range(o):
        m=b*2**k; g=r.random((m,m)); g=np.pad(g,((0,1),(0,1)),mode='wrap'); x=np.arange(n)*m/n; i=x.astype(int); f=x-i; f=f*f*(3-2*f); A=g[i][:,i]*(1-f)[None]+g[i][:,i+1]*f[None]; B_=g[i+1][:,i]*(1-f)[None]+g[i+1][:,i+1]*f[None]; s+=a*(A*(1-f)[:,None]+B_*f[:,None]); tot+=a; a*=per
    return s/tot
def nrm(h,k): gx=(np.roll(h,-1,1)-np.roll(h,1,1))*k; gy=(np.roll(h,-1,0)-np.roll(h,1,0))*k; n=np.stack([-gx,gy,np.ones_like(h)],-1); n/=np.linalg.norm(n,axis=2,keepdims=True); return n*.5+.5
def sv(n,k,a): a=np.clip(a,0,1); Image.fromarray((a*255).astype('u1')).save(H+f't/{n}_{k}.png')
def orm(n,r,m): sv(n,'o',np.stack([np.ones_like(r),r,np.broadcast_to(m,r.shape)],-1))
ld=lambda n: np.asarray(Image.open(T+n).convert('RGB').resize((1024,1024)),float)/255
def scratch(n,k,seed):
    im=Image.new('L',(n*2,n*2),0); d=ImageDraw.Draw(im); r=np.random.default_rng(seed)
    for _ in range(k):
        x,y=r.random(2)*n*2; a=r.normal(.4,.7); L=r.exponential(60)+10; q=[(x+np.cos(a+t*.2)*L*t,y+np.sin(a+t*.2)*L*t) for t in np.linspace(0,1,6)]; d.line(q,fill=int(r.integers(60,255)),width=int(r.integers(1,4)))
    return np.asarray(im.resize((n,n),Image.LANCZOS),float)/255
# çelik: dövülmüş, çizik, pas lekeli
n=1024; a,b,c,s=noise(n,6,5,seed=1),noise(n,4,16,seed=2),noise(n,5,3,.6,seed=4),scratch(n,420,5); rust=np.clip((c-.56)*7,0,1)*np.clip((b-.38)*4,0,1); base=.46+.22*(a-.5)+.16*s+.08*(b-.5); col=np.stack([base*1.0,base*1.0,base*1.03],-1); rc=np.array([.24,.13,.075])*(.7+.8*b[...,None]); col=col*(1-rust[...,None]*.75)+rc*rust[...,None]*.75; sv('Steel','c',col); hm=noise(n,3,26,seed=9)*.9+noise(n,2,60,seed=8)*.35; sv('Steel','n',nrm(hm*1.0-s*.22,2.6)); orm('Steel',.34+.30*(a-.3)-.10*s+.35*rust,1-.8*rust)
# deri
d=ld('fabric_leather_02_d.jpg').mean(2); d=d/d.mean()*.42; w=noise(n,5,4,seed=12); sv('Leather','c',np.stack([d*1.0,d*.74,d*.55],-1)*(.62+.75*w)[...,None]); Image.open(T+'fabric_leather_02_n.jpg').convert('RGB').resize((n,n)).save(T+'Leather_n.png'); orm('Leather',np.clip(.45+.4*(w-.4)+.2*ld('fabric_leather_02_r.jpg').mean(2),.3,.95),0*w)
# kumaşlar: gri, oyunda boyanır
for m,f in(('Cloth','rough_linen'),('Cloth2','caban')):
    d=ld(f+'_d.jpg').mean(2); d=d/d.mean(); w=noise(n,5,3,seed=21 if m=='Cloth' else 23); sv(m,'c',np.repeat((np.clip(d,.45,1.6)*.46*(.62+.72*w))[...,None],3,2)); Image.open(T+f+'_n.jpg').convert('RGB').resize((n,n)).save(T+m+'_n.png'); orm(m,np.clip(.82+.15*(w-.5),0,1),0*w)
# zincir zırh: iç içe halkalar
n=512; y,x=np.mgrid[0:n,0:n]/n; h=np.zeros((n,n)); K=16
for oy in(0,1):
    for r_ in(0,1):
        u=(x*K+.5*oy)%1-.5; v=((y*K+.5*oy+.25*r_)%1-.5); 
        rr=np.sqrt((u*1.0)**2+(v*1.0)**2); ring=np.clip(1-np.abs(rr-.36)/.115,0,1)**.5*(.7+.3*np.sin((u if r_ else v)*6)); h=np.maximum(h,ring*(1 if oy else .92))
w=noise(n,4,4,seed=31); sv('Chain','c',np.repeat((.05+.42*h*(.65+.6*w))[...,None],3,2)*[1,.99,.97]); sv('Chain','n',nrm(h,2.2)); orm('Chain',.62-.24*h,np.clip(h*1.6,0,1))
# saç / kürk teli (4 sütun, alfa)
def strands(name,dens,L0,wave,seed):
    W,Hh=512,512; S=3; im=Image.new('L',(W*S,Hh*S),0); al=Image.new('L',(W*S,Hh*S),0); a=ImageDraw.Draw(al); c=ImageDraw.Draw(im); r=np.random.default_rng(seed)
    for k in range(4):
        for _ in range(dens):
            u=r.normal(.5,.2); 
            if not .1<u<.9: continue
            L=L0+(1-L0)*r.random(); ph=r.random()*6; dr=r.normal(0,.10); t=np.linspace(0,L,24); xs=(k+np.clip(u+(u-.5)*(-.35)*t+dr*t*t+wave*np.sin(ph+t*7)*t,.05,.95))*W/4*S; p=list(zip(xs,t*Hh*S)); wd=int(r.integers(2,6)); a.line(p,fill=255,width=wd); c.line(p,fill=int(r.integers(70,255)),width=wd)
    A=np.asarray(al.resize((W,Hh),Image.LANCZOS),float)/255; C=np.asarray(im.resize((W,Hh),Image.LANCZOS),float)/255/np.maximum(A,.15); C=np.clip(C,0,1); Z=np.repeat((C*.75+.12)[...,None],3,2); Image.fromarray((np.clip(np.dstack([Z,np.clip(A*1.5,0,1)]),0,1)*255).astype('u1')).save(T+name+'_c.png'); sv(name,'n',nrm(C*A,1.2)); orm(name,.55+.2*(1-C),0*A)
strands("Hair",64,.72,.03,41); strands("Fur",34,.5,.06,42)
w=noise(512,3,90,seed=51); f=noise(512,3,6,seed=52); sv('HairCap','c',np.repeat((.30+.5*(w-.4)*f+.1)[...,None],3,2)); sv('HairCap','n',nrm(w,2)); orm('HairCap',.75+0*w,0*w)
# kemik/boynuz
y=np.arange(512)/512; a=noise(512,5,4,seed=61); st=noise(512,3,40,seed=62); b=(.62+.3*(a-.5)+.25*(np.repeat(st.mean(1)[:,None],512,1)-.5)*3); sv('Bone','c',np.stack([b,b*.86,b*.66],-1)*(.55+.6*a)[...,None]); sv('Bone','n',nrm(np.repeat(np.sin(y*6.283*14)[:,None],512,1)*.3+st*.6,1.6)); orm('Bone',.55+.2*a,0*a)
# göz
n=256; y,x=(np.mgrid[0:n,0:n]+.5)/n-.5; r=np.hypot(x,y)*2; an=np.arctan2(y,x); v=noise(n,4,8,seed=71); sc=np.stack([.70-.12*r+.0*v,.66-.16*r-.10*np.clip(v-.56,0,1)*r*1.6,.60-.16*r-.10*np.clip(v-.56,0,1)*r*1.6],-1); ir=(.42,.30); fib=.6+.5*np.abs(np.sin(an*23+3*np.sin(an*7)))*np.clip(r*3,0,1); ic=np.stack([.30*fib,.36*fib,.36*fib],-1); m=np.clip((ir[0]-r)*30,0,1)[...,None]; edge=np.clip(1-np.abs(r-ir[0])*14,0,1)[...,None]; c=sc*(1-m)+ic*m; c*=1-edge*.7; c*=1-np.clip((.17-r)*40,0,1)[...,None]; sv('Eyes','c',c); sv('Eyes','n',np.full((8,8,3),[.5,.5,1.])); orm('Eyes',np.full((8,8),.12),np.zeros((8,8)))
# ten: UV'ye köşe özniteliği dök
def skin(g):
    V,VT,F,FT,G,WS,names,P=pickle.load(open(H+f'fit_{g}.pkl','rb')); N=1024; ye=np.mean([V[v] for i,k in enumerate(G) if k=='helper-l-eye' for v in F[i]],0); hd=P['Head']; z0=hd[2]
    X=np.zeros((N,N,3)); M=np.zeros((N,N),bool)
    for i,k in enumerate(G):
        if k!='body': continue
        q=np.array([VT[t] for t in FT[i]])*[N,-N]+[0,N]; p=V[F[i]]
        for t in((0,1,2),(0,2,3))[:len(q)-2]:
            a,b,c=q[list(t)]; x0,y0=np.maximum(np.floor(np.minimum(np.minimum(a,b),c)).astype(int)-1,0); x1,y1=np.minimum(np.ceil(np.maximum(np.maximum(a,b),c)).astype(int)+2,N); gx,gy=np.meshgrid(np.arange(x0,x1)+.5,np.arange(y0,y1)+.5); dt=(b[0]-a[0])*(c[1]-a[1])-(c[0]-a[0])*(b[1]-a[1])
            if abs(dt)<1e-9: continue
            u=((gx-a[0])*(c[1]-a[1])-(c[0]-a[0])*(gy-a[1]))/dt; v=((b[0]-a[0])*(gy-a[1])-(gx-a[0])*(b[1]-a[1]))/dt; m=(u>-.06)&(v>-.06)&(u+v<1.06); pp=p[t[0]]+u[...,None]*(p[t[1]]-p[t[0]])+v[...,None]*(p[t[2]]-p[t[0]]); X[y0:y1,x0:x1][m]=pp[m]; M[y0:y1,x0:x1]|=m
    lip=np.asarray(Image.open(D+'mpfb_lips.jpg').convert('L').resize((N,N)),float)/255
    n1,n2,n3=noise(N,6,8,.6,seed=81),noise(N,3,120,.7,seed=82),noise(N,4,30,seed=83)
    base=np.array([.57,.415,.33])[None,None]*(1+.16*(n1-.5)+.14*(n2-.5))[...,None]; red=np.clip((n3-.45)*2,0,1); x,y,z=X[...,0],X[...,1],X[...,2]; fc=(y>ye[1]-.16)&(z>z0-.02)
    bl=lambda c,s: np.exp(-(((x if 0 else np.abs(x))-c[0])**2/s[0]**2+(y-c[1])**2/s[1]**2)) * fc
    blush=bl((.040,ye[1]-.042),(.022,.016))*.5+bl((0,ye[1]-.036),(.014,.014))*(z>ye[2]+.01)*.8+red*.22; base*=1-np.array([.02,.17,.18])*blush[...,None]
    sock=bl((ye[0],ye[1]-.004),(.024,.013))*.42; base*=1-sock[...,None]*np.array([.75,1,.9])
    if g=='m': stub=np.clip(1-np.abs(y-(ye[1]-.092))/.034,0,1)*np.clip((z-z0-.0)*30,0,1)*(np.hypot(x,(y-(ye[1]-.073))*1.8)>.024)*(.55+.45*n2); base*=1-stub[...,None]*np.array([.36,.30,.24])
    bw=np.abs(np.abs(x)-ye[0]); by=ye[1]+.0205+.004*np.clip(1-bw/.02,0,1)-.10*np.clip(ye[0]-.012-np.abs(x),0,1); br=np.clip(1-np.abs(y-by)/(.0052 if g=='m' else .0034),0,1)*np.clip((.0245-bw)*160,0,1)*(z>ye[2]-.01)*(.5+.5*(n2>.42)); base=base*(1-br[...,None]*.86)+np.array([.055,.035,.022])*br[...,None]*.86
    lp=np.clip((lip if lip.mean()<.5 else 1-lip),0,1); base=base*(1-lp[...,None]*.55)+np.array([.40,.17,.145] if g=='m' else [.42,.13,.12])*(.8+.4*n2)[...,None]*lp[...,None]*.55
    for q in range(14 if g=='m' else 4): c=rng.random(2)*N # ufak lekeler
    sc=np.exp(-((x-.045-.18*(y-ye[1]+.03))**2/.0011**2))*np.clip(1-np.abs(y-(ye[1]-.03))/.034,0,1)*fc*(g=='m'); base=base*(1-sc[...,None]*.5)+np.array([.62,.36,.30])*sc[...,None]*.5
    base[~M]=[.5,.35,.27]; im=Image.fromarray((np.clip(base,0,1)*255).astype('u1'))
    bb=im.filter(ImageFilter.MaxFilter(9)); im=Image.composite(im,bb,Image.fromarray((M*255).astype('u1'))); im.save(T+f'Skin{g}_c.png'); sv('Skin'+g,'n',nrm(n2*.4+noise(N,2,200,seed=85)*.5+sc*.6,1.1)); orm('Skin'+g,np.clip(.60-.16*lp+.14*(n1-.5)-.10*bl((0,ye[1]+.0),(.02,.05)),0,1),0*x)
skin('m');skin('f')
