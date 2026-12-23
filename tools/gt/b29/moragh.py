# Kül Kral Moragh: kendi ateşinde yanmış kral. Kömürleşmiş, bir deri bir kemik; eriyip kafasına kaynamış taç, yarısı akmış kazımalı göğüslük, omuz ve göğsünde altı günah maskesi, kül rengi yırtık pelerin, kırık ağızlı dev tırpan.
from malz import *
GOLD=(0x6a4a1c,0x1c120a,0xb08a48)
def build():
    M='macrodetails/'; V,F,ws,names,W,rig=body([(M+'caucasian-male-old',1),(M+'universal-male-old-averagemuscle-minweight',1.25),('cheek/l-cheek-inner-decr',2.6),('cheek/r-cheek-inner-decr',2.6),('cheek/l-cheek-bones-incr',1.8),('cheek/r-cheek-bones-incr',1.8),('cheek/l-cheek-volume-decr',1.8),('cheek/r-cheek-volume-decr',1.8),('chin/chin-jaw-drop-incr',1.5),('chin/chin-prominent-incr',.9),('eyebrows/eyebrows-trans-down',1.2),('eyebrows/eyebrows-trans-forward',1.8),('eyebrows/eyebrows-angle-down',1.6),('head/head-age-incr',1.4),('head/head-scale-vert-incr',.8)],
     {'pelvis':(1,1.02,1),'spine_01':(1.08,.95,.95),'spine_02':(1.08,1.16,1.1),'spine_03':(1.06,1.26,1.15),'neck_01':(1.05,1.05,1.05),'Head':(1.08,1.02,1.05),'clavicle':(1.3,1.1),'upperarm':(1.16,1.12),'lowerarm':(1.2,1.12),'hand':(1.3,1.12),'finger':(1.35,1.05),'thigh':(1.14,1.0),'calf':(1.14,1.),'foot':(1.05,1.15),'ball':(1,1.15)})
    hy=W['Head'][1,3]; V=crisp(V,F,1.25,14,lambda P:(1-.4*ss(1.05,1.25,np.abs(P[:,0])))*(1-.5*ss(hy-.03,hy+.03,P[:,1])))
    B=Boss('moragh',names,W,rig); h=B.head; hd=h('Head'); B.gain=1.2; top=V[:,1].max(); say('gövde',V.min(0),V.max(0)); s3=h('spine_03'); py=h('pelvis')[1]
    B.add('Govde',V,F,ws,charred([(s3+np.array([-.06,-.06,.12]),.03),(hd+np.array([0,.02,.08]),.006),(h('lowerarm_l'),.02),(h('hand_l'),.02)],ember=.9),lv=2,dec=.34,uvk=1.)
    ey=hd[1]+.088
    for s in(1,-1): v,f_=sphere((s*.035,ey,hd[2]+.088),.0135,8,6); B.add('Goz',v,f_,'Head',eyeglow(ey,.035,(1.,.45,.05),(.1,.01,0),.006),lv=1)
    # taç: alın kuşağı + eğri sivriler + kafaya akan erimiş altın (ayrı parça: dövüşte düşer)
    cr=[];rm=[]; n=26; cy=hd[1]+.155; a_,b_=.098,.118
    vs=[];fs=[]
    for i in range(3):
        for k in range(n): q=k/n*2*np.pi; vs.append((np.sin(q)*a_*(1+.05*i),cy+.026*i-.02+.02*np.cos(q)*(-1),hd[2]+.02+np.cos(q)*b_*(1+.05*i)))
    for i in range(2):
        for k in range(n): fs.append((i*n+k,(i)*n+(k+1)%n,(i+1)*n+(k+1)%n,(i+1)*n+k))
    rm.append(rimpts(vs,fs)); cr.append(solid(vs,fs,.011))
    R=np.random.default_rng(4)
    for k in range(11):
        q=k/11*2*np.pi; big=[.19,.1][k%2]*(1.25 if k==0 else 1)*(.55 if k in(3,8) else 1); d=np.array([np.sin(q),0,np.cos(q)]); p=np.array([0,cy+.03+.02*-np.cos(q),hd[2]+.02])+d*np.array([a_,0,b_])*1.09; cr.append(horn(p+np.array([[0,-.03,0],d*.02+[0,big*.45,0],d*(.045+.03*(k%2))+[R.uniform(-.01,.01),big,0]]),.0175 if k%2==0 else .012,9,7,.05,.7))
    for k in range(9): # aşağı akan erimiş altın
        q=R.uniform(0,2*np.pi) if k>2 else (-.35,.18,.6)[k]; l=R.uniform(.05,.13); d=np.array([np.sin(q),0,np.cos(q)]); p=np.array([0,cy-.005,hd[2]+.018])+d*np.array([a_,0,b_]); cr.append(tube(p+d*.004*np.array([1,0,1])+np.array([[0,.01,0],[0,-l*.4,0]+d*-.004,[0,-l*.85,0]+d*-.01,[0,-l,0]+d*-.008]),[.012,.0085,.0095,.003],6))
    B.add('Tac',*join(cr),'Head',metal(*GOLD,k=2,ru=.35,eng=.7,melt=.45,soot=.45),lv=2,grp='akC',uvk=1.)
    gold=lambda k,rim=None,**o: metal(*GOLD,rim=rim,k=k,**{**dict(ru=.4,soot=.55),**o}); steel_=lambda k,rim,**o: metal(0x3c3a3a,0x3a2014,0x9a948a,rim=rim,trim=GOLD[0],k=k,**{**dict(ru=.55,soot=.6,eng=.8),**o})
    # göğüslük: sağ yarısı eriyip akmış → kaburgalar görünür
    nz=lambda C:fbm(C*13,3,7)*.09; y0,y1=py+.13,h('neck_01')[1]-.015
    A,FF,WW,r=armor(V,F,ws,lambda C:(C[:,1]>y0+nz(C)*.6)&(C[:,1]<y1)&(np.abs(C[:,0])<.215)&((C[:,2]<s3[2]+.02)|(C[:,0]>-.05+.5*np.maximum(0,C[:,1]-s3[1]-.02)*-1+nz(C)*.9)),.02,.014,9); B.add('Gogus',A,FF,WW,steel_(3,r,melt=.35,bw=.017),lv=2,dec=.55,uvk=1.2)
    # omuzluk + maskeler
    MK=[]
    for s,b in((1,'l'),(-1,'r')):
        C0=h('upperarm_'+b)+np.array([s*-.012,.0,0]); v,f,r=pad(C0,s,R=.155,L=4,a0=-.5,da=.42,span=.6,sq=(1.05,1.12,1.02),brk={(3,5,2),(3,5,3),(2,5,9),(3,4,3),(3,5,8)} if s>0 else {(3,5,6),(3,5,5),(1,5,10)}); w={'upperarm_'+b:.6,'clavicle_'+b:.4}; B.add('Omuz'+b,v,f,w,steel_(4+s,r),lv=2,dec=.8,uvk=1.1)
        for z,yw in((.07,28),(-.075,150)): v,f,r=face(V,F,hd,C0+np.array([s*.095,.135,z*1.35]),1.02,s*(90-yw*.55 if z>0 else 90+38),-34,s*-8,deep=1.1); B.add('Maske',v,f,w,gold(6+(z>0),r),lv=2,dec=.3,uvk=.55); MK.append(1)
        B.add('OmuzDiken',*join([horn(C0+np.array([[s*-.01,.14,z],[s*.0,.24,z*1.3],[s*.05,.33,z*1.8]]),.017,8,6) for z in(-.06,.0,.06)]),w,steel_(9,None),lv=2,uvk=.4)
        a,bb=h('lowerarm_'+b),h('hand_'+b); v,f,r=lathe(a,bb,[(.2,.062),(.35,.06),(.6,.05),(.86,.045),(.97,.056)],12,(1.05,.95)); B.add('Kol'+b,v,f,'lowerarm_'+b,steel_(10+s,r),lv=2,uvk=.6)
    for x,y,yw,sc in((.075,.02,14,.85),(-.0,-.17,0,.95)): v,f,r=face(V,F,hd,s3+np.array([x,y,.178 if y>0 else .165]),sc,yw,-6,0); B.add('Maske',v,f,{'spine_03':.6,'spine_02':.4} if y>0 else {'spine_01':.6,'pelvis':.4},gold(12,r),lv=2,dec=.3,uvk=.55)
    # kemer, etek, pelerin
    A,FF,WW,r=armor(V,F,ws,lambda C:(C[:,1]>py-.01)&(C[:,1]<py+.075)&(np.abs(C[:,0])<.3),.02,.016,6); B.add('Kemer',A,FF,WW,steel_(14,r,bw=.013),lv=2,dec=.6,uvk=.6)
    o=mesh(A,FF); T=BVHTree.FromObject(o,bpy.context.evaluated_depsgraph_get()); bpy.data.objects.remove(o); xs=np.linspace(-.18,.18,6); (v,f),w=strips(B,T,py,xs,[.7,.82,.9,.86,.78,.68],1,.088,.45,.07); B.add('Etek',v,f,w,cloth(0x39302c,0x100c0b,py,.1,0x6c645c,1,.8),lv=2)
    (v,f),w=strips(B,T,py,xs,[.8,.9,.95,.9,.92,.8],-1,.09,.5,.09); B.add('EtekArka',v,f,w,cloth(0x39302c,0x100c0b,py,.1,0x6c645c,2,.8),lv=2)
    v,f,w=cape(B,s3[1]+.12,.1,.23,.42,s3[2]-.17,-.42,15,15,.6); B.add('Pelerin',v,f,w,cloth(0x3a211b,0x0e0a09,s3[1]+.1,.12,0x5e564e,3,1.),lv=2)
    for s,b in((1,'l'),(-1,'r')): # baldırlık + çizme
        a,bb=h('calf_'+b),h('foot_'+b); v,f,r=lathe(a,bb,[(-.03,.082),(.08,.076),(.35,.074),(.7,.056),(.95,.06)],12,(1.,1.08)); B.add('Baldir'+b,v,f,'calf_'+b,steel_(16+s,r),lv=2,uvk=.6); fy=h('foot_'+b); A,FF,WW,r=armor(V,F,ws,lambda C,x=fy[0]:(C[:,1]<.1)&(np.sign(C[:,0])==np.sign(x)),.008,.008,5); B.add('Cizme'+b,A,FF,WW,steel_(18,None),lv=1,dec=.3,uvk=.4)
    # tırpan: sağ elde; sap avuçtan geçer
    c=h('hand_r')*.42+h('middle_01_r')*.58+np.array([0,-.032,0]); z=lambda *p:c+np.array(p); sap=spline([z(0,0,-.75),z(.0,.015,-.3),z(0,0,.1),z(0,-.012,.6),z(0,.02,1.02)],16); B.add('Sap',*tube(sap,np.array([.017]*3+[.0155]*13),8),'hand_r',steel_(20,None,eng=0.),lv=2,uvk=.7)
    e1=[z(0,.05,.98),z(0,-.16,1.12),z(0,-.42,1.12),z(0,-.68,.96),z(0,-.86,.72)]; e0=[z(0,.03,.86),z(0,-.14,.95),z(0,-.38,.96),z(0,-.62,.86),z(0,-.855,.715)]; v,f=blade(e1,e0,.016,26,6); B.add('Agiz',v,f,'hand_r',steel(0,0,0x5c5856,3,.8,.35,.5,spline(e0,120)),lv=3,uvk=1.2)
    B.add('Boyun',*join([tube([z(0,.03,.8),z(0,.05,.95),z(0,.03,1.08)],[.026,.04,.022],9),horn([z(0,.04,.98),z(0,.16,1.04),z(0,.24,.98)],.022,8,7),sphere(z(0,0,-.77),.03,8,6)]),'hand_r',gold(21),lv=2,uvk=.4)
    return B
def clips(B):
    import anim as a; r=a.Rig(B.names,B.W,B.rig); S=np.sin
    # dimdik, buyurgan: tırpan yere dayalı, sol el açık
    ST=dict(hip=(0,-.03,0),spine=(6,-8,0),neck=(-2,8,0),ua_r=(-.45,-.85,.28),la_r=(-.2,-.25,.95),wd_r=(-.12,1,.12),ua_l=(.42,-.88,-.05),la_l=(.2,-.8,.5),fist=.95,foot_l=(.05,0,.05),foot_r=(-.05,0,-.04))
    C=a.takim(r,ST,4.,1.5,.95,10,.7,.9,.8,.03)
    A1=dict(ST,hip=(-.06,-.1,-.1),spine=(2,-56,-8),neck=(-6,46,0),ua_r=(-.85,.3,-.4),la_r=(-.55,.5,-.6),wd_r=(-.7,.35,-.7),ua_l=(.1,-.35,.9),la_l=(-.6,.0,.8),foot_l=(.08,0,.18),foot_r=(-.1,0,-.14)); A2=a.add(A1,dict(spine=(0,-9,-2),hip=(-.02,-.03,-.03)))
    A3=dict(ST,hip=(.07,-.18,.17),spine=(28,46,8),neck=(-20,-30,0),ua_r=(.1,-.35,.95),la_r=(.6,-.3,.7),wd_r=(.95,-.12,.3),ua_l=(.75,-.5,-.45),la_l=(.5,-.6,-.3),foot_l=(.1,0,.24),foot_r=(-.1,.03,-.16),fp_r=22); A4=a.add(A3,dict(spine=(4,16,2),hip=(.01,-.02,.02))); A4['wd_r']=(.75,-.1,-.6)
    C.append(a.clip(r,'Attack',1.15,'Idle_Loop',lambda t:a.keyed([(0,ST),(.36,A1,'out'),(.47,A2,'lin'),(.58,A3,'in'),(.72,A4,'out'),(1,ST)],t),fps=30))
    U1=dict(ST,hip=(0,.02,-.05),spine=(-22,-10,0),neck=(-4,4,0),ua_r=(-.3,.9,-.05),la_r=(.12,.9,-.4),wd_r=(0,.35,-.95),ua_l=(.3,.85,.2),la_l=(-.4,.85,-.2),cl_l=14,cl_r=14,foot_l=(.06,0,.12),foot_r=(-.08,0,-.1)); D1=dict(ST,hip=(0,-.3,.14),spine=(62,0,0),neck=(-44,0,0),ua_r=(-.15,-.6,.8),la_r=(.1,-.75,.65),wd_r=(.05,-.45,.9),ua_l=(.2,-.6,.75),la_l=(-.2,-.8,.6),foot_l=(.1,0,.2),foot_r=(-.12,0,-.12))
    C.append(a.clip(r,'Slam',1.5,'Idle_Loop',lambda t:a.keyed([(0,ST),(.32,U1,'out'),(.45,a.add(U1,dict(spine=(-5,0,0))),'lin'),(.54,D1,'in'),(.76,a.add(D1,dict(spine=(3,0,0)))),(1,ST)],t),fps=30))
    # tacını tutup göğe açılır: kül çağırma
    R1=dict(ST,hip=(0,-.08,0),spine=(20,0,0),neck=(16,0,0),ua_l=(.35,-.3,.9),la_l=(-.75,.6,.3)); R2=dict(ST,hip=(0,.01,.03),spine=(-20,0,0),neck=(-26,0,0),ua_l=(.8,.5,.2),la_l=(.25,.95,.1),ua_r=(-.8,.35,.15),la_r=(-.2,.95,.1),wd_r=(-.2,.9,-.3),fist=.35,cl_l=8,cl_r=8)
    C.append(a.clip(r,'Roar',2.3,'Idle_Loop',lambda t:a.add(a.keyed([(0,ST),(.24,R1),(.42,R2,'out'),(.8,R2),(1,ST)],t),dict(neck=(1.4*S(t*80)*(.42<t<.8),0,0))),fps=30)); C.append(a.olum(r,ST,dict(a.KNEEL,wd_r=(-.3,.2,.9)),1)); return {c['name']:c for c in C}
if __name__=='__main__': run('moragh',build,clips,[('Idle',0,(.45,1.,0)),('Idle',.0,(.35,.45,.3)),('Idle',0,(-.6,-1.,.1)),('Walk',.2,(1.1,1.,0)),('Attack',.47,(.5,1.,0)),('Attack',.6,(.5,1.,0)),('Slam',.54,(.7,1.,0)),('Roar',.6,(.4,1.,0)),('Death',1.,(.5,1.,-.25))])
