# v29 boss hareketleri: temel klip (kahraman CC0) + anahtar duruşlar. Kol/baş dünya yönüyle, gövde eğimi ve kalça kayması derece/metre ile; ayaklar IK ile yere basar.
import json,os,numpy as np
A=json.load(open(os.path.join(os.path.dirname(__file__),'../../../public/assets/hero/anims.json'))); CL={c['name']:c for c in A}
def qm(q):
    x,y,z,w=np.moveaxis(np.asarray(q,float),-1,0); return np.stack([np.stack([1-2*(y*y+z*z),2*(x*y-z*w),2*(x*z+y*w)],-1),np.stack([2*(x*y+z*w),1-2*(x*x+z*z),2*(y*z-x*w)],-1),np.stack([2*(x*z-y*w),2*(y*z+x*w),1-2*(x*x+y*y)],-1)],-2)
def mq(m):
    m=np.asarray(m); q=np.empty(m.shape[:-2]+(4,)); M=m.reshape(-1,3,3); Q=q.reshape(-1,4)
    for i,R in enumerate(M):
        t=np.trace(R)
        if t>0: s=np.sqrt(t+1)*2; Q[i]=((R[2,1]-R[1,2])/s,(R[0,2]-R[2,0])/s,(R[1,0]-R[0,1])/s,s/4)
        else:
            a=int(np.argmax(np.diag(R))); b,c=(a+1)%3,(a+2)%3; s=np.sqrt(max(1e-9,1+R[a,a]-R[b,b]-R[c,c]))*2; v=np.zeros(4); v[a]=s/4; v[b]=(R[b,a]+R[a,b])/s; v[c]=(R[c,a]+R[a,c])/s; v[3]=(R[c,b]-R[b,c])/s; Q[i]=v
    return q
def rv(a,d):
    a=np.asarray(a,float); a=a/max(np.linalg.norm(a),1e-9); d=np.radians(d); K=np.array([[0,-a[2],a[1]],[a[2],0,-a[0]],[-a[1],a[0],0]]); return np.eye(3)+np.sin(d)*K+(1-np.cos(d))*K@K
def ali(a,b):
    a=a/np.linalg.norm(a); b=b/np.linalg.norm(b); v=np.cross(a,b); c=a@b
    if c<-.9999: return rv(np.cross(a,[0,0,1.]) if abs(a[2])<.9 else [1,0,0],180)
    K=np.array([[0,-v[2],v[1]],[v[2],0,-v[0]],[-v[1],v[0],0]]); return np.eye(3)+K+K@K/(1+c)
class Rig:
    def __init__(s,names,W,rig):
        j,W0=rig; nd=j['nodes']; s.n=names; s.par={nd[c]['name']:n['name'] for n in nd for c in n.get('children',[])}; s.W=W; s.R0={n:W[n][:3,:3] for n in names}; s.order=[]; k=set()
        while len(s.order)<len(names):
            for n in names:
                if n not in k and s.par.get(n) not in(set(names)-k): s.order.append(n); k.add(n)
        s.pR=np.eye(3); s.L={}; s.Q={}
        for n in names:
            p=s.par.get(n); Rp,tp=(W[p][:3,:3],W[p][:3,3]) if p in names else (np.eye(3),np.zeros(3)); s.L[n]=Rp.T@(W[n][:3,3]-tp); s.Q[n]=Rp.T@W[n][:3,:3]
        s.k0=W0['pelvis'][:3,3]; s.leg=np.linalg.norm(W['pelvis'][:3,3]-W['foot_l'][:3,3])/np.linalg.norm(W0['pelvis'][:3,3]-W0['foot_l'][:3,3]); s.kid={'upperarm':'lowerarm','lowerarm':'hand','hand':'middle_01','thigh':'calf','calf':'foot','foot':'ball'}
    def base(s,clip,t):
        """klibin t (0-1) anındaki yerel dönüşler + kalça konumu"""
        c=CL[clip]; d=c['duration']; x=t*d; L={n:s.Q[n] for n in s.n}; pp=None
        for tr in c['tracks']:
            b,k=tr['name'].split('.'); ti=np.array(tr['times']); i=int(np.clip(np.searchsorted(ti,x)-1,0,len(ti)-2)) if len(ti)>1 else 0; f=np.clip((x-ti[i])/(ti[min(i+1,len(ti)-1)]-ti[i]+1e-9),0,1)
            if k=='quaternion' and b in L: v=np.array(tr['values']).reshape(-1,4); a,e=v[i],v[min(i+1,len(v)-1)]; e=e if a@e>0 else -e; q=a*(1-f)+e*f; L[b]=qm(q/np.linalg.norm(q))
            elif b=='pelvis': v=np.array(tr['values']).reshape(-1,3); pp=v[i]*(1-f)+v[min(i+1,len(v)-1)]*f
        return L,s.L['pelvis'] if pp is None else pp*s.leg
    def fk(s,L,pp):
        R={};T={}
        for n in s.order:
            p=s.par.get(n); Rp,tp=(R[p],T[p]) if p in R else (np.eye(3),np.zeros(3)); R[n]=Rp@L[n]; T[n]=tp+Rp@(pp if n=='pelvis' else s.L[n])
        return R,T
    def rot(s,L,pp,b,D):
        """b kemiğini dünya ekseninde D kadar çevir"""
        R,_=s.fk(L,pp); p=s.par.get(b); Rp=R[p] if p in R else np.eye(3); L[b]=Rp.T@D@R[b]
    def aim(s,L,pp,b,d,w=1.):
        R,T=s.fk(L,pp); c=s.kid[b[:-2]]+b[-2:]; a=T[c]-T[b]; a=a/np.linalg.norm(a); d=np.asarray(d,float); d=d/np.linalg.norm(d); d=a*(1-w)+d*w; s.rot(L,pp,b,ali(a,d))
    def pose(s,L,pp,K):
        """K: spine/neck/head=(öne°,sola dönüş°,yana°) • hip=(x,y,z m) • ua_l/r, la_l/r, ha_l/r = yön (+ağırlık) • foot_l/r=(x,y,z ek) • fist=0..1"""
        R,T=s.fk(L,pp); FT={q:(T['foot_'+q].copy(),R['foot_'+q].copy()) for q in 'lr'}; Rr=s.fk(L,pp)[0]['root'] if 'root' in s.n else np.eye(3)
        h=np.array(K.get('hip',(0,0,0)),float); pp=pp+Rr.T@h
        E=lambda v:rv([0,1,0],v[1])@rv([1,0,0],v[0])@rv([0,0,1],v[2])
        if 'pel' in K: s.rot(L,pp,'pelvis',E(K['pel']))
        if 'spine' in K:
            for b in('spine_01','spine_02','spine_03'): s.rot(L,pp,b,E(np.array(K['spine'],float)/3))
        if 'neck' in K: s.rot(L,pp,'neck_01',E(np.array(K['neck'],float)*.5)); s.rot(L,pp,'Head',E(np.array(K['neck'],float)*.5))
        for q in 'lr':
            if 'cl_'+q in K: s.rot(L,pp,'clavicle_'+q,rv([0,0,1],(1 if q=='l' else -1)*K['cl_'+q]))
            for k,b in(('ua_','upperarm_'),('la_','lowerarm_'),('ha_','hand_')):
                if k+q in K: v=K[k+q]; s.aim(L,pp,b+q,v[:3],v[3] if len(v)>3 else 1.)
        for q in 'lr': # silah yönü: avuçtaki sapın (T duruşunda +z) dünyadaki yönü
            if 'wd_'+q in K:
                v=np.array(K['wd_'+q],float); k=v[3] if len(v)>3 else 1.; R,_=s.fk(L,pp); b='hand_'+q; ax=R[b]@s.R0[b].T@np.array([0,0,1.]); d=v[:3]/np.linalg.norm(v[:3]); d=ax*(1-k)+d*k; s.rot(L,pp,b,ali(ax,d))
        if K.get('ik',1):
            for q in 'lr':
                R,T=s.fk(L,pp); tg=FT[q][0]+np.array(K.get('foot_'+q,(0,0,0)),float); a,b,c=T['thigh_'+q],T['calf_'+q],T['foot_'+q]; l1,l2=np.linalg.norm(b-a),np.linalg.norm(c-b); d=tg-a; D=min(np.linalg.norm(d),(l1+l2)*.998); d=d/np.linalg.norm(d); x=(l1*l1-l2*l2+D*D)/(2*D); y=np.sqrt(max(0,l1*l1-x*x)); po=(b-a)+np.array([(.12 if q=='l' else -.12)*K.get('ac',1),0,.35]); po=po-d*(po@d); po/=np.linalg.norm(po); kn=a+d*x+po*y; s.aim(L,pp,'thigh_'+q,kn-a); s.aim(L,pp,'calf_'+q,a+d*D-kn); R,_=s.fk(L,pp); p=R['calf_'+q]; L['foot_'+q]=p.T@rv([1,0,0],K.get('fp_'+q,0))@FT[q][1]
        if 'fist' in K:
            for q in 'lr':
                for f in('index','middle','ring','pinky'):
                    for i in '123': b=f'{f}_0{i}_{q}'; L[b]=L[b]@s._curl(b,K['fist'])
        return L,pp
    def _curl(s,b,k):
        # parmak kıvrımı: kemiğin kendi ekseninde avuca doğru
        if not hasattr(s,'cx'):
            s.cx={}
            for n in s.n:
                if n[:-5] in('index','middle','ring','pinky') : R=s.R0[n]; q=n[-1]; s.cx[n]=R.T@np.array([0,0,-1. if q=='l' else 1.])
        return rv(s.cx[b],k*62)
E_=lambda t:t*t*(3-2*t)
def lerp(a,b,t):
    o={}
    for k in set(a)|set(b):
        d=(0,-1,0) if k[:3] in('ua_','la_','ha_','wd_') else 0
        x,y=a.get(k),b.get(k)
        if k[:3] in('ua_','la_','ha_','wd_'):
            x=(tuple(x)+(1.,))[:4] if x is not None else tuple(y[:3])+(0.,); y=(tuple(y)+(1.,))[:4] if y is not None else tuple(x[:3])+(0.,)
        else: x=x if x is not None else (0 if np.isscalar(y) else (0,)*len(y)); y=y if y is not None else (0 if np.isscalar(x) else (0,)*len(x))
        v=np.array(x,float)*(1-t)+np.array(y,float)*t; o[k]=float(v) if v.ndim==0 else tuple(v)
    return o
EASE={'s':E_,'in':lambda t:t**2.6,'out':lambda t:1-(1-t)**2.6,'lin':lambda t:t}
def keyed(K,t):
    """K: [(zaman 0-1, duruş[, geçiş])] → t anındaki duruş"""
    for i in range(len(K)-1):
        a,b=K[i],K[i+1]
        if t<=b[0]: return lerp(a[1],b[1],EASE[b[2] if len(b)>2 else 's'](np.clip((t-a[0])/(b[0]-a[0]+1e-9),0,1)))
    return K[-1][1]
def add(a,b):
    o=dict(a)
    for k,v in b.items():
        if k in o and k[:3] not in('ua_','la_','ha_','wd_'): o[k]=tuple(np.add(o[k],v)) if not np.isscalar(v) else o[k]+v
        else: o[k]=v
    return o
def clip(s,name,dur,base,fn,fps=20,loop=False,b0=0.,b1=1.):
    """fn(t)->duruş; base: klip adı ya da t->(ad, an)"""
    n=max(2,int(round(dur*fps))+1); q={b:[] for b in s.n}; P=[]
    for i in range(n):
        t=i/(n-1); bn,bt=base(t) if callable(base) else (base,b0+(b1-b0)*t); L,pp=s.base(bn,bt); L=dict(L); L,pp=s.pose(L,pp.copy(),fn(t)); [q[b].append(L[b]) for b in s.n]; P.append(pp)
    Q={}
    for b in s.n:
        v=mq(np.array(q[b]))
        for i in range(1,n):
            if v[i]@v[i-1]<0: v[i]*=-1
        if np.abs(v-v[0]).max()>.0015 or name=='Idle': Q[b]=v if np.abs(v-v[0]).max()>.0015 else v[:1]
        else: Q[b]=v[:1]
    return dict(name=name,t=np.linspace(0,dur,n),q=Q,p=np.array(P))
def skin(s,V,w,L,pp):
    R,T=s.fk(L,pp); o=np.zeros_like(V)
    for k,n in enumerate(s.n):
        i=np.nonzero(w[:,k]>1e-4)[0]
        if len(i): o[i]+=w[i,k:k+1]*((V[i]-s.W[n][:3,3])@(R[n]@s.R0[n].T).T+T[n])
    return o
def at(c,s,t):
    i=int(round(t*(len(c['t'])-1))); return {b:qm(v[min(i,len(v)-1)]) for b,v in c['q'].items()},c['p'][i]

def takim(r,ST,idle=3.2,walk=1.4,run=.95,lean=18,sway=1.,arm=.6,breath=1.,bend=.05):
    """her insansı boss'un temel hareketleri: nefes, yürüyüş (omuz-kalça karşıt burulur), koşu, sarsılma"""
    S=np.sin; tp=2*np.pi; AR={k:tuple(v[:3])+(arm*(v[3] if len(v)>3 else 1.),) for k,v in ST.items() if k[:3] in('ua_','la_','ha_','wd_')}; AR={k:v for k,v in AR.items() if k in('ua_r','la_r','ha_r','wd_r') or arm>.8}
    C=[clip(r,'Idle',idle,'Idle_Loop',lambda t:add(ST,dict(hip=(.012*S(tp*t)*sway,-.014*S(tp*t)*breath,0),spine=(3.*S(tp*t)*breath,0,1.2*S(tp*t)*sway),neck=(-2.6*S(tp*t+.6)*breath,6*S(tp*t),0),cl_l=2.6*S(tp*t)*breath,cl_r=2.6*S(tp*t)*breath)))]
    def g(l,k): return lambda t:add(dict(AR,hip=(.03*S(tp*t+k)*sway,-bend-.025*abs(S(tp*t+k)),0),spine=(l,0,0),neck=(-l*.95,0,0),fist=ST.get('fist',.8),ik=0),dict(spine=(2.6*S(2*tp*t),8*S(tp*t+k)*sway,5*S(tp*t+k)*sway),cl_l=4*S(tp*t),cl_r=-4*S(tp*t)))
    C.append(clip(r,'Walk',walk,'Walk_Loop',g(lean,.3))); C.append(clip(r,'Run',run,'Jog_Fwd_Loop',g(lean*1.45,.3)))
    C.append(clip(r,'Hit',.5,'Idle_Loop',lambda t:add(ST,keyed([(0,{}),(.22,dict(hip=(0,-.03,-.08),spine=(-18,13,6),neck=(15,-10,0),cl_l=7,cl_r=7),'out'),(1,{})],t)),fps=30)); return C
def olum(r,ST,K1,yan=1,dur=2.6,name='Death'):
    """dizleri çözülür, bir an tutunur, yana devrilir"""
    K2=add(K1,dict(hip=(0,-.03,.04),spine=(24,0,0),neck=(14,0,0))); A1=add(K2,dict(hip=(.3*yan,-.18,.2),pel=(38,0,-66*yan),spine=(-14,0,-6*yan),neck=(12,0,-14*yan))); A2=add(K2,dict(hip=(.34*yan,-.2,.22),pel=(42,0,-74*yan),spine=(-18,0,-4*yan),neck=(20,0,-20*yan)))
    def f(t):
        k=keyed([(0,ST),(.12,add(ST,dict(spine=(-24,0,0),neck=(-10,0,0)))),(.36,K1,'in'),(.45,K2,'out'),(.62,K2),(.84,A1,'in'),(1,A2,'out')],t)
        if t>.62: k['ik']=0
        return k
    return clip(r,name,dur,'Idle_Loop',f,fps=24)
KNEEL=dict(hip=(0,-.42,-.02),spine=(28,8,4),neck=(20,0,0),ua_l=(.45,-.85,.25),ua_r=(-.5,-.8,.3),la_l=(.2,-.9,.35),la_r=(-.1,-.95,.25),fist=.5,foot_l=(.08,.02,-.18),foot_r=(-.08,.02,-.22),fp_l=55,fp_r=55)
