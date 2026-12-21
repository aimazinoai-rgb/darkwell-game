# v25 kahraman: MakeHuman CC0 gövde + kendi kurduğumuz zırh takımları → dokusuz glb. build.py <g> <çıktı.glb>
import bpy
import pickle,sys,json,struct,os,numpy as np
from mathutils.bvhtree import BVHTree
from mathutils import Vector
H=os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0,H); from skel import skel,glb
g,out=sys.argv[1:3]; V,VT,F,FT,G,WS,names,P=pickle.load(open(f'{H}/fit_{g}.pkl','rb')); NI={n:i for i,n in enumerate(names)}; rng=np.random.default_rng(5); FEM=g=='f'
fb=[i for i,k in enumerate(G) if k=='body']; dom=WS.argmax(1); dn=np.array(names)[dom]
def reg(n):
    if n in('Head','neck_01'): return 'head'
    if n.startswith(('hand','thumb','index','middle','ring','pinky')): return 'hand'
    if n.startswith(('upperarm','lowerarm')): return 'arm'
    if n.startswith(('thigh','calf')): return 'leg'
    if n.startswith(('foot','ball')): return 'foot'
    return 'torso'
VR=np.array([reg(n) for n in dn]); FR=np.array([max(set(r:=[VR[v] for v in F[i]]),key=r.count) for i in range(len(F))])
def bvh(fs): return BVHTree.FromPolygons([tuple(v) for v in V],[F[i] for i in fs])
B=bvh(fb); BT=bvh([i for i in fb if FR[i] in('torso',)]); BH=bvh([i for i in fb if FR[i]=='head']); BL=bvh([i for i in fb if FR[i]in('leg','foot')])
BR=bvh([i for i in fb if FR[i] in('torso','head','leg')])
# gövde normalleri
VN=np.zeros_like(V)
for i in fb:
    q=V[F[i]]; n=np.cross(q[2]-q[0],q[3 if len(q)>3 else 1]-q[1]); VN[F[i]]+=n
VN/=np.maximum(np.linalg.norm(VN,axis=1,keepdims=True),1e-9)
PARTS={}   # ad -> {mat: [verts,uv,w,nrm,faces]}
def put(part,mat,vs,uv,w,fs,nr=None):
    d=PARTS.setdefault(part,{}).setdefault(mat,[[],[],[],[],[],0]); k=d[5]; vs=np.asarray(vs,float); fs=np.asarray(fs,int)
    if nr is None: nr=normals(vs,fs)
    d[0].append(vs);d[1].append(np.asarray(uv,float));d[2].append(np.asarray(w,float));d[3].append(nr);d[4].append(fs+k);d[5]+=len(vs)
def normals(vs,fs):
    n=np.zeros_like(vs); a,b,c=vs[fs[:,0]],vs[fs[:,1]],vs[fs[:,2]]; f=np.cross(b-a,c-a); [np.add.at(n,fs[:,k],f) for k in range(3)]
    key=np.round(vs*2e4).astype(np.int64); _,inv=np.unique(key,axis=0,return_inverse=True); inv=inv.ravel(); m=np.zeros((inv.max()+1,3)); np.add.at(m,inv,n); n=m[inv]; return n/np.maximum(np.linalg.norm(n,axis=1,keepdims=True),1e-12)
def wauto(ps,tree=None):
    o=np.zeros((len(ps),len(names)));
    for i,p in enumerate(ps):
        c,_,fi,_=B.find_nearest(Vector(p)); vs=F[fb[fi]]; d=1/(np.linalg.norm(V[vs]-np.array(c),axis=1)+1e-4); o[i]=(WS[vs]*d[:,None]).sum(0)/d.sum()
    return o
def wb(ps,**k): o=np.zeros((len(ps),len(names))); [o.__setitem__((slice(None),NI[n]),v) for n,v in k.items()]; return o
def lerp(a,b,t): return a+(b-a)*t
def ss(a,b,x): t=np.clip((x-a)/(b-a),0,1); return t*t*(3-2*t)
def tris(q): q=np.asarray(q); return np.concatenate([q[:,[0,1,2]],q[:,[0,2,3]]])
def grid(m,n,keep=None,closed=True):
    c=n if closed else n-1; q=[]
    for i in range(m-1):
        for j in range(c):
            if keep is None or keep[i,j]: q.append((i*(n+closed)+j,i*(n+closed)+j+1,(i+1)*(n+closed)+j+1,(i+1)*(n+closed)+j))
    return q
def rays(path,ref,n,tree,fall,a0=0,a1=2*np.pi,closed=True,far=False,blur=2):
    """yol üzerindeki halkalardan gövdeye ışın: yarıçap ızgarası + yönler"""
    path=np.asarray(path,float); m=len(path); T=np.gradient(path,axis=0) if m>1 else np.array([[0,1,0]]); T[np.linalg.norm(T,axis=1)<1e-7]=[0,1,0]; T/=np.linalg.norm(T,axis=1,keepdims=True); R=np.zeros((m,n)); D=np.zeros((m,n,3)); an=a0+(a1-a0)*np.arange(n)/(n if closed else n-1); fall=np.broadcast_to(np.asarray(fall,float),(m,))
    for i in range(m):
        r=ref-T[i]*(ref@T[i]); r/=np.linalg.norm(r); s=np.cross(T[i],r)
        for j,a in enumerate(an):
            d=np.cos(a)*r+np.sin(a)*s; D[i,j]=d; o=path[i].copy(); h=None
            if far:
                o2=path[i]+d*.6; hit=tree.ray_cast(Vector(o2),Vector(-d),.6); h=None if hit[0] is None else .6-hit[3]
            else:
                hit=tree.ray_cast(Vector(o),Vector(d),.6); h=hit[3] if hit[0] is not None else None
            R[i,j]=fall[i] if h is None else min(h,fall[i]*1.6)
    for _ in range(blur):
        if closed: R=(np.roll(R,1,1)+2*R+np.roll(R,-1,1))/4
        R[1:-1]=(R[:-2]+2*R[1:-1]+R[2:])/4 if m>2 else R[1:-1]
    return path,D,R,an
def surf(path,D,R): return path[:,None,:]+D*R[...,None]
def emit(part,mat,S,closed=True,keep=None,uvs=1.,w=None,rim=0,rimmat='trim',flip=False,vlen=None):
    m,n=S.shape[:2]; X=np.concatenate([S,S[:,:1]],1) if closed else S; k=X.shape[1]
    du=np.linalg.norm(np.diff(X,axis=1),axis=2).mean(0); u=np.concatenate([[0],np.cumsum(du)]); dv=np.linalg.norm(np.diff(X,axis=0),axis=2).mean(1); v=np.concatenate([[0],np.cumsum(dv)])
    if closed and mat!='trim': u=u*max(1,round(u[-1]*uvs))/(u[-1]*uvs)
    uv=np.stack(np.broadcast_arrays(u[None,:],v[:,None]),-1).reshape(-1,2)*uvs; vs=X.reshape(-1,3); q=grid(m,n,keep,closed)
    if not q: return
    f=tris(q); 
    if flip: f=f[:,::-1]
    ww=wauto(vs) if w is None else (w(vs) if callable(w) else w); put(part,mat,vs,uv,ww,f)
    if rim:
        cnt={}
        for a in q:
            for e in zip(a,a[1:]+a[:1]): e=tuple((x//k)*k+((x%k)%n if closed else x%k) for x in e); cnt[e]=1
        bd={a:b for a,b in cnt if (b,a) not in cnt}
        while bd:
            s=next(iter(bd)); L=[s]
            while s in bd: s=bd.pop(s); L.append(s)
            pl=X.reshape(-1,3)[L]; wl=ww[L]
            if len(pl)>2: tube(part,rimmat,pl,rim,wl)
def tube(part,mat,pl,r,w,sides=6,taper=None,uvs=4.,flat=1.):
    pl=np.asarray(pl,float); m=len(pl); cl=np.linalg.norm(pl[0]-pl[-1])<1e-6; T=np.gradient(pl,axis=0)
    if cl: T[0]=T[-1]=pl[1]-pl[-2]
    T/=np.maximum(np.linalg.norm(T,axis=1,keepdims=True),1e-9); N=np.cross(T,[.123,.98,.21]); N/=np.maximum(np.linalg.norm(N,axis=1,keepdims=True),1e-9); Bn=np.cross(T,N); a=np.arange(sides+1)/sides*2*np.pi
    rr=np.full(m,r) if taper is None else r*np.asarray(taper); S=pl[:,None]+(np.cos(a)[None,:,None]*N[:,None]+np.sin(a)[None,:,None]*Bn[:,None]*flat)*rr[:,None,None]
    L=np.concatenate([[0],np.cumsum(np.linalg.norm(np.diff(pl,axis=0),axis=1))]); uv=np.stack(np.broadcast_arrays((a/6.283*r*6)[None],L[:,None]),-1).reshape(-1,2)*uvs; k=sides+1
    f=tris([(i*k+j,i*k+j+1,(i+1)*k+j+1,(i+1)*k+j) for i in range(m-1) for j in range(sides)]); w=np.repeat(np.asarray(w),k,0) if np.ndim(w)==2 else w(S.reshape(-1,3)); put(part,mat,S.reshape(-1,3),uv,w,f)
def shell(part,mat,mask,off,uvs,smooth=0,noise=0):
    fs=[i for i in fb if mask(i)]; ids=sorted({v for i in fs for v in F[i]}); mp={v:k for k,v in enumerate(ids)}; vs=V[ids]+VN[ids]*off; nb=[set() for _ in ids]
    ec={}
    for i in fs:
        q=[mp[v] for v in F[i]]
        for a,b in zip(q,q[1:]+q[:1]): nb[a].add(b); nb[b].add(a); e=(min(a,b),max(a,b)); ec[e]=ec.get(e,0)+1
    bd=np.zeros(len(ids),bool); [bd.__setitem__(list(e),True) for e,c in ec.items() if c==1]
    for _ in range(smooth):
        nv=np.array([vs[list(s)].mean(0) for s in nb]); vs=np.where(bd[:,None],vs,vs*.4+nv*.6)
    if smooth:  # gövdenin içine girmesin
        for k in range(len(vs)):
            c,n,_,d=B.find_nearest(Vector(vs[k])); s=(Vector(vs[k])-c).dot(n)
            if s<off: vs[k]=np.array(c+n*off)
    if noise: vs=vs+VN[ids]*(noise*np.sin(vs[:,1]*70+vs[:,0]*31+3*np.sin(vs[:,2]*40))[:,None])
    # UV dikişlerinde köşe çoğalt
    key={};Vo=[];U=[];W=[];Q=[]
    for i in fs:
        q=[]
        for v,t in zip(F[i],FT[i]):
            if (v,t) not in key: key[(v,t)]=len(Vo); Vo.append(vs[mp[v]]); U.append(VT[t]); W.append(WS[v])
            q.append(key[(v,t)])
        Q+= [(q[k],) + (q[(k+1)%4],q[(k+2)%4]) for k in ((0,2) if len(q)==4 else (0,))] if len(q)==4 else [tuple(q)]
    put(part,mat,Vo,np.array(U)*uvs*[1,-1]+[0,1 if uvs==1 else 0],W,Q)
J=P; up=np.array([0,1.,0]); fwd=np.array([0,0,1.]); hd=J['Head']; top=V[:13380][VR[:13380]=='head'][:,1].max(); eyeL=V[[v for i,k in enumerate(G) if k=='helper-l-eye' for v in F[i]]].mean(0); eyeR=eyeL*[-1,1,1]
SH=J['upperarm_l'][1]; WA=J['spine_01'][1]; HP=J['thigh_l'][1]; KN=J['calf_l'][1]; sw=J['upperarm_l'][0]
# ---- ten
masks={'head':'Skin_Head','torso':'Skin_Torso','arm':'Skin_Arms','hand':'Skin_Hands','leg':'Skin_Legs','foot':'Skin_Feet'}
for r,n in masks.items(): shell(n,'Skin',lambda i,r=r: FR[i]==r,0,1)
for s,k in(('l','helper-l-eye'),('r','helper-r-eye')):
    fs=[i for i,x in enumerate(G) if x==k]; ids=sorted({v for i in fs for v in F[i]}); mp={v:a for a,v in enumerate(ids)}; vs=V[ids]; c=(vs.min(0)+vs.max(0))/2; R=(vs.max(0)-vs.min(0)).max()/2; uv=np.stack([.5+(vs[:,0]-c[0])/R/2,.5-(vs[:,1]-c[1])/R/2],1); q=[[mp[v] for v in F[i]] for i in fs]; put('Eyes','Eyes',vs,uv,wb(vs,Head=1),tris([x for x in q if len(x)==4]))
# ---- yardımcılar
def seg(a,b,t0,t1,m): t=np.linspace(t0,t1,m); return J[a]+(J[b]-J[a])*t[:,None]
def sides(fn): [fn(s,1 if s=='l' else -1) for s in 'lr']
def limb(part,mat,a,b,t0,t1,m,off,n=16,ref=up,rim=0,uvs=3.,flare=(0,0),keep=None,fall=.07,w=None,rimmat='trim',bulge=0):
    p,D,R,an=rays(seg(a,b,t0,t1,m),ref,n,B,fall); t=np.linspace(0,1,m); R=R+off+flare[0]*(1-t[:,None])**3+flare[1]*t[:,None]**3+bulge*np.sin(np.pi*t)[:,None]
    k=None if keep is None else np.array([[keep(t[i],((an[j]+np.pi)%(2*np.pi))-np.pi) for j in range(n)] for i in range(m)]); emit(part,mat,surf(p,D,R),True,k,uvs,w,rim,rimmat)
def torso(y0,y1,m,n=36,blur=3,tree=None):
    ys=np.linspace(y0,y1,m); c=np.stack([0*ys,ys,np.interp(ys,[HP,WA,J['spine_03'][1],J['neck_01'][1]],[J['pelvis'][2]+.02,J['spine_01'][2]+.02,J['spine_03'][2]+.02,J['neck_01'][2]+.02])],1); return rays(c,fwd,n,tree or BT,np.interp(ys,[HP,SH-.08,SH],[.16,.17,.15]),blur=blur)
A=lambda an: ((an+np.pi)%(2*np.pi))-np.pi
def wskirt(vs):
    o=np.zeros((len(vs),len(names))); h=ss(WA,HP-.18,vs[:,1]); l=ss(-.09,.09,vs[:,0]); kk=ss(KN+.05,KN-.25,vs[:,1])*.55; leg=.8*h
    o[:,NI['pelvis']]=1-leg; o[:,NI['thigh_l']]=leg*l*(1-kk); o[:,NI['thigh_r']]=leg*(1-l)*(1-kk); o[:,NI['calf_l']]=leg*l*kk; o[:,NI['calf_r']]=leg*(1-l)*kk; return o
def ringy(part,mat,y0,y1,m,off0,off1,n=36,fold=0,fn=9,keep=None,rim=0,uvs=3.,w=None,rimmat='trim',rag=0,ell=None):
    """bele oturan, aşağı açılan halka (etek/fauld/cübbe)"""
    p,D,R,an=torso(max(y0,HP+.06),max(y0,HP+.06)-.001,2,n); r0=R[0]; ys=np.linspace(y0,y1,m); t=np.linspace(0,1,m)[:,None]; a=A(an)[None]; base=np.zeros((m,n)); cz0=p[0,2]
    for i_ in range(m):
        for j_ in range(n):
            d_=np.array([np.sin(a[0,j_]),0,np.cos(a[0,j_])]); h_=BR.ray_cast(Vector(np.array([0,max(ys[i_],KN+.1),cz0])+d_*.5),Vector(-d_),.5); base[i_,j_]=0 if h_[0] is None else .5-h_[3]
    for _ in range(3): base=np.maximum(base,(np.roll(base,1,1)+np.roll(base,-1,1))/2)
    base=np.maximum.accumulate(base,0)
    ph=np.sin(a*fn+.6)*.6+np.sin(a*(fn*1.7//1)+2.)*.4; R=r0[None]+off0+(off1-off0)*t**.85+fold*t*ph; R=np.maximum(R,base+off0*.9+fold*t*(ph+1)*.6)
    if rag: ys=ys[:,None]-(np.linspace(0,1,m)**4)[:,None]*rag*rng.random(n)[None]
    else: ys=np.repeat(ys[:,None],n,1)
    S=np.stack([np.sin(a)*R*(1.02 if ell is None else ell),ys,p[0,2]+np.cos(a)*R],-1); S=S[:, ::1]
    k=None if keep is None else np.array([[keep(t[i,0],a[0,j]) for j in range(n)] for i in range(m)]); emit(part,mat,S,True,k,uvs,w or wskirt,rim,rimmat,flip=True)
def strap(part,y,off,h,mat='Leather',n=36,tilt=0):
    p,D,R,an=torso(y-h/2,y+h/2,3,n); R=R.mean(0,keepdims=True)+off+np.array([[-.002],[.003],[-.002]]); S=surf(p,D,R); S[...,1]+=np.sin(an)[None]*tilt; emit(part,mat,S,uvs=5.,flip=False)
def buckle(part,c,s,w,mat='trim'):
    c=np.asarray(c); q=np.array([[-1,-1,0],[1,-1,0],[1,1,0],[-1,1,0],[-1,-1,0]])*np.array([s,s*.8,0]); tube(part,mat,c+q,s*.22,w(np.zeros((5,3))) if callable(w) else np.repeat(w,5,0))
def spike(part,mat,c,d,L,r,w,bend=None,m=6,sides=7,ring=False):
    d=np.asarray(d,float); d/=np.linalg.norm(d); t=np.linspace(0,1,m); b=np.zeros(3) if bend is None else np.asarray(bend,float); pl=np.asarray(c)+d*L*t[:,None]+b*(t[:,None]**2)*L; tp=(1-t)**.8*(1+(.08*(np.arange(m)%2) if ring else 0)); tp[-1]=.02; tube(part,mat,pl,r,np.repeat(w,m,0),sides,tp)
def front(y,x=0,extra=0,tree=None): h=(tree or B).ray_cast(Vector((x,y,.6)),Vector((0,0,-1)),1.); return np.array([x,y,(h[0].z if h[0] else .12)+extra])
ONE=lambda **k: wb(np.zeros((1,3)),**k)
arm=lambda n: lambda i: FR[i]=='arm' or (n and FR[i]=='hand')
# ==== PLAKA ====
def plate():
    b='Body_plate'
    shell(b,'Chain',lambda i: FR[i]=='torso' or (FR[i]=='head' and V[F[i]][:,1].max()<hd[1]-.035),.008,14,3)
    y0,y1=WA+.005,SH+.03; p,D,R,an=torso(y0,y1,12); a=A(an)[None]; t=np.linspace(0,1,12)[:,None]
    R=R+.022+.014*np.exp(-(a/.16)**2)*np.sin(np.pi*np.clip(t*1.1,0,1))+.016*(1-t)**6
    if not FEM: R+=.012*np.exp(-((np.abs(a)-.5)/.35)**2)*np.exp(-((t-.68)/.2)**2)
    arm_t=(SH-.10-y0)/(y1-y0); k=np.array([[not(t[i,0]>arm_t-.02 and .85+.0*i<abs(a[0,j]+.0873)<2.25) and not (t[i,0]>.93 and abs(a[0,j])<.5) for j in range(len(an))] for i in range(12)]); emit(b,'Steel',surf(p,D,R),True,k,2.2,None,.0065)
    for s in(-1,1): # göğüs plakası kabartma şeritleri
        L=[front(y0+(y1-y0)*q,s*x,.026) for q,x in((.12,.03),(.3,.055),(.5,.085),(.68,.115),(.8,.13))]; tube(b,'trim',L,.005,wauto(L))
    for i in range(3): ringy(b,'Steel',WA+.02-.045*i,WA-.045-.05*i,3,.024+.010*i,.045+.017*i,rim=.005,uvs=2.2)
    strap(b,WA+.015,.034,.045); buckle(b,front(WA+.015,0,.05),.026,ONE(spine_01=1))
    n=20; p,D,R,an=rays(np.stack([[0,y,J['neck_01'][2]+.015+(y-SH)*.15] for y in np.linspace(SH+.005,hd[1]-.045,5)]),fwd,n,B,.09); R=np.minimum(R,.13)+.018+np.array([.022,.008,.002,.004,.012])[:,None]; emit(b,'Steel',surf(p,D,R),True,None,2.2,lambda v: wb(v,spine_03=.75,neck_01=.25),.006)
    def ar(s,sg):
        q='Arms_plate'; U,L,Hn='upperarm_'+s,'lowerarm_'+s,'hand_'+s
        limb(q,'Steel',U,L,.38,.86,5,.014,rim=.0045,flare=(.006,.004),uvs=2.2); limb(q,'Steel',U,L,.90,1.0,3,.022,rim=.004,uvs=2.2,bulge=.008,w=lambda v: wb(v,**{U:.55,L:.45}))
        c=J[L]+np.array([0,0,-.045]); spike(q,'Steel',c,[0,0,-1],.05,.024,ONE(**{U:.5,L:.5}))
        limb(q,'Steel',L,Hn,.06,.98,7,.012,rim=.005,flare=(.014,.016),uvs=2.2); limb(q,'trim',L,Hn,.42,.5,2,.017,uvs=6.)
        M='middle_01_'+s
        for i in range(3): limb(q,'Steel',Hn,M,.05+.33*i,.42+.33*i,3,.010-.001*i,n=14,rim=.003,uvs=2.2,fall=.05,keep=lambda t,a: abs(a)<1.5)
    sides(ar); shell('Arms_plate','Chain',arm(0),.007,14,2); shell('Arms_plate','Leather',lambda i: FR[i]=='hand',.0035,6)
    def pau(s,sg,part,big):
        U=f'upperarm_{s}'; c=J[U]
        for i in range(4 if big else 3):
            x0,x1=-.075+.052*i,.004+.052*i; m=5; n=17; r=np.array([.092,.104,.108,.106,.100])+(.022 if big else .008)-.009*i; an=np.linspace(-2.05,2.05,n); xs=np.linspace(x0,x1,m)
            lift=.018*np.sin(np.pi*np.linspace(.2,1,m)); S=np.stack([np.repeat((c[0]+sg*xs)[:,None],n,1)+sg*.01*np.cos(an)[None],c[1]-.012+(r+lift)[:,None]*np.cos(an)[None]*(1.06 if big else .98),c[2]+.008+r[:,None]*np.sin(an)[None]*1.02],-1)
            emit(part,'Steel',S,False,None,2.2,lambda v,i=i: wb(v,**{U:.35+.15*i,'clavicle_'+s:.65-.15*i}),.0055 if not big else .008,flip=sg<0)
        if big:
            for k,(a,l) in enumerate(((-.55,.10),(0,.14),(.55,.10))): spike(part,'trim',c+np.array([sg*.02,.115*np.cos(a),.115*np.sin(a)]),[sg*.45,np.cos(a),np.sin(a)],l,.017,ONE(**{U:.4,'clavicle_'+s:.6}),bend=[-sg*.35,.1,0])
            tube(part,'trim',[c+np.array([-sg*.06,.10*np.cos(a)+.03,.115*np.sin(a)]) for a in np.linspace(-1.2,1.2,9)],.011,np.repeat(ONE(**{'clavicle_'+s:.7,'spine_03':.3}),9,0))
    sides(lambda s,sg: pau(s,sg,'Pauldron_plate',0)); sides(lambda s,sg: pau(s,sg,'PauldronBig_plate',1))
    def lg(s,sg):
        q='Legs_plate'; T,C,Fo='thigh_'+s,'calf_'+s,'foot_'+s
        limb(q,'Steel',T,C,.22,.9,7,.014,ref=fwd,rim=.005,flare=(.008,.004),uvs=2.2,keep=lambda t,a: abs(a)<2.3,fall=.1)
        limb(q,'Steel',T,C,.92,1.06,4,.02,ref=fwd,rim=.0045,uvs=2.2,bulge=.014,keep=lambda t,a: abs(a)<1.7,w=lambda v: wb(v,**{T:.5,C:.5})); spike(q,'Steel',J[C]+np.array([0,.0,.07]),[0,.15,1],.045,.022,ONE(**{T:.5,C:.5}))
        limb('Feet_plate','Steel',C,Fo,.1,.95,8,.014,ref=fwd,rim=.005,flare=(.014,.008),uvs=2.2); limb('Feet_plate','trim',C,Fo,.2,.24,2,.02,ref=fwd,uvs=6.)
        boot('Feet_plate',s,'Steel',.012,lames=4)
        th=J[T]; 
        p,D,R,an=rays(seg(T,C,-.02,.42,5),fwd,18,B,.11); a=A(an+.0); k=np.array([[abs(((a[j]-sg*.35)+np.pi)%(2*np.pi)-np.pi)<.95 for j in range(18)]]*5); emit('Body_plate','Steel',surf(p,D,R+.036+np.linspace(0,.018,5)[:,None]),True,k,2.2,lambda v: wb(v,**{T:.72,'pelvis':.28}),.006)
    sides(lg); shell('Legs_plate','Chain',lambda i: FR[i]=='leg',.007,14,3)
def boot(part,s,mat,off,lames=0,sole=True):
    f,b=J['foot_'+s],J['ball_'+s]; fx=f[0]; ids=[v for v in range(13380) if VR[v]=='foot' and (V[v,0]>0)==(fx>0)]; fv=V[ids]; z0,z1=fv[:,2].min(),fv[:,2].max(); m=11; zs=np.concatenate([np.linspace(z0-.006,f[2]+.03,4),np.linspace(f[2]+.06,z1+.008,m-4)]); n=16; an=np.arange(n)/n*2*np.pi; S=np.zeros((m,n,3))
    for i,z in enumerate(zs):
        q=fv[np.abs(fv[:,2]-np.clip(z,z0+.012,z1-.012))<.02]; x0,x1,yt=q[:,0].min(),q[:,0].max(),np.percentile(q[:,1],98); yt=min(yt,f[1]+.035); cx,rx=(x0+x1)/2,(x1-x0)/2+off; e=1 if 0<i<m-1 else .55; yb=-.004; h=(yt+off-yb)*(1 if 0<i<m-1 else .7)
        cs,sn=np.cos(an),np.sin(an); S[i]=np.stack([cx+rx*e*np.sign(sn)*np.abs(sn)**.75,yb+h*np.where(cs>0,.42+.58*np.abs(cs)**.85,.42-.42*np.abs(cs)**.45),np.full(n,z)],1)
    w=wauto(S.reshape(-1,3)); w=np.concatenate([S.reshape(m,n,3),S[:,:1]],1).reshape(-1,3); emit(part,mat,S,True,None,3.,wauto,0,flip=False)
    for e,fl in((0,1),(m-1,0)): c=S[e].mean(0); vs=np.vstack([S[e],c]); f_=np.array([(j,(j+1)%n,n) for j in range(n)]); put(part,mat,vs,vs[:,[0,1]]*3,wauto(vs),f_[:,::-1] if fl else f_)
    if lames:
        for i in range(4,m-1): r=S[i][np.r_[12:16,0:5]]; tube(part,'trim',r+[0,.002,0],.0035,wauto(r))
# ==== DERİ ====
def leather():
    b='Body_leather'; shell(b,'Cloth',lambda i: FR[i]=='torso' or (FR[i]=='head' and V[F[i]][:,1].max()<hd[1]-.05),.007,5,4)
    y0,y1=WA-.01,SH+.02; p,D,R,an=torso(y0,y1,11); a=A(an)[None]; t=np.linspace(0,1,11)[:,None]; arm_t=(SH-.10-y0)/(y1-y0); R=R+.016+.004*np.sin(t*40)*0
    k=np.array([[not(t[i,0]>arm_t and .95<abs(a[0,j]+.0873)<2.2) and not (abs(a[0,j]+.0873)<.10+.45*max(0,t[i,0]-.55)) for j in range(len(an))] for i in range(11)]); emit(b,'Leather',surf(p,D,R),True,k,3.,None,.0045,'Leather')
    for q in(.18,.36,.54): y=y0+(y1-y0)*q; tube(b,'trim',[front(y,x,.018) for x in np.linspace(-.05,.05,5)],.0035,wauto([front(y,x) for x in np.linspace(-.05,.05,5)])); [spike(b,'trim',front(y,s*.055,.014),[0,0,1],.01,.008,wauto([front(y,s*.055)])) for s in(-1,1)]
    strap(b,WA+.01,.026,.05); strap(b,WA-.045,.034,.03); buckle(b,front(WA+.01,0,.04),.024,ONE(spine_01=1))
    # çapraz kemer
    L=np.array([[lerp(-sw*.62,sw*.75,q),lerp(SH+.02,WA+.02,q),0] for q in np.linspace(0,1,12)]); fr=np.array([front(y,x,.026,BT) for x,y,_ in L]); fr[0]=fr[1]+[-.012,.03,-.04]; n=np.array([.02,.022,0]); S=np.stack([fr-n,fr+[0,0,.004],fr+n],1); emit(b,'Leather',S,False,None,5.,None,0,flip=False); 
    for sd in(1,-1): # kese ve şişe
        c=np.array([sd*.145,WA-.06,.075]); S=np.stack([[c+np.array([np.cos(q)*r*.9,h,np.sin(q)*r*.6]) for q in np.arange(10)/10*6.283] for r,h in((.004,-.05),(.034,-.045),(.04,-.01),(.034,.018),(.012,.03),(.004,.03))]); emit(b,'Leather',S,uvs=6.,w=lambda v: wb(v,pelvis=.8,thigh_l=.1,thigh_r=.1),flip=True)
    for i,(ln,o) in enumerate(((.17,.03),(.27,.022))): ringy(b,'Leather',WA-.03,WA-.03-ln,5,o,o+.05,keep=lambda t,a,i=i: not(t>.15 and (int((a+3.2)*4.4+i*.5*1)%2 if 0 else abs(((a*5+i*1.57)%3.14159)-1.57)>1.33)),rim=.003,rimmat='Leather',uvs=3.)
    fur(b,'spine_03')
    def ar(s,sg):
        q='Arms_leather'; U,L,Hn='upperarm_'+s,'lowerarm_'+s,'hand_'+s
        limb(q,'Leather',L,Hn,.1,.97,6,.011,rim=.0035,flare=(.008,.012),uvs=3.,rimmat='Leather'); limb(q,'trim',L,Hn,.3,.36,2,.016,uvs=6.); limb(q,'trim',L,Hn,.66,.72,2,.017,uvs=6.); limb(q,'Leather',U,L,.55,.68,3,.012,uvs=5.)
        U=f'upperarm_{s}'; c=J[U]
        for part,big in(('Pauldron_leather',0),('PauldronBig_leather',1)):
            for i in range(3):
                x0,x1=-.06+.05*i,.012+.05*i; m=4;n=13; an=np.linspace(-1.7,1.7,n); xs=np.linspace(x0,x1,m); r=np.array([.088,.097,.1,.097])+big*.014-.007*i; S=np.stack([np.repeat((c[0]+sg*xs)[:,None],n,1),c[1]-.012+r[:,None]*np.cos(an)[None],c[2]+.006+r[:,None]*np.sin(an)[None]],-1); emit(part,'Leather' if (i or not big) else 'Steel',S,False,None,3.,lambda v,i=i: wb(v,**{U:.35+.15*i,'clavicle_'+s:.65-.15*i}),.0045,flip=sg<0)
            if big: tuft(part,[c+np.array([-sg*.045+sg*.02*np.cos(q*3),.085+.03*np.sin(q),.07*q]) for q in np.linspace(-1.2,1.2,9)],ONE(**{'clavicle_'+s:.7,'spine_03':.3}),.065)
    sides(ar); shell('Arms_leather','Cloth',arm(0),.008,5,3,.0015); shell('Arms_leather','Leather',lambda i: FR[i]=='hand',.0035,6)
    def lg(s,sg):
        T,C,Fo='thigh_'+s,'calf_'+s,'foot_'+s; limb('Legs_leather','Leather',T,C,.9,1.08,4,.016,ref=fwd,rim=.004,uvs=3.,bulge=.01,keep=lambda t,a: abs(a)<1.8,w=lambda v: wb(v,**{T:.5,C:.5}))
        limb('Feet_leather','Leather',C,Fo,.12,1.02,8,.014,ref=fwd,rim=.005,flare=(.014,0),uvs=3.,rimmat='Leather')
        for q in(.3,.52,.74): limb('Feet_leather','trim',C,Fo,q,q+.035,2,.019,ref=fwd,uvs=6.)
        boot('Feet_leather',s,'Leather',.010)
    sides(lg); shell('Legs_leather','Cloth',lambda i: FR[i]=='leg',.010,5,4,.0015)
def tuft(part,pts,w,L,nper=5):
    for p in pts:
        for _ in range(nper):
            d=rng.normal(size=3)*.6+[0,.25,0]+np.array(p-np.array([p[0]*.6,p[1]-.02,-.01]))*2; d/=np.linalg.norm(d); card(part,'Fur',[p,p+d*L*.5+[0,.004,0],p+d*L+[0,-.022,0]],.022,np.repeat(w,3,0))
def card(part,mat,pl,wd,w,v0=0,v1=1):
    pl=np.asarray(pl,float); m=len(pl); T=np.gradient(pl,axis=0); T/=np.maximum(np.linalg.norm(T,axis=1,keepdims=True),1e-9); ref=pl[0]-np.array([0,hd[1]+.08,hd[2]]) if mat=='Hair' else rng.normal(size=3); N=np.cross(T,ref); N/=np.maximum(np.linalg.norm(N,axis=1,keepdims=True),1e-9); wdt=wd*np.linspace(1,.7,m)[:,None]/2; vs=np.concatenate([pl-N*wdt,pl+N*wdt]); u0=rng.integers(0,4)/4; v=np.linspace(v0,v1,m); uv=np.concatenate([np.stack([np.full(m,u0+.01),v],1),np.stack([np.full(m,u0+.24),v],1)])
    f=tris([(i,i+m,i+m+1,i+1) for i in range(m-1)]); nn=np.tile(np.cross(N,T),(2,1)); s=np.sign((nn*ref).sum(1,keepdims=True)); put(part,mat,vs,uv,np.concatenate([w,w]),f,nn*np.where(s==0,1,s))
def fur(part,bone):
    pts=[]
    for a in np.arange(26)/26*6.283:
        r=np.array([.135,.095]); pts.append(np.array([np.sin(a)*r[0],SH+.035+.018*(-np.cos(a)),J['neck_01'][2]+.012+np.cos(a)*r[1]]))
    tuft(part,pts,ONE(**{bone:.9,'neck_01':.1}),.075,6)
# ==== CÜBBE ====
def robe():
    b='Body_robe'; shell(b,'Cloth',lambda i: FR[i]=='torso' or (FR[i]=='head' and V[F[i]][:,1].max()<hd[1]-.045),.010,5,6,.001)
    ringy(b,'Cloth',WA+.03,.09,14,.014,.17,n=60,fold=.026,fn=9,keep=lambda t,a: not(t>.12 and abs(a)<.13+.12*t),rag=.07,uvs=3.,rim=.004)
    ringy(b,'Cloth2',WA+.03,.34,9,.024,.105,n=60,fold=.012,fn=7,keep=lambda t,a: abs(a)>1.0 or t<.05,rag=.05,uvs=3.,rim=.004) # üst kat
    # ön şerit (tabard)
    m=12; ys=np.linspace(SH-.06,.28,m); S=np.zeros((m,5,3))
    for i,y in enumerate(ys):
        for j,x in enumerate(np.linspace(-1,1,5)): z=front(max(y,WA-.02),x*.05,.022)[2]+max(0,WA-y)*.12; S[i,j]=[x*(.055+.02*i/m),y-(.03*(1-abs(x)) if i==m-1 else 0),z+.006*(1-x*x)]
    emit(b,'Cloth2',S,False,None,4.,lambda v: np.where((v[:,1]>WA)[:,None],wauto(v),wskirt(v)*1.),.003,flip=True)
    strap(b,WA+.02,.026,.06); buckle(b,front(WA+.02,0,.04),.028,ONE(spine_01=1)); L=[np.array([.10*np.cos(q)-.03,WA-.01-.075*np.sin(q),0]) for q in np.linspace(0,3.14,9)]; L=[front(max(p[1],HP-.02),p[0],.042)*[1,0,1]+[0,p[1],0] for p in L]; tube(b,'trim',L,.004,np.repeat(ONE(pelvis=1),9,0))
    n=26; p,D,R,an=rays(np.stack([[0,y,J['neck_01'][2]+.012+(y-SH)*.2] for y in np.linspace(SH-.035,hd[1]-.03,6)]),fwd,n,B,.10); a=A(an)[None]; R=np.minimum(R,.2)+.02+np.array([.012,.012,.008,.006,.014,.03])[:,None]; k=np.array([[not (abs(a[0,j]+.12)<.35+.05*i) for j in range(n)] for i in range(6)]); emit(b,'Cloth2',surf(p,D,R),True,k,4.,lambda v: wb(v,spine_03=.8,neck_01=.2),.003)
    def ar(s,sg):
        q='Arms_robe'; U,L,Hn='upperarm_'+s,'lowerarm_'+s,'hand_'+s; m=8; n=18
        for mat,t0,t1,fl,o in(('Cloth',.0,.92,.085,.014),):
            p,D,R,an=rays(seg(L,Hn,t0-.05,t1,m),up,n,B,.06); t=np.linspace(0,1,m)[:,None]; dn_=np.clip(-np.cos(an),0,1)[None]; S=surf(p,D,R+o+fl*t**1.6*(.25+.75*dn_)+.004*np.sin(an*5)[None]*t); emit(q,mat,S,True,None,4.,lambda v: wb(v,**{L:1}) if 0 else wauto(v)*0+wb(v,**{L:.9,U:.1}),.0032)
        limb(q,'Leather',L,Hn,.35,.96,5,.009,uvs=4.,rim=.003); limb(q,'trim',U,L,.5,.56,2,.017,uvs=6.)
        U=f'upperarm_{s}'; c=J[U]
        for part,big in(('Pauldron_robe',0),('PauldronBig_robe',1)):
            for i in range(2+big):
                x0,x1=-.075+.05*i,.02+.055*i; m=5;n=15; an=np.linspace(-1.9,1.9,n); xs=np.linspace(x0,x1,m); r=np.array([.09,.10,.106,.108,.112])+big*.012-.006*i; S=np.stack([np.repeat((c[0]+sg*xs)[:,None],n,1),c[1]-.012+r[:,None]*np.cos(an)[None]+.02*np.linspace(0,1,m)[:,None]*np.abs(np.cos(an))[None]*big,c[2]+.006+r[:,None]*np.sin(an)[None]],-1); emit(part,'Cloth2' if not big else 'Steel',S,False,None,3.,lambda v,i=i: wb(v,**{U:.35+.15*i,'clavicle_'+s:.65-.15*i}),.0038,flip=sg<0)
            if big: [spike(part,'trim',c+np.array([sg*(.0+.03*k),.105,(k-1)*.045]),[sg*.35,1,(k-1)*.35],.11-.02*abs(k-1),.012,ONE(**{U:.4,'clavicle_'+s:.6}),bend=[sg*.3,0,0]) for k in range(3)]
        limb('Feet_robe','Leather','calf_'+s,'foot_'+s,.45,1.02,6,.012,ref=fwd,rim=.0026,uvs=3.,flare=(.012,0),rimmat='Leather'); boot('Feet_robe',s,'Leather',.009)
    sides(ar); shell('Arms_robe','Cloth',arm(0),.009,5,4,.001); shell('Arms_robe','Leather',lambda i: FR[i]=='hand',.003,6); shell('Legs_robe','Cloth',lambda i: FR[i]=='leg',.009,5,4,.001)
# ==== paçavra (zırhsız) ====
def rag():
    shell('Body_rag','Cloth',lambda i: FR[i]=='torso',.009,5,5,.0015); ringy('Body_rag','Cloth',WA+.0,HP-.12,6,.014,.05,fold=.01,rag=.06,uvs=3.); strap('Body_rag',WA+.005,.022,.035); shell('Legs_rag','Cloth',lambda i: FR[i]=='leg' and V[F[i]][:,1].min()>KN-.22,.010,5,4,.0015)
    shell('Arms_rag','Cloth',lambda i: FR[i]=='arm' and abs(V[F[i]][:,0]).max()<sw+.13,.010,5,2,.0015)
    def fx(s,sg): limb('Feet_rag','Cloth2','calf_'+s,'foot_'+s,.55,1.0,5,.008,ref=fwd,uvs=4.); boot('Feet_rag',s,'Leather',.007); limb('Arms_rag','Cloth2','lowerarm_'+s,'hand_'+s,.45,.95,4,.006,uvs=5.)
    sides(fx)
# ==== başlıklar, pelerin, sınıf nesneleri ====
def heads():
    cz=hd[2]+.022; ye=eyeL[1]; ch=ye-.105
    ys=np.array([ch-.03,ch,ch+.03,ye-.045,ye-.014,ye+.013,ye+.035,ye+.065,ye+.095,top+.004-.012,top+.012]); m=len(ys); n=36; p,D,R,an=rays(np.stack([[0,min(y,top-.03),cz] for y in ys]),fwd,n,BH,.085,far=True,blur=1); a=A(an)[None]; e=1/6.283*0
    p=np.stack([[0,y,cz] for y in ys]); R=np.maximum(R,.0)+.013; R[0]=R[1]*1.04+.004; R[9]=R[8]*.62; R[10]=.004; R+= .012*np.exp(-(a/.14)**2)*(np.array([0,.8,1,1,.8,.6,.5,.3,.2,0,0])[:,None])
    k=np.ones((m,n),bool); ac=a[0]+np.pi/n
    for j in range(n):
        if abs(ac[j])<.95: k[4,j]=False
        if abs(ac[j])<.12: k[1:4,j]=False
    D2=np.stack([np.stack([np.sin(a[0]),0*a[0],np.cos(a[0])],1)]*m); D2=D[0:1].repeat(m,0)*1; D2[...,1]=0; D2/=np.linalg.norm(D2,axis=2,keepdims=True); S=p[:,None]+D2*R[...,None]; W1=lambda v: wb(v,Head=1)
    emit('Head_plate','Steel',S,True,k,2.6,W1,.0042); tube('Head_plate','trim',S[7,np.r_[0:n,0]],.0055,np.repeat(ONE(Head=1),n+1,0)); crest=[S[i,0] for i in range(6,10)]+[S[10,0]]+[S[i,n//2] for i in range(9,3,-1)]; tube('Head_plate','trim',np.array(crest),.0065,np.repeat(ONE(Head=1),len(crest),0))
    def horn(part,sg,base,d,L,r,bend,mat='Bone'): spike(part,mat,base,d,L,r,ONE(Head=1),bend=bend,m=10,sides=9,ring=True)
    for sg in(1,-1):
        horn('Horn_barb',sg,np.array([sg*.082,ye+.06,cz]),[sg*1,.25,.1],.2,.026,[-sg*.25,.75,.25]); horn('Horn_blood',sg,np.array([sg*.06,ye+.085,cz+.03]),[sg*.45,.6,.5],.17,.018,[sg*.1,.6,-.9],'trim')
        for q,(dy,L) in enumerate(((.05,.17),(.075,.15),(.1,.12))): # haçlı: çelik kanat tüyleri
            c=np.array([sg*.092,ye+.02+dy*.5,cz-.01]); pl=c+np.array([sg*.25,.55+.2*q,-.8])/1.05*L*np.linspace(0,1,5)[:,None]; tube('Wing_crus','trim',pl,.016,np.repeat(ONE(Head=1),5,0),6,[.7,1,.9,.6,.05],flat=.3)
        b=np.array([sg*.05,ye+.095,cz-.01]); t=np.linspace(0,1,8)[:,None]; main=b+np.array([sg*.17,.24,-.1])*t+np.array([-sg*.06,.05,.12])*t*t; tube('Antler_druid','Bone',main,.012,np.repeat(ONE(Head=1),8,0),7,np.linspace(1,.12,8))
        for i,d in((2,[sg*.02,.07,.075]),(4,[sg*.06,.05,.05]),(6,[sg*.05,.02,.06])): pl=main[i]+np.array(d)*np.linspace(0,1,4)[:,None]; tube('Antler_druid','Bone',pl,.008,np.repeat(ONE(Head=1),4,0),6,[1,.75,.5,.1])
    # ırk parçaları: elf kulağı, ork dişi
    ear=max(range(13380),key=lambda v: V[v][0] if VR[v]=='head' and abs(V[v][1]-ye)<.05 and V[v][1]>ye-.02 else -9); e0=V[ear]
    for sg in(1,-1):
        c=e0*[sg,1,1]+np.array([-sg*.012,.006,-.002]); t=np.linspace(0,1,7)[:,None]; pl=c+np.array([sg*.030,.062,-.050])*t+np.array([-sg*.004,.012,0])*t*t; k0=len(PARTS.get('Ear_elf',{}).get('Skin',[[]])[0]); tube('Ear_elf','Skin',pl,.021,np.repeat(ONE(Head=1),7,0),8,[1,1.05,.95,.76,.52,.28,.03],flat=.32); PARTS['Ear_elf']['Skin'][1][-1][:]=[.78,.62]
        lipc=front(ye-.082,sg*.021,.0,BH); spike('Tusk_orc','Bone',lipc+[0,-.006,-.004],[sg*.18,1,.45],.034,.0062,ONE(Head=1),bend=[sg*.1,0,-.35],m=6)
    # veba gagası
    q=[np.array([0,ye-.03-.075*u**1.5,cz+.085+.17*u]) for u in np.linspace(0,1,9)]; tube('Beak_plague','Leather',q,.036,np.repeat(ONE(Head=1),9,0),12,[1.35,1.25,1.05,.86,.68,.5,.34,.2,.04],flat=1.1)
    for sg in(1,-1): tube('Beak_plague','trim',np.array([[sg*.033+.019*np.cos(z),ye+.019*np.sin(z),eyeL[2]+.022-.006*sg*np.cos(z)] for z in np.linspace(0,6.283,13)]),.0045,np.repeat(ONE(Head=1),13,0))
    # kukuletalar
    for part,mat,op,ex,pt_ in(('Head_leather','Cloth2',.78,.018,.02),('Head_robe','Cloth',.80,.034,.06)):
        ys=np.array([SH-.055,SH-.01,SH+.035,SH+.075,ch+.02,ch+.06,ye,ye+.05,ye+.085,top+.02,top+.03]); n=34; m=len(ys); cx=np.array([[0,y,np.interp(y,[SH,ch,top],[J['neck_01'][2]+.012,cz-.012,cz-.02-pt_*.5])] for y in ys]); p,D,R,an=rays(cx,fwd,n,B,.1,far=False,blur=2); a=A(an)[None]
        R=np.where(np.arange(m)[:,None]<3,np.minimum(R,.21),np.minimum(R,.125)); R=R+ex+np.array([.02,.016,.012,.012,.006,.006,.008,.008,.006,0,0])[:,None]; R[9]=R[8]*.66; R[10]=.004; R=R+pt_*np.exp(-((np.abs(a)-np.pi)/.6)**2)*np.array([0,0,0,.2,.3,.5,.8,1,1.1,.9,0])[:,None]
        D2=D.copy(); D2[...,1]=0; D2/=np.linalg.norm(D2,axis=2,keepdims=True); S=cx[:,None]+D2*R[...,None]; S[:,:,1]+=.004*np.sin(a*7)*np.array([1]*4+[.3]*7)[:,None]; fr=np.cos(a/2)**6; S[5:9,:,2]+=fr*np.array([.012,.022,.026,.02])[:,None]*(1.4 if part=='Head_robe' else .7)
        ac=a[0]+np.pi/n; k=np.array([[not(3<=i<=7 and abs(ac[j])<op*(.55 if i==3 else 1)) for j in range(n)] for i in range(m)])
        def wh(v): o=np.zeros((len(v),len(names))); t=ss(SH+.03,ch+.04,v[:,1]); o[:,NI['Head']]=t; o[:,NI['neck_01']]=(1-t)*.3; o[:,NI['spine_03']]=(1-t)*.7; return o
        emit(part,mat,S,True,k,4.,wh,.005,rimmat='trim' if part=='Head_robe' else 'Leather')
        if part=='Head_leather': # yüz örtüsü
            p,D,R,an=rays(np.stack([[0,y,cz] for y in np.linspace(ch-.03,ye-.032,5)]),fwd,24,BH,.08,far=True); D[...,1]=0; k=np.array([[abs(A(an)[j]+.13)<1.5 for j in range(24)]]*5); emit(part,'Cloth',np.stack([[0,y,cz] for y in np.linspace(ch-.03,ye-.032,5)])[:,None]+D*(R+.009)[...,None],True,k,4.,W1)
def cape():
    m,n=16,21; u=np.linspace(-1,1,n); S=np.zeros((m,n,3)); jag=rng.random(n)*.11
    for i in range(m):
        t=i/(m-1)
        for j in range(n):
            x=u[j]*(sw*.98+.11*t+.02*np.sin(3*t)); h=B.ray_cast(Vector((x*.8*(1-.4*t),max(SH-.02-.0*t,SH-.02-(SH-WA)*min(1,t*2.2)),-.6)),Vector((0,0,1)),1.); zb=(h[0].z if h[0] else -.08); z=min(zb-.03,-.12)-.02-.16*t**1.3-(.016+.034*t)*np.sin(u[j]*13+1.2*np.sin(2*t))*t**.5+.05*abs(u[j])**3*(1-t); y=SH+.045-.03*abs(u[j])**2-(SH+.045-.17)*t-(jag[j] if i==m-1 else jag[j]*.3 if i==m-2 else 0); S[i,j]=[x,y,z]
    S[0,:,2]=np.linspace(0,1,n)*0-.075+.05*np.abs(u)**2
    def wc(v): o=np.zeros((len(v),len(names))); t=np.clip((SH-v[:,1])/(SH-.15),0,1); a=ss(0,.35,t); b=ss(.3,.75,t); l=ss(-.2,.2,v[:,0]); o[:,NI['spine_03']]=1-a; o[:,NI['spine_01']]=a*(1-b)*1.; o[:,NI['pelvis']]=a*b*.55; o[:,NI['thigh_l']]=a*b*.45*l; o[:,NI['thigh_r']]=a*b*.45*(1-l); return o
    emit('Cape','Cape',S,False,None,2.5,wc,.0026,'trim',flip=False)
    for sg in(1,-1): c=front(SH-.005,sg*sw*.62,.03,B); spike('Cape','trim',c,[0,0,1],.018,.024,ONE(spine_03=.6,**{'clavicle_'+('l' if sg>0 else 'r'):.4}),sides=8,m=3)
# ==== saç ====
def hair():
    hf=[i for i in fb if FR[i]=='head']; ye=eyeL[1]; cz=hd[2]+.02
    def scalp(i): c=V[F[i]].mean(0); fr=c[2]-cz; line=ye+.062 if fr>.045 else ye+.062-(.045-fr)*1.05; return c[1]>max(line,ye-.055) and not (abs(c[0])>.062 and c[1]<ye+.022 and -.03<fr<.03)
    sc=[i for i in hf if scalp(i)]; S=set(sc); cs=np.array([V[F[i]].mean(0) for i in sc]); ns=np.array([VN[F[i]].mean(0) for i in sc]); W1=ONE(Head=1)
    def grow(part,pts,nrm,L,segs,grav,wd,back=.5,out=.012,parting=0,wfn=None):
        for p,n in zip(pts,nrm):
            d=n*.7+np.array([np.sign(p[0]+1e-3)*parting,.1,-back]); d/=np.linalg.norm(d); q=p.copy(); pl=[q.copy()-n*.002]; ln=L*(.8+.4*rng.random())
            for k in range(segs):
                d=d+np.array([0,-grav,0])*(1+k*.3)+rng.normal(size=3)*.05; d/=np.linalg.norm(d); q=q+d*ln/segs; c,nn,_,dist=B.find_nearest(Vector(q)); s=(Vector(q)-c).dot(nn); mn=out*(.5+.5*rng.random())+.003
                if s<mn: q=np.array(c+nn*mn)
                pl.append(q.copy())
            pl=np.array(pl); w=np.repeat(W1,len(pl),0) if wfn is None else wfn(pl); card(part,'Hair',pl,wd,w)
    def cap(part,mat='HairCap',off=.0035): shell(part,mat,lambda i: i in S,off,9)
    def pick(k,cond=None): idx=[i for i in range(len(sc)) if cond is None or cond(cs[i])]; r=rng.permutation(idx)[:k]; j=rng.random((len(r),3))*.012-.006; return cs[r]+j,ns[r]
    wl=lambda pl: (lambda o,t: (o.__setitem__((slice(None),NI['Head']),1-t),o.__setitem__((slice(None),NI['neck_01']),t*.4),o.__setitem__((slice(None),NI['spine_03']),t*.6),o)[-1])(np.zeros((len(pl),len(names))),ss(ch_:=ye-.10,ye-.2,pl[:,1]))
    if not FEM:
        a=pick(210); cap('Hair_Long'); grow('Hair_Long',*a,.30,7,.38,.034,.35,.016,.25,wl)
        a=pick(170); cap('Hair_Short'); grow('Hair_Short',*a,.085,4,.22,.028,.75,.010)
        cap('Hair_Buzzed'); 
        bf=[i for i in hf if (lambda c: c[1]<ye-.052 and c[1]>ye-.135 and c[2]>cz+.012 and not (abs(c[0])<.024 and ye-.085<c[1]<ye-.063))(V[F[i]].mean(0))]; bc=np.array([V[F[i]].mean(0) for i in bf]); bn=np.array([VN[F[i]].mean(0) for i in bf]); r=rng.permutation(len(bf))[:130]; j=rng.random((len(r),3))*.008-.004; Q=set(bf); 
        grow('Hair_Beard',bc[r]+j,bn[r],.075,4,.45,.02,-.35,.006); shell('Hair_Beard','HairCap',lambda i: i in Q,.0015,9)
        r=rng.permutation(len(bf))[:140]; j=rng.random((len(r),3))*.008-.004; grow('Hair_BeardLong',bc[r]+j,bn[r],.22,6,.42,.028,-.30,.012,0,wl); shell('Hair_BeardLong','HairCap',lambda i: i in Q,.0015,9)
    else:
        a=pick(230); cap('Hair_Long'); grow('Hair_Long',*a,.38,8,.36,.036,.35,.018,.3,wl)
        cap('Hair_Buns'); a=pick(150); grow('Hair_Buns',*a,.10,4,.10,.03,1.6,.006); c=np.array([0,ye+.07,cz-.125]); 
        for q in range(70): d=rng.normal(size=3); d/=np.linalg.norm(d); t=np.cross(d,rng.normal(size=3)); t/=np.linalg.norm(t); card('Hair_Buns','Hair',[c+(d*np.cos(x)+t*np.sin(x))*.045 for x in np.linspace(0,1.4,4)],.03,np.repeat(W1,4,0))
        cap('Hair_Buzzed'); a=pick(170); grow('Hair_Short',*a,.10,4,.25,.03,.7,.010); cap('Hair_Short')
plate();leather();robe();rag();heads();cape();hair()
# ---- ortam karartması (köşe rengi): parça takımının kendi içinde + gövde
def ao():
    dirs=rng.normal(size=(20,3)); dirs/=np.linalg.norm(dirs,axis=1,keepdims=True)
    for part,ms in PARTS.items():
        st=part.split('_')[-1]; sib=[q for q in PARTS if q.split('_')[-1]==st] if st in('plate','leather','robe','rag') and 'Big' not in part else [part]; sib=[q for q in sib if 'Big' not in q or q==part]; vs=[];fs=[];k=0
        for q in sib:
            for mt,d in PARTS[q].items():
                if mt in('Hair','Fur'): continue
                a=np.concatenate(d[0]);vs.append(a);fs.append(np.concatenate(d[4])+k);k+=len(a)
        T=None if not vs else BVHTree.FromPolygons([tuple(x) for x in np.concatenate(vs)],[tuple(int(y) for y in x) for x in np.concatenate(fs)])
        for mt,d in ms.items():
            v=np.concatenate(d[0]);n=np.concatenate(d[3]);c=np.ones(len(v))
            if mt in('Hair','Fur'): uv=np.concatenate(d[1]); c=.55+.45*uv[:,1]
            elif T:
                for i in range(len(v)):
                    h=0;o=Vector(v[i]+n[i]*.004)
                    for q in dirs:
                        q=q if q@n[i]>0 else -q
                        r=T.ray_cast(o,Vector(q),.16)
                        if r[0] is not None: h+=1-r[3]/.16*.6
                    c[i]=1-.85*h/len(dirs)
                if not part.startswith('Skin'): c*=.72+.28*ss(.0,.5,v[:,1])   # etekler kirli
            d.append(np.clip(c,.12,1))
ao()
# ---- glb yaz: eski dosyanın iskelet düğümleri aynen
j,bn,_,_,W=skel(f'{H}/old_{g}.glb'); nodes=j['nodes']; keepn={}; jo=[i for i in j['skins'][0]['joints']]
par={c:i for i,n in enumerate(nodes) for c in n.get('children',[])}
def cp(i): n={k:v for k,v in nodes[i].items() if k in('name','translation','rotation','scale','matrix')}; k=len(NN); NN.append(n); keepn[i]=k; ch=[cp(c) for c in nodes[i].get('children',[]) if c in js]; n.update({'children':ch} if ch else {}); return k
js=set(jo); NN=[]; r=jo[0]
while par.get(r) in js: r=par[r]
chain=[]; q=par.get(r)
while q is not None: chain.append(q); q=par.get(q)
root=cp(r)
for q in chain: n={k:v for k,v in nodes[q].items() if k in('name','translation','rotation','scale','matrix')}; n['children']=[root]; root=len(NN); NN.append(n)
buf=bytearray(); BVw=[];AC=[]
def add(a,ct,ty,tgt=None,mm=False):
    global buf
    while len(buf)%4: buf+=b'\0'
    BVw.append({'buffer':0,'byteOffset':len(buf),'byteLength':a.nbytes,**({'target':tgt} if tgt else {})}); buf+=a.tobytes(); x={'bufferView':len(BVw)-1,'componentType':ct,'count':len(a),'type':ty}
    if mm: x['min']=a.min(0).tolist();x['max']=a.max(0).tolist()
    AC.append(x); return len(AC)-1
ibm=np.stack([np.linalg.inv(W[n]).T.reshape(16) for n in names]).astype('<f4'); skin={'joints':[keepn[i] for i in jo],'inverseBindMatrices':add(ibm,5126,'MAT4')}
mats=[];MS=[];tot=0; rep={}
for part,ms in PARTS.items():
    pr=[]
    for mt,d in ms.items():
        if mt not in mats: mats.append(mt)
        v=np.concatenate(d[0]).astype('<f4');uv=np.concatenate(d[1]).astype('<f4');n=np.concatenate(d[3]).astype('<f4');w=np.concatenate(d[2]);f=np.concatenate(d[4]); c=d[6]
        top4=np.argsort(-w,1)[:,:4]; w4=np.take_along_axis(w,top4,1); w4/=np.maximum(w4.sum(1,keepdims=True),1e-9); col=(np.stack([c,c,c,c*0+1],1)*65535).astype('<u2'); rep[part]=rep.get(part,0)+len(f)
        pr.append({'attributes':{'POSITION':add(v,5126,'VEC3',34962,True),'NORMAL':add(n,5126,'VEC3',34962),'TEXCOORD_0':add(uv,5126,'VEC2',34962),'COLOR_0':(lambda i:(AC[i].update(normalized=True),i)[1])(add(col,5123,'VEC4',34962)),'JOINTS_0':add(top4.astype('<u2'),5123,'VEC4',34962),'WEIGHTS_0':add(w4.astype('<f4'),5126,'VEC4',34962)},'indices':add(f.astype('<u4').ravel(),5125,'SCALAR',34963),'material':mats.index(mt)})
    MS.append({'name':part,'primitives':pr}); NN.append({'name':part,'mesh':len(MS)-1,'skin':0})
sc=[root]+[i for i,n in enumerate(NN) if 'mesh' in n]
J_={'asset':{'version':'2.0','copyright':'Gövde: MakeHuman CC0; zırhlar: Baba Masalları'},'scene':0,'scenes':[{'nodes':sc}],'nodes':NN,'meshes':MS,'skins':[skin],'materials':[{'name':m,'doubleSided':m not in('Skin','Eyes'),'pbrMetallicRoughness':{'roughnessFactor':.6,'metallicFactor':0}} for m in mats],'accessors':AC,'bufferViews':BVw,'buffers':[{'byteLength':len(buf)}]}
js_=json.dumps(J_).encode(); js_+=b' '*(-len(js_)%4); buf+=b'\0'*(-len(buf)%4); open(out,'wb').write(struct.pack('<4sII',b'glTF',2,28+len(js_)+len(buf))+struct.pack('<I4s',len(js_),b'JSON')+js_+struct.pack('<I4s',len(buf),b'BIN\0')+bytes(buf)); print(g,rep,len(buf)//1024,'KB')
