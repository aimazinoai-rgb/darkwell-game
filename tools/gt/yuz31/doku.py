# yüz dokusu: her şey yüzün 3B ortak koordinatında (m gövdesi, metre) boyanır → python3 doku.py sorc:m barb:m …  (çıktı /tmp/claude-0/x/yuz/t/<sınıf>_<cins>_{c,n,o}.png)
import sys,math
from kafa import *
from scipy.ndimage import map_coordinates,gaussian_filter,distance_transform_edt
from scipy.spatial import cKDTree
from PIL import Image,ImageDraw
from kimlik import DOKU
N=2048; T='/tmp/claude-0/x/yuz/t/'; os.makedirs(T,exist_ok=True); REF=np.array([148,106,84])/255
def yerlesim(q,ad,P):
    """parçanın dokudaki yeri: ana yüz üstte, küçük parçalar alt şeritte"""
    from scipy.sparse.csgraph import connected_components
    U=q['uv'].copy(); t=q['tri']; n=len(U); A=sparse.coo_matrix((np.ones(len(t)*2),(np.r_[t[:,0],t[:,1]],np.r_[t[:,1],t[:,2]])),shape=(n,n)); c,l=connected_components(A,directed=False); O=np.zeros_like(U); kod=np.zeros(n,int)
    def koy(m,b,k): a=U[m]; s=a.max(0)-a.min(0); O[m]=np.array(b[:2])+(a-a.min(0))/s*(np.array(b[2:])-b[:2]); kod[m]=k
    if ad=='Yuz':
        for i in range(c):
            m=l==i; a=U[m].min(0)
            if m.sum()>5000: w=uvyay(U[m]); U[m]=w; koy(m,(.004,.166,.996,.996),1)
            elif a[0]>.7: koy(m,(.004,.004,.24,.158),2)
            elif a[0]>.2: koy(m,(.25,.004,.5,.158),3)
            else: koy(m,(.51,.004,.57,.075) if a[0]<.05 else (.51,.083,.57,.158),4)
    elif ad=='Dis':
        for i in range(2): m=l==i; koy(m,(.58,.004,.86,.075) if P[m][:,1].mean()>1.576 else (.58,.083,.86,.158),5)
    elif ad=='Dil': koy(np.ones(n,bool),(.87,.004,.996,.158),6)
    return O,kod
def tara(U,t,n=N):
    """doku pikseli → üçgen no ve ağırlık"""
    I=-np.ones((n,n),np.int32); B=np.zeros((n,n,3),np.float32); X=U*[1,-1]*n+[0,n]-.5
    for k,(a,b,c) in enumerate(t):
        p=X[[a,b,c]]; x0,y0=np.floor(p.min(0)).astype(int); x1,y1=np.ceil(p.max(0)).astype(int); x0=max(x0,0);y0=max(y0,0); x1=min(x1,n-1);y1=min(y1,n-1)
        d=(p[1,1]-p[2,1])*(p[0,0]-p[2,0])+(p[2,0]-p[1,0])*(p[0,1]-p[2,1])
        if abs(d)<1e-9: continue
        gx,gy=np.meshgrid(np.arange(x0,x1+1),np.arange(y0,y1+1)); u=((p[1,1]-p[2,1])*(gx-p[2,0])+(p[2,0]-p[1,0])*(gy-p[2,1]))/d; v=((p[2,1]-p[0,1])*(gx-p[2,0])+(p[0,0]-p[2,0])*(gy-p[2,1]))/d; w=1-u-v; m=(u>=-1e-4)&(v>=-1e-4)&(w>=-1e-4)
        if m.any(): I[gy[m],gx[m]]=k; B[gy[m],gx[m]]=np.stack([u[m],v[m],w[m]],1)
    return I,B
def kur():
    yol=T+'../taban.pkl'
    if os.path.exists(yol): return pickle.load(open(yol,'rb'))
    K=Kafa('m'); V=K.V[:NV]; TT=[];UU=[];KK=[];PP=[];off=0; Q={}
    for ad in('Yuz','Dis','Dil'):
        q=parca(K,ad); P=(q['S']@V)[q['vi']]; O,kod=yerlesim(q,ad,P); q['O']=O; q['kod']=kod; Q[ad]=q; TT.append(q['tri']+off); UU.append(O); KK.append(kod); PP.append(P); off+=len(P)
    t=np.concatenate(TT); I,B=tara(np.concatenate(UU),t)
    # gölgelik: köşeden yukarı yarıküreye ışın
    import bpy,mathutils; from mathutils.bvhtree import BVHTree
    P=np.concatenate(PP); q=Q['Yuz']; n1=normal((q['S']@V)[q['vi']],q['vi'],q['tri']); ny=len(n1); bv=BVHTree.FromPolygons([tuple(p) for p in P[:ny]],q['tri'].tolist()); r=np.random.default_rng(1); D=r.normal(size=(48,3)); D/=np.linalg.norm(D,axis=1,keepdims=True); ao=np.ones(len(P))
    for i in range(ny):
        d=D*np.where((D@n1[i])<0,-1,1)[:,None]; h=0;w=0; o=mathutils.Vector(P[i]+n1[i]*.0006)
        for e in d: c=e@n1[i]; w+=c; g=bv.ray_cast(o,mathutils.Vector(e),.05); h+=c*(0 if g[0] is None else 1-g[3]/.05)
        ao[i]=1-h/w
    lf=set(int(k) for k in json.load(gzip.open('/tmp/claude-0/x/yuz/src/src/mpfb/data/uv_layers/lips_solid.json.gz'))); ic=lambda f: min(K.VT[t][1] for t in K.FT[f])<.14 # ağız içi adası
    L_=[f for f in K.yuz if f in lf and not ic(f)]; dis=set(v for f in K.yuz if f not in lf and not ic(f) for v in K.F[f]); hal={v:0 for f in L_ for v in K.F[f] if v in dis}; qq=list(hal); nb={}
    for f in L_:
        for a_,b_ in zip(K.F[f],K.F[f][1:]+K.F[f][:1]): nb.setdefault(a_,[]).append(b_); nb.setdefault(b_,[]).append(a_)
    while qq:
        v=qq.pop(0)
        for u in nb.get(v,[]):
            if u not in hal: hal[u]=hal[v]+1; qq.append(u)
    vv=np.zeros(NV)
    for v,k in hal.items(): vv[v]=np.clip((k-1.5)/1.,0,1)
    dudak=(q['S']@vv)[q['vi']]
    def har(n): return (q['S']@np.linalg.norm(hedef(n),axis=1))[q['vi']]
    ek={'dudak':dudak,'goz':har('expression/units/caucasian/eye-left-closure')+har('expression/units/caucasian/eye-right-closure')}
    k=I.clip(0); mk=lambda a: (np.concatenate([a,np.zeros((len(P)-ny,)+a.shape[1:])]) if len(a)<len(P) else a)[t[k]]
    f=lambda a: (mk(a)*(B[...,None] if a.ndim>1 else B)).sum(2)
    R=dict(I=I,pos=f(P).astype('f4'),nor=f(n1).astype('f4'),ao=f(ao).astype('f4'),dudak=f(ek['dudak']).astype('f4'),goz=f(ek['goz']).astype('f4'),kod=np.where(I>=0,np.concatenate(KK)[t[k][...,0]],0),Q=Q); pickle.dump(R,open(yol,'wb')); return R
class Boya:
    def __init__(s):
        s.R=kur(); s.m=s.R['I']>=0; s.P=s.R['pos'][s.m]; s.kod=s.R['kod'][s.m]; s.yz=s.kod==1; s.r=np.random.default_rng(5); y=np.flatnonzero(s.yz); s.yt=y[::3]; s.tr=cKDTree(s.P[s.yt]); s.yx=np.argwhere(s.m)
    def gur(s,b,seed=0,o=1,es=(1,1,1),P=None): # 3B değer gürültüsü, b = en iri dalga (m)
        P=s.P if P is None else P; t=0;a=1;top=0
        for k in range(o):
            g=np.random.default_rng(seed*31+k).random((48,48,48)).astype('f4'); t=t+a*map_coordinates(g,(P*np.array(es)/b*2**k+7).T,order=1,mode='grid-wrap'); top+=a; a*=.5
        return t/top
    def uvde(s,Q): d,i=s.tr.query(Q); return s.yx[s.yt[i]],d
    def kil(s,L,w=1.2): # 3B kıl listesi → örtü katmanı (2 kat örnekleme)
        im=Image.new('L',(N*2,N*2)); d=ImageDraw.Draw(im); n=[len(l) for l in L]; q,ds=s.uvde(np.concatenate(L)); a=0
        for i,k in enumerate(n):
            p=q[a:a+k]; dd=ds[a:a+k]; a+=k
            if dd.max()>.004 or np.abs(np.diff(p,axis=0)).max()>90: continue
            p=(p[:,::-1]*2+1).astype(float); h=len(p)
            for j in range(h-1): d.line([tuple(p[j]),tuple(p[j+1])],fill=255,width=max(1,int(round(2*w*(1.25-.8*j/h)))))
        return np.asarray(im.resize((N,N),Image.LANCZOS),float)[s.m]/255
G_=np.array([.028,1.6375,.065])
def yap(B,c,g,D):
    P=B.P; x,y,z=P.T; ax=np.abs(x); r=B.r; yas=D.get('yas',.3); m=B.yz; on=ss(.0,.045,z); n1=B.gur(.03,1,3); n2=B.gur(.006,2,3); n3=B.gur(.0016,3,2); blob=lambda cx,cy,cz,sx,sy,sz: np.exp(-((ax-cx)/sx)**2-((y-cy)/sy)**2-((z-cz)/sz)**2)
    # --- yükseklik (m): gözenek + ince çizgi + yaş kırışığı
    pi=B.yt; ps=P[pi[r.random(len(pi))<min(1,150000/len(pi))]]; d,i=cKDTree(ps).query(P); pz=.00033*(1+.7*blob(.012,1.612,.09,.02,.018,.05)+.5*blob(.03,1.605,.08,.022,.02,.04)); goze=np.exp(-(d/pz)**2)*(.55+.9*r.random(len(ps))[i]); goze*=.35+.65*on
    sirt=lambda f: np.abs(np.sin(f)); w1=B.gur(.012,8,2)-.5; w2=B.gur(.004,9,2)-.5; ince=sirt((y+.35*x)*2600+w1*16+w2*9)*sirt((y-.5*x+.3*z)*2300+w1*14+w2*9)
    alin=ss(1.668,1.678,y)*(1-ss(1.703,1.716,y))*ss(.02,.06,z)*(1-ss(.038,.055,ax)); cizgi=lambda f,k: np.exp(-((np.mod(f,1)-.5)/k)**2); al=alin*(cizgi((y-1.655+.0035*np.cos(x*50)+.010*w1)/.0098,.11)*ss(.34,.62,B.gur(.022,12,2))+.35*cizgi((y+.012*w1+.003*w2)/.0041,.13)*ss(.45,.7,B.gur(.012,13,2)))*(.7+.6*n2)
    ex=ax-.0465; ey=y-1.6375; ka=np.hypot(ex,ey); ac=np.arctan2(ey,ex); kaz=ss(.001,.006,ka)*(1-ss(.012,.024,ka))*(ex>-.002)*(np.abs(ac)<.95)*cizgi(ac/.36+.5+.9*w1,.12)*on
    catik=np.exp(-((ax-.0085-.10*(y-1.655))/.0011)**2)*ss(1.648,1.654,y)*(1-ss(1.667,1.676,y))*on; galt=blob(.029,1.6225,.075,.014,.006,.03)*cizgi((y+.18*(ax-.029))/.0032+w1*.6,.14); boyun=ss(1.525,1.532,y)*(1-ss(1.545,1.552,y))*cizgi((y+.004*w1)/.0125,.09)*ss(.02,.05,z)
    dd=B.R['dudak'][B.m]; dud=ss(.22,.80,dd+.14*(n3-.5))*m; dc=dud*cizgi(x/.0017+.8*w1,.2)
    h=-goze*.000055*(1-dud)-ince*.000012*(1+yas)+(n2-.5)*.00010+(n3-.5)*.000035-yas*(al*.00030+kaz*.00038+catik*.0005+galt*.00022+boyun*.0003)-dc*.00012
    # --- renk
    C=np.tile(REF,(len(P),1)); mul=lambda a,k: C.__imul__(1+(np.array(a)-1)*np.clip(k,0,1)[:,None])
    C*=(1+.16*(n1-.5)+.12*(n2-.5)+.06*(n3-.5))[:,None]; kiz=np.clip(blob(0,1.609,.105,.016,.014,.03)*.9+blob(.036,1.608,.075,.02,.016,.04)*.75+blob(.08,1.625,0,.02,.04,.05)*.8+blob(0,1.560,.09,.02,.012,.04)*.3,0,1)*(.6+.8*B.gur(.012,14,2)); mul((1.08,.85,.80),kiz*D.get('kizil',1)); mul((.84,.76,.80),blob(.027,1.628,.07,.017,.009,.03)*(.35+yas*.55)); mul((1.03,1.02,.95),ss(1.655,1.70,y+.02*w1)*on*.5)
    lek=ss(.70,.80,B.gur(.005,21,2)); mul((.80,.68,.58),lek*(.25+yas*.45)*m); dam=1-np.abs(B.gur(.009,23,2)*2-1); mul((.93,.93,1.0),ss(.93,.99,dam)*.35*(1-on)); mul((.72,.62,.58),goze*.42*(1-dud)); mul((.78,.66,.62),np.clip(yas*(al*.45+kaz*.8+catik+galt*.5+boyun*.5),0,1))
    dk=np.array(D.get('dudak',(.95,.80,.78))); mul(dk,dud*.85); mul((.80,.7,.7),dc*.4); mul((.75,.45,.42),np.exp(-((dd-.55)/.10)**2)*0)
    gm=B.R['goz'][B.m]; kapak=ss(.12,.32,gm)*m; mul(D.get('far',(.86,.74,.74)),kapak*D.get('farG',.55))
    # sakal gölgesi, kaş, kirli sakal, yara, boya
    ort=np.zeros(len(P)); kr=np.array(D.get('kil',(46,32,24)))/255; jaw=ss(.0,.02,z+.03)*(1-ss(1.592,1.600,y+.10*(ax-.03).clip(0)))*ss(1.520,1.535,y+.25*(z-.05).clip(-.05,0))*(1-dud); biyik=ss(1.586,1.589,y)*(1-ss(1.5965,1.599,y))*(1-ss(.028,.034,ax))*(z>.07); sk=np.clip(np.maximum(jaw*(1-.75*blob(.045,1.60,.06,.02,.014,.05)),biyik),0,1)
    def tel(M,n,boy,yon,w): # M bölgesine n kıl
        a=np.flatnonzero(m&(r.random(len(m))<M)); a=r.choice(a,min(n,len(a)),False); p0=P[a]; nn=B.R['nor'][B.m][a]; d=yon(p0)+r.normal(0,.28,(len(a),3)); d-=nn*(d*nn).sum(1,keepdims=True); d/=np.linalg.norm(d,axis=1,keepdims=True); b=boy*(.6+.8*r.random(len(a)))[:,None]; return B.kil([np.stack([p+q*l*t for t in(0,.5,1)]) for p,q,l in zip(p0,d,b)],w)
    if D.get('sakal'):
        s_=D['sakal']; mul((.70,.71,.74),sk*.45*s_*(.6+.7*n1)); k=tel(sk,int(26000*s_),.0022,lambda p:np.stack([p[:,0]*4,-np.ones(len(p)),p[:,0]*0+.2],1),.55); ort=np.maximum(ort,k*.8)
    sac=np.maximum(ss(1.694,1.716,y+.35*(ax-.03).clip(0)+.02*w1+.01*w2),(1-ss(-.02,.0,z))*ss(1.585,1.60,y)*0+ss(1.612,1.622,y)*(1-ss(.012,.026,z))*(ax>.05))*m*(1-blob(.082,1.62,-.005,.014,.03,.02)); k=tel(sac,30000,.003,lambda p:np.stack([p[:,0]*6,p[:,1]*0-.2,-np.ones(len(p))],1),.55); sr=np.clip(sac,0,1)*D.get('sacK',.45)*(.75+.5*n3); C=C*(1-sr[:,None])+kr*.75*sr[:,None]; ort=np.maximum(ort,k*.75)
    ks=D.get('kas',{}); L=[]; M=int(760*ks.get('sik',1))
    for sg in(-1,1):
        t=r.random(M)**.92; xb=.0085+t*.043; yk=1.6552+ks.get('y',0)+ks.get('kalk',.0065)*np.sin(np.clip(t*1.15,0,1)*np.pi*.72)-ks.get('dus',.010)*np.clip(t-.62,0,1)**1.3*2.2; kl=ks.get('kal',.0042)*(1-.72*t**2.2)*(.45+.55*ss(0,.12,t)); u=r.normal(0,.52,M).clip(-1.5,1.5); yb=yk+u*kl
        _,i=cKDTree(np.stack([P[m&(z>.02)][:,0],P[m&(z>.02)][:,1]],1)).query(np.stack([sg*xb,yb],1)); p0=P[m&(z>.02)][i]; ang=np.pi/2*(1-ss(0,.32,t))*.85+(-u*.55+.12)*ss(.1,.4,t)-.25*t; dv=np.stack([sg*np.cos(ang),np.sin(ang),-.35*np.cos(ang)],1)+r.normal(0,.10,(M,3)); b=(ks.get('boy',.0068)*(.6+.7*r.random(M))*(1-.3*t))
        L+=[np.stack([a+q*l*s_+np.array([0,-l*.12*s_*s_,0]) for s_ in(0,.33,.66,1)]) for a,q,l in zip(p0,dv,b)]
    k=B.kil(L,.95); ort=np.maximum(ort,k*.80); mul((.74,.66,.62),gaussian_filter_m(B,k,7)*.6)
    if D.get('cil'): i=cKDTree(P[r.choice(np.flatnonzero(m),2600)]).query(P)[0]; mul((.80,.62,.50),np.exp(-(i/.00075)**2)*D['cil']*(blob(.025,1.61,.09,.035,.02,.05)))
    C=C*(1-ort[:,None])+kr*(.75+.5*r.random(len(P)))[:,None]*ort[:,None]; h+=ort*.00016
    for L,gen,der in D.get('yara',[]): # kapanmış kesik: solgun, parlak, kenarı kabarık
        q=np.array(L,float); t=np.linspace(0,1,120); s_=np.linspace(0,1,len(q)); q=np.stack([np.interp(t,s_,q[:,j]) for j in range(2)],1)+r.normal(0,.00025,(120,2)); q[:,1]+=0; d,i=cKDTree(q).query(np.stack([x,y],1)); u=np.sin(np.pi*np.clip(t[i],.03,.97))**.5; e=np.exp(-(d/(gen*u))**2)*(z>.0)*m*(ax<.075); ke=np.exp(-((d-gen*1.7*u)/(gen*.8))**2)*(z>0)*m; C=C*(1-e[:,None]*.85)+np.array([.70,.47,.41])*e[:,None]*.85; mul((1.08,.80,.76),ke*.5); h+=-e*der+ke*der*.45+e*cizgi(t[i]*22,.2)*der*.4
    pur=.50-.10*blob(0,1.62,.10,.02,.05,.05)-.05*blob(0,1.69,.08,.05,.02,.05)+.10*(n2-.5)+.10*ss(.3,.9,goze); pur=np.where(dud>.3,.36,pur)
    if D.get('boya'): b,rk=D['boya'](x,y,z,ax,dict(n1=n1,n2=n2,n3=n3,ss=ss,blob=blob,ort=ort,goze=goze)); b=np.clip(b,0,1)*m; C=C*(1-b[:,None])+np.array(rk)/255*b[:,None]*(.8+.4*n2)[:,None]; pur=pur+b*.2; h+=b*.00004
    ao=B.R['ao'][B.m]; C*=(ss(-.15,.75,ao)*.42+.58)[:,None]; mul((1.0,.62,.52),(1-ss(.15,.7,ao))*.8*m)
    seam=1-ss(1.522,1.545,y+.30*(z*0)); C=np.where((seam*m)[:,None]>0,C*(1-seam[:,None])+REF*(1+.10*(n1-.5))[:,None]*seam[:,None],C)
    # ağız içi, boyun parçası, göz çukuru, diş, dil
    for kk,rn,pr in((2,(.24,.055,.045),.35),(4,(.42,.15,.12),.35),(6,(.50,.20,.18),.32)): a=B.kod==kk; C[a]=np.array(rn)*(.75+.5*n2[a])[:,None]*(ss(.05,.09,z[a])*.75+.25)[:,None] if kk!=4 else np.array(rn)*(.8+.4*n2[a])[:,None]; pur[a]=pr; h[a]=(n3[a]-.5)*.0002
    a=B.kod==3; C[a]=REF*(1+.16*(n1[a]-.5)+.12*(n2[a]-.5))[:,None]
    a=B.kod==5; yay=np.arctan2(x[a],z[a]-.045); dl=np.abs(np.mod(yay/.205,1)-.5); C[a]=np.array(D.get('dis',(196,178,146)))/255*(1-.62*ss(.40,.5,dl))[:,None]*(.86+.3*n2[a])[:,None]*(ss(.035,.075,z[a])*.6+.4)[:,None]; kn=np.abs(y[a]-1.5765); C[a]=np.where((kn>.0095)[:,None],C[a]*.35+np.array([.48,.20,.17])*.65,C[a]); pur[a]=.22; h[a]=-ss(.40,.5,dl)*.0006
    rr=np.hypot(x,z-.045); ii=np.flatnonzero(a); bb=((np.arctan2(x[ii],z[ii]-.045)+np.pi)/(2*np.pi)*90).astype(int).clip(0,89)*2+(y[ii]>1.5765); mx=np.zeros(180); np.maximum.at(mx,bb,rr[ii]); ic=np.zeros(len(x),bool); ic[ii]=rr[ii]<mx[bb]-.0042; C[ic]=np.array([.20,.060,.050])*(.8+.4*n2[ic])[:,None]; pur[ic]=.5; h[ic]=0 # dişin iç yüzü ve damak
    # --- haritalar
    def dol(a,bos): # kenarları dışarı taşır (dikiş izi olmasın)
        q=np.zeros((N,N)+a.shape[1:],'f4'); q[B.m]=a; j=dol.j; return q[j[0],j[1]]
    dol.j=distance_transform_edt(~B.m,return_distances=False,return_indices=True)
    H=dol(h,0); PO=dol(P,0); lu=np.linalg.norm(np.roll(PO,-1,1)-np.roll(PO,1,1),axis=2); lv=np.linalg.norm(np.roll(PO,-1,0)-np.roll(PO,1,0),axis=2); sinir=(lu>.012)|(lv>.012); hx=(np.roll(H,-1,1)-np.roll(H,1,1))/np.maximum(lu,2e-5); hy=(np.roll(H,-1,0)-np.roll(H,1,0))/np.maximum(lv,2e-5); hx[sinir]=0;hy[sinir]=0; hx=np.clip(hx,-1.2,1.2);hy=np.clip(hy,-1.2,1.2); nn=np.stack([-hx,hy,np.ones_like(hx)],-1); nn/=np.linalg.norm(nn,axis=2,keepdims=True)
    sv=lambda k,a: Image.fromarray((np.clip(a,0,1)*255+.5).astype('u1')).save(f'{T}{c}_{g}_{k}.png',compress_level=1)
    sv('c',dol(C,0)); sv('n',nn*.5+.5); sv('o',dol(np.stack([np.where(m,ss(-.1,.8,ao),np.array([1,1,.16,1,.42,.62,.36,1])[np.clip(B.kod,0,7)]*np.where(ic,.5,1)),np.clip(pur,.12,.95),0*pur],1),0))
def gaussian_filter_m(B,k,s): q=np.zeros((N,N),'f4'); q[B.m]=k; return np.clip(gaussian_filter(q,s)[B.m]*1.6,0,1)
if __name__=='__main__':
    B=Boya()
    for a in sys.argv[1:]: c,g=a.split(':'); yap(B,c,g,DOKU[c][g]); print(a)
