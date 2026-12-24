# Kor Yiyen: közle beslenen kambur yaratık. Yanmış kabuk, gerdan ve karında kor, yırtık kanat kökleri, sırtta kemik plakalar, geniş çene.
from dort import *
KOR=(1.,.23,.025)
def kabuk(P,N):
    """yanmış kabuk: iri pul, gerdan/karın çatlağında kor, sırtta kül"""
    o=flesh(0x3f2a21,0x120b09,.3,61)(P,N); x,y,z=np.abs(P[:,0]),P[:,1],P[:,2]
    d,_,e=cells(P,.05,62,.5,(1,1,.8)); d2,_,_=cells(P,.021,63,.45); kr=ridge(P*np.array([22,14,22]),3,64); n=fbm(P*3.2,3,65); u=N[:,1]
    iri=ss(.0,.016,d); ufak=ss(0,.006,d2); srt=ss(.1,.7,u)*ss(.38,.5,y); alt=ss(.35,-.35,u)
    ger=np.exp(-((z-.56)**2/.030+(y-.52)**2/.045+x**2/.03)); kar=np.exp(-((z-.25)**2/.09+(y-.3)**2/.012+x**2/.02)); yan=ss(.18,.45,n)*ss(.62,.45,y)*ss(-.35,-.1,z)*.7; bck=1-ss(.12,.17,x)*ss(.42,.34,y); sr=np.exp(-(x/.1)**2)*ss(.3,.75,u)*ss(-.62,-.3,z)*ss(.66,.5,z)*1.15+np.exp(-((x-.17)**2/.006+(y-.6)**2/.02+(z-.12)**2/.05))*1.1; isi=np.clip((ger*1.15+kar*.7+yan*.8+sr)*bck*(.35+.65*ss(-.3,.25,fbm(P*5,3,69))),0,1); gen=.0014+.0056*isi**2*(.4+.6*ss(-.3,.4,fbm(P*16,2,70)))
    cat=np.clip(1-d/gen,0,1)**.8*ss(.12,.5,isi)
    o['mac']=iri*.0085+(kr-.5)*.004; o['mic']=o['mic']+ufak*.0022+fbm(P*130,2,66)*.0008
    c=o['c']*(.5+.75*ss(.2,.8,kr))[:,None]*(.62+.38*iri)[:,None]; c=mix(c,hx(0x7c4a30),alt*.35*(1-isi)); c=mix(c,hx(0x8b8075),srt*ss(-.25,.35,fbm(P*10,3,67))*.3*(1-isi)); c=mix(c,hx(0x2a0f08),isi*.45)
    o['c']=mix(c,hx(0x0c0807),np.clip(cat,0,1)*.6); o['r']=np.clip(.74-.16*iri+.12*srt,.35,1); o['cav']=np.clip(o['cav']*(.55+.45*iri),0,1)
    o['e']=mix((.32,.02,0),(1.,.3,.04),isi**2*cat)*(cat*(.35+.65*isi))[:,None]+np.array([.10,.008,0])*(ss(.35,.95,isi)*ss(.03,.0,d))[:,None]; return o
def zar(P,N):
    """yanık kanat zarı: damarlı, kenarı kor"""
    v=ss(.013,0,np.abs(fbm(P*7,3,71))); n=fbm(P*12,3,72); return dict(mac=v*.003,mic=n*.0012,c=mix(hx(0x7a2414),hx(0x1a0c0a),ss(-.3,.35,n))*(.75+.6*v)[:,None],r=.7,m=0,cav=.8)
def kizgin(col,dark,k):
    """plaka: dibi kor gibi kızgın, ucu kemik"""
    f=bone(col,dark,k)
    def g(P,N): o=f(P,N); h=P[:,1]-(.62+.0*P[:,2]); t=ss(.05,-.03,h)*ss(-.35,-.15,P[:,2])*ss(.55,.4,P[:,2]); o['e']=mix((0,0,0),(.9,.16,.015),t*(.5+.5*ss(-.2,.3,fbm(P*18,2,81))))*.7; o['c']=mix(o['c'],hx(0x2a0d06),t*.6); return o
    return g
def build():
    r=Isk('oga_dragon','base',C3=np.eye(3)); B=Dort('ejder',r.n,r.W,r); B.r=r; B.gain=1.15; B.camH=1.7; R=np.random.default_rng(7)
    L=[elp('pelvis',(0,.44,.40),(.185,.2,.19),.06),elp('back1',(0,.47,.2),(.205,.2,.22),.06),elp('back2',(0,.47,-.02),(.16,.155,.2),.06),kap('back1',(0,.62,.36),(0,.6,.04),.085,.07,.06),
       elp('neck1',(0,.5,.55),(.135,.15,.12),.06),kap('neck1',(0,.58,.45),(0,.76,.52),.14,.112,.06),kap('neck2',(0,.76,.52),(0,.95,.55),.112,.1,.05),elp('neck2',(0,.72,.61),(.075,.12,.07),.06),
       kap('back2',(0,.47,-.1),(0,.42,-.22),.125,.1,.05),kap('tail1',(0,.42,-.2),(0,.33,-.47),.1,.066,.04),kap('tail2',(0,.33,-.47),(0,.36,-.74),.066,.042,.03),kap('tail3',(0,.36,-.74),(0,.48,-.98),.042,.016,.03)]
    L+=ay([elp('leg_front_shoulder_L',(.165,.5,.38),(.085,.15,.12),.05),kap('leg_front_upper_L',(.2,.5,.39),(.238,.29,.325),.08,.05,.04),kap('leg_front_lower_L',(.236,.29,.33),(.24,.08,.45),.056,.036,.03),elp('leg_front_lower_L',(.24,.3,.29),(.03,.045,.04),.03),elp('leg_front_foot_L',(.242,.045,.49),(.062,.04,.075),.025),
        elp('leg_back_hip_L',(.135,.46,.06),(.095,.15,.15),.05),kap('leg_back_upper_L',(.165,.46,.08),(.235,.27,.05),.1,.058,.04,.8),kap('leg_back_lower_L',(.235,.26,.03),(.24,.1,-.13),.052,.033,.03),elp('leg_back_foot_L',(.24,.045,-.1),(.056,.038,.08),.025),
        kap('wing_lower_L',(.07,.6,.34),(.17,.9,.26),.058,.033,.05),elp('wing_lower_L',(.09,.63,.34),(.06,.08,.09),.05)]
        +[kap('leg_front_foot_L',(.242+q,.042,.52),(.242+q*1.5,.03,.6-abs(q)*.4),.026,.02,.016) for q in(-.04,0,.04)]+[kap('leg_back_foot_L',(.24+q,.04,-.06),(.24+q*1.4,.028,.01-abs(q)*.4),.024,.019,.016) for q in(-.036,0,.036)])
    V,F,w=ag(L,B.names,.0145); B.add('Govde',V,F,w,kabuk,lv=2,dec=.2)
    # ---- baş: kısa, geniş, kürek gibi; üst çene ayrı kemikte
    H=[elp('neck3',(0,1.03,.6),(.112,.095,.125),.04),kap('neck3',(0,.93,.54),(0,1.01,.6),.1,.09,.05),kap('jaw_upper',(0,1.06,.7),(0,1.03,.93),.07,.05,.045),elp('jaw_upper',(0,1.035,.93),(.075,.036,.06),.03)]+ay([kap('jaw_upper',(.06,1.02,.72),(.055,1.0,.93),.04,.03,.03),kap('neck3',(.045,1.115,.68),(.1,1.1,.56),.03,.036,.025),kap('neck3',(.085,1.03,.68),(.12,1.0,.55),.032,.04,.03),kap('jaw_upper',(.022,1.1,.72),(.026,1.065,.95),.018,.016,.02)])
    oy=ay([elp('neck3',(.088,1.075,.69),(.03,.021,.03),.012),elp('jaw_upper',(.03,1.062,.985),(.011,.009,.016),.006)])+[kap('jaw_upper',(0,.985,.7),(0,.975,.95),.042,.03,.015)]
    v,f,wh=ag(H,B.names,.0085,oy,sig=.02)
    def bas(P,N):
        q=kabuk(P,N); x=np.abs(P[:,0]); ey=np.exp(-((x-.088)**2+(P[:,1]-1.075)**2+(P[:,2]-.69)**2)/.0011); ic=ss(1.0,.985,P[:,1])*ss(.055,.035,x)*ss(.68,.74,P[:,2]); q['mac']=q['mac']*.6; q['c']=mix(q['c'],hx(0x0a0706),ey*.9); q['c']=mix(q['c'],hx(0x47130b),ic); q['r']=q['r']*(1-.45*ic); q['cav']=q['cav']*(1-.4*ey); q['e']=q['e']*.4+mix((0,0,0),KOR,ic*ss(.95,.72,P[:,2])*.55); return q
    B.add('Kafa',v,f,wh,bas,lv=2,dec=.2,uvk=1.6)
    J=[kap('jaw_lower',(0,.925,.72),(0,.905,.93),.045,.036,.03),elp('jaw_lower',(0,.905,.93),(.066,.028,.05),.03)]+ay([kap('jaw_lower',(.085,.965,.66),(.06,.925,.92),.034,.025,.03)])
    v,f,wj=ag(J,B.names,.0085,sig=.02)
    def cene(P,N): q=kabuk(P,N); ic=ss(.2,.7,N[:,1])*ss(.06,.04,np.abs(P[:,0])); q['mac']=q['mac']*.5; q['c']=mix(q['c'],hx(0x4a140c),ic); q['e']=q['e']*.4+mix((0,0,0),KOR,ic*ss(.92,.7,P[:,2])*.7); return q
    B.add('Cene',v,f,wj,cene,lv=2,dec=.25,uvk=1.3)
    for s in(1,-1):
        v,f=tube([(s*.09,1.0,.66),(s*.088,.975,.71),(s*.075,.965,.76),(s*.066,.962,.8)],[.03,.032,.022,.006],8,True,0,.5); B.add('Yanak'+'sa'[s<0],v,f,{'jaw_upper':.5,'jaw_lower':.5},lambda P,N:dict(mic=fbm(P*150,2,19)*.0014,c=hx(0x4a160e)*(.7+.4*fbm(P*50,2,18))[:,None],r=.4,m=0),lv=1,uvk=.4)
    dis=lambda x,y0,z,l,q,y=-1:horn([(x,y0,z),(x*1.08,y0+y*l*.55,z+.004),(x*1.02,y0+y*l,z-l*.2)],q,6,6,.05,.8); U=[];A=[]
    for s in(1,-1):
        U+=[dis(s*(.05+.002*i),1.0,.955-.045*i,(.075,.045,.055,.04,.03)[i],(.013,.01,.011,.009,.008)[i]) for i in range(5)]+[dis(s*.018,.998,.98,.032,.008)]
        A+=[dis(s*(.047+.004*i),.92,.945-.045*i,(.07,.04,.045,.032)[i],(.012,.009,.01,.008)[i],1) for i in range(4)]
    kd=bone(0xb39c72,0x4a2c16); v,f=join(U); B.add('Dis_u',v,f,'jaw_upper',kd,lv=1,uvk=.5); v,f=join(A); B.add('Dis_a',v,f,'jaw_lower',kd,lv=1,uvk=.5)
    v,f=tube([(0,.95,.68),(0,.955,.78),(0,.945,.87),(0,.95,.95)],[.024,.028,.022,.006],8,True,0,.4); B.add('Dil',v,f,'tongue',lambda P,N:dict(mic=fbm(P*160,2,9)*.0012,c=hx(0x7a2412)*(.8+.3*fbm(P*40,2,8))[:,None],r=.3,m=0,e=mix((0,0,0),KOR,ss(.86,.68,P[:,2])*.8)),lv=1,uvk=.3)
    # boynuz: geriye yatık iki ana, yanda ikişer küçük; koyu dip, açık uç
    X=[]
    for s in(1,-1): X+=[horn([(s*.07,1.1,.6),(s*.12,1.2,.5),(s*.15,1.25,.36),(s*.135,1.34,.24)],.036,12,9,.03,.75),horn([(s*.115,1.02,.57),(s*.18,1.03,.5),(s*.2,1.07,.41)],.023,8,7,.05,.75),horn([(s*.1,.97,.6),(s*.155,.945,.55),(s*.17,.95,.48)],.017,7,6,.05,.75)]
    v,f=join(X); B.add('Boynuz',v,f,'neck3',bone(0x6e5b45,0x0f0a08,4),lv=2,uvk=.9)
    for s in(1,-1): v,f=sphere((s*.092,1.074,.695),.0165,10,7); B.add('Goz'+'lr'[s<0],v,f,'neck3',eyeglow(1.074,.092,(1.,.42,.06),(.35,.07,0),.014),lv=1,uvk=.95)
    # sırt plakaları: enseden kuyruğa iki sıra, kırık uçlu
    o=mesh(V,F); N=norms(o); bpy.data.objects.remove(o); X=[];Xw=[]
    for i,zz in enumerate(np.linspace(.5,-.86,15)):
        for s in((1,-1) if i<11 else (0,)):
            k=np.argmin((V[:,2]-zz)**2+(V[:,0]-s*.045)**2*3-V[:,1]*.06); p=V[k]; l=.15*np.exp(-((i-4.2)/4.6)**2)*R.uniform(.75,1.15)+.035; v,f=horn([p-[0,.03,0],p+[s*l*.22,l*.55,-l*.15],p+[s*l*.3,l,-l*.55]],l*.27+.006,7,6,.12,.6); v[:,0]=p[0]+(v[:,0]-p[0])*(.62 if s else .5); X.append((v,f)); Xw.append(np.repeat(w[k][None],len(v),0))
    v,f=join(X); B.add('Plaka',v,f,np.concatenate(Xw),kizgin(0x6b5a47,0x120c09,5),lv=2,uvk=.8)
    # kanat: dirsekten üç yanık parmak, arada yırtık zar
    for s,sd in((1,'_L'),(-1,'_R')):
        e=np.array([s*.17,.9,.26]); T=[np.array(q)*[s,1,1] for q in((.44,1.12,.02),(.5,.92,-.2),(.4,.7,-.34),(.13,.62,.02))]; ara=[(e+t)/2+np.array([s*.03,.07,.02]) for t in T[:3]]+[(e+T[3])/2]
        v,f=join([horn([e+[0,-.01,.01],a_,t],q,12,8,.12,.6) for a_,t,q in zip(ara[:3],T[:3],(.03,.026,.022))]+[horn([e,e+[s*.03,.07,.05],e+[s*.02,.12,.12]],.019,7,6,.05,.7)]); B.add('Parmak'+sd,v,f,'wing_upper'+sd,bone(0x57463a,0x100b09,6),lv=1,uvk=.7)
        n,m=11,9; V_=[];F_=[]; eg=lambda q,u:(1-u)**2*(e)+2*u*(1-u)*ara[q]+u*u*T[q]
        for q in range(3):
            b0=len(V_)
            for i in range(m):
                u=.06+.92*i/(m-1)
                for k in range(n): g=k/(n-1); p=eg(q,u)*(1-g)+eg(q+1,u)*g; o_=np.sin(g*np.pi); yir=1-o_*(.2+.16*np.sin(k*2.7+q*1.9))*ss(.45,1,u); p=e+(p-e)*yir+np.array([0,-.035*o_*u,0]); V_.append(p)
            for i in range(m-1):
                for k in range(n-1):
                    if (i>4 and (i*3+k*5+q*4)%11==0): continue
                    a_=b0+i*n+k; F_.append((a_,a_+1,a_+n+1,a_+n)[::s])
        v,f=solid(np.array(V_),F_,.007); t=ss(.12,.0,np.linalg.norm(v-e,axis=1))*.4; W_=B.w(len(v),'wing_upper'+sd)*(1-t)[:,None]+B.w(len(v),'wing_lower'+sd)*t[:,None]; B.add('Zar'+sd,v,f,W_,zar,lv=1,dec=.8,uvk=.55)
    X=[];Xw=[]
    for s,sd in((1,'_L'),(-1,'_R')):
        for bn,cx,cz,xs in(('leg_front_foot',.242,.6,(-.04,0,.04)),('leg_back_foot',.24,.01,(-.036,0,.036))):
            for q in xs: p=np.array([s*(cx+q*1.45),.032,cz-abs(q)*.4+.004]); v,f=horn([p,p+[0,.008,.035],p+[0,-.026,.066]],.015,7,6,.06,.7); X.append((v,f)); Xw.append(B.w(len(v),bn+sd))
    v,f=join(X); B.add('Pence',v,f,np.concatenate(Xw),bone(0x3a2c24,0x0c0807,3),lv=1,uvk=.4)
    return B
def clips(B):
    r=B.r; g=[('tail1',.05,1.2),('tail2',.1,1.35),('tail3',.16,1.5)]; C={a:r.klip(a,24,g) for a in('Idle','Walk','Attack','Death')}; 
    # koşu: kaynakta yoktu (yavaş yürüyüş hızlanınca bacak fırıldak gibi dönüyordu). Sıçramalı koşu: arka çift iter, gövde uzar, ön çift karşılar
    BC=[('leg_back',s_,o,.0) for s_,o in(('_L',0.),('_R',.09))]+[('leg_front',s_,o,.03) for s_,o in(('_L',.47),('_R',.56))]; L0,p0=r.poz(C['Idle'],0); R0,T0=r.fk(L0,p0); DUR,ADM=.36,.46
    def kos(t):
        L,pp=r.poz(C['Idle'],0); w=2*np.pi*t; pp=pp+np.array([0,-.065+.045*np.sin(w-.9),.02*np.cos(w)])
        for b,ax,d in(('pelvis',(1,0,0),7*np.sin(w+.5)+3),('back1',(1,0,0),-10*np.sin(w+.2)),('back2',(1,0,0),-13*np.sin(w-.1)),('neck1',(1,0,0),16-9*np.sin(w+.1)),('neck2',(1,0,0),14-5*np.sin(w-.4)),('neck3',(1,0,0),-26+8*np.sin(w-.2)),('tail1',(1,0,0),9*np.sin(w-.7)),('tail2',(1,0,0),12*np.sin(w-1.3)),('tail3',(1,0,0),15*np.sin(w-2.)),('jaw_lower',(1,0,0),9),*((f'wing_lower{s_}',(0,0,1),k*(-6+9*np.sin(w-.4))) for s_,k in(('_L',1),('_R',-1))),*((f'wing_upper{s_}',(0,0,1),k*(-10+15*np.sin(w-1.1))) for s_,k in(('_L',1),('_R',-1)))): r.rot(L,pp,b,anim.rv(ax,d))
        for a_,s_,o,ek in BC:
            f=(t-o)%1; X=T0[a_+'_foot'+s_].copy()
            if f<DUR: X[2]+=ek+ADM*(.5-f/DUR); eg=0.+22*ss(.7,1,f/DUR)
            else: q=(f-DUR)/(1-DUR); X[2]+=ek+ADM*(-.5+q*q*(3-2*q)); X[1]+=.13*np.sin(np.pi*q)**.8; eg=22+34*np.sin(np.pi*min(1,q*1.3))-22*ss(.4,1,q)
            X[1]+=.125*np.sin(np.radians(max(0,eg)))  # topuk kalkınca pençe yere gömülmesin
            r.bas(L,pp,a_+'_upper'+s_,a_+'_lower'+s_,a_+'_foot'+s_,X,anim.rv((1,0,0),eg)@R0[a_+'_foot'+s_])
        return L,pp
    C['Run']=r.kur('Run',.54,kos,30)
    def vur(t):
        L,pp=r.poz(C['Idle'],0); e=ss(0,.18,t)*(1-ss(.25,1,t)); pp=pp+np.array([.02,-.04,-.08])*e
        for b,ax,d in(('back1',(0,1,0),8),('neck1',(1,0,0),-18),('neck2',(0,1,0),18),('neck3',(0,0,1),14),('wing_upper_L',(0,0,1),22),('wing_upper_R',(0,0,1),-22)): r.rot(L,pp,b,anim.rv(ax,d*e))
        return L,pp
    C['Hit']=r.kur('Hit',.45,vur); return C
if __name__=='__main__': run('ejder',build,clips,[('Idle',0,(1.57,1.05,0)),('Idle',.3,(.55,1.05,0)),('Run',.0,(1.3,1.05,0)),('Run',.25,(1.57,1.05,0)),('Run',.5,(1.57,1.05,0)),('Run',.75,(1.57,1.05,0)),('Attack',.45,(.8,1.05,0)),('Death',1,(.9,1.05,.1))])
