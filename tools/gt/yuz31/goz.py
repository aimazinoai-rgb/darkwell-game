# göz küresi (iki yarımküre, düzlemsel doku) + kirpik şeridi + göz dokusu
from kafa import *
from PIL import Image
def goz(K,d,sg):
    """d: yer değiştirme (NV,3). Döner köşe, normal, uv, üçgen; bakış uv kaymasıyla"""
    ids=sorted({v for k in K.parca['GozL' if sg>0 else 'GozR'] for v in K.F[k]}); P=(K.V[:NV]+d)[ids]; lo,hi=P.min(0),P.max(0); R=(hi[:2]-lo[:2]).max()/2; c=(lo+hi)/2; c[2]=hi[2]-R; a=np.linspace(0,1,13)**.9*1.45; f=np.linspace(0,2*np.pi,25)[:-1]; V=[(0,0,1)]+[(np.sin(t)*np.cos(q),np.sin(t)*np.sin(q),np.cos(t)) for t in a[1:] for q in f]; V=np.array(V); T=[(0,1+i,1+(i+1)%24) for i in range(24)]
    for r in range(11):
        for i in range(24): p,q=1+r*24+i,1+r*24+(i+1)%24; T+=[(p,p+24,q+24),(p,q+24,q)]
    n=V.copy(); ang=np.arccos(V[:,2].clip(-1,1)); uv=.5+V[:,:2]/np.maximum(np.linalg.norm(V[:,:2],axis=1,keepdims=True),1e-9)*(ang/1.45*.5)[:,None]; kub=np.clip(1-(ang/.44)**2,0,1); V=V*(1+.045*kub)[:,None] # kornea
    return c+V*R*.985,n,uv*[1,1],np.array(T)
def doku(ad,ren,N=512):
    y,x=np.mgrid[0:N,0:N]; x=(x+.5)/N-.5; y=.5-(y+.5)/N; r=np.hypot(x,y)*2*1.45; a=np.arctan2(y,x); rg=np.random.default_rng(4); n1=np.interp(a%(2*np.pi),np.linspace(0,2*np.pi,241),np.r_[(q:=rg.random(240)),q[:1]]); n2=np.interp(a%(2*np.pi),np.linspace(0,2*np.pi,91),np.r_[(q:=rg.random(90)),q[:1]]); IR=.455; PU=.17; k=(r-PU)/(IR-PU); ren=np.array(ren)/255
    c=np.stack([.80-.05*r*0,.76-0*r,.70-0*r],-1); d=1-np.abs(rg.random((40,40))-.5)*0; dm=np.zeros((N,N))
    from PIL import ImageDraw; im=Image.new('L',(N,N)); dr=ImageDraw.Draw(im)
    for i in range(46):
        t=rg.random()*6.283; p=np.array([N/2+np.cos(t)*N*.49,N/2+np.sin(t)*N*.49]); h=t+np.pi
        for j in range(int(rg.integers(8,24))): h+=rg.normal(0,.35); h+= (np.arctan2(N/2-p[1],N/2-p[0])-h)*.25; q=p+np.array([np.cos(h),np.sin(h)])*N*.013; dr.line([tuple(p),tuple(q)],fill=int(150-j*5),width=1); p=q
    dm=np.asarray(im,float)/255; c=c*(1-dm[...,None]*np.array([.12,.55,.55])); c=c*(1-ss(.62,1.35,r)[...,None]*np.array([.10,.42,.46]))
    ir=ren*(.45+.75*n1*(.4+.6*n2))[...,None]*(.55+.75*ss(0,.5,k)*(1-ss(.75,1.02,k)))[...,None]; hal=np.exp(-((k-.22)/.16)**2); ir=ir*(1-hal[...,None]*.5)+np.array([.44,.30,.15])*(.6+.6*n1)[...,None]*hal[...,None]*.5; ir=ir*(1-.85*ss(.78,1.0,k))[...,None]; ir=np.where((k<0)[...,None],.008,ir*ss(-.0,.10,k)[...,None]+.008); w=1-ss(IR-.03,IR+.035,r); c=c*(1-w[...,None])+ir*w[...,None]
    Image.fromarray((np.clip(c,0,1)*255).astype('u1')).save(ad)
def kirpik(K,d):
    """dört şerit: u boyunca, v kökten uca"""
    from scipy.spatial import cKDTree
    V=K.V[:NV]+d; body=cKDTree(V[sorted({v for k in K.yuz for v in K.F[k]})]); q=parca(K,'Kirpik'); q['tri']=q['tri'][q['uv'][q['tri'][:,0]][:,1]<.96]; P=(q['S']@V)[q['vi']]; U=q['uv']; from scipy.sparse.csgraph import connected_components; t=q['tri']; n=len(P); A=sparse.coo_matrix((np.ones(len(t)*2),(np.r_[t[:,0],t[:,1]],np.r_[t[:,1],t[:,2]])),shape=(n,n)); c,l=connected_components(A,directed=False); O=np.zeros((n,2)); dd=body.query(P)[0]
    for i in range(c): m=l==i; a=U[m]; s=a.max(0)-a.min(0); o=(a-a.min(0))/s; v=o[:,1]; v=1-v if np.corrcoef(v,dd[m])[0,1]<0 else v; O[m]=np.stack([o[:,0],v],1); O[m,1]=O[m,1]
    return P,q,O
def kirpikdoku(ad,W=1024,H=128):
    from PIL import ImageDraw
    im=Image.new('L',(W,H)); d=ImageDraw.Draw(im); r=np.random.default_rng(2)
    for i in range(120):
        x=W*(i+.5+r.normal(0,.35))/120; b=H*(.35+.35*r.random()); e=(x/W-.5)*46+r.normal(0,7); L=[(x+e*(s*s),H-b*s) for s in np.linspace(0,1,8)]
        for j in range(7): d.line([L[j],L[j+1]],fill=255,width=max(1,int(4-j*.5)))
    a=np.asarray(im); Image.fromarray(np.dstack([np.full_like(a,20),np.full_like(a,14),np.full_like(a,11),a])).save(ad)
