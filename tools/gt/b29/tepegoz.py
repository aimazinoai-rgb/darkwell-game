# Zincirli Tepegöz: köle damgalı iri kıyım. Tek göz, taş alın, alnına çakılı demir halka; sırtında hâlâ yanan damga ve etine geçmiş kancalar; sağ yumruğuna zincirle bağlanmış demir külçe.
from malz import *
from dort import ag,elp,kap,ay
import golem
IR=(0x4a4642,0x5e3018,0x968e84)
def halka(c,u,v,r1,r2,k,n=6,m=3):
    """zincir baklası: u uzun eksen, v kısa eksen"""
    t=np.linspace(0,2*np.pi,n+1); return tube(np.array([c+u*r1*np.cos(a)+v*r2*np.sin(a) for a in t]),[k]*(n+1),m)
def zincir(P,k=.011,b=.034):
    """yol boyunca dönüşümlü baklalar"""
    P=np.array(P,float); s=np.r_[0,np.cumsum(np.linalg.norm(np.diff(P,axis=0),axis=1))]; n=max(2,int(s[-1]/(b*1.5))); L=[]
    for i in range(n+1):
        q=s[-1]*i/n; f=lambda x:np.array([np.interp(x,s,P[:,j]) for j in range(3)]); c=f(q); u=f(min(s[-1],q+.01))-f(max(0,q-.01)); u/=np.linalg.norm(u)+1e-9; y=np.cross(u,[.3,.2,1.]); y/=np.linalg.norm(y); y=y if i%2 else np.cross(u,y); L.append(halka(c,u,y,b,b*.62,k))
    return L
def build():
    M='macrodetails/'; V,F,ws,names,W,rig=body([(M+'caucasian-male-young',1.),(M+'universal-male-young-averagemuscle-averageweight',.1),(M+'universal-male-young-maxmuscle-averageweight',.9)],
     {'pelvis':(1,1.1,1.1),'spine_01':(1,1.12,1.15),'spine_02':(1,1.25,1.2),'spine_03':(1.05,1.5,1.38),'neck_01':(.7,1.6,1.6),'Head':(.85,.85,1.),'clavicle':(1.35,1.3),'upperarm':(1.2,1.42),'lowerarm':(1.3,1.55),'hand':(1.45,1.5),'finger':(1.25,1.5),'thigh':(.8,1.3),'calf':(.8,1.3),'foot':(1.15,1.45),'ball':(1.1,1.5)})
    V=crisp(V,F,1.7,14); B=Boss('tepegoz',names,W,rig); h=B.head; hd,s3,p=h('Head'),h('spine_03'),h('pelvis'); py=p[1]; B.gain=1.18; R=np.random.default_rng(21); K=lambda *q:hd+np.array(q); o=mesh(V,F); N=norms(o); T0=BVHTree.FromObject(o,bpy.context.evaluated_depsgraph_get()); bpy.data.objects.remove(o)
    f0=flesh(0x47332c,0x190d0c,2.2,19); dm=s3+np.array([0,-.06,0])
    def ten(P,Nn): # külrengi kalın deri: kırbaç yarıkları, nasır, sırtta közlenen damga
        o=f0(P,Nn); q=P-dm; w=ridge(P*np.array([26,10,26]),3,71); d,_,_=cells(P,.03,72,.7); o['mic']=o['mic']-(ss(.6,.95,w)-.3)*.005-ss(.0022,0,d)*.0018; o['c']=o['c']*(1.08-.5*ss(.6,.95,w))[:,None]; ks=ss(-.1,.5,fbm(P*np.array([5,11,5]),5,73,.62)); o['c']=mix(o['c'],hx(0x3a1c1a),ks*.45); w2=ridge(P*np.array([9,30,9])+.4*fbm(P*4,2,82)[:,None],3,83); kv=ss(.55,.95,w2)*ss(-.2,.2,fbm(P*3.2,2,84)); o['mic']=o['mic']-kv*.0045; o['c']=o['c']*(1-.4*kv)[:,None]; tz=ss(.3,.9,Nn[:,1]); o['c']=mix(o['c'],hx(0x4d443b),tz*.25); kir=ss(-.15,.35,fbm(P*8,4,85)+.25*fbm(P*30,2,86)); o['c']=o['c']*(1-.5*kir)[:,None]; is_=ss(s3[1]+.12,s3[1]-.1,P[:,1])*0+ss(.0,.5,fbm(P*np.array([16,4,16]),3,87)); o['c']=mix(o['c'],hx(0x140d0b),is_*.45); o['mic']=o['mic']+kir*.0012; sr=ss(-.1,-.5,Nn[:,2])*ss(.34,.26,np.abs(q[:,0]))
        # kırbaç: çapraz, kenarı kabarık yarıklar
        yr=np.zeros(len(P)); kb=np.zeros(len(P))
        for a_,c0,l in((.9,.10,.3),(.75,-.02,.34),(1.05,-.13,.3),(-.8,.05,.32),(-.95,-.1,.3),(.85,.2,.26)): x=q[:,0]*np.cos(a_)+q[:,1]*np.sin(a_); y=-q[:,0]*np.sin(a_)+q[:,1]*np.cos(a_)-c0+.012*fbm(P*14,2,74); g=ss(l,l*.6,np.abs(x)); yr=np.maximum(yr,ss(.010,.003,np.abs(y))*g); kb=np.maximum(kb,ss(.026,.012,np.abs(y))*g)
        yr*=sr; kb*=sr; o['mic']=o['mic']+kb*.004-yr*.010; o['c']=mix(o['c'],hx(0x4a2420),kb*.5); o['c']=mix(o['c'],hx(0x2a0605),yr*.9); o['r']=o['r']*(1-.45*yr)
        # damga: halka + üç diş, közü sönmemiş
        rr=np.hypot(q[:,0],(q[:,1]-.02)*.92); a=np.arctan2(q[:,0],q[:,1]-.02); hl=np.maximum(ss(.013,.006,np.abs(rr-.115)),ss(.012,.005,np.abs(q[:,0]))*ss(.19,.17,np.abs(q[:,1]-.02))); hl=np.maximum(hl,ss(.012,.005,np.abs(np.abs(q[:,0])-.06-.35*np.abs(q[:,1]-.02)*0))*ss(.1,.08,np.abs(q[:,1]-.02))); hl=hl*sr*(.45+.55*ss(-.25,.15,fbm(P*30,3,75))); cv=ss(.035,.0,np.abs(rr-.115))*sr
        o['mic']=o['mic']-hl*.009+cv*.002; o['c']=mix(o['c'],hx(0x120807),np.clip(hl+cv*.45,0,1)); o['cav']=np.clip(np.broadcast_to(np.asarray(o.get('cav',1.),float),len(P))*(1-.4*yr),0,1); o['e']=mix((0,0,0),(1.,.2,.02),hl*.6)
        t=ss(.4,0,P[:,1])*ss(-.3,.3,fbm(P*9,3,76)); o['c']=mix(o['c'],hx(0x1c1410),t*.7); o['r']=np.clip(o['r']+.06,.3,1); return o
    B.add('Govde',V,F,ws,ten,lv=2,dec=.16,uvk=1.1)
    # ---- kafa: taş alın, tek çukur, öne taşan çene
    ek=lambda *q:tuple(K(*q))
    L=[elp('Head',ek(0,.115,.01),(.105,.1,.115),.03),elp('Head',ek(0,.165,.045),(.085,.05,.075),.03),kap('neck_01',ek(0,.0,-.02),ek(0,-.09,-.03),.1,.13,.05),elp('Head',ek(0,.04,.125),(.034,.03,.034),.02),elp('Head',ek(0,.0,.09),(.07,.04,.055),.03),kap('Head',ek(0,-.062,.135),ek(0,-.075,.12),.03,.03,.025)]+ay([kap('Head',ek(0,.142,.128),ek(.09,.112,.066),.03,.026,.022),kap('Head',ek(.082,.07,.08),ek(.05,.035,.12),.026,.02,.025),kap('Head',ek(0,-.062,.13),ek(.085,-.02,.03),.032,.036,.03),elp('Head',ek(.018,.032,.145),(.015,.012,.014),.01),kap('Head',ek(.1,.09,.0),ek(.142,.11,-.035),.024,.012,.015)])
    oy=[elp('Head',ek(0,.092,.148),(.046,.036,.052),.014),kap('Head',ek(-.05,-.022,.135),ek(.05,-.022,.135),.011,.011,.01)]+ay([elp('Head',ek(.014,.022,.158),(.006,.005,.01),.005)])
    v,f,w=ag(L,names,.0095,oy,sig=.03,mer=hd+[0,.05,.03],yar=.4)
    def yuz(P,Nn): o=ten(P,Nn); q=P-hd; g=np.linalg.norm((q-[0,.092,.14])*[1,1.2,.7],axis=1); e=ss(.075,.045,g); ag_=ss(.02,.006,np.abs(q[:,1]+.022))*ss(.07,.05,np.abs(q[:,0]))*ss(.09,.12,q[:,2]); al=ridge(q*np.array([14,46,14]),3,77)*ss(.12,.15,q[:,1]); o['mic']=o['mic']+(al-.4*ss(.12,.15,q[:,1]))*.004; o['c']=mix(o['c'],hx(0x2a1210),np.maximum(e*.7,ag_)); o['r']=o['r']*(1-.3*e); return o
    B.add('Kafa',v,f,w,yuz,lv=2,dec=.22,uvk=1.6)
    ec=K(0,.092,.122); v,f=sphere(ec,.041,16,11)
    def goz(P,Nn): q=P-ec; r=np.hypot(q[:,0],q[:,1]); on=ss(0,.01,q[:,2]); a=np.arctan2(q[:,1],q[:,0]); ir=ss(.0235,.021,r)*on; pp_=ss(.0085,.0065,np.hypot(q[:,0]*1.8,q[:,1]*.75))*on; dl=ss(.55,.9,ridge(np.stack([a*2.2,r*30,q[:,2]*10],1),3,78))*ss(.018,.03,r); isn=.6+.4*np.sin(a*26+3*fbm(P*160,2,79)); c=mix(hx(0x4a3c28),hx(0x3a0805),dl*.95); c=mix(c,hx(0xb8641a)*isn[:,None],ir); c=c*(1-.97*pp_)[:,None]; return dict(mic=0*r,c=c,r=.12+.1*dl,m=0,e=mix((0,0,0),(1.,.42,.06),ir*(1-pp_)*isn*.8))
    B.add('Goz',v,f,'Head',goz,lv=2,uvk=1.2)
    for s_,y_ in((1,.0),(-1,.0)): # kalın göz kapakları
        t=np.linspace(-1,1,11); v,f=tube([K(.049*x,.092+s_*(.031-.026*x*x),.152-.034*x*x) for x in t],.0095*(1-.55*t**4),8,True,0,.8); B.add('Kapak',v,f,'Head',lambda P,N:dict(mic=fbm(P*120,2,80)*.0012,c=hx(0x2b1b18)*(.7+.5*fbm(P*50,2,81))[:,None],r=.5,m=0),lv=1,uvk=.4)
    D=[horn(np.array([K(q*a_,-.035,.15-abs(a_)*.5),K(q*a_*1.05,y_*.5-.02,.172-abs(a_)*.5),K(q*a_,y_,.162-abs(a_)*.5)]),r_,7,6,.1,.7) for q in(1,-1) for a_,y_,r_ in((.014,.0,.010),(.036,.012 if q>0 else -.005,.011),(.06,.04 if q>0 else .022,.016))]
    B.add('Dis',*join(D),'Head',bone(0x84724a,0x1f140b,3),lv=2,uvk=.4)
    # alnına çakılı halka + tasma + kancalar + bilek kelepçeleri
    X=[tube([K(0,.2,.075),K(0,.228,.092)],[.02,.017],8),halka(K(0,.252,.108),np.array([0,.8,.6]),np.array([1.,0,0]),.032,.03,.0075,12,6)]; B.add('AlinHalka',*join(X),'Head',metal(*IR,k=31,ru=1.),lv=2,uvk=.4)
    A,FF,WW,r=armor(V,F,ws,lambda C:(np.abs(C[:,1]-(h('neck_01')[1]+.035))<.05)&(np.abs(C[:,0])<.2),.03,.022,10); B.add('Tasma',A,FF,WW,metal(*IR,k=32,ru=1.,rim=r),lv=2,dec=.5,uvk=.6)
    n0=h('neck_01'); X=[]
    for i in range(7): a=-.9+i*1.8/6; d=np.array([np.sin(a),-.12,np.cos(a)]); r0=T0.ray_cast(Vector(n0+[0,.03,0]+d*.6),Vector(-d)); q=(np.array(r0[0]) if r0[0] else n0+d*.15)+d*.04; X.append(horn(np.array([q,q+d*.035,q+d*.075]),.016,6,7,.05,.9))
    B.add('TasmaDiken',*join(X),{'neck_01':.6,'spine_03':.4},metal(*IR,k=33,ru=.8),lv=1,uvk=.4)
    X=[];Y_=[]
    for x,y,l in((-.15,.10,.52),(.16,.07,.42),(-.06,-.16,.30),(.09,-.19,.36)): # sırttaki kancalar: etten geçen çengel ve sarkan kopuk zincir
        r0=T0.ray_cast(Vector(s3+[x,y,-1.]),Vector((0,0,1))); q=np.array(r0[0]) if r0[0] else s3+[x,y,-.2]; X.append(tube(spline([q+[-.03,.03,.03],q+[-.012,.045,-.03],q+[.012,.02,-.05],q+[.02,-.02,-.03],q+[.012,-.035,.02]],10),np.interp(np.linspace(0,1,10),[0,.8,1],[.011,.012,.004]),6)); Y_+=zincir([q+[.014,.0,-.058],q+[.016,-.12,-.07],q+[.0,-l,-.06]],.0095,.030)
    B.add('Kanca',*join(X),'spine_03',metal(*IR,k=34,ru=1.2),lv=1,uvk=.6); v,f=join(Y_); t=np.clip((s3[1]-.1-v[:,1])/.4,0,1); wk=np.zeros((len(v),len(names))); wk[:,names.index('spine_03')]=1-t; wk[:,names.index('spine_01')]=t; B.add('SirtZincir',v,f,wk,metal(*IR,k=35,ru=1.3),lv=1,uvk=.8)
    for q,b in((1,'l'),(-1,'r')):
        a,bb=h('lowerarm_'+b),h('hand_'+b); v,f,r=lathe(a,bb,[(.66,.098),(.70,.108),(.88,.1),(.92,.09)],16); B.add('Kelepce'+b,v,f,'lowerarm_'+b,metal(*IR,k=36+q,ru=1.,rim=r),lv=2,dec=.5,uvk=.6)
        a,bb=h('calf_'+b),h('foot_'+b); v,f,r=lathe(a,bb,[(.74,.088),(.78,.096),(.93,.09),(.96,.082)],14); B.add('Pranga'+b,v,f,'calf_'+b,metal(*IR,k=38+q,ru=1.2,rim=r),lv=2,dec=.5,uvk=.5)
    a,bb=h('lowerarm_l'),h('hand_l'); q=a*.2+bb*.8+[0,-.105,0]; B.add('SolZincir',*join([halka(q,np.array([1.,0,0]),np.array([0,1.,0]),.03,.026,.009)]+zincir([q+[.03,-.02,0],q+[.18,-.05,.01],q+[.38,-.03,.03],q+[.52,.0,.02]],.0105,.036)),'hand_l',metal(*IR,k=41,ru=1.2),lv=1,uvk=.7)
    # sağ yumruk: zincirle bağlanmış demir külçe
    c=h('hand_r')*.35+h('middle_01_r')*.65+np.array([-.10,-.02,.0]); v,f=sphere(c*0,1.,20,14); s_=np.sign(v); v=s_*np.abs(v)**.55; v/=np.abs(v).max(); kr=fbm(v*2.2,3,51); v=v*np.array([.155,.145,.15])*(1+.12*kr)[:,None]; v=v+c
    def kulce(P,Nn): o=metal(*IR,k=52,ru=1.1,dent=1.6)(P,Nn); d,_,_=cells(P,.09,53,.8); kn=ss(-.05,.3,fbm(P*9,3,54))*ss(.0,-.08,P[:,0]-c[0]); o['mic']=o['mic']-ss(.004,0,d)*.005; o['c']=mix(o['c'],hx(0x260604),kn*.8); o['m']=np.asarray(o['m'])*(1-.7*kn); return o
    B.add('Kulce',v,f,'hand_r',kulce,lv=2,dec=.5,uvk=1.2); X=[]
    for i in range(7): a=i*2.4; b_=np.arcsin(-.75+1.5*(i/6)); d=np.array([-abs(np.cos(b_)*np.cos(a))-.15,np.sin(b_),np.cos(b_)*np.sin(a)]); d/=np.linalg.norm(d); X.append(horn(np.array([c+d*.13,c+d*.19,c+d*.245]),.028,5,5,.06,.9))
    B.add('Diken',*join(X),'hand_r',metal(*IR,k=55,ru=.8),lv=1,uvk=.7); X=[]
    for ax_ in((1.,.0,.35),(1.,.5,-.3)): u=np.array(ax_); u/=np.linalg.norm(u); e1=np.cross(u,[0,0,1.]); e1/=np.linalg.norm(e1); e2=np.cross(u,e1); X+=zincir([c+[.03,0,0]+(e1*np.cos(t)+e2*np.sin(t))*.168 for t in np.linspace(0,2*np.pi,20)],.0115,.042)
    a,bb=h('lowerarm_r'),h('hand_r'); X+=zincir([a*(1-t)+bb*t+np.array([0,np.cos(t*22),np.sin(t*22)])*.108 for t in np.linspace(.35,1.02,26)],.0115,.042); v,f=join(X); t=ss(bb[0]+.02,bb[0]-.02,v[:,0]); wk=np.zeros((len(v),len(names))); wk[:,names.index('hand_r')]=t; wk[:,names.index('lowerarm_r')]=1-t; B.add('YumrukZincir',v,f,wk,metal(*IR,k=56,ru=1.2),lv=1,uvk=1.)
    # deri etek + zincir kemer
    A,FF,WW,r=armor(V,F,ws,lambda C:(C[:,1]>py-.03)&(C[:,1]<py+.06)&(np.abs(C[:,0])<.36),.022,.018,8); B.add('Kemer',A,FF,WW,leather(0x2a1a12,5,r),lv=2,dec=.5,uvk=.6); o=mesh(A,FF); T=BVHTree.FromObject(o,bpy.context.evaluated_depsgraph_get()); bpy.data.objects.remove(o)
    A,FF,WW,r=armor(V,F,ws,lambda C:(C[:,1]<py)&(C[:,1]>py-.24)&(np.abs(C[:,0])<.36),.012,.01,6); B.add('Don',A,FF,WW,cloth(0x241a14,0x0a0705,py-.3,py,k=4),lv=1,dec=.4,uvk=.5)
    for sd,Ls in((1,[.36,.5,.56,.44,.32]),(-1,[.4,.5,.52,.48,.36])): (v,f),w=strips(B,T,py,np.linspace(-.18,.18,5),Ls,sd,.125,.25,.03,8,.25); B.add('Etek'+str(sd),v,f,w,leather(0x33211a,6+sd),lv=2,dec=.4,uvk=.9)
    return B
if __name__=='__main__': run('tepegoz',build,lambda B:golem.clips(B,1.,14,8,.95),golem.SHOT)
