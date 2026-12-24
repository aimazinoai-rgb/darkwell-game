# Malgor (Doymazlık): asıl ağzı gövdesi. Kaburgaları iki kapak gibi açılır, içinde yuttuğu ruhların ışığı; derisinin altından yüzler bastırır, sırtından yutulmuşların elleri uzanır.
from dort import *
from vorthax import Kend
RUH=(.80,.07,.04); RU2=(1.,.42,.16)
KM=[('pelvis',None,(0,.92,-.12)),('omur1','pelvis',(0,1.12,-.10)),('omur2','omur1',(0,1.42,-.02)),('neck','omur2',(0,1.60,.16)),('head','neck',(0,1.65,.42)),('jaw','head',(0,1.61,.46)),('belly','omur1',(0,1.12,.06)),('kapak_L','belly',(.235,1.18,.11)),('kapak_R','belly',(-.235,1.18,.11)),
 ('kol_a','omur2',(.10,1.68,-.18)),('kola_a','kol_a',(.24,2.00,-.30)),('kol_b','omur2',(-.12,1.68,-.16)),('kola_b','kol_b',(-.20,2.08,-.18)),('kol_c','omur2',(.0,1.62,-.26)),('kola_c','kol_c',(-.04,1.90,-.50))]
for s_,k_ in(('_L',1),('_R',-1)):
    KM+=[(n+s_,(p if p in('omur2','pelvis') else p+s_),(x*k_,y,z)) for n,p,(x,y,z) in(('kol1','omur2',(.33,1.52,.06)),('kol2','kol1',(.60,1.06,-.04)),('el_foot','kol2',(.62,.44,.24)),('parmak','el_foot',(.62,.31,.31)),('leg_upper','pelvis',(.16,.90,-.12)),('leg_lower','leg_upper',(.27,.53,.08)),('leg_foot','leg_lower',(.25,.13,-.12)))]
YUZ=[]
def yuz(b,c,yon,s,yaw=0.): # derinin altından bastıran yüz: şişkinlik + göz ve ağız çukuru
    c=np.array(c,float); z=np.array(yon,float); z/=np.linalg.norm(z); x=np.cross([0,1,.01],z); x/=np.linalg.norm(x); y=np.cross(z,x); M=np.stack([x,y,z],1); YUZ.append((c,M,s)); q=lambda f:(lambda P:f((P-c)@M/s)*s)
    e=lambda cc,r,k:(b,q(elp(b,cc,r,k)[1]),k*s); return [e((0,0,0),(.092,.125,.07),.05),e((0,.0,.066),(.016,.04,.02),.03)]+[e((q_*.05,-.02,.045),(.022,.02,.018),.03) for q_ in(1,-1)],[e((q_*.037,.030,.072),(.021,.016,.026),.018) for q_ in(1,-1)]+[e((0,-.062,.062),(.026,.036,.03),.018)]
def deri(P,N):
    """gerilmiş, damarlı ceset derisi; ağzın çevresinde kan"""
    o=flesh(0x5f5a4c,0x2c1a1a,.4,31)(P,N); x,y,z=P.T; n=fbm(P*4,3,32); v=ss(.010,0,np.abs(fbm(P*6.5,4,33))); kr=ridge(P*np.array([20,9,20]),3,34); o['mac']=v*.004+(kr-.5)*.005; o['mic']=np.asarray(o['mic'])+fbm(P*110,2,35)*.0009
    c=o['c']*(.70+.45*ss(.2,.8,kr))[:,None]; c=mix(c,hx(0x32101c),v*.9); c=mix(c,hx(0x33231f),ss(-.1,.35,n)*.7); c=mix(c,hx(0x2c181c),ss(.05,.4,fbm(P*2.2,3,30))*.6); uc=np.maximum(ss(.62,.20,y)*ss(.42,.55,np.abs(x)),ss(.30,.05,y)); c=mix(c,hx(0x1c1216),uc*.85); uk=ss(1.82,2.25,y); c=mix(c,hx(0x2a1a20),uk*.7)
    for cc,M,s_ in YUZ:
        a=(P-cc)@M/s_; on=ss(-.01,.03,a[:,2])*(np.abs(a[:,0])<.12)*(np.abs(a[:,1])<.17); gz=np.maximum(*[ss(1.25,.55,np.hypot((a[:,0]-k*.037)/.024,(a[:,1]-.030-.12*np.abs(a[:,0]))/.017)) for k in(1,-1)]); ag_=ss(1.2,.6,np.hypot(a[:,0]/.027,(a[:,1]+.064)/.040)); ks=ss(1.3,.8,np.hypot((np.abs(a[:,0])-.036)/.032,(a[:,1]-.056)/.012)); g=np.maximum(gz,ag_)*on; o['mac']=o['mac']-.016*g+.006*ks*on; c=mix(c,hx(0x12070a),g*.94); c=c*(1+.22*ks*on+.10*ss(.11,.05,np.hypot(a[:,0],a[:,1]))*on)[:,None]
    q=(P-[0,1.18,.30])/[.15,.33,.24]; l=np.linalg.norm(q,axis=1); ic=ss(1.10,.98,l)*ss(.16,.20,z+.0*x)*0+ss(1.12,1.0,l); kan=ss(1.75,1.05,l+.35*fbm(P*np.array([9,3,9]),3,36))*(z>0); c=mix(c,hx(0x4a0a0c),kan*.8*(1-ic)); d,_,_=cells(P,.035,37,.6); c=mix(c,mix(hx(0x3c0a0a),hx(0x100304),ss(-.2,.3,fbm(P*14,3,38))),ic)
    o['c']=c; o['r']=np.clip(np.asarray(o['r'])*(1-kan*.4)-.25*ic,.25,.9); o['mic']=o['mic']+ic*ss(.006,0,d)*.004; o['e']=mix((0,0,0),mix(RUH,RU2,ss(.16,.06,z)),ic*ss(.30,.10,z)*(.22+1.1*ss(.06,.0,np.abs(fbm(P*np.array([9,4,9]),3,39))))); return o
def build():
    r=Kend(KM); B=Dort('malgor',r.n,r.W,r); B.r=r; B.gain=1.3; B.camH=2.7; R=np.random.default_rng(5)
    L=[elp('pelvis',(0,.92,-.12),(.20,.16,.17),.07),elp('omur1',(0,1.12,-.10),(.24,.25,.20),.08),elp('belly',(0,1.12,.08),(.285,.31,.235),.08),elp('omur2',(0,1.44,-.02),(.32,.23,.24),.09),elp('omur2',(0,1.60,-.13),(.25,.17,.19),.08),kap('neck',(0,1.58,.10),(0,1.645,.40),.105,.070,.07)]
    L+=ay([elp('omur2',(.29,1.53,.05),(.15,.13,.14),.07),kap('kol1_L',(.34,1.50,.06),(.60,1.06,-.04),.098,.066,.05),elp('kol1_L',(.45,1.30,.03),(.085,.14,.09),.05),kap('kol2_L',(.60,1.07,-.04),(.62,.46,.23),.078,.048,.04),elp('kol2_L',(.605,.90,.02),(.075,.15,.08),.05),elp('kol2_L',(.61,1.07,-.09),(.04,.06,.05),.03),elp('el_foot_L',(.62,.38,.27),(.075,.085,.055),.04),
        elp('leg_upper_L',(.18,.82,-.08),(.12,.17,.14),.06),kap('leg_upper_L',(.19,.80,-.08),(.27,.53,.08),.105,.068,.05),kap('leg_lower_L',(.27,.53,.07),(.25,.15,-.11),.066,.042,.04),elp('leg_lower_L',(.265,.38,-.05),(.052,.10,.065),.04),kap('leg_foot_L',(.25,.10,-.12),(.26,.05,.05),.052,.045,.04),elp('leg_foot_L',(.26,.045,.08),(.075,.04,.07),.03)]
        +[kap('parmak_L',(.62+q,.32,.30),(.62+q*1.9,.17,.40-abs(q)*.6),.026,.021,.02) for q in(-.045,0,.045)]+[kap('el_foot_L',(.56,.38,.27),(.52,.26,.36),.024,.019,.02)]+[kap('leg_foot_L',(.26+q,.045,.10),(.26+q*1.5,.03,.18-abs(q)*.4),.026,.02,.015) for q in(-.045,0,.045)])
    oy=[elp('belly',(0,1.18,.30),(.15,.33,.24),.03)]
    for b,c,yn,s in(('omur2',(.31,1.60,.13),(.6,.55,.6),1.35),('omur2',(-.13,1.74,-.08),(-.35,.85,.25),1.35),('omur1',(-.24,1.18,-.16),(-.85,.1,-.5),1.45),('leg_upper_R',(-.25,.76,.03),(-.6,.1,.8),1.),('omur2',(.17,1.52,-.24),(.45,.3,-.85),1.45)): a,o_=yuz(b,c,yn,s); L+=a; oy+=o_
    V,F,w=ag(L,B.names,.0165,oy,mer=(0,1.1,0),yar=1.3); B.add('Govde',V,F,w,deri,lv=2,dec=.24,uvk=1.7)
    # sırttan uzanan yutulmuş eller
    L=[]
    for k,(a,b,c) in dict(a=((.09,1.64,-.15),(.24,2.0,-.30),(.17,2.30,-.20)),b=((-.11,1.64,-.13),(-.20,2.08,-.18),(-.33,2.36,-.02)),c=((0,1.58,-.23),(-.04,1.90,-.50),(.06,2.16,-.62))).items():
        a,b,c=map(np.array,(a,b,c)); d=(c-b)/np.linalg.norm(c-b); y_=np.cross(d,[0,0,1.]); y_/=np.linalg.norm(y_); L+=[kap('kol_'+k,a,b,.052,.034,.04),kap('kola_'+k,b,c,.036,.023,.03),elp('kola_'+k,c+d*.035,(.036,.045,.032),.02)]+[kap('kola_'+k,c+d*.05+y_*q,c+d*(.15-abs(q)*.6)+y_*q*2.1+np.array([0,-.02,.035]),.0135,.0095,.012) for q in(-.027,-.009,.009,.027)]+[kap('kola_'+k,c+d*.02+y_*.03,c+d*.07+y_*.075,.013,.0095,.012)]
    v,f,we=ag(L,B.names,.0105,mer=(0,2.,-.25),yar=.7,sig=.02); B.add('Eller',v,f,we,deri,lv=1,dec=.3,uvk=.9)
    # ---- küçük, kör, ağzı dikili baş: asıl ağız aşağıda
    h=lambda x,y,z:(x,1.66+y,.47+z); H=[elp('head',h(0,.02,-.01),(.095,.10,.115),.04),elp('head',h(0,-.035,.06),(.062,.06,.07),.04),kap('neck',(0,1.62,.30),(0,1.655,.42),.08,.076,.05)]+ay([kap('head',h(.02,.055,.085),h(.075,.045,.05),.02,.018,.025),kap('head',h(.07,-.01,.06),h(.05,-.075,.07),.02,.016,.03)]); oy=ay([elp('head',h(.036,.022,.098),(.022,.017,.03),.014)])+[elp('head',h(0,-.012,.128),(.012,.016,.02),.01)]
    v,f,wh=ag(H,B.names,.0085,oy,sig=.02,mer=(0,1.65,.45),yar=.45)
    def bas(P,Nn): o=deri(P,Nn); q=P-np.array([0,1.66,.47]); x=np.abs(q[:,0]); m=ss(.006,.002,np.abs(q[:,1]+.060+.10*x*x))*ss(.055,.045,x)*(q[:,2]>.05); ey=ss(.03,.012,np.linalg.norm((np.stack([x,q[:,1],q[:,2]],1)-[.036,.022,.095])*[1,1.2,.6],axis=1)); o['mac']=o['mac']*.5-m*.004; o['c']=mix(o['c'],hx(0x14060a),np.maximum(m,ey*.9)); o['e']=0*o['c']; return o
    B.add('Kafa',v,f,wh,bas,lv=2,dec=.3,uvk=1.1)
    for s in(1,-1): v,f=sphere((s*.036,1.683,.553),.0115,8,6); B.add('Goz'+'lr'[s<0],v,f,'head',eyeglow(1.683,.036,(1.,.25,.12),(.35,.03,.02),.007),lv=1,uvk=.6)
    X=[tube([(x,1.60+.022*q+.004*np.sin(x*90),.567-1.7*x*x+.004*(1-q*q)) for q in(-1.3,-.4,.4,1.3)],[.0045]*4,5,False,0,1.) for x in np.linspace(-.042,.042,7)]; v,f=join(X); B.add('Dikis',v,f,'head',leather(0x1c1210,9),lv=1,uvk=.25)
    # ---- gövde kapakları: içi çiğ et, kenarı kaburga diş
    pr=lambda y:np.sqrt(np.maximum(.02,1-((y-1.17)/.43)**2))
    kb=bone(0xa08a64,0x33180f,5)
    def kapak(P,Nn):
        o=deri(P,Nn); q=np.stack([P[:,0],0*P[:,1],P[:,2]-.06],1); ic=ss(.1,-.2,(Nn*q).sum(1)/np.linalg.norm(q,axis=1)); th=np.arctan2(np.abs(P[:,0]),P[:,2]-.06); ke=ss(.42,.12,th); et=np.maximum(ic,ke*.85); o['c']=mix(o['c'],mix(hx(0x4a0e0e),hx(0x180405),ss(-.2,.3,fbm(P*np.array([22,6,22]),3,41))),et); o['r']=np.asarray(o['r'])*(1-et)+.55*et; o['e']=mix((0,0,0),RUH,ic*.10); kaburga=ss(.45,.95,np.cos((P[:,1]-.86)/.083*2*np.pi*.5)**2)*(1-ic); o['mac']=o['mac']+kaburga*.012; o['c']=o['c']*(.72+.36*kaburga)[:,None]; return o
    for s,sd in((1,'_L'),(-1,'_R')):
        n,m=13,19; V_=[];F_=[]
        for i in range(m):
            y=.80+.74*i/(m-1); p_=pr(y)
            for k in range(n): g=k/(n-1); th=.05+.05*np.sin(i*2.4+(s>0))+1.35*g; V_.append((s*np.sin(th)*(.275*p_+.02),y,.06+np.cos(th)*(.285*p_+.035)))
        for i in range(m-1):
            for k in range(n-1): a=i*n+k; F_.append((a,a+1,a+n+1,a+n)[::s])
        v,f=solid(np.array(V_),F_,.030,-1); th=np.arctan2(np.abs(v[:,0]),v[:,2]-.06); t=ss(1.35,.75,th)[:,None]; B.add('Kapak'+sd,v,f,B.w(len(v),'kapak'+sd)*t+B.w(len(v),'belly')*(1-t),kapak,lv=2,dec=.5,uvk=1.)
        X=[]
        for i in range(8):
            y=.875+.083*i+(.04 if s>0 else 0); p_=pr(y); q=lambda th,e=0.:np.array([s*np.sin(th)*(.275*p_+.02+e),y,.06+np.cos(th)*(.285*p_+.035+e)]); l=.75+.35*np.sin((i+.5)/8*np.pi); X+=[horn(np.array([q(.62,.0),q(.30,.028),q(.02,.03)+[0,-.012,0],q(-.34*l,.004)+[0,-.04,.0]]),.023,9,7,.06,.72)]
        v,f=join(X); B.add('Dis'+sd,v,f,'kapak'+sd,kb,lv=2,dec=.6,uvk=.9)
    # dil: karanlıkta kıvrılan
    v,f=tube([(0,.98,.12),(.01,.99,.20),(-.015,1.06,.27),(.01,1.14,.27),(0,1.19,.24)],[.055,.05,.04,.026,.008],9,True,0,.6); B.add('Dil',v,f,'belly',lambda P,Nn:dict(mic=fbm(P*90,2,9)*.0016,c=hx(0x4e1014)*(.7+.5*ss(-.2,.3,fbm(P*24,2,8)))[:,None],r=.3,m=0,e=mix((0,0,0),RUH,0*P[:,0]+.06)),lv=1,uvk=.4)
    X=[];Xw=[]
    for s,sd in((1,'_L'),(-1,'_R')):
        for q in(-.045,0,.045): p=np.array([s*(.62+q*1.95),.165,.405-abs(q)*.6]); v,f=horn([p,p+[s*q*.4,-.07,.06],p+[s*q*.5,-.155,.045]],.024,9,7,.06,.7); X.append((v,f)); Xw.append(B.w(len(v),'parmak'+sd))
        p=np.array([s*.52,.255,.365]); v,f=horn([p,p+[-s*.02,-.05,.04],p+[-s*.03,-.11,.04]],.02,7,6,.06,.7); X.append((v,f)); Xw.append(B.w(len(v),'el_foot'+sd))
        for q in(-.045,0,.045): p=np.array([s*(.26+q*1.55),.032,.185-abs(q)*.4]); v,f=horn([p,p+[0,.008,.03],p+[0,-.026,.06]],.016,6,6,.06,.7); X.append((v,f)); Xw.append(B.w(len(v),'leg_foot'+sd))
    v,f=join(X); B.add('Pence',v,f,np.concatenate(Xw),bone(0x4a3a30,0x120a08,3),lv=1,uvk=.7)
    o=mesh(V,F); N=norms(o); bpy.data.objects.remove(o); X=[];Xw=[] # omurga dikenleri
    for i,yy in enumerate(np.linspace(1.0,1.74,8)):
        c_=np.nonzero((np.abs(V[:,0])<.03)&(np.abs(V[:,1]-yy)<.03)&(V[:,2]<.02))[0]
        if not len(c_): continue
        k=c_[np.argmin(V[c_,2])]; p=V[k]; l=.10+.05*np.sin(i/7*np.pi); v,f=horn([p-N[k]*.03,p+N[k]*l*.6,p+N[k]*l+[0,-.03,0]],.026,8,7,.08,.6); X.append((v,f)); Xw.append(np.repeat(w[k][None],len(v),0))
    v,f=join(X); B.add('Omur',v,f,np.concatenate(Xw),bone(0xa8957a,0x3a1c14,6),lv=1,uvk=.4); return B
def clips(B):
    r=B.r; S=np.sin; pi=np.pi; rv=anim.rv; E=lambda v:rv((0,1,0),v[1])@rv((1,0,0),v[0])@rv((0,0,1),v[2]); Z=np.zeros(3)
    def poz(K):
        L={b:np.eye(3) for b in r.n}; pp=r.X['pelvis']+np.asarray(K.get('hip',Z),float)
        for b,v in K.items():
            if b in L: L[b]=E(np.asarray(v,float))
        a=float(K.get('ac',0)); L['kapak_L']=rv((0,1,0),a); L['kapak_R']=rv((0,1,0),-a)
        for sd,k in(('_L',1),('_R',-1)):
            for ks,(u,al,ay_) in dict(H=('kol1','kol2','el_foot'),F=('leg_upper','leg_lower','leg_foot')).items():
                v=np.asarray(K.get(ks+sd[1],(0,)*6),float); X=r.X[ay_+sd]+v[:3]; r.bas(L,pp,u+sd,al+sd,ay_+sd,X,E(v[3:]))
            L['parmak'+sd]=rv((1,0,0),float(K.get('pr'+sd,0)))
        return L,pp
    vz=lambda k:6 if k in('HL','HR','FL','FR') else (() if k in('ac','pr_L','pr_R') else 3)
    def kar(a,b,t): return {k:(1-t)*np.asarray(a.get(k,np.zeros(vz(k))),float)+t*np.asarray(b.get(k,np.zeros(vz(k))),float) for k in set(a)|set(b)}
    def art(a,b): return {k:np.asarray(a.get(k,np.zeros(vz(k))),float)+np.asarray(b.get(k,np.zeros(vz(k))),float) for k in set(a)|set(b)}
    EZ={'out':lambda t:1-(1-t)**2.4,'in':lambda t:t**2.2,'lin':lambda t:t,None:lambda t:t*t*(3-2*t)}
    def anah(KS,t):
        for (t0,a,*_),(t1,b,*e) in zip(KS,KS[1:]):
            if t<=t1: return kar(a,b,EZ[e[0] if e else None](np.clip((t-t0)/(t1-t0+1e-9),0,1)))
        return dict(KS[-1][1])
    # sırttaki eller hep kıpırdar: yakalamak ister gibi
    el=lambda t,g=1.:dict(kol_a=(7*g*S(t*1.1),5*S(t*.9),6*g*S(t*1.3+1)),kola_a=(16*g*S(t*1.3+.8),0,12*g*S(t*1.1)),kol_b=(6*g*S(t*1.2+2),0,-7*g*S(t*1.+.4)),kola_b=(18*g*S(t*1.4+2.6),0,-10*g*S(t*1.2)),kol_c=(8*g*S(t*.9+4),6*g*S(t*1.1),0),kola_c=(20*g*S(t*1.2+4.7),8*g*S(t*.8),0))
    ST=dict(hip=(0,-.03,0),omur1=(4,0,0),neck=(6,0,0),head=(-8,0,0),ac=3)
    def bas(n,d,KS,tit=None,fps=30,g=1.): N_=max(1,round(d/1.1)); C.append(r.kur(n,d,lambda t:poz(art(art(anah(KS,t),el(2*pi*t*N_/1.,g)),tit(t) if tit else {})),fps))
    C=[r.kur('Idle',3.6,lambda t:poz(art(art(ST,dict(kol_a=(7*S(2*pi*t),0,6*S(2*pi*t+1)),kola_a=(18*S(4*pi*t+.8),0,10*S(2*pi*t)),kol_b=(6*S(2*pi*t+2),0,-7*S(2*pi*t+.4)),kola_b=(18*S(4*pi*t+2.6),0,-10*S(2*pi*t)),kol_c=(8*S(2*pi*t+4),6*S(2*pi*t),0),kola_c=(20*S(4*pi*t+4.7),8*S(2*pi*t),0))),
        dict(hip=(.012*S(2*pi*t),-.016*S(4*pi*t),0),omur1=(2*S(4*pi*t),2*S(2*pi*t),0),omur2=(2.5*S(4*pi*t-.4),0,1.5*S(2*pi*t)),neck=(-3*S(4*pi*t),9*S(2*pi*t),0),head=(-2*S(4*pi*t),7*S(2*pi*t-.5),6*S(2*pi*t+.6)),ac=5+5*S(4*pi*t-.3),HL=(0,.012*max(0,S(2*pi*t)),0,0,0,0)))),20)]
    def yur(boy,bs,ark,faz,hop,ek):
        def f(t):
            w=2*pi*t; q=2*pi*t; K=art(ek,dict(kol_a=(9*S(q),0,8*S(q+1)),kola_a=(16*S(q+.8),0,0),kol_b=(9*S(q+2),0,-8*S(q)),kola_b=(16*S(q+3),0,0),kol_c=(9*S(q+4),0,0),kola_c=(16*S(q+5),0,0))); K=art(K,dict(hip=(.02*S(w),-.02-hop*abs(S(w+.5)),0),omur1=(1.5*S(2*w),7*S(w),3*S(w)),omur2=(2*S(2*w-.5),-9*S(w),-4*S(w)),neck=(3*S(2*w),4*S(w),0),head=(-3*S(2*w),0,3*S(w)),ac=4+4*S(2*w)))
            for k,(o,b_) in faz.items():
                p=(t-o)%1; el_=k[0]=='H'; tl=(22 if el_ else 34)
                if p<bs: d=(0,0,b_+boy*(.5-p/bs),12*ss(.78,1,p/bs),0,0)
                else: u=(p-bs)/(1-bs); d=(0,ark*(1.35 if el_ else 1.)*S(pi*u)**.9,b_+boy*(-.5+u*u*(3-2*u)),12+tl*S(pi*min(1,u*1.2))-12*ss(.5,1,u),0,0)
                K[k]=np.array(d,float)
                if el_: K['pr_'+k[1]]=22*S(pi*np.clip((p-bs)/(1-bs),0,1))
            return poz(K)
        return f
    C+=[r.kur('Walk',1.5,yur(.52,.62,.12,dict(FL=(0,0),HR=(.10,.02),FR=(.5,0),HL=(.60,.02)),.01,ST),30),r.kur('Run',.76,yur(.80,.46,.17,dict(FL=(0,0),HR=(.05,.10),FR=(.5,0),HL=(.55,.10)),.05,dict(hip=(0,-.10,.02),omur1=(14,0,0),omur2=(8,0,0),neck=(-12,0,0),head=(-14,0,0))),30)]
    # pençe: kolu geriye kurar, gövdeyle süpürür
    def kur_(s): k=1 if s=='L' else -1; return {**dict(hip=(-.03*k,-.05,-.09),omur1=(-4,-16*k*-1,0),omur2=(-8,-24*k*-1,8*k),neck=(4,18*-k,0),head=(-4,12*-k,0),ac=12),'H'+s:(.30*k,.86,-.12,-70,40*k,0),'pr_'+s:-28}
    def vur_(s): k=1 if s=='L' else -1; return {**dict(hip=(.05*k,-.15,.17),omur1=(12,18*-k,0),omur2=(12,30*-k,-8*k),neck=(-10,-22*-k,0),head=(-12,-14*-k,0),ac=22),'H'+s:(-.72*k,.16,.62,20,-60*k,0),'pr_'+s:26,'F'+('R' if s=='L' else 'L'):(0,0,.18,0,0,0)}
    bas('Attack',1.15,[(0,ST),(.38,kur_('R'),'out'),(.50,art(kur_('R'),dict(omur2=(0,-3,0))),'lin'),(.58,vur_('R'),'in'),(.74,art(vur_('R'),dict(omur1=(3,0,0)))),(1,ST)])
    bas('Pence',2.4,[(0,ST),(.20,kur_('R'),'out'),(.265,art(kur_('R'),dict(omur2=(0,-3,0))),'lin'),(.3125,vur_('R'),'in'),(.40,vur_('R')),(.58,kur_('L'),'out'),(.64,art(kur_('L'),dict(omur2=(0,3,0))),'lin'),(.6875,vur_('L'),'in'),(.80,art(vur_('L'),dict(omur1=(3,0,0)))),(1,ST)])
    # çekim: dimdik doğrulur, kapaklar ardına kadar açılır, titreyerek içine çeker; sonunda kapanır
    A0=dict(hip=(0,-.10,-.04),omur1=(16,0,0),omur2=(16,0,0),neck=(14,0,0),head=(10,0,0),ac=0,HL=(-.10,.10,.02,0,0,0),HR=(.10,.10,.02,0,0,0)); AG=dict(hip=(0,.03,.03),omur1=(-16,0,0),omur2=(-16,0,0),neck=(-8,0,0),head=(-26,0,0),ac=96,HL=(.34,.62,.10,-30,30,0),HR=(-.34,.62,.10,-30,-30,0),pr_L=-24,pr_R=-24,FL=(.06,0,.10,0,0,0),FR=(-.06,0,-.08,0,0,0)); KP=dict(ST,hip=(0,-.10,.05),omur1=(14,0,0),omur2=(12,0,0),ac=0)
    tt=lambda a,b,k=1.:(lambda t:dict(omur2=(1.2*k*S(t*150)*(a<t<b),2*k*S(t*44)*(a<t<b),0),head=(3*k*S(t*130)*(a<t<b),4*k*S(t*40)*(a<t<b),0),ac=5*k*S(t*75)*(a<t<b),neck=(1.5*k*S(t*170)*(a<t<b),0,0)))
    bas('Cek',3.78,[(0,ST),(.13,A0,'out'),(.21,AG,'in'),(.88,AG),(.915,KP,'in'),(1,ST)],tt(.21,.87),30,1.8)
    # kusma: şişer, geri kaykılır, sonra gövdeyi öne kırıp boşaltır
    K1=dict(hip=(0,.0,-.12),omur1=(-18,0,0),omur2=(-14,0,0),neck=(-6,0,0),head=(-20,0,0),ac=6,HL=(-.24,.50,.10,-20,-30,0),HR=(.24,.50,.10,-20,30,0)); K2=dict(hip=(0,-.16,.13),omur1=(24,0,0),omur2=(6,0,0),neck=(-14,0,0),head=(-30,0,0),ac=108,HL=(.16,.02,.24,0,20,0),HR=(-.16,.02,.24,0,-20,0),FL=(.04,0,.14,0,0,0),FR=(-.04,0,-.10,0,0,0))
    bas('Kus',2.86,[(0,ST),(.30,K1,'out'),(.385,art(K1,dict(ac=8,omur1=(-3,0,0))),'lin'),(.42,K2,'in'),(.80,K2),(1,ST)],lambda t:art(tt(.42,.80,1.3)(t),dict(ac=4*S(t*90)*(.05<t<.38))),30,1.5)
    # gölge: iki eliyle yere abanır, gölgeleri söküp çıkarır
    G1=dict(hip=(0,.0,-.06),omur1=(-10,0,0),omur2=(-12,0,0),neck=(-4,0,0),head=(-10,0,0),ac=10,HL=(-.10,1.05,.16,-80,0,0),HR=(.10,1.05,.16,-80,0,0)); G2=dict(hip=(0,-.22,.10),omur1=(26,0,0),omur2=(20,0,0),neck=(-22,0,0),head=(-20,0,0),ac=30,HL=(-.20,-.12,.40,0,0,0),HR=(.20,-.12,.40,0,0,0),pr_L=20,pr_R=20)
    bas('Golge',1.7,[(0,ST),(.30,G1,'out'),(.38,art(G1,dict(omur1=(-3,0,0))),'lin'),(.47,G2,'in'),(.72,art(G2,dict(hip=(0,.02,0)))),(1,ST)]); C.append(dict(C[-1],name='Slam'))
    RO=dict(AG,ac=70,hip=(0,-.02,.08)); bas('Roar',2.2,[(0,ST),(.24,A0,'out'),(.38,RO,'in'),(.80,RO),(1,ST)],tt(.38,.80),30,1.6)
    # boğulma: iki eli kapağın arasında, öğürerek sendeler
    B1=dict(hip=(0,-.20,-.02),omur1=(22,0,0),omur2=(20,0,0),neck=(16,0,0),head=(18,0,0),ac=26,HL=(-.42,.62,.10,-60,-70,0),HR=(.42,.62,.10,-60,70,0),pr_L=34,pr_R=34,FL=(.05,0,.10,0,0,0),FR=(-.05,0,-.06,0,0,0)); B2=dict(B1,hip=(.04,-.13,-.07),omur1=(-4,0,5),omur2=(-10,0,6),neck=(-14,0,0),head=(-30,10,0),ac=52)
    bas('Bogul',4.6,[(0,ST),(.06,B2,'out'),(.15,B1,'in'),(.30,B2),(.40,B1,'in'),(.55,art(B2,dict(hip=(-.08,0,0),omur1=(0,0,-10)))),(.66,B1,'in'),(.88,art(B1,dict(hip=(0,-.05,0)))),(1,ST)],lambda t:dict(ac=7*S(t*70)*(.05<t<.9),head=(3*S(t*90)*(.05<t<.8),0,0)),24,2.2)
    bas('Hit',.5,[(0,ST),(.22,art(ST,dict(hip=(0,-.05,-.08),omur1=(-10,9,0),omur2=(-10,10,4),neck=(12,-10,0),head=(-12,0,8),ac=22)),'out'),(1,ST)])
    O1=dict(AG,omur1=(-20,8,0),ac=110); O2=dict(hip=(0,-.36,-.02),omur1=(26,0,4),omur2=(18,0,4),neck=(20,0,0),head=(16,0,0),ac=60,HL=(.04,-.14,.10,0,0,0),HR=(-.04,-.14,.10,0,0,0),FL=(.08,0,-.10,40,0,0),FR=(-.08,0,-.14,40,0,0)); O3=dict(hip=(.18,-.60,.10),pelvis=(30,-14,-46),omur1=(16,0,-10),omur2=(14,-8,-8),neck=(16,0,-10),head=(20,0,-24),ac=84,HL=(.42,-.26,.36,60,40,0),HR=(.10,-.24,.62,60,-20,0),FL=(.24,-.02,-.02,60,0,-30),FR=(.06,.02,-.30,60,0,-30))
    N_=3; C.append(r.kur('Death',3.4,lambda t:poz(art(art(anah([(0,ST),(.14,O1,'out'),(.34,O1),(.50,O2,'in'),(.60,O2),(.78,O3,'in'),(.83,art(O3,dict(hip=(0,.025,0))),'out'),(.88,O3,'in'),(1,art(O3,dict(neck=(4,0,0),ac=-24)))],t),el(2*pi*t*4,2.2*float(1-ss(.5,.95,t)))),dict(kol_a=(46*ss(.55,.95,t),0,-20*ss(.55,.95,t)),kol_b=(52*ss(.6,1,t),0,16*ss(.6,1,t)),kol_c=(-40*ss(.5,.9,t),0,0)))),24)); return {c['name']:c for c in C}
if __name__=='__main__': run('malgor',build,clips,[('Idle',0,(.5,1.0,0)),('Attack',.58,(.6,1.0,0)),('Idle',.4,(-.6,-1.,.1)),('Cek',.5,(.35,1.0,0)),('Kus',.6,(.8,1.0,0)),('Golge',.5,(.7,1.0,.0)),('Death',1.,(.5,1.,.05)),('Bogul',.4,(.4,1.,0)),('Walk',.2,(1.57,1.,0))])
