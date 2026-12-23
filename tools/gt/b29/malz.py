# v29 ortak malzemeler (heykel işlevleri) ve zırh/kumaş/silah parçaları
from lib import *
from scipy.spatial import cKDTree as KD
def rimpts(v,f,step=.006):
    e=set()
    for q in f:
        for a,b in zip(q,q[1:]+q[:1]): e.add((a,b))
    v=np.asarray(v,float); O=[]
    for a,b in e:
        if (b,a) not in e: n=max(2,int(np.linalg.norm(v[a]-v[b])/step)); O.append(v[a]+(v[b]-v[a])*np.linspace(0,1,n,endpoint=False)[:,None])
    return np.concatenate(O) if O else np.zeros((1,3))+99
def metal(col=0x6a645e,rust=0x6e3c20,bright=0xb8b0a4,rim=None,trim=None,k=1,ru=1.,bw=.016,eng=0.,dent=1.,soot=0.,melt=0.):
    """dövme demir/altın: çekiç izi, çizik, pas; rim: kenar noktaları → kabartma bordür + perçin; eng: kazıma bezeme"""
    T=KD(rim) if rim is not None else None; C,R_,Br=hx(col),hx(rust),hx(bright); Tr=hx(trim) if trim is not None else None
    def g(P,N):
        d,_,_=cells(P,.05,20+k,.5); n=fbm(P*14,5,21+k); de=fbm(P*9,3,22+k); sc=ss(.0011,0,cells(P*np.array([1,.22,1]),.02,23+k,.1)[0])*ss(.1,.5,fbm(P*11,2,24+k)); r=np.clip(ss(.02,.5,n)*ru,0,1); mic=(d*.0075+np.minimum(de,0)*.006)*dent-sc*.002-r*.0014*(1+fbm(P*120,2,28)); cav=1-.4*sc-.25*r; b=np.zeros(len(P)); c=mix(C,Br,ss(.25,.7,fbm(P*36,3,27+k)+.25*N[:,1])*.45)
        if T is not None:
            q=T.query(P)[0]; b=ss(bw*1.12,bw*.88,q); gr=ss(.0022,0,np.abs(q-bw*1.25)); rv,_,ce=cells(P,.052,31+k,.12); mic=mic+b*.0055-gr*.0035; cav=cav*(1-.65*gr); 
            if Tr is not None: c=mix(c,Tr*(.8+.4*ss(-.3,.5,n))[:,None],b)
            c=mix(c,Br,ss(bw*.3,0,q)*.35)
        if eng: # kazıma: kıvrım + çapraz hat
            w=np.sin(P[:,1]*62+3.2*np.sin(P[:,0]*31)+fbm(P*5,2,33)*2); w2=np.sin((P[:,0]*1.3+P[:,2]*.6)*70+2.6*np.sin(P[:,1]*27)); l=np.maximum(ss(.16,.0,np.abs(w)),ss(.13,.0,np.abs(w2)))*(1-b)*eng*ss(-.5,.1,fbm(P*6,2,35)); mic=mic-l*.0022; cav=cav*(1-.55*l); c=mix(c,C*.3,l*.75)
        c=mix(c,R_*(.7+.6*ss(-.4,.4,fbm(P*48,3,29)))[:,None],r*.7)*(1-.45*sc)[:,None]; rf=.5+.34*r+.1*ss(-.2,.5,fbm(P*55,3,41+k)); kr=ss(.05,.5,fbm(P*7,4,42+k)-.35*N[:,1]); c=c*(1-.5*kr)[:,None]; rf=rf+.12*kr
        if soot: q=ss(-.15,.45,fbm(P*5.5,4,36+k)-N[:,1]*.25)*soot; c=mix(c,hx(0x0c0a09),q*.85); rf=rf+q*.35; r=np.clip(r+q*.7,0,1)
        if melt: q=ridge(P*np.array([26,5,26]),4,37)*melt; mic=mic+q*.006+fbm(P*16,3,38)*.008*melt
        return dict(mic=mic,c=c,r=np.clip(rf-.08*b,.25,.95),m=np.clip(1-.8*r,0,1),cav=cav)
    return g
def leather(col=0x33211a,k=1,rim=None):
    T=KD(rim) if rim is not None else None
    def g(P,N):
        n=fbm(P*24,4,31+k); d,_,_=cells(P,.012,32+k,.5); mic=n*.002-ss(.0011,0,d)*.0013; c=mix(hx(col),hx(col)*.3,ss(-.2,.5,n)*.8)*(1-.3*ss(.0011,0,d))[:,None]; cav=1-.5*ss(.0012,0,d)
        if T is not None: q=T.query(P)[0]; st=ss(.0016,0,np.abs(q-.012))*(np.sin((P[:,0]+P[:,1]*1.3+P[:,2]*.7)*420)>0); mic=mic+st*.0024+ss(.02,.012,q)*.002; c=mix(c,hx(0x8a7350),st*.6)
        return dict(mic=mic,c=c,r=.72,m=0,cav=cav)
    return g
def cloth(col,dark,y0,y1,dust=0x57504a,k=1,burn=0.):
    """y0: üst, y1: etek ucu; aşağı doğru kir/kül/yanık"""
    def g(P,N):
        wv=np.sin(P[:,0]*900)*np.sin(P[:,1]*900); n=fbm(P*np.array([26,5,26]),4,41+k); lo=ss(y0-(y0-y1)*.25,y1,P[:,1]); c=mix(mix(hx(col),hx(dark),ss(-.3,.4,n)*.75),hx(dust),lo*.55*ss(-.2,.3,fbm(P*12,3,43+k))); e=(0,0,0)
        if burn: q=ss(.35,.95,lo+fbm(P*9,4,44+k)*.7)*burn; c=mix(c,hx(0x0a0706),q); h=ss(.06,0,np.abs(q-.5))*ss(0,.35,fbm(P*30,2,45)); c=c+h[:,None]*np.array([.18,.035,0]); e=h[:,None]*np.array([.5,.07,.005])
        return dict(mic=n*.006+wv*.0005+fbm(P*70,3,42)*.0012,c=c,r=.93,m=0,e=e,cav=.7+.3*ss(-.4,.3,n))
    return g
def bone(col=0x9a8a6c,dark=0x231810,k=1):
    def g(P,N): n=fbm(P*26,4,51+k); d,_,_=cells(P,.03,52+k,.6); cr=ss(.0011,0,d)*ss(0,.4,n); return dict(mic=n*.0025-cr*.002,c=mix(hx(col),hx(dark),ss(-.1,.5,n+.25*fbm(P*70,2,53)-N[:,1]*.25)*.8)*(1-.6*cr)[:,None],r=.62,m=0,cav=1-.6*cr)
    return g
def fur(col=0x3a2a1c,tip=0x8a7658,k=1):
    def g(P,N): n=fbm(P*np.array([90,30,90]),3,61+k); return dict(mic=n*.004,c=mix(hx(col),hx(tip),ss(-.1,.6,n+N[:,1]*.4)*.7)*(.7+.5*ss(-.4,.4,fbm(P*8,2,62)))[:,None],r=.95,m=0,cav=.55+.45*ss(-.3,.4,n))
    return g
def solid(v,f,t,off=1):
    o=mesh(v,f); mod(o,'SOLIDIFY',thickness=t,offset=off); r=arr(o),[tuple(p.vertices) for p in o.data.polygons]; bpy.data.objects.remove(o); return r
def pad(C0,side,R=.17,L=3,a0=-.35,da=.52,span=.74,az=3.35,flare=.012,thick=.016,sq=(1.02,1.02,.98),n=(7,13),brk=()):
    """üst üste binen omuz levhaları → (V,F,kenar)"""
    PL=[];RM=[]
    for k in range(L):
        vs=[];fs=[]; m,q_=n; r0=R-.004*k; s0=a0+k*da
        for i in range(m):
            for q in range(q_): el=s0+(i/(m-1))*span; a=(q/(q_-1)-.5)*az*(1-.05*k); r=r0+flare*(m-1-i)/(m-1); d=np.array([side*np.sin(el),np.cos(el)*np.cos(a),np.cos(el)*np.sin(a)]); vs.append(np.asarray(C0)+d*r*np.array(sq))
        for i in range(m-1):
            for q in range(q_-1):
                if (k,i,q) in brk: continue
                f=(i*q_+q,i*q_+q+1,(i+1)*q_+q+1,(i+1)*q_+q); fs.append(f if side<0 else f[::-1])
        RM.append(rimpts(vs,fs)); PL.append(solid(vs,fs,thick))
    v,f=join(PL); return v,f,np.concatenate(RM)
def armor(V,F,ws,mask,off,thick,sm=10,shape=None):
    """gövdeden kalıp alınmış levha: yüzey yumuşatılır (kas izi kalmaz), dışa itilir → (V,F,ağırlık,kenar)"""
    S=smooth(V,F,sm) if sm else V; 
    if shape is not None: S=shape(S)
    A,FF,W=shell(S,F,ws,mask,off,0); r=rimpts(A,FF); v,f=solid(A,FF,thick,-1); return v,f,np.concatenate([W,W])[:len(v)],r
def lathe(a,b,pr,n=14,ex=(1.,1.)):
    """a→b ekseni çevresinde bileklik/baldırlık: pr=[(t,yarıçap)] → (V,F,kenar)"""
    a,b=np.asarray(a,float),np.asarray(b,float); u=b-a; T=u/np.linalg.norm(u); x=np.cross(T,[0,0,1.]); x/=np.linalg.norm(x); y=np.cross(T,x); vs=[];fs=[]
    for t,r in pr:
        for k in range(n): q=k/n*2*np.pi; vs.append(a+u*t+(x*np.cos(q)*ex[0]+y*np.sin(q)*ex[1])*r)
    for i in range(len(pr)-1):
        for k in range(n): fs.append((i*n+k,i*n+(k+1)%n,(i+1)*n+(k+1)%n,(i+1)*n+k))
    r=rimpts(vs,fs); v,f=solid(vs,fs,.012,1); return v,f,r
def blade(root,edge,t0=.02,n=22,m=5,pw=1.):
    """iki 3B eğri arasında bıçak; edge tarafı keskin. Kalınlık yönü eğri düzlemine dik"""
    a,b=spline(root,n),spline(edge,n); nz=np.cross(b[n//2]-a[n//2],a[-1]-a[0]); nz/=np.linalg.norm(nz); V=[];F=[]
    for s in(1,-1):
        for i in range(n):
            e=min(1,min(i,n-1-i)/2.5+.12)
            for j in range(m): r=j/(m-1); V.append(a[i]+(b[i]-a[i])*r+nz*s*t0*e*(1-r)**pw*(1+.25*(j==1)))
    k=n*m
    for i in range(n-1):
        for j in range(m-1): q=(i*m+j,i*m+j+1,(i+1)*m+j+1,(i+1)*m+j); F+=[q[::-1],tuple(x+k for x in q)]
        F.append((i*m,(i+1)*m,(i+1)*m+k,i*m+k)); F.append((i*m+m-1,i*m+m-1+k,(i+1)*m+m-1+k,(i+1)*m+m-1))
    for i in(0,n-1):
        for j in range(m-1): q=(i*m+j,i*m+j+1,i*m+j+1+k,i*m+j+k); F.append(q if i==0 else q[::-1])
    return np.array(V),F
def steel(ax0,ax1,col=0x77726c,k=1,eng=.0,blood=0.,ru=.5,edge=None):
    b=metal(col,0x5a3420,0xd0c8bc,k=k,ru=ru,eng=eng,dent=.45); E=KD(edge) if edge is not None else None
    def g(P,N):
        o=b(P,N)
        if E is not None: d=E.query(P)[0]; ch=ss(.1,.5,fbm(P*42,3,71))*ss(.02,0,d); o['mic']=o['mic']-ch*.004; h=ss(.035,.0,d); o['c']=mix(o['c'],hx(0xc8c4bc),h*.6); o['r']=o['r']*(1-.35*h); o['m']=np.maximum(o['m'],h)
        if blood: q=ss(.05,.4,fbm(P*np.array([16,7,16]),4,72))*blood; o['c']=mix(o['c'],hx(0x2a0503),q); o['r']=mix(o['r'][:,None],np.array([.35]),q)[:,0]; o['m']=o['m']*(1-.8*q)
        return o
    return g
def strips(B,T,py,xs,Ls,z,wd=.092,flare=.25,out=.05,m=10,taper=.45,cloth=.007,sway=.62,down=None):
    """gövdeye yaslanan yırtık şeritler (peştamal/etek) → (V,F),ağırlık"""
    names=B.names; CL=[];CW=[]
    for i,(x,L_) in enumerate(zip(xs,Ls)):
        n_=5; vs=[];fs=[]; r=T.ray_cast(Vector((x,py+.03,z*1.2)),Vector((0,0,-z))); z0=(r[0][2] if r[0] else z*.12)+z*.016
        for a in range(m):
            t=a/(m-1)
            for q in range(n_): u=q/(n_-1)-.5; vs.append((x*(1+flare*t)+u*wd*(1-taper*t**2),py+.035-L_*t-(.07*abs(np.sin(q*2.3+i*1.7)) if a==m-1 else 0),z0+z*(out*np.sin(t*2.2)+.018*np.cos(u*7+i)*(.3+t))))
        for a in range(m-1):
            for q in range(n_-1): g=(a*n_+q,(a+1)*n_+q,(a+1)*n_+q+1,a*n_+q+1); fs.append(g if z>0 else g[::-1])
        v,f=solid(vs,fs,cloth,0); w=np.zeros((len(v),len(names)),np.float32); t=np.clip((py+.03-v[:,1])/max(L_,.5),0,1); sd=np.clip(v[:,0]/.2,-1,1); a=ss(0,.6,t)*sway; w[:,names.index('pelvis')]=1-a; w[:,names.index('thigh_l')]=a*(.5+.5*sd); w[:,names.index('thigh_r')]=a*(.5-.5*sd); CL.append((v,f)); CW.append(w)
    return join(CL),np.concatenate(CW)
def cape(B,y0,y1,w0,w1,z0,z1,nx=13,ny=15,tear=.5,seed=5,col=None,fold=.03):
    """sırt pelerini: üstte omuzdan omuza, altta yırtık; kemik ağırlıkları yukarıdan aşağı omurga→kalça→bacak"""
    R=np.random.default_rng(seed); n=B.names; vs=[];fs=[]; cut=R.uniform(0,tear,nx)*np.array([1 if i%2 else .35 for i in range(nx)])
    for a in range(ny):
        t=a/(ny-1)
        for q in range(nx): u=q/(nx-1)*2-1; L=(y0-y1)*(1-cut[q]*.45*ss(.5,1,t)); x=u*(w0+(w1-w0)*t); vs.append((x,y0-L*t-.05*u*u*(1-t),z0+(z1-z0)*t**.8+.09*u*u*(1-t)+fold*np.cos(q*2.35)*(.25+t)))
    for a in range(ny-1):
        for q in range(nx-1):
            if a>ny*.62 and R.random()<.07*tear*2: continue
            fs.append((a*nx+q,a*nx+q+1,(a+1)*nx+q+1,(a+1)*nx+q))
    v,f=solid(vs,fs,.008,0); w=np.zeros((len(v),len(n)),np.float32); t=np.clip((y0-v[:,1])/(y0-y1),0,1); K=[('spine_03',0),('spine_02',.22),('pelvis',.42),('thigh',.72),('calf',1.)]; sd=np.clip(v[:,0]/.25,-1,1)
    for i,(b,p) in enumerate(K):
        lo=K[i-1][1] if i else p-1; hi=K[i+1][1] if i<len(K)-1 else p+1; a=np.clip(np.minimum((t-lo)/(p-lo+1e-9),(hi-t)/(hi-p+1e-9)),0,1)
        if b in('thigh','calf'): a=a*.6; w[:,n.index(b+'_l')]+=a*(.5+.5*sd); w[:,n.index(b+'_r')]+=a*(.5-.5*sd); w[:,n.index('pelvis')]+=a/.6*.4
        else: w[:,n.index(b)]+=a
    return v,f,w
def tufts(pts,nrm,down=.7,L=.12,r=.02,seed=3,seg=4,sides=4):
    """kürk: yüzey noktalarından aşağı yatan tutamlar"""
    R=np.random.default_rng(seed); O=[]
    for p,n in zip(pts,nrm):
        l=L*R.uniform(.7,1.35); d=n*(1-down)+np.array([R.uniform(-.25,.25),-down,R.uniform(-.25,.25)]); P=np.array([p-n*.01+n*l*.45*np.sin(t*2.4)+d*l*t**1.3 for t in np.linspace(0,1,seg)]); O.append(tube(P,r*R.uniform(.8,1.2)*np.array([.8,1.,.65,.06])[:seg],sides,False))
    return join(O)
def face(V,F,hd,c,s,yaw=0.,pitch=0.,roll=0.,deep=1.,m=1.25):
    """kahramanın yüzünden dökme maske (günah maskeleri): yüz bölgesi kesilir, ölçeklenir, yerine oturtulur → (V,F,kenar)"""
    C=np.array([V[list(f)].mean(0) for f in F]); q=C-hd; k=np.nonzero((q[:,2]>.055)&(q[:,1]>-.005)&(q[:,1]<.165)&(np.abs(q[:,0])<.066))[0]; u=np.unique(np.concatenate([F[i] for i in k])); mp=-np.ones(len(V),int); mp[u]=np.arange(len(u)); FF=[tuple(mp[list(F[i])]) for i in k]; A=(V[u]-hd-np.array([0,.085,.1]))*np.array([1.1,m,1.5*deep])*s
    import anim; A=A@(anim.rv([0,1,0],yaw)@anim.rv([1,0,0],pitch)@anim.rv([0,0,1],roll)).T+np.asarray(c); r=rimpts(A,FF); v,f=solid(A,FF,.012*s,-1); return v,f,r
def skull(c,s,yaw=0.,pitch=0.,roll=0.):
    """kafatası: ganimet; göz-burun çukuru ağda, dişler dokuda"""
    v,f=sphere((0,0,0),1.,16,12); x,y,z=v.T; j=ss(-.1,-.75,y); v=np.stack([x*(.78-.28*j),y*(.92+.12*j)-.06*j,z*(1.-.18*j)+.16*j],1)
    for e in(1,-1): d=np.linalg.norm((v-np.array([e*.33,-.12,.82]))*np.array([1,1,.6]),axis=1); v[:,2]-=.34*ss(.3,.1,d)
    d=np.linalg.norm((v-np.array([0,-.42,.92]))*np.array([1.3,1,.5]),axis=1); v[:,2]-=.2*ss(.22,.05,d); import anim
    return (v*s)@(anim.rv([0,1,0],yaw)@anim.rv([1,0,0],pitch)@anim.rv([0,0,1],roll)).T+np.asarray(c),f
def skullm(cs,s):
    b=bone(0xa8987a,0x1c130c,3)
    def g(P,N): o=b(P,N); d=np.min([np.linalg.norm(P-c,axis=1) for c in cs],0)/s; o['c']=o['c']*(.12+.88*ss(.62,.86,d))[:,None]; o['cav']=o['cav']*(.2+.8*ss(.62,.86,d)); return o
    return g
def kafatasi(c,s,yaw=0.,pitch=0.,roll=0.,n=34,m=26,ag=.0):
    """yakından bakılan kafatası: kaş kemeri, derin göz ve burun çukuru, elmacık, ayrı alt çene → (V,F,çukurlar). Malzemesi: kafam(çukurlar)"""
    import anim; v,f=sphere((0,0,0),1.,n,m); x,y,z=v.T; j=ss(-.05,-.7,y); fr=ss(.1,.6,z); v=np.stack([x*(.80-.30*j),y*.98-.10*j*fr,z*(1.-.22*j)+.20*j*fr],1); C=[]
    def it(q,r,d,k=(1,1,.5)): # d>0 şişir, d<0 oy
        l=np.linalg.norm((v-np.array(q))*np.array(k),axis=1); w=ss(r,r*.45,l)*(v[:,2]>.15); v[:,2]+=d*w; v[:,0]+=np.sign(q[0])*.25*max(d,0)*w
    for e in(1,-1): it((e*.3,.12,.88),.26,.13); it((e*.52,-.38,.62),.24,.16)
    for e in(1,-1): it((e*.31,-.12,.95),.27,-.55); C.append((e*.31,-.12,.74,.27))
    it((0,-.40,.98),.17,-.36,(1.25,.85,.5)); C.append((0,-.40,.86,.15)); v[:,2]-=.05*ss(.02,0,np.abs(v[:,1]+.64))*(v[:,2]>.4)
    t=np.linspace(-1.15,1.15,15); cj,sj=np.cos(ag),np.sin(ag); J=np.stack([np.sin(t)*.47,-.80-.10*np.cos(t)-.0*t,np.cos(t)*.62+.12],1); J[:,1]+=.42*ss(.75,1.15,np.abs(t)); J=(J-[0,-.4,.1])@np.array([[1,0,0],[0,cj,sj],[0,-sj,cj]])+[0,-.4,.1]; T=[tube(J,[.09]+[.12]*13+[.09],10,flat=1.)]
    for q in range(-4,5): a=q*.17; T+=[horn(np.array([[np.sin(a)*.40,-.66,np.cos(a)*.40+.42],[np.sin(a)*.40,-.79,np.cos(a)*.41+.42]]),.052,4,5,.35,.5),horn(np.array([[np.sin(a)*.42,-.84,np.cos(a)*.55+.16],[np.sin(a)*.42,-.73,np.cos(a)*.56+.16]]),.045,4,5,.35,.5)]
    v,f=join([(v,f)]+T); Q=(anim.rv([0,1,0],yaw)@anim.rv([1,0,0],pitch)@anim.rv([0,0,1],roll)).T; return (v*s)@Q+np.asarray(c),f,[(np.array(q[:3])*s@Q+np.asarray(c),q[3]*s) for q in C]
def kafam(C,k=1,col=0x8d7f63):
    b=bone(col,0x20160e,k)
    def g(P,N):
        o=b(P,N); w=np.max([ss(1.25,.7,np.linalg.norm(P-c,axis=1)/r) for c,r in C],0); o['c']=o['c']*(1-.94*w)[:,None]; o['cav']=o['cav']*(1-.85*w); return o
    return g
def eyeglow(ey,x,col=(.95,.2,.015),dim=(.05,.003,0),r=.0085):
    return lambda P,N: dict(c=(.02,.01,.005),r=.3,e=mix(col,dim,ss(.0,r,np.hypot(P[:,1]-ey,(np.abs(P[:,0])-x)*.9))))

def charred(core,k=1,ash=1.,ember=1.,skin=0x4a2a22,rib=None):
    """yanıp kömürleşmiş deri: pul pul kabuk, altında kuru et; kor yalnız derin yarıkta"""
    def g(P,N):
        n=fbm(P*8,4,81+k); d1,i1,_=cells(P,.05,82+k,.5); d2,i2,_=cells(P,.016,83+k,.4); a=ss(-.3,.35,n); big=ss(.006,0,d1)*a; mid=ss(.0022,0,d2)*a; st=ridge(P*np.array([48,12,48]),3,84); fl=RV[i1%4096]*.0028*a
        mic=-big*.008-mid*.0022+fl+st*.0022*(1-a*.6)+fbm(P*70,3,85)*.0009; c=mix(hx(skin),hx(0x15100e),a); c=mix(c,hx(0x8d847a),ss(.1,.7,fbm(P*19,4,86)+N[:,1]*.4)*.5*ash); c=mix(c,hx(0x060404),np.clip(big+mid*.5,0,1)); h=np.zeros(len(P))
        for q,s in core: h=np.maximum(h,np.exp(-((P-q)**2).sum(1)/s))
        e=big*ss(.0018,0,d1)*ss(.45,.95,h+fbm(P*4,3,87)*.6)*ember; return dict(mic=mic,c=c+e[:,None]*np.array([.18,.02,0]),r=.7+.2*a-.15*st,m=0,e=mix((0,0,0),(.8,.1,.01),e),cav=1-.7*big-.4*mid)
    return g
def flesh(col=0x7a5a48,dark=0x3a2018,scar=1.,k=1,hair=None):
    """yaşlı, yara izli deri: gözenek, damar, dikiş izi"""
    def g(P,N):
        n=fbm(P*9,4,91+k); d,_,_=cells(P,.0045,92+k,.5); w=ridge(P*np.array([40,18,40]),3,93+k); v=ss(.012,0,np.abs(fbm(P*6.5,3,94+k)))*.6; s1=ss(.0035,0,np.abs(cells(P*np.array([1,.5,1]),.16,95+k,.2)[0]))*ss(.1,.3,fbm(P*4,2,96+k))*scar
        c=mix(hx(col),hx(dark),ss(-.2,.6,n)*.6); c=mix(c,hx(0x5a2a30),v*.35); c=mix(c,hx(0xa88878),s1*.6); return dict(mic=ss(0,.002,d)*.0004+w*.0012+v*.0012-s1*.0035,c=c*(.85+.2*w)[:,None],r=.58+.15*ss(-.2,.4,n)-.12*s1,m=0,cav=1-.4*s1)
    return g
