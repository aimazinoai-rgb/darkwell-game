# Buz Kralı Hrimvald: halkını kışta bırakıp sarayının kapılarını kapatan kral. O kapının kırık kanadı sol koluna donmuş (kalkan), elinde buz mızrağı,
# yüz yıl kımıldamadan oturduğu tahtın buzu sırtından fışkırıyor; göğsündeki yarıkta soğuk mühür yanıyor.
from malz import *
from dort import ag,elp,kap,ay
from golem import kaya,tas
IR=(0x4c565d,0x32291f,0xb4c2ca); TN=(0x7a6238,0x34483f,0xc8ac6c); BZ=(.10,.42,.95)
def kir(mat,am=1.,k=1): # yukarı bakan yüzde kırağı, dipte don
    def g(P,N): o=mat(P,N); n=fbm(P*9,4,140+k); y=ss(.35,.95,N[:,1]*.85+n*.8)*am; d,_,_=cells(P,.03,141+k,.6); y=np.clip(y+ss(.0035,.0,d)*ss(.0,.4,n)*.35*am,0,1); o['c']=mix(o['c'],hx(0xa4b6c0),y*.72); o['mic']=np.asarray(o['mic'])+y*(.003+.003*fbm(P*70,2,142)); o['r']=np.clip(np.asarray(o['r'])*(1-y)+.72*y,.1,1); o['m']=np.asarray(o['m'])*(1-y); return o
    return g
def buz(k=1,par=.35): # kirli, katmanlı buz: içeride hava kabarcığı, kenarda ışık
    def g(P,N): n=fbm(P*7,4,150+k); d,i,_=cells(P,.09,151+k,.6); d2,_,_=cells(P,.03,152+k,.6); cr=ss(.004,0,d); c2=ss(.002,0,d2)*ss(0,.3,n); st=ridge(P*np.array([10,3,10]),3,153+k); c=mix(hx(0x4a86a0),hx(0x1a4258),ss(-.3,.4,n)); c=mix(c,hx(0xc2dce8),np.clip(cr*.6+c2*.3+ss(.62,.95,st)*.16+ss(.6,1.05,N[:,1]+n*.4)*.35,0,1)); return dict(mic=n*.003-cr*.004+(st-.5)*.003,c=c,r=.2+.35*ss(.2,.8,N[:,1]+n)+.1*ss(-.2,.3,n),m=0,cav=1-.35*cr,e=mix((0,0,0),BZ,par*(.16+cr*.8+ss(.3,.7,n)*.25)))
    return g
def build():
    M='macrodetails/'; V,F,ws,names,W,rig=body([(M+'caucasian-male-old',.9),(M+'caucasian-male-young',.1),(M+'universal-male-young-maxmuscle-averageweight',.75),('cheek/l-cheek-inner-decr',1.6),('cheek/r-cheek-inner-decr',1.6),('cheek/l-cheek-bones-incr',1.2),('cheek/r-cheek-bones-incr',1.2),('eyebrows/eyebrows-trans-down',1.2),('eyebrows/eyebrows-trans-forward',1.6),('eyebrows/eyebrows-angle-down',1.4),('head/head-age-incr',1.2)],
     {'pelvis':(1.02,1.1,1.05),'spine_01':(1.05,1.08,1.05),'spine_02':(1.05,1.26,1.2),'spine_03':(1.05,1.38,1.3),'neck_01':(.85,1.3,1.25),'Head':(1.0,.98,1.02),'clavicle':(1.45,1.3),'upperarm':(1.1,1.35),'lowerarm':(1.14,1.38),'hand':(1.35,1.35),'finger':(1.3,1.35),'thigh':(1.04,1.2),'calf':(1.04,1.25),'foot':(1.1,1.3),'ball':(1.,1.3)})
    hy=W['Head'][1,3]; V=crisp(V,F,.8,15,lambda P:(1-.5*ss(1.05,1.25,np.abs(P[:,0])))*(1-.4*ss(hy-.03,hy+.03,P[:,1])))
    B=Boss('hrimvald',names,W,rig); h=B.head; hd,s3,s1,p=h('Head'),h('spine_03'),h('spine_01'),h('pelvis'); py=p[1]; B.gain=1.4; R=np.random.default_rng(44); K=lambda *q:hd+np.array(q); say('gövde',V.min(0),V.max(0))
    ir=lambda k,rim=None,a=1.,**o: kir(metal(*IR,rim=rim,k=k,**{**dict(ru=.8,dent=1.3,bw=.015),**o}),a,k); tn=lambda k,rim=None,a=.8,**o: kir(metal(*TN,rim=rim,k=k,**{**dict(ru=.7,dent=1.2,bw=.016),**o}),a,k)
    o=mesh(V,F); N=norms(o); T0=BVHTree.FromObject(o,bpy.context.evaluated_depsgraph_get()); bpy.data.objects.remove(o)
    f0=flesh(0x74828a,0x28343c,.7,51)
    def ten(P,Nn): o=f0(P,Nn); d,_,_=cells(P,.06,52,.6); dm=ss(.004,0,d)*ss(-.1,.3,fbm(P*5,3,53)); o['c']=mix(o['c'],hx(0x16242e),dm*.8); dn=ss(.72,.95,np.abs(P[:,0])); o['c']=mix(o['c'],hx(0x0d1116),dn*.75); y=ss(.5,1.,Nn[:,1]+.6*fbm(P*11,4,54)); o['c']=mix(o['c'],hx(0xb8c8d0),y*.6); o['r']=np.clip(np.asarray(o['r'])+.15*y,.3,1); return o
    B.add('Govde',V,F,ws,ten,lv=2,dec=.28,uvk=.8); ey=hd[1]+.088
    for s in(1,-1): v,f=sphere((s*.035,ey,hd[2]+.09),.0135,8,6); B.add('Goz',v,f,'Head',eyeglow(ey,.035,(.35,.75,1.),(.02,.06,.10),.007),lv=1)
    # donmuş sakal: sarkıtlar; altta kıl
    q=V-hd; k=np.nonzero((q[:,1]<.03)&(q[:,1]>-.05)&(q[:,2]>.045)&(np.abs(q[:,0])<.075))[0]; k=R.choice(k,min(90,len(k)),False); v,f=tufts(V[k],N[k],.92,.20,.0068,5,4,4); B.add('Sakal',v,f,'Head',kir(fur(0x565f66,0xb0bcc3,2),.5,3),lv=1,uvk=.5)
    X=[]
    for x in np.linspace(-.066,.066,11): z=.128-abs(x)*.55; l=.10+.17*(1-abs(x)/.075)+R.uniform(-.02,.03); a=K(x,-.03+abs(x)*.35,z); X.append(horn(np.array([a,a+[x*.1,-l*.5,.022],a+[x*.05,-l,.012]]),.0125,7,6,.12,.8))
    B.add('Sarkit',*join(X),'Head',buz(2,.25),lv=1,uvk=.7)
    # taç: demir çember + kapı parmaklığı gibi dikmeler; aralarından buz
    A,FF,WW,r=armor(V,F,ws,lambda C:((C-hd)[:,1]>.105)&((C-hd)[:,1]<.165),.022,.016,8,lambda S:hd+(S-hd)*[1.05,1.,1.05]); B.add('Tac',A,FF,WW,tn(4,r,.5),lv=2,dec=.5,uvk=.9)
    X=[];Y=[]
    for i in range(11): a=(i-5)*.565; r0=np.array([np.sin(a)*.094,.15,np.cos(a)*.112+.012]); l=.15 if i%2 else .095; o_=np.array([np.sin(a),0,np.cos(a)]); X.append(horn(np.array([hd+r0,hd+r0+[0,l*.5,0]+o_*.018,hd+r0+[0,l,0]+o_*.012]),.013,8,5,.05,.7)); 
    for a in(-2.6,-1.7,1.5,2.4,3.1): r0=np.array([np.sin(a)*.085,.155,np.cos(a)*.10+.01]); l=R.uniform(.14,.24); o_=np.array([np.sin(a),0,np.cos(a)]); Y.append(horn(np.array([hd+r0,hd+r0+[0,l*.5,0]+o_*l*.25,hd+r0+[0,l,0]+o_*l*.55]),.028,5,5,.04,.7))
    B.add('TacDikme',*join(X),'Head',tn(5,None,.4),lv=1,uvk=.6); B.add('TacBuz',*join(Y),'Head',buz(3,.45),lv=1,uvk=.7)
    # göğüslük: ortası yarılmış, içinde soğuk mühür
    y1=h('neck_01')[1]-.01; A,FF,WW,r=armor(V,F,ws,lambda C:(C[:,1]>s3[1]-.16)&(C[:,1]<y1)&(np.abs(C[:,0])<.24),.026,.02,12); MC=np.array([.045,s3[1]+.04,s3[2]+.16]); g0=ir(6,r,.7,eng=.35)
    def gogus(P,Nn): o=g0(P,Nn); q=P-MC; on=ss(.1,.4,Nn[:,2]); a=np.arctan2(q[:,1],q[:,0]); l=np.hypot(q[:,0],q[:,1]*.8); yr=.045+.05*np.maximum(0,np.cos(a*3+.6))**4+.018*fbm(P*24,3,61); ic=ss(yr,yr-.02,l)*on; ke=ss(yr+.03,yr,l)*(1-ic)*on; cr=ss(.0045,.001,cells(P,.075,62,.6)[0])*ss(.26,.08,l)*on; o['mic']=np.asarray(o['mic'])-ic*.02-cr*.006+ke*.004; o['c']=mix(mix(o['c'],hx(0x8fb0c0),ke*.6),hx(0x06202e),np.maximum(ic,cr)); o['m']=np.asarray(o['m'])*(1-np.maximum(ic,ke)); o['e']=mix((0,0,0),mix(BZ,(.55,.85,1.),ss(.03,.0,l)),np.maximum(ic*(.25+.6*ss(.05,.0,l)),cr*.8)); return o
    B.add('Gogus',A,FF,WW,gogus,lv=2,dec=.5,uvk=1.5)
    for i in range(3): yb=py+.07+i*.075; A,FF,WW,r=armor(V,F,ws,lambda C,yb=yb:(C[:,1]>yb)&(C[:,1]<yb+.1)&(np.abs(C[:,0])<.26),.03-.004*i,.014,8); B.add('Karin',A,FF,WW,ir(10+i,r,.5),lv=1,dec=.5,uvk=.7)
    # post omuzluk + tahttan kopan buz: sırttan ve sağ omuzdan yükselir
    k=np.nonzero((V[:,1]>s3[1]+.06)&(V[:,1]<y1+.05)&(np.abs(V[:,0])<.36)&(N[:,1]>-.1))[0]; k=R.choice(k,min(150,len(k)),False); v,f=tufts(V[k]+N[k]*.03,N[k],.55,.17,.017,7,4,4); w=np.zeros((len(v),len(names))); t=ss(.17,.27,np.abs(v[:,0])); w[:,names.index('spine_03')]=1-t; w[np.arange(len(v)),np.where(v[:,0]>0,names.index('clavicle_l'),names.index('clavicle_r'))]+=t; B.add('Post',v,f,w,kir(fur(0x2e3439,0x8d989f,4),.5,8),lv=1,uvk=.9)
    L=[]
    for i,x in enumerate((-.25,-.15,-.06,.05,.14,.23,-.1,.1)): y=.2-.18*(i>5)+R.uniform(-.03,.03); a_=s3+np.array([x,y,-.17]); dr=np.array([x*1.5+R.normal(0,.12),.95+R.uniform(0,.5),-.62]); dr/=np.linalg.norm(dr); l=(.68-1.3*abs(x+.05))*(1. if i<6 else .6); L.append(horn(np.array([a_,a_+dr*l*.5,a_+dr*l]),.075,6,6,.04,.7))
    for i in range(6): L.append(kaya(s3+[R.uniform(-.2,.2),R.uniform(-.1,.2),-.17],(R.uniform(.07,.11),R.uniform(.07,.12),.07),300+i,n=12,m=8))
    B.add('TahtBuz',*join(L),'spine_03',buz(5,.4),lv=2,dec=.34,uvk=1.5)
    c=h('upperarm_r'); L=[]
    for i in range(4): a_=c+np.array([R.uniform(-.09,.07),.05,R.uniform(-.09,.08)]); dr=np.array([-.55+R.normal(0,.3),1.,R.normal(-.1,.35)]); dr/=np.linalg.norm(dr); l=R.uniform(.18,.32); L.append(horn(np.array([a_,a_+dr*l*.5,a_+dr*l]),.055,6,6,.04,.7))
    for s in(1,-1): v,f,r=pad(h('upperarm_'+'lr'[s<0])+np.array([0,.0,0]),s,R=.155,L=3,az=3.1); B.add('Omuz'+'lr'[s<0],v,f,{'upperarm_'+'lr'[s<0]:.6,'clavicle_'+'lr'[s<0]:.4},ir(14+s,r,.45,eng=.2),lv=2,dec=.5,uvk=.9)
    B.add('OmuzBuz',*join(L),{'upperarm_r':.6,'clavicle_r':.4},buz(6,.4),lv=2,dec=.34,uvk=.8)
    for s,b in((1,'l'),(-1,'r')):
        a,bb=h('lowerarm_'+b),h('hand_'+b); v,f,r=lathe(a,bb,[(.12,.088),(.2,.094),(.55,.08),(.9,.07),(.98,.078)],14); B.add('Kolluk'+b,v,f,'lowerarm_'+b,ir(17+s,r,.6),lv=1,dec=.6,uvk=.6)
        a,bb=h('calf_'+b),h('foot_'+b); v,f,r=lathe(a,bb,[(-.10,.07),(-.04,.098),(.06,.108),(.14,.098),(.4,.094),(.8,.068),(.94,.084)],14); B.add('Baldir'+b,v,f,{'calf_'+b:1.},ir(20+s,r,.6),lv=1,dec=.6,uvk=.7)
    A,FF,WW,r=armor(V,F,ws,lambda C:C[:,1]<.115,.016,.012,8); B.add('Cizme',A,FF,WW,ir(22,r,.8),lv=1,dec=.5,uvk=.6)
    for s in(1,-1):
        for i in range(2): v,f,r=pad(np.array([s*.17,py-.17-i*.09,0]),s,R=.165,L=1,a0=.95,span=.6,az=2.3,n=(5,9),thick=.014,sq=(1.05,1.2,.95)); B.add('Tasset',v,f,{'thigh_'+'lr'[s<0]:.4+.15*i,'pelvis':.6-.15*i},ir(30+i,r,.7),lv=1,uvk=.5)
    A,FF,WW,r=armor(V,F,ws,lambda C:(C[:,1]>py-.03)&(C[:,1]<py+.06)&(np.abs(C[:,0])<.34),.024,.02,8); B.add('Kemer',A,FF,WW,tn(23,r,.5),lv=2,dec=.5,uvk=.7); o=mesh(A,FF); T=BVHTree.FromObject(o,bpy.context.evaluated_depsgraph_get()); bpy.data.objects.remove(o); A,FF,WW,r=armor(V,F,ws,lambda C:(C[:,1]<py)&(C[:,1]>py-.26)&(np.abs(C[:,0])<.34),.012,.01,6); B.add('Don',A,FF,WW,cloth(0x20262b,0x080a0c,py-.3,py,k=4),lv=1,dec=.4,uvk=.5)
    (v,f),w=strips(B,T,py,np.linspace(-.14,.14,4),[.5,.68,.62,.46],1,.12,.22,.035,9,.3); B.add('OnEtek',v,f,w,kir(cloth(0x2a323d,0x0c1016,py-.6,py,k=6),.45,24),lv=2,dec=.6,uvk=.9)
    v,f,w=cape(B,s3[1]+.16,.12,.27,.44,s3[2]-.13,s3[2]-.36,tear=.35,seed=9); B.add('Pelerin',v,f,w,kir(cloth(0x252d38,0x0b0f15,.1,s3[1]+.1,k=7),.55,25),lv=2,dec=.6,uvk=1.6)
    # ---- kapı kanadı: tunç çiviler, demir kuşaklar, ortasında tokmak halkası; kırık kenarı buzla kaynamış
    c=h('lowerarm_l')*.45+h('hand_l')*.55+np.array([0,-.24,-.11]); HX,HZ=.36,.74; KP=lambda x,y,z:np.array([x,y,z],float); DN=lambda v:np.stack([v[:,0],v[:,2],-v[:,1]],1)+c; KT=lambda L:(lambda v,f:(DN(v),f))(*join(L)); X=[]
    for i in range(5): # kalaslar: üst uçları kırık
        x=(i-2)*.143; z1=HZ*(1-.10*((i*7)%3)) ; z0=-HZ*(1-.16*((i*5+1)%4)); v,f=sphere((0,0,0),1.,16,12); v=np.sign(v)*np.abs(v)**.28*[.068,.026,(z1-z0)/2]; X.append((v+KP(x,.0+.004*(i%2),(z1+z0)/2),f))
    dw=leather(0x2c231b,71)
    def tahta(P,Nn): st=ridge(P*np.array([34,3.2,34]),4,72); n=fbm(P*np.array([9,3,9]),3,73); d=np.abs(st-.5); c_=mix(hx(0x5c4a38),hx(0x1c1611),ss(.35,.85,1-st)); c_=c_*(.75+.5*ss(-.3,.3,n))[:,None]; return dict(mic=(st-.5)*.006+n*.003,c=c_,r=.82,m=0,cav=.6+.4*ss(.2,.6,st))
    B.add('Kapi',*KT(X),'lowerarm_l',kir(tahta,1.1,26),lv=3,dec=.4,uvk=2.)
    X=[]; Y=[]
    for z in(-.42,.0,.44): v,f=sphere((0,0,0),1.,14,8); v=np.sign(v)*np.abs(v)**.3*[HX+.015,.036,.05]; X.append((v+KP(0,.004,z),f)); Y+=[sphere(KP(x,.045,z),.021,8,6) for x in np.linspace(-.29,.29,5)]
    B.add('Kusak',*KT(X),'lowerarm_l',ir(27,None,.9),lv=2,dec=.6,uvk=1.2); t=np.linspace(0,2*np.pi,17); Y+=[tube([KP(.10*np.sin(a),.065+.012*np.cos(a),-.06-.10*np.cos(a)+.08) for a in t],[.016]*17,7),sphere(KP(0,.05,.12),.05,10,7)]; B.add('Civi',*KT(Y),'lowerarm_l',tn(28,None,.6),lv=2,dec=.6,uvk=.9)
    L=[]
    for i in range(12):
        e_=i%4; x=(-1 if e_<2 else 1)*HX*R.uniform(.6,.92); z=R.uniform(-.55,.55) if e_%2 else (1 if i%8<4 else -1)*HZ*R.uniform(.55,.72); a_=KP(x,.0,z); dr=np.array([np.sign(x)*R.uniform(.2,.9),R.uniform(.1,.8),np.sign(z)*R.uniform(.4,1.2)]); dr/=np.linalg.norm(dr); l=R.uniform(.1,.27); L.append(horn(np.array([a_,a_+dr*l*.5,a_+dr*l]),R.uniform(.03,.055),6,6,.05,.85))
    L+=[kaya(KP(R.uniform(-.2,.2),-.05,R.uniform(-.25,.25)),(.09,.075,.1),320+i,n=12,m=8) for i in range(4)]; B.add('KapiBuz',*KT(L),'lowerarm_l',buz(8,.35),lv=2,dec=.34,uvk=1.4)
    # ---- buz mızrağı
    c2=h('hand_r')*.42+h('middle_01_r')*.58+np.array([0,-.04,0]); z=lambda *q:c2+np.array(q); B.add('MizrakSap',*join([tube([z(0,0,t) for t in np.linspace(-.72,.78,12)],[.021]*12,8),horn([z(0,0,-.7),z(0,0,-.8),z(0,0,-.92)],.028,6,6)]),'hand_r',ir(29,None,.8),lv=2,dec=.6,uvk=.8)
    X=[]
    for s,k in((1,1.),(-1,.8)): v,f=blade([z(0,s*.005,.74),z(0,s*.008,1.05),z(0,s*.006,1.4),z(0,0,1.72)],[z(0,s*.05,.70),z(0,s*.115*k,.9),z(0,s*.075*k,1.3),z(0,s*.004,1.76)],.034,18,5); X.append((v,f))
    for i in range(9): a=i*2.4; t=.62+.03*i; dr=np.array([np.cos(a)*.6,np.sin(a)*.6,.8]); dr/=np.linalg.norm(dr); l=.10+.02*(i%4); a_=z(0,0,t); X.append(horn(np.array([a_,a_+dr*l*.5,a_+dr*l]),.026,5,5,.05,.85))
    B.add('MizrakBuz',*join(X),'hand_r',buz(9,.8),lv=2,dec=.6,uvk=1.5)
    return B
def clips(B):
    import anim as a; r=a.Rig(B.names,B.W,B.rig); S=np.sin
    # dimdik, ağır: mızrak yanda dik, kapı solda
    ST=dict(hip=(0,-.05,0),spine=(3,-8,0),neck=(2,8,0),ua_r=(-.62,-.76,.12),la_r=(-.22,-.35,.92),wd_r=(-.06,.93,.32),ua_l=(.62,-.76,.16),la_l=(.12,-.3,.95),fist=1.,foot_l=(.10,0,.08),foot_r=(-.10,0,-.06))
    C=a.takim(r,ST,3.8,1.55,1.05,9,1.,.35,1.,.03)
    # Attack: mızrakla geriye çekip dürtme + süpürme
    A1=dict(ST,hip=(-.05,-.12,-.16),spine=(-4,-48,0),neck=(2,42,0),ua_r=(-.7,-.15,-.7),la_r=(-.15,.25,.95),wd_r=(.1,.05,1.),ua_l=(.35,-.45,.82),la_l=(-.35,-.05,.93),foot_l=(.12,0,.22),foot_r=(-.12,0,-.2)); A2=a.add(A1,dict(spine=(-2,-6,0),hip=(0,0,-.03)))
    A3=dict(ST,hip=(.03,-.24,.3),spine=(22,30,0),neck=(-14,-24,0),ua_r=(-.15,-.25,.95),la_r=(.05,-.12,.99),wd_r=(.03,-.14,.99),ua_l=(.85,-.4,-.2),la_l=(.6,-.6,.5),foot_l=(.12,0,.42),foot_r=(-.12,.03,-.24),fp_r=28); A4=a.add(A3,dict(spine=(2,16,2))); A4['wd_r']=(.5,-.12,.86)
    C.append(a.clip(r,'Attack',1.15,'Idle_Loop',lambda t:a.keyed([(0,ST),(.36,A1,'out'),(.50,A2,'lin'),(.58,A3,'in'),(.74,A4,'out'),(1,ST)],t),fps=30))
    # Slam: mızrağı iki elle kaldırıp dibini yere vurur, buz oradan yürür
    U1=dict(ST,hip=(0,.03,-.05),spine=(-20,0,0),neck=(-6,0,0),ua_r=(-.35,.85,.25),la_r=(.1,.95,.2),wd_r=(.0,.96,.25),ua_l=(.8,.35,.2),la_l=(.3,.7,.6),cl_r=16,cl_l=10); D1=dict(ST,hip=(0,-.36,.08),spine=(36,0,0),neck=(-20,0,0),ua_r=(-.3,-.75,.6),la_r=(.1,-.6,.8),wd_r=(.0,.98,.16),ua_l=(.75,-.6,.2),la_l=(.2,-.6,.78),foot_l=(.14,0,.24),foot_r=(-.12,.02,-.26),fp_r=40)
    C.append(a.clip(r,'Slam',1.7,'Idle_Loop',lambda t:a.keyed([(0,ST),(.34,U1,'out'),(.47,a.add(U1,dict(spine=(-4,0,0))),'lin'),(.55,D1,'in'),(.78,a.add(D1,dict(spine=(3,0,0)))),(1,ST)],t),fps=30))
    # Hucum: kapının ardına siper alır, mızrağı kaldırır; sonra buzun üstünde kayar
    H1=dict(ST,hip=(0,-.22,-.16),spine=(16,-34,0),neck=(-8,30,0),ua_r=(-.65,-.2,-.72),la_r=(-.1,.35,.93),wd_r=(.12,.0,1.),ua_l=(.3,-.4,.86),la_l=(-.5,-.05,.86),foot_l=(.13,0,.26),foot_r=(-.13,.03,-.3),fp_r=30); H2=dict(ST,hip=(.02,-.30,.24),spine=(40,-20,0),neck=(-32,16,0),ua_r=(-.4,-.35,.85),la_r=(.05,-.1,1.),wd_r=(.03,-.05,1.),ua_l=(.25,-.25,.94),la_l=(-.62,.0,.78),foot_l=(.13,0,.46),foot_r=(-.13,.06,-.46),fp_r=46)
    C.append(a.clip(r,'Hucum',2.2,'Idle_Loop',lambda t:a.add(a.keyed([(0,ST),(.2,H1,'out'),(.42,a.add(H1,dict(hip=(0,-.03,-.03))),'lin'),(.48,H2,'in'),(.88,H2),(1,ST)],t),dict(spine=(1.5*S(t*90)*(.48<t<.88),0,0))),fps=30))
    # Bakış: mızrağa dayanır, başını yavaşça kaldırır; en sonda gövdesi açılır
    G1=dict(ST,hip=(0,-.10,-.03),spine=(26,0,0),neck=(34,0,0),ua_r=(-.55,-.6,.5),la_r=(.2,-.1,.97),ua_l=(.7,-.68,.15),la_l=(.25,-.5,.82)); G2=dict(ST,hip=(0,-.03,.0),spine=(-6,0,0),neck=(-10,0,0),ua_r=(-.8,-.5,.25),la_r=(-.3,.15,.94),ua_l=(.85,-.5,.1),la_l=(.55,-.1,.83)); G3=dict(ST,hip=(0,0,.05),spine=(-24,0,0),neck=(-6,0,0),ua_r=(-.92,.1,-.2),la_r=(-.75,.4,.5),wd_r=(-.35,.9,.2),ua_l=(.92,.1,-.2),la_l=(.8,.2,.55),cl_l=12,cl_r=12)
    C.append(a.clip(r,'Bakis',3.4,'Idle_Loop',lambda t:a.add(a.keyed([(0,ST),(.14,G1,'out'),(.34,G1),(.70,G2),(.765,G2),(.80,G3,'in'),(.9,G3),(1,ST)],t),dict(neck=(1.2*S(t*120)*(.34<t<.8),0,0))),fps=24))
    R1=dict(ST,hip=(0,-.12,0),spine=(24,0,0),neck=(10,0,0)); R2=dict(G3); C.append(a.clip(r,'Roar',2.,'Idle_Loop',lambda t:a.add(a.keyed([(0,ST),(.22,R1),(.36,R2,'out'),(.8,R2),(1,ST)],t),dict(neck=(1.6*S(t*80)*(.36<t<.8),0,0))),fps=30)); C.append(a.olum(r,ST,dict(a.KNEEL,wd_r=(-.1,.95,.2)),1,3.2)); return {c['name']:c for c in C}
if __name__=='__main__': run('hrimvald',build,clips,[('Idle',0,(.45,1.,0)),('Attack',.6,(.5,1.,0)),('Idle',0,(-.6,-1.,.1)),('Hucum',.6,(.8,1.,0)),('Bakis',.82,(.5,1.,0)),('Slam',.6,(.7,1.,0)),('Death',1.,(.5,1.,-.25))])
