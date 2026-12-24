# Vorthax (Kibir): kendine sunulan altını eritip göğsüne ve boynuz tacına dökmüş yaşlı ejder. İskelet de bizim: üç parmaklı katlanan kanat, uzun boyun.
from dort import *
KOR=(1.,.30,.04)
KEMIK=[('pelvis',None,(0,.80,-.32)),('spine1','pelvis',(0,.83,-.05)),('chest','spine1',(0,.87,.24)),('neck1','chest',(0,.98,.46)),('neck2','neck1',(0,1.17,.63)),('neck3','neck2',(0,1.39,.71)),('neck4','neck3',(0,1.58,.77)),('head','neck4',(0,1.72,.90)),('jaw_lower','head',(0,1.675,.98)),
 ('tail1','pelvis',(0,.80,-.50)),('tail2','tail1',(0,.70,-.82)),('tail3','tail2',(0,.60,-1.13)),('tail4','tail3',(0,.53,-1.44)),('tail5','tail4',(0,.50,-1.74))]
for s_,k_ in(('_L',1),('_R',-1)):
    KEMIK+=[(n+s_,(p+s_ if p not in('chest','pelvis') else p),(x*k_,y,z)) for n,p,(x,y,z) in(('leg_front_upper','chest',(.22,.80,.31)),('leg_front_lower','leg_front_upper',(.29,.46,.20)),('leg_front_foot','leg_front_lower',(.285,.14,.33)),('leg_back_upper','pelvis',(.19,.74,-.30)),('leg_back_lower','leg_back_upper',(.27,.46,-.10)),('leg_back_foot','leg_back_lower',(.265,.25,-.42)),
        ('wing_1','chest',(.13,1.02,.20)),('wing_2','wing_1',(.55,1.42,.02)),('wing_a','wing_2',(1.02,1.62,.25)),('wing_b','wing_2',(1.02,1.62,.25)),('wing_c','wing_2',(1.02,1.62,.25)))]
UC={'wing_a':(2.02,1.86,.02),'wing_b':(1.86,1.36,-.62),'wing_c':(1.34,1.0,-.98)}; BIL=np.array((1.02,1.62,.25)); DIR=np.array((.55,1.42,.02)); OMZ=np.array((.13,1.02,.20)); BOG=np.array((.17,.92,-.42))
class Kend(Isk):
    """sıfırdan iskelet: bağ duruşunda bütün dönüşler birim (yerel eksen = dünya ekseni)"""
    def __init__(s,K):
        s.n=[k[0] for k in K]; s.par={k[0]:k[1] for k in K if k[1]}; s.W={}; X={k[0]:np.array(k[2],float) for k in K}
        for n in s.n: w=np.eye(4); w[:3,3]=X[n]; s.W[n]=w
        s.R0={n:np.eye(3) for n in s.n}; s.Q={n:np.eye(3) for n in s.n}; s.order=list(s.n); s.pR=np.eye(3); s.L={n:X[n]-(X[s.par[n]] if n in s.par else 0) for n in s.n}; s.X=X
def altin(P,k=90): # erimiş altın: akıntı, donmuş damla, aşınmış kenar
    n=fbm(P*np.array([26,9,26]),4,k); c=mix(hx(0x5e3c12),hx(0xae7626),ss(-.25,.35,n)); return c,n
def pul(P,N):
    """bronz-kül pul; karın/boğaz önünde altın kaplı levhalar, aralarından kor"""
    x,y,z=np.abs(P[:,0]),P[:,1],P[:,2]; o=flesh(0x5c493c,0x231a15,.2,61)(P,N); d,_,_=cells(P,.062,62,.45,(1,1,.75)); d2,_,_=cells(P,.024,63,.45); iri=ss(0,.018,d); ufak=ss(0,.007,d2); kr=ridge(P*np.array([16,12,16]),3,64); u=N[:,1]; n=fbm(P*3,3,65)
    o['mac']=iri*.011+(kr-.5)*.004; o['mic']=np.asarray(o['mic'])+ufak*.0024+fbm(P*120,2,66)*.0008
    c=o['c']*(.78+.36*ss(.2,.8,kr))[:,None]*(.62+.38*iri)[:,None]; c=mix(c,hx(0x9a8a78),ss(.2,.9,u)*ss(-.3,.3,n)*.22*iri); c=mix(c,hx(0x7c3a22),ss(.1,-.5,u)*.35)
    # karın levhaları: gövdenin altını dolanan açı boyunca bant
    a=np.arctan2(z,-(y-1.25)); on=np.where(z>.42,N[:,2]*.8-N[:,1]*.4,-N[:,1]); lv=ss(.42,.62,on)*ss(.17,.135,x)*(z>-.62)*(z<1.0)*ss(.50,.56,y); g=np.mod(a/.072+.35*(x/.16)**2,1.); ka=ss(.0,.10,g)*ss(1.,.86,g); o['mac']=o['mac']*(1-lv)+lv*(.004+.017*ka*(.6+.4*g)); al,an=altin(P); dok=ss(-.32,-.05,an+.35*ss(.3,1.,z))
    lm=mix(hx(0x6b5038),al,dok); c=mix(c,lm*(.35+.65*ka)[:,None],lv); m=lv*dok*ka*.92; r=np.clip(.66-.12*iri,.3,1)*(1-lv)+lv*(.34+.3*(1-dok)+.12*ss(0,.4,an)); isi=lv*ss(.35,.95,z)*ss(1.75,1.2,y); e=mix((0,0,0),KOR,isi*(1-ka)*.95)
    # omuzdan ve sırttan akan altın
    ak=ss(.20,.40,fbm(P*np.array([13,3.2,13]),3,68)+.35*ss(.90,1.12,y)-.1)*ss(.80,1.0,y)*ss(.85,.45,z)*ss(-.35,-.05,z)*(1-lv); c=mix(c,al,ak); m=np.maximum(m,ak*.92); r=r*(1-ak)+.36*ak; o['mac']=o['mac']*(1-.6*ak)+.006*ak
    o['c']=c; o['m']=m; o['r']=r; o['e']=e; o['cav']=np.clip(np.asarray(o['cav'])*(.5+.5*iri)*(1-lv)+lv*(.35+.65*ka),0,1); return o
def zar(P,N):
    q=P*np.array([np.sign(P[:,0]).mean() or 1,1,1])-BIL; l=np.linalg.norm(q,axis=1); a=np.arctan2(q[:,1],-q[:,2]+.6*q[:,0]); v=np.maximum(ss(.014,0,np.abs(fbm(np.stack([a*3.,l*1.1,a*0],1),4,71))),.7*ss(.010,0,np.abs(fbm(P*7,3,74)))); n=fbm(np.stack([a*7,l*1.6,a*0],1),4,72); uz=ss(.4,1.5,np.abs(P[:,0])); c=mix(hx(0x4c1a10),hx(0x250f0b),ss(-.35,.4,n)*.8); return dict(mac=v*.005,mic=n*.0016,c=c*(.75+.45*v)[:,None],r=1.,m=0,cav=.85,e=mix((0,0,0),(.55,.09,.01),v*uz*.12))
def yaldiz(col,dark,k,bas,son): # boynuz: dibi kemik, ucu altına batmış
    f=bone(col,dark,k)
    def g(P,N): o=f(P,N); q=np.linalg.norm(P-bas,axis=1); t=ss(son-.05,son+.05,q+.05*fbm(P*22,3,83)); al,an=altin(P,84); o['c']=mix(o['c'],al,t); o['m']=.92*t; o['r']=np.asarray(o['r'])*(1-t)+.33*t; return o
    return g
def build():
    r=Kend(KEMIK); B=Dort('vorthax',r.n,r.W,r); B.r=r; B.gain=1.25; B.camH=3.1; R=np.random.default_rng(7)
    L=[elp('chest',(0,.86,.27),(.235,.30,.31),.08),elp('chest',(0,.80,.48),(.15,.2,.13),.09),elp('spine1',(0,.84,-.04),(.19,.21,.27),.08),elp('pelvis',(0,.82,-.32),(.185,.19,.24),.08),kap('spine1',(0,1.04,.22),(0,.97,-.32),.075,.065,.07),
       kap('neck1',(0,.95,.40),(0,1.17,.63),.185,.142,.08),kap('neck2',(0,1.17,.63),(0,1.39,.71),.142,.118,.05),kap('neck3',(0,1.39,.71),(0,1.58,.77),.118,.102,.05),kap('neck4',(0,1.58,.77),(0,1.71,.87),.102,.10,.05),
       kap('tail1',(0,.80,-.46),(0,.70,-.82),.155,.112,.06),kap('tail2',(0,.70,-.82),(0,.60,-1.13),.112,.083,.04),kap('tail3',(0,.60,-1.13),(0,.53,-1.44),.083,.058,.03),kap('tail4',(0,.53,-1.44),(0,.50,-1.74),.058,.037,.03),kap('tail5',(0,.50,-1.74),(0,.52,-2.02),.037,.015,.03)]
    L+=ay([elp('leg_front_upper_L',(.215,.80,.32),(.10,.19,.15),.06),kap('leg_front_upper_L',(.235,.74,.31),(.29,.46,.20),.095,.064,.05),kap('leg_front_lower_L',(.29,.47,.19),(.285,.14,.33),.066,.044,.03),elp('leg_front_lower_L',(.292,.48,.15),(.036,.055,.05),.03),elp('leg_front_foot_L',(.285,.06,.39),(.078,.05,.09),.03),
        elp('leg_back_upper_L',(.195,.74,-.31),(.125,.22,.19),.06),kap('leg_back_upper_L',(.21,.66,-.27),(.27,.46,-.10),.125,.076,.05),kap('leg_back_lower_L',(.27,.46,-.11),(.265,.25,-.42),.074,.042,.03),elp('leg_back_lower_L',(.268,.38,-.24),(.05,.07,.09),.04),kap('leg_back_foot_L',(.265,.26,-.43),(.27,.08,-.32),.046,.04,.03),elp('leg_back_foot_L',(.27,.05,-.25),(.072,.045,.09),.03),
        elp('chest',(.14,1.0,.19),(.11,.11,.17),.07),kap('wing_1_L',tuple(OMZ),tuple(DIR),.076,.046,.05),kap('wing_1_L',(.2,1.05,.1),(.45,1.3,.0),.05,.03,.05),kap('wing_2_L',tuple(DIR),tuple(BIL),.047,.033,.03),elp('wing_2_L',tuple(BIL),(.05,.05,.05),.03)]
        +[kap('leg_front_foot_L',(.285+q,.055,.43),(.285+q*1.55,.035,.53-abs(q)*.5),.031,.023,.018) for q in(-.05,0,.05)]+[kap('leg_back_foot_L',(.27+q,.05,-.21),(.27+q*1.5,.032,-.11-abs(q)*.5),.03,.022,.018) for q in(-.046,0,.046)])
    V,F,w=ag(L,B.names,.0195,mer=(0,.9,-.3),yar=2.); B.add('Govde',V,F,w,pul,lv=2,dec=.24,uvk=1.5)
    # ---- baş: uzun kama gibi, yüksek kaşlı
    b_=lambda x,y,z:(x*1.28,1.72+(y-1.03)*1.28,.90+(z-.6)*1.34); E_=lambda b,c,rr,k:elp(b,b_(*c),tuple(q*1.28 for q in rr),k); K_=lambda b,p,q,r0,r1,k,sx=1.:kap(b,b_(*p),b_(*q),r0*1.28,r1*1.28,k,sx)
    H=[E_('head',(0,1.03,.6),(.105,.092,.125),.05),K_('neck4',(0,.93,.53),(0,1.01,.6),.088,.09,.05),K_('head',(0,1.055,.7),(0,1.02,.95),.066,.044,.05),E_('head',(0,1.028,.955),(.06,.034,.05),.03)]+ay([K_('head',(.055,1.015,.72),(.045,.997,.95),.038,.027,.03),K_('head',(.04,1.12,.70),(.10,1.125,.55),.029,.040,.03),K_('head',(.085,1.02,.68),(.125,.985,.54),.033,.042,.035),K_('head',(.022,1.1,.72),(.022,1.052,.97),.018,.015,.02)])
    oy=ay([E_('head',(.086,1.075,.69),(.03,.022,.032),.012),E_('head',(.028,1.052,1.0),(.011,.009,.017),.006)])+[K_('head',(0,.983,.7),(0,.97,.96),.041,.028,.015)]
    v,f,wh=ag(H,B.names,.0105,oy,sig=.02,mer=(0,1.75,1.1),yar=.6); gz=np.array(b_(.09,1.075,.695))
    def bas(P,N): q=pul(P,N); x=np.abs(P[:,0]); ey=np.exp(-((x-gz[0])**2+(P[:,1]-gz[1])**2+(P[:,2]-gz[2])**2)/.0019); ic=ss(1.68,1.655,P[:,1])*ss(.07,.045,x)*ss(1.0,1.06,P[:,2]); q['mac']=q['mac']*.6; q['c']=mix(mix(q['c'],hx(0x0a0706),ey*.9),hx(0x5a1a0e),ic); q['r']=q['r']*(1-.45*ic); q['m']=q['m']*(1-ic); q['e']=mix((0,0,0),KOR,ic*ss(1.36,1.05,P[:,2])*.7); return q
    B.add('Kafa',v,f,wh,bas,lv=2,dec=.24,uvk=1.6)
    J=[K_('jaw_lower',(0,.925,.70),(0,.905,.95),.045,.034,.03),E_('jaw_lower',(0,.905,.95),(.055,.027,.05),.03)]+ay([K_('jaw_lower',(.085,.965,.66),(.052,.925,.94),.034,.024,.03)]); v,f,wj=ag(J,B.names,.0105,sig=.02,mer=(0,1.65,1.1),yar=.6)
    def cene(P,N): q=pul(P,N); ic=ss(.2,.7,N[:,1])*ss(.078,.05,np.abs(P[:,0])); q['mac']=q['mac']*.5; q['c']=mix(q['c'],hx(0x5a1a0e),ic); q['m']=q['m']*(1-ic); q['e']=mix((0,0,0),KOR,ic*ss(1.34,1.03,P[:,2])*.85); return q
    B.add('Cene',v,f,wj,cene,lv=2,dec=.3,uvk=1.1)
    dis=lambda x,y0,z,l,q,y=-1:horn([b_(x,y0,z),b_(x*1.08,y0+y*l*.55,z+.004),b_(x*1.02,y0+y*l,z-l*.2)],q*1.28,6,6,.05,.8); U=[];A=[]
    for s in(1,-1):
        U+=[dis(s*(.040+.004*i),.995,.985-.045*i,(.078,.045,.055,.04,.035,.03)[i],(.013,.01,.011,.009,.008,.008)[i]) for i in range(6)]; A+=[dis(s*(.037+.005*i),.92,.965-.045*i,(.07,.04,.045,.035,.03)[i],(.012,.009,.01,.008,.008)[i],1) for i in range(5)]
    kd=bone(0xc4b088,0x4a2c16); v,f=join(U); B.add('Dis_u',v,f,'head',kd,lv=1,uvk=.5); v,f=join(A); B.add('Dis_a',v,f,'jaw_lower',kd,lv=1,uvk=.5)
    v,f=tube([b_(0,.95,.68),b_(0,.955,.78),b_(0,.945,.88),b_(0,.95,.96)],[.030,.034,.027,.007],8,True,0,.4); B.add('Dil',v,f,'jaw_lower',lambda P,N:dict(mic=fbm(P*120,2,9)*.0012,c=hx(0x8a2a14)*(.8+.3*fbm(P*30,2,8))[:,None],r=.3,m=0,e=mix((0,0,0),KOR,ss(1.25,1.0,P[:,2])*.8)),lv=1,uvk=.3)
    for s in(1,-1): v,f=sphere((s*.112*1.03,gz[1],gz[2]),.0225,10,7); B.add('Goz'+'lr'[s<0],v,f,'head',eyeglow(gz[1],.115,(1.,.62,.10),(.45,.12,0),.017),lv=1,uvk=.9)
    # boynuz tacı: iki uzun ana, yelpaze gibi açılan yanlar; uçları altına batmış
    X=[]
    for s in(1,-1): X+=[horn([(s*.085,1.84,.88),(s*.15,2.0,.74),(s*.20,2.10,.52),(s*.17,2.28,.36)],.052,14,10,.04,.7),horn([(s*.125,1.80,.84),(s*.24,1.90,.72),(s*.33,2.03,.60)],.036,10,8,.05,.75),horn([(s*.145,1.72,.84),(s*.27,1.75,.73),(s*.36,1.82,.62)],.029,9,7,.05,.75),horn([(s*.13,1.64,.88),(s*.23,1.61,.80),(s*.30,1.63,.70)],.022,8,6,.05,.75)]
    X.append(horn([(0,1.86,.96),(0,1.95,.90),(0,2.05,.80)],.026,8,7,.05,.75)); v,f=join(X); B.add('Boynuz',v,f,'head',yaldiz(0x7c6852,0x1c1410,4,np.array([0,1.78,.86]),.30),lv=2,dec=.7,uvk=1.3)
    o=mesh(V,F); N=norms(o); bpy.data.objects.remove(o); X=[];Xw=[] # sırt dikenleri
    for i,zz in enumerate(np.linspace(.66,-1.9,26)):
        c_=np.nonzero((np.abs(V[:,0])<.03)&(np.abs(V[:,2]-zz)<.03))[0]
        if not len(c_): continue
        k=c_[np.argmax(V[c_,1])] if zz<.42 else c_[np.argmin(V[c_,2]*1.-0*V[c_,1])]; p=V[k]; l=(.19*np.exp(-((i-7)/7.)**2)+.05)*R.uniform(.85,1.15); d=N[k]*.85+np.array([0,.15,-.55]); d/=np.linalg.norm(d); v,f=horn([p-N[k]*.03,p+d*l*.55,p+d*l+np.array([0,-.02,-l*.35])],l*.24+.008,8,7,.10,.6); v[:,0]*=.55; X.append((v,f)); Xw.append(np.repeat(w[k][None],len(v),0))
    for q in(-1,0,1): v,f=horn([(0,.52,-1.96),(q*.05,.55+.02*(q==0),-2.06),(q*.09,.60+.04*(q==0),-2.22+.05*abs(q))],.024,7,6,.05,.6); X.append((v,f)); Xw.append(B.w(len(v),'tail5'))
    v,f=join(X); B.add('Diken',v,f,np.concatenate(Xw),bone(0x857058,0x1c1410,5),lv=1,dec=.8,uvk=.9)
    for i,(yy,zz,rr,b) in enumerate(((1.30,.68,.150,'neck3'),(1.46,.74,.134,'neck3'),(1.62,.80,.122,'neck4'))): # boyun halkaları: sunulan bilezikler
        T=np.array([(0,.9,.42),(0,.94,.34),(0,.86,.5)][i]); T=T/np.linalg.norm(T); y_=np.cross(T,[1,0,0]); C=np.array([0,yy,zz]); v,f=tube([C+rr*(np.cos(a)*np.array([1,0,0])+np.sin(a)*y_) for a in np.linspace(0,2*np.pi,25)],[.020]*25,7,False,0,1.); B.add(f'Halka{i}',v,f,b,metal(0x8a6228,0x3a2a1c,0xe0b868,k=20+i,eng=.4,ru=.5),lv=1,dec=.8,uvk=.35)
    # göğüste kibir mührü
    c=np.array([0,.90,.655]); T=np.array([0,-.28,.96]); v,f,rm=lathe(c-T*.03,c+T*.035,[(0,.13),(.55,.125),(.75,.105),(.8,.075),(1.,.06),(1.05,.004)],20); mb=metal(0x9a6e2c,0x3a2a1c,0xe6c070,rim=rm,k=30,eng=.8,ru=.5)
    def muhur(P,Nn,T=T,c=c): o=mb(P,Nn); q=P-c; l=np.linalg.norm(q-np.outer(q@T,T),axis=1); g=ss(.062,.045,l); o['c']=mix(o['c'],hx(0x2a0a04),g); o['m']=np.asarray(o['m'])*(1-g); o['e']=mix((0,0,0),mix(KOR,(1.,.75,.3),ss(.03,0,l)),g*(.5+.4*ss(.035,0,l))); return o
    B.add('Muhur',v,f,'chest',muhur,lv=2,dec=.6,uvk=.6)
    # ---- kanat
    for s,sd in((1,'_L'),(-1,'_R')):
        m_=np.array([s,1,1]); e=BIL*m_; T={q:np.array(t)*m_ for q,t in UC.items()}; ara={q:(e+t)/2+np.array([s*.03,.10,.03]) for q,t in T.items()}
        for q,rr in(('wing_a',.036),('wing_b',.031),('wing_c',.028)): v,f=horn([e,ara[q],T[q]],rr,14,8,.10,.6); B.add('Parmak'+q[-1]+sd,v,f,q+sd,bone(0x5e4a3c,0x15100d,6),lv=1,uvk=.5)
        v,f=horn([e,e+[s*.03,.09,.06],e+[s*.0,.17,.14]],.028,8,7,.05,.7); B.add('Mahmuz'+sd,v,f,'wing_2'+sd,yaldiz(0x7c6852,0x1c1410,7,e,.08),lv=1,uvk=.4)
        n,m=13,11; V_=[];F_=[];W_=[]; eg=lambda q,u:(1-u)**2*e+2*u*(1-u)*ara[q]+u*u*T[q]; I=lambda b:B.names.index(b); d_,o_,b_g=DIR*m_,OMZ*m_,BOG*m_
        def yama(sol,sag,wf,dl,yr,sd_):
            b0=len(V_)
            for i in range(m):
                u=i/(m-1)
                for k in range(n): g=k/(n-1); p=sol(u)*(1-g)+sag(u)*g; sn=np.sin(g*np.pi); y=sn*(.17+.12*np.sin(k*2.7+sd_*1.9))*ss(.55,1,u)*yr; p=p+(e-p)*y if yr else p; V_.append(p+np.array([0,-dl*sn*np.sin(u*np.pi*.75),0])); wv=np.zeros(len(B.names),np.float32); [wv.__setitem__(I(bn),wv[I(bn)]+x) for bn,x in wf(u,g)]; W_.append(wv)
            for i in range(m-1):
                for k in range(n-1):
                    a_=b0+i*n+k; F_.append((a_,a_+1,a_+n+1,a_+n)[::s])
        lp=lambda a,b:(lambda u:a+(b-a)*u)
        yama(lambda u:eg('wing_a',.03+.96*u),lambda u:eg('wing_b',.03+.96*u),lambda u,g:[('wing_a'+sd,1-g),('wing_b'+sd,g)],.06,1.,0); yama(lambda u:eg('wing_b',.03+.96*u),lambda u:eg('wing_c',.03+.96*u),lambda u,g:[('wing_b'+sd,1-g),('wing_c'+sd,g)],.06,1.,1)
        def wc(u,g): k=float(ss(0,.3,u)); return [('wing_2'+sd,1-k),('wing_c'+sd,k*(1-g)),('wing_1'+sd,k*g*(1-u)),('spine1',k*g*u)]
        yama(lambda u:eg('wing_c',.02+.97*u),lp(d_,b_g),wc,.05,.8,2); yama(lp(d_,b_g+[0,0,.0]),lp(o_,b_g+[0,.02,.05]),lambda u,g:[('wing_1'+sd,(1-u)*(1-.5*g)),('chest',(1-u)*.5*g+u*.4),('spine1',u*.6)],.03,0.,3)
        v,f=solid(np.array(V_),F_,.010); W_=np.array(W_); t=cKDTree(np.array(V_)); W2=W_[t.query(v)[1]]; B.add('Zar'+sd,v,f,W2,zar,lv=1,dec=.85,uvk=1.)
    X=[];Xw=[]
    for s,sd in((1,'_L'),(-1,'_R')):
        for bn,cx,cz,xs in(('leg_front_foot',.285,.53,(-.05,0,.05)),('leg_back_foot',.27,-.11,(-.046,0,.046))):
            for q in xs: p=np.array([s*(cx+q*1.55),.04,cz-abs(q)*.5]); v,f=horn([p,p+[0,.012,.045],p+[0,-.034,.09]],.021,8,6,.06,.7); X.append((v,f)); Xw.append(B.w(len(v),bn+sd))
    v,f=join(X); B.add('Pence',v,f,np.concatenate(Xw),bone(0x3a2c24,0x0c0807,3),lv=1,uvk=.4); return B
def clips(B):
    r=B.r; S=np.sin; pi=np.pi; W=lambda *q:np.array(q,float).reshape(5,3)
    KAT=W((.45,.72,-.52),(.20,.42,.88),(.26,-.12,-.96),(.18,-.36,-.91),(.10,-.55,-.83)); PEL=W((.60,.74,-.30),(.50,.68,.52),(.62,.05,-.78),(.42,-.36,-.83),(.20,-.62,-.76)); AC=W((.72,.68,-.12),(.70,.66,.28),(.92,.36,-.16),(.78,-.14,-.61),(.40,-.48,-.78)); IN=W((.93,-.02,-.10),(.92,-.30,.26),(.88,-.46,-.12),(.70,-.58,-.42),(.36,-.70,-.62))
    BN=('wing_1','wing_2','wing_a','wing_b','wing_c'); r0=[DIR-OMZ,BIL-DIR]+[np.array(UC[q])-BIL for q in BN[2:]]; r0=[q/np.linalg.norm(q) for q in r0]
    TO={'FL':('leg_front','_L',(.285,.03,.43)),'FR':('leg_front','_R',(-.285,.03,.43)),'BL':('leg_back','_L',(.27,.03,-.22)),'BR':('leg_back','_R',(-.27,.03,-.22))}; Z3=np.zeros(3)
    def poz(K):
        L={b:np.eye(3) for b in r.n}; Y=anim.rv((0,1,0),float(K.get('yaw',0))); pp=Y@(r.X['pelvis']+np.asarray(K.get('hip',Z3),float))
        for b,v in K.items():
            if b in L: v=np.asarray(v,float); L[b]=anim.rv((0,1,0),v[1])@anim.rv((1,0,0),v[0])@anim.rv((0,0,1),v[2])
        L['pelvis']=Y@L['pelvis']
        for sd,k in(('_L',1),('_R',-1)):
            D=np.asarray(K.get('kn'+sd,K.get('kn',PEL)),float); R_,_=r.fk(L,pp); C=R_['chest']; M=np.array([k,1,1])
            up=C
            for i,b in enumerate(BN):
                d=D[i]*M; d=C@(d/np.linalg.norm(d)); q=C@(r0[i]*M); G=anim.ali(q,d)@C; pr=R_[r.par[b+sd]] if i==0 else (GW[0] if i==1 else GW[1]); L[b+sd]=pr.T@G; GW=[G] if i==0 else (GW+[G] if i==1 else GW)
        for q,(a,sd,to) in TO.items():
            v=np.asarray(K.get(q,(0,0,0,0)),float); to=np.array(to); an=r.X[a+'_foot'+sd]; Ra=anim.rv((1,0,0),v[3]); X=Y@(to+v[:3]+Ra@(an-to)); r.bas(L,pp,a+'_upper'+sd,a+'_lower'+sd,a+'_foot'+sd,X,Y@Ra)
        return L,pp
    def kar(a,b,t): o={}; [o.__setitem__(k,(1-t)*np.asarray(a.get(k,PEL if k[:2]=='kn' else 0),float)+t*np.asarray(b.get(k,PEL if k[:2]=='kn' else 0),float)) for k in set(a)|set(b)]; return o
    EZ={'out':lambda t:1-(1-t)**2.4,'in':lambda t:t**2.2,'lin':lambda t:t,None:lambda t:t*t*(3-2*t)}
    def anah(KS,t):
        for (t0,a,*_),(t1,b,*e) in zip(KS,KS[1:]):
            if t<=t1: return kar(a,b,EZ[e[0] if e else None](np.clip((t-t0)/(t1-t0+1e-9),0,1)))
        return dict(KS[-1][1])
    def art(a,b): o={k:np.asarray(v,float) for k,v in a.items()}; [o.__setitem__(k,o.get(k,PEL if k[:2]=='kn' else 0)+np.asarray(v,float)) for k,v in b.items()]; return o
    def boy(a,b,c,d,e,j=0,y=0): return dict(neck1=(a,y*.3,0),neck2=(b,y*.3,0),neck3=(c,y*.2,0),neck4=(d,y*.2,0),head=(e,0,0),jaw_lower=(j,0,0))
    kuy=lambda w,g=1.,y=0.:{f'tail{i+1}':(g*(2+i)*S(w*.5-i*.7)+y,g*(4+2.2*i)*S(w-i*.75),0) for i in range(5)}
    ST=dict(boy(-3,-2,2,2,4,2),kn=KAT*.55+PEL*.45,hip=(0,-.02,0))
    def idle(t): w=2*pi*t; return poz(art(art(ST,kuy(w)),dict(hip=(0,-.012*S(w),0),chest=(-1.6*S(w),0,0),neck1=(1.6*S(w+.4),3*S(w),0),neck2=(1.5*S(w-.2),3.5*S(w-.3),0),neck3=(-1.*S(w-.5),3*S(w-.6),0),head=(-2*S(w),4*S(w-.9),0),kn=(AC-KAT)*.045*(1+S(w)),jaw_lower=(3+3*S(w),0,0))))
    def yuru(boyu,bas_,ark,faz,hop,ek):
        def f(t):
            w=2*pi*t; K=art(ek,kuy(w,1.4)); K=art(K,dict(hip=(.012*S(w),-.03-hop*abs(S(w+.6)),0),pelvis=(1.5*S(2*w),4*S(w),2.5*S(w)),chest=(-1.5*S(2*w),-6*S(w),-2*S(w)),neck1=(3*S(2*w+.5),3*S(w),0),neck2=(2.5*S(2*w),2*S(w),0),head=(-4*S(2*w+.3),0,0)))
            for q,o in faz.items():
                p=(t-o)%1
                if p<bas_: K[q]=(0,0,boyu*(.5-p/bas_),14*ss(.78,1,p/bas_))
                else: u=(p-bas_)/(1-bas_); K[q]=(0,ark*S(pi*u)**.9,boyu*(-.5+u*u*(3-2*u)),14+34*S(pi*min(1,u*1.2))-14*ss(.5,1,u))
            return poz(K)
        return f
    C=[r.kur('Idle',4.2,idle,20),r.kur('Walk',1.5,yuru(.50,.64,.13,{'BL':0,'FL':.24,'BR':.5,'FR':.74},.008,ST),30),r.kur('Run',.78,yuru(.72,.46,.19,{'BL':0,'FR':.04,'BR':.5,'FL':.54},.05,dict(boy(12,10,2,-8,-14,8),kn=KAT*.8+PEL*.2,hip=(0,-.06,.02))),30)]
    bas=lambda n,d,KS,tit=None,fps=30:C.append(r.kur(n,d,lambda t:poz(art(art(anah(KS,t),kuy(2*pi*t*d/3.2)),tit(t) if tit else {})),fps))
    G=dict(boy(-16,-18,10,14,16,34),kn=PEL*.5+AC*.5,hip=(0,-.05,-.12),chest=(-8,0,0)); V_=dict(boy(30,24,4,-16,-36,4),kn=AC*.6+IN*.4,hip=(0,-.09,.17),chest=(8,0,0))
    bas('Attack',1.2,[(0,ST),(.36,G,'out'),(.50,art(G,dict(hip=(0,-.01,-.03),jaw_lower=(8,0,0))),'lin'),(.58,V_,'in'),(.72,art(V_,dict(head=(6,14,8),neck1=(3,0,0)))),(1,ST)])
    # Kuyruk: gövde geri burulur, sonra tam dönüş; kuyruk savrulur
    def kuyruk(t):
        y=-34*ss(0,.40,t)+394*ss(.44,.86,t); h=float(ss(.44,.52,t)*(1-ss(.78,.90,t))); g=float(ss(.05,.40,t)*(1-ss(.44,.52,t))); K=art(dict(boy(14*h+6*g,10*h,0,-6*h,-12*h,10*h),kn=KAT*(1-.6*h-.3*g)+PEL*(.6*h+.3*g),yaw=y,hip=(0,-.07*h-.06*g,0),chest=(0,-10*h+12*g,6*h)),{f'tail{i+1}':(1.5*h,(-13-2*i)*h+(9+3*i)*g,0) for i in range(5)})
        for q,o in(('FL',0),('BR',0),('FR',.5),('BL',.5)): K[q]=(0,.13*h*max(0,S(2*pi*(t*3.6+o))),0,20*h*max(0,S(2*pi*(t*3.6+o))))
        return poz(K)
    C.append(r.kur('Kuyruk',1.6,kuyruk,36))
    # Kanat: şaha kalkar, kanatları tepeye açar, yere çarpar
    SA=dict(boy(-6,-8,8,14,26,20),pelvis=(-34,0,0),hip=(0,-.04,-.10),kn=AC+np.array([0,.28,-.05]),FL=(0,.48,-.02,46),FR=(0,.44,.04,40),tail1=(24,0,0),tail2=(12,0,0)); CA=dict(boy(16,14,4,-10,-20,30),pelvis=(6,0,0),hip=(0,-.12,.10),kn=IN+np.array([0,-.12,.16]),chest=(4,0,0))
    bas('Kanat',2.2,[(0,ST),(.16,dict(ST,hip=(0,-.12,-.06),kn=KAT)),(.42,SA,'out'),(.55,art(SA,dict(pelvis=(-3,0,0),kn=np.array([0,.06,0])+0*KAT)),'lin'),(.62,CA,'in'),(.78,art(CA,dict(hip=(0,.02,0)))),(1,ST)])
    # Uc: çömelir, kalkar, kanat vurur; ikinci yarıda başını eğip ateş püskürtür
    TK=dict(FL=(0,.34,-.16,70),FR=(0,.34,-.16,70),BL=(0,.32,-.30,55),BR=(0,.32,-.30,55)); U1=dict(boy(22,18,4,-14,-26,6),pelvis=(4,0,0),kn=AC,**TK); U2=dict(boy(34,28,16,2,-10,36),pelvis=(8,0,0),kn=AC,**TK)
    def uc(t):
        K=anah([(0,ST),(.07,dict(ST,hip=(0,-.20,-.04),kn=AC+np.array([0,.2,0])),'out'),(.14,U1,'in'),(.44,U1),(.54,U2),(.95,U2),(1,U1)],t); g=float(ss(.05,.12,t)); a=2*pi*(t*5.2); k=(.5-.5*np.cos(a+.7*S(a)))*g*(1-.45*float(ss(.5,.6,t))); K['kn']=np.asarray(K['kn'])*(1-k)+(IN+np.array([0,-.10,0]))*k; return poz(art(art(K,kuy(2*pi*t*1.5,.8)),dict(hip=(0,.07*k*1.,0),neck1=(-4*k,0,0),head=(4*k,0,0))))
    C.append(r.kur('Uc',2.7,uc,30))
    RO=dict(boy(16,8,-4,-12,-22,44),kn=AC,hip=(0,-.03,.09),chest=(-4,0,0)); RG=dict(boy(-14,-16,6,16,26,6),kn=KAT*.6+PEL*.4,hip=(0,-.08,-.10)); tt=lambda a,b,k=1.:(lambda t:dict(neck3=(1.3*k*S(t*170)*(a<t<b),2.5*k*S(t*60)*(a<t<b),0),head=(1.8*k*S(t*150)*(a<t<b),3*k*S(t*47)*(a<t<b),0),jaw_lower=(2.*k*S(t*190)*(a<t<b),0,0)))
    bas('Roar',2.6,[(0,ST),(.24,RG,'out'),(.38,RO,'in'),(.80,RO),(1,ST)],tt(.38,.80))
    # Tapin: boyu uzar, kanatlarını taht gibi gerer, tepeden bakar; sonunda ön ayağını yere indirir
    T1=dict(boy(-12,-14,-8,6,30,4),kn=AC+np.array([0,.22,.02]),hip=(0,.05,-.02),chest=(-8,0,0)); T2=dict(T1,FR=(.0,.34,.10,30),kn=AC+np.array([0,.34,.02])); T3=dict(boy(8,6,2,0,12,34),kn=IN*.5+AC*.5,hip=(0,-.09,.05),chest=(4,0,0))
    bas('Tapin',3.6,[(0,ST),(.22,T1),(.60,art(T1,dict(neck2=(-3,0,0)))),(.74,T2),(.80,T3,'in'),(.90,T3),(1,ST)],lambda t:dict(head=(0,16*S(t*13)*(.24<t<.62)*1.,0)))
    # Nefes: geri çekilir, sonra alçalan boyunla kesintisiz üfler
    N1=dict(boy(-16,-20,6,18,24,4),kn=PEL,hip=(0,-.06,-.12),chest=(-6,0,0)); N2=dict(boy(30,24,10,-8,-26,40),kn=PEL*.4+AC*.6,hip=(0,-.10,.10),chest=(2,0,0)); nt=tt(.15,.965,.8); bas('Nefes',8.4,[(0,ST),(.11,N1,'out'),(.143,N2,'in'),(.965,N2),(1,ST)],lambda t:art(nt(t),dict(kn=(AC-PEL)*.12*S(t*56)*(.15<t<.96))),20)
    # Sersem: yere serilir, çenesi toprakta, kanadın biri açık kalır
    D1=dict(boy(46,30,8,-26,-50,16),hip=(.05,-.36,.05),pelvis=(3,6,9),chest=(4,-6,4),kn_L=IN+np.array([0,-.12,0]),kn_R=KAT,FL=(.16,0,.16,0),FR=(-.10,0,.10,0),BL=(.14,0,.02,0),BR=(-.12,0,-.02,0))
    sd=lambda K:dict(K,**{q:K.get(q,K.get('kn',PEL)) for q in('kn_L','kn_R')}); bas('Sersem',4.,[(0,sd(ST)),(.05,sd(dict(ST,hip=(0,.02,0),kn=AC)),'out'),(.12,D1,'in'),(.17,art(D1,dict(hip=(0,.03,0),neck1=(-5,0,0)))),(.21,D1),(.80,art(D1,dict(neck2=(-8,10,0),head=(6,0,0)))),(1,sd(ST))],lambda t:dict(head=(0,9*S(t*30)*(.3<t<.75),0)),24)
    KB=dict(boy(-14,-12,-10,-8,-16,2),kn=AC*.7+PEL*.3+np.array([0,.12,0]),hip=(0,.04,.03),chest=(-12,0,0)); bas('Kibir',3.4,[(0,ST),(.16,KB,'out'),(.86,art(KB,dict(chest=(-3,0,0)))),(1,ST)],lambda t:dict(neck2=(0,7*S(t*9)*(.1<t<.9),0),head=(0,8*S(t*9-.6)*(.1<t<.9),0)),20)
    bas('Hit',.5,[(0,ST),(.22,art(ST,dict(hip=(0,-.05,-.07),neck1=(-12,10,0),neck2=(-10,8,0),head=(14,-8,0),jaw_lower=(16,0,0),kn=(AC-KAT)*.3)),'out'),(1,ST)])
    O1=dict(boy(-20,-24,-10,-6,-20,44),kn=AC+np.array([0,.2,0]),hip=(0,.03,-.05),chest=(-8,0,0)); O2=dict(boy(20,10,0,-4,0,20),kn=PEL,hip=(.04,-.32,-.08),pelvis=(-8,0,8),BL=(.14,0,.06,0),BR=(-.12,0,.02,0)); O3=dict(boy(44,34,10,-22,-46,10),hip=(.10,-.42,.02),pelvis=(2,8,16),chest=(4,-8,8),kn_L=IN+np.array([0,-.10,0]),kn_R=IN+np.array([.0,.02,-.3]),FL=(.18,.0,.20,0),FR=(-.12,0,.02,0),BL=(.18,0,.10,0),BR=(-.12,0,.0,0)); O4=art(O3,dict(neck4=(-4,0,0),head=(4,14,24),jaw_lower=(8,0,0),hip=(0,-.02,0)))
    C.append(r.kur('Death',3.4,lambda t:poz(art(anah([(0,sd(ST)),(.16,sd(O1),'out'),(.34,sd(O1)),(.48,sd(O2),'in'),(.66,O3,'in'),(.71,art(O3,dict(neck1=(-6,0,0),hip=(0,.02,0))),'out'),(.78,O3,'in'),(1,O4)],t),kuy(2*pi*t*.8,float(1-ss(.5,.9,t))))),24)); return {c['name']:c for c in C}
if __name__=='__main__': run('vorthax',build,clips,[('Idle',0,(.6,1.0,0)),('Attack',.58,(1.45,1.0,0)),('Idle',.4,(-.6,-1.,.1)),('Uc',.7,(.7,1.0,0)),('Kanat',.5,(.5,1.0,0)),('Sersem',.5,(.7,1.0,.05)),('Death',1.,(.5,1.,.05)),('Tapin',.4,(.4,1.,0)),('Walk',.2,(1.57,1.,0))])
