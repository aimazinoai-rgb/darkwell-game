# Dehşet Lordu Azgarath: emirle ölüme yollanmış asker. Soğumuş bazalt gibi çatlak deri, kor yalnız derin yarıklarda; kırık asker zırhı, zincir, yırtık peştamal.
from lib import *
def build():
    M='macrodetails/'; f=lambda n,w:(n,w)
    V,F,ws,names,W,rig=body([(M+'caucasian-male-young',1),(M+'universal-male-young-maxmuscle-averageweight',1.45),('eyebrows/eyebrows-trans-down',1.6),('eyebrows/eyebrows-trans-forward',2.2),('eyebrows/eyebrows-angle-down',1.8),('chin/chin-width-incr',1.6),('chin/chin-prognathism-incr',1.6),('chin/chin-jaw-drop-incr',1.2),('chin/chin-prominent-incr',1.2),('head/head-square',.9),('cheek/l-cheek-bones-incr',2),('cheek/r-cheek-bones-incr',2),('cheek/l-cheek-inner-decr',1.5),('cheek/r-cheek-inner-decr',1.5),('forehead/forehead-trans-backward',1.5)],
     {'pelvis':(1,1.25,1.2),'spine_01':(1,1.3,1.25),'spine_02':(1.03,1.5,1.4),'spine_03':(1.05,1.72,1.6),'neck_01':(.55,2.1,1.9),'Head':(1.08,1.08,1.12),'clavicle':(1.75,1.75),'upperarm':(1.1,2.),'lowerarm':(1.18,2.05),'hand':(1.6,1.75),'finger':(1.5,1.75),'thigh':(.95,1.42),'calf':(.98,1.5),'foot':(1.15,1.5),'ball':(1,1.5)})
    hy=W['Head'][1,3]; V=crisp(V,F,.85,18,lambda P:(1-.5*ss(1.05,1.25,np.abs(P[:,0])))*(1-.7*ss(hy-.03,hy+.03,P[:,1]))); V=crisp(V,F,.35,3,lambda P:ss(hy-.02,hy+.04,P[:,1]))
    B=Boss('azgarath',names,W,rig); h=B.head; hd=h('Head'); say('gövde',V.min(0),V.max(0)); top=V[:,1].max(); B.gain=1.18; char,skin,ash,deep=hx(0x453b37),hx(0x7a4234),hx(0xa89c90),hx(0x140c0a); eyes=[V[(np.abs(V[:,0]-sx*.034*1.08)<.012)&(V[:,1]>hd[1]+.05)] for sx in(1,-1)]
    core=np.array([h('spine_03'),h('upperarm_l'),h('upperarm_r'),h('lowerarm_l'),h('lowerarm_r')])
    def flesh(P,N):
        heat=np.clip(np.max([np.exp(-((P-c)**2).sum(1)/s) for c,s in zip(core,(.09,.035,.035,.03,.03))],0),0,1); back=ss(.1,-.6,N[:,2]); heat=np.clip(heat*.8+.3*back*ss(1.,1.6,P[:,1]),0,1); face=ss(hd[1]-.09,hd[1]-.02,P[:,1])*ss(-.02,.03,P[:,2]-hd[2])
        n=fbm(P*7,4,3); d1,i1,_=cells(P,.085,1,.45); d2,i2,_=cells(P,.026,2,.35); d3,_,_=cells(P,.0095,3,.2); amt=(.3+.7*ss(-.25,.35,n))*(1-.55*face)
        big=ss(.011,0,d1)*amt; mid=ss(.0036,0,d2)*amt; tilt=(RV[i1%4096]*.0035+RV[(i2*7)%4096]*.0012)*amt; bump=ss(0,.004,d3)*.0011; wr=ridge(P*np.array([55,16,55]),3,8)*.0016*(1-heat*.5)
        mic=-big*.0125-mid*.0032+tilt+bump+wr+fbm(P*60,3,9)*.0011
        k=ss(-.35,.45,fbm(P*4.5,4,12)); c=mix(char,skin,k*.75); c=mix(c,ash,ss(.1,.75,fbm(P*17,4,14)+N[:,1]*.35)*.42); c=mix(c,deep,np.clip(big*1.1+mid*.55,0,1)); c=c*(.8+.35*ss(0,.004,d3))[:,None]*(1+.35*RV[i2%4096]*amt)[:,None]
        g=big*ss(.0026,0,d1)*ss(.36,.85,heat+fbm(P*3.1,3,55)*.9)*(1-face); e=mix((0,0,0),(.75,.085,.008),g); c=c+(g*.5)[:,None]*np.array([.3,.03,0])
        return dict(mic=mic,c=c,r=.62+.25*ss(-.2,.5,n)-.18*ss(.4,.9,wr/.0016),m=0,e=e,cav=1-.75*big-.5*mid)
    B.add('Govde',V,F,ws,flesh,lv=2,dec=.42,uvk=1.)
    # göz: çukurda kor
    bone1,bone2=hx(0x8a745a),hx(0x17110e)
    def eye(P,N): return dict(c=(.02,.01,.005),r=.3,e=mix((.95,.2,.015),(.05,.003,0),ss(.0,.0085,np.hypot(P[:,1]-ey,(np.abs(P[:,0])-.041)*.9))))
    ey=hd[1]+.105; 
    for s in(1,-1): v,f_=sphere((s*.041,ey,hd[2]+.085),.0155,10,8); B.add('Goz',v,f_,'Head',eye,lv=1)
    def hornS(base,L):
        def g(P,N):
            t=np.clip(np.linalg.norm(P-base,axis=1)/L,0,1); s=np.linalg.norm(P-base,axis=1); q=np.abs(((s*30+fbm(P*22,2,4)*.6)%1)-.5)*2; w=1-ss(.45,.95,t); ed=fbm(P*np.array([90,90,90]),4,6); d,_,_=cells(P,.02,5,.6,(1,1,1))
            return dict(mic=(q**.6*.0068-.004)*w+ridge(P*70,3,3)*.0022*(1-.5*t)-ss(.0015,0,d)*.0016,c=mix(mix(bone1,bone2,ss(.02,.6,t+ed*.12)),bone2,(1-q**.5)*.65*w)*(.75+.35*ss(-.4,.4,ed))[:,None],r=.5+.25*(1-t)+ed*.1,m=0,cav=.35+.65*q**.5)
        return g
    b0=hd+np.array([.075,.15,.03]); pts=np.array([[-.03,-.02,0],[.09,.05,-.03],[.24,.07,-.1],[.35,-.03,-.09],[.37,-.15,.04],[.31,-.19,.17],[.25,-.13,.25]]); v,f_=horn(b0+pts,.074,34,16,.03,.72)
    for a in(0,1):
        vv,ff=mirror(v,f_) if a else (v,f_); q=b0*np.array([-1 if a else 1,1,1]); B.add('Boynuz',vv,ff,'Head',hornS(q,.62),lv=3,dec=.8,uvk=.8)
    # alın dikenleri, dişler, sırt dikenleri, önkol mahmuzları
    S=[]
    for x,y,z,l,r in((.028,.2,.09,.07,.016),(.0,.225,.075,.1,.019),(-.028,.2,.09,.07,.016)): S.append(horn(hd+np.array([[x,y-.03,z],[x*1.5,y+l*.5,z-.01],[x*1.9,y+l,z-.05]]),r,10,8))
    for s in(1,-1): S.append(horn(hd+np.array([[s*.036,.012,.112],[s*.05,.035,.142],[s*.048,.082,.15]]),.0115,9,7))
    B.add('Diken',*join(S),'Head',hornS(hd+np.array([0,.17,.09]),.3),lv=2,uvk=.5)
    for b,L_ in(('spine_03',((.0,.17,.17),(.0,.02,.2))),('spine_02',((.0,.03,.17),))):
        S=[]
        o=mesh(V,F); T=BVHTree.FromObject(o,bpy.context.evaluated_depsgraph_get()); bpy.data.objects.remove(o)
        for x,dy,l in L_: p=h(b)+np.array([x,dy,-1.]); r=T.ray_cast(Vector(p),Vector((0,0,1))); p=np.array(r[0]); S.append(horn(p+np.array([[0,-.01,.05],[0,.02,-l*.5],[0,.1,-l]]),.036,12,9)); [S.append(horn(p+np.array([[q*.07,-.03,.05],[q*.1,0,-l*.3],[q*.13,.06,-l*.6]]),.024,10,8)) for q in(1,-1)]
        B.add('Sirt'+b,*join(S),b,hornS(h(b)+np.array([0,.05,-.2]),.4),lv=2,dec=.8,uvk=.6)
    iron,rust,bright=hx(0x6a645e),hx(0x6e3c20),hx(0xb8b0a4)
    def metal(P,N):
        d,_,_=cells(P,.05,21,.5); n=fbm(P*14,5,22); dent=fbm(P*9,3,23); sc=ss(.0011,0,cells(P*np.array([1,.22,1]),.02,24,.1)[0])*ss(.1,.5,fbm(P*11,2,25)); ru=ss(.02,.5,n); wear=ss(.25,.7,fbm(P*36,3,27)+.25*N[:,1])
        return dict(mic=dent*.0075-sc*.002-ru*.0014*(1+fbm(P*120,2,28)),c=mix(mix(iron,bright,wear*.45),rust,ru*.7)*(1-.45*sc)[:,None],r=.42+.42*ru-.12*wear,m=1-.75*ru,cav=1-.4*sc-.25*ru)
    # sağ omuz: kırık asker omuzluğu (üst üste üç levha), sol omuz çıplak (savaşta kopmuş)
    su=h('upperarm_r'); C0=su+np.array([.0,.0,0]); PL=[]
    for k in range(3):
        R=.172-.004*k; vs=[];fs=[]; m,n_=7,13; a0=-.35+k*.52
        for i in range(m):
            for q in range(n_): el=a0+(i/(m-1))*.74; az=(q/(n_-1)-.5)*3.35*(1-.05*k); r=R*(1+.1*(i==0)*0)+.012*(m-1-i)/(m-1); d=np.array([-np.sin(el)*1.,np.cos(el)*np.cos(az),np.cos(el)*np.sin(az)*1.]); vs.append(C0+d*np.array([r*1.02,r*1.02,r*.98])+np.array([.035,.012,0]))
        for i in range(m-1):
            for q in range(n_-1): 
                if k==2 and i>3 and q in(3,4,8): continue   # kırık kenar
                if k==1 and i>4 and q==9: continue
                fs.append((i*n_+q,i*n_+q+1,(i+1)*n_+q+1,(i+1)*n_+q))
        o=mesh(vs,fs); bpy.ops.object.select_all(action='DESELECT'); mod(o,'SOLIDIFY',thickness=.016,offset=1); PL.append((arr(o),[tuple(p.vertices) for p in o.data.polygons])); bpy.data.objects.remove(o)
    B.add('Omuzluk',*join(PL),{'upperarm_r':.72,'clavicle_r':.28},metal,lv=3,simple=False,uvk=1.1)
    S=[horn(C0+np.array([[-.05,.16,z],[-.09,.23,z*1.2],[-.16,.29,z*1.35]]),.021,10,8) for z in(-.07,.0,.07)]; B.add('OmuzDiken',*join(S),{'upperarm_r':.72,'clavicle_r':.28},metal,lv=2,uvk=.5)
    # bel: kemer + zincir + yırtık peştamal
    py=h('pelvis')[1]; A,FF,WW=shell(V,F,ws,lambda C:(C[:,1]>py-.005)&(C[:,1]<py+.095)&(np.abs(C[:,0])<.33),.016,.02); lea=hx(0x33211a)
    def leather(P,N): n=fbm(P*24,4,31); d,_,_=cells(P,.012,32,.5); return dict(mic=n*.002-ss(.0011,0,d)*.0013,c=mix(lea,hx(0x120b08),ss(-.2,.5,n)*.8)*(1-.3*ss(.0011,0,d))[:,None],r=.72,m=0,cav=1-.5*ss(.0012,0,d))
    B.add('Kemer',A,FF,WW,leather,lv=2,dec=.6,uvk=.6)
    # beli saran iki sıra kalın zincir
    TB=[]; o=mesh(A,FF); T=BVHTree.FromObject(o,bpy.context.evaluated_depsgraph_get()); bpy.data.objects.remove(o); nL=17
    def link(p,t,u,l=.066,r=.0105): 
        t=t/np.linalg.norm(t); u=u-t*(u@t); u/=np.linalg.norm(u); q=np.linspace(0,2*np.pi,9)[:-1]; P=[p+t*np.cos(a)*l*.72+u*np.sin(a)*l*.45 for a in q]; v,f=tube(P+[P[0]],[r]*9,5,False); return v,f
    for rw,(yy,am) in enumerate(((.07,.03),(.0,.06))):
        pp=[]
        for i in range(nL*2):
            a=i/(nL*2)*2*np.pi; d=np.array([np.sin(a),0,np.cos(a)]); y=py+yy-am*(.5+.5*np.sin(a*1+rw*2)); r=T.ray_cast(Vector(d*1.2+np.array([0,y,0])),Vector(-d)); pp.append(np.array(r[0])+d*.012 if r[0] else d*.25+np.array([0,y,0]))
        pp=np.array(pp); 
        for i in range(nL*2): t=pp[(i+1)%(nL*2)]-pp[i-1]; n_=np.array([pp[i][0],0,pp[i][2]]); TB.append(link(pp[i],t,np.array([0,1.,0]) if i%2 else n_))
    # ucu sarkan zincir
    p=np.array([.2,py-.02,.2]); [TB.append(link(p+np.array([0,-.075*k,0]),np.array([0,1.,0]),np.array([1.,0,0]) if k%2 else np.array([0,0,1.]))) for k in range(5)]
    cv,cf=join(TB); B.add('Zincir',cv,cf,{'pelvis':1},metal,lv=1,dec=.75,uvk=.5)
    # peştamal: önde arkada yırtık deri/kumaş şeritleri
    cl1,cl2=hx(0x3a1512),hx(0x0c0706)
    def cloth(P,N):
        wv=np.sin(P[:,0]*900)*np.sin(P[:,1]*900); n=fbm(P*np.array([26,5,26]),4,41); lowr=ss(py-.1,py-.75,P[:,1]); return dict(mic=n*.006+wv*.0005+fbm(P*70,3,42)*.0012,c=mix(mix(cl1,cl2,ss(-.3,.4,n)*.75),hx(0x57504a),lowr*.55*ss(-.2,.3,fbm(P*12,3,43))),r=.93,m=0,cav=.7+.3*ss(-.4,.3,n))
    CL=[];CW=[]
    for z,nm in((1,'on'),(-1,'arka')):
        for i,x in enumerate(np.linspace(-.17,.17,5)):
            L_=(.52,.62,.7,.58,.47)[i]*(1.05 if z<0 else 1)*top/1.9; m,n_=10,5; vs=[];fs=[]
            r=T.ray_cast(Vector((x,py+.03,z*1.2)),Vector((0,0,-z))); z0=(r[0][2] if r[0] else z*.2)+z*.014
            for a in range(m):
                t=a/(m-1)
                for q in range(n_): u=q/(n_-1)-.5; wd=.092*(1-.45*t**2); vs.append((x*(1+.25*t)+u*wd,py+.035-L_*t-(.07*abs(np.sin(q*2.3+i*1.7)) if a==m-1 else 0),z0+z*(.05*np.sin(t*2.2)+.018*np.cos(u*7+i)*(.3+t))))
            for a in range(m-1):
                for q in range(n_-1): g=(a*n_+q,(a+1)*n_+q,(a+1)*n_+q+1,a*n_+q+1); fs.append(g if z>0 else tuple(reversed(g)))
            o=mesh(vs,fs); mod(o,'SOLIDIFY',thickness=.007,offset=0); v=arr(o); w=np.zeros((len(v),len(names)),np.float32); t=np.clip((py+.03-v[:,1])/L_,0,1); sd=np.clip(v[:,0]/.2,-1,1); a=ss(0,.6,t)*.62; w[:,names.index('pelvis')]=1-a; w[:,names.index('thigh_l')]=a*(.5+.5*sd); w[:,names.index('thigh_r')]=a*(.5-.5*sd); CL.append((v,[tuple(p.vertices) for p in o.data.polygons])); CW.append(w); bpy.data.objects.remove(o)
    B.add('Pestamal',*join(CL),np.concatenate(CW),cloth,lv=2,uvk=1.)
    # sol bilekte kopmuş pranga
    for s,b in(('l','lowerarm_l'),('r','lowerarm_r')):
        a_,b_=h('lowerarm_'+s),h('hand_'+s); u=(b_-a_); A,FF,WW=shell(V,F,ws,lambda C,a_=a_,u=u:(((C-a_)@u)/(u@u)>.66)&(((C-a_)@u)/(u@u)<.93)&(np.linalg.norm(np.cross(C-a_,u/np.linalg.norm(u)),axis=1)<.2),.014,.02); B.add('Pranga'+s,A,FF,WW,metal,lv=2,dec=.6,uvk=.5)
    # toynak: ayağı saran boynuz kabuk
    for s in 'lr':
        fy=h('foot_'+s); A,FF,WW=shell(V,F,ws,lambda C,x=fy[0]:(C[:,1]<.075)&(np.sign(C[:,0])==np.sign(x))&(C[:,2]>fy[2]+.02),.012,.012); B.add('Toynak'+s,A,FF,WW,hornS(np.array([fy[0],.1,fy[2]]),.35),lv=2,dec=.45,uvk=.5)
    return B
def clips(B):
    import anim as a; r=a.Rig(B.names,B.W,B.rig); S=np.sin; tp=2*np.pi
    # ağır, öne çökük, kolları gövdeden uzak: her adımda omuz düşer
    ST=dict(hip=(0,-.09,0),spine=(24,0,0),neck=(-26,0,0),ua_l=(.62,-.76,.16,.85),ua_r=(-.62,-.76,.16,.85),la_l=(.12,-.8,.62,.85),la_r=(-.12,-.8,.62,.85),fist=.55,foot_l=(.09,0,.03),foot_r=(-.09,0,-.03))
    C=[]; C.append(a.clip(r,'Idle',3.2,'Idle_Loop',lambda t:a.add(ST,dict(hip=(.012*S(tp*t),-.018*S(tp*t),0),spine=(3.5*S(tp*t),0,1.2*S(tp*t)),neck=(-3*S(tp*t+.6),7*S(tp*t),0),cl_l=3*S(tp*t),cl_r=3*S(tp*t),fist=.12*S(tp*t+1)))))
    def gait(k,lean): return lambda t:a.add(dict(hip=(.035*S(tp*t+k),-.05-.03*abs(S(tp*t+k)),0),spine=(lean,0,0),neck=(-lean*.95,0,0),fist=.6,ik=0),dict(spine=(3*S(2*tp*t),9*S(tp*t+k),6*S(tp*t+k)),cl_l=5*S(tp*t),cl_r=-5*S(tp*t)))
    C.append(a.clip(r,'Walk',1.5,'Walk_Loop',gait(.3,20))); C.append(a.clip(r,'Run',.95,'Jog_Fwd_Loop',gait(.3,30)))
    # pençe: sağ kol geriye gerilir (gövde burulur, ağırlık arka ayağa), bir karede savrulur, ağırlık öne devrilir
    W1=dict(hip=(-.07,-.13,-.12),spine=(8,-46,-10),neck=(-14,36,0),ua_r=(-.75,.42,-.5),la_r=(-.2,.85,.3),ua_l=(.55,-.35,.75),la_l=(-.25,.1,.95),fist=.15,foot_l=(.12,0,.2),foot_r=(-.12,0,-.14))
    W2=dict(hip=(-.09,-.17,-.16),spine=(4,-54,-13),neck=(-12,42,0),ua_r=(-.7,.55,-.46),la_r=(-.05,.96,.1),ua_l=(.6,-.3,.72),la_l=(-.2,.2,.95),fist=.05,foot_l=(.12,0,.2),foot_r=(-.12,0,-.14))
    H1=dict(hip=(.08,-.2,.2),spine=(38,44,10),neck=(-30,-30,0),ua_r=(.3,-.5,.8),la_r=(.62,-.72,.3),ua_l=(.8,-.5,-.4),la_l=(.4,-.7,.3),fist=.9,foot_l=(.12,0,.24),foot_r=(-.12,.03,-.16),fp_r=25)
    H2=dict(hip=(.09,-.23,.22),spine=(42,54,12),neck=(-32,-36,0),ua_r=(.5,-.65,.55),la_r=(.8,-.55,-.1),ua_l=(.8,-.45,-.45),la_l=(.4,-.7,.3),fist=1.,foot_l=(.12,0,.24),foot_r=(-.12,.03,-.16),fp_r=25)
    C.append(a.clip(r,'Attack',1.1,'Idle_Loop',lambda t:a.keyed([(0,ST),(.34,W1,'out'),(.46,W2,'lin'),(.56,H1,'in'),(.7,H2,'out'),(1,ST)],t),fps=30))
    # iki yumruk yere: yukarı uzanır, asılı kalır, bütün ağırlıkla iner
    U1=dict(hip=(0,.03,-.05),spine=(-24,0,0),neck=(-6,0,0),ua_l=(.42,.88,-.1),ua_r=(-.42,.88,-.1),la_l=(-.25,.9,-.35),la_r=(.25,.9,-.35),fist=1.,cl_l=16,cl_r=16,foot_l=(.12,0,.05),foot_r=(-.12,0,.05)); U2=a.add(U1,dict(hip=(0,.02,-.03),spine=(-6,0,0)))
    D1=dict(hip=(0,-.36,.1),spine=(74,0,0),neck=(-52,0,0),ua_l=(.2,-.72,.66),ua_r=(-.2,-.72,.66),la_l=(.02,-.95,.3),la_r=(-.02,-.95,.3),fist=1.,foot_l=(.16,0,.05),foot_r=(-.16,0,.05)); D2=a.add(D1,dict(hip=(0,-.03,0),spine=(5,0,0)))
    C.append(a.clip(r,'Slam',1.5,'Idle_Loop',lambda t:a.keyed([(0,ST),(.3,U1,'out'),(.44,U2,'lin'),(.53,D1,'in'),(.6,D2,'out'),(.74,D1),(1,ST)],t),fps=30))
    # böğürme: göğüs açılır, baş geriye
    R1=dict(hip=(0,-.16,0),spine=(40,0,0),neck=(10,0,0),ua_l=(.35,-.7,.6),ua_r=(-.35,-.7,.6),la_l=(-.5,-.2,.8),la_r=(.5,-.2,.8),fist=1.,foot_l=(.12,0,0),foot_r=(-.12,0,0)); R2=dict(hip=(0,-.04,.04),spine=(-22,0,0),neck=(-34,0,0),ua_l=(.85,-.42,-.3),ua_r=(-.85,-.42,-.3),la_l=(.7,-.2,.65),la_r=(-.7,-.2,.65),fist=.1,cl_l=10,cl_r=10,foot_l=(.14,0,0),foot_r=(-.14,0,0))
    C.append(a.clip(r,'Roar',2.2,'Idle_Loop',lambda t:a.add(a.keyed([(0,ST),(.22,R1),(.36,R2,'out'),(.78,R2),(1,ST)],t),dict(spine=(0,0,1.6*S(t*70)*(.36<t<.78)),neck=(2.*S(t*83)*(.36<t<.78),0,0))),fps=30))
    C.append(a.clip(r,'Hit',.5,'Idle_Loop',lambda t:a.add(ST,a.keyed([(0,{}),(.22,dict(hip=(0,-.03,-.09),spine=(-20,14,6),neck=(16,-10,0),cl_l=8,cl_r=8),'out'),(1,{})],t)),fps=30))
    # ölüm: dizleri çözülür, bir yumruğuyla tutunur, yana devrilir
    K1=dict(hip=(0,-.42,-.02),spine=(30,8,4),neck=(20,0,0),ua_l=(.45,-.85,.25),ua_r=(-.5,-.8,.3),la_l=(.2,-.9,.35),la_r=(-.1,-.95,.25),fist=.4,foot_l=(.08,.02,-.18),foot_r=(-.08,.02,-.22),fp_l=55,fp_r=55); K2=a.add(K1,dict(hip=(0,-.03,.04),spine=(26,0,0),neck=(14,0,0)))
    def dead(t):
        k=a.keyed([(0,ST),(.12,dict(ST,spine=(-10,0,0),neck=(-20,0,0))),(.36,K1,'in'),(.45,K2,'out'),(.62,K2),(.84,a.add(K2,dict(hip=(.3,-.18,.2),pel=(38,0,-66),spine=(-14,0,-6),neck=(12,0,-14))),'in'),(1,a.add(K2,dict(hip=(.34,-.2,.22),pel=(42,0,-74),spine=(-18,0,-4),neck=(20,0,-20))),'out')],t); 
        if t>.62: k['ik']=0
        return k
    C.append(a.clip(r,'Death',2.6,'Idle_Loop',dead,fps=24)); return {c['name']:c for c in C}
if __name__=='__main__': run('azgarath',build,clips,[('Idle',0,(.45,1.,0)),('Idle',.0,(.35,.45,.3)),('Walk',.2,(1.1,1.,0)),('Attack',.46,(.5,1.,0)),('Attack',.62,(.5,1.,0)),('Slam',.44,(.7,1.15,.1)),('Slam',.6,(.7,1.,0)),('Roar',.6,(.4,1.,0)),('Death',1.,(.5,1.,-.25))])
