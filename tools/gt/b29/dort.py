# Dört ayaklılar: iskelet ve klipler eldeki modelden (iskelet_cek.mjs), gövde sıfırdan yontulur: kas/kemik parçaları (uzaklık alanı) → yumuşak birleşim → ağ → aynı pişirme hattı.
from malz import *
import anim
from skimage.measure import marching_cubes
C3=np.array([[1.,0,0],[0,0,1],[0,-1,0]])  # kaynak ağ Z yukarı, burun −Y → Y yukarı, burun +Z
class Isk(anim.Rig):
    """kaynak iskelet: bağ duruşu + klipler (oyundaki adlarla; kök 'pelvis')"""
    def __init__(s,ad,kok,sil='',C3=C3,yeni={}):  # C3: kaynak ağın eksenleri (ejder zaten Y yukarı, burun +Z → np.eye(3))
        j=json.load(open(f'/tmp/claude-0/x/b29/kaynak/{ad}.json')); s.j=j; nd=j['nodes']; f=lambda i:'pelvis' if nd[i]['n']==kok else yeni.get(nd[i]['n'],nd[i]['n'].replace(sil,'').replace('.','_')); s.J=j['joints']; m=j['mesh'][0]
        if nd[s.J[0]]['n']=='_rootJoint': s.J.pop(0); j['ib'].pop(0); m['J']=np.maximum(0,np.array(m['J'])-1)  # boş kök: asıl kök kok
        s.n=[f(i) for i in s.J]; s.ib=[np.array(b).reshape(4,4).T for b in j['ib']]; P=np.array(m['P'],float); lo=(P@C3.T)[:,1].min(); s.par={}
        for i in s.J:
            p=nd[i]['p']
            while p>=0 and p not in s.J: p=nd[p]['p']
            if p>=0: s.par[f(i)]=f(p)
        s.Rb=[]; s.pb=[]; W={}
        for n,b in zip(s.n,s.ib): B=np.linalg.inv(b); R=B[:3,:3]/np.linalg.norm(B[:3,0]); s.Rb.append(R); s.pb.append(B[:3,3]); w=np.eye(4); w[:3,:3]=C3@R; w[:3,3]=C3@B[:3,3]-[0,lo,0]; W[n]=w
        s.W=W; s.R0={n:W[n][:3,:3] for n in s.n}; s.order=[]
        while len(s.order)<len(s.n): s.order+=[n for n in s.n if n not in s.order and (s.par.get(n) is None or s.par[n] in s.order)]
        s.L={}; s.Q={}
        for n in s.n: p=s.par.get(n); Rp,tp=(W[p][:3,:3],W[p][:3,3]) if p else (np.eye(3),np.zeros(3)); s.L[n]=Rp.T@(W[n][:3,3]-tp); s.Q[n]=Rp.T@W[n][:3,:3]
        s.old=(P,np.array(m['J']).astype(int),np.array(m['W'],float)); s.off=None; s.k=1.
    def ornek(s,a,t):
        """klibin t anında eklemlerin yeni eksenlerdeki dönüş + konumu"""
        nd=s.j['nodes']; T=[(np.array(n['t'],float),np.array(n['r'],float),np.array(n['s'],float)) for n in nd]
        for c in a['ch']:
            ti=c['t']; v=c['v']; i=int(np.clip(np.searchsorted(ti,t)-1,0,max(0,len(ti)-2))); k=min(i+1,len(ti)-1); f=0 if k==i else float(np.clip((t-ti[i])/(ti[k]-ti[i]+1e-9),0,1)); x,y=np.array(v[i],float),np.array(v[k],float); y=-y if c['k']=='rotation' and x@y<0 else y; q=x*(1-f)+y*f; o=list(T[c['b']]); o[{'translation':0,'rotation':1,'scale':2}[c['k']]]=q/np.linalg.norm(q) if c['k']=='rotation' else q; T[c['b']]=tuple(o)
        W={}
        def g(i):
            if i not in W: m=np.eye(4); m[:3,:3]=anim.qm(T[i][1])*T[i][2]; m[:3,3]=T[i][0]; W[i]=(g(nd[i]['p']) if nd[i]['p']>=0 else np.eye(4))@m
            return W[i]
        S=[g(i)@b for i,b in zip(s.J,s.ib)]; R={};X={}; g_=lambda n,m:np.linalg.norm(n-m)
        if s.off is None: w_={n:M[:3,:3]@pb+M[:3,3] for n,M,pb in zip(s.n,S,s.pb)}; s.k=float(np.median([g_(w_[a_],w_[b_])/g_(s.W[a_][:3,3],s.W[b_][:3,3]) for a_,b_ in s.par.items() if g_(s.W[a_][:3,3],s.W[b_][:3,3])>.05]))
        k=s.k
        for n,M,Rb,pb in zip(s.n,S,s.Rb,s.pb): u,_,v=np.linalg.svd(M[:3,:3]); R[n]=u@v@Rb; X[n]=(M[:3,:3]@pb+M[:3,3])/k
        if s.off is None: P,J,w=s.old; Y=sum(w[:,q:q+1]*(np.einsum('nij,nj->ni',np.array(S)[J[:,q],:3,:3],P)+np.array(S)[J[:,q],:3,3]) for q in range(4))/k; Y/=w.sum(1,keepdims=True); s.off=np.array([0,Y[:,1].min(),0]); say('eski duruş',Y.min(0).round(2),Y.max(0).round(2))
        return R,{n:x-s.off for n,x in X.items()}
    def klip(s,ad,fps=24,gec=(),yeni=None,hiz=1.):
        """gec: gövdeden geç gelen kemikler (kuyruk): [(ad, gecikme sn, büyütme)]"""
        a=next(x for x in s.j['anim'] if x['n']==ad); d=max(c['t'][-1] for c in a['ch']); n=max(2,int(round(d*fps))+1); t=np.linspace(0,d,n); LQ=[];p=[]
        for x in t:
            R,T=s.ornek(a,x); LQ.append({b:(R[s.par[b]].T if b in s.par else np.eye(3))@R[b] for b in s.n}); p.append(T['pelvis'])
        dongu=ad in('Idle','Walk','Run'); G={g[0]:g for g in gec}; q={}
        for b in s.n:
            m=np.stack([l[b] for l in LQ])
            if b in G:
                k=int(round(G[b][1]*fps)); ix=(np.arange(n)-k)%(n-1) if dongu else np.clip(np.arange(n)-k,0,n-1); m=m[ix]; o=anim.mq(m); o*=np.sign(o@o[0])[:,None]; mu=o.mean(0); mu/=np.linalg.norm(mu); o=mu+(o-mu)*G[b][2]; q[b]=o/np.linalg.norm(o,axis=1,keepdims=True)
            else: q[b]=anim.mq(m)
            for i in range(1,n):
                if q[b][i]@q[b][i-1]<0: q[b][i]*=-1
        return dict(name=yeni or ad,t=t/hiz,q=q,p=np.array(p))
    def poz(s,c,i): return {b:anim.qm(v[min(i,len(v)-1)]) for b,v in c['q'].items()},c['p'][i].copy()
    def kur(s,ad,d,f,fps=30):
        """f(t 0-1) → (L,pp)"""
        n=int(d*fps)+1; t=np.linspace(0,1,n); K=[f(x) for x in t]; q={b:anim.mq(np.stack([k[0][b] for k in K])) for b in s.n}
        for v in q.values():
            for i in range(1,n):
                if v[i]@v[i-1]<0: v[i]*=-1
        return dict(name=ad,t=t*d,q=q,p=np.stack([k[1] for k in K]))
    def bas(s,L,pp,ust,alt,ayak,X,Ra):
        """ayağı X noktasına, Ra dönüşüne bas (iki kemik çözümü; dizin büküldüğü yön korunur)"""
        R,T=s.fk(L,pp); h,k,f=T[ust],T[alt],T[ayak]; a,b=np.linalg.norm(k-h),np.linalg.norm(f-k); e=X-h; d=np.clip(np.linalg.norm(e),abs(a-b)+.01,(a+b)*.995); e=e/np.linalg.norm(e); u=(k-h)-e*((k-h)@e); u/=np.linalg.norm(u)+1e-9; c=(a*a+d*d-b*b)/(2*a*d); K=h+e*a*c+u*a*np.sqrt(max(0,1-c*c))
        s.rot(L,pp,ust,anim.ali(k-h,K-h)); R,T=s.fk(L,pp); s.rot(L,pp,alt,anim.ali(T[ayak]-T[alt],h+e*d-T[alt])); R,T=s.fk(L,pp); L[ayak]=R[alt].T@Ra
class Dort(Boss):
    def apose(s):
        for p in s.P: p['V0']=p['V']
        s.W0=s.W
# ---------- uzaklık alanı parçaları: (kemik, işlev, yumuşaklık)
def kap(b,a,c,r0,r1=None,k=.04,sx=1.):
    """a→c arası, uçları r0/r1 yuvarlak kas; sx: yanlara basıklık"""
    a,c=np.array(a,float),np.array(c,float); r1=r0 if r1 is None else r1; e=c-a; L=max(e@e,1e-9); S=np.array([1/sx,1,1])
    def f(P): t=np.clip((P-a)@e/L,0,1); return (np.linalg.norm((P-a-t[:,None]*e)*S,axis=1)-(r0+(r1-r0)*t))*min(sx,1.)
    return b,f,k
def elp(b,c,r,k=.04):
    c,r=np.array(c,float),np.array(r,float)
    def f(P): q=(P-c)/r; m=np.linalg.norm(q,axis=1); return m*(m-1)/np.maximum(np.linalg.norm(q/r,axis=1),1e-6)
    return b,f,k
def ay(L):
    """sağ eş: x aynalı, _L → _R"""
    return L+[(b.replace('_L','_R'),(lambda f:lambda P:f(P*[-1,1,1]))(f),k) for b,f,k in L]
def birlestir(L,P,oy=()):
    d=np.full(len(P),9.)
    for b,f,k in L: e=f(P); h=np.clip(.5+.5*(d-e)/k,0,1); d=np.where(d>8,e,d*(1-h)+e*h-k*h*(1-h))
    for b,f,k in oy: e=-f(P); h=np.clip(.5+.5*(e-d)/k,0,1); d=d*(1-h)+e*h+k*h*(1-h)
    return d
def ag(L,names,vox,oy=(),lim=None,sig=.03,it=2,mer=(0,0,0),yar=1.6):
    """parçalar → ağ + kemik ağırlığı"""
    P=np.random.default_rng(1).uniform(-yar,yar,(400000,3))+np.array(mer); I=P[birlestir(L,P)<.02]; lo,hi=I.min(0)-.06,I.max(0)+.06
    if lim is not None: lo=np.maximum(lo,lim[0]); hi=np.minimum(hi,lim[1])
    n=np.ceil((hi-lo)/vox).astype(int)+1; G=np.stack(np.meshgrid(*[lo[i]+np.arange(n[i])*vox for i in range(3)],indexing='ij'),-1).reshape(-1,3); D=np.concatenate([birlestir(L,g,oy) for g in np.array_split(G,16)]).reshape(n); V,F,_,_=marching_cubes(np.pad(D,1,constant_values=.05),0.); V=(V-1)*vox+lo
    nn=np.cross(V[F[:,1]]-V[F[:,0]],V[F[:,2]]-V[F[:,0]]); F=F if (nn*V[F].mean(1)).sum()-(nn.sum(0)*V.mean(0)).sum()>0 else F[:,::-1]; F=[tuple(f) for f in F.tolist()]; V=smooth(V,F,it)
    d=np.full((len(V),len(names)),9.)
    for b,f,k in L: i=names.index(b); d[:,i]=np.minimum(d[:,i],f(V))
    w=np.exp(-(d-d.min(1,keepdims=True))/sig); w[w<.03]=0; w=smooth(w/w.sum(1,keepdims=True),F,3); return V,F,w/w.sum(1,keepdims=True)
def tutam(pts,yon,nrm,L,r,seed=3,seg=3,kab=.35):
    """kürk tutamı: yön boyunca yatan, ucu sivri üç köşeli tel demeti"""
    R=np.random.default_rng(seed); O=[]; L=np.broadcast_to(L,len(pts)); r=np.broadcast_to(r,len(pts))
    for p,y,n,l,q in zip(pts,yon,nrm,L,r):
        l=l*R.uniform(.7,1.35); y=y+R.normal(0,.16,3); y/=np.linalg.norm(y); P=np.array([p-n*.012+n*l*kab*np.sin(t*2.6)+y*l*t for t in np.linspace(0,1,seg)]); O.append(tube(P,q*np.array([.9,.85,.05] if seg==3 else [.8,1,.6,.05]),3,False))
    return join(O)
def postmalz(kok,uc,yon,sik=1.,kab=1.,alt=None,seed=0):
    """yatık kürk yüzeyi; yon(P)->(n,3) akış"""
    def g(P,N):
        y=yon(P); y/=np.maximum(np.linalg.norm(y,axis=1,keepdims=True),1e-6); f=lambda s,o:s*(P-(P*y).sum(1,keepdims=True)*y*(1-o))  # akış boyunca uzatılmış desen
        w=fbm(P*7,3,seed+4)[:,None]*.05; P1=f(34*sik,.16)+w*20; b=ss(-.42,.42,fbm(P1,2,seed+1)); t=fbm(f(150*sik,.09)+w*60,3,seed+2); m=fbm(P*5,3,seed+3)
        c=mix(hx(kok),hx(uc),b*.45+ss(-.3,.4,t)*.45); c=c*(.75+.35*ss(-.4,.4,m))[:,None]
        if alt is not None: c=alt(P,N,c,b,m)
        return dict(mac=(b-.5)*.012*kab,mic=t*.0042*kab,c=c,r=.86-.1*b,m=0,cav=.45+.55*ss(.0,.6,b+.5*t))
    return g
