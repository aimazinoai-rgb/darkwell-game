# Kor Adam: dökümhanede cürufa düşmüş adam. Kabuğu kömür, kaburgası açık, içi hâlâ erimiş; sırtında patlamaya hazır kor kamburu (öldüğünde patlar), sağ kolu donmuş cüruf tokmağı.
from malz import *
from dort import ag,elp,kap,ay
import golem
from golem import kaya,tas
def build():
    M='macrodetails/'; V,F,ws,names,W,rig=body([(M+'caucasian-male-young',1.),(M+'universal-male-young-averagemuscle-minweight',.75),(M+'universal-male-young-maxmuscle-averageweight',.25)],
     {'pelvis':(1,.88,.9),'spine_01':(1,.78,.82),'spine_02':(1.02,.95,.95),'spine_03':(1.05,1.18,1.12),'neck_01':(.8,1.1,1.1),'Head':(.9,.92,1.),'clavicle':(1.2,1.1),'upperarm':(1.15,1.02),'lowerarm':(1.22,1.05),'hand':(1.35,1.2),'finger':(1.35,1.15),'thigh':(.95,.92),'calf':(.95,.92),'foot':(1.1,1.15),'ball':(1.1,1.15)})
    V=crisp(V,F,1.9,15); B=Boss('koradam',names,W,rig); h=B.head; hd,s3,s1,p=h('Head'),h('spine_03'),h('spine_01'),h('pelvis'); py=p[1]; B.gain=1.2; R=np.random.default_rng(5); K=lambda *q:hd+np.array(q); o=mesh(V,F); N=norms(o); T0=BVHTree.FromObject(o,bpy.context.evaluated_depsgraph_get()); bpy.data.objects.remove(o)
    KM=s3+np.array([.02,.04,-.155]); GO=s3+np.array([0,-.05,.13])
    f0=charred([(GO,.018),(KM,.05),(s1,.012),(h('lowerarm_r'),.012),(hd+[0,.05,.08],.006)],6,.22,1.5,0x2c1812)
    def ten(P,Nn): # kömür kabuk; göğüste yırtılmış, içeriden yanan kaburga boşluğu; yukarı bakan yerde kül
        o=f0(P,Nn); q=P-GO; on=ss(.0,.4,Nn[:,2]); g=np.hypot(q[:,0]*.95,q[:,1]*.75)+.03*fbm(P*13,3,71); de=ss(.115,.085,g)*on; kb=(.5+.5*np.cos((q[:,1]+.55*np.abs(q[:,0]))/.042*2*np.pi)); kb=ss(.35,.7,kb)*ss(.012,.024,np.abs(q[:,0])); ic=de*(1-kb); ke=ss(.14,.11,g)*(1-ss(.105,.085,g))*on
        lv_=ss(-.25,.25,fbm(P*24,3,72)); o['mic']=o['mic']-ic*.024+ke*.004+de*kb*.003; o['c']=mix(o['c'],hx(0x14100e),de*kb*.6); o['c']=mix(o['c'],hx(0x2a0a04),ic); e0=np.asarray(o.get('e',np.zeros((len(P),3)))); o['e']=np.maximum(e0,mix((0,0,0),mix((.75,.07,.004),(1.,.32,.03),lv_*.7),ic*(.55+.45*lv_)))
        kl=ss(.35,.9,Nn[:,1]+.35*fbm(P*12,3,73)); o['c']=mix(o['c'],hx(0x3a342f),kl*.3); dk,_,_=cells(P,.085,74,.5); uz=ss(.16,.30,np.abs(P[:,0]))+ss(py+.02,py-.14,P[:,1]); uz=np.clip(uz,0,1)*ss(-.22,.2,fbm(P*5,3,75)); ck=ss(.0075,.001,dk+.003*fbm(P*45,2,76))*uz; o['mic']=o['mic']-ck*.010; o['c']=mix(o['c'],hx(0x300a04),ck); o['e']=np.maximum(np.asarray(o['e']),mix((0,0,0),mix((.8,.075,.004),(1.,.30,.025),lv_*.6),ck*(.6+.4*lv_))); o['cav']=np.clip(np.broadcast_to(np.asarray(o.get('cav',1.),float),len(P))*(1-.3*ic),0,1); return o
    B.add('Govde',V,F,ws,ten,lv=2,dec=.22,uvk=1.1)
    # ---- kor kambur: gerilmiş kabuk, arasından taşan erimiş metal (tepeden okunan tehdit)
    L=[elp('spine_03',KM,(.165,.18,.115),.03),elp('spine_03',KM+[-.10,.09,.02],(.085,.09,.075),.04),elp('spine_03',KM+[.12,-.04,.01],(.08,.10,.07),.04),elp('spine_02',KM+[-.03,-.17,.03],(.10,.10,.065),.04)]
    v,f,w=ag(L,names,.014,(),sig=.05,mer=KM,yar=.45)
    def kambur(P,Nn):
        d,i,_=cells(P,.062,61,.55); d2,_,_=cells(P,.03,62,.5); n=fbm(P*9,4,63); a=RV[i%4096]; cr=ss(.0052,.0008,d+.0025*fbm(P*50,2,60)); lv_=ss(-.2,.3,fbm(P*20,3,64)); ac=ss(.90,.93,a)*ss(.002,.012,d)  # kimi levha düşmüş, altı açık kor
        c=mix(hx(0x1d1613),hx(0x0a0807),ss(-.3,.4,n)); c=mix(c,hx(0x6d655e),ss(.3,.9,Nn[:,1]+.4*n)*.4*(1-cr)*(1-ac)); y=np.maximum(cr,ac*(.55+.45*lv_)); c=mix(c,hx(0x330b04),y); e=mix((0,0,0),mix((.8,.075,.004),(1.,.36,.035),lv_*(.4+.6*ac)),y*(.55+.45*lv_)); c=mix(c,hx(0x3a1208),ss(.016,.0,d)*.5*(1-y)); return dict(mac=(a-.5)*.012*(1-cr)-ac*.010,mic=-cr*.010+n*.004+fbm(P*48,3,59)*.003-ss(.003,0,d2)*.0025*(1-y),c=c,r=.82-.35*ac,m=0,cav=np.clip(1-.35*cr,0,1),e=e)
    B.add('Kambur',v,f,w,kambur,lv=2,dec=.16,uvk=1.6)
    # ---- baş: yarılmış kafatası; ağzından ve gözünden akan kor
    ek=lambda *q:tuple(K(*q)); L=[elp('Head',ek(0,.12,.02),(.084,.095,.1),.03),kap('Head',ek(0,.12,.105),ek(.0,.115,.1),.03,.03,.03),kap('neck_01',ek(0,.02,-.0),ek(0,-.07,-.02),.058,.07,.04)]+ay([kap('Head',ek(.0,.13,.112),ek(.066,.118,.07),.017,.016,.016),kap('Head',ek(.06,.075,.075),ek(.02,.045,.115),.02,.015,.02),kap('Head',ek(.062,.03,.03),ek(.02,-.012,.1),.022,.018,.022)])+[kap('Head',ek(-.018,-.014,.1),ek(.018,-.014,.1),.018,.018,.02)]
    oy=ay([elp('Head',ek(.034,.097,.115),(.021,.017,.03),.01),elp('Head',ek(.007,.066,.13),(.007,.013,.02),.005)])+[elp('Head',ek(0,.026,.12),(.036,.015,.04),.01),kap('Head',ek(.03,.23,.02),ek(.012,.16,.09),.012,.005,.01)]
    v,f,w=ag(L,names,.0085,oy,sig=.03,mer=hd+[0,.06,.03],yar=.35); GZ=np.array([K(.034,.095,.103),K(-.034,.095,.103),K(0,.026,.1)]); fk=charred([(hd+[0,.08,.06],.004)],9,.25,1.2,0x30201a)
    def yuz(P,Nn):
        o=fk(P,Nn); q=P-hd; g=np.min([np.linalg.norm((P-c)*[1,1.2,.55]*k_,axis=1) for c,k_ in zip(GZ,(1.25,1.25,.85))],0); e=ss(.024,.008,g); yr=ss(.0065,.0015,.004*fbm(P*45,3,57)+np.linalg.norm(np.stack([q[:,0]-.012-.13*(q[:,1]-.16),np.zeros(len(P))],1),axis=1))*ss(.15,.17,q[:,1])*ss(-.02,.03,q[:,2]); ak=ss(.009,.003,np.abs(np.abs(q[:,0])-.034-.10*np.maximum(0,.085-q[:,1])-.003*fbm(P*60,2,58)))*ss(.09,.075,q[:,1])*ss(-.0,.03,q[:,1])*ss(.06,.08,q[:,2]); y=np.maximum.reduce([e,yr,ak*.9]); o['c']=mix(o['c'],hx(0x300a04),y); o['e']=np.maximum(np.asarray(o['e']),mix((0,0,0),(1.,.26,.025),y)); return o
    B.add('Kafa',v,f,w,yuz,lv=2,dec=.22,uvk=1.6)
    D=[horn(np.array([K(q*a_,.038,.118-abs(a_)*.35),K(q*a_,.022,.122-abs(a_)*.35)]),.0055,4,5,.3,.4) for q in(1,-1) for a_ in(.006,.017,.028)]; B.add('Dis',*join(D),'Head',bone(0x4a4034,0x0e0a08,3),lv=1,uvk=.3)
    # ---- cüruf levhalar: omuz, sağ kol tokmağı, dizler
    T=lambda k: tas('ates',k); sd=[60]
    def KY(c,r,yon=None,**o): sd[0]+=1; return kaya(c,r,sd[0],yon,**o)
    a,b=h('upperarm_r'),h('lowerarm_r'); B.add('OmuzR',*join([KY(a*.85+b*.15+[0,.055,-.01],(.10,.065,.095)),KY(a*.55+b*.45+[0,.04,-.02],(.08,.05,.07)),KY(a+[.03,.06,-.05],(.075,.06,.07))]),{'upperarm_r':.7,'clavicle_r':.3},T(3),lv=2,dec=.34,uvk=1.)
    a,b=h('upperarm_l'),h('lowerarm_l'); B.add('OmuzL',*KY(a*.82+b*.18+[0,.05,-.01],(.085,.05,.08)),{'upperarm_l':.7,'clavicle_l':.3},T(4),lv=2,dec=.34,uvk=.8)
    a,b=h('lowerarm_r'),h('hand_r'); B.add('KolR',*join([KY(a*.6+b*.4,(.085,.13,.085),b-a),KY(a*.2+b*.8,(.10,.12,.10),b-a)]),'lowerarm_r',T(5),lv=2,dec=.34,uvk=1.1)
    c=h('hand_r')*.4+h('middle_01_r')*.6; B.add('Tokmak',*join([KY(c+[-.06,-.01,.0],(.145,.15,.14),n=24,m=16,cut=14),KY(c+[-.17,.03,.05],(.08,.075,.08)),KY(c+[-.13,-.08,-.05],(.085,.08,.075)),KY(c+[-.02,.09,-.03],(.075,.06,.075))]),'hand_r',T(7),lv=3,dec=.34,uvk=1.5)
    for q,s_ in((1,'l'),(-1,'r')): a=h('calf_'+s_); B.add('Diz'+s_,*KY(a+[0,.0,.05],(.06,.075,.045)),{'calf_'+s_:.6,'thigh_'+s_:.4},T(8+q),lv=2,dec=.34,uvk=.5)
    # yanık dökümcü önlüğü ve zinciri
    A,FF,WW,r=armor(V,F,ws,lambda C:(C[:,1]>py-.02)&(C[:,1]<py+.05)&(np.abs(C[:,0])<.3),.018,.014,8); B.add('Kemer',A,FF,WW,metal(0x3a3430,0x4a2010,0x7a7068,k=11,soot=.6),lv=2,dec=.5,uvk=.5); o=mesh(A,FF); T_=BVHTree.FromObject(o,bpy.context.evaluated_depsgraph_get()); bpy.data.objects.remove(o)
    A,FF,WW,r=armor(V,F,ws,lambda C:(C[:,1]<py)&(C[:,1]>py-.22)&(np.abs(C[:,0])<.3),.01,.009,6); B.add('Don',A,FF,WW,cloth(0x1d1512,0x070505,py-.3,py,k=4,burn=.6),lv=1,dec=.4,uvk=.4)
    for sd_,Ls in((1,[.3,.42,.5,.36,.26]),(-1,[.34,.46,.4,.5,.3])): (v,f),w=strips(B,T_,py,np.linspace(-.14,.14,5),Ls,sd_,.1,.25,.03,8,.3); B.add('Etek'+str(sd_),v,f,w,cloth(0x261915,0x080505,py-.5,py,k=6+sd_,burn=1.),lv=2,dec=.5,uvk=.8)
    return B
if __name__=='__main__': run('koradam',build,lambda B:golem.clips(B,.55,20,16,1.12),golem.SHOT)
