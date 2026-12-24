# Veba Sıçanı: kambur, uyuz dökmüş kürk, sırtında gerilmiş irin kesecikleri (tepeden okunan kimlik), pullu çıplak kuyruk, uzun sarı kesiciler
from dort import *
AD=dict(joint10_02='S1',joint11_03='S2',joint12_04='S3',joint13_00='S4',joint14_05='S5',joint15_06='N1',joint16_07='N2',joint17_08='N3',joint18_09='Head',joint19_010='Burun',joint20_011='BurunU',joint21_012='Cene0',joint22_013='Cene1',joint23_014='Cene2',joint24_015='Cene3',
  joint42_023='Kulak1_L',joint43_024='Kulak2_L',joint44_025='Kulak1_R',joint45_026='Kulak2_R',joint59_021='GozK_L',joint60_022='GozK_R',joint25_027='Kol1_L',joint27_028='Kol2_L',joint28_029='El1_L',joint61_030='El2_L',joint62_031='El3_L',joint72_032='Kol1_R',joint73_033='Kol2_R',joint74_034='El1_R',joint75_035='El2_R',joint76_036='El3_R',
  joint66_050='But1_L',joint67_051='But2_L',joint68_052='But3_L',joint69_053='Ayak1_L',joint70_054='Ayak2_L',joint71_055='Ayak3_L',joint38_044='But1_R',joint65_045='But2_R',joint39_046='But3_R',joint40_047='Ayak1_R',joint52_048='Ayak2_R',joint53_049='Ayak3_R',**{f'joint{a}':f'K{i+1}' for i,a in enumerate(('1_037','3_038','4_039','5_040','6_041','7_042','8_043'))})
# irin kesecikleri: (x, z, yarıçap) sırt yüzeyine oturur; küme sağ omuzda, ikisi böğürde
KES=[(.045,.13,.056),(-.055,.08,.044),(.0,.005,.036),(.105,.06,.036),(.03,.235,.038),(-.045,.19,.026),(.13,.15,.028),(-.02,-.085,.03),(.075,-.045,.022),(-.115,.02,.024),(.095,.245,.022),(-.1,.13,.018),(.02,.31,.022),(-.07,-.14,.02),(.15,-.01,.018),(.06,-.17,.026)]
KES=[(x*1.08,z,r*1.32) for x,z,r in KES]  # oyun kamerasından okunsun
def make():
    def build():
        r=Isk('obv_ratboss','joint9_01',C3=np.eye(3),yeni=AD); B=Dort('sican',r.n,r.W,r); B.r=r; B.gain=1.12; B.camH=1.35; h=B.head; R=np.random.default_rng(7)
        L=[elp('S3',(0,.455,.1),(.165,.155,.2),.06),elp('S2',(0,.43,-.05),(.165,.15,.19),.06),elp('pelvis',(0,.36,-.21),(.15,.145,.15),.06),elp('S4',(0,.33,.17),(.15,.13,.21),.06),elp('S1',(0,.29,-.08),(.145,.11,.2),.06),elp('S5',(0,.41,.32),(.145,.14,.14),.06),
           kap('S4',(0,.58,.17),(0,.53,.33),.04,.035,.05),kap('S2',(0,.555,-.02),(0,.5,-.16),.035,.03,.05),kap('N1',(0,.41,.41),(0,.36,.52),.125,.1,.06),kap('N3',(0,.355,.53),(0,.33,.62),.095,.078,.05)]
        L+=ay([kap('Kol1_L',(.115,.42,.35),(.185,.19,.31),.075,.044,.05,.85),kap('Kol2_L',(.195,.18,.3),(.205,.06,.405),.04,.024,.03),elp('Kol2_L',(.2,.175,.275),(.024,.03,.026),.02),kap('El1_L',(.205,.055,.41),(.206,.03,.5),.024,.026,.02,.8),
            elp('But1_L',(.135,.31,-.2),(.085,.145,.135),.045),kap('But1_L',(.145,.3,-.17),(.19,.19,-.25),.09,.055,.04),kap('But2_L',(.189,.2,-.27),(.189,.12,-.36),.048,.03,.03),kap('But3_L',(.189,.12,-.36),(.189,.034,-.31),.028,.024,.02),kap('Ayak1_L',(.189,.032,-.32),(.189,.024,-.2),.024,.022,.02,1.),kap('Ayak2_L',(.189,.024,-.22),(.19,.02,-.17),.024,.022,.015,1.)]
            +[kap('El2_L',(.206+x*.7,.03,.495),(.206+x*1.5,.026,.555-abs(x)*.4),.0165,.0145,.008) for x in(-.03,-.01,.01,.03)]+[kap('El3_L',(.206+x*1.5,.027,.55-abs(x)*.4),(.206+x*1.8,.013,.6-abs(x)*.6),.0145,.0115,.006) for x in(-.03,-.01,.01,.03)]
            +[kap('Ayak2_L',(.19+x*.7,.02,-.185),(.19+x*1.4,.022,-.12-abs(x)*.4),.0165,.0145,.008) for x in(-.03,-.01,.01,.03)]+[kap('Ayak3_L',(.19+x*1.4,.022,-.125-abs(x)*.4),(.19+x*1.7,.012,-.075-abs(x)*.6),.0145,.0115,.006) for x in(-.03,-.01,.01,.03)])
        T=[h(f'K{i}') for i in range(1,8)]+[np.array([0,.112,-1.13])]; q=(.052,.043,.035,.029,.023,.018,.013,.005); L+=[kap(f'K{i+1}',T[i],T[i+1],q[i],q[i+1],.02 if i else .05) for i in range(7)]
        V,F,w=ag(L,B.names,.0118)
        def yon(P): b=ss(.3,.18,P[:,1]); return np.stack([P[:,0]*1.2,-.4-b*1.5,-1+b*.8],1)
        # keseciklerin yüzeydeki yeri
        ys=[]
        for x,z,rr in KES: d=(V[:,0]-x)**2+(V[:,2]-z)**2-V[:,1]*.02; k=np.argmin(d); ys.append(V[k])
        KC=np.array(ys); KR=np.array([k[2] for k in KES])
        yara=lambda P:np.min(np.linalg.norm(P[:,None]-KC[None],axis=2)/KR[None],1)
        kuy=lambda P:ss(-.36,-.42,P[:,2])*ss(.3,.24,P[:,1]+.0*P[:,2])
        def kel(P):
            m=ss(.16,.32,fbm(P*5.2,3,71)); y=ss(2.6,1.5,yara(P)); a=ss(.13,.08,P[:,1]); k=ss(-.37,-.44,P[:,2]); return np.clip(np.maximum.reduce([m*.95,y,a,k]),0,1)
        def alt(P,N,c,b,m): return mix(c,hx(0x100d0b),ss(.44,.58,P[:,1])*.6*ss(-.3,.3,m+.1))
        kurk=postmalz(0x1b1512,0x6d5c48,yon,1.55,.85,alt,5); et=flesh(0x54382f,0x1f110e,.8,17)
        def deri(P,N,kl=None):
            a,b=kurk(P,N),et(P,N); t=kel(P) if kl is None else kl; y=yara(P); ks=ss(1.75,1.2,y); d,_,_=cells(P,.028,73,.7); kb=ss(.0028,0,d)*ss(-.1,.3,fbm(P*8,2,74))
            ky=ss(-.40,-.47,P[:,2]); hl=np.sin(P[:,2]*2*np.pi/.0155+np.sin(np.arctan2(P[:,0],P[:,1]-.13)*3)*.35)  # kuyruk halkaları
            c=mix(b['c'],hx(0x3a1416),ks*.8); c=c*(.62+.6*ss(-.35,.35,fbm(P*13,3,79)))[:,None]; c=mix(c,hx(0x190c0a),kb*.6); c=mix(c,hx(0x4e362f)*(.75+.35*fbm(P*22,2,75))[:,None],ky*.8); c=c*(1-.3*ky*ss(.1,-.8,hl))[:,None]
            G=lambda k:np.broadcast_to(np.asarray(b.get(k,0),float),len(P))*t+np.broadcast_to(np.asarray(a.get(k,0),float),len(P))*(1-t)
            o=dict(mac=G('mac')-t*(1-ky)*.004+ks*.004,mic=G('mic')*(1-.5*ky)-kb*t*.0018+ky*hl*.0016+fbm(P*170,2,76)*.0006*t,c=mix(a['c'],c,t),m=0,r=np.clip(G('r')-.22*ks,.3,1),cav=np.clip(G('cav') if 'cav' in b else a['cav']*(1-t)+t,0,1))
            return o
        B.add('Govde',V,F,w,deri,lv=2,dec=.085)
        # ---- kesecikler: gerilmiş, damarlı deri; irilerin içi soluk sarı-yeşil
        o_=mesh(V,F); No=norms(o_); bpy.data.objects.remove(o_); X=[];Xw=[];RR=[]
        for (x,z,rr),c0 in zip(KES,KC):
            k=np.argmin(np.linalg.norm(V-c0,axis=1)); v,f=sphere(c0*0,1.,11,8); a_=v@No[k]; v=v+No[k]*(a_*-.28)[:,None]; v=v*(1+.22*fbm(v*1.3+c0*90,2,81))[:,None]; v=c0-No[k]*rr*.16+v*rr; X.append((v,f)); Xw.append(np.repeat(w[k][None],len(v),0))
        v,f=join(X)
        def irin(P,N):
            y=yara(P); u=np.clip(((P[:,None]-KC[None])*No[[np.argmin(np.linalg.norm(V-c0,axis=1)) for c0 in KC]][None]).sum(2)/KR[None],-1,1.3); i=np.argmin(np.linalg.norm(P[:,None]-KC[None],axis=2)/KR[None],1); tp=ss(.35,1.12,u[np.arange(len(P)),i]); bu=ss(.03,.05,KR[i])
            tp=ss(.05,.9,u[np.arange(len(P)),i]); dm=ss(.74,.95,ridge(P*38,3,82)); lk=fbm(P*55,3,85); c=mix(hx(0x3a1315),hx(0x7d6d33),ss(.25,.85,tp)); c=mix(c,hx(0x99904f),ss(.7,1.,tp)*.6); c=mix(c,hx(0x2c0d12),dm*.7*(1-.55*tp)); c=c*(.72+.5*ss(-.3,.35,lk))[:,None]
            return dict(mac=lk*.0035,mic=dm*.0016+fbm(P*210,2,84)*.0006,c=c,r=.34+.25*(1-tp)+.1*lk,m=0,cav=.45+.55*ss(0,.5,tp),e=mix((0,0,0),(.13,.115,.012),ss(.45,1.,tp)*(.35+.65*bu)*(1-.8*dm)))
        B.add('Irin',v,f,np.concatenate(Xw),irin,lv=2,dec=.24,uvk=1.6)
        # ---- baş: aşağı eğik uzun burun
        th=np.radians(19); O=np.array([0,.335,.655]); up=np.array([0,np.cos(th),np.sin(th)]); fw=np.array([0,-np.sin(th),np.cos(th)]); K=lambda x,u,v:np.array([x,0,0])+O+up*u+fw*v; loc=lambda P:np.stack([P[:,0],(P-O)@up,(P-O)@fw],1)
        def E_(b,c,r_,k): _,g,_=elp(b,c,r_); return b,lambda P:g(loc(P)),k
        def C_(b,a_,c,r0,r1,k,sx=1.): _,g,_=kap(b,a_,c,r0,r1,.01,sx); return b,lambda P:g(loc(P)),k
        H=[E_('Head',(0,.01,-.01),(.08,.068,.095),.03),kap('N3',(0,.335,.6),(0,.345,.5),.082,.095,.04),C_('Head',(0,.02,.05),(0,.0,.15),.052,.04,.03),C_('Burun',(0,.004,.14),(0,-.012,.315),.042,.021,.03),E_('BurunU',(0,-.012,.335),(.016,.013,.016),.012)]+ay([E_('Head',(.05,-.022,.06),(.035,.036,.06),.025),C_('Head',(.034,.05,.075),(.058,.04,.02),.014,.018,.018),C_('Burun',(.018,-.02,.18),(.014,-.024,.3),.026,.019,.018),E_('BurunU',(.011,-.012,.342),(.009,.009,.01),.006)])
        oy=ay([E_('Head',(.05,.026,.08),(.017,.015,.02),.009),E_('BurunU',(.009,-.013,.353),(.0042,.0038,.007),.003)])+[C_('Burun',(0,-.05,.05),(0,-.048,.28),.02,.011,.01)]
        v,f,wh=ag(H,B.names,.0072,oy,sig=.016)
        def bas(P,N):
            p=loc(P); mz=ss(.14,.24,p[:,2]); t=np.clip(ss(.05,.28,fbm(P*9,3,77)+.55*mz),0,1); q=deri(P,N,t); nz=ss(.325,.34,p[:,2]); ic=ss(-.03,-.045,p[:,1])*ss(.045,.025,np.abs(p[:,0]))*ss(.02,.06,p[:,2]); ey=np.exp(-((np.abs(p[:,0])-.05)**2+(p[:,1]-.026)**2+(p[:,2]-.08)**2)/.0007); kr=np.sin(p[:,2]*2*np.pi/.014+np.abs(p[:,0])*70)*ss(.13,.18,p[:,2])*ss(.31,.26,p[:,2])*ss(-.012,.01,p[:,1])
            q['mac']=q['mac']*(1-.7*mz)*.6+kr*.0016; q['c']=mix(q['c'],hx(0x7a3f3a),nz*.8); q['c']=mix(q['c'],hx(0x4a1512),np.maximum(ic,.75*ey)); q['c']=q['c']*(1+.22*kr)[:,None]; q['r']=q['r']*(1-.5*np.clip(nz+ic+.5*ey,0,1)); return q
        B.add('Kafa',v,f,wh,bas,lv=2,dec=.17,uvk=1.8)
        J=[C_('Cene2',(0,-.088,.21),(0,-.092,.25),.015,.013,.015)]+ay([C_('Cene1',(.05,-.045,.0),(.036,-.075,.1),.024,.018,.018),C_('Cene2',(.036,-.075,.1),(.012,-.09,.235),.017,.013,.016)])+[C_('Cene2',(0,-.088,.07),(0,-.094,.22),.022,.012,.016)]
        v,f,wj=ag(J,B.names,.0072,sig=.016)
        def cene(P,N): p=loc(P); q=deri(P,N,ss(-.05,.2,fbm(P*9,3,78)+.1)); ic=ss(-.2,.35,(N@up))*ss(.028,.018,np.abs(p[:,0])); q['c']=mix(q['c'],hx(0x4a1410),ic); q['r']=q['r']*(1-.5*ic); q['mac']=q['mac']*.4; return q
        B.add('Cene',v,f,wj,cene,lv=2,dec=.24,uvk=1.3)
        for s in(1,-1):
            v,f=tube([K(s*.046,-.012,-.03),K(s*.05,-.038,.02),K(s*.045,-.052,.07),K(s*.034,-.055,.11)],[.025,.03,.021,.007],8,True,0,.5); B.add('Yanak'+'sa'[s<0],v,f,{'Head':.5,'Cene1':.5},lambda P,N:dict(mic=fbm(P*190,2,19)*.001,c=hx(0x45181a)*(.7+.4*fbm(P*60,2,18))[:,None],r=.36,m=0),lv=1,uvk=.4)
        # kesiciler: uzun, sarı, uçları kahve
        D=[];E2=[]
        for s in(1,-1): D.append(horn([K(s*.0085,-.02,.3),K(s*.009,-.055,.318),K(s*.0075,-.098,.3)],.0098,8,7,.3,.35)); E2.append(horn([K(s*.0075,-.085,.225),K(s*.008,-.055,.255),K(s*.007,-.026,.262)],.0085,8,7,.3,.35))
        for s in(1,-1): D+=[horn([K(s*.027,-.03,.2-.026*i),K(s*.028,-.045,.2-.026*i),K(s*.026,-.056,.197-.026*i)],.007,5,6,.1,.7) for i in range(3)]
        v,f=join(D); B.add('Dis_u',v,f,'Burun',bone(0xb89140,0x4a2a10,2),lv=1,uvk=.8); v,f=join(E2); B.add('Dis_a',v,f,'Cene2',bone(0xb08a3c,0x4a2a10,2),lv=1,uvk=.8)
        v,f=tube([K(0,-.075,.06),K(0,-.068,.13),K(0,-.07,.19),K(0,-.082,.235)],[.014,.016,.014,.006],8,True,0,.35); B.add('Dil',v,f,'Cene2',lambda P,N:dict(mic=fbm(P*160,2,9)*.0012,c=hx(0x5a2426)*(.8+.3*fbm(P*40,2,8))[:,None],r=.28,m=0),lv=1,uvk=.3)
        # kulak: geniş, ince, çıplak; kenarı yenmiş
        def kulak(P,N): n=fbm(P*34,3,91); dm=ss(.84,.97,ridge(P*30,2,92)); return dict(mic=n*.0012+dm*.001,c=mix(mix(hx(0x6b4038),hx(0x2a1512),ss(-.2,.5,n)),hx(0x521a1c),dm*.6),r=.6,m=0)
        for s in(1,-1):
            V_=[];F_=[]; n,m=11,8; yr={1:((.75,.55),(.5,-.95)),-1:((.6,.9),(.85,-.3))}[s]
            for i in range(m):
                t=i/(m-1); wd=.062*np.sqrt(max(0,1-(t*1.02-.42)**2/.36))+.004
                for k in range(n):
                    u=k/(n-1)*2-1; cr=1-sum(.4*ss(.17,0,abs(t-a))*ss(.35,0,abs(u-c)) for a,c in yr); b=K(s*(.056+.075*t),.048+.092*t*cr,-.045-.05*t); V_.append(b+np.array([s*.55,-.1,-.8])*u*wd*cr+np.array([s*.8,0,.55])*(.035*(u*u-.5)))
            for i in range(m-1):
                for k in range(n-1): F_.append((i*n+k,i*n+k+1,(i+1)*n+k+1,(i+1)*n+k)[::s])
            v,f=solid(np.array(V_),F_,.0055); sd='_L' if s>0 else '_R'; tt=np.clip((loc(v)[:,1]-.05)/.09,0,1); wk=np.zeros((len(v),len(B.names))); wk[:,B.names.index('Kulak1'+sd)]=1-tt*.7; wk[:,B.names.index('Kulak2'+sd)]=tt*.7; B.add('Kulak'+sd[1],v,f,wk,kulak,lv=2,dec=.7,uvk=.9)
            c=K(s*.05,.025,.078); v,f=sphere(c,.0125,10,7); B.add('Goz'+sd[1],v,f,'Head',eyeglow(c[1],c[0],(.75,.8,.18),(.08,.09,.02),.0095),lv=1,uvk=.9)
        # pençe + sivri uçlar
        X=[];Xw=[]
        for s,sd in((1,'_L'),(-1,'_R')):
            for bn,cx,cz,m_ in(('El3',.206,.6,1.8),('Ayak3',.19,-.075,1.7)):
                for x in(-.03,-.01,.01,.03): p=np.array([s*(cx+x*m_),.014,cz-abs(x)*.6-.004]); v,f=horn([p-[0,0,.012],p+[0,.007,.012],p+[0,-.009,.034]],.0095,6,6,.06,.7); X.append((v,f)); Xw.append(B.w(len(v),bn+sd))
        v,f=join(X); B.add('Pence',v,f,np.concatenate(Xw),bone(0x4a4030,0x15100c,3),lv=1,uvk=.4)
        # seyrek, ıslak tutamlar: yalnız kürk kalan yerde; sırt kesecikleri açık kalır
        Y=yon(V); Y/=np.linalg.norm(Y,axis=1,keepdims=True); kl=kel(V); z,y,x=V[:,2],V[:,1],np.abs(V[:,0]); ya=yara(V)
        def sec(m,n): k=np.nonzero(m&(kl<.45)&(ya>1.6))[0]; return R.choice(k,min(n,len(k)),False)
        for i,(k,l,rr,kb) in enumerate([(sec((z>.36)&(z<.62)&(y>.33),48),.085,.014,.5),(sec((z>-.25)&(z<.36)&(y>.45),70),.075,.0125,.45),(sec((z<-.12)&(z>-.36)&(y>.22),42),.08,.0125,.4),(sec((z>-.2)&(z<.4)&(y<.45)&(y>.2),30),.065,.011,.25)]):
            if len(k): v,f=tutam(V[k],Y[k],No[k],l,rr,5+i,3,kb); B.add(f'Tuy{i}',v,f,np.repeat(w[k],9,0),postmalz(0x14100d,0x5c4c3a,yon,1.6,.6,None,8),lv=1,uvk=.55)
        X=[] # bıyık
        for s in(1,-1):
            for i in range(5): a=K(s*.026,-.012+.006*(i%3),.27-.012*i); X.append(tube(np.array([a,a+[s*.045,.012-.008*i,.012-.01*i],a+[s*.09,.0-.016*i,-.01-.012*i]]),[.0018,.0014,.0006],3,False))
        v,f=join(X); B.add('Biyik',v,f,'BurunU',lambda P,N:dict(mic=np.zeros(len(P)),c=np.broadcast_to(hx(0x8a7a66),(len(P),3)),r=.6,m=0),lv=1,uvk=.2)
        return B
    def clips(B):
        r=B.r; g=[(f'K{i}',.035*i,1.1+.08*i) for i in range(2,8)]; C={a:r.klip(a,f,g) for a,f in(('Idle',18),('Attack',30),('Death',30))}
        # kaynak yürüyüş yerinde sıçrıyordu (ayak zamanın %6'sında yerde): adımlar burada kurulur. Ön ayak iki kemik, arka ayak bilekten çözülür, basan taban yere düz durur
        W0=B.W; ON=('Kol1','Kol2','El1'); X0=lambda b:W0[b][:3,3].copy(); Rx=lambda b:W0[b][:3,:3]
        def ayaklar(L,pp,t,faz,DUR,ADM,KALK,ez):
            for on,s_,o in faz:
                f=(t-o)%1; dz=0;dy=0
                if f<DUR: dz=ADM*(.5-f/DUR); eg=26*ss(.72,1,f/DUR)
                else: q=(f-DUR)/(1-DUR); dz=ADM*(-.5+q*q*(3-2*q)); dy=KALK*np.sin(np.pi*q)**.85; eg=26*(1-ss(0,.45,q))+30*np.sin(np.pi*q)-14*ss(.55,.85,q)*(1-ss(.85,1,q))
                D=anim.rv((1,0,0),eg)
                if on: a_='El1'+s_; X=X0(a_)+[0,dy+.09*np.sin(np.radians(max(0,eg))),dz+ez]; r.rot(L,pp,'Kol1'+s_,anim.rv((1,0,0),35)); r.bas(L,pp,'Kol1'+s_,'Kol2'+s_,a_,X,D@Rx(a_)); pc='El2'+s_; L[pc]=(D@Rx(a_)).T@anim.rv((1,0,0),eg*.2)@Rx(pc)
                else:
                    a_='Ayak1'+s_; X=X0(a_)+[0,dy+.1*np.sin(np.radians(max(0,eg))),dz+ez*.4]; bk='But3'+s_; r.bas(L,pp,'But1'+s_,'But2'+s_,bk,X+D@(X0(bk)-X0(a_)),D@Rx(bk)); L[a_]=(D@Rx(bk)).T@D@Rx(a_); pc='Ayak2'+s_; L[pc]=(D@Rx(a_)).T@anim.rv((1,0,0),eg*.2)@Rx(pc)
        kuy=lambda w,g_:[(f'K{i}',(0,1,0),g_*(.6+.25*i)*np.sin(w-.65*i)) for i in range(1,8)]
        dur0=C['Idle']
        def kos(t):  # alçak, telaşlı sıçrayış: arka çift iter, sırt yaylanır, burun yere yakın koklar
            L,pp=r.poz(dur0,0); w=2*np.pi*t; pp=pp+np.array([0,-.045+.026*np.sin(w-.9),.015*np.cos(w)])
            for b,ax,d in(('pelvis',(1,0,0),7*np.sin(w+.5)+2),('S1',(1,0,0),-7*np.sin(w+.3)),('S3',(1,0,0),-8*np.sin(w)),('S5',(1,0,0),6+5*np.sin(w-.4)),('N1',(1,0,0),-15-5*np.sin(w-.5)),('N3',(1,0,0),-9+4*np.sin(w-.9)),('Cene0',(1,0,0),3+3*np.sin(w)),('Kulak1_L',(1,0,0),-22),('Kulak1_R',(1,0,0),-22),*((f'K{i}',(1,0,0),(4+1.2*i)*np.sin(w-.8-.55*i)-(3 if i<4 else -3)) for i in range(1,8)),*kuy(w,5)): r.rot(L,pp,b,anim.rv(ax,d))
            ayaklar(L,pp,t,[(0,'_L',0.),(0,'_R',.08),(1,'_L',.46),(1,'_R',.56)],.38,.34,.075,.02); return L,pp
        def yuru(t):  # sinsi: karın alçak, baş iki yana koklar
            L,pp=r.poz(dur0,0); w=2*np.pi*t; pp=pp+np.array([.008*np.sin(w),-.03+.006*np.sin(2*w),0])
            for b,ax,d in(('pelvis',(0,1,0),5*np.sin(w)),('S3',(0,1,0),-5*np.sin(w-.3)),('S5',(0,1,0),-4*np.sin(w-.6)),('N1',(1,0,0),7+2*np.sin(2*w)),('N2',(0,1,0),7*np.sin(w-1)),('Head',(1,0,0),-4+3*np.sin(4*w)),*kuy(w,6)): r.rot(L,pp,b,anim.rv(ax,d))
            ayaklar(L,pp,t,[(0,'_L',0.),(1,'_L',.25),(0,'_R',.5),(1,'_R',.75)],.64,.19,.045,0.); return L,pp
        def dur(t):  # tetikte: kesik kesik koklar, kulak seğirir, kuyruk sürünür, sırt solur
            L,pp=r.poz(dur0,0); w=2*np.pi*t; kk=np.sin(18*w)*ss(-.1,.5,np.sin(2*w+.6)); n=np.sin(4*w); pp=pp+np.array([.01*np.sin(w),-.012+.005*n,0])
            for b,ax,d in(('S3',(1,0,0),1.6*n),('S5',(0,1,0),4*np.sin(w)),('N1',(1,0,0),-7+6*np.sin(2*w+.4)),('N2',(0,1,0),15*np.sin(w-.4)),('Head',(0,1,0),9*np.sin(w-1)),('Burun',(1,0,0),2.2*kk),('Cene0',(1,0,0),1+1.5*kk),('Kulak1_L',(0,1,0),16*ss(.8,1,np.sin(3*w))),('Kulak1_R',(0,1,0),-16*ss(.8,1,np.sin(3*w+2))),*kuy(w,7)): r.rot(L,pp,b,anim.rv(ax,d))
            ayaklar(L,pp,0,[(0,'_L',-.19),(0,'_R',-.11),(1,'_L',-.24),(1,'_R',-.14)],.38,.12,0,0.); return L,pp
        C['Idle']=r.kur('Idle',3.6,dur,20); C['Run']=r.kur('Run',.36,kos,40); C['Walk']=r.kur('Walk',.62,yuru,30)
        def vur(t):
            L,pp=r.poz(C['Idle'],0); e=ss(0,.2,t)*(1-ss(.25,1,t)); pp=pp+np.array([.015,-.03,-.06])*e
            for b,ax,d in(('S3',(1,0,0),-8),('N1',(1,0,0),-16),('N2',(0,1,0),18),('Head',(0,0,1),16),('Cene0',(1,0,0),14)): r.rot(L,pp,b,anim.rv(ax,d*e))
            return L,pp
        C['Hit']=r.kur('Hit',.42,vur); return C
    run('sican',build,clips,[('Run',k/6,(1.57,1.05,0)) for k in range(6)] if len(sys.argv)>2 else [('Idle',0,(1.57,1.05,0)),('Idle',.3,(.55,1.05,0)),('Run',.0,(1.57,1.05,0)),('Walk',.3,(1.57,1.05,0)),('Attack',.45,(.8,1.05,0)),('Death',1,(.9,1.05,.1))])
if __name__=='__main__': make()
