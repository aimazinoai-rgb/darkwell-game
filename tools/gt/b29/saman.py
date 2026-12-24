# Kan Şamanı: geyik kafatası maskeli, dal boynuzlu, kuzgun tüyü yakalı kuru ihtiyar. Kolları dirseğe kadar kana batmış; asasının pençesinde hâlâ atan yürek.
from malz import *
from dort import ag,elp,kap,ay
from iskelet import rahipclips
def build():
    M='macrodetails/'; V,F,ws,names,W,rig=body([(M+'caucasian-male-old',.75),(M+'caucasian-male-young',.25),(M+'universal-male-young-averagemuscle-minweight',.95)],
     {'pelvis':(1,.86,.88),'spine_01':(1,.8,.86),'spine_02':(1.02,.9,.95),'spine_03':(1.05,1.,1.02),'neck_01':(1.1,.95,.95),'Head':(.96,.96,1.),'clavicle':(1.05,.95),'upperarm':(1.1,.86),'lowerarm':(1.14,.88),'hand':(1.25,1.05),'finger':(1.35,1.)})
    V=crisp(V,F,1.6,15); B=Boss('saman',names,W,rig); h=B.head; hd,s3,p=h('Head'),h('spine_03'),h('pelvis'); py=p[1]; B.gain=1.2; R=np.random.default_rng(12); K=lambda *q:hd+np.array(q); o=mesh(V,F); N=norms(o); T0=BVHTree.FromObject(o,bpy.context.evaluated_depsgraph_get()); bpy.data.objects.remove(o); say('gövde',V.min(0),V.max(0),'baş',hd,'göğüs',s3)
    f0=flesh(0x5f4a3a,0x211610,1.2,14); el=[h('hand_l'),h('hand_r')]; dr=[h('lowerarm_l'),h('lowerarm_r')]
    def ten(P,Nn): # toprak rengi kuru deri; önkollar kana batmış, göğüste parmakla çekilmiş ayin çizgileri
        o=f0(P,Nn); w=ridge(P*np.array([30,12,30]),3,71); o['mic']=o['mic']+(w-.5)*.004; o['c']=o['c']*(.58+.62*ss(.25,.75,w))[:,None]; kl=ss(-.1,.45,fbm(P*8,3,72)+.3*Nn[:,1]); o['c']=mix(o['c'],hx(0x6e675c),kl*.28)
        ax=np.abs(P[:,0]); dx=abs(dr[0][0]); hx_=abs(el[0][0]); t=ss(dx+.02,dx+.10,ax+.05*fbm(P*np.array([14,40,40]),3,73))*(P[:,1]>s3[1]-.3)
        ak=ss(-.05,.25,fbm(P*np.array([6,50,50]),3,74))*ss(dx-.12,dx+.05,ax)*(1-t)*(P[:,1]>s3[1]-.3)  # dirsekten yukarı sızmış
        q=P-s3; on=ss(.0,.35,Nn[:,2]); ciz=np.zeros(len(P))
        for x0,eg,y0,y1 in((-.075,.18,.06,-.2),(-.04,.1,.075,-.26),(.0,.0,.08,-.3),(.04,-.1,.07,-.25),(.075,-.18,.055,-.19)): ciz=np.maximum(ciz,ss(.011,.006,np.abs(q[:,0]-x0-eg*q[:,1]*.4+.006*fbm(P*40,2,75)))*ss(y1,y1+.05,q[:,1])*ss(y0,y0-.03,q[:,1]))
        kan=np.clip(np.maximum.reduce([t,ak*.9,ciz*on*(.65+.35*ss(-.2,.1,fbm(P*60,2,76)))]),0,1); o['c']=mix(o['c'],mix(hx(0x3f0705),hx(0x130302),ss(-.2,.4,fbm(P*26,3,77))),kan*.94); o['r']=np.clip(o['r']*(1-kan)+.33*kan+.08*(1-kan),.28,1); o['mic']=o['mic']+kan*.0008; return o
    B.add('Govde',V,F,ws,ten,lv=2,dec=.15,uvk=1.)
    # ---- geyik kafatası maske
    ek=lambda *q:tuple(K(*q))
    L=[elp('Head',ek(0,.135,.02),(.088,.078,.105),.03),kap('Head',ek(0,.125,.09),ek(0,.028,.275),.058,.03,.035,.9),elp('Head',ek(0,.024,.285),(.034,.02,.03),.02)]+ay([kap('Head',ek(.045,.14,.10),ek(.085,.12,.03),.019,.022,.02),kap('Head',ek(.075,.085,.05),ek(.035,.045,.17),.018,.014,.022),kap('Head',ek(.028,.035,.15),ek(.022,.008,.29),.018,.013,.015),elp('Head',ek(.045,.195,-.0),(.028,.03,.028),.02)])
    oy=ay([elp('Head',ek(.062,.112,.095),(.026,.024,.034),.01),elp('Head',ek(.013,.062,.262),(.009,.012,.04),.006),kap('Head',ek(.05,.055,.06),ek(.04,.045,.12),.012,.01,.008)])
    v,f,w=ag(L,names,.0085,oy,sig=.03,mer=hd+[0,.1,.1],yar=.45)
    kb=bone(0x75664a,0x1c110a,5)
    def maske(P,Nn):
        o=kb(P,Nn); q=P-hd; kr,_,_=cells(P,.05,84,.8); yp=ss(-.15,.35,fbm(P*15,4,85)+.25*Nn[:,1]); o['c']=mix(o['c'],hx(0x2c2115),yp*.6)*(1-.55*ss(.0022,0,kr))[:,None]; o['mic']=o['mic']-ss(.0022,0,kr)*.0022+fbm(P*70,3,86)*.0016; o['r']=np.clip(np.asarray(o['r'])+.2,0,.95); s_=ss(.0022,0,np.abs(q[:,0]+.004*np.sin(q[:,2]*90)))*ss(.1,.14,q[:,1]); g=np.min([np.linalg.norm((q-c)*[1,1,.8],axis=1) for c in((.062,.112,.1),(-.062,.112,.1))],0); d=ss(.05,.026,g); al=ss(.018,.011,np.abs(np.abs(q[:,0])-.0))*ss(.15,.17,q[:,1])*ss(.13,.05,q[:,2])  # alnında kan izi
        ak=ss(.02,.01,np.abs(np.abs(q[:,0])-.05-.02*(.1-q[:,1])))*ss(.1,.085,q[:,1])*ss(-.03,.03,q[:,1])*ss(.2,.1,q[:,2]); o['mic']=o['mic']-s_*.003; o['c']=o['c']*(1-.6*s_)[:,None]*(1-.82*d)[:,None]; kn=np.clip(np.maximum(al,ak*.85)*(.6+.4*ss(-.2,.1,fbm(P*50,2,81))),0,1); o['c']=mix(o['c'],hx(0x3a0604),kn*.9); o['r']=o['r']*(1-.35*kn); o['cav']=np.clip(np.broadcast_to(np.asarray(o.get('cav',1.),float),len(P))*(1-.5*d),0,1); return o
    B.add('Maske',v,f,'Head',maske,lv=2,dec=.2,uvk=1.6)
    D=[horn(np.array([K(s*(.021+.0035*i),.012+.004*i,.262-.024*i),K(s*(.022+.0035*i),-.006+.004*i,.264-.024*i)]),.0062,4,5,.25,.4) for s in(1,-1) for i in range(5)]
    B.add('MDis',*join(D),'Head',bone(0x8f7c54,0x2a1a0e,6),lv=1,uvk=.4)
    v,f=sphere(K(0,.11,.075),.066,10,7); B.add('Karanlik',v,f,'Head',lambda P,N:dict(c=(.006,.003,.003),r=.8,m=0,cav=.2),lv=1,uvk=.1)
    for q in(1,-1): c=K(q*.056,.112,.112); v,f=sphere(c,.0125,8,6); B.add('Goz',v,f,'Head',eyeglow(c[1],c[0],(1.,.16,.03),(.12,.01,0),.009),lv=1,uvk=.2)
    # boynuz: dal dal, biri kırık; uçlarda kan
    A=[]
    for s in(1,-1):
        Z=lambda x,y,z:K(s*x,y,z); A.append(horn(np.array([Z(.045,.19,.0),Z(.10,.27,-.05),Z(.185,.36,-.07),Z(.225,.48,-.03),Z(.20,.60,.03)][:5 if s>0 else 4]),.031,13,7,.12 if s>0 else .6,.5))
        A+=[horn(np.array([Z(*a),Z(*b),Z(*c)]),r_,6,5,.06,.6) for a,b,c,r_ in(((.09,.255,-.045),(.11,.29,.04),(.10,.36,.10),.019),((.175,.345,-.07),(.25,.40,-.10),(.29,.48,-.12),.019),((.215,.44,-.045),(.23,.47,.04),(.21,.54,.10),.017),((.222,.50,-.02),(.28,.56,-.02),(.31,.64,.0),.016))[:4 if s>0 else 3]]
    kb2=bone(0x6a5337,0x1a0f08,9)
    def boy(P,Nn): o=kb2(P,Nn); q=P-hd; u=ss(.48,.62,q[:,1]+.1*np.abs(q[:,0])); g=ridge(P*np.array([60,14,60]),3,83); o['mic']=o['mic']+(g-.5)*.003; o['c']=mix(o['c']*(.65+.55*g)[:,None],hx(0x9a8a68),u*.5); return o
    B.add('Boynuz',*join(A),'Head',boy,lv=2,uvk=1.1)
    # boynuzdan sarkan kemik ve kızıl ip
    X=[];Y_=[]
    for a in((.185,.36,-.07),(.10,.27,-.05),(-.185,.36,-.07),(-.2,.42,-.05),(.29,.48,-.12)):
        a=K(*a); l=R.uniform(.09,.17); X.append(tube([a,a+[.004,-l*.5,.006],a+[0,-l,0]],[.0032]*3,4)); Y_.append(horn(np.array([a+[0,-l+.005,0],a+[.006,-l-.03,0],a+[0,-l-.062,.004]]),.0085,6,5,.35,.4))
    B.add('Ip',*join(X),'Head',cloth(0x5a100c,0x1c0403,0,3,k=8),lv=1,uvk=.2); B.add('Sus',*join(Y_),'Head',bone(0x8f7f5c,0x2a1a10,8),lv=1,uvk=.3)
    # ---- kuzgun tüyü yaka: iki sıra, uçları kana batmış
    tuy=[];tw=[]; ix={n:i for i,n in enumerate(names)}
    for row,(n_,y0,rx,rz,l0,ac) in enumerate(((24,.115,.155,.105,.30,.95),(17,.15,.115,.085,.22,.6))):
        for i in range(n_):
            t=2*np.pi*(i+.5*row)/n_; d=np.array([np.sin(t),0,np.cos(t)]); on=ss(.55,1,d[2]); b=s3+[d[0]*rx,y0-.05*on+.03*(1-abs(d[2])),d[2]*rz-.015]; l=l0*R.uniform(.8,1.2)*(1-.25*on); u=d*ac+np.array([0,-.55-.35*on,0])+R.normal(0,.08,3); u/=np.linalg.norm(u); yn=np.cross(u,[0,1,0]); yn/=np.linalg.norm(yn)+1e-9; up=np.cross(yn,u); up*=np.sign(up[1]+1e-9); wd=.034*R.uniform(.85,1.2); m=5; vs=[];fs=[]
            for a in range(m):
                q=a/(m-1); w_=wd*np.sin(np.pi*min(1,.12+q*.95))**.6*(1 if q<.99 else .1); c=b+u*l*q+up*(.05*np.sin(q*2.6)-.06*q*q)
                for e in(-1,0,1): vs.append(c+yn*e*w_+up*(.008 if e==0 else 0))
            for a in range(m-1):
                for e in(0,1): fs.append((a*3+e,a*3+e+1,(a+1)*3+e+1,(a+1)*3+e))
            v,f=solid(np.array(vs),fs,.0035,0); tuy.append((v,f)); x=np.zeros((len(v),len(names))); yk=np.clip(abs(d[0])*.55,0,.5); x[:,ix['spine_03']]=1-yk; x[:,ix['clavicle_'+('l' if d[0]>0 else 'r')]]=yk; tw.append(x)
    def kuzgun(P,Nn):
        q=np.linalg.norm((P-s3-[0,.1,0])*[1,1,1.15],axis=1); n=fbm(P*np.array([70,70,70]),3,91); u=ss(.24,.33,q+.03*fbm(P*12,2,92)); s_=ridge(P*np.array([120,40,120]),2,93); c=mix(hx(0x0b0a0d),hx(0x23202a),ss(.3,.8,s_)); c=mix(c,mix(hx(0x5e0d08),hx(0x1f0403),ss(-.2,.4,n)),u*.9); return dict(mic=(s_-.5)*.0016+n*.0006,c=c,r=.46+.2*n-.1*u,m=0,cav=.6+.4*ss(.14,.26,q))
    B.add('Tuy',*join(tuy),np.concatenate(tw),kuzgun,lv=1,uvk=1.4)
    # gerdanlık: parmak kemiği ve diş
    X=[];Y_=[]; t=np.linspace(0,2*np.pi,25); g=np.stack([np.sin(t)*.13,.05-.13*ss(-.2,1,np.cos(t)),np.cos(t)*.11],1)+s3
    for i in range(len(g)):
        if g[i][2]>s3[2]-.02: r0=T0.ray_cast(Vector((g[i][0],g[i][1],1.)),Vector((0,0,-1))); g[i][2]=(r0[0][2] if r0[0] else g[i][2])+.012
    X.append(tube(g,[.006]*25,6)); 
    for i in range(25):
        if g[i][2]>s3[2]+.02: l=R.uniform(.045,.075); Y_.append(horn(np.array([g[i]+[0,.004,.004],g[i]+[R.uniform(-.006,.006),-l*.5,.012],g[i]+[0,-l,.008]]),.0095,7,6,.12,.7))
    B.add('Kordon',*join(X),'spine_03',leather(0x3a1410,8),lv=1,uvk=.3); B.add('Dis',*join(Y_),'spine_03',bone(0xa08e66,0x2a1a10,10),lv=2,dec=.6,uvk=.5)
    # ---- kemer, post etek, post pelerin, sukabağı, kese, kafatası
    A,FF,WW,r=armor(V,F,ws,lambda C:(C[:,1]>py-.02)&(C[:,1]<py+.055)&(np.abs(C[:,0])<.3),.018,.014,8); B.add('Kemer',A,FF,WW,leather(0x2e1b12,5,r),lv=2,dec=.5,uvk=.5); o=mesh(A,FF); T=BVHTree.FromObject(o,bpy.context.evaluated_depsgraph_get()); bpy.data.objects.remove(o)
    A,FF,WW,r=armor(V,F,ws,lambda C:(C[:,1]<py)&(C[:,1]>py-.22)&(np.abs(C[:,0])<.3),.01,.009,6); B.add('Don',A,FF,WW,cloth(0x2c2018,0x0c0705,py-.3,py,k=4),lv=1,dec=.4,uvk=.4)
    for sd,Ls in((1,[.34,.5,.62,.48,.3]),(-1,[.42,.55,.6,.52,.4])): (v,f),w=strips(B,T,py,np.linspace(-.14,.14,5),Ls,sd,.095,.3,.035,8,.35); B.add('Etek'+str(sd),v,f,w,cloth(0x33140e,0x0a0403,py-.62,py,k=6+sd),lv=2,dec=.45,uvk=.8)
    v,f,w=cape(B,s3[1]+.09,s3[1]-.72,.15,.26,s3[2]-.12,s3[2]-.24,11,12,.75,8); post=fur(0x1a120d,0x5b4430,4); B.add('Post',v,f,w,post,lv=2,dec=.4,uvk=1.1); o=mesh(v,f); Np=norms(o); bpy.data.objects.remove(o); k=np.nonzero(Np[:,2]<-.3)[0]; k=R.choice(k,min(46,len(k)),False); v2,f2=tufts(v[k],Np[k],.9,.13,.015,9,4,3); B.add('PostTuy',v2,f2,np.repeat(w[k],12,0)[:len(v2)],post,lv=1,uvk=.5)
    yan=lambda x,y:np.array([x,py+y,(lambda r0:(r0[0][2] if r0[0] else .1))(T.ray_cast(Vector((x,py+.02,1.)),Vector((0,0,-1))))])
    c=yan(.12,-.1)+[.02,0,.045]; v,f,_=lathe(c+[0,.075,0],c-[0,.085,0],[(0,.014),(.12,.013),(.25,.03),(.42,.026),(.7,.052),(.92,.04),(1,.006)],12); B.add('Kabak',v,f,'pelvis',leather(0x6a4a22,31),lv=2,uvk=.4)
    c=yan(-.11,-.09)+[0,0,.05]; B.add('Kelle',*skull(c,.058,-20,8),'pelvis',skullm(np.array([c]),.058),lv=2,dec=.6,uvk=.6)
    for q,b in((1,'l'),(-1,'r')):
        a,bb=h('calf_'+b),h('foot_'+b); v,f,r=lathe(a,bb,[(.35,.062),(.45,.066),(.7,.056),(.9,.05)],12); B.add('Dolak'+b,v,f,'calf_'+b,leather(0x33241a,12+q,r),lv=2,uvk=.4)
        k=[a*(1-t)+bb*t for t in(.4,.62)]; v,f=join([tube([c+[np.sin(x)*.066,.008*np.sin(3*x),np.cos(x)*.066] for x in np.linspace(0,2*np.pi,13)],[.006]*13,5) for c in k]); B.add('Bag'+b,v,f,'calf_'+b,cloth(0x5a100c,0x1c0403,0,3,k=9),lv=1,uvk=.2)
    # ---- asa: burma dal; ucunda pençe içinde atan yürek
    c=h('hand_r')*.42+h('middle_01_r')*.58+np.array([0,-.032,0]); z=lambda *q:c+np.array(q); t=np.linspace(-.92,.80,26); P=np.stack([.016*np.sin(t*6)+.01*np.sin(t*17),.014*np.cos(t*5),t],1)+c; v,f=tube(P,np.interp(t,[-.92,-.3,0,.4,.72,.8],[.013,.019,.0185,.021,.032,.036])*(1+.12*np.sin(t*31)),8,True,.35)
    def dal(P,Nn): n=ridge((P-c)*np.array([40,40,6]),4,61); kn=ss(.18,.0,np.abs(P[:,2]-c[2]))*.7+ss(.6,.8,P[:,2]-c[2])*.8; o_=mix(hx(0x3a2616),hx(0x0e0805),ss(.3,.8,1-n)); return dict(mic=(n-.5)*.006,c=mix(o_,hx(0x2e0504),kn*ss(-.2,.3,fbm(P*20,2,62)+.2)),r=.8-.35*kn,m=0,cav=.55+.45*ss(.2,.6,n))
    B.add('Asa',v,f,'hand_r',dal,lv=2,uvk=1.)
    X=[]; yc=z(0,0,.955)
    for i in range(5): a=i*2*np.pi/5+.3; d=np.array([np.cos(a),np.sin(a),0]); X.append(horn(np.array([z(0,0,.76)+d*.02,yc+d*.095+[0,0,-.075],yc+d*.115+[0,0,.03],yc+d*.055+[0,0,.13+.03*(i%2)]]),.021,12,7,.06,.6))
    B.add('Pence',*join(X),'hand_r',boy,lv=2,dec=.6,uvk=.8)
    v,f=sphere(yc*0,1.,16,11); v=v*np.array([.062,.056,.082])*(1+.16*fbm(v*1.6,2,64))[:,None]; v[:,0]+=.018*np.sin(v[:,2]*20); v=v+yc
    def yurek(P,Nn): d=ss(.7,.95,ridge((P-yc)*26,3,65)); n=fbm(P*30,3,66); return dict(mac=n*.004,mic=d*.003,c=mix(mix(hx(0x5a0a08),hx(0x1c0303),ss(-.2,.4,n)),hx(0x8a3a2a),d*.5),r=.24+.1*n,m=0,cav=.7+.3*ss(-.2,.3,n),e=mix((0,0,0),(1.,.09,.02),np.clip(d*.85+.12,0,1)*.8))
    B.add('Yurek',v,f,'hand_r',yurek,lv=2,dec=.5,uvk=1.1); X=[]
    for a_,b_ in(((.02,.0,.07),(.06,.02,.17)),((-.02,.01,.07),(-.05,.05,.15))): X.append(tube(yc+np.array([(0,0,.04),a_,b_]),[.016,.013,.010],7))
    for i in range(4): a=i*1.7; q=yc+[.05*np.cos(a),-.045-.01*i,-.03+.03*np.sin(a)]; X.append(tube([q,q+[0,0,-.05-.02*i],q+[0,0,-.09-.03*i]],[.005,.003,.0045],5))
    B.add('Damar',*join(X),'hand_r',lambda P,N:dict(mic=fbm(P*90,2,67)*.001,c=hx(0x4a0806)*(.7+.4*fbm(P*40,2,68))[:,None],r=.25,m=0),lv=1,uvk=.4)
    X=[] # asadan sarkan tüyler
    for i in range(5): a=i*1.25; q=z(.03*np.cos(a),-.02,.70-.03*i); d=np.array([.3*np.cos(a),.15*np.sin(a),-1]); X.append(tube([q,q+d*.06,q+d*.13,q+d*(.17+.02*i)],[.004,.016,.015,.002],5,True,0,.2))
    B.add('AsaTuy',*join(X),'hand_r',lambda P,N:dict(mic=ridge(P*90,2,69)*.001,c=mix(hx(0x0b0a0d),hx(0x3a0806),ss(-.1,.3,fbm(P*18,2,70)))[:],r=.5,m=0),lv=1,uvk=.4)
    return B
SHOT=[('Idle',0,(.45,1.,0)),('Attack',.57,(.5,1.,0)),('Idle',0,(-.6,-1.,.1)),('Run',.2,(1.1,1.,0)),('Attack',.4,(.7,1.,0)),('Death',1.,(.5,1.,-.25))]
if __name__=='__main__': run('saman',build,rahipclips,SHOT)
