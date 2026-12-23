# Zincirli İblis: derisi yüzülmüş, boynuzlu tutsak. Boynunda ve bileklerinde kopardığı zincirler; pençe, toynak, sırtından fırlayan omur dikenleri.
# tur: ates (yanık kızıl, göğsünde kor) · ayaz (donmuş mavi-kara, kırağı) · cin (küçük, sıska, koca kafalı kor yaratığı)
from malz import *
import golem
IR=(0x3f3c3a,0x4a2614,0x9a9288)
def make(tur):
    cin=tur=='cin'
    def build():
        M='macrodetails/'; V,F,ws,names,W,rig=body([(M+'caucasian-male-young',1.),(M+('universal-male-young-averagemuscle-minweight' if cin else 'universal-male-young-maxmuscle-averageweight'),1.1)],
         {'pelvis':(1,.8,.85),'spine_01':(.9,.8,.85),'spine_02':(.95,1.,1.),'spine_03':(1.,1.1,1.1),'neck_01':(.9,1.,1.),'Head':(1.,1.,1.),'clavicle':(1.1,1.),'upperarm':(1.05,.9),'lowerarm':(1.25,.95),'hand':(1.5,1.2),'finger':(1.6,1.1),'thigh':(.8,.95),'calf':(.85,.85),'foot':(1.1,1.),'ball':(1.,1.)} if cin else
         {'pelvis':(1,.95,1.),'spine_01':(1,.95,1.),'spine_02':(1,1.2,1.15),'spine_03':(1.05,1.42,1.35),'neck_01':(.9,1.5,1.5),'Head':(.95,.95,1.),'clavicle':(1.4,1.35),'upperarm':(1.1,1.35),'lowerarm':(1.2,1.35),'hand':(1.45,1.35),'finger':(1.5,1.3),'thigh':(.92,1.25),'calf':(.95,1.1),'foot':(1.05,1.25),'ball':(1.,1.2)})
        V=crisp(V,F,1.4,16); B=Boss('iblis_'+tur,names,W,rig); h=B.head; B.gain=dict(ates=1.25,ayaz=1.3,cin=1.1)[tur]; hd,s3,p=h('Head'),h('spine_03'),h('pelvis'); py=p[1]; R=np.random.default_rng(4); say('gövde',V.min(0),V.max(0)); K=lambda *q:hd+np.array(q); o=mesh(V,F); N=norms(o); bpy.data.objects.remove(o); O=lambda pt:np.linalg.norm(V-np.asarray(pt),axis=1).argmin()
        if tur=='ayaz':
            f0=flesh(0x2a3138,0x0c0f14,1.6,5)
            def et(P,Nn): o=f0(P,Nn); w=ridge(P*np.array([26,12,26]),3,71); d,_,_=cells(P,.06,72,.5); y=ss(.2,.8,Nn[:,1]*.7+fbm(P*8,3,73)*.8); cr=ss(.0035,0,d)*ss(-.1,.4,fbm(P*3,3,74)); o['mic']=o['mic']+(w-.5)*.005+y*.0025-cr*.004; o['c']=mix(o['c']*(.6+.6*ss(.25,.75,w))[:,None],hx(0x66747e),y*.4); o['c']=mix(o['c'],hx(0x04080c),cr*.8); o['r']=np.maximum(.38,o['r']*(1-y)+.8*y); k_=np.exp(-((P-(s3+[0,-.03,.12]))**2).sum(1)/.022); o['e']=mix((0,0,0),(.03,.17,.32),cr*ss(.002,0,d)*ss(.25,.7,k_)); return o
        else:
            f0=charred([(s3+[0,-.02,.12],.03),(h('spine_01')+[0,0,.1],.012),(hd,.01)],5,.35,1.1 if not cin else 1.7,0x55201a if not cin else 0x3a1610)
            def et(P,Nn): o=f0(P,Nn); w=ridge(P*np.array([24,10,24]),3,71); o['mic']=o['mic']+(w-.5)*.006; o['c']=o['c']*(.55+.75*ss(.25,.75,w))[:,None]; o['r']=np.clip(o['r']-.12*ss(.5,.8,w),.4,1); return o
        B.add('Govde',V,F,ws,et,lv=2,dec=.3,uvk=1.)
        # yüzülmüş surat: kafatası deriye gerilmiş, ağzı yırtık açık
        o=K(0,.07,.055); sz=.135 if not cin else .15; v,f,C=kafatasi(o,sz,0,-4,n=40,m=30,ag=.5); g0=et
        def yuz(P,Nn): q=g0(P,Nn); w=np.max([ss(1.2,.7,np.linalg.norm(P-c,axis=1)/r) for c,r in C],0); t=ss(.0,-.04,P[:,1]-(o[1]-sz*.6))*ss(.0,.05,P[:,2]-o[2]-sz*.35); q['c']=mix(q['c'],hx(0x6e5c40),t*.6)*(1-.93*w)[:,None]; q['cav']=q['cav']*(1-.8*w); return q
        B.add('Yuz',v,f,'Head',yuz,lv=2,dec=.3,uvk=1.6); G=dict(ates=((1.,.45,.08),(.2,.02,0)),ayaz=((.45,.85,1.),(.02,.09,.16)),cin=((1.,.6,.12),(.35,.05,0)))[tur]
        for q in(1,-1):
            c=C[0 if q>0 else 1][0]; v,f=sphere(c+[0,0,.008],.0135,8,6); B.add('Goz',v,f,'Head',eyeglow(c[1],0,*G,.6),lv=1,uvk=.12)
            if cin: H=[K(q*.06,.17,.05),K(q*.09,.26,.02),K(q*.075,.35,-.06),K(q*.05,.40,-.15)]; r0=.032
            else: H=[K(q*.085,.15,.05),K(q*.17,.215,-.02),K(q*.235,.17,-.12),K(q*.25,.05,-.11),K(q*.265,.0,.02),K(q*.29,.05,.12)]; r0=.052
            v,f=horn(np.array(H),r0,26,12,.04,.7); hb=bone(0x2c241e,0x070504,6+q)
            def bog(P,Nn,H=spline(np.array(H),120)): q_=hb(P,Nn); i=cKDTree(H).query(P)[1]; w=np.sin(i*.62); q_['mic']=q_['mic']+w*.0035; q_['c']=q_['c']*(.8+.35*w)[:,None]; return q_
            B.add('Boynuz'+'lr'[q<0],v,f,'Head',bog,lv=2,dec=.6,uvk=.9)
        # omur dikenleri
        L=[]
        for y in np.linspace(py+.08,s3[1]+.2,8):
            i=np.argmin(V[:,2]+(np.abs(V[:,0])>.03)*9+np.abs(V[:,1]-y)*6); c=V[i]; l=.06+.09*np.sin((y-py)/(s3[1]+.25-py)*np.pi); L.append(horn(np.array([c+[0,0,.02],c+[0,.02,-l*.6],c+[0,-.0+.05*l,-l*1.3]]),.026,7,6,.06,.8))
        B.add('Diken',*join(L),ws[[O(q) for q in join(L)[0]]],bone(0x4a3c2c,0x0e0806,12),lv=2,dec=.7,uvk=.6)
        # pençeler ve toynak
        for q,b in((1,'l'),(-1,'r')):
            L=[]
            for fg in('index','middle','ring','pinky'):
                if fg+'_03_'+b in names: c=h(fg+'_03_'+b); u=c-h(fg+'_02_'+b); u/=np.linalg.norm(u); L.append((fg+'_03_'+b,horn(np.array([c,c+u*.07+[0,-.005,0],c+u*.13+[0,-.045,0]]),.0135,7,6,.05,.85)))
            for bn,(v,f) in L: B.add('Tirnak'+bn,v,f,bn,bone(0x1c1512,0x050302,3),lv=1,uvk=.15)
            if not cin: g=np.array([h('ball_'+b)[0],0,h('ball_'+b)[2]]); v,f=tube([g+[0,.13,-.09],g+[0,.10,-.045],g+[0,.055,.0],g+[0,.002,.025]],[.058,.066,.076,.095],12); B.add('Toynak'+b,v,f,'foot_'+b,bone(0x1a1310,0x050302,6+q),lv=2,uvk=.5)
            else: g=h('ball_'+b); B.add('Pence'+b,*join([horn(np.array([[g[0]+x,.03,g[2]+.03],[g[0]+x*1.4,.035,g[2]+.09],[g[0]+x*1.6,.0,g[2]+.13]]),.016,7,6,.05,.8) for x in(-.035,0,.035)]),'foot_'+b,bone(0x1a1310,0x050302,6+q),lv=1,uvk=.3)
        def zincir(a,d,n,l=.05,r=.0085,sal=0.): # kopuk zincir: halkalar sırayla döner
            L=[]; c=np.array(a,float); d=np.array(d,float)
            for i in range(n):
                t=np.linspace(0,2*np.pi,11); e=np.array([1,0,0.]) if i%2 else np.array([0,0,1.]); L.append(tube(np.stack([c+d*(np.cos(k)*l*.62)+e*np.sin(k)*l*.36 for k in t]),[r]*11,5)); c=c+d*l*.86; d=d+[sal*np.sin(i),0,sal*.5]; d/=np.linalg.norm(d)
            return L
        ir=lambda k,r=None,**o: metal(*IR,rim=r,k=k,**{**dict(ru=1.,dent=1.4),**o})
        for q,b in((1,'l'),(-1,'r')):
            a,e=h('lowerarm_'+b),h('hand_'+b); s_=.72 if cin else 1.; v,f,r=lathe(a,e,[(.66,.075*s_),(.7,.088*s_),(.88,.082*s_),(.92,.068*s_)],14,(1.05,.95)); B.add('Pranga'+b,v,f,'lowerarm_'+b,ir(12+q,r),lv=2,uvk=.5)
            c=a*.18+e*.82; B.add('Zincir'+b,*join(zincir(c+[0,-.08*s_,0],(0,-1,0),7 if q>0 else 4,.055*s_)),'lowerarm_'+b,ir(15+q),lv=1,uvk=.6)
        n0=h('neck_01'); 
        if not cin:
            i=(np.abs(V[:,1]-(n0[1]+.02))<.03)&(np.abs(V[:,0])<.16); c=V[i].mean(0); rx,rz=np.abs(V[i][:,0]).max()*.94+.004,(V[i][:,2].max()-V[i][:,2].min())/2+.014; c[0]=0; c[2]=(V[i][:,2].max()+V[i][:,2].min())/2
            t=np.linspace(0,2*np.pi,25); B.add('Tasma',*tube([c+[np.sin(k)*rx,-.02*np.cos(k),np.cos(k)*rz] for k in t],[.026]*25,8),{'neck_01':.6,'spine_03':.4},ir(20),lv=2,uvk=.6)
            fr=c+np.array([0,-.05,rz+.015]); B.add('GogusZinciri',*join(zincir(fr,(.12,-1,.16),6,.066,.0105,.05)),'spine_03',ir(21),lv=1,uvk=.6)
        A,FF,WW,r=armor(V,F,ws,lambda C:(C[:,1]>py-.02)&(C[:,1]<py+.05)&(np.abs(C[:,0])<.3),.014,.014,8); B.add('Kemer',A,FF,WW,leather(0x20140f,5,r),lv=2,dec=.6,uvk=.5); o_=mesh(A,FF); T=BVHTree.FromObject(o_,bpy.context.evaluated_depsgraph_get()); bpy.data.objects.remove(o_)
        A,FF,WW,r=armor(V,F,ws,lambda C:(C[:,1]<py+.0)&(C[:,1]>py-.17)&(np.abs(C[:,0])<.3),.008,.008,6); B.add('Don',A,FF,WW,leather(0x160e0b,3),lv=1,dec=.4,uvk=.35)
        cl=dict(ates=(0x3a120d,0x080303),ayaz=(0x222c36,0x06080c),cin=(0x2a1a12,0x060302))[tur]
        for sd,zz in((1,.03),(-1,.045)): (v,f),w=strips(B,T,py,np.linspace(-.11,.11,3),[.36,.58,.42],sd,.1,.25,zz,7,.35); B.add('Etek'+str(sd),v,f,w,cloth(*cl,py-.6,py,k=6+sd),lv=2,dec=.7,uvk=.7)
        return B
    return build
clips=lambda B: golem.clips(B,.35,20,8,1.12)
cinclips=lambda B: golem.clips(B,.3,26,14,1.35)
SHOT=[('Idle',0,(.45,1.,0)),('Attack',.6,(.5,1.,0)),('Idle',0,(-.6,-1.,.1)),('Run',.2,(1.1,1.,0)),('Slam',.56,(.7,1.,0)),('Death',1.,(.5,1.,-.25))]
if __name__=='__main__': run('iblis',make('ates'),clips,SHOT)
