# Savaş Ağası: yüz savaş görmüş iri kumandan. Kalın, çentikli demir levha; kurt postu omuzluk; boynuzlu demir maske (dövüşte uçar, altından yaralı yüz çıkar); belinde kafatası ganimetler, elinde çift ağızlı balta.
from malz import *
IR=(0x4c4a49,0x4a2814,0xb0a89c)
def build():
    M='macrodetails/'; V,F,ws,names,W,rig=body([(M+'caucasian-male-old',.75),(M+'caucasian-male-young',.25),(M+'universal-male-young-maxmuscle-averageweight',1.15),('chin/chin-width-incr',1.2),('chin/chin-jaw-drop-incr',.8),('head/head-square',.8),('head/head-age-incr',1.),('eyebrows/eyebrows-trans-down',1.2),('eyebrows/eyebrows-trans-forward',1.4)],
     {'pelvis':(1,1.22,1.15),'spine_01':(1,1.24,1.2),'spine_02':(1,1.36,1.3),'spine_03':(1.02,1.46,1.4),'neck_01':(.75,1.6,1.5),'Head':(1.02,1.02,1.04),'clavicle':(1.5,1.4),'upperarm':(1.05,1.55),'lowerarm':(1.08,1.6),'hand':(1.35,1.45),'finger':(1.2,1.5),'thigh':(.95,1.35),'calf':(.96,1.4),'foot':(1.1,1.4),'ball':(1,1.4)})
    hy=W['Head'][1,3]; V=crisp(V,F,.7,16,lambda P:(1-.5*ss(1.05,1.25,np.abs(P[:,0])))*(1-.5*ss(hy-.03,hy+.03,P[:,1])))
    B=Boss('savas_agasi',names,W,rig); h=B.head; hd=h('Head'); B.gain=1.2; top=V[:,1].max(); s3=h('spine_03'); py=h('pelvis')[1]; say('gövde',V.min(0),V.max(0)); ir=lambda k,rim=None,**o: metal(*IR,rim=rim,k=k,**{**dict(ru=.75,dent=1.5,bw=.019),**o})
    B.add('Govde',V,F,ws,flesh(0x5c4438,0x24140f,1.3),lv=2,dec=.3,uvk=.9); ey=hd[1]+.088
    for s in(1,-1): v,f_=sphere((s*.035,ey,hd[2]+.09),.0135,8,6); B.add('Goz',v,f_,'Head',eyeglow(ey,.035,(.85,.42,.1),(.06,.02,.01),.005),lv=1)
    hb=ss(0,1,V[:,1]*0); C_=np.array([V[list(f)].mean(0) for f in F]); 
    # sakal: çeneden inen kalın örgülü tutamlar
    R=np.random.default_rng(8); o=mesh(V,F); N=norms(o); BV=BVHTree.FromObject(o,bpy.context.evaluated_depsgraph_get()); bpy.data.objects.remove(o); q=V-hd; k=np.nonzero((q[:,1]<.03)&(q[:,1]>-.045)&(q[:,2]>.05)&(np.abs(q[:,0])<.07))[0]; k=R.choice(k,min(110,len(k)),False); v,f=tufts(V[k],N[k],.88,.15,.0062,5,4,4); B.add('Sakal',v,f,'Head',fur(0x14100e,0x4a423c,2),lv=1,uvk=.4)
    # miğfer: demir maske (göz yarığı, dişli çene) + boynuzlar — ayrı parça
    A,FF,WW,r=armor(V,F,ws,lambda C:((C-hd)[:,1]>-.03)&~((np.abs((C-hd)[:,1]-.088)<.0165)&(np.abs(np.abs((C-hd)[:,0])-.036)<.028)&((C-hd)[:,2]>.05))&~((np.abs((C-hd)[:,0])<.008)&((C-hd)[:,1]<.045)&((C-hd)[:,2]>.06)),.017,.012,12,lambda S:hd+(S-hd)*np.where(((S-hd)[:,1]>-.05)[:,None],[1.06,1.05,1.07],1.)); B.add('Migfer',A,FF,WW,ir(1,r,bw=.012),lv=2,dec=.45,grp='wlC',uvk=1.1)
    cr=[]; _=[solid(*(lambda P:(np.concatenate([P+[-.012,0,0],P+[.012,0,0]]),[(i,i+1,i+1+len(P),i+len(P)) for i in range(len(P)-1)]))(hd+np.array([[0,-.0+.085+.155*np.sin(a),.02+.158*np.cos(a)] for a in np.linspace(.35,2.7,11)])),.018)]
    for x in(-.045,-.015,.015,.045): cr.append(horn(hd+np.array([[x,.012,.135-abs(x)*.5],[x,-.03,.15-abs(x)*.5],[x*.9,-.062,.135-abs(x)*.5]]),.0095,7,5))
    B.add('MigferTepe',*join(cr),'Head',ir(2,None),lv=2,grp='wlC',uvk=.5)
    for s in(1,-1): v,f=horn(hd+np.array([[s*.07,.13,.03],[s*.135,.165,.0],[s*.185,.19,.02],[s*.19,.22,.11],[s*.15,.27,.2]]),.04,22,12,.04,.75); B.add('Boynuz',v,f,'Head',bone(0x2e2620,0x070504,4+s),lv=2,grp='wlC',uvk=.7)
    # göğüslük (üç parça), sırt, karın lamelleri
    y1=h('neck_01')[1]-.01; A,FF,WW,r=armor(V,F,ws,lambda C:(C[:,1]>s3[1]-.13)&(C[:,1]<y1)&(np.abs(C[:,0])<.24),.026,.02,12); B.add('Gogus',A,FF,WW,ir(3,r,eng=.25),lv=2,dec=.5,uvk=1.3)
    for i in range(3): yb=py+.07+i*.075; A,FF,WW,r=armor(V,F,ws,lambda C,yb=yb:(C[:,1]>yb)&(C[:,1]<yb+.1)&(np.abs(C[:,0])<.26),.03-.004*i,.014,8); B.add('Karin',A,FF,WW,ir(4+i,r,bw=.012),lv=1,dec=.55,uvk=.6)
    for s,b in((1,'l'),(-1,'r')):
        C0=h('upperarm_'+b); w={'upperarm_'+b:.65,'clavicle_'+b:.35}; v,f,r=pad(C0,s,R=.2,L=4,a0=-.42,da=.44,span=.6,sq=(1.05,1.08,1.05),thick=.02,brk={(3,5,4),(3,5,5),(1,5,2)} if s>0 else {(2,5,8),(3,5,9),(3,4,9)}); B.add('Omuz'+b,v,f,w,ir(8+s,r),lv=2,dec=.85,uvk=1.2)
        S=[]
        for q,(el,z) in enumerate(((.1,-.09),(.1,.09),(.62,-.1),(.62,.0),(.62,.1),(1.1,-.05),(1.1,.06))): d=np.array([s*np.sin(el),np.cos(el),z*3.2]); d/=np.linalg.norm(d); p=C0+d*.2; S.append(horn(np.array([p,p+d*.05,p+d*(.12 if q%2 else .09)+[0,.012,0]]),.022,6,7,.05,1.))
        B.add('OmuzDiken',*join(S),w,ir(10,None),lv=2,uvk=.5); a,bb=h('lowerarm_'+b),h('hand_'+b); v,f,r=lathe(a,bb,[(.08,.105),(.2,.098),(.55,.084),(.88,.066),(1.0,.08)],14,(1.05,.95)); B.add('Kol'+b,v,f,'lowerarm_'+b,ir(12+s,r),lv=2,uvk=.8)
        v,f,r=pad(a,s,R=.1,L=1,a0=-.8,span=1.6,az=2.4,n=(6,9)); B.add('Dirsek'+b,v,f,{'lowerarm_'+b:.5,'upperarm_'+b:.5},ir(14,r,bw=.01),lv=2,uvk=.4)
        a,bb=h('calf_'+b),h('foot_'+b); v,f,r=lathe(a,bb,[(-.1,.115),(.0,.118),(.12,.104),(.4,.108),(.75,.08),(.96,.086)],14,(1.,1.1)); B.add('Baldir'+b,v,f,'calf_'+b,ir(16+s,r),lv=2,uvk=.8); fy=h('foot_'+b); A,FF,WW,r=armor(V,F,ws,lambda C,x=fy[0]:(C[:,1]<.15)&(np.sign(C[:,0])==np.sign(x)),.012,.01,6); B.add('Cizme'+b,A,FF,WW,ir(18,None,ru=1.),lv=1,dec=.35,uvk=.5)
        A,FF,WW,r=armor(V,F,ws,lambda C,x=h('thigh_'+b)[0]:(C[:,1]<py-.0)&(C[:,1]>.12)&(np.sign(C[:,0])==np.sign(x)),.014,.01,6); B.add('Pantolon'+b,A,FF,WW,leather(0x2c211b,2),lv=1,dec=.4,uvk=.5)
    for s,b in((1,'l'),(-1,'r')): x0=abs(h('hand_'+b)[0]); A,FF,WW,r=armor(V,F,ws,lambda C,s=s:s*C[:,0]>x0-.03,.007,.006,4); B.add('Eldiven'+b,A,FF,WW,leather(0x1f1713,7+s),lv=2,dec=.6,uvk=.8)
    # kurt postu: omuzlardan sırta dökülen kürk
    k=np.nonzero((V[:,1]>s3[1]+.06)&(V[:,1]<hd[1]-.0)&(np.abs(V[:,0])<.27)&((V[:,2]<s3[2]+.09)|(V[:,1]>s3[1]+.13)))[0]; k=R.choice(k,min(150,len(k)),False); v,f=tufts(V[k]+N[k]*.03,N[k],.72,.15,.026,6,4,4); W1=ws[np.repeat(k,16)][:len(v)]; B.add('Post',v,f,W1,fur(0x2e241c,0x8d7f6c),lv=1,uvk=1.)
    v,f,w=cape(B,s3[1]+.13,.35,.25,.38,s3[2]-.24,-.4,11,11,.5,9,fold=.035); B.add('Pelerin',v,f,w,cloth(0x3a1210,0x0d0606,s3[1]+.1,.35,0x57504a,4),lv=2,uvk=.9)
    # kemer, tasset levhaları, kafataslı zincir
    A,FF,WW,r=armor(V,F,ws,lambda C:(C[:,1]>py-.015)&(C[:,1]<py+.075)&(np.abs(C[:,0])<.33),.034,.02,8); B.add('Kemer',A,FF,WW,leather(0x3a271c,5,r),lv=2,dec=.6,uvk=.7); o=mesh(A,FF); T=BVHTree.FromObject(o,bpy.context.evaluated_depsgraph_get()); bpy.data.objects.remove(o)
    xs=np.linspace(-.13,.13,3); (v,f),w=strips(B,T,py,xs,[.42,.6,.42],1,.115,.2,.03,8,.2); B.add('OnEtek',v,f,w,leather(0x37251c,6),lv=2,uvk=.8); (v,f),w=strips(B,T,py,np.linspace(-.17,.17,4),[.55,.6,.6,.55],-1,.11,.3,.05); B.add('ArkaEtek',v,f,w,cloth(0x3a1210,0x0d0606,py,.3,k=6),lv=2,uvk=.8)
    for s in(1,-1):
        for i in range(3): yb=py-.03-i*.08; v,f,r=pad(np.array([s*.17,yb-.14,0]),s,R=.17,L=1,a0=.95,span=.55,az=2.1,n=(5,9),thick=.014,sq=(1.05,1.2,.95)); B.add('Tasset',v,f,{'thigh_'+'lr'[s<0]:.35+.12*i,'pelvis':.65-.12*i},ir(20+i,r,bw=.012),lv=1,uvk=.5)
    SK=[];cs=[]
    for x,y,s_,yw in((.2,-.05,.062,22),(.12,-.09,.058,6),(-.21,-.06,.06,-25)): r0=T.ray_cast(Vector((x,py+.03,1.)),Vector((0,0,-1))); z=(r0[0][2] if r0[0] else .2)+.055; c=np.array([x,py+y,z]); cs.append(c); SK.append(skull(c,s_*1.1,yw*.4,-14))
    B.add('Kafatasi',*join(SK),{'pelvis':.7,'thigh_l':.15,'thigh_r':.15},skullm(np.array(cs),.066),lv=2,uvk=1.3)
    # çift ağızlı balta
    c=h('hand_r')*.42+h('middle_01_r')*.58+np.array([0,-.04,0]); z=lambda *p:c+np.array(p); B.add('Sap',*tube([z(0,0,t) for t in np.linspace(-.62,.98,14)],np.array([.021]*14),9),'hand_r',leather(0x3a2616,9),lv=2,uvk=.7)
    for s in(1,-1): k=1. if s>0 else .82; e0=[z(0,s*.33*k,1.08),z(0,s*.4*k,.92),z(0,s*.42*k,.76),z(0,s*.38*k,.58),z(0,s*.28*k,.42)]; e1=[z(0,s*.03,.9),z(0,s*.03,.84),z(0,s*.03,.78),z(0,s*.03,.72),z(0,s*.03,.66)]; v,f=blade(e1,e0,.026,20,6); B.add('Agiz',v,f,'hand_r',steel(0,0,0x4c4845,5+s,.9,.5,.85,spline(e0,120)),lv=3,uvk=1.1)
    B.add('Bilezik',*join([tube([z(0,0,.62),z(0,0,.7),z(0,0,.86),z(0,0,.96)],[.03,.045,.045,.028],9),horn([z(0,0,.95),z(0,0,1.05),z(0,0,1.17)],.026,7,7),sphere(z(0,0,-.64),.036,8,6)]),'hand_r',ir(24,None),lv=2,uvk=.4)
    return B
def clips(B):
    import anim as a; r=a.Rig(B.names,B.W,B.rig); S=np.sin
    # geniş, sağlam duruş: balta omza dayalı
    ST=dict(hip=(0,-.09,0),spine=(12,-12,0),neck=(-9,12,0),ua_r=(-.55,-.72,.42),la_r=(-.15,.35,.9),wd_r=(-.25,.75,-.6),ua_l=(.55,-.8,.12),la_l=(.1,-.72,.7),fist=1.,foot_l=(.1,0,.1),foot_r=(-.1,0,-.08))
    C=a.takim(r,ST,2.9,1.35,.9,14,1.2,.92,1.2,.06)
    A1=dict(ST,hip=(-.07,-.13,-.12),spine=(-2,-52,-8),neck=(-4,42,0),ua_r=(-.8,.45,-.35),la_r=(-.1,.8,-.6),wd_r=(-.35,.35,-.85),ua_l=(.2,-.2,.95),la_l=(-.7,.3,.65),foot_l=(.12,0,.22),foot_r=(-.12,0,-.16)); A2=a.add(A1,dict(spine=(-3,-9,-2)))
    A3=dict(ST,hip=(.08,-.22,.2),spine=(38,40,10),neck=(-28,-26,0),ua_r=(.15,-.55,.85),la_r=(.55,-.6,.6),wd_r=(.6,-.55,.6),ua_l=(.8,-.45,-.4),la_l=(.5,-.5,-.5),foot_l=(.12,0,.28),foot_r=(-.12,.03,-.18),fp_r=24); A4=a.add(A3,dict(spine=(5,14,2),hip=(.01,-.03,.02))); A4['wd_r']=(.85,-.5,-.1)
    C.append(a.clip(r,'Attack',1.1,'Idle_Loop',lambda t:a.keyed([(0,ST),(.36,A1,'out'),(.48,A2,'lin'),(.58,A3,'in'),(.74,A4,'out'),(1,ST)],t),fps=30))
    U1=dict(ST,hip=(0,.03,-.06),spine=(-28,0,0),neck=(0,0,0),ua_r=(-.3,.92,-.1),la_r=(.2,.8,-.55),wd_r=(.1,.1,-1),ua_l=(.32,.92,-.1),la_l=(-.35,.8,-.5),cl_l=16,cl_r=16,foot_l=(.12,0,.1),foot_r=(-.12,0,-.08)); D1=dict(ST,hip=(0,-.36,.14),spine=(70,0,0),neck=(-48,0,0),ua_r=(-.12,-.6,.8),la_r=(.12,-.8,.6),wd_r=(.05,-.5,.86),ua_l=(.15,-.6,.8),la_l=(-.15,-.82,.55),foot_l=(.15,0,.14),foot_r=(-.15,0,-.08))
    C.append(a.clip(r,'Slam',1.45,'Idle_Loop',lambda t:a.keyed([(0,ST),(.33,U1,'out'),(.46,a.add(U1,dict(spine=(-5,0,0))),'lin'),(.55,D1,'in'),(.77,a.add(D1,dict(spine=(3,0,0)))),(1,ST)],t),fps=30))
    R1=dict(ST,hip=(0,-.16,0),spine=(34,0,0),neck=(8,0,0),ua_l=(.4,-.6,.7),la_l=(-.6,.1,.8)); R2=dict(ST,hip=(0,-.03,.05),spine=(-20,0,0),neck=(-30,0,0),ua_l=(.88,-.1,-.2),la_l=(.55,.6,.5),ua_r=(-.8,.35,.1),la_r=(-.3,.9,.2),wd_r=(-.35,.9,.1),cl_l=12,cl_r=12)
    C.append(a.clip(r,'Roar',2.,'Idle_Loop',lambda t:a.add(a.keyed([(0,ST),(.22,R1),(.36,R2,'out'),(.8,R2),(1,ST)],t),dict(neck=(2*S(t*80)*(.36<t<.8),0,0))),fps=30)); C.append(a.olum(r,ST,dict(a.KNEEL,wd_r=(-.3,-.1,.95)),-1)); return {c['name']:c for c in C}
if __name__=='__main__': run('savas_agasi',build,clips,[('Idle',0,(.45,1.,0)),('Idle',.0,(.35,.45,.3)),('Idle',0,(-.6,-1.,.1)),('Walk',.2,(1.1,1.,0)),('Attack',.48,(.5,1.,0)),('Attack',.6,(.5,1.,0)),('Slam',.55,(.7,1.,0)),('Roar',.6,(.4,1.,0)),('Death',1.,(.5,1.,-.25))])
