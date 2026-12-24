# Kasap Gorvan: "Sofra"nın aşçısı. Sırtında köz dolu bakır kazan (köz çarkı buradan), omzunda kazan kapağı, boynunda kanlı peşkir, dikilmiş deri yüz.
# Sağ elde ağır satır, sol bileğe dolanmış zincirde et kancası; göbeği kendi eliyle dikilmiş.
from malz import *
from dort import ag,elp,kap,ay
from tepegoz import zincir,halka
IR=(0x3f3c3a,0x4a2412,0x9a9288); BK=(0x4e2817,0x1f2f28,0x9a5c38)
def build():
    M='macrodetails/'; V,F,ws,names,W,rig=body([(M+'caucasian-male-old',.4),(M+'caucasian-male-young',.6),(M+'universal-male-young-maxmuscle-averageweight',.9)],
     {'pelvis':(1,1.4,1.3),'spine_01':(1,1.5,1.45),'spine_02':(1,1.52,1.5),'spine_03':(1.,1.5,1.5),'neck_01':(.55,1.75,1.7),'Head':(.86,.9,.95),'clavicle':(1.62,1.5),'upperarm':(1.02,1.62),'lowerarm':(1.1,1.7),'hand':(1.45,1.5),'finger':(1.25,1.55),'thigh':(.86,1.5),'calf':(.86,1.5),'foot':(1.1,1.5),'ball':(1.05,1.5)})
    V=crisp(V,F,.7,14); B=Boss('gorvan',names,W,rig); h=B.head; hd,s3,s1,p=h('Head'),h('spine_03'),h('spine_01'),h('pelvis'); py=p[1]; B.gain=1.2; R=np.random.default_rng(12); K=lambda *q:hd+np.array(q); say('gövde',V.min(0),V.max(0)); ir=lambda k,rim=None,**o: metal(*IR,rim=rim,k=k,**{**dict(ru=1.,dent=1.2,bw=.014),**o})
    o=mesh(V,F); T0=BVHTree.FromObject(o,bpy.context.evaluated_depsgraph_get()); bpy.data.objects.remove(o)
    f0=flesh(0x5a3c31,0x26100d,.45,41); GB=np.array([0,(py+s3[1])*.5-.03,s1[2]+.13])
    def ten(P,Nn): # yağlı, lekeli, yanık izli; kollar dirsekten aşağı kan
        o=f0(P,Nn); ax=np.abs(P[:,0]); d,i,_=cells(P,.05,43,.8); yn=ss(.75,.92,RV[i%4096])*ss(-.1,.25,fbm(P*5,3,44)); o['c']=mix(o['c'],hx(0x6a3026),yn*.55); o['mic']=o['mic']+yn*ss(.0,.012,d)*.003; ks=ss(-.15,.4,fbm(P*7,4,45)); o['c']=mix(o['c'],hx(0x1d1411),ks*.4)
        kn=ss(.52,.80,ax+.12*fbm(P*np.array([6,14,14]),3,46)); o['c']=mix(o['c'],hx(0x3a0806),kn*.75); o['r']=np.clip(np.asarray(o['r'])*(1-.3*kn),.25,1); return o
    B.add('Govde',V,F,ws,ten,lv=2,dec=.3,uvk=.9)
    # ---- göbek: sarkan, ortasından kalın iple dikilmiş
    L=[elp('spine_01',GB,(.265,.235,.19),.06),elp('pelvis',GB+[0,-.15,.03],(.22,.12,.15),.06),elp('spine_02',GB+[0,.17,-.02],(.25,.14,.15),.06)]+ay([elp('spine_01',GB+[.17,-.05,-.08],(.13,.16,.14),.06),elp('spine_03',GB+[.125,.285,-.01],(.12,.075,.085),.05)])
    v,f,w=ag(L,names,.0135,(),sig=.07,mer=GB+[0,.05,0],yar=.52)
    def gobek(P,Nn):
        o=ten(P,Nn); q=P-GB; on=ss(.2,.6,Nn[:,2]); yl=np.abs(q[:,0]+.012*np.sin(q[:,1]*31)); dk=ss(.013,.002,yl)*on*ss(.20,.16,np.abs(q[:,1]-.0)); ip=ss(.0075,.0035,np.abs(((q[:,1]+.02*np.sign(q[:,0])*yl*9)/.034+.5)%1-.5)*.034)*ss(.040,.034,yl)*on*ss(.18,.15,np.abs(q[:,1])); o['mic']=o['mic']-dk*.012+ip*.007+ss(.05,.0,yl)*on*.003; o['c']=mix(o['c'],hx(0x4a120d),ss(.055,.0,yl)*on*.55); o['c']=mix(o['c'],hx(0x120605),dk); o['c']=mix(o['c'],hx(0x2a2018),ip); return o
    B.add('Gobek',v,f,w,gobek,lv=2,dec=.22,uvk=1.2)
    # ---- baş: kendi yüzünün üstüne dikilmiş deri; ağzı köşelere kadar yarık
    ek=lambda *q:tuple(K(*q)); L=[elp('Head',ek(0,.115,.015),(.10,.115,.115),.03),elp('Head',ek(0,.02,.055),(.098,.07,.085),.04),kap('neck_01',ek(0,.0,-.0),ek(0,-.09,-.03),.105,.13,.05),elp('neck_01',ek(0,-.055,.055),(.12,.05,.075),.04),kap('Head',ek(0,.09,.115),ek(0,.055,.140),.022,.026,.02)]+ay([kap('Head',ek(.0,.128,.112),ek(.07,.118,.075),.022,.018,.018),elp('Head',ek(.066,.035,.062),(.05,.05,.05),.03)])
    oy=ay([elp('Head',ek(.038,.097,.122),(.021,.014,.028),.008)])+[kap('Head',ek(-.062,.022,.098),ek(.0,.0,.142),.010,.015,.007),kap('Head',ek(.0,.0,.142),ek(.062,.022,.098),.015,.010,.007)]
    v,f,w=ag(L,names,.0085,oy,sig=.03,mer=hd+[0,.03,.03],yar=.4); fd=leather(0x4a3326,61)
    def yuz(P,Nn): # üstte dikişli deri, çenede kendi eti
        q=P-hd; o=ten(P,Nn); d=fd(P,Nn); mk=ss(.036,.050,q[:,1]+.02*fbm(P*14,3,62)); so=np.abs(q[:,1]-.043-.02*fbm(P*14,3,62)*-1); dk=ss(.006,.002,np.abs(((np.arctan2(q[:,0],q[:,2]))/.16+.5)%1-.5)*.02)*ss(.022,.016,so); o['c']=mix(o['c'],d['c'],mk); o['mic']=np.asarray(o['mic'])*(1-mk)+np.asarray(d['mic'])*mk+ss(.004,0,so)*-.004+dk*.006+mk*.004; o['c']=mix(o['c'],hx(0x16100c),np.maximum(dk,ss(.004,.001,so))*.8)
        tp=ss(.008,.003,np.abs(q[:,0]-.01*np.sin(q[:,1]*60)))*ss(.12,.14,q[:,1]); td=ss(.0045,.002,np.abs(((q[:,1]-q[:,2])/.026+.5)%1-.5)*.026)*ss(.026,.02,np.abs(q[:,0]))*ss(.12,.14,q[:,1]); o['mic']=o['mic']-tp*.005+td*.005; o['c']=mix(o['c'],hx(0x120d0a),np.maximum(tp,td)*.85)
        g=np.min([np.linalg.norm((P-K(s*.038,.097,.115))*[1,1.3,.7],axis=1) for s in(1,-1)],0); ag_=ss(.026,.012,np.abs(q[:,1]-.0-.35*np.abs(q[:,0])))*ss(.075,.06,np.abs(q[:,0]))*ss(.05,.09,q[:,2]); o['c']=mix(o['c'],hx(0x0c0605),ss(.034,.016,g)*.85); o['c']=mix(o['c'],hx(0x4a0a07),ag_*.85); o['r']=np.clip(np.asarray(o['r'])-.2*ag_,.25,1); return o
    B.add('Kafa',v,f,w,yuz,lv=2,dec=.26,uvk=1.9)
    for s in(1,-1): c=K(s*.038,.097,.114); v,f=sphere(c,.0125,9,7); B.add('Goz',v,f,'Head',eyeglow(c[1],c[0],(1.,.42,.08),(.09,.03,.01),.006),lv=1,uvk=.25)
    D=[]
    for q in(1,-1):
        for i in range(6): x=q*(.005+.0105*i); y=.003+.0034*i; z=.137-.0068*i; D.append(horn(np.array([K(x,y+.012,z),K(x,y-.005,z+.004)]),.0068,5,5,.35,.5)); D.append(horn(np.array([K(x+q*.004,y-.022,z-.003),K(x+q*.004,y-.003,z+.003)]),.0064,5,5,.35,.5))
    B.add('Dis',*join(D),'Head',bone(0x7d6a3e,0x1f1208,3),lv=1,uvk=.5)
    # peşkir: boyna bağlı, göğse sarkan kanlı bez
    A,FF,WW,r=armor(V,F,ws,lambda C:(C[:,1]>h('neck_01')[1]-.055)&(C[:,1]<h('neck_01')[1]+.045)&(np.abs(C[:,0])<.23),.032,.02,8); bz=cloth(0x5c4f42,0x140c0a,s3[1]-.1,hd[1],k=9)
    def peskir(P,Nn): o=bz(P,Nn); k=ss(-.25,.3,fbm(P*np.array([9,5,9]),4,91)+.55*ss(.14,.0,np.abs(P[:,0]))*ss(.0,.2,P[:,2])-.2); o['c']=mix(o['c'],hx(0x430a07),k*.9); o['r']=np.clip(np.asarray(o['r'])-.25*k,.3,1); return o
    B.add('PeskirBoyun',A,FF,WW,peskir,lv=2,dec=.5,uvk=.8); o=mesh(np.concatenate([V]),F); bpy.data.objects.remove(o)
    n,m=9,10; V_=[];F_=[]
    for i in range(m):
        t=i/(m-1); y=h('neck_01')[1]+.01-.36*t
        for k in range(n): u=k/(n-1)*2-1; x=u*(.19*(1-.55*t**1.5)+.012*np.sin(k*2.1+i)); r0=T0.ray_cast(Vector((x,y,1.)),Vector((0,0,-1))); z=(r0[0][2] if r0[0] else s3[2]+.12); z=max(z,(GB[2]+.19*np.sqrt(max(0,1-((y-GB[1]-.1)/.33)**2-(x/.28)**2)))); V_.append((x,y-.02*np.sin(k*1.7)*(i==m-1),z+.03+.008*np.sin(k*1.9+i*.6)))
    for i in range(m-1):
        for k in range(n-1): F_.append((i*n+k,(i+1)*n+k,(i+1)*n+k+1,i*n+k+1))
    v,f=solid(np.array(V_),F_,.009); t=ss(s3[1]+.05,s3[1]-.12,v[:,1]); w=np.zeros((len(v),len(names))); w[:,names.index('spine_03')]=1-t; w[:,names.index('spine_02')]=t; B.add('Peskir',v,f,w,peskir,lv=2,dec=.6,uvk=1.1)
    # ---- sırtta bakır kazan: içi köz (tepeden okunan imza)
    C0=np.array([0,s3[1]-.13,s3[2]-.33]); C1=C0+np.array([0,.37,-.12]); SW={'spine_03':.8,'spine_02':.2}; ax_=(C1-C0)/np.linalg.norm(C1-C0); bk=metal(*BK,k=71,ru=.9,dent=2.4,soot=1.)
    v,f,r=lathe(C0,C1,[(0,.03),(.04,.13),(.18,.205),(.45,.235),(.78,.222),(.92,.19),(.96,.215),(1.,.225),(1.01,.205),(.9,.175),(.7,.19)],22)
    def kazan(P,Nn): o=bk(P,Nn); t=(P-C0)@ax_/np.linalg.norm(C1-C0); q=P-C0; r_=np.linalg.norm(q-np.outer(q@ax_,ax_),axis=1); ic=ss(.86,.98,t)*ss(.20,.17,r_); al=ss(.45,.05,t+.12*fbm(P*9,3,72)); o['c']=mix(o['c'],hx(0x0c0a09),al*.85); o['r']=np.clip(np.asarray(o['r'])+.3*al,.2,1); o['e']=mix((0,0,0),(.9,.12,.008),ic*.38); ak=ss(.3,.55,fbm(P*np.array([22,3,22]),3,73))*ss(.55,.95,t); o['c']=mix(o['c'],hx(0x2a0705),ak*.7); return o
    B.add('Kazan',v,f,SW,kazan,lv=2,dec=.5,uvk=1.3)
    from golem import kaya
    ct=C0+(C1-C0)*.90; X_=np.array([1.,0,0]); Y_=np.cross(ax_,X_); L=[]
    for i in range(24): a=i*2.4; r=.165*np.sqrt((i+.5)/24); q=ct+X_*r*np.cos(a)+Y_*r*np.sin(a)+ax_*(R.uniform(.0,.045)+.03*(1-r/.165)); s=R.uniform(.034,.052); L.append(kaya(q,(s,s*.8,s),200+i,n=14,m=9))
    def koz(P,Nn): n=fbm(P*17,4,75); d,_,_=cells(P,.03,76,.5); y=np.maximum(ss(.05,.5,n)*.55,ss(.0045,.001,d)*ss(-.3,.1,n)); return dict(mic=n*.004-ss(.004,0,d)*.004,c=mix(hx(0x17110e),hx(0x3a0c05),y),r=.9,m=0,e=mix((0,0,0),mix((.7,.055,.003),(1.,.26,.02),ss(.2,.6,n)),y))
    B.add('Koz',*join(L),SW,koz,lv=2,dec=.45,uvk=1.)
    X=[halka(C0+(C1-C0)*.80+X_*s*.245,ax_,Y_,.045,.045,.011,12,6) for s in(1,-1)]; 
    for s in(1,-1):
        P_=[C0+(C1-C0)*.75+X_*s*.17]+[]
        for y,x in((s3[1]+.17,.17),(s3[1]+.12,.185),(s3[1]-.02,.19)): r0=T0.ray_cast(Vector((s*x,y,1.)),Vector((0,0,-1))); P_.append(np.array([s*x,y+.02,(r0[0][2] if r0[0] else .1)+.02]) if y<s3[1]+.15 else np.array([s*x,y+.05,s3[2]-.02]))
        P_+=[np.array([s*.27,s3[1]-.2,s3[2]-.0]),C0+(C1-C0)*.25+X_*s*.2]; X+=zincir(P_,.012,.036)
    B.add('KazanZincir',*join(X),{'spine_03':.85,'spine_02':.15},ir(74),lv=1,uvk=1.)
    # kazan kapağı omuzluk (sol)
    a,b=h('clavicle_l'),h('upperarm_l'); O=b+np.array([.03,.045,-.0]); u=np.array([.55,.83,.05]); u/=np.linalg.norm(u); v,f,r=lathe(O+u*-.01,O+u*.12,[(-.1,.185),(0,.19),(.1,.178),(.55,.135),(.9,.06),(1.,.02)],20); kpk=metal(*BK,k=77,ru=.85,dent=2.6,rim=r,bw=.012,soot=.7); X=[tube([O+u*.11+np.array([-.0,0,z_]) +u*.035*np.sin(t_*np.pi) for t_,z_ in zip(np.linspace(0,1,7),np.linspace(-.05,.05,7))],[.011]*7,7)]
    B.add('Kapak',v,f,{'upperarm_l':.45,'clavicle_l':.55},kpk,lv=2,dec=.5,uvk=1.1); B.add('KapakKulp',*join(X),{'upperarm_l':.45,'clavicle_l':.55},ir(78),lv=1,uvk=.3)
    # sağ omza saplanmış et kancaları, ucunda kopuk zincir
    X=[]
    for x,z,a in((.0,.03,0.),(.09,-.04,.5)): r0=T0.ray_cast(Vector((h('upperarm_r')[0]*.86-x,2.6,s3[2]+z)),Vector((0,-1,0))); q=np.array(r0[0] if r0[0] else h('upperarm_r')); X.append(horn(np.array([q+[.03,-.02,0],q+[.045,.05,0],q+[.0,.085,0],q+[-.035,.05,0],q+[-.03,.015,0]]),.012,12,6,.15,.5)); X+=zincir([q+[0,.085,0],q+[-.02,.11,-.05],q+[-.03,.02,-.11],q+[-.02,-.13,-.14]],.0085,.027)
    B.add('OmuzKanca',*join(X),{'clavicle_r':.6,'upperarm_r':.4},ir(79),lv=1,uvk=.6)
    # ---- deri önlük: göbeği saran üst parça + üç kalın etek; kan yukarıdan aşağı
    A,FF,WW,r=armor(np.concatenate([V]),F,ws,lambda C:(C[:,1]>py-.04)&(C[:,1]<py+.06)&(np.abs(C[:,0])<.4),.03,.022,10); B.add('Kemer',A,FF,WW,leather(0x33211a,5,r),lv=2,dec=.5,uvk=.8); o=mesh(A,FF); T=BVHTree.FromObject(o,bpy.context.evaluated_depsgraph_get()); bpy.data.objects.remove(o); A,FF,WW,r=armor(V,F,ws,lambda C:(C[:,1]<py)&(C[:,1]>py-.3)&(np.abs(C[:,0])<.4),.014,.012,6); B.add('Don',A,FF,WW,cloth(0x2a2019,0x0c0806,py-.35,py,k=4),lv=1,dec=.4,uvk=.6)
    dl=leather(0x4a2f22,6)
    def onluk(P,Nn): o=dl(P,Nn); k=ss(-.3,.25,fbm(P*np.array([13,4,13]),4,81)+.35*ss(.22,.0,np.abs(P[:,0]))-.12); o['c']=mix(o['c'],hx(0x380706),k*.92); o['r']=np.clip(np.asarray(o['r'])-.3*k,.28,1); return o
    (v,f),w=strips(B,T,py,[-.165,.0,.165],[.62,.74,.6],1,.24,.18,.05,11,.2,.013); v[:,2]+=.075*ss(py-.25,py,v[:,1]); B.add('Onluk',v,f,w,onluk,lv=2,dec=.6,uvk=1.2); (v,f),w=strips(B,T,py,np.linspace(-.2,.2,4),[.5,.58,.55,.46],-1,.14,.25,.04,8,.3); B.add('ArkaEtek',v,f,w,cloth(0x33241c,0x0c0605,py-.55,py,k=8),lv=2,dec=.5,uvk=.8)
    # belde bıçaklar ve kepçe
    X=[];Yb=[]
    for x,l in((.24,.24),(.30,.19),(-.27,.3)): z=.10 if x>0 else .07; q=np.array([x,py-.02,z]); X.append(tube([q+[0,.07,0],q+[0,.03,.0],q],[.014,.016,.013],7)); v,f=blade([q+[0,0,-.012],q+[0,-l*.5,-.016],q+[0,-l,-.002]],[q+[0,0,.02],q+[0,-l*.5,.03],q+[0,-l*1.02,.002]],.006,12,4); Yb.append((v,f))
    B.add('BicakSap',*join(X),{'pelvis':.6,'thigh_l':.2,'thigh_r':.2},leather(0x24160f,82),lv=1,uvk=.3); B.add('Bicak',*join(Yb),{'pelvis':.6,'thigh_l':.2,'thigh_r':.2},steel(0,0,0x4f4a46,83,.0,.6,.8),lv=1,uvk=.5)
    # ---- satır: kapı kadar; ağzı çentikli, köşesinde asma deliği
    c=h('hand_r')*.42+h('middle_01_r')*.58+np.array([0,-.045,0]); z=lambda *q:c+np.array(q); B.add('SatirSap',*join([tube([z(0,0,t) for t in np.linspace(-.24,.24,8)],[.03,.027,.026,.028,.027,.026,.028,.026],10),sphere(z(0,0,-.26),.04,10,7)]),'hand_r',leather(0x2e1c12,84),lv=2,uvk=.6)
    e1=[z(0,.075,.2),z(0,.10,.45),z(0,.105,.72),z(0,.09,1.0)]; e0=[z(0,-.235,.2),z(0,-.335,.42),z(0,-.36,.72),z(0,-.30,1.03)]; v,f=blade(e1,e0,.030,24,7); st=steel(0,0,0x5a5450,85,.0,.95,.62,spline(e0,140)); DL=z(0,.03,.93)
    def satir(P,Nn): o=st(P,Nn); d=np.hypot(P[:,1]-DL[1],P[:,2]-DL[2]); y=ss(.034,.027,d); o['c']=mix(o['c'],hx(0x050404),y); o['mic']=np.asarray(o['mic'])-y*.012+ss(.05,.04,d)*(1-y)*.003; k=ss(-.15,.3,fbm(P*np.array([6,5,9]),4,86)+.9*ss(c[1]-.02,c[1]-.36,P[:,1])-.35); o['c']=mix(o['c'],hx(0x3c0705),k*.85); o['r']=np.clip(np.asarray(o['r'])*(1-.25*k),.25,1); o['m']=np.asarray(o['m'])*(1-.6*k); return o
    B.add('Satir',v,f,'hand_r',satir,lv=3,dec=.6,uvk=1.8); B.add('SatirBilezik',*tube([z(0,0,.17),z(0,-.02,.21),z(0,-.03,.26)],[.036,.046,.03],9),'hand_r',ir(87),lv=1,uvk=.3)
    # ---- sol: bileğe dolanmış zincir, avuçta çift ağızlı et kancası
    a,b=h('lowerarm_l'),h('hand_l'); X=zincir([a*(1-t)+b*t+np.array([0,np.cos(t*20),np.sin(t*20)])*(.092-.012*t) for t in np.linspace(.2,1.0,26)],.0115,.038); B.add('KolZincir',*join(X),'lowerarm_l',ir(88),lv=1,uvk=1.)
    c=h('hand_l')*.42+h('middle_01_l')*.58+np.array([0,-.045,0]); z=lambda *q:c+np.array(q); B.add('Kanca',*join([tube([z(0,0,-.14),z(0,0,0),z(0,0,.16)],[.018,.017,.02],8),halka(z(0,0,-.17),np.array([0,0,1.]),np.array([0,1.,0]),.036,.03,.010,10,5),horn(np.array([z(0,0,.14),z(0,.01,.30),z(0,-.03,.44),z(0,-.13,.49),z(0,-.22,.43),z(0,-.235,.32),z(0,-.20,.25)]),.024,24,9,.05,.6)]),'hand_l',ir(89,ru=.7),lv=2,uvk=1.)
    for s,b in((1,'l'),(-1,'r')): a_,b_=h('calf_'+b),h('foot_'+b); X=[tube([a_*(1-t)+b_*t+np.array([np.cos(t*26+k),0,np.sin(t*26+k)])*(.092-.016*t) for t in np.linspace(.35,.92,18)],[.014]*18,5) for k in(0,3.1)]; B.add('Dolak'+b,*join(X),'calf_'+b,cloth(0x3a2f26,0x100b08,0,.6,k=12+s),lv=1,uvk=.6)
    return B
def clips(B):
    import anim as a; r=a.Rig(B.names,B.W,B.rig); S=np.sin
    # göbeğini öne vermiş, satırı yere sürten duruş
    ST=dict(hip=(0,-.10,0),spine=(9,-10,0),neck=(-6,10,0),ua_r=(-.62,-.72,.22),la_r=(-.32,-.75,.55),wd_r=(-.25,-.35,.9),ua_l=(.62,-.72,.2),la_l=(.3,-.45,.84),wd_l=(-.2,-.5,.85),fist=1.,foot_l=(.12,0,.1),foot_r=(-.12,0,-.08))
    C=a.takim(r,ST,3.2,1.5,.95,13,1.9,.8,1.6,.06)
    # Satır: baştan çapraz; önce geriye uzun gerilme
    A1=dict(ST,hip=(-.09,-.12,-.14),spine=(-14,-46,-10),neck=(8,38,0),ua_r=(-.72,.66,-.25),la_r=(.05,.9,-.45),wd_r=(-.1,.55,-.83),ua_l=(.35,-.25,.9),la_l=(-.35,.1,.92),cl_r=16,foot_l=(.14,.05,.2),foot_r=(-.14,0,-.18)); A2=a.add(A1,dict(spine=(-4,-7,-2),hip=(0,.01,-.02)))
    A3=dict(ST,hip=(.08,-.27,.22),spine=(44,38,12),neck=(-32,-26,0),ua_r=(.05,-.7,.72),la_r=(.5,-.75,.42),wd_r=(.45,-.72,.53),ua_l=(.75,-.4,-.5),la_l=(.4,-.75,-.5),foot_l=(.15,0,.3),foot_r=(-.13,.03,-.2),fp_r=26); A4=a.add(A3,dict(spine=(6,8,2),hip=(.01,-.03,.02)))
    C.append(a.clip(r,'Attack',1.15,'Idle_Loop',lambda t:a.keyed([(0,ST),(.36,A1,'out'),(.50,A2,'lin'),(.58,A3,'in'),(.74,A4,'out'),(1,ST)],t),fps=30))
    # Saplama: iki elle tepeden, satır yerde kalır, çekip kurtarır
    U1=dict(ST,hip=(0,.02,-.08),spine=(-30,0,0),neck=(4,0,0),ua_r=(-.28,.93,-.15),la_r=(.22,.75,-.6),wd_r=(.1,-.1,-1),ua_l=(.30,.93,-.1),la_l=(-.4,.75,-.5),cl_l=18,cl_r=18,foot_l=(.15,0,.08),foot_r=(-.15,0,-.1)); D1=dict(ST,hip=(0,-.38,.18),spine=(74,0,0),neck=(-52,0,0),ua_r=(-.12,-.62,.78),la_r=(.14,-.82,.55),wd_r=(.03,-.6,.8),ua_l=(.18,-.62,.76),la_l=(-.18,-.82,.52),foot_l=(.18,0,.18),foot_r=(-.17,0,-.12)); D2=a.add(D1,dict(spine=(-10,10,4),hip=(-.02,.05,-.05)))
    C.append(a.clip(r,'Slam',2.,'Idle_Loop',lambda t:a.keyed([(0,ST),(.36,U1,'out'),(.48,a.add(U1,dict(spine=(-5,0,0))),'lin'),(.55,D1,'in'),(.72,a.add(D1,dict(spine=(3,0,0)))),(.78,D2),(.82,D1),(.88,D2),(1,ST)],t),fps=30))
    # Kanca: sol kolu arkada iki kez çevirir, savurur, zinciri çeker
    def hk(t):
        G=dict(ST,hip=(.04,-.12,-.1),spine=(-6,44,0),neck=(4,-38,0),ua_l=(.75,.55,-.3),la_l=(.3,.9,-.2),wd_l=(0,.6,-.8),foot_l=(.14,0,-.16),foot_r=(-.14,0,.2)); q=a.add(G,dict(la_l=(.5*S(t*50),0,.5*np.cos(t*50)))); T_=dict(ST,hip=(-.04,-.2,.2),spine=(26,-40,0),neck=(-18,34,0),ua_l=(.15,-.12,.98),la_l=(.0,-.02,1.),wd_l=(0,-.1,1),fist=.6,foot_l=(.14,0,-.2),foot_r=(-.14,0,.28)); P_=dict(ST,hip=(.05,-.2,-.16),spine=(-16,34,0),neck=(6,-30,0),ua_l=(.6,-.5,-.55),la_l=(.1,.15,.98),foot_l=(.16,0,-.2),foot_r=(-.14,0,.24)); return a.keyed([(0,ST),(.2,G,'out'),(.47,q,'lin'),(.56,T_,'in'),(.66,T_),(.82,P_,'out'),(1,ST)],t)
    C.append(a.clip(r,'Kanca',1.7,'Idle_Loop',hk,fps=30))
    # Yemek: çömelir, iki eli ağzına götürüp kopararak çiğner
    Y0=dict(ST,hip=(0,-.4,-.05),spine=(40,0,0),neck=(4,0,0),ua_r=(-.45,-.75,.5),la_r=(.55,-.1,.83),wd_r=(-.3,-.7,.6),ua_l=(.45,-.75,.5),la_l=(-.5,.25,.83),foot_l=(.16,0,.16),foot_r=(-.16,.02,-.18),fp_r=40)
    C.append(a.clip(r,'Ye',3.6,'Idle_Loop',lambda t:a.add(a.keyed([(0,ST),(.1,Y0,'out'),(.95,Y0),(1,ST)],t),dict(spine=(5*S(t*46)*(.1<t<.95),4*S(t*23),0),neck=(12*max(0,S(t*46))*(.1<t<.95),10*S(t*69)*(.1<t<.95),0),la_l=(0,.18*S(t*46)*(.1<t<.95),0),la_r=(0,.18*S(t*46)*(.1<t<.95),0))),fps=20))
    R1=dict(ST,hip=(0,-.2,0),spine=(36,0,0),neck=(8,0,0),ua_l=(.4,-.6,.7),la_l=(-.6,.1,.8)); R2=dict(ST,hip=(0,-.05,.06),spine=(-22,0,0),neck=(-26,0,0),ua_l=(.86,.1,-.2),la_l=(.45,.8,.3),ua_r=(-.86,.1,-.2),la_r=(-.45,.8,.3),wd_r=(-.3,.9,.2),cl_l=12,cl_r=12)
    C.append(a.clip(r,'Roar',2.,'Idle_Loop',lambda t:a.add(a.keyed([(0,ST),(.22,R1),(.36,R2,'out'),(.8,R2),(1,ST)],t),dict(neck=(2.4*S(t*80)*(.36<t<.8),0,0),spine=(1.2*S(t*80)*(.36<t<.8),0,0))),fps=30)); C.append(a.olum(r,ST,dict(a.KNEEL,wd_r=(-.3,-.1,.95)),-1,3.)); return {c['name']:c for c in C}
if __name__=='__main__': run('gorvan',build,clips,[('Idle',0,(.45,1.,0)),('Attack',.47,(.5,1.,0)),('Idle',0,(-.6,-1.,.1)),('Slam',.6,(.7,1.,0)),('Kanca',.6,(.8,1.,0)),('Ye',.4,(.5,1.,0)),('Death',1.,(.5,1.,-.25))])
