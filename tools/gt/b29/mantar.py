# Mantar Kral: ormanın çürüyen devi. Kambur, kabuk derili; kafasının yerinde ıslak, kara, yırtık şapka; altında solungaç perdeleri ve boş göz çukurları; sırtında raf mantarları, kök parmaklar, yosun ve sarkan mantar ipleri.
from malz import *
def build(dev=0):
    M='macrodetails/'; V,F,ws,names,W,rig=body([(M+'caucasian-male-old',1),(M+'universal-male-young-maxmuscle-averageweight',.9),('chin/chin-jaw-drop-incr',2.),('cheek/l-cheek-inner-decr',2.4),('cheek/r-cheek-inner-decr',2.4)],
     {'pelvis':(1,1.5,1.45),'spine_01':(.95,1.6,1.6),'spine_02':(.95,1.6,1.6),'spine_03':(.95,1.62,1.65),'neck_01':(.6,2.2,2.2),'Head':(1.1,1.25,1.2),'clavicle':(1.55,1.7),'upperarm':(1.2,1.7),'lowerarm':(1.45,1.9),'hand':(1.7,1.9),'finger':(2.,1.6),'thigh':(.78,1.75),'calf':(.8,1.85),'foot':(1.15,1.8),'ball':(1.1,1.8)})
    hy=W['Head'][1,3]; V=crisp(V,F,.5,14)
    # gövde ağaç gibi düğümlü: büyük biçim bozulması
    V=V+(np.stack([fbm(V*3.1,2,5),fbm(V*2.7,2,6)*.4,fbm(V*3.3,2,7)],1))*.05
    B=Boss('ormandevi' if dev else 'mantar',names,W,rig); h=B.head; hd=h('Head'); B.gain=1.25; s3=h('spine_03'); py=h('pelvis')[1]; say('gövde',V.min(0),V.max(0)); o=mesh(V,F); T=BVHTree.FromObject(o,bpy.context.evaluated_depsgraph_get()); N=norms(o); bpy.data.objects.remove(o); R=np.random.default_rng(12)
    b1,b2,ms,rot=(hx(0xb89a6c),hx(0x4a3622),hx(0x66763a),hx(0xc8b48c)) if dev else (hx(0x4a3a2a),hx(0x17110c),hx(0x30381a),hx(0x7a6a58)); eyes=[hd+np.array([s*.05,.085,.125]) for s in(1,-1)]; mouth=hd+np.array([0,-.01,.13])
    def bark(P,Nn):
        U=P*np.array([1,.1 if dev else .28,1]); r1=ridge(U*17,4,3); d,i,_=cells(U,.034,4,.5); d2,_,_=cells(U,.013,5,.4); cr=ss(.0075,0,d); c2=ss(.0025,0,d2); n=fbm(P*5,4,6); mo=ss(.05,.5,n+Nn[:,1]*.55+.12*fbm(P*40,2,7)); kn=np.zeros(len(P)); 
        for e in eyes: kn=np.maximum(kn,ss(.042,.018,np.linalg.norm((P-e)*[1,.8,.6],axis=1)))
        kn=np.maximum(kn,ss(.05,.02,np.linalg.norm((P-mouth)*[1.1,.62,.6],axis=1))); mic=-cr*.012-c2*.0035+r1*.004+RV[i%4096]*.004+mo*(.003+fbm(P*95,3,8)*.004)-kn*.028
        c=mix(b1,b2,ss(-.3,.4,fbm(P*9,4,9)))*(.75+.5*r1)[:,None]; c=mix(c,rot,ss(.2,.6,fbm(P*6,3,10))*.4); c=mix(c,ms*(.6+.6*ss(-.4,.4,fbm(P*60,2,11)))[:,None],mo*.75); k=np.clip(cr*.9+c2*.4+kn*1.2,0,1); return dict(mic=mic,c=mix(c,hx(0x050403),k),r=.86-.2*ss(.1,.5,fbm(P*7,3,12)),m=0,cav=1-.8*np.clip(cr+kn,0,1))
    B.add('Govde',V,F,ws,bark,lv=2,dec=.4,uvk=1.)
    for e in eyes: v,f=sphere(e+np.array([0,.002,-.02 if not dev else -.004]),.015 if dev else .0105,8,6); B.add('Goz',v,f,'Head',lambda P,Nn:dict(c=(.05,.03,.01),r=.35,e=(.55,.95,.2) if dev else (.8,.42,.06)),lv=1)
    # şapka: lathe + yırtık kenar; üstü ıslak kara-kahve pullu, altı solungaç
    rootm=lambda P,Nn:dict(mic=ridge(P*np.array([60,12,60]),3,20)*.003,c=mix(hx(0x3c2f22),hx(0x120d09),ss(-.3,.4,fbm(P*22,3,21))),r=.85,m=0,cav=.7+.3*ss(-.4,.4,fbm(P*30,2,22)))
    if dev: # Orman Devi: dal taç, yosun sakal, kütük omuz; baş, omuz, kol ayrı okunur
        S=[]
        def dal(p,d,l,r,g,z=0): # çatallanan budaklı dal
            q=np.array([p,p+d*l*.35+R.normal(0,.03,3)*l,p+d*l*.7+R.normal(0,.06,3)*l,p+d*l]); S.append(tube(spline(q,7),[r*(1-.8*i/6) for i in range(7)],6,True))
            if g:
                for k in(.45,.75)[:2 if z==0 else 1]: e=d+R.normal(0,.55,3); e[1]=abs(e[1])*.8+.25; dal(p+d*l*k,e/np.linalg.norm(e),l*.55,r*.55,g-1,z+1)
        for s in(1,-1):
            for x,y,z,l in((.55,.85,-.1,.62),(.95,.42,-.25,.5),(.2,1.,-.35,.46),(.75,.3,.25,.3)): d=np.array([s*x,y,z]); dal(hd+np.array([s*.05,.15,-.02]),d/np.linalg.norm(d),l,.034,2)
        B.add('Tac',*join(S),'Head',lambda P,Nn:dict(rootm(P,Nn),c=mix(hx(0xb8a078),hx(0x4a3826),ss(-.3,.4,fbm(P*np.array([30,12,30]),3,55)))),lv=1,uvk=.7)
        S=[]
        for k in range(34): x=R.uniform(-.095,.095); l=R.uniform(.16,.42)*(1-abs(x)*4); p=hd+np.array([x,-.02-.35*abs(x),.1-abs(x)*.45]); S.append(tube(spline([p,p+[0,-l*.5,.05],p+[R.uniform(-.03,.03),-l,.02]],5),[.013,.012,.01,.007,.002],4,True))
        B.add('Sakal',*join(S),'Head',lambda P,Nn:dict(mic=fbm(P*np.array([90,20,90]),2,51)*.002,c=mix(hx(0x2f3a18),hx(0x7d8a48),ss(-.35,.4,fbm(P*np.array([30,8,30]),3,52))),r=.95,m=0),lv=1,uvk=.4)
        S=[];SW=[] # omuz kütükleri ve sırt dalları
        for s,q in((1,'l'),(-1,'r')):
            u=h('upperarm_'+q)
            for a,l,r in((.15,.3,.075),(.75,.24,.06),(-.45,.2,.05)): d=np.array([s*.55,.85,a-.35]); d/=np.linalg.norm(d); p=u+np.array([s*.02,.06,a*.16]); v,f=tube(spline([p,p+d*l*.5+[0,.01,0],p+d*l],5),[r*1.25,r,r*.95,r*.9,r*.86],9,True); S.append((v,f)); w_=np.zeros((len(v),len(names)),np.float32); w_[:,names.index('clavicle_'+q)]=.7; w_[:,names.index('spine_03')]=.3; SW.append(w_)
        kut=lambda P,Nn:(lambda o,t:dict(o,c=mix(o['c'],hx(0xb89868)*(.6+.5*(np.sin(np.linalg.norm(P*[1,0,1],axis=1)*260)*.5+.5))[:,None],t),r=.8))(bark(P,Nn),ss(.75,.92,Nn[:,1])*.85) # kırık yerinde açık öz odun
        B.add('Kutuk',*join(S),np.concatenate(SW),kut,lv=2,uvk=1.)
        S=[];SW=[]; pl=h('pelvis') # kök etek
        for k in range(46): a_=k/46*2*np.pi; d=np.array([np.sin(a_)*1.05,0,np.cos(a_)*.92]); p=pl+d*.185+[0,.05,0]; l=R.uniform(.24,.46); S.append(tube(spline([p,p+d*.05+[0,-l*.45,0],p+d*.07+[R.uniform(-.03,.03),-l,0]],6),[.02,.021,.018,.014,.009,.003],5,True)); w_=np.zeros((len(S[-1][0]),len(names)),np.float32); t_=np.clip((pl[1]+.05-S[-1][0][:,1])/.5,0,1)*.7; w_[:,names.index('pelvis')]=1-t_; w_[:,names.index('thigh_'+('l' if d[0]>0 else 'r'))]=t_; SW.append(w_)
        B.add('Etek',*join(S),np.concatenate(SW),rootm,lv=1,uvk=.5)
        S=[];SW=[] # yaprak ve yosun tutamı: üst yüzeyler
        for i in np.nonzero((N[:,1]>.5)&(V[:,1]>s3[1]-.12)&(np.abs(V[:,0])>.08)&(np.abs(V[:,0])<.6))[0][::7][:60]:
            for j in range(3): d=N[i]*.5+R.normal(0,.5,3)+[0,-.15,-.2]; d/=np.linalg.norm(d); l=R.uniform(.05,.12); p=V[i]; S.append(tube(spline([p,p+N[i]*.02+d*l*.5,p+d*l+[0,-l*.3,0]],4),[.012,.013,.009,.002],4,True)); SW.append(np.repeat(ws[i:i+1],len(S[-1][0]),0))
        B.add('Yosun',*join(S),np.concatenate(SW),lambda P,Nn:dict(mic=fbm(P*90,2,53)*.002,c=mix(hx(0x2c3816),hx(0x6f7f3a),ss(-.3,.4,fbm(P*14,3,54))),r=.95,m=0),lv=1,uvk=.4)
    else:
        ph=np.linspace(0,2*np.pi,45)[:-1]; pr=[(0,.27),(.1,.262),(.2,.235),(.3,.185),(.38,.12),(.43,.045),(.445,-.03),(.425,-.055),(.36,-.03),(.27,.0),(.17,.02),(.09,.02)]; vs=[];fs=[]; m=len(ph); cc=hd+np.array([0,.135,-.02]); warp=lambda q:1+.1*np.sin(q*2+1)+.07*np.sin(q*5)+.04*np.sin(q*9+2)
        for i,(r,y) in enumerate(pr):
            for q in ph: k=warp(q) if r>.25 else 1+(warp(q)-1)*r*3; e=ss(.35,.44,r); vs.append(cc+np.array([np.sin(q)*r*k,y+.05*np.sin(q*3+1)*e-.03*np.sin(q*7)*e+.05*r*np.cos(q),np.cos(q)*r*k*1.03]))
        for i in range(len(pr)-1):
            for k in range(m): fs.append((i*m+k,i*m+(k+1)%m,(i+1)*m+(k+1)%m,(i+1)*m+k)[::-1])
        vs=np.array(vs); q_=vs-cc; vs=cc+np.stack([q_[:,0]*.8,q_[:,1]*.9,q_[:,2]*.76-.055],1); a_=np.radians(-17); q_=vs-cc; vs=cc+np.stack([q_[:,0],q_[:,1]*np.cos(a_)-q_[:,2]*np.sin(a_)+.03,q_[:,1]*np.sin(a_)+q_[:,2]*np.cos(a_)],1)   # geriye devrik: yüz görünür
        wc=np.zeros((len(vs),len(names)),np.float32); wc[:,names.index('Head')]=1.
        def cap(P,Nn):
            q=P-cc; r=np.hypot(q[:,0],q[:,2]); an=np.arctan2(q[:,0],q[:,2]); up=ss(-.25,.05,Nn[:,1]); g=np.abs(((an*34/np.pi+fbm(P*8,2,13)*.5)%1)-.5)*2; d,i,_=cells(P*np.array([1,.6,1]),.05,14,.6); sc=ss(.012,.003,d); n=fbm(P*7,4,15); wt=ss(.05,.5,ss(0,1,n+.2)); 
            top=mix(hx(0x2a1a14),hx(0x080606),ss(-.35,.35,n+r*.6-.2)); top=mix(top,hx(0x4a4034),(1-sc)*ss(.1,.5,fbm(P*11,3,16))*.5); top=mix(top,hx(0x2a3014),ss(.25,.6,fbm(P*5,3,17))*.6); yr=ss(.012,0,np.abs(((an*7+fbm(P*4,2,19)*1.4)%1)-.5)*r)*ss(.12,.3,r); top=mix(top,hx(0x040303),yr*.9); und=mix(hx(0x5a4836),hx(0x0e0906),1-g**.7)*(1-.45*ss(.3,.1,r))[:,None]; tear=ss(.36,.45,r)
            return dict(mic=up*((1-sc)*.006-yr*.012+n*.012+fbm(P*50,3,18)*.0015)+(1-up)*(g**.6*.012-.006),c=mix(und,top,up)*(1-.35*tear)[:,None],r=mix(np.array([.8]),np.array([.26]),up*wt)[:,0]+.1*(1-sc),m=0,cav=np.where(up>.5,1.,.35+.65*g))
        B.add('Sapka',vs,fs,wc,cap,lv=3,dec=1.,uvk=1.4)
        # sarkan ipler (kenardan) + çene altı kök sakal
        S=[];WS=[]
        for k in range(26): q=R.uniform(0,2*np.pi); r=R.uniform(.14,.27); p=cc+np.array([np.sin(q)*r,.0-.28*np.cos(q)*r,np.cos(q)*r-.055]); l=R.uniform(.08,.26); S.append(tube([p,p+[R.uniform(-.01,.01),-l*.4,.005],p+[R.uniform(-.03,.03),-l*.75,.01],p+[R.uniform(-.03,.03),-l,0]],[.0065,.005,.004,.0012],4,False))
        for k in range(18): x=R.uniform(-.07,.07); l=R.uniform(.12,.3); p=hd+np.array([x,-.03-.3*abs(x),.1-abs(x)*.5]); S.append(tube(spline([p,p+[x*.3,-l*.35,.04],p+[x*.5+R.uniform(-.03,.03),-l*.7,.035],p+[x*.8,-l,.0]],6),np.array([.013,.011,.0095,.007,.005,.0015]),5,False))
        B.add('Kok',*join(S),'Head',rootm,lv=1,uvk=.6)
        # raf mantarları: sırt, omuz, kol
        def shelf(p,n,s):
            t=np.cross(n,[0,1.,0]); t/=np.linalg.norm(t)+1e-9; n=n*np.array([1,.2,1]); n/=np.linalg.norm(n); vv=[];ff=[]; A=15; ring=[(0,.32),(.55,.3),(.9,.18),(1.,.02),(.85,-.08),(.4,-.12),(0,-.16)]
            for r,y in ring:
                for k in range(A): a=(k/(A-1)-.5)*np.pi*1.08; w=1+.12*np.sin(k*2.1+s*50); vv.append(p-n*s*.25+(t*np.sin(a)*1.25+n*np.cos(a))*r*s*w+np.array([0,y*s*.8,0]))
            for i in range(len(ring)-1):
                for k in range(A-1): ff.append((i*A+k,i*A+k+1,(i+1)*A+k+1,(i+1)*A+k)[::-1])
            return np.array(vv),ff
        def shm(P,Nn): up=ss(-.2,.15,Nn[:,1]); b=np.abs(((P[:,1]*90+fbm(P*30,2,23)*2+np.hypot(P[:,0],P[:,2])*70)%1)-.5)*2; return dict(mic=up*(b*.003+fbm(P*40,3,24)*.002)-(1-up)*.001*b,c=mix(hx(0x5e4e3a),mix(hx(0x3a2416),hx(0x160c08),b),up)*(.75+.4*ss(-.3,.4,fbm(P*15,3,25)))[:,None],r=.55+.25*b,m=0,cav=.75+.25*b)
        SH=[];SW=[]
        for k in range(400):
            i=R.integers(len(V)); p,n=V[i],N[i]
            if len(SH)>30: break
            if abs(n[1])>.65 or p[1]<py+.05 or p[1]>s3[1]+.2 or (n[2]>.2 and abs(p[0])<.2) or abs(p[0])>.72 or np.linalg.norm(p-hd)<.2: continue
            v,f=shelf(p,n,R.uniform(.05,.125)); SH.append((v,f)); SW.append(np.repeat(ws[i:i+1],len(v),0))
        B.add('Raf',*join(SH),np.concatenate(SW),shm,lv=2,uvk=1.)
        # omuzda ve sırtta küçük mantar öbekleri
        CL=[];CW=[]
        for i in np.nonzero((N[:,1]>.55)&(V[:,1]>s3[1]-.05)&(np.abs(V[:,0])>.14)&(np.abs(V[:,0])<.42))[0][::9][:20]:
            for j in range(3): p=V[i]+np.array([R.uniform(-.03,.03),-.012,R.uniform(-.03,.03)]); l=R.uniform(.05,.12); d=np.array([R.uniform(-.3,.3),1,R.uniform(-.3,.3)])*l; q=[tube([p,p+d*.5,p+d],[.007,.006,.005],5,False)]; a=sphere(p+d,(l*.33,l*.22,l*.33),8,5); q.append(a); v,f=join(q); CL.append((v,f)); CW.append(np.repeat(ws[i:i+1],len(v),0))
        B.add('Obek',*join(CL),np.concatenate(CW),lambda P,Nn:dict(mic=fbm(P*80,2,26)*.001,c=mix(hx(0x5a4c3a),hx(0x1a0e0a),ss(.0,.6,Nn[:,1]))*(.7+.5*ss(-.3,.4,fbm(P*30,2,27)))[:,None],r=.42,m=0,cav=.6+.4*ss(-.5,.2,Nn[:,1])),lv=1,uvk=.6)
    # kök parmak uçları
    S=[];SW=[]
    for q in 'lr':
        for fn in('index','middle','ring','pinky','thumb'): a,b=h(f'{fn}_02_{q}'),h(f'{fn}_03_{q}'); d=b-a; d/=np.linalg.norm(d); v,f=horn(spline([a,b,b+d*.07+[0,-.012,0],b+d*.15+[0,-.045,0]],8),.021,9,6,.05,.7); S.append((v,f)); w=np.zeros((len(v),len(names)),np.float32); w[:,names.index(f'{fn}_03_{q}')]=1; SW.append(w)
    B.add('KokParmak',*join(S),np.concatenate(SW),rootm,lv=1,uvk=.4)
    # ayaktan yayılan kökler
    S=[];SW=[]
    for q in 'lr':
        fo=h('foot_'+q)
        for a in np.linspace(-1.5,1.5,6): d=np.array([np.sin(a),0,np.cos(a)]); S.append(tube(spline([fo+[0,.03,0]+d*.05,fo*[1,0,1]+d*.14+[0,.05,0],fo*[1,0,1]+d*.22+[0,.016,0],fo*[1,0,1]+d*.31+[R.uniform(-.04,.04),.004,0]],7),np.array([.042,.036,.03,.022,.016,.01,.003]),6,False)); w=np.zeros((len(S[-1][0]),len(names)),np.float32); w[:,names.index('foot_'+q)]=1; SW.append(w)
    B.add('AyakKok',*join(S),np.concatenate(SW),rootm,lv=1,uvk=.6)
    return B
def clips(B):
    import anim as a; r=a.Rig(B.names,B.W,B.rig); S=np.sin; tp=2*np.pi
    # kambur, kolları yere sarkan, ağır salınan
    dv=B.key=='ormandevi'; ST=dict(hip=(0,-.05,0),spine=(14 if dv else 38,0,0),neck=(-12 if dv else -34,0,0),ua_l=(.42,-.88,.25),ua_r=(-.42,-.88,.25),la_l=(.12,-.93,.35),la_r=(-.12,-.93,.35),fist=.2,foot_l=(.06,0,.02),foot_r=(-.06,0,-.03))
    C=a.takim(r,ST,4.2,1.9,1.25,30,1.6,.95,1.5,.04)
    A1=dict(ST,hip=(-.06,-.08,-.1),spine=(18,-44,-12),neck=(-20,36,0),ua_r=(-.85,.35,-.4),la_r=(-.6,.75,-.3),ua_l=(.4,-.7,.6),la_l=(0,-.7,.7)); A3=dict(ST,hip=(.07,-.16,.16),spine=(52,46,10),neck=(-42,-30,0),ua_r=(.35,-.55,.75),la_r=(.75,-.6,.3),ua_l=(.75,-.6,-.3),fist=.7,foot_l=(.08,0,.2),foot_r=(-.08,.03,-.14),fp_r=20)
    C.append(a.clip(r,'Attack',1.4,'Idle_Loop',lambda t:a.keyed([(0,ST),(.4,A1,'out'),(.5,a.add(A1,dict(spine=(-3,-8,-2))),'lin'),(.6,A3,'in'),(.76,a.add(A3,dict(spine=(4,12,2))),'out'),(1,ST)],t),fps=30))
    U1=dict(ST,hip=(0,.03,-.05),spine=(-14,0,0),neck=(-8,0,0),ua_l=(.45,.86,.05),ua_r=(-.45,.86,.05),la_l=(-.1,.95,.05),la_r=(.1,.95,.05),fist=.8,cl_l=14,cl_r=14); D1=dict(ST,hip=(0,-.26,.08),spine=(82,0,0),neck=(-58,0,0),ua_l=(.25,-.8,.55),ua_r=(-.25,-.8,.55),la_l=(.05,-.97,.2),la_r=(-.05,-.97,.2),fist=.9)
    C.append(a.clip(r,'Slam',1.75,'Idle_Loop',lambda t:a.keyed([(0,ST),(.36,U1,'out'),(.48,a.add(U1,dict(spine=(-5,0,0))),'lin'),(.57,D1,'in'),(.8,a.add(D1,dict(spine=(3,0,0)))),(1,ST)],t),fps=30))
    # spor saçma: şapka büzülür gibi öne kapanır, sonra sarsılarak açılır
    R1=dict(ST,hip=(0,-.18,0),spine=(62,0,0),neck=(26,0,0),ua_l=(.2,-.8,.5),ua_r=(-.2,-.8,.5),la_l=(-.4,-.7,.5),la_r=(.4,-.7,.5),fist=.8); R2=dict(ST,hip=(0,-.02,.02),spine=(6,0,0),neck=(-30,0,0),ua_l=(.85,-.45,.0),ua_r=(-.85,-.45,.0),la_l=(.8,-.2,.5),la_r=(-.8,-.2,.5),fist=0.)
    C.append(a.clip(r,'Roar',2.5,'Idle_Loop',lambda t:a.add(a.keyed([(0,ST),(.34,R1),(.44,R2,'out'),(.8,R2),(1,ST)],t),dict(neck=(2.5*S(t*75)*(.42<t<.8),0,2.5*S(t*91)*(.42<t<.8)))),fps=30)); C.append(a.olum(r,ST,dict(a.KNEEL,spine=(48,6,0),neck=(-6,0,0)),1,3.)); return {c['name']:c for c in C}
if __name__=='__main__': run('mantar',build,clips,[('Idle',0,(.45,1.,0)),('Idle',.0,(.35,.45,.3)),('Idle',0,(-.6,-1.,.1)),('Walk',.2,(1.1,1.,0)),('Attack',.5,(.5,1.,0)),('Attack',.62,(.5,1.,0)),('Slam',.57,(.7,1.,0)),('Roar',.6,(.4,1.,0)),('Death',1.,(.5,1.,-.25))])
