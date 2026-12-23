# Kemik Yığını: yüz ölünün kemiğinden örülmüş dev. Kol ve bacak demet demet uyluk kemiği, göğüs üst üste kaburga, omuz ve yumruk kafatası; ortasında cılız yeşil bir ruh yanar.
from malz import *
from golem import clips
def uyluk(a,b,r):
    a,b=np.asarray(a,float),np.asarray(b,float); t=np.linspace(0,1,11); u=np.cross(b-a,(.3,.2,1.)); u/=np.linalg.norm(u)+1e-9; P=a+(b-a)*t[:,None]+u*(np.sin(t*np.pi)*r*.7)[:,None]; return tube(P,r*np.array([.9,1.7,1.45,.85,.66,.62,.66,.85,1.4,1.75,1.]),8)
def build():
    M='macrodetails/'; V,F,ws,names,W,rig=body([(M+'caucasian-male-young',1.),(M+'universal-male-young-maxmuscle-averageweight',.6)],{'pelvis':(1,.8,.8),'spine_01':(1,.7,.7),'spine_02':(1,.95,.8),'spine_03':(1.05,1.2,1.),'neck_01':(.7,1.,1.),'Head':(.8,.7,.7),'clavicle':(1.75,1.),'upperarm':(1.1,.85),'lowerarm':(1.25,.85),'hand':(1.2,1.),'finger':(1.,1.),'thigh':(.8,.75),'calf':(.82,.75),'foot':(1.,1.),'ball':(.9,1.)})
    B=Boss('kemik',names,W,rig); h=B.head; B.gain=1.15; R=np.random.default_rng(3); p,s1,s3,hd=h('pelvis'),h('spine_01'),h('spine_03'),h('Head'); say('gövde',V.min(0),V.max(0)); bn=lambda k,c=0x8d7f63: bone(c,0x20160e,k)
    B.add('Oz',V,F,ws,charred([(s3+[0,-.08,.05],.03)],2,.1,.0,0x140c0a),lv=1,dec=.12,uvk=.4)
    v,f=sphere(s3+[0,-.1,.02],(.1,.12,.09),12,8); B.add('Ruh',v,f,'spine_03',lambda P,N:dict(c=(.02,.04,.02),r=.6,e=mix((.02,.10,.05),(.18,.75,.34),ss(-.2,.5,fbm(P*16,3,7)))),lv=2,uvk=.3)
    # kaburga katları: içte insan, dışta canavar kaburgası
    L=[]
    for y,w,z,r in((.13,.25,.19,.02),(.055,.285,.225,.024),(-.03,.29,.235,.025),(-.115,.27,.22,.023),(-.195,.225,.185,.02)):
        for q in(1,-1): t=np.linspace(0,1,8); a=-.5*np.pi+t*np.pi*.93; L.append(tube(np.stack([q*np.cos(a)*w+q*.018,y+.055*np.cos(t*np.pi)-.05*t,np.sin(a)*z+.0*t],1)+s3,r*np.interp(t,[0,.15,.6,1],[1.2,1.1,.9,.45]),7,flat=.8))
    B.add('Kaburga',*join(L),'spine_03',bn(2),lv=2,dec=.7,uvk=1.6)
    # omurga dikenleri
    L=[]
    for i,t in enumerate(np.linspace(0,1,8)): c=p*(1-t)+(s3+[0,.2,0])*t+np.array([0,0,-.17-.07*np.sin(t*np.pi)]); L+= [sphere(c,(.055,.042,.05),8,6),horn(np.array([c,c+[0,.03,-.09],c+[0,.0+.09*t,-.17-.08*t]]),.03,6,6,.1,.8)]
    B.add('Omurga',*join(L),{'spine_01':.45,'spine_02':.35,'spine_03':.2},bn(3,0x7a6c52),lv=2,uvk=.9)
    # belde sıkışmış kafatasları, sırtta çapraz saplanmış uzun kemikler
    L=[uyluk(s3+[x,y,-.22],s3+np.array([x+dx,y+.34,-.36]),.03) for x,y,dx in((-.2,-.05,-.17),(.12,.0,.16),(.23,-.12,.22),(-.05,.03,-.03))]; B.add('SirtKemik',*join(L),'spine_03',bn(4),lv=2,uvk=.9)
    sk=[]; L=[]
    for c,s,y in((p+[0,.02,.17],.1,0),(p+[.17,-.01,.1],.082,35),(p+[-.17,.0,.1],.085,-35),(p+[.1,.0,-.16],.085,160),(p+[-.11,.02,-.15],.085,200)): L.append(kafatasi(c,s,y,8,n=26,m=20)); sk+=L[-1][2]
    B.add('BelKafa',*join([q[:2] for q in L]),'pelvis',kafam(sk,5),lv=1,dec=.2,uvk=1.2)
    # baş: kocaman boynuzlu hayvan kafatası
    o=hd+np.array([0,.05,.1]); v,f,C=kafatasi(o,.175,0,-6,n=44,m=34,ag=.3); B.add('Bas',v,f,'Head',kafam(C,6),lv=2,dec=.3,uvk=2.)
    for q in(1,-1):
        v,f=horn(np.array([o+[q*.1,.09,-.03],o+[q*.23,.14,-.06],o+[q*.3,.06,.05],o+[q*.27,-.04,.17]]),.05,20,10,.04,.75); B.add('Boynuz'+'lr'[q<0],v,f,'Head',bone(0x4a3d2e,0x0e0906,6+q),lv=2,uvk=.7)
        e_=C[0 if q>0 else 1][0]; v,f=sphere(e_+[0,0,-.01],.017,8,6); B.add('Goz',v,f,'Head',eyeglow(e_[1],.0,(.3,1.,.5),(.02,.16,.07),.9),lv=1,uvk=.15)
    for q,b in((1,'l'),(-1,'r')):
        a,e,w,m=h('upperarm_'+b),h('lowerarm_'+b),h('hand_'+b),h('middle_01_'+b); g=1.15 if q<0 else 1.
        def demet(a,b_,rr,n,r,k): # uzun kemik demeti
            L=[]; d=(b_-a)/np.linalg.norm(b_-a); x=np.cross(d,(0,0,1) if abs(d[2])<.9 else (1,0,0)); x/=np.linalg.norm(x); y=np.cross(d,x)
            for i in range(n): t=i/n*2*np.pi+k; c=x*np.cos(t)+y*np.sin(t); c2=x*np.cos(t+.45)+y*np.sin(t+.45); s=R.uniform(-.03,.03); L.append(uyluk(a+c*rr+d*s,b_+c2*rr*.8+d*s,r*R.uniform(.85,1.15)))
            return L
        B.add('Pazu'+b,*join(demet(a,e,.07*g,5,.03*g,0)),'upperarm_'+b,bn(8+q),lv=2,dec=.6,uvk=1.); B.add('Kol'+b,*join(demet(e-[q*.03,0,0],w,.085*g,6,.032*g,.5)),'lowerarm_'+b,bn(11+q),lv=2,dec=.6,uvk=1.2)
        B.add('But'+b,*join(demet(h('thigh_'+b)-[0,.03,0],h('calf_'+b),.075,5,.033,.2)),'thigh_'+b,bn(14+q),lv=2,dec=.6,uvk=.9); B.add('Baldir'+b,*join(demet(h('calf_'+b),h('foot_'+b)+[0,.03,0],.07,5,.032,.9)),'calf_'+b,bn(17+q),lv=2,dec=.6,uvk=.9)
        sk=[a+np.array([q*.02,.1,.05])*g,a+np.array([q*.12,.03,.09])*g,a+np.array([-q*.05,.13,-.08])*g,a+np.array([q*.1,.06,-.1])*g]; L=[kafatasi(c,.115*g if i<1 else .09*g,q*(15+i*45),-8,n=26,m=20,ag=.1) for i,c in enumerate(sk)]; B.add('Omuz'+b,*join([k_[:2] for k_ in L]),{'upperarm_'+b:.65,'clavicle_'+b:.35},kafam(sum([k_[2] for k_ in L],[]),7),lv=1,dec=.2,uvk=1.4)
        c=w*.35+m*.65; sk=[c+np.array([q*.02,.0,.07])*g,c+np.array([q*.05,.03,-.07])*g,c+np.array([q*.11,-.02,.0])*g]; L=[kafatasi(k_,.1*g,q*(20+60*i),0,n=26,m=20) for i,k_ in enumerate(sk)]; B.add('Yumruk'+b,*join([k_[:2] for k_ in L]),'hand_'+b,kafam(sum([k_[2] for k_ in L],[]),8),lv=1,dec=.2,uvk=1.2)
        L=[]
        for i in range(4): z_=(-.1+.066*i)*g; L.append(horn(np.array([c+[q*.09,.0,z_],c+[q*.2*g,-.03,z_*1.25],c+[q*.27*g,-.12*g,z_*1.35]]),.03*g,9,7,.04,.8))
        B.add('Pence'+b,*join(L),'hand_'+b,bn(20+q,0x776a50),lv=2,uvk=.7)
        z=(h('foot_'+b)+h('ball_'+b))/2; L=[sphere([z[0],.07,z[2]-.03],(.075,.06,.09),9,7)]+[horn(np.array([[z[0]+x,.07,z[2]+.03],[z[0]+x*1.7,.06,z[2]+.14],[z[0]+x*2,.005,z[2]+.21]]),.032,8,7,.05,.8) for x in(-.055,0,.055)]; B.add('Ayak'+b,*join(L),'foot_'+b,bn(23+q),lv=2,uvk=.7)
    return B
if __name__=='__main__': run('kemik',build,clips,[('Idle',0,(.45,1.,0)),('Attack',.6,(.5,1.,0)),('Idle',0,(-.6,-1.,.1)),('Walk',.2,(1.1,1.,0)),('Slam',.56,(.7,1.,0)),('Death',1.,(.5,1.,-.25))])
