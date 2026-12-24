# V30 kanatlar: w_tuy (yıpranmış leş kuşu tüyü), w_zar (kemik parmaklı yırtık deri), w_kem (kefen sarkan iskelet kanat). Yalnız sağ taraf; sol oyunda aynalanır.
# Renk nötr pişer (oyunda çarpan), 'e' = damar/tüy sapı maskesi (oyunda parıltı rengi). python3 kanat.py w_tuy 1536
import sys,os; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from esya import *
KOL=np.array([[0,0,0],[.10,.17,-.05],[.27,.36,-.10],[.45,.40,-.15],[.62,.30,-.19],[.74,.10,-.21]])
def nrm(v): v=np.asarray(v,float); return v/np.linalg.norm(v)
def tuy(kok,d,dis,L,w,r,egri=.12,yirt=.5,n=5,m=13):
    """tek tüy: kok->d boyunca, dis = yüzey normali"""
    d=nrm(d); s=nrm(np.cross(d,dis)); dis=nrm(np.cross(s,d)); V=[]; cen=r.uniform(.05,.95,3); der=r.uniform(.25,.8,3)*yirt
    for j in range(m):
        t=j/(m-1); g=w*np.sin(np.pi*min(1,.16+t*.70))**.65*(1-t**9*.9)
        for k in range(n):
            u=(k/(n-1)-.5)*2; q=g*(1-.35*(u>0)) # dar dış kenar
            for c,de in zip(cen,der): q*=1-de*np.exp(-((t-c-.05*abs(u))/.035)**2)*(abs(u)>.6)
            V.append(kok+d*(t*L)+s*(u*q+.05*L*t*t)+dis*(-egri*L*t*t+.012*(1-u*u)*(1-t)-abs(u)*.006))
    F=[(j*n+k,(j+1)*n+k,(j+1)*n+k+1,j*n+k+1) for j in range(m-1) for k in range(n-1)]; v,f=solid(V,F,.0028,0); return v,f,(kok,d,s,L,w)
def tuym(q,kir,ton):
    kok,d,s,L,w=q
    def g(P,N):
        R=P-kok; t=(R@d)/L; u=(R@s)-.05*L*t*t; a=np.abs(u); n=fbm(P*22,4,int(kir*100)); bar=np.sin((t*L+a*.75)*620+n*2.); sap=ss(.0042,.0018,a)*ss(.98,.6,t); yag=ss(-.2,.5,fbm(P*9,3,7+int(kir*10)))
        c=mix(hx(0x9c968c),hx(0x4c4640),ss(.35,1.,t)*.75+.2*yag)*(ton*(.82+.18*bar)*(1-.35*ss(.1,-.3,n)))[:,None]; c=mix(c,hx(0xb8a888),sap*.8); c=mix(c,hx(0x3a1c14),ss(.25,.55,fbm(P*15,3,55))*ss(.45,.1,t)*.55)
        return dict(mic=bar*.0007+sap*.0022+n*.0006,c=c,r=.62+.2*yag,m=0,cav=.75+.25*bar,e=(sap*ss(.9,.1,t))[:,None]*np.ones(3)*.8)
    return g
def kol(E,rad=.026,deri=True):
    P=spline(KOL,34); t=np.linspace(0,1,34); v,f=tube(P,rad*(1.25-.85*t)*(1+.22*np.exp(-((t-.47)/.06)**2)+.15*np.exp(-((t-.02)/.05)**2)),12); v=np.asarray(v); v=v+(.0035*fbm(v*40,3,12))[:,None]
    E.p('Kol',v,f,leather(0x564a42,14) if deri else bone(0x9a9080,0x2a221a,14),lv=2,k=1.6); return P
def w_tuy():
    E=Esya('w_tuy'); E.bakis=(.25,.1); r=np.random.default_rng(4); P=kol(E,.021); on=np.array([-.12,.1,1.])
    def kat(ad,n,a,b,L,W,ac,z,yirt,ton):
        for i in range(n):
            t=i/(n-1); q=a+(b-a)*t; k=P[int(q*33)]+np.array([0,0,z+.0035*(i%2)]); an=ac[0]+(ac[1]-ac[0])*t**1.15+r.normal(0,.035); d=np.array([np.sin(an),-np.cos(an),-.10-.06*t]); l=(L[0]+(L[1]-L[0])*np.sin(np.pi*min(1,t*.62)))*r.uniform(.9,1.06)
            v,f,Q=tuy(k,d,on,l,W*r.uniform(.88,1.1),r,.10,yirt); E.p(f'{ad}{i}',v,f,tuym(Q,r.random(),ton*r.uniform(.85,1.1)),lv=3,uvk=1.)
    kat('U',10,.50,1.,(.46,.72),.056,(.02,.95),-.012,.75,.85); kat('O',10,.06,.52,(.34,.54),.062,(-.28,.02),-.006,.7,.9)
    kat('K',12,.07,.95,(.21,.31),.050,(-.25,.75),.006,.5,1.); kat('S',13,.05,.93,(.10,.15),.036,(-.2,.7),.017,.35,1.1)
    v,f=horn(np.array([KOL[2]+[0,.01,.01],KOL[2]+[.02,.07,.03],KOL[2]+[.06,.10,.05]]),.013,16,9,.03,.6); E.p('Pence',v,f,bone(0x6a5c48,0x17110c,16),lv=1,k=4)
    return E
def w_zar():
    E=Esya('w_zar'); E.bakis=(.25,.1); r=np.random.default_rng(6); P=kol(E,.026); b=P[17]; u=[np.array(q) for q in([.97,.30,-.26],[.90,-.14,-.25],[.63,-.44,-.20],[.33,-.52,-.12])]; X=[]
    for i,e in enumerate(u): # parmak kemikleri
        o=(b+e)/2+np.array([.05,.07,-.03])*(1-.18*i); C=spline(np.array([b,o,e]),20); X.append(C); t=np.linspace(0,1,20); v,f=tube(C,.0125*(1-.72*t)*(1+.35*np.exp(-((t-.5)/.05)**2)+.3*np.exp(-((t-.03)/.05)**2)),9); E.p(f'Par{i}',v,f,leather(0x4c3f38,20+i),lv=2,k=2)
        v,f=horn(np.array([e,e+nrm(e-o)*.045+[0,-.012,.006],e+nrm(e-o)*.075+[0,-.045,.01]]),.0062,12,7,.05,.6); E.p(f'Tir{i}',v,f,bone(0x6a5c48,0x17110c,30+i),lv=1,k=4)
    X.append(spline(np.array([P[4],[.06,-.12,-.05],[.05,-.34,-.05]]),20)); n=15; m=20
    for i in range(4):
        A,B=X[i],X[i+1]; V=[]
        for j in range(m):
            t=j/(m-1)
            for k in range(n): s=k/(n-1); a=A[int(t*19)]*(1-s)+B[int(t*19)]*s; sar=np.sin(np.pi*s); V.append(a+np.array([0,.10*sar*t**2.2,0])*(1 if i else .7)+np.array([-.01,0,-.045])*sar*ss(0,.6,t)+[0,0,.004*np.sin(s*22+i)*t])
        V=np.array(V); F=[]; h=fbm(V*7.5,3,60+i); h2=fbm(V*24,2,70+i)
        for j in range(m-1):
            for k in range(n-1):
                q=(j*n+k,(j+1)*n+k,(j+1)*n+k+1,j*n+k+1); t=j/(m-2); s=(k+.5)/(n-1); c=h[list(q)].mean()+.4*h2[list(q)].mean()
                if t>.35 and .1<s<.9 and c+(t-.35)*.42>.46: continue
                if j==m-2 and h2[q[1]]>.05 and .08<s<.92: continue
                F.append(q)
        us=np.unique(np.array(F)); mp=-np.ones(len(V),int); mp[us]=np.arange(len(us)); v,f=solid(V[us],[tuple(int(mp[c]) for c in q) for q in F],.0035,0)
        def zar(P_,N,i=i,A=A,B=B):
            n_=fbm(P_*14,4,80+i); Z=P_*np.array([1,1,.05]); d=np.abs(vnoise(Z*9+.5*fbm(Z*20,2,83)[:,None],82+i)); d2=np.abs(vnoise(Z*26+.4*fbm(Z*40,2,85)[:,None],84+i)); da=ss(.055,.012,d); db=ss(.07,.02,d2)*.5; ke=ss(.10,.02,np.minimum(np.linalg.norm(P_[:,None]-A[None],axis=2).min(1),np.linalg.norm(P_[:,None]-B[None],axis=2).min(1)))
            c=mix(hx(0x7c6a60),hx(0x3e302c),ss(-.3,.4,n_)); c=mix(c,hx(0x2c1c1a),np.clip(da*.7+db*.4,0,1)); c=mix(c,hx(0x54443c),ke*.6); return dict(mic=da*.003+db*.0012+n_*.0012+.0008*np.sin(P_[:,1]*300+n_*9)*(1-ke),c=c,r=.5+.2*ss(-.2,.4,n_),m=0,cav=.8+.2*ss(-.3,.3,n_),e=(da*ss(-.1,.35,n_))[:,None]*np.ones(3)*.8)
        E.p(f'Zar{i}',v,f,zar,lv=4)
    v,f=horn(np.array([KOL[2]+[0,.01,.01],KOL[2]+[.01,.11,.04],KOL[2]+[.07,.17,.07]]),.018,18,10,.03,.6); E.p('Pence',v,f,bone(0x6a5c48,0x17110c,16),lv=1,k=3)
    return E
def w_kem():
    E=Esya('w_kem'); E.bakis=(.25,.1); r=np.random.default_rng(9); P=kol(E,.017,False)
    v,f=tube(P[1:16]+np.array([.004,-.026,.002]),np.full(15,.007),8); E.p('Kol2',v,f,bone(0x968c7a,0x2a221a,18),lv=1,k=2)
    for i in range(9):
        t=i/8; k=P[int((.42+.58*t)*33)]; an=.02+1.15*t; L=.34+.26*np.sin(np.pi*min(1,.25+t*.6)); d=np.array([np.sin(an),-np.cos(an),-.12]); o=k+d*L*.5+np.array([.05,.03,-.02]); C=spline(np.array([k,o,k+d*L]),18); q=np.linspace(0,1,18)
        v,f=tube(C,.0082*(1-.7*q)*(1+.5*np.exp(-((q-.03)/.05)**2)+.45*np.exp(-((q-.42)/.04)**2)+.35*np.exp(-((q-.74)/.03)**2)),8); E.p(f'Kem{i}',v,f,bone(0xa29882,0x2a221a,40+i),lv=1,k=2)
    for i in range(13): # kemiklerden sarkan kefen şeritleri
        t=i/12; k=P[int((.05+.93*t)*33)]+np.array([0,-.004,.008*(i%2)-.012]); L=r.uniform(.26,.56)*(.75+.4*np.sin(np.pi*t)); w=r.uniform(.026,.05); m=17; n=6; V=[]; fz=r.uniform(0,6)
        for j in range(m):
            q=j/(m-1); 
            for c in range(n): s=(c/(n-1)-.5)*2; V.append(k+np.array([s*w*(1-.45*q**2*(1+.5*np.sin(c*9+i)))+.03*q*np.sin(fz+q*3)+.16*t*q*L*2,-q*L*(1+.10*np.sin(c*5.1+i*2)*(q>.7)),.012*np.sin(s*3.4+fz+q*5)*(.4+q)-.05*q]))
        V=np.array(V); h=fbm(V*20,2,90+i); F=[(j*n+c,(j+1)*n+c,(j+1)*n+c+1,j*n+c+1) for j in range(m-1) for c in range(n-1) if not(j>6 and h[j*n+c]+(j/m-.4)*.3>.42)]
        us=np.unique(np.array(F)); mp=-np.ones(len(V),int); mp[us]=np.arange(len(us)); v,f=solid(V[us],[tuple(int(mp[c]) for c in q) for q in F],.0025,0)
        def kef(P_,N,i=i,k=k,L=L): n_=fbm(P_*18,4,95+i); y=(k[1]-P_[:,1])/L; dk=np.sin(P_[:,0]*1500)*np.sin(P_[:,1]*1500); return dict(mic=dk*.0004+n_*.0014,c=mix(hx(0x8a8276),hx(0x352c26),np.clip(ss(-.1,.5,n_)*.6+ss(.5,1.1,y)*.6,0,1)),r=.9,m=0,cav=.8+.2*dk,e=(ss(.75,1.05,y)*ss(0,.4,n_))[:,None]*np.ones(3)*.55)
        E.p(f'Kef{i}',v,f,kef,lv=3)
    return E
if __name__=='__main__':
    res=int(sys.argv[2]) if len(sys.argv)>2 else 1024
    for ad in sys.argv[1].split(','):
        o=f'/tmp/claude-0/x/b30/{ad}'; os.makedirs(o,exist_ok=True)
        try: E=globals()[ad](); E.build(); E.unwrap(); E.bake(o,res,E.__dict__.get('ext',.006)); E.mer_=1; yaz(E,o+'/ham.glb'); say('MERKEZ',ad,E.mer.round(4).tolist()); bak(E,o+'/g.png',*E.bakis); say('BITTI',ad)
        except Exception: import traceback; traceback.print_exc(); say('HATA',ad)
