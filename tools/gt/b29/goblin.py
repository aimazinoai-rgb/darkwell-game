# Goblin Şaman: kambur, koca kafalı mezar hırsızı. Sırtında çalıntı kafatası dolu sepet ve küf tüten kavanoz; asasında zehir fenerli kafatası. Kan Şamanı'ndan tepeden ayrılır: küçük, geniş kulak, yeşil ışık.
from malz import *
from dort import ag,elp,kap,ay
from iskelet import rahipclips
YES=(.42,.62,.06)
DON=lambda v:np.stack([v[:,0],-v[:,2],v[:,1]],1)  # asa bağ duruşunda +z'ye yatık: yukarı=+z, ileri=-y
def build():
    M='macrodetails/'; V,F,ws,names,W,rig=body([(M+'caucasian-male-old',.6),(M+'caucasian-male-young',.4),(M+'universal-male-young-averagemuscle-minweight',.7)],
     {'pelvis':(1,1.,1.05),'spine_01':(.8,1.,1.15),'spine_02':(.8,1.02,1.1),'spine_03':(.85,1.02,1.05),'neck_01':(.9,1.,1.),'Head':(1.1,1.1,1.1),'clavicle':(.95,1.),'upperarm':(1.02,.95),'lowerarm':(1.12,1.),'hand':(1.6,1.35),'finger':(1.7,1.25),'thigh':(.66,1.),'calf':(.66,.95),'foot':(1.35,1.3),'ball':(1.35,1.3)})
    V=crisp(V,F,1.6,15); B=Boss('goblin',names,W,rig); h=B.head; hd,s3,p=h('Head'),h('spine_03'),h('pelvis'); py=p[1]; B.gain=1.2; R=np.random.default_rng(31); K=lambda *q:hd+np.array(q); o=mesh(V,F); N=norms(o); T0=BVHTree.FromObject(o,bpy.context.evaluated_depsgraph_get()); bpy.data.objects.remove(o)
    f0=flesh(0x3b3822,0x14130b,1.6,24)
    def ten(P,Nn): # bataklık yeşili-kahve, siğilli, kirli
        o=f0(P,Nn); w=ridge(P*np.array([30,14,30]),3,71); d,i,l=cells(P,.03,72,.8); sg=ss(.5,.9,RV[i%4096])*ss(.004,.012,d)*ss(-.1,.3,fbm(P*6,3,73)); o['mic']=o['mic']+(w-.5)*.004+sg*.0035; o['c']=o['c']*(.6+.6*ss(.25,.75,w))[:,None]; o['c']=mix(o['c'],hx(0x46402a),sg*.5); k=ss(-.1,.4,fbm(P*8,4,74)); o['c']=mix(o['c'],hx(0x1a1610),k*.55); al=ss(-.2,-.8,Nn[:,1]); o['c']=mix(o['c'],hx(0x43362a),al*.3); o['r']=np.clip(o['r']+.04,.3,1); return o
    B.add('Govde',V,F,ws,ten,lv=2,dec=.2,uvk=1.)
    # ---- baş: yassı kafatası, kanca burun, kocaman sırıtış
    ek=lambda *q:tuple(K(*q)); s_=1.16; e_=lambda x,y,z:ek(x*s_,y*s_,z*s_)
    L=[elp('Head',e_(0,.115,.01),(.12,.09,.12),.03),kap('neck_01',e_(0,.02,-.01),e_(0,-.06,-.02),.066,.07,.04),kap('Head',e_(0,.10,.115),e_(0,.062,.185),.024,.03,.02),kap('Head',e_(0,.062,.185),e_(0,.026,.192),.026,.012,.014),elp('Head',e_(0,.02,.075),(.075,.05,.07),.03),kap('Head',e_(0,-.028,.13),e_(0,-.045,.148),.024,.014,.02)]+ay([kap('Head',e_(.0,.128,.105),e_(.078,.135,.068),.02,.017,.016),kap('Head',e_(.078,.066,.07),e_(.034,.04,.11),.026,.022,.022),kap('Head',e_(0,-.024,.12),e_(.07,.015,.03),.026,.026,.022),elp('Head',e_(.018,.05,.172),(.016,.013,.016),.01)])
    oy=ay([elp('Head',e_(.046,.099,.118),(.024,.018,.026),.01)])+[kap('Head',e_(-.056,.016,.105),e_(.0,-.006,.142),.011,.013,.008),kap('Head',e_(.0,-.006,.142),e_(.056,.016,.105),.013,.011,.008)]
    v,f,w=ag(L,names,.0088,oy,sig=.03,mer=hd+[0,.05,.05],yar=.4)
    def yuz(P,Nn): o=ten(P,Nn); q=(P-hd)/s_; g=np.min([np.linalg.norm(q-c,axis=1) for c in((.046,.099,.11),(-.046,.099,.11))],0); e=ss(.04,.02,g); ag_=ss(.018,.006,np.abs(q[:,1]-.004-.25*np.abs(q[:,0])*np.sign(.06-np.abs(q[:,0]))*.8))*ss(.075,.055,np.abs(q[:,0]))*ss(.07,.1,q[:,2]); br=ss(.15,.19,q[:,2]); al=ridge(q*np.array([14,50,14]),3,77)*ss(.125,.15,q[:,1]); o['mic']=o['mic']+(al-.4*ss(.125,.15,q[:,1]))*.003; o['c']=mix(o['c'],hx(0x14100c),np.maximum(e*.75,ag_)); o['c']=mix(o['c'],hx(0x5a3a2a),br*.4); return o
    B.add('Kafa',v,f,w,yuz,lv=2,dec=.2,uvk=1.7)
    for q in(1,-1): c=np.array(e_(q*.046,.098,.112)); v,f=sphere(c,.0165,9,7); B.add('Goz',v,f,'Head',eyeglow(c[1],c[0],(.95,.75,.1),(.09,.07,.01),.011),lv=1,uvk=.25)
    D=[]
    for q in(1,-1):
        for i in range(5): x=q*(.007+.0125*i); y=.004+.0032*i; z_=.142-.0085*i; D.append(horn(np.array([e_(x,y+.010,z_),e_(x,y-.004-.004*(i%2),z_+.006)]),.0072,4,5,.12,.7)); D.append(horn(np.array([e_(x+q*.005,y-.02,z_-.004),e_(x+q*.005,y+.0-.003*(i%2),z_+.004)]),.0066,4,5,.12,.7))
    B.add('Dis',*join(D),'Head',bone(0x7a6632,0x1f150a,3),lv=1,uvk=.4)
    for s in(1,-1): # yana uzanan yırtık kulak, küpeli
        V_=[];F_=[]; n,m=7,9; yr={1:((.55,.8),),-1:((.35,-.9),(.72,.7))}[s]
        for i in range(m):
            t=i/(m-1); wd=.055*np.sin(np.pi*min(1,.18+t*.86))**.8+.003; c=np.array(e_(s*(.095+.20*t),.115+.045*t-.05*t*t,-.0-.09*t))
            for k in range(n): u=k/(n-1)*2-1; cr=1-sum(.5*ss(.12,0,abs(t-a_))*ss(.5,0,abs(u-b_)) for a_,b_ in yr); V_.append(c+np.array([0,1,.15])*u*wd*cr+np.array([0,0,-1])*(.03*(1-u*u)*(1-t*.6)))
        for i in range(m-1):
            for k in range(n-1): F_.append((i*n+k,i*n+k+1,(i+1)*n+k+1,(i+1)*n+k)[::s])
        v,f=solid(np.array(V_),F_,.007); B.add('Kulak'+'lr'[s<0],v,f,'Head',lambda P,Nn:(lambda o:dict(o,c=mix(o['c'],hx(0x5a3226),.35)))(ten(P,Nn)),lv=2,dec=.6,uvk=.8); t=np.linspace(0,2*np.pi,9); c=np.array(e_(s*.21,.085,-.05)); B.add('Kupe'+'lr'[s<0],*tube([c+[0,.018*np.cos(a),.018*np.sin(a)] for a in t],[.0035]*9,4),'Head',metal(0x6a5424,0x3a2a10,0xb09040,k=5),lv=1,uvk=.2)
    # ---- sırt sepeti: örme çubuk, içinde kafatasları, yanda küf kavanozu
    bk=T0.ray_cast(Vector(s3+[0,-.02,-1.]),Vector((0,0,1))); zb=bk[0][2] if bk[0] else s3[2]-.12; C0=np.array([0,s3[1]-.13,zb-.12]); X=[]; HH=.34
    for i in range(12): a=i*2*np.pi/12; X.append(tube([C0+[np.sin(a)*(.11+.05*t+.012*np.sin(i*3)),HH*t-.05,np.cos(a)*(.085+.04*t)] for t in(0,.35,.7,1.04+.05*(i%3))],[.0085]*4,5))
    for j in range(7): t=.02+j*.155; X.append(tube([C0+[np.sin(a)*(.112+.05*t),HH*t-.05+.006*np.sin(a*6+j*np.pi),np.cos(a)*(.087+.04*t)] for a in np.linspace(0,2*np.pi,17)],[.0095 if j<6 else .014]*17,4))
    SW={'spine_03':.75,'spine_02':.25}
    def cubuk(P,Nn): n=ridge(P*np.array([50,50,50]),3,61); return dict(mic=(n-.5)*.003,c=mix(hx(0x4a3820),hx(0x120c06),ss(.3,.8,1-n))*(.7+.5*fbm(P*12,2,62))[:,None],r=.85,m=0,cav=.55+.45*ss(.2,.6,n))
    B.add('Sepet',*join(X),SW,cubuk,lv=1,uvk=1.2); v,f=sphere(C0+[0,HH*.42,0],1.,12,8); v=(v-(C0+[0,HH*.42,0]))*[.125,.17,.1]+C0+[0,HH*.42,0]; B.add('SepetIc',v,f,SW,lambda P,N:dict(c=(.012,.010,.006),r=.95,m=0,cav=.35),lv=1,uvk=.2)
    sk=[C0+[-.055,HH-.03,.02],C0+[.06,HH-.035,-.02],C0+[.0,HH+.035,.005],C0+[-.02,HH-.04,-.06]]; B.add('Kelle',*join([skull(c,.068,y,p_,r_) for c,(y,p_,r_) in zip(sk,((160,-25,10),(-150,-20,-15),(175,-35,5),(200,-10,0)))]),SW,skullm(np.array(sk),.068),lv=2,dec=.45,uvk=1.1)
    for q in(1,-1): v,f=tube([s3+[q*.07,.115,-.09],s3+[q*.10,.135,.0],s3+[q*.115,.06,.085],s3+[q*.10,-.06,.10],s3+[q*.12,-.14,.03],s3+[q*.11,-.13,-.09]],[.012]*6,6,True,0,.45); B.add('Askı',v,f,{'spine_03':.8,'spine_02':.2},leather(0x2e2114,12+q),lv=1,uvk=.3)
    J=C0+np.array([.185,.09,.02]); v,f,_=lathe(J+[0,.085,0],J-[0,.075,0],[(0,.022),(.12,.028),(.2,.024),(.32,.05),(.7,.056),(.95,.045),(1,.006)],12)
    def kavanoz(P,Nn): y=ss(.075,-.05,(P-J)[:,1]); n=fbm(P*26,3,63); kb=ss(.55,.9,ridge(P*40,2,64)); return dict(mic=n*.001,c=mix(hx(0x1a1c10),hx(0x39461a),y*(.5+.5*ss(-.2,.3,n))),r=.14,m=0,e=mix((0,0,0),YES,y*y*(.12+.5*ss(.0,.4,n)+.25*kb)))
    B.add('Kavanoz',v,f,SW,kavanoz,lv=2,uvk=.7)
    # ---- kemer, paçavra, diş kolye
    A,FF,WW,r=armor(V,F,ws,lambda C:(C[:,1]>py-.02)&(C[:,1]<py+.05)&(np.abs(C[:,0])<.3),.018,.014,8); B.add('Kemer',A,FF,WW,leather(0x2e2114,5,r),lv=2,dec=.5,uvk=.5); o=mesh(A,FF); T=BVHTree.FromObject(o,bpy.context.evaluated_depsgraph_get()); bpy.data.objects.remove(o)
    A,FF,WW,r=armor(V,F,ws,lambda C:(C[:,1]<py)&(C[:,1]>py-.17)&(np.abs(C[:,0])<.3),.012,.01,6); B.add('Don',A,FF,WW,cloth(0x2c2618,0x0c0a06,py-.3,py,k=4),lv=1,dec=.4,uvk=.4)
    for sd,Ls in((1,[.2,.3,.36,.28,.2]),(-1,[.24,.3,.34,.32,.22])): (v,f),w=strips(B,T,py,np.linspace(-.13,.13,5),Ls,sd,.095,.25,.03,7,.3); B.add('Etek'+str(sd),v,f,w,cloth(0x3a2f1c,0x0e0b06,py-.36,py,k=6+sd),lv=2,dec=.5,uvk=.8)
    X=[];Y_=[]; g=[]
    for a in np.linspace(-1.5,1.5,13): r0=T0.ray_cast(Vector((np.sin(a)*.105,s3[1]+.05-.10*np.cos(a),1.)),Vector((0,0,-1))); g.append([np.sin(a)*.105,s3[1]+.05-.10*np.cos(a),(r0[0][2] if r0[0] else s3[2]+.1)+.012])
    g=np.array(g); X.append(tube(g,[.005]*13,5)); Y_=[horn(np.array([q,q+[0,-.025,.012],q+[0,-R.uniform(.04,.06),.006]]),.009,6,6,.1,.7) for q in g[1:-1]]
    B.add('Kordon',*join(X),'spine_03',leather(0x2a1a10,8),lv=1,uvk=.2); B.add('Dizi',*join(Y_),'spine_03',bone(0x7d6c48,0x1f150a,10),lv=1,uvk=.4)
    # ---- asa: eğri dal, ucunda ip ve içi yeşil yanan kafatası
    c=h('hand_r')*.42+h('middle_01_r')*.58+np.array([0,-.032,0]); z=lambda *q:c+np.array(q); t=np.linspace(-.62,.86,22); P=np.stack([.02*np.sin(t*7),.02*np.cos(t*5)+.12*ss(.6,.86,t),t],1)+c; v,f=tube(P,np.interp(t,[-.62,0,.5,.8,.86],[.013,.018,.021,.026,.012])*(1+.14*np.sin(t*27)),8,True,.4); B.add('Asa',v,f,'hand_r',cubuk,lv=2,uvk=1.)
    kc=z(0,.05,.93); v,f=skull(np.zeros(3),.088,0,-10); B.add('AsaKelle',DON(v)+kc,f,'hand_r',lambda P,Nn:(lambda o:dict(o,e=mix((0,0,0),YES,ss(.78,.55,np.linalg.norm(P-kc,axis=1)/.088)*1.)))(skullm(np.array([kc]),.088)(P,Nn)),lv=2,dec=.7,uvk=1.); v,f=sphere(kc+[0,-.012,.0],.058,10,7); B.add('Isik',v,f,'hand_r',lambda P,N:dict(c=(.05,.08,.01),r=.5,m=0,e=YES),lv=1,uvk=.4)
    for q in(1,-1): B.add('AsaBoynuz'+str(q),*horn(np.array([kc+[q*.06,.02,.05],kc+[q*.13,.03,.10],kc+[q*.14,.0,.19]]),.022,8,7,.06,.7),'hand_r',bone(0x4a3c28,0x120c08,7),lv=1,uvk=.4)
    X=[]
    for i in range(4): q=z(.02*np.cos(i*2),-.02,.72-.05*i); l=R.uniform(.08,.16); X.append(tube([q,q+[.01,0,-l*.5],q+[0,0,-l]],[.0035]*3,4)); X.append(horn(np.array([q+[0,0,-l],q+[.004,0,-l-.03],q+[0,0,-l-.055]]),.010,5,5,.3,.5))
    B.add('Sus',*join(X),'hand_r',bone(0x6a5a3c,0x1f150a,8),lv=1,uvk=.4)
    return B
SHOT=[('Idle',0,(.45,1.,0)),('Attack',.57,(.5,1.,0)),('Idle',0,(-.6,-1.,.1)),('Run',.2,(1.1,1.,0)),('Attack',.4,(.7,1.,0)),('Death',1.,(.5,1.,-.25))]
if __name__=='__main__': run('goblin',build,rahipclips,SHOT)
