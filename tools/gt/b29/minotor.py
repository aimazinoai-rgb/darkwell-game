# Minotor: labirentin aç bekçisi. Boğa kafası, demir burun halkası, yelesi omuzdan sırta dökülür; tek omuzda dövme demir, belinde yırtık deri ve zincir, elinde ağır savaş baltası.
from malz import *
from savas_agasi import clips
IR=(0x474340,0x552c14,0xa89c8c)
def build():
    M='macrodetails/'; V,F,ws,names,W,rig=body([(M+'caucasian-male-young',1.),(M+'universal-male-young-maxmuscle-averageweight',1.25),('head/head-square',.6)],
     {'pelvis':(1,1.12,1.1),'spine_01':(1,1.2,1.15),'spine_02':(1,1.42,1.3),'spine_03':(1.04,1.62,1.5),'neck_01':(.8,1.9,1.8),'Head':(1.,1.12,1.1),'clavicle':(1.55,1.5),'upperarm':(1.05,1.75),'lowerarm':(1.1,1.7),'hand':(1.4,1.5),'finger':(1.2,1.55),'thigh':(.95,1.5),'calf':(.92,1.25),'foot':(1.,1.35),'ball':(.9,1.4)})
    V=crisp(V,F,1.1,16); B=Boss('minotor',names,W,rig); h=B.head; hd=h('Head'); B.gain=1.55; s3=h('spine_03'); py=h('pelvis')[1]; ir=lambda k,rim=None,**o: metal(*IR,rim=rim,k=k,**{**dict(ru=.9,dent=1.5,bw=.018),**o}); say('gövde',V.min(0),V.max(0))
    B.add('Govde',V,F,ws,flesh(0x4a3024,0x1c100b,1.5),lv=2,dec=.32,uvk=1.); R=np.random.default_rng(5); o=mesh(V,F); N=norms(o); bpy.data.objects.remove(o); K=lambda *p:hd+np.array(p)
    # boğa kafası: alın + burun kemiği + alt çene + dudak; göz çukurda, kor gibi
    hr=fur(0x2a1c14,0x5c4632,3); v,f=tube(spline([K(0,.15,-.05),K(0,.145,.05),K(0,.10,.14),K(0,.05,.215),K(0,.015,.27),K(0,.0,.295)],18),np.interp(np.linspace(0,1,18),[0,.2,.45,.75,.92,1],[.07,.112,.098,.07,.074,.045]),18,flat=.92); B.add('Kafa',v,f,'Head',hr,lv=3,uvk=1.2)
    v,f=tube(spline([K(0,.03,.04),K(0,-.02,.12),K(0,-.045,.19),K(0,-.045,.25)],12),np.interp(np.linspace(0,1,12),[0,.4,.85,1],[.075,.06,.045,.025]),14); B.add('Cene',v,f,'Head',hr,lv=2,uvk=.8)
    v,f=sphere(K(0,.012,.282),.062,14,10); v=(v-K(0,.012,.282))*[1.12,.8,.62]+K(0,.012,.282); B.add('Burun',v,f,'Head',flesh(0x2c1c1a,0x0c0606,.3,6),lv=2,uvk=.6)
    for s in(1,-1):
        v,f=sphere(K(s*.032,.018,.312),.015,8,6); B.add('Delik',v,f,'Head',flesh(0x080404,0x020101,0,7),lv=1,uvk=.2)
        v,f=sphere(K(s*.083,.135,.115),.0165,10,8); B.add('Goz',v,f,'Head',eyeglow(hd[1]+.135,.08,(.95,.3,.05),(.08,.01,.0),.007),lv=1)
        v,f=horn(spline([K(s*.03,.185,.13),K(s*.075,.18,.135),K(s*.115,.15,.095)],8),.026,9,8,.3,.5); B.add('Kas',v,f,'Head',hr,lv=1,uvk=.3)
        v,f=horn(np.array([K(s*.06,.19,.02),K(s*.17,.215,.0),K(s*.27,.23,.03),K(s*.325,.29,.1),K(s*.31,.375,.16)]),.056,26,14,.03,.72); B.add('Boynuz'+'lr'[s<0],v,f,'Head',bone(0x3a3026,0x0a0604,4+s),lv=3,uvk=1.)
        v,f=tube([K(s*.135,.203,.008),K(s*.15,.208,.005),K(s*.172,.214,.004),K(s*.187,.217,.004)],[.05,.057,.055,.047],12); B.add('Halka',v,f,'Head',ir(3,None),lv=2,uvk=.3)
        v,f=horn(np.array([K(s*.09,.13,.0),K(s*.17,.11,-.03),K(s*.225,.07,-.035)]),.034,9,7,.05,.6); B.add('Kulak',v,f,'Head',hr,lv=1,uvk=.4)
    a_=np.linspace(-.6,np.pi+.6,14); v,f=tube([K(.034*np.cos(t),-.012-.036*np.sin(t),.325+.012*np.sin(t)) for t in a_],[.0065]*14,7); B.add('BurunHalka',v,f,'Head',metal(0x6a5228,0x2c1c0c,0xc8a860,k=2,ru=.3),lv=1,uvk=.3)
    # yele: enseden göğse, sırttan bele iner
    q=V-hd; k=np.nonzero(((V[:,1]>s3[1]-.02)&(np.abs(V[:,0])<.25)&((V[:,2]<s3[2]+.02)|(V[:,1]>s3[1]+.17))&(q[:,1]<.2))|((np.abs(V[:,0])<.09)&(V[:,2]<s3[2]-.05)&(V[:,1]>py+.1)))[0]; k=R.choice(k,min(260,len(k)),False); v,f=tufts(V[k]+N[k]*.012,N[k],.78,.19,.03,6,4,4); B.add('Yele',v,f,ws[np.repeat(k,16)][:len(v)],fur(0x1a110c,0x5a4632),lv=1,uvk=1.2)
    # tek omuz demiri, zincir, bileklik
    C0=h('upperarm_l'); w={'upperarm_l':.65,'clavicle_l':.35}; v,f,r=pad(C0,1,R=.215,L=4,a0=-.42,da=.44,span=.62,sq=(1.05,1.08,1.05),thick=.022,brk={(3,5,4),(3,5,5),(1,5,2)}); B.add('Omuz',v,f,w,ir(8,r),lv=2,dec=.85,uvk=1.2); S=[]
    for q_,(el,z) in enumerate(((.1,-.08),(.1,.08),(.62,-.08),(.62,.08))): d=np.array([np.sin(el),np.cos(el),z*3.2]); d/=np.linalg.norm(d); p=C0+d*.21; S.append(horn(np.array([p,p+d*.06,p+d*.15+[0,.02,0]]),.026,7,7,.05,1.))
    B.add('OmuzDiken',*join(S),w,ir(10,None),lv=2,uvk=.5)
    for s,b in((1,'l'),(-1,'r')):
        a,bb=h('lowerarm_'+b),h('hand_'+b); v,f,r=lathe(a,bb,[(.5,.094),(.62,.092),(.85,.074),(1.0,.082)],14,(1.05,.95)); B.add('Kol'+b,v,f,'lowerarm_'+b,ir(12+s,r),lv=2,uvk=.6)
        a,bb=h('foot_'+b),h('ball_'+b); g=np.array([bb[0],.0,bb[2]]); v,f=tube([g+[0,.17,-.09],g+[0,.13,-.05],g+[0,.07,.0],g+[0,.002,.03]],[.075,.085,.098,.125],14); B.add('Toynak'+b,v,f,'foot_'+b,bone(0x1c1512,0x050302,6+s),lv=2,uvk=.6)
        k=np.nonzero((V[:,1]<.45)&(V[:,1]>.1)&(np.sign(V[:,0])==s)&(np.abs(V[:,0])<.4))[0]; k=R.choice(k,min(110,len(k)),False); v,f=tufts(V[k],N[k],.85,.13,.024,7+s,4,4); B.add('Paca'+b,v,f,ws[np.repeat(k,16)][:len(v)],fur(0x1a110c,0x4c3a2a),lv=1,uvk=.8)
    # kemer, yırtık deri etek, kafatası
    A,FF,WW,r=armor(V,F,ws,lambda C:(C[:,1]>py-.03)&(C[:,1]<py+.08)&(np.abs(C[:,0])<.33),.03,.022,8); B.add('Kemer',A,FF,WW,leather(0x33211a,5,r),lv=2,dec=.6,uvk=.7); o=mesh(A,FF); T=BVHTree.FromObject(o,bpy.context.evaluated_depsgraph_get()); bpy.data.objects.remove(o)
    A,FF,WW,r=armor(V,F,ws,lambda C:(C[:,1]<py+.0)&(C[:,1]>py-.3)&(np.abs(C[:,0])<.36),.012,.01,6); B.add('Don',A,FF,WW,leather(0x231812,3),lv=1,dec=.4,uvk=.5)
    (v,f),w=strips(B,T,py,np.linspace(-.15,.15,4),[.4,.6,.56,.42],1,.11,.25,.03,8,.25); B.add('OnEtek',v,f,w,leather(0x3a271b,6),lv=2,uvk=.9); (v,f),w=strips(B,T,py,np.linspace(-.18,.18,4),[.5,.62,.58,.48],-1,.12,.3,.05); B.add('ArkaEtek',v,f,w,cloth(0x3a1611,0x0d0606,py,.3,k=6),lv=2,uvk=.8)
    r0=T.ray_cast(Vector((0,py+.03,1.)),Vector((0,0,-1))); c=np.array([0,py-.0,(r0[0][2] if r0[0] else .2)+.05]); B.add('Kafatasi',*skull(c,.078,0,-10),'pelvis',skullm(np.array([c]),.07),lv=2,uvk=1.)
    # ağır balta: geniş tek yüz, arkasında kanca
    c=h('hand_r')*.42+h('middle_01_r')*.58+np.array([0,-.04,0]); z=lambda *p:c+np.array(p); B.add('Sap',*tube([z(0,0,t) for t in np.linspace(-.62,1.02,14)],np.array([.025]*14),9),'hand_r',leather(0x30200f,9),lv=2,uvk=.7)
    e0=[z(0,-.36,1.2),z(0,-.46,1.02),z(0,-.49,.82),z(0,-.44,.6),z(0,-.33,.4)]; e1=[z(0,-.03,.96),z(0,-.03,.9),z(0,-.03,.82),z(0,-.03,.74),z(0,-.03,.66)]; v,f=blade(e1,e0,.032,20,6); B.add('Agiz',v,f,'hand_r',steel(0,0,0x474341,5,.6,.8,.9,spline(e0,120)),lv=3,uvk=1.3)
    B.add('Bilezik',*join([tube([z(0,0,.6),z(0,0,.7),z(0,0,.92),z(0,0,1.02)],[.034,.052,.052,.032],9),horn([z(0,.03,.82),z(0,.16,.84),z(0,.25,.76)],.042,9,7),sphere(z(0,0,-.64),.04,8,6)]),'hand_r',ir(24,None),lv=2,uvk=.5)
    return B
if __name__=='__main__': run('minotor',build,clips,[('Idle',0,(.45,1.,0)),('Idle',.0,(.35,.45,.3)),('Idle',0,(-.6,-1.,.1)),('Walk',.2,(1.1,1.,0)),('Attack',.48,(.5,1.,0)),('Death',1.,(.5,1.,-.25))])
