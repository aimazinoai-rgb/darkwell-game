# V31 kahraman kafası: MakeHuman/MPFB (CC0) gövdesinin kafası, sınıf başına kemik yapısı + ifade hedefleri, bir kat Catmull-Clark alt bölme, yüze büyütülmüş doku yerleşimi
import numpy as np,gzip,json,sys,os,pickle
from scipy import sparse
sys.path.insert(0,os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','hero')); import mh
from kimlik import KIM,IFADE
D1='/tmp/claude-0/x/yuz/src/src/mpfb/data/targets/'; D2=mh.D+'targets/'; NV=19158
ss=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
def hedef(n,_c={}):
    if n not in _c:
        d=np.zeros((NV,3)); p=next(q for q in(D2+n+'.target.gz',D1+n+'.target.gz') if os.path.exists(q))
        for l in gzip.open(p,'rt'):
            if l[0]=='#' or not l.strip(): continue
            i,x,y,z=l.split()
            if int(i)<NV: d[int(i)]=float(x),float(y),float(z)
        _c[n]=d
    return _c[n]
def ikiz(n): # 'cheek/*-cheek-bones-incr' → iki yan
    return sum(hedef(n.replace('*',s)) for s in 'lr') if '*' in n else hedef(n)
M='macrodetails/'; TABAN={'m':[(M+'caucasian-male-young',1),(M+'universal-male-young-maxmuscle-averageweight',.8),(M+'universal-male-old-averagemuscle-averageweight',.2)],'f':[(M+'caucasian-female-young',1),(M+'universal-female-young-maxmuscle-averageweight',.45),(M+'universal-female-young-averagemuscle-averageweight',.55)]}
class Kafa:
    """iki cinsin ortak kurulumu; topoloji ve doku yerleşimi aynı"""
    def __init__(s,g):
        s.g=g; V,VT,F,FT,G,ws,names,P=pickle.load(open(f'/tmp/claude-0/x/hero/fit_{g}.pkl','rb')); s.V=V; s.ws=ws; s.names=names; s.P=P; G=np.array(G); s.F=F; s.FT=FT; s.VT=VT
        s.raw=mh.base()[0]; 
        for n,w in TABAN[g]: s.raw+=w*hedef(n)
        h=names.index('Head'); i=np.where(ws[:NV,h]>.995)[0]; a=s.raw[i]-s.raw[i].mean(0); b=V[i]-V[i].mean(0); s.gs=(a*b).sum()/(a*a).sum()
        s.hj=mh.idx(mh.RIG['head' if 'head' in mh.RIG else 'Head']['head']['cube_name'])
        # gövdenin 'head' bölgesi: build.py ile aynı kural
        dn=ws.argmax(1); reg=np.array(['head' if names[k] in('Head','neck_01') else 'x' for k in dn]); fb=[k for k in range(len(F)) if G[k]=='body']
        s.yuz=[k for k in fb if sum(reg[v]=='head' for v in F[k])*2>len(F[k]) or (sum(reg[v]=='head' for v in F[k])*2==len(F[k]) and max(sorted(r:=[reg[v] for v in F[k]],reverse=True),key=r.count)=='head')] # sorted: küme sırası her çalıştırmada değişiyordu
        s.parca={'Yuz':s.yuz,'Dis':[k for k in range(len(F)) if G[k] in('helper-upper-teeth','helper-lower-teeth')],'Dil':[k for k in range(len(F)) if G[k]=='helper-tongue'],'GozL':[k for k in range(len(F)) if G[k]=='helper-l-eye'],'GozR':[k for k in range(len(F)) if G[k]=='helper-r-eye'],'Kirpik':[k for k in range(len(F)) if 'eyelashes' in G[k]]}
        # sınırdan uzaklık (halka): boyun dikişi yerinde kalsın
        E={}; 
        for k in s.yuz:
            f=F[k]
            for a,b in zip(f,f[1:]+f[:1]): e=(min(a,b),max(a,b)); E[e]=E.get(e,0)+1
        low=[v for e,c in E.items() if c==1 for v in e if V[v,1]<P['Head'][1]-.02]; d={v:0 for v in low}; q=list(d); nb={}
        for a,b in E: nb.setdefault(a,[]).append(b); nb.setdefault(b,[]).append(a)
        while q:
            v=q.pop(0)
            for u in nb[v]:
                if u not in d: d[u]=d[v]+1; q.append(u)
        s.sol=np.ones(NV); 
        for v,k in d.items(): s.sol[v]=ss(0,5,k)
        s.dikis=len(low)
    def kimlik(s,k): # dünya biriminde fark; s.kay = kafa ekleminin kayması
        d=np.zeros((NV,3))
        for n,w in k: d+=w*ikiz(n)
        d-=d[s.hj].mean(0); return d*s.gs*s.sol[:,None]
    def ifade(s,L):
        d=np.zeros((NV,3))
        for n,w in L: d+=w*ikiz('expression/units/caucasian/'+n)
        return d*s.gs*s.sol[:,None]
def bol(F):
    """Catmull-Clark: yeni köşeler = S·V. Döner S, dörtgenler, her dörtgenin (ana yüz, yerel köşe) bilgisi"""
    ids=sorted({v for f in F for v in f}); mp={v:i for i,v in enumerate(ids)}; n=len(ids); E={}
    for k,f in enumerate(F):
        for a,b in zip(f,f[1:]+f[:1]): E.setdefault((min(a,b),max(a,b)),[]).append(k)
    ei={e:i for i,e in enumerate(E)}; R=[];C=[];W=[]
    def ad(r,c,w): R.append(r); C.append(c); W.append(w)
    vf={};ve={}
    for k,f in enumerate(F):
        for v in f: vf.setdefault(v,[]).append(k); ad(n+len(E)+k,v,1/len(f))
    for e,L in E.items():
        for v in e: ve.setdefault(v,[]).append(e)
        r=n+ei[e]
        if len(L)==2:
            for v in e: ad(r,v,.25)
            for k in L:
                for v in F[k]: ad(r,v,.25/len(F[k]))
        else:
            for v in e: ad(r,v,.5)
    for v in ids:
        r=mp[v]; fs=vf[v]; es=ve[v]
        if any(len(E[e])!=2 for e in es): ad(r,v,1.); continue
        m=len(fs); ad(r,v,(m-3)/m)
        for k in fs:
            for u in F[k]: ad(r,u,1/m/m/len(F[k]))
        for e in es:
            for u in e: ad(r,u,2/m/m*.5)
    S=sparse.csr_matrix((W,(R,C)),shape=(n+len(E)+len(F),NV)); Q=[];K=[]
    for k,f in enumerate(F):
        m=len(f)
        for j in range(m): a,b,p=f[j],f[(j+1)%m],f[j-1]; Q.append((mp[a],n+ei[(min(a,b),max(a,b))],n+len(E)+k,n+ei[(min(a,p),max(a,p))])); K.append((k,j))
    return S,Q,K
MERK=np.array([.861,.527])
def uvyay(u): # yüzün çevresini büyüten birebir yerleşim (logaritmik merkez büyütme), kafa adası bütün dokuya yayılır
    d=(u-MERK)*np.array([1,1]); r=np.hypot(d[:,0],d[:,1])+1e-9; k=9; R=.40; n=np.log(1+k*r/R)/np.log(1+k); q=d/r[:,None]*n[:,None]; return q
def parca(K,ad,kat=1):
    """→ dict(S, uv, tri, wi): köşe başına ana ağırlık satırı, doku, üçgen"""
    fs=K.parca[ad]; F=[K.F[k] for k in fs]; S,Q,KK=bol(F); key={};VI=[];U=[];T=[]
    for q,(k,j) in zip(Q,KK):
        ft=K.FT[fs[k]]; m=len(ft); u=[K.VT[t] for t in ft]; c=[u[j],(u[j]+u[(j+1)%m])/2,sum(u)/m,(u[j]+u[j-1])/2]; r=[]
        for v,t in zip(q,c):
            z=(v,round(t[0],6),round(t[1],6))
            if z not in key: key[z]=len(VI); VI.append(v); U.append(t)
            r.append(key[z])
        T+=[(r[0],r[1],r[2]),(r[0],r[2],r[3])]
    return dict(S=S,vi=np.array(VI),uv=np.array(U),tri=np.array(T))
def normal(P,vi,T):
    """dikişte bölünen köşeler aynı normali alır"""
    n=np.zeros((vi.max()+1 if len(vi) else 0,3)); A,B,C=(P[T[:,i]] for i in range(3)); fn=np.cross(B-A,C-A)
    for i in range(3): np.add.at(n,vi[T[:,i]],fn)
    n/=np.maximum(np.linalg.norm(n,axis=1,keepdims=True),1e-12); return n[vi]
