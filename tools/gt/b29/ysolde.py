# Kemik Kraliçe Ysolde: kıtlıkta üç çocuğunu yitiren, keder mührüyle sonsuza dek bekleyen anne. Göğsünden çıkan kaburgalar beşik olmuş, içinde boş kundak asılı;
# tacında her çocuk için bir mum yanar; elinde ninni çanı. Eteği cenaze kefeni gibi ardından sürünür.
from malz import *
from dort import ag,elp,kap,ay
_tube=tube
def tube(P,r,*a): return _tube(P,[r]*len(P) if np.isscalar(r) else r,*a)
MV=(.16,.48,.95); MU=(1.,.52,.14)
def etek(B,y0,y1,r0,r1,c0,kuy=.3,n=44,m=15,kat=.045,yir=.10,seed=4,on=0.): # yere inen kapalı etek: kıvrımlar aşağı doğru derinleşir, arkada kuyruk
    R=np.random.default_rng(seed); nm=B.names; vs=[];fs=[]; f1=R.uniform(0,6.28,3); cut=R.uniform(0,yir,n)*np.array([1.6 if i%3==0 else .4 for i in range(n)])
    for a in range(m):
        t=a/(m-1)
        for q in range(n):
            u=q/n*2*np.pi; s,c=np.sin(u),np.cos(u); k=(np.cos(u*9+f1[0])*.6+np.cos(u*5+f1[1])*.4)*kat*(.15+t); g=t**1.25; rx=r0[0]+(r1[0]-r0[0])*g+k; rz=r0[1]+(r1[1]-r0[1])*g+k; bk=max(0,-c)**1.5*kuy*t**2.4
            vs.append((c0[0]+s*rx,y0+(y1-y0)*t*(1-cut[q]*ss(.6,1,t)),c0[2]+c*rz-bk+on*t))
    for a in range(m-1):
        for q in range(n): r=(q+1)%n; fs.append((a*n+q,(a+1)*n+q,(a+1)*n+r,a*n+r))
    v,f=solid(vs,fs,.009,0); w=np.zeros((len(v),len(nm)),np.float32); t=np.clip((y0-v[:,1])/(y0-y1),0,1); sd=np.clip(v[:,0]/.2,-1,1); a=ss(.1,.75,t)*.62; b=ss(.55,1,t)*.45; w[:,nm.index('pelvis')]=1-a
    for s,l in((.5,'l'),(-.5,'r')): w[:,nm.index('thigh_'+l)]=a*(.5+s*sd)*(1-b); w[:,nm.index('calf_'+l)]=a*(.5+s*sd)*b
    return v,f,w
def build():
    M='macrodetails/'; V,F,ws,names,W,rig=body([(M+'caucasian-female-old',.55),(M+'caucasian-female-young',.45),(M+'universal-female-old-averagemuscle-minweight',.45),(M+'universal-female-young-averagemuscle-minweight',.55),('cheek/l-cheek-inner-decr',1.8),('cheek/r-cheek-inner-decr',1.8),('cheek/l-cheek-bones-incr',1.4),('cheek/r-cheek-bones-incr',1.4)],
     {'pelvis':(1.05,.95,.92),'spine_01':(1.12,.78,.82),'spine_02':(1.12,.84,.88),'spine_03':(1.1,.98,.98),'neck_01':(1.45,.86,.86),'Head':(1.04,.95,.98),'clavicle':(1.2,.9),'upperarm':(1.2,.78),'lowerarm':(1.26,.8),'hand':(1.3,1.),'finger':(1.6,.95),'thigh':(1.16,.92),'calf':(1.16,.9)})
    V=crisp(V,F,1.4,15); B=Boss('ysolde',names,W,rig); h=B.head; hd,s3,s2,p=h('Head'),h('spine_03'),h('spine_02'),h('pelvis'); py=p[1]; B.gain=1.35; R=np.random.default_rng(31); K=lambda *q:hd+np.array(q); say('gövde',V.min(0),V.max(0),'baş',hd,'göğüs',s3)
    o=mesh(V,F); N=norms(o); T0=BVHTree.FromObject(o,bpy.context.evaluated_depsgraph_get()); bpy.data.objects.remove(o)
    f0=flesh(0x8f8a7c,0x2e2a2a,.45,14); ga=s3+[0,-.02,.09]
    def ten(P,Nn): # balmumu gibi solgun, morarmış parmak uçları; göğsün ortası çökmüş, içinden soğuk ışık sızar
        o=f0(P,Nn); w=ridge(P*np.array([26,10,26]),3,71); o['c']=o['c']*(.72+.4*ss(.25,.75,w))[:,None]; mo=ss(.62,.95,np.abs(P[:,0])); o['c']=mix(o['c'],hx(0x17131c),mo*.85)
        l=np.linalg.norm((P-ga)*[1.2,.75,.6],axis=1); g=ss(.12,.02,l)*ss(.1,.5,Nn[:,2]); o['c']=mix(o['c'],hx(0x0a1420),g); o['e']=mix((0,0,0),MV,g*.7); ey=ss(.04,.018,np.linalg.norm((np.abs(P-hd)-[.034,.088,.09])*[1,1.2,.6],axis=1)); o['c']=mix(o['c'],hx(0x120c10),ey*.8); return o
    B.add('Govde',V,F,ws,ten,lv=2,dec=.17,uvk=1.)
    ey=hd[1]+.09
    for s in(1,-1): v,f=sphere((s*.033,ey,hd[2]+.088),.0125,8,6); B.add('Goz',v,f,'Head',eyeglow(ey,.033,(.55,.85,1.),(.03,.08,.12),.007),lv=1)
    KM=bone(0xb09c78,0x2a1c12,5)
    # ---- beşik kaburgalar: omurgadan çıkar, yanlardan açılıp önde birbirine uzanır
    X=[]
    for i,(y,rx,rz,t1) in enumerate(((.12,.25,.24,.022),(.02,.31,.31,.026),(-.09,.33,.35,.027),(-.20,.31,.34,.025),(-.30,.25,.29,.021))):
        for s in(1,-1):
            A=np.linspace(np.pi*.97,np.pi*(.10+.02*((i+(s>0))%2)),13); C=np.array([s3+[s*np.sin(a)*rx,y+.10*np.sin(a*.9)-.10*(1-a/np.pi)**1.2,-.02+np.cos(a)*rz*(1. if np.cos(a)>0 else .5)] for a in A]); X.append(tube(C,t1*np.array([1.3,1.2,1.1,1.05,1.,1.,.98,.95,.9,.8,.65,.42,.12]),7,False))
    for i in range(9): X.append(sphere(s3+[0,.15-.06*i,-.145+.01*abs(i-4)],.034,8,6)); X.append(horn(np.array([s3+[0,.15-.06*i,-.16],s3+[0,.145-.06*i,-.215],s3+[0,.12-.06*i,-.25]]),.02,6,4,.05,.8))
    B.add('Besik',*join(X),'spine_02',KM,lv=2,dec=.55,uvk=1.7)
    # boş kundak: üç iple asılı, içi oyuk
    kc=s3+[0,-.13,.20]; t=np.linspace(0,1,12); v,f=tube(np.array([kc+[-.14+.28*q,.03-.10*np.sin(q*np.pi)+.05*q,.0] for q in t]),.02+.062*np.sin(t*np.pi)**.7,12); v[:,1]-=.045*ss(.05,.0,np.abs(v[:,0]-kc[0]-.03))*(v[:,1]>kc[1]-.04); L=[(v,f)]+[tube(np.array([kc+[x,.0,0],kc+[x*1.05,.13,.02],s3+[x*1.6,.13,.2]]),.006,5) for x in(-.13,.13)]
    kb=cloth(0xb7a684,0x3a2c20,kc[1]-.12,kc[1]+.1,k=9)
    def kund(P,Nn): o=kb(P,Nn); s=np.sin((P[:,0]*.8+P[:,1])*95); o['mic']=np.asarray(o['mic'])+s*.0035; o['c']=o['c']*(.8+.2*ss(-.6,.4,s))[:,None]; g=ss(.075,.0,np.linalg.norm((P-kc-[.03,.02,0])*[1,1.2,1],axis=1)); o['e']=mix((0,0,0),MV,g*.75); return o
    B.add('Kundak',*join(L),'spine_02',kund,lv=2,dec=.6,uvk=.9)
    # ---- giysi: dar korsaj, kat kat etek, siyah yas örtüsü
    ny=h('neck_01')[1]; kc0=cloth(0x4a3e48,0x141016,py-.05,ny,k=3); mh=s3+[0,-.01,.12]
    def korsaj(P,Nn): # yüksek yakalı, dikişli yas giysisi; mühür kumaşın çatlağından sızar
        o=kc0(P,Nn); bl=ss(.004,.0012,np.abs(np.mod(P[:,1]*1.+.6*np.abs(P[:,0]),.042)-.021))*(np.abs(P[:,0])<.075); o['mic']=np.asarray(o['mic'])+bl*.003; o['c']=mix(o['c'],hx(0x8d7c5a),bl*.45); q=P-mh; a=np.arctan2(q[:,1],q[:,0]); l=np.hypot(q[:,0]*1.5,q[:,1]*.8); g=ss(.075,.03,l+.025*fbm(P*30,3,66))*ss(.1,.5,Nn[:,2]); o['mic']=o['mic']-g*.012; o['c']=mix(o['c'],hx(0x06121e),g); o['e']=mix((0,0,0),mix(MV,(.6,.88,1.),ss(.03,0,l)),g*(.4+.6*ss(.05,0,l))); return o
    A,FF,WW,r=armor(V,F,ws,lambda C:(C[:,1]<ny+.045)&(C[:,1]>py-.04)&(np.abs(C[:,0])<.30),.014,.01,14); B.add('Korsaj',A,FF,WW,korsaj,lv=2,dec=.5,uvk=1.2)
    def kefen(P,Nn): # kemik rengi kefen: dikey iplik ve akıntı izleri, dibi mezar toprağı, belinin altında solmuş işleme şeridi
        y=P[:,1]; u=np.arctan2(P[:,0],P[:,2]-p[2]); ip=ridge(np.stack([u*9,y*1.1,u*0],1),4,60); ak=fbm(np.stack([u*5,y*.7,u*0],1),4,63); in_=fbm(P*90,2,64); c=mix(hx(0xa89a7e),hx(0x4c4238),ss(-.15,.45,ak)*.75); c=c*(.62+.5*ss(.2,.8,ip))[:,None]
        d,_,_=cells(P*[1,.55,1],.085,61,.35); sr=ss(.006,.0015,d)*ss(.40,.46,y)*ss(.70,.64,y); c=mix(c,hx(0x33241a),sr*.7); t=ss(.40,.02,y+.16*ak); c=mix(c,hx(0x2b2118),t*.78); return dict(mic=(ip-.5)*.006+in_*.0012+sr*.002,c=c,r=.86,m=0,cav=.55+.45*ss(.15,.6,ip))
    v,f,w=etek(B,py+.09,-.035,(.155,.125),(.47,.44),(0,0,p[2]+.0),kuy=.42,kat=.075,n=54,yir=.05); B.add('Etek',v,f,w,kefen,lv=2,dec=.55,uvk=2.2)
    v,f,w=etek(B,py+.12,py-.42,(.172,.142),(.36,.32),(0,0,p[2]-.01),kuy=.12,n=36,m=11,kat=.035,yir=.55,seed=9); B.add('UstEtek',v,f,w,cloth(0x443843,0x0f0b10,py-.45,py+.1,k=6),lv=2,dec=.55,uvk=1.4)
    A,FF,WW,r=armor(V,F,ws,lambda C:(C[:,1]>py+.03)&(C[:,1]<py+.13)&(np.abs(C[:,0])<.25),.026,.016,8); B.add('Kemer',A,FF,WW,metal(0x6a5836,0x2f3a30,0xb89a60,rim=r,k=7,eng=.4),lv=2,dec=.5,uvk=.5)
    # yas örtüsü: tacın altından omuzlara, sırttan yere
    v,f,w=cape(B,hd[1]+.13,.10,.10,.50,hd[2]-.09,s3[2]-.52,nx=15,ny=17,tear=.45,seed=12,fold=.04); w0=w*0; tt=ss(hd[1]-.08,hd[1]+.05,v[:,1]); w=w*(1-tt)[:,None]; w[:,names.index('Head')]+=tt; ort=cloth(0x2a2628,0x080708,.1,hd[1]+.2,k=8); B.add('Ortu',v,f,w,ort,lv=2,dec=.55,uvk=1.5)
    A,FF,WW,r=armor(V,F,ws,lambda C:((C-hd)[:,1]>-.03)&(((C-hd)[:,2]<.045)|((C-hd)[:,1]>.135)),.022,.012,10,lambda S:hd+(S-hd)*[1.06,1.03,1.05]); B.add('Baslik',A,FF,WW,ort,lv=2,dec=.5,uvk=.7)
    k=np.nonzero(((V-hd)[:,1]>-.02)&((V-hd)[:,1]<.10)&(np.abs((V-hd)[:,0])>.045)&((V-hd)[:,2]>-.02)&((V-hd)[:,2]<.075))[0]; k=R.choice(k,min(44,len(k)),False); v,f=tufts(V[k]+N[k]*.012,N[k],.97,.36,.010,8,4,4); w=np.zeros((len(v),len(names))); t=ss(hd[1]-.16,hd[1]-.02,v[:,1]); w[:,names.index('Head')]=t; w[:,names.index('spine_03')]=1-t; B.add('Sac',v,f,w,fur(0x6d675e,0xc0b8a6,2),lv=1,uvk=.7)
    # ---- taç: el kemiklerinden dikmeler, önde üç mum
    X=[tube(np.array([K(np.sin(a)*.098,.155+.012*np.cos(a),np.cos(a)*.118+.008) for a in np.linspace(0,2*np.pi,21)]),.014,7)]
    for i in range(11):
        a=.95+i*(2*np.pi-1.9)/10; l=.17+.13*np.sin((a-.95)/(2*np.pi-1.9)*np.pi)+(.04 if i%2 else 0); o_=np.array([np.sin(a),0,np.cos(a)]); b=K(np.sin(a)*.098,.15,np.cos(a)*.118+.008); X.append(tube(np.array([b,b+[0,l*.33,0]+o_*.03,b+[0,l*.66,0]+o_*.055,b+[0,l,0]+o_*.05]),[.014,.011,.010,.003],6)); X+=[sphere(b+[0,l*.33,0]+o_*.03,.0155,6,5),sphere(b+[0,l*.66,0]+o_*.055,.0135,6,5)]
    B.add('Tac',*join(X),'Head',bone(0xbaa782,0x2a1c12,6),lv=2,dec=.6,uvk=1.1)
    X=[];Y=[]
    for a,l in((-.52,.12),(0,.17),(.52,.10)): b=K(np.sin(a)*.10,.16,np.cos(a)*.128+.018); X+=[tube(np.array([b,b+[0,l*.5,0],b+[0,l,0]]),[.026,.023,.021],9),sphere(b,.036,8,5),horn(np.array([b+[.012,l*.8,.012],b+[.016,l*.35,.016],b+[.014,l*.0,.016]]),.007,5,4)]; Y.append(horn(np.array([b+[0,l,0],b+[0,l+.04,.0],b+[.003,l+.105,0]]),.021,7,6,.05,.8))
    B.add('Mum',*join(X),'Head',lambda P,Nn:dict(mic=fbm(P*40,3,91)*.002,c=mix(hx(0x6e1a14),hx(0x2c0806),ss(-.3,.4,fbm(P*20,3,92))),r=.45,m=0,cav=1.,e=mix((0,0,0),MU,.03+0*P[:,0])),lv=1,uvk=.5); B.add('Alev',*join(Y),'Head',lambda P,Nn:dict(mic=0*P[:,0],c=mix(hx(0x3a1804),hx(0x3a1804),0*P[:,0]),r=.9,m=0,cav=1.,e=mix((1.,.34,.05),(1.,.62,.2),0*P[:,0]+.3)*1.),lv=1,uvk=.4)
    # ---- ninni çanı: omurgadan asa, tepesinde kemik kanca ve tunç çan
    c=h('hand_r')*.42+h('middle_01_r')*.58+np.array([0,-.035,0]); z=lambda *q:c+np.array(q); X=[]
    for i in range(24): t=-.80+i*.068; X.append(sphere(z(0,0,t),.026 if i%2 else .021,8,5)); X.append(horn(np.array([z(0,.015,t),z(0,.045,t-.008),z(0,.062,t-.022)]),.010,5,3)) if i>13 else 0
    B.add('Asa',*join([tube(np.array([z(0,0,t) for t in np.linspace(-.92,.86,8)]),.016,7)]+X+[tube(np.array([z(0,0,.80),z(0,.02,.98),z(0,-.05,1.13),z(0,-.17,1.17),z(0,-.27,1.10),z(0,-.29,1.02)]),[.026,.028,.027,.023,.017,.008],8)]),'hand_r',bone(0xa08d6a,0x24180f,8),lv=2,dec=.6,uvk=1.1)
    ca=z(0,-.265,1.0); v,f,r=lathe(ca,ca+[0,.002,-.20],[(0,.018),(.05,.05),(.2,.066),(.55,.076),(.85,.10),(1.,.122)],18); L=[(v,f),sphere(ca+[0,0,-.205],.028,9,7),tube(np.array([ca,ca+[0,0,-.2]]),.007,5),tube(np.array([ca+[.0,0,.0],ca+[0,.02,.03],ca+[0,0,.055]]),.009,6)]; B.add('Can',*join(L),'hand_r',metal(0x7c5f30,0x2c4a3e,0xd2ae66,rim=r,k=9,eng=.5,ru=.8),lv=2,dec=.6,uvk=.9)
    return B
def clips(B):
    import anim as a; r=a.Rig(B.names,B.W,B.rig); S=np.sin
    # hafif kambur, başı kundağa eğik; asa yanında dik, sol eli beşiğin altında
    ST=dict(hip=(0,-.02,0),spine=(7,-4,0),neck=(16,4,0),ua_r=(-.58,-.76,.28),la_r=(-.3,.05,.95),wd_r=(-.04,.98,.14),ua_l=(.45,-.86,.2),la_l=(-.35,.0,.94),fist=.9,foot_l=(.05,0,.05),foot_r=(-.05,0,-.03))
    C=a.takim(r,ST,4.2,1.9,1.15,8,1.6,.3,1.1,.02)
    U=dict(ST,spine=(-12,-22,0),neck=(4,18,0),hip=(0,.0,-.06),ua_r=(-.6,.55,.2),la_r=(-.05,.92,.3),wd_r=(-.1,.95,-.2),ua_l=(.7,-.5,.4),la_l=(.2,.2,.95)); D=dict(ST,spine=(26,18,0),neck=(-8,-12,0),hip=(0,-.14,.12),ua_r=(-.3,-.1,.95),la_r=(.05,-.3,.95),wd_r=(.05,.62,.78),ua_l=(.85,-.4,-.2),la_l=(.7,-.4,.5),foot_l=(.08,0,.26))
    C.append(a.clip(r,'Attack',1.15,'Idle_Loop',lambda t:a.keyed([(0,ST),(.38,U,'out'),(.5,a.add(U,dict(spine=(-3,-4,0))),'lin'),(.58,D,'in'),(.76,a.add(D,dict(spine=(2,3,0)))),(1,ST)],t),fps=30))
    # Cagir: çanı başının üstüne kaldırır, iki kez sallar, mezara doğru uzanır
    G1=dict(ST,spine=(-14,0,0),neck=(-12,0,0),hip=(0,.03,0),ua_r=(-.4,.88,.2),la_r=(-.05,.96,.25),wd_r=(0,.92,.38),ua_l=(.75,-.3,.5),la_l=(.35,.3,.88)); G2=dict(ST,spine=(20,0,0),neck=(-6,0,0),hip=(0,-.08,.08),ua_r=(-.45,.35,.8),la_r=(.0,.3,.95),wd_r=(0,.75,.65),ua_l=(.3,.1,.95),la_l=(.05,.0,1.),fist=.2)
    C.append(a.clip(r,'Cagir',1.8,'Idle_Loop',lambda t:a.add(a.keyed([(0,ST),(.26,G1,'out'),(.52,G1),(.62,G2,'in'),(.84,G2),(1,ST)],t),dict(spine=(0,0,9*S(t*34)*ss(.24,.32,np.float64(t))*(t<.55)))),fps=30))
    # Agit: iki büklüm nefes alır, sonra göğsü açılıp ağıt yakar
    A1=dict(ST,spine=(40,0,0),neck=(22,0,0),hip=(0,-.16,-.04),ua_r=(-.4,-.6,.65),la_r=(.35,.0,.93),ua_l=(.4,-.6,.65),la_l=(-.5,.05,.86)); A2=dict(ST,spine=(-26,0,0),neck=(-24,0,0),hip=(0,.03,.05),ua_r=(-.92,.15,-.15),la_r=(-.75,.5,.4),wd_r=(-.25,.95,.1),ua_l=(.92,.15,-.15),la_l=(.8,.45,.4),fist=.15,cl_l=12,cl_r=12)
    C.append(a.clip(r,'Agit',3.4,'Idle_Loop',lambda t:a.add(a.keyed([(0,ST),(.22,A1,'out'),(.31,a.add(A1,dict(hip=(0,-.03,0)))),(.35,A2,'in'),(.84,A2),(1,ST)],t),dict(spine=(2.2*S(t*110)*(.35<t<.84),0,0),neck=(2.*S(t*150)*(.35<t<.84),5*S(t*22)*(.35<t<.84),0))),fps=30))
    # Ninni: kundağı kollarına alıp sallar, giderek yavaşlar; sonunda asasını yere indirir
    N1=dict(ST,spine=(16,0,0),neck=(30,0,0),ua_r=(-.45,-.8,.35),la_r=(.45,.05,.88),wd_r=(-.15,.97,.15),ua_l=(.4,-.82,.4),la_l=(-.78,.1,.6),fist=.6); N2=dict(ST,spine=(24,0,0),neck=(8,0,0),hip=(0,-.12,.05),ua_r=(-.4,-.45,.78),la_r=(.0,-.35,.93),wd_r=(0,.98,.15),ua_l=(.6,-.5,.6),la_l=(.25,-.35,.9),fist=.2)
    C.append(a.clip(r,'Ninni',3.4,'Idle_Loop',lambda t:a.add(a.keyed([(0,ST),(.12,N1),(.74,a.add(N1,dict(hip=(0,-.03,0)))),(.78,a.add(N1,dict(spine=(-16,0,0),neck=(-14,0,0))),'out'),(.82,N2,'in'),(.92,N2),(1,ST)],t),dict(spine=(0,9*S(t*26)*(ss(.08,.16,np.float64(t))-ss(.70,.76,np.float64(t))),7*S(t*26)*(ss(.08,.16,np.float64(t))-ss(.70,.76,np.float64(t)))))),fps=24))
    # Kafes: eğilip sol elini toprağa daldırır, yukarı çeker (kaburgalar o an fışkırır)
    Z1=dict(ST,spine=(46,14,0),neck=(-24,0,0),hip=(0,-.30,.02),ua_l=(.25,-.8,.55),la_l=(.05,-.85,.5),fist=.1,ua_r=(-.75,-.5,.1),la_r=(-.35,.1,.93),foot_l=(.08,0,.24),foot_r=(-.08,.02,-.2)); Z2=dict(ST,spine=(-14,-10,0),neck=(4,6,0),hip=(0,.02,-.02),ua_l=(.45,.35,.85),la_l=(.05,.92,.4),fist=1.,ua_r=(-.8,-.5,.0),la_r=(-.4,.2,.9))
    C.append(a.clip(r,'Kafes',2.,'Idle_Loop',lambda t:a.keyed([(0,ST),(.24,Z1,'out'),(.52,a.add(Z1,dict(hip=(0,-.03,0),spine=(3,0,0))),'lin'),(.60,Z2,'in'),(.8,a.add(Z2,dict(spine=(-3,0,0)))),(1,ST)],t),fps=30))
    # Agla: dizlerine çöker, yüzünü kundağa gömer, omuzları sarsılır (açık kaldığı süre)
    Y1=dict(a.KNEEL,hip=(0,-.46,.0),spine=(38,0,0),neck=(32,0,0),ua_l=(.35,-.7,.62),la_l=(-.62,.25,.74),ua_r=(-.5,-.75,.4),la_r=(.1,-.1,.98),wd_r=(-.5,.55,.65),fist=.8)
    C.append(a.clip(r,'Agla',4.,'Idle_Loop',lambda t:a.add(a.keyed([(0,ST),(.13,Y1,'in'),(.86,Y1),(1,ST)],t),dict(spine=(2.6*abs(S(t*38))*(.14<t<.86),0,3*S(t*11)*(.14<t<.86)),cl_l=6*abs(S(t*38))*(.14<t<.86),cl_r=6*abs(S(t*38))*(.14<t<.86))),fps=24))
    C.append(a.clip(r,'Slam',1.7,'Idle_Loop',lambda t:a.keyed([(0,ST),(.36,G1,'out'),(.48,a.add(G1,dict(spine=(-4,0,0))),'lin'),(.55,N2,'in'),(.78,N2),(1,ST)],t),fps=30)); C.append(a.clip(r,'Roar',2.,'Idle_Loop',lambda t:a.add(a.keyed([(0,ST),(.24,A1),(.38,A2,'out'),(.82,A2),(1,ST)],t),dict(neck=(1.8*S(t*90)*(.38<t<.82),0,0))),fps=30))
    C.append(a.olum(r,ST,dict(Y1),1,3.2)); return {c['name']:c for c in C}
if __name__=='__main__': run('ysolde',build,clips,[('Idle',0,(.45,1.,0)),('Attack',.6,(.5,1.,0)),('Idle',0,(-.6,-1.,.1)),('Agit',.6,(.5,1.,0)),('Ninni',.4,(.3,1.,0)),('Agla',.5,(.7,1.,0)),('Death',1.,(.5,1.,-.25))])
