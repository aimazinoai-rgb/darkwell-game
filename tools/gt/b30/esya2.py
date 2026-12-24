# ---------------------------------------------------------------- gövde zırhları
from bpy import data as _d
def zincirdoku(s=.0085):
    b=metal(0x55504a,0x4a2614,0xa8a094,k=71,dent=0.,ru=.9)
    def g(P,N):
        o=b(P,N); a=np.arctan2(P[:,0],P[:,2])*.19; u=a/s; v=P[:,1]/s; r=9
        k=0
        for w in(0,.5): du=(u+w)%1-.5; dv=(v*1.+w)%1-.5; rr=np.sqrt(du**2+(dv*.85)**2); k=np.maximum(k,ss(.13,.04,np.abs(rr-.36))*(.75+.25*np.sin(np.arctan2(dv,du)*1.+w*6)))
        o['mic']=np.asarray(o['mic'])*.3+k*.0030; o['c']=o['c']*(.22+.78*k)[:,None]; o['cav']=.35+.65*k; o['m']=np.clip(k*1.2,0,1)*.9; o['r']=.42+.3*(1-k); return o
    return g
def nakis(g,renk,ps,bw,k=1): # kumaş kenarında işleme
    T=KD(ps)
    def h(P,N):
        o=dict(g(P,N)); d=T.query(P)[0]; b=ss(bw,bw*.86,d); w=np.sin((P[:,0]+P[:,2])*230)*np.sin(P[:,1]*230+np.sin((P[:,0]-P[:,2])*90)*2); o['mic']=np.asarray(o['mic'])+b*(.0022+.0014*(w>0)); o['c']=mix(o['c'],hx(renk)*(.55+.6*(w>0))[:,None],b*.9); return o
    return h
def govde(tur,u):
    V0,F,w,names,W,_,_,sg=beden(); E=Esya(f'c_{tur}'+('_u' if u else '')); H=lambda n:W[n][:3,3]; ua,nk,s3,pv,s1=H('upperarm_l'),H('neck_01'),H('spine_03'),H('pelvis'),H('spine_01'); sx=abs(ua[0]); E.bakis=(.42,.12)
    ko=w[:,[i for i,n in enumerate(names) if any(q in n for q in('lowerarm','hand','index','middle','ring','pinky','thumb','thigh','calf','foot','ball','Head'))]].sum(1)
    yb=pv[1]-.02; ben=lambda ust,yan,alt:(lambda C:(C[:,1]<ust+.35*np.abs(C[:,0])*0)&(C[:,1]>alt)&(np.abs(C[:,0])<yan)&((np.hypot(C[:,0],C[:,2]-nk[2]*.6)>.062)|(C[:,1]<nk[1]-.03)))
    X,Y,Z=np.eye(3); zc=lambda S,y,yan=.20:(lambda q:((q[:,2].max()+q[:,2].min())/2,np.ptp(q[:,0])/2,np.ptp(q[:,2])/2))(S[np.abs(S[:,0])<yan][np.argsort(np.abs(S[np.abs(S[:,0])<yan][:,1]-y))[:40]])
    S=smooth(V0,F,14)
    def kem(ad,y,h,th,g,ek=1.06,**k): z,rx,rz=zc(S,y); v,f=bant((0,y,z),Z,X,rz*ek,rx*ek,h,th,44,**k); E.p(ad,v,f,g,lv=2,dec=.6); return z,rx*ek,rz*ek
    def omuz(L,g,**k):
        for sd in(1,-1): c=np.array([sd*(sx-.012),ua[1]-.035,ua[2]]); v,f,r=pad(c,sd,L=L,**k); E.p(f'Omuz{sd}',v,f,g(r),lv=2,dec=.7)
    if tur=='plaka':
        v,f,_=shell(S,F,w,ben(nk[1]+.02,sx+.05,yb),.006,.004); E.p('Ic',v,f,zincirdoku(),lv=2,dec=.4)
        sek=lambda A:A+np.stack([0*A[:,0],0*A[:,0],np.where(A[:,2]>.02,.020*np.exp(-(A[:,0]/.05)**2)*ss(s1[1]-.02,s3[1],A[:,1]),0)],1)
        gg=lambda C:(C[:,1]>s1[1]+.02)&(C[:,1]<nk[1]-.035)&(np.abs(C[:,0])<sx-.045)&(np.abs(C[:,2])>.02)
        v,f,_w,r=armor(V0,F,w,gg,.023,.007,sm=50,shape=sek); E.p('Gogus',v,f,ir(u,80,r,bw=.017),lv=2,dec=.55,uvk=1.4)
        for i in range(4): # karın ve kalça levhaları
            y=s1[1]+.03-i*.052; z,rx,rz=zc(S,max(y,pv[1]-.0)); v,f,r=lathe((0,y+.035,z),(0,y-.040,z),[(0,1.),(.2,1.02),(.9,1.09+.02*i),(1,1.12+.02*i)],36,(rx*1.12,rz*1.16)) ; V1=v[:len(v)//2]; Fh=[q for q in f if max(q)<len(V1)]; v,f=solid(V1,Fh,.005,1); E.p(f'Kat{i}',v,f,ir(u,82+i,rimpts(V1,Fh),bw=.011),lv=2,dec=.6)
        z,rx,rz=zc(S,nk[1]-.01,.09); v,f,r=lathe((0,nk[1]-.055,z),(0,nk[1]+.035,z-.006),[(0,.118),(.3,.092),(.8,.084),(1,.094)],26,(1.,.98)); E.p('Bogaz',v,f,ir(u,86,r,bw=.010),lv=2,dec=.6)
        omuz(3 if not u else 4,lambda r:ir(u,87,r,bw=.014),R=.118,flare=.014,thick=.006)
        kem('Kemer',s1[1]+.012,.040,.007,leather(0x1c120c,60),1.17); z,rx,rz=zc(S,s1[1]+.012); v,f=toka((0,s1[1]+.012,z+rz*1.2),Z,Y,.026,.024,.0042); E.p('Toka',v,f,ir(u,55,col=0x9a7638 if u else 0x7a7268),lv=1,k=2)
        if u:
            c=(0,s3[1]+.035,max(zc(S,s3[1]+.035)[0]+zc(S,s3[1]+.035)[2]+.040,.0)); v,f=kafatasi(c,.052)[:2]; E.p('Kafa',v,f,ir(0,90,col=0x9c7434,ru=.3,dent=.2),lv=1,k=2)
            for sd in(1,-1):
                for j,(a,l) in enumerate(((.15,.075),(.55,.095),(.95,.07))): c0=np.array([sd*(sx-.012),ua[1]-.035,ua[2]]); d=np.array([sd*np.sin(a),np.cos(a),0]); v,f=diken(c0+d*.128,d,l,.013,(sd*.15,.2,0)); E.p(f'Dk{sd}{j}',v,f,ir(0,91,col=0x8a8278),lv=1,k=1.5)
    elif tur=='zincir':
        z0=pv[1]-.13; v,f,_=shell(S,F,w,ben(nk[1]+.0,sx+.09,pv[1]-.01),.010,.004); E.p('Orgu',v,f,zincirdoku(),lv=3,dec=.35,uvk=1.6)
        z,rx,rz=zc(S,pv[1]); n=48; pr=[(0,1.),(.4,1.06),(1,1.13)]; v,f,r=lathe((0,pv[1]+.03,z),(0,z0,z),pr,n,(rx*1.08,rz*1.1)); V1=v[:len(v)//2].copy(); Fh=[q for q in f if max(q)<len(V1)]; a=np.arctan2(V1[:,0],V1[:,2]-z); t=ss(pv[1]+.03,z0,V1[:,1]); V1[:,1]+=t*(.018*np.sin(a*9)+.012*np.sin(a*4+1)); V1*=1; V1[:,[0,2]]*=(1+t*.03*np.sin(a*11))[:,None]; v,f=solid(V1,Fh,.004,1); E.p('Etek',v,f,zincirdoku(),lv=3,dec=.35,uvk=1.3)
        # göğüste çapraz deri kayış + omuz deri/demir
        omuz(2,(lambda r:leather(0x3a2418,62,r)) if not u else (lambda r:ir(1,87,r,bw=.012)),R=.116,flare=.012,thick=.007)
        kem('Kemer',s1[1]+.0,.058,.008,leather(0x20140d,60),1.12); z,rx,rz=zc(S,s1[1]); v,f=toka((0,s1[1],z+rz*1.18),Z,Y,.03,.032,.005); E.p('Toka',v,f,ir(u,55,col=0x9a7638 if u else 0x7a7268),lv=1,k=2)
        B=BVHTree.FromPolygons([tuple(q) for q in S],F)
        def kosul(ad,p0,p1,wd,g):
            c=[]; 
            for t in np.linspace(0,1,22): x,y=p0[0]+(p1[0]-p0[0])*t,p0[1]+(p1[1]-p0[1])*t; r_=B.ray_cast(Vector((x,y,.6)),Vector((0,0,-1))); c.append((x,y,(r_[0].z if r_[0] else .1)+.019))
            c=np.array(c); d=np.array([p1[0]-p0[0],p1[1]-p0[1],0.]);d/=np.linalg.norm(d); s_=np.array([-d[1],d[0],0])*wd; V=np.concatenate([c-s_,c+s_]); m=len(c); f=[(i,i+1,i+1+m,i+m) for i in range(m-1)]; nn=np.cross(V[1]-V[0],V[m]-V[0]); f=f if nn[2]>0 else [q[::-1] for q in f]; r=rimpts(V,f); v,f=solid(V,f,.007,1); E.p(ad,v,f,g(r),lv=2,dec=.7)
        kosul('Capraz',(sx*.72,nk[1]-.045),(-sx*.70,s1[1]+.03),.022,lambda r:leather(0x2a1a11,63,r))
        if u: kosul('Onluk',(0,nk[1]-.10),(0,s1[1]+.03),.075,lambda r:nakis(cloth(0x4a1512,0x1a0808,nk[1],s1[1]),0x9c7434,r,.012))
    elif tur=='deri':
        v,f,_w,r=armor(V0,F,w,ben(nk[1]-.012,sx-.02,pv[1]-.0),.013,.007,sm=12); lk=leather(0x3b2618 if not u else 0x241714,64,r)
        def pan(P,N): # dikili paneller, perçin sıraları
            o=dict(lk(P,N)); a=np.arctan2(P[:,0],P[:,2]); L=np.minimum(np.abs(np.abs(a)-.62),np.abs(np.abs(a)-1.75)); y=(P[:,1]-pv[1]); Q=np.minimum(L*.12,np.abs(((y+.02*np.cos(a*2))/.105)%1-.5)*.105 if 0 else 9); g_=ss(.0042,.0012,Q); st=ss(.0022,.0008,np.abs(Q-.008))*(np.sin(P[:,1]*620)>-.2); bo=ss(.0,.5,fbm(P*9,3,97)); o['mic']=np.asarray(o['mic'])-g_*.004+st*.0016+bo*.002; o['c']=mix(o['c']*(1-.6*g_)[:,None],hx(0x8a7046),st*.7); cz=ss(.0012,0,cells(P*np.array([1,.3,1]),.03,98,.3)[0])*ss(.1,.4,fbm(P*8,2,99)); o['c']=mix(o['c'],hx(0x7a5a3c),cz*.6); o['r']=.58+.2*ss(-.2,.5,fbm(P*20,3,98)); return o
        E.p('Deri',v,f,pan,lv=2,dec=.5,uvk=1.5)
        B=BVHTree.FromPolygons([tuple(q) for q in v],f); ps=[];ns=[]
        for a in np.linspace(-1.35,1.35,13):
            for y in(s3[1]+.055,s1[1]+.085): q=B.ray_cast(Vector((np.sin(a)*.6,y,np.cos(a)*.6)),Vector((-np.sin(a),0,-np.cos(a)))); q[0] and (ps.append(np.array(q[0])),ns.append(np.array([np.sin(a),0,np.cos(a)])))
        v2,f2=percin(ps,ns,.0072); E.p('Percin',v2,f2,ir(u,46,col=0xa07a3c if u else 0x7c766c),lv=1,k=2.5)
        for i,y in enumerate((s1[1]+.045,s1[1]-.02)): z,rx,rz=kem(f'Kemer{i}',y,.034,.008,leather(0x160e09,60+i),1.15,tilt=lambda a,i=i:.022*np.sin(a+.6)*(1 if i else -.6)); v2,f2=toka((-.05+.1*i,y+.006,z+rz*1.0),(-.15+.3*i,0,1),Y,.022,.022,.004); E.p(f'Toka{i}',v2,f2,ir(u,55,col=0x9a7638 if u else 0x7a7268),lv=1,k=2)
        omuz(3,lambda r:leather(0x33211a if not u else 0x2a1512,66,r),R=.112,flare=.012,thick=.009)
        t=np.linspace(0,2*np.pi,40); pts=np.stack([np.sin(t)*.125,nk[1]-.020-.030*np.cos(t)*.9,nk[2]*.4+np.cos(t)*.105+.01],1); v2,f2=tube(pts,.030+.007*np.sin(t*7),10); E.p('Kurk',v2,f2,fur(0x3a2c20 if not u else 0x17130f,0x8a7658 if not u else 0x4c4036),lv=3,dec=.4,k=1.6)
        if u:
            for j in range(5): x=(j-2)*.034; v2,f2=diken((x,nk[1]-.075-.018*(2-abs(j-2)),zc(S,nk[1]-.08)[0]+zc(S,nk[1]-.08)[2]+.018),(x*2,-1,.15),.052+.012*(2-abs(j-2)),.0075,(0,0,.25)); E.p(f'Dis{j}',v2,f2,bone(0xa0906c,0x1a100a,9),lv=1,k=2)
    else: # cübbe
        z0=pv[1]-.62; ck=(0x35302c,0x14100e) if not u else (0x2a1630,0x0d0710); cl=cloth(ck[0],ck[1],nk[1],z0,0x4a4038,k=8)
        v,f,_w,r=armor(V0,F,w,ben(nk[1]-.005,sx+.11,pv[1]+.04),.016,.006,sm=16); E.p('Ust',v,f,nakis(cl,0x7a6438 if not u else 0xb08a3c,r,.018),lv=2,dec=.5)
        z,rx,rz=zc(S,pv[1]+.06); n=72; pr=[(t,1+.10*t+.42*t**1.5) for t in np.linspace(0,1,12)]; v,f,r=lathe((0,pv[1]+.075,z),(0,z0,z),pr,n,(rx*1.10,rz*1.16)); V1=v[:len(v)//2].copy(); Fh=[q for q in f if max(q)<len(V1)]; a=np.arctan2(V1[:,0],V1[:,2]-z); t=ss(pv[1]+.07,z0,V1[:,1]); ka=np.sin(a*8+1.1*np.sin(a*3))*.5+np.sin(a*13+2)*.25; V1[:,[0]]*=(1+.13*t*ka)[:,None]; V1[:,2]=z+(V1[:,2]-z)*(1+.16*t*ka); V1[:,1]+=t**6*(.05*np.sin(a*5+1)+.035*np.sin(a*17)); on=ss(.19,.10,np.abs(a))*t; V1[:,2]-=on*.03
        rr=rimpts(V1,Fh); v,f=solid(V1,Fh,.006,1); E.p('Etek',v,f,nakis(cl,0x7a6438 if not u else 0xb08a3c,rr[rr[:,1]<z0+.2],.03),lv=2,dec=.45,uvk=1.4)
        for i,sx_ in enumerate((-1,1)): # kollar
            q=np.array([[sx_*(sx+.07),ua[1]-.02,ua[2]],[sx_*(sx+.16),ua[1]-.13,ua[2]+.02],[sx_*(sx+.21),ua[1]-.30,ua[2]+.05]]); P_=spline(q,14); t=np.linspace(0,1,14); v,f=tube(P_,.062+.055*t**1.4,22,False); v=np.asarray(v,float); r=rimpts(v,f); v,f=solid(v,f,.005,1); E.p(f'Kol{i}',v,f,nakis(cl,0x7a6438 if not u else 0xb08a3c,r[r[:,1]<ua[1]-.2],.028),lv=2,dec=.5)
        kem('Kusak',s1[1]+.005,.075,.010,cloth(0x5a1c16 if not u else 0x7a5a20,0x200a08,9,-9,k=4),1.10,prof=(.1,.9,1.1,.8,1.1,.9,.1)); z,rx,rz=zc(S,s1[1]+.005)
        for j,(x,l) in enumerate(((-.03,.30),(.025,.38))): q=np.array([[x,s1[1]-.0,z+rz*1.22],[x*1.2,s1[1]-l*.5,z+rz*1.22+.035],[x*1.6,s1[1]-l,z+rz*1.22+.085]]); P_=spline(q,12); V=np.concatenate([P_-[.022,0,0],P_+[.022,0,0]]); f=[(i,i+1,i+13,i+12) for i in range(11)]; nn=np.cross(V[1]-V[0],V[12]-V[0]); f=f if nn[2]>0 else [q[::-1] for q in f]; v,f=solid(V,f,.004,1); E.p(f'Uc{j}',v,f,cloth(0x5a1c16 if not u else 0x7a5a20,0x200a08,9,-9,k=4),lv=2)
        t=np.linspace(0,2*np.pi,36); pts=np.stack([np.sin(t)*.105,nk[1]-.012-.045*np.cos(t),nk[2]*.4+np.cos(t)*.095+.008],1); v,f=tube(pts,.026+.009*np.sin(t*5+1),12); E.p('Yaka',v,f,cl,lv=2,dec=.6)
        if u:
            for sd in(1,-1): c=np.array([sd*(sx-.0),ua[1]-.028,ua[2]]); v,f,r=pad(c,sd,L=2,R=.098,flare=.012,thick=.006); E.p(f'Omuz{sd}',v,f,ir(1,87,r,bw=.012),lv=2,dec=.7)
            v,f=kristal((0,nk[1]-.115,zc(S,nk[1]-.11)[0]+zc(S,nk[1]-.11)[2]+.03),(.018,.026,.012),18,4); E.p('Tas',v,f,lambda P,N:{**tas(0x7a3aa0,.1,.0)(P,N),'e':np.array([.35,.08,.6])*np.ones((len(P),3))*.8},flat=True)
    return E
# ---------------------------------------------------------------- kukuleta / başlık
def kukul(tur,u):
    V0,F,w,names,W,_,_,sg=beden(); E=Esya(f'h_{tur}'+('_u' if u else '')); hd,nk=W['Head'][:3,3],W['neck_01'][:3,3]; hv=V0[w[:,names.index('Head')]>.6]; c=(hv.min(0)+hv.max(0))/2; ry=np.ptp(hv[:,1])/2; E.bakis=(.55,.08)
    n,m=44,26; V=[]; yz=1.15 if tur=='kukul' else 1.0
    for j in range(m): # tepeden omza: kafa örtüsü + pelerin
        t=j/(m-1)
        for i in range(n+1):
            a=yz*.5+(2*np.pi-yz)*i/n if j>5 else yz*.5*min(1,j/5)+(2*np.pi-yz*min(1,j/5))*i/n
            if t<.62: # baş örtüsü: önde alnı aşar, arkada sivrilip enseye iner, omza kadar kesintisiz
                q=t/.62*np.pi*.60; r=np.sin(q)**.72; y=np.cos(q); x_,z_=.108*r,.128*r; yy=c[1]+.012+(y*(ry+.034) if y>0 else y*(ry+.030)*2.6); arka=ss(.1,1,-np.cos(a))*r; tt=t/.62; z0=c[2]-.002-arka*.050*np.sin(np.pi*min(1,tt*1.15))**.8; yy+=arka*.030*(1-tt)**.5*(tt>.1); x_*=1-.16*ss(.62,1,tt)
            else: k=(t-.62)/.38; r=np.sin(np.pi*.60)**.72; y0=c[1]+.012+np.cos(np.pi*.60)*(ry+.030)*2.6; x0,z0_=.108*r*.84,.128*r; x_=x0+(.200-x0)*k**.75; z_=z0_+(.138-z0_)*k**.75; yy=y0-.018*k-.100*k**1.8; z0=c[2]-.002-.022*k
            kv=np.sin(a*9+1.7*np.sin(a*2))*.012*ss(.45,1,t)+np.sin(a*5)*.006*ss(.2,.6,t)*ss(1.6,3,a)*0; al=0
            if t<.62 and j>5: on=ss(1.0,.45,min(a,2*np.pi-a)); al=on*.034*np.sin(min(1,t/.62)*np.pi*.9)
            V.append([np.sin(a)*(x_+kv),yy+(t>.95)*(.012*np.sin(a*13)+.010*np.sin(a*7)),z0+np.cos(a)*(z_+kv)+al])
    V=np.array(V); f=[(j*(n+1)+i,j*(n+1)+i+1,(j+1)*(n+1)+i+1,(j+1)*(n+1)+i) for j in range(m-1) for i in range(n)]; g=f[(m//3)*n+n//2]; nn=np.cross(V[g[1]]-V[g[0]],V[g[2]]-V[g[0]]); f=f if np.dot(nn,V[g[0]]-c)>0 else [q[::-1] for q in f]
    r=rimpts(V,f); yuz=r[(r[:,2]>c[2]+.02)&(r[:,1]>c[1]-ry-.03)]; v,ff=solid(V,f,.006,1); ck=((0x3a3128,0x14100c),(0x231018,0x0a0508))[u] if tur=='kukul' else ((0x2c2c34,0x0f0f14),(0x1c1a2c,0x08070f))[u]
    E.p('Kumas',v,ff,nakis(cloth(ck[0],ck[1],c[1]+.1,nk[1]-.12,0x4c4236,k=11),0x5a4a30 if not u else 0xa07a38,yuz,.011),lv=2,dec=.6,uvk=1.5)
    X,Y,Z=np.eye(3)
    v,f,_=shell(V0,F,w,lambda C:(C[:,1]>nk[1]+.0)&(np.hypot(C[:,0],C[:,2]-c[2])<.2)&(np.abs(C[:,0])<.15),.002,0); E.p('Karanlik',v,f,duz(0x0c0a09,.95),lv=1,dec=.25,uvk=.3) # içi karanlık
    if tur=='kukul':
        if u: # demir yarım maske
            v,f,_w,r=armor(V0,F,w,lambda C:(C[:,2]>c[2]+.035)&(C[:,1]<c[1]-.010)&(C[:,1]>c[1]-ry-.0)&(np.abs(C[:,0])<.085),.007,.004,sm=5); E.p('Maske',v,f,ir(1,71,r*2,bw=.010),lv=2,k=2,dec=.8)
        v,f=bant((0,nk[1]+.022,c[2]-.018),Z,X,.105,.098,.018,.005,34); E.p('Bag',v,f,leather(0x1c120c,60),lv=2,k=1.6,dec=.6); v,f=toka((.02,nk[1]+.022,c[2]+.092),Z,Y,.011,.012,.0024); E.p('Toka',v,f,ir(u,55,col=0x9a7638 if u else 0x7a7268),lv=1,k=3)
    else: # büyücü başlığı: demir taç + göz örten peçe
        v,f=bant((0,c[1]+.042,c[2]-.008),Z,X,.146,.122,.026,.005,44,tilt=lambda a:.018*np.cos(a)); r=rimpts(v,f); E.p('Tac',v,f,ir(u,72,None,col=0x8a6a34 if u else 0x6a645c,eng=.8),lv=2,k=2.4,dec=.7)
        v,f=kristal((0,c[1]+.066,c[2]+.146),(.011,.018,.007),16,3); E.p('Tas',v,f,lambda P,N:{**tas(0x3a5ac0 if not u else 0xa02a3a,.1,0)(P,N),'e':(np.array([.05,.14,.55]) if not u else np.array([.6,.05,.05]))*np.ones((len(P),3))*.8},flat=True)
        P_=[[np.sin(a)*.098,c[1]+.028,c[2]+np.cos(a)*.120+.006] for a in np.linspace(-.74,.74,15)]; V=np.array(P_+[[p[0]*1.02,c[1]-.085-.012*np.sin(i*2.1),p[2]+.006+.004*np.sin(i*1.7)] for i,p in enumerate(P_)]); f=[(i,i+1,i+16,i+15) for i in range(14)]; nn=np.cross(V[1]-V[0],V[15]-V[0]); f=f if nn[2]>0 else [q[::-1] for q in f]; f=[f_ for f_ in f]; r=rimpts(V,f); v,ff=solid(V,f,.003,1); E.p('Pece',v,ff,nakis(cloth(0x5a4c38 if not u else 0x4a1512,0x1c1510,c[1],c[1]-.1,k=12),0x8a7040,r,.008),lv=3,k=1.4)
        if u:
            for j in range(-3,4): a=j*.36; v,f=diken((np.sin(a)*.128,c[1]+.054+.014*np.cos(a),c[2]-.008+np.cos(a)*.150),(np.sin(a)*.35,1,np.cos(a)*.35),.055-.006*abs(j),.0062); E.p(f'Dk{j}',v,f,ir(0,73,col=0x8a6a34),lv=1,k=3)
    return E
# ---------------------------------------------------------------- mücevherler (d = çap ~.1 m; oyunda büyütülür/küçültülür)
def kanca(E,c,r,h,n,g,ad='K',k0=0,kiv=.55): # taşı kavrayan pençe tırnaklar
    for i in range(n): a=k0+i/n*2*np.pi; d=np.array([np.cos(a),0,np.sin(a)]); c=np.asarray(c,float); v,f=horn(np.array([c+d*r*.55-[0,h*.55,0],c+d*r*1.16-[0,h*.15,0],c+d*r*1.05+[0,h*.32,0],c+d*r*kiv+[0,h*.62,0]]),r*.17,18,8,.05,.6); E.p(f'{ad}{i}',v,f,g,lv=1,k=4)
def mucevher(ad,u=0):
    E=Esya('m_'+ad); E.taban=1; E.ext=.0025; c=np.zeros(3); E.bakis=(.5,.35); kr=ir(0,75,col=0x3c3836,ru=.4,dent=.5); al=ir(0,76,col=0x9a7434,rust=0x4a2a12,bright=0xe0c080,ru=.45,dent=.4)
    if ad=='bless': # gözyaşı taş, dört gümüş pençede
        p=[[0,.055,0]]+[[np.cos(a)*r,y,np.sin(a)*r] for y,r,n,o in((.022,.017,6,0),(-.006,.029,8,.3),(-.026,.024,8,0)) for a in np.arange(n)/n*2*np.pi+o]+[[0,-.042,0]]; v,f=yuzle(p); E.p('Tas',v,f,tas(),flat=True,grp='tas',uvk=1.4); kanca(E,(0,-.012,0),.030,.062,4,ir(0,75,col=0x8c8a88,ru=.25,dent=.4)); v,f=sphere((0,-.050,0),.011,12,8); E.p('Dip',v,f,kr,lv=1,k=4)
    elif ad=='soul': # ağzında taş tutan kafatası
        v,f=kafatasi((0,.0,0),.040)[:2]; E.p('Kafa',v,f,bone(0x9a8a68,0x20160e,12),lv=2,k=1.6,uvk=1.4); v,f=kristal((0,-.020,.036),(.014,.011,.012),18,5); E.p('Tas',v,f,tas(glow=.8),flat=True,grp='tas')
        for s in(1,-1): v,f=sphere((s*.0150,.004,.030),.0075,10,7); E.p(f'Goz{s}',v,f,tas(glow=1.),lv=1,grp='tas')
        v,f=bant((0,.024,-.002),np.array([0,0,1.]),np.array([1.,0,0]),.0385,.0315,.008,.002,30); E.p('Tac',v,f,al,lv=2,k=4)
    elif ad=='chaos': # kırık kıymıklar, dikenli demirle bağlı
        r=np.random.default_rng(7)
        for i in range(6): a=i*1.05; d=np.array([np.cos(a)*.5,1.3 if i%2 else .85,np.sin(a)*.5])*(-1 if i==5 else 1); d/=np.linalg.norm(d); L=.050+.016*(i%3); x=np.cross(d,[.3,.1,1]);x/=np.linalg.norm(x);y=np.cross(d,x); b=np.array([np.cos(a),-.2,np.sin(a)])*.011; p=[b+(x*np.cos(q)+y*np.sin(q))*.0125 for q in np.arange(5)*1.257]+[b+d*L*.7+(x*np.cos(q)+y*np.sin(q))*.009 for q in np.arange(5)*1.257+.3]+[b+d*L+x*.003,b-d*.014]; v,f=yuzle(p); E.p(f'T{i}',v,f,tas(glow=.7),flat=True,grp='tas')
        for j,(tx,yy) in enumerate(((.35,.006),(-.4,.016))): t=np.linspace(0,2*np.pi,40); pts=np.stack([np.cos(t)*.027,yy+np.sin(t+j)*tx*.027,np.sin(t)*.027],1); v,f=tube(pts,.0026,8); E.p(f'Tel{j}',v,f,kr,lv=1,k=4); L=[diken(pts[i],pts[i]*[1,0,1]+[0,.006,0],.013,.0022) for i in range(0,40,5)]; v,f=join(L); E.p(f'Dkn{j}',v,f,kr,lv=1,k=4)
    elif ad=='life': # damarlı kızıl yürek, kemik parmaklarda
        v,f=sphere((0,0,0),.032,28,20); v=np.asarray(v,float); v=v*np.array([1.,1.12,.86]); v[:,1]+=.010*np.exp(-((np.abs(v[:,0])-.014)/.011)**2)*(v[:,1]>0)-.012*np.exp(-(v[:,0]/.007)**2)*(v[:,1]>.01); v[:,0]*=1-.35*ss(.0,-.036,v[:,1])
        def yr(P,N): q=ridge(P*46,4,85); d=ss(.52,.78,q); return dict(mic=d*.0024+fbm(P*90,3,86)*.0006,c=mix(hx(0xc0c0c0),hx(0x505050),ss(-.2,.4,fbm(P*50,3,87))*.8),r=.22+.15*d,m=0,cav=1,e=(d*.55+.10)[:,None]*np.ones(3))
        E.p('Tas',v,f,yr,lv=2,grp='tas',uvk=1.5)
        for i in range(5):
            a=.5+i*1.257; d=np.array([np.cos(a),0,np.sin(a)]); q=[d*.008-[0,.052,0],d*.030-[0,.030,0],d*.039-[0,.002,0],d*.030+[0,.022,0]]
            for j in range(3): x,y=np.asarray(q[j]),np.asarray(q[j+1]); t=np.linspace(0,1,9); v,f=tube(x+(y-x)*t[:,None],(.0046-.0006*j)*(1+.45*(2*t-1)**4-.15*np.sin(t*np.pi)),8); E.p(f'P{i}{j}',v,f,bone(0x9a8a68,0x20160e,13),lv=1,k=4)
    elif ad=='rift': # çatlak dikilitaş: içinden ışık sızar
        pr=[(-.055,.012),(-.040,.021),(.020,.019),(.040,.013)]; p=[[np.cos(a+y*4)*r,y,np.sin(a+y*4)*r] for y,r in pr for a in np.arange(5)*1.257]+[[.004,.064,.002]]; v,f=yuzle(p)
        def dk(P,N): d,_,_=cells(P,.021,88,.6); q=ss(.0016,.0004,d); h=ss(.006,.0,d); n=fbm(P*60,4,89); return dict(mic=n*.0008-q*.002,c=mix(hx(0x1c1a22),hx(0x3a3644),ss(-.2,.5,n)),r=.32+.3*ss(0,.5,n),m=.1,cav=1-.5*q,e=(q+h*.22)[:,None]*np.ones(3))
        E.p('Tas',v,f,dk,flat=True,grp='tas',uvk=2)
        for i,y in enumerate((-.034,.010)): v,f=bant((0,y,0),[0,0,1.],[1.,0,0],.0215,.0215,.0085,.0026,24,tilt=lambda a,i=i:.004*np.sin(a+i*2)); E.p(f'B{i}',v,f,al,lv=2,k=5)
        for i in range(4): a=i*1.571+.4; d=np.array([np.cos(a),0,np.sin(a)]); v,f=kristal(d*.030-[0,.045,0],(.008,.014,.007),12,20+i); E.p(f'K{i}',v,f,dk,flat=True,grp='tas')
    elif ad=='sigil': # demir mühür: ortasında kafatası, çatlağında kor
        t=np.linspace(0,2*np.pi,64,endpoint=False); V=[[0,0,.006]]+[[np.cos(a)*q,np.sin(a)*q,z] for q,z in((.012,.006),(.024,.006),(.034,.0065),(.038,.010),(.043,.009),(.045,.0),(.043,-.006),(.0,-.006)) for a in t]; n=64; F_=[(0,1+i,1+(i+1)%n) for i in range(n)]+[(1+j*n+i,1+(j+1)*n+i,1+(j+1)*n+(i+1)%n,1+j*n+(i+1)%n) for j in range(7) for i in range(n)]
        b=ir(0,77,col=0x4a4240,ru=.9)
        def mh_(P,N): o=dict(b(P*3,N)); o['mic']=o['mic']/3; q=np.hypot(P[:,0],P[:,1]); a=np.arctan2(P[:,1],P[:,0]); ru=((np.abs(((a*12/(2*np.pi))%1)-.5)<.16)&(np.abs(q-.029)<.0042))|(np.abs(q-.0235)<.0007); d,_,_=cells(P,.03,90,.8); k=ss(.0009,.0002,d)*ss(.1,.4,fbm(P*20,2,91))*.7; on=(P[:,2]>.003); o['mic']=o['mic']-ru*on*.0018-k*.0015; g_=(ru*.75+k)*on; o['c']=o['c']*(1-.5*np.clip(g_,0,1))[:,None]; o['e']=g_[:,None]*np.array([.62,.07,.02]); return o
        E.p('Disk',V,F_,mh_,lv=2,uvk=1.5); v,f=kafatasi((0,-.002,.010),.017)[:2]; E.p('Kafa',v,f,ir(0,78,col=0x6a6058,ru=.6,dent=.2),lv=1,k=4); E.bakis=(.4,.2)
    elif ad=='creation': # iç içe halkalar arasında yüzen küre
        v,f=sphere((0,0,0),.021,24,16); E.p('Tas',v,f,lambda P,N:(lambda q:dict(mic=q*.0006,c=mix(hx(0xd0d0d0),hx(0x404040),ss(-.3,.3,q)),r=.1,m=0,cav=1,e=ss(.0,-.4,q)[:,None]*np.ones(3)*.8+.08))(fbm(P*60+fbm(P*30,2,1)[:,None],4,92)),lv=2,grp='tas',uvk=1.5)
        for i,(r,ax) in enumerate(((.031,(1,.2,.1)),(.037,(.2,1,.4)),(.043,(.5,.3,1)))): ax=np.array(ax,float);ax/=np.linalg.norm(ax); x=np.cross(ax,[.3,.5,.8]);x/=np.linalg.norm(x);y=np.cross(ax,x); v,f=bant((0,0,0),x,y,r,r,.0065-.001*i,.0018,44); E.p(f'H{i}',v,f,ir(0,79,col=0x9a7434,rust=0x4a2a12,bright=0xe0c080,ru=.4,dent=.3,eng=.9),lv=2,k=6); L=[sphere(tuple((x*np.cos(a)+y*np.sin(a))*(r+.002)),.0030,10,7) for a in(0,3.1416)]; v,f=join(L); E.p(f'N{i}',v,f,kr,lv=1,k=4)
    else: # efsane: taçlı büyük kesme taş
        p=[[np.cos(a)*r,y,np.sin(a)*r] for y,r,n,o in((.024,.020,8,.2),(.012,.034,8,0),(.004,.037,16,.1),(-.012,.028,8,.2)) for a in np.arange(n)/n*2*np.pi+o]+[[0,-.036,0]]; v,f=yuzle(p); E.p('Tas',v,f,tas(rough=.08,glow=.5),flat=True,grp='tas',uvk=1.6); kanca(E,(0,-.004,0),.039,.060,6,al,kiv=.70)
        v,f=bant((0,-.026,0),[0,0,1.],[1.,0,0],.030,.030,.010,.003,36); E.p('Halka',v,f,ir(1,79,col=0x9a7434),lv=2,k=5)
    return E
# ---------------------------------------------------------------- bileşenler (Grim ruhunda malzeme parçaları, kendi tasarımımız)
def bilesen(ad,u=0):
    E=Esya('k_'+ad); E.taban=1; E.ext=.0025; E.bakis=(.5,.5); r=np.random.default_rng(3); kr=ir(0,75,col=0x3c3836,ru=.5,dent=.5)
    if ad=='scale': # üç kararmış ejder pulu, telle bağlı
        E.bakis=(.25,1.05)
        for i,(x,z,a) in enumerate(((-.022,.002,-.55),(.022,.002,.55),(0,.012,0))):
            V=[];n=13;m=9
            for j in range(m):
                t=j/(m-1)
                for k in range(n): s=(k/(n-1)-.5)*2; w=.023*np.sin(np.pi*min(1,.14+t*.60))**.7*(1-t**6); px,pz=s*w,(t-.4)*.066; V.append([x+px*np.cos(a)+pz*np.sin(a),.007*(1-s*s)*(1-.5*t)+.004*i-.010*t*t,z-px*np.sin(a)+pz*np.cos(a)])
            f=[(j*n+k,(j+1)*n+k,(j+1)*n+k+1,j*n+k+1) for j in range(m-1) for k in range(n-1)]; v,f=solid(V,f,.004,1)
            E.p(f'Pul{i}',v,f,lambda P,N:(lambda q,w:dict(mic=w*.0011+q*.0008,c=mix(hx(0x2a2f36),hx(0x6a6048),ss(.1,.6,q+N[:,1]*-.4+.3)*.7),r=.28+.3*ss(-.2,.4,q),m=.45,cav=.6+.4*w))(fbm(P*70,4,101),.5+.5*np.sin(np.hypot(P[:,0],P[:,2]-.04)*900+fbm(P*40,2,102)*2)),lv=2)
        t=np.linspace(0,2*np.pi,30); v,f=tube(np.stack([np.cos(t)*.030,.013+.003*np.sin(t*2),-.016+np.sin(t)*.008],1),.0016,7); E.p('Tel',v,f,kr,lv=1,k=5)
    elif ad=='fang': # köklü iri diş, kanlı, deri sargılı
        v,f=horn(np.array([[-.034,0,-.006],[-.010,.007,.004],[.018,.006,.004],[.046,-.006,-.012]]),.0135,30,14,.02,.62); b=bone(0xb0a07c,0x2a1a10,14)
        def ds(P,N): o=dict(b(P*2.5,N)); o['mic']=o['mic']/2.5; q=ss(.012,.040,P[:,0]+.010*fbm(P*60,3,103)); o['c']=mix(o['c'],hx(0x4a0a06),q*.9); o['r']=o['r']*(1-.6*q) if np.ndim(o['r']) else .5-.3*q; return o
        E.p('Dis',v,f,ds,lv=2,uvk=1.5)
        for i in range(5): v,f=bant((-.026+i*.0052,.002+i*.0007,-.002),[0,1.,0],[0,0,1.],.0122,.0122,.0056,.0016,18,tilt=lambda a,i=i:.0022*np.sin(a+i)); E.p(f'S{i}',v,f,leather(0x3a2418,60+i),lv=2,k=5)
    elif ad=='ember': # soğumayan kor: kabuğu çatlak kömür taşı
        v,f=sphere((0,0,0),.030,26,18); v=np.asarray(v,float); v*=(1+.22*fbm(v*30,3,104)+.10*fbm(v*70,2,105))[:,None]*np.array([1.1,.8,.95])
        def kz(P,N): d,_,_=cells(P,.019,106,.5); q=ss(.0011,.0002,d); n=fbm(P*80,4,107); return dict(mic=n*.0014-q*.0032,c=mix(hx(0x17120f),hx(0x3a302a),ss(-.1,.5,n)),r=.85,m=0,cav=1-.4*q,e=(q[:,None]*np.array([.7,.13,.015])+ss(.0028,.0006,d)[:,None]*np.array([.16,.018,.0])))
        E.p('Kor',v,f,kz,lv=2)
        for i in range(4): a=i*1.9; v,f=sphere((np.cos(a)*.044,-.017,np.sin(a)*.036),.0075+.002*(i%2),10,7); v=np.asarray(v); v=v+.003*fbm(v*120,2,108+i)[:,None]; E.p(f'U{i}',v,f,kz,lv=2)
    elif ad=='sinew': # sarılmış sinir demeti, kemik düğme
        for i in range(6): t=np.linspace(0,2*np.pi,54); rr=.030-.0025*(i%3); v,f=tube(np.stack([np.cos(t)*rr*(1+.03*np.sin(t*3+i)),(i-2.5)*.0036+.002*np.sin(t*2+i*2),np.sin(t)*rr*.8],1),.0028+.0005*np.sin(t*9+i),8); E.p(f'S{i}',v,f,lambda P,N:(lambda q:dict(mic=q*.0007,c=mix(hx(0xa08a5c),hx(0x5a3020),ss(-.1,.4,q)),r=.45,m=0,cav=.6+.4*ss(-.4,.2,q)))(ridge(P*np.array([90,260,90]),3,109)),lv=1)
        v,f=bant((.028,0,0),[1.,0,0],[0,1.,0],.008,.0145,.010,.002,20); E.p('Bag',v,f,leather(0x2a1a11,60),lv=2,k=5); v,f=horn(np.array([[.020,0,-.020],[.030,.004,0],[.036,.0,.022]]),.0042,14,8,.3,.5); E.p('Dugme',v,f,bone(0x9a8a68,0x20160e,13),lv=1,k=4)
    elif ad in('rune','ward'): # yontma taş, oyulmuş işaret
        if ad=='rune': p=[[x*(1+.1*r.random()),y,z*(1+.1*r.random())] for y in(-.007,.007) for x,z in((-.020,-.030),(.018,-.032),(.026,-.008),(.022,.026),(.002,.036),(-.022,.024),(-.027,-.006))]; k_=lambda P:np.minimum.reduce([np.where(np.abs(P[:,2])<.022,np.abs(P[:,0]+.002),9),np.where((P[:,0]>-.002)&(P[:,0]<.013),np.abs(P[:,2]+.012+(P[:,0])*.9),9),np.where((P[:,0]<-.002)&(P[:,0]>-.016),np.abs(P[:,2]-.008+(P[:,0])*.9),9)]); e_=np.array([.42,.34,1.])
        else: p=[[np.cos(a)*q,y,np.sin(a)*q] for y,q in((-.006,.031),(.0,.034),(.006,.031)) for a in np.arange(18)/18*2*np.pi]; k_=lambda P:np.minimum(np.abs(np.hypot(P[:,0],P[:,2])-.022),np.where(np.hypot(P[:,0],P[:,2])<.022,np.minimum.reduce([np.abs(P[:,0]*np.cos(a)+P[:,2]*np.sin(a)) for a in(0,1.047,2.094)]),9)); e_=np.array([.25,.62,1.])
        v,f=yuzle(p)
        def ru(P,N): n=fbm(P*55,5,110); q=ss(.0016,.0008,k_(P))*(N[:,1]>.5); h=ss(.006,.001,k_(P))*(N[:,1]>.5); d=ss(.0008,0,cells(P,.02,111,.6)[0]); return dict(mic=n*.0011-d*.001-q*.0022,c=mix(hx(0x3c3a3a),hx(0x68625a),ss(-.2,.5,n)),r=.82,m=0,cav=1-.4*d,e=(q*.95+h*.10)[:,None]*e_)
        E.p('Tas',v,f,ru,lv=4,simple=True,dec=.2)
        if ad=='ward': v,f=bant((0,0,0),[1.,0,0],[0,0,1.],.0335,.0335,.013,.0035,44); E.p('Cember',v,f,ir(0,79,col=0x7a7a80,ru=.4,eng=.8,dent=.3),lv=2,k=5)
        else: v,f=bant((0,0,-.022),[1.,0,0],[0,1.,0],.027,.0095,.007,.002,26); E.p('Ip',v,f,leather(0x2a1a11,60),lv=2,k=5)
    elif ad=='marrow': # kırık uyluk kemiği, iliği görünür
        t=np.linspace(0,1,26); v,f=tube(np.stack([-.045+.075*t,.003*np.sin(t*3),.006*np.sin(t*2.4)],1),.0085*(1+.15*np.cos(t*np.pi*2)),16,False); v=np.asarray(v,float); a=np.arange(16); v[-16:,0]+=.012*np.abs(((a*3)%7)/7-.4); v,f=solid(v,f,.003,-1) if 0 else solid(v,f,.0028,1); b=bone(0xb4a684,0x3a2616,14); E.p('Kemik',v,f,lambda P,N:(lambda o:{**o,'mic':o['mic']/2.5})(b(P*2.5,N)),lv=2)
        for c in((-.049,.004,.010),(-.050,.002,-.009)): v,f=sphere(c,.0125,16,11); E.p(f'B{c[2]}',v,f,lambda P,N:(lambda o:{**o,'mic':o['mic']/2.5})(b(P*2.5,N)),lv=2)
        v,f=tube(np.stack([-.03+.068*t,.003*np.sin(t*3),.006*np.sin(t*2.4)],1),.0062*(1+.12*np.sin(t*40)),12); E.p('Ilik',v,f,lambda P,N:(lambda q:dict(mic=q*.0016,c=mix(hx(0x7a1c14),hx(0xb07848),ss(-.1,.4,q)),r=.25,m=0,cav=1))(fbm(P*120,4,112)),lv=2)
    else: # hex: saç, çivi ve kumaştan bağlanmış lanet düğümü
        for i in range(3): t=np.linspace(0,2*np.pi,70); q=[np.stack([np.sin(t)+2*np.sin(2*t),np.cos(t)-2*np.cos(2*t),-np.sin(3*t)],1)]; p=q[0]*.0095; p=p[:,[0,2,1]]+np.array([0,.0048*(i-1),0])+.0024*np.stack([np.cos(t*4+i*2.1),0*t,np.sin(t*4+i*2.1)],1); v,f=tube(p,.0036,9); E.p(f'Ip{i}',v,f,lambda P,N,i=i:(lambda q:dict(mic=q*.0011,c=mix(hx((0x3c3420,0x2a1812,0x4a4632)[i]),hx(0x0f0b08),ss(0,.5,q)),r=.85,m=0,cav=.55+.45*ss(-.3,.2,q)))(ridge(P*170,3,113)),lv=1)
        for i in range(5): a=i*1.3; d=np.array([np.cos(a),.5*np.sin(i*2),np.sin(a)]); d/=np.linalg.norm(d); v,f=horn(np.array([-d*.030,d*.004,d*.044]),.0023,12,7,.05,.35); E.p(f'Civi{i}',v,f,ir(0,75,col=0x5a5048,ru=1.4),lv=1,k=4); v,f=sphere(tuple(-d*.030),.0046,10,6); E.p(f'Bas{i}',v,f,ir(0,75,col=0x5a5048,ru=1.4),lv=1,k=4)
        v,f=kristal((0,.004,0),(.011,.013,.011),16,9); E.p('Oz',v,f,lambda P,N:{**tas(0x5aa030,.15,0)(P,N),'e':np.array([.22,.75,.06])*np.ones((len(P),3))*.8},flat=True)
    return E
KUR={**{f'g_{t}':(lambda u,t=t:eldiven(t,u)) for t in('plaka','pence','deri')},**{f'b_{t}':(lambda u,t=t:cizme(t,u)) for t in('plaka','deri','sargi')},**{f'c_{t}':(lambda u,t=t:govde(t,u)) for t in('plaka','zincir','deri','cubbe')},**{f'h_{t}':(lambda u,t=t:kukul(t,u)) for t in('kukul','buyucu')},
  **{f'm_{t}':(lambda u,t=t:mucevher(t)) for t in('bless','soul','chaos','life','rift','sigil','creation','efsane')},**{f'k_{t}':(lambda u,t=t:bilesen(t)) for t in('scale','fang','ember','sinew','rune','ward','marrow','hex')}}
