# Tazı ve kurt. tur: tazi (Kül Tazısı / Cehennem Köpeği: yanmış deri, sayılan kaburga, sırtta kemik dikenler, çatlaklarda kor) · kul (yoldaş Kül: sık kül rengi kürk, kalın yele)
from dort import *
def make(tur):
    tz=tur=='tazi'
    def build():
        r=Isk('zad_wolf','Bone'); B=Dort('kurt_'+tur,r.n,r.W,r); B.r=r; B.gain=1.15; B.camH=2.05; h=B.head; R=np.random.default_rng(4); a=.86 if tz else 1.; 
        # ---- gövde
        L=[elp('Bone_001',(0,.90,.24),(.155*a,.255,.25),.06),elp('Bone_001',(0,.93,.0),(.155*a,.215,.27),.06),elp('Bone_012',(0,.98 if tz else .94,-.28),(.105*a if tz else .135,.125 if tz else .175,.22),.07),kap('Bone_005',(0,1.07,-.15),(0,1.07,-.58),.09,.095,.06),elp('pelvis',(0,1.03,-.68),(.115,.125,.15),.06),
           kap('Bone_001',(0,1.14,.22),(0,1.12,-.15),.045,.04,.05),kap('Bone_005',(0,1.12,-.15),(0,1.145,-.6),.04,.045,.05),elp('Neck1',(0,1.1,.31),(.085,.11,.13),.06),kap('Neck1',(0,.98,.34),(0,1.06,.46),.17,.145,.06),kap('Neck2',(0,1.06,.44),(0,1.1,.54),.145,.13,.05),kap('Neck3',(0,1.1,.54),(0,1.14,.68),.125,.105,.05)]
        L+=ay([kap('FrontShoulder_L',(.075,1.09,.24),(.135,.82,.42),.07,.078,.045,.75),kap('FrontLeg1_L',(.13,.82,.42),(.135,.54,.235),.078,.05,.045,.85),kap('FrontLeg1_L',(.125,.92,.2),(.14,.56,.2),.05,.032,.05),kap('FrontLeg2_L',(.137,.53,.225),(.112,.36,.31),.05,.038,.03),kap('FrontLeg2_L',(.112,.36,.31),(.1,.18,.385),.036,.025,.03),elp('FrontLeg2_L',(.138,.535,.185),(.022,.035,.03),.03),
            elp('FrontLeg3_L',(.1,.175,.39),(.032,.036,.034),.03),kap('FrontLeg3_L',(.1,.17,.39),(.112,.05,.46),.026,.03,.03),elp('FrontToe_L',(.115,.036,.49),(.05,.034,.06),.02),
            kap('BackLeg1_L',(.075,1.0,-.68),(.13,.66,-.53),.115,.062,.05,.62),kap('BackLeg1_L',(.07,.93,-.78),(.125,.62,-.6),.062,.036,.05,.8),kap('BackLeg1_L',(.09,.98,-.55),(.14,.62,-.47),.05,.04,.06),kap('BackLeg2_L',(.138,.6,-.5),(.122,.43,-.62),.056,.036,.035),kap('BackLeg2_L',(.122,.43,-.62),(.11,.3,-.72),.03,.02,.03),elp('BackLeg3_L',(.11,.3,-.735),(.024,.036,.03),.025),kap('BackLeg3_L',(.11,.29,-.72),(.12,.06,-.65),.026,.028,.025),elp('BackToe_L',(.12,.034,-.6),(.048,.032,.06),.02)]
            +[kap('FrontToe_L',(.115+x,.036,.5),(.115+x*1.25,.024,.565-abs(x)*.5),.02,.016,.014) for x in(-.037,-.013,.013,.037)]+[kap('BackToe_L',(.12+x,.034,-.59),(.12+x*1.25,.023,-.525-abs(x)*.5),.02,.015,.014) for x in(-.035,-.012,.012,.035)])
        T=[h('Tail1'),h('Tail2'),h('Tail3'),h('Tail4'),np.array([0,.36 if tz else .33,-.95])]; q=(.034,.026,.02,.014,.006) if tz else (.045,.062,.075,.07,.02); L+=[kap(f'Tail{i+1}',T[i],T[i+1],q[i],q[i+1],.03) for i in range(4)]
        V,F,w=ag(L,B.names,.0165 if tz else .018)
        def yon(P): # kürk akışı: gövdede geriye, bacakta aşağı, boyunda geri-aşağı
            b=ss(.72,.5,P[:,1]); t=ss(-.78,-.86,P[:,2]); y=np.stack([P[:,0]*.6,-.35-b*1.6-t*1.5,-1+b*.9+t*.9],1); return y
        sirt=lambda P:ss(.98,1.14,P[:,1])
        if tz:
            f0=charli(yon)
            B.add('Govde',V,F,w,f0,lv=2,dec=.2)
        else:
            def alt(P,N,c,b,m): s=sirt(P)*ss(-.5,.3,m); c=mix(c,hx(0x17151a),s*.75); return mix(c,hx(0x8f8a84),ss(.75,.55,P[:,1])*ss(-.3,.4,-N[:,1])*.5)
            f0=postmalz(0x25222a,0x77726f,yon,1.,1.25,alt,3); B.add('Govde',V,F,w,f0,lv=2,dec=.17)
        # ---- baş: kendi düzleminde kurulur (u yukarı, v burna), 32° aşağı bakar
        th=np.radians(32); O=np.array([0,1.15,.70]); up=np.array([0,np.cos(th),np.sin(th)]); fw=np.array([0,-np.sin(th),np.cos(th)]); K=lambda x,u,v:np.array([x,0,0])+O+up*u+fw*v; loc=lambda P:np.stack([P[:,0],(P-O)@up,(P-O)@fw],1)
        def E_(b,c,r_,k): _,f,_=elp(b,c,r_); return b,lambda P:f(loc(P)),k
        def C_(b,a_,c,r0,r1,k,sx=1.): _,f,_=kap(b,a_,c,r0,r1,.01,sx); return b,lambda P:f(loc(P)),k
        H=[E_('Head',(0,.02,-.03),(.088,.08,.12),.03),C_('Head',(0,.045,.05),(0,.012,.325),.05,.027,.03),kap('Neck3',(0,1.125,.655),(0,1.085,.53),.092,.108,.05)]+ay([C_('Head',(.03,-.004,.1),(.021,-.012,.315),.034,.028,.022),C_('Head',(.036,.085,.085),(.075,.062,.0),.021,.026,.022),C_('Head',(.062,.02,.1),(.092,.0,-.01),.017,.024,.02),E_('Head',(.075,-.035,.0),(.036,.055,.07),.03),E_('Head',(.017,.018,.34),(.016,.017,.018),.012)])
        oy=ay([E_('Head',(.054,.046,.1),(.021,.018,.026),.012),E_('Head',(.011,.016,.362),(.0065,.0055,.012),.005)])+[C_('Head',(0,-.05,.06),(0,-.046,.31),.024,.016,.012)]
        v,f,wh=ag(H,B.names,.0088,oy,sig=.02)
        def bas(P,N):
            p=loc(P); q=f0(P,N); mz=ss(.1,.16,p[:,2]); nz=ss(.33,.345,p[:,2])*ss(-.012,.0,p[:,1]); kr=np.sin(p[:,2]*2*np.pi/.022+np.abs(p[:,0])*60)*ss(.12,.16,p[:,2])*ss(.29,.24,p[:,2])*ss(.0,.03,p[:,1]); ic=ss(-.028,-.042,p[:,1])*ss(.05,.03,np.abs(p[:,0]))*ss(.03,.07,p[:,2]); ey=np.exp(-((np.abs(p[:,0])-.054)**2+(p[:,1]-.046)**2+(p[:,2]-.1)**2)/.0009)
            q['mac']=(q.get('mac',0))*(1-.8*mz)*.55+kr*.0022; q['mic']=q['mic']*(1-.6*mz); q['c']=mix(q['c'],hx(0x0b0909),np.clip(nz+ey*.9,0,1)); q['c']=mix(q['c'],hx(0x3c0f0c),ic); q['r']=q['r']*(1-.55*np.clip(nz+ic,0,1)); q['cav']=np.clip(q['cav']*(1-.45*np.clip(ey,0,1)),0,1); q['c']=q['c']*(1+.25*kr)[:,None]; 
            if 'e' in q: q['e']=q['e']*(1-.7*mz)[:,None]
            return q
        B.add('Kafa',v,f,wh,bas,lv=2,dec=.17 if tz else .15,uvk=1.7)
        J=[C_('Jaw2',(0,-.105,.27),(0,-.103,.31),.02,.017,.02)]+ay([C_('Jaw1',(.066,-.05,-.01),(.045,-.09,.12),.026,.019,.02),C_('Jaw2',(.045,-.09,.12),(.016,-.105,.29),.018,.015,.02)])+[C_('Jaw2',(0,-.108,.1),(0,-.112,.28),.026,.014,.02)]
        v,f,wj=ag(J,B.names,.0088,sig=.02); 
        def cene(P,N): p=loc(P); q=f0(P,N); ic=ss(-.2,.35,(N@up))*ss(.03,.02,np.abs(p[:,0])); q['c']=mix(q['c'],hx(0x4a1410),ic); q['r']=q['r']*(1-.5*ic); q['mac']=q.get('mac',0)*.4; return q
        B.add('Cene',v,f,wj,cene,lv=2,dec=.22,uvk=1.3)
        # yanak eti: üst ve alt çeneyi menteşede bağlar, ağız açılınca gerilir (çene kopuk durmasın)
        for s in(1,-1):
            v,f=tube([K(s*.05,-.012,-.035),K(s*.056,-.045,.03),K(s*.05,-.062,.09),K(s*.04,-.066,.135)],[.03,.036,.026,.008],8,True,0,.5); B.add('Yanak'+'sa'[s<0],v,f,{'Head':.5,'Jaw1':.5},lambda P,N:dict(mic=fbm(P*150,2,19)*.0014,c=hx(0x3a1210)*(.7+.4*fbm(P*50,2,18))[:,None],r=.38,m=0),lv=1,uvk=.4)
        # diş, dil
        D=[]; E2=[]
        dis=lambda x,u,v_,l,r_,y=-1,g=.0:horn([K(x,u,v_),K(x*1.06,u+y*l*.55,v_+g),K(x*1.02,u+y*l,v_-l*.16+g)],r_,6,6,.05,.8)
        for s in(1,-1):
            D+=[dis(s*.031,-.03,.292,.072,.0125)]+[dis(s*(.034+.0014*i),-.028,.255-.03*i,(.028,.032,.038,.03)[i],.0098) for i in range(4)]+[dis(s*x,-.026,.318,.018,.006) for x in(.007,.018)]
            E2+=[dis(s*.019,-.096,.3,.046,.0095,1)]+[dis(s*(.026+.004*i),-.086,.26-.03*i,(.017,.02,.026,.02)[i],.0078,1) for i in range(4)]
        v,f=join(D); B.add('Dis_u',v,f,'Head',bone(0xb8a67e,0x5a3a1c),lv=1,uvk=.5); v,f=join(E2); B.add('Dis_a',v,f,'Jaw2',bone(0xb8a67e,0x5a3a1c),lv=1,uvk=.5)
        v,f=tube([K(0,-.09,.06),K(0,-.075,.16),K(0,-.078,.25),K(0,-.1,.335)],[.02,.024,.022,.008],8,True,0,.35); B.add('Dil',v,f,'Jaw2',lambda P,N:dict(mic=fbm(P*160,2,9)*.0012,c=hx(0x5e1c18)*(.8+.3*fbm(P*40,2,8))[:,None],r=.28,m=0),lv=1,uvk=.3)
        # kulak: içi oyuk, kenarı yırtık
        for s in(1,-1):
            V_=[];F_=[]; n,m=9,7; yr={1:(.62,.2),-1:(.45,-.1)}[s]
            for i in range(m):
                t=i/(m-1); wd=.046*(1-t)**.7*(1+.55*np.sin(t*3))+.0025
                for k in range(n): u=k/(n-1)*2-1; cr=1-.35*(ss(.1,0,abs(t-yr[0]))*ss(.3,0,abs(u-.9)))*(1 if tz else .4); b=K(s*(.06+.045*t),.052+.135*t*(.92 if tz else 1),-.035-.075*t); V_.append(b+np.array([s*.62,-.12,-.74])*u*wd*1.3*cr+np.array([s*.74,0,.62])*(.03*(1-t)*(u*u-.5)))
            for i in range(m-1):
                for k in range(n-1): F_.append((i*n+k,i*n+k+1,(i+1)*n+k+1,(i+1)*n+k)[::s])
            V_=np.array(V_); o=mesh(V_,F_); No=norms(o); bpy.data.objects.remove(o); v,f=solid(V_,F_,.009); B.add('Kulak'+'lr'[s<0],v,f,'Head',f0,lv=2,dec=.8,uvk=.8)
            v,f=sphere(K(s*.053,.045,.098),.0135,10,7); B.add('Goz'+'lr'[s<0],v,f,'Head',eyeglow(K(s*.053,.045,.098)[1],s*.053,(.95,.34,.05),(.14,.03,0),.006),lv=1,uvk=.15)
        # pençe
        X=[]; Xw=[]
        for s,sd in((1,'_L'),(-1,'_R')):
            for bn,cx,cz,xs in(('FrontToe',.115,.565,(-.037,-.013,.013,.037)),('BackToe',.12,-.525,(-.035,-.012,.012,.035))):
                for x in xs: p=np.array([s*(cx+x*1.25),.026,cz-abs(x)*.5+.006]); v,f=horn([p,p+[0,.004,.022],p+[0,-.018,.042]],.0088,6,6,.06,.7); X.append((v,f)); Xw.append(B.w(len(v),bn+sd))
        v,f=join(X); B.add('Pence',v,f,np.concatenate(Xw),bone(0x2c2620,0x0c0908,3),lv=1,uvk=.4)
        # tutamlar: ense yelesi, sırt, but, kuyruk, dirsek
        o=mesh(V,F); N=norms(o); bpy.data.objects.remove(o); Y=yon(V); Y/=np.linalg.norm(Y,axis=1,keepdims=True)
        def sec(m,n): k=np.nonzero(m)[0]; return R.choice(k,min(n,len(k)),False)
        z,y,x=V[:,2],V[:,1],np.abs(V[:,0]); G=[]
        if tz: G=[(sec((z>.2)&(z<.62)&(y>1.05),44),.1,.016,.5),(sec((z<.2)&(z>-.7)&(y>1.12)&(x<.05),26),.065,.013,.6),(sec(z<-.86,16),.085,.013,.4)]
        else: G=[(sec((z>.18)&(z<.66)&(y>.95),96),.15,.024,.42),(sec((z>.3)&(z<.6)&(y<.95)&(y>.72),40),.13,.022,.3),(sec((z<.2)&(z>-.75)&(y>1.08),70),.1,.02,.35),(sec((z<-.72)&(y>.55)&(y<1),34),.11,.02,.3),(sec(z<-.84,46),.13,.024,.4),(sec((z<.2)&(z>.1)&(y<.62)&(y>.45),12),.07,.014,.2),(sec((np.abs(z+.1)<.35)&(y<.78),34),.09,.018,.2)]
        for i,(k,l,rr,kb) in enumerate(G): v,f=tutam(V[k],Y[k],N[k],l,rr,5+i,3,kb); B.add(f'Tuy{i}',v,f,np.repeat(w[k],9,0),f0 if not tz else kilmalz(yon),lv=1,uvk=.55)
        if tz: # omurga dikenleri
            X=[];Xw=[]
            for i,zz in enumerate(np.linspace(.36,-.62,11)):
                k=np.argmin((z-zz)**2+x**2*4-(y*.05)); p=V[k]; l=.075*(1-.45*abs(i-3)/8)*R.uniform(.8,1.15); v,f=horn([p-[0,.025,0],p+[R.uniform(-.008,.008),l*.55,-.012],p+[0,l,-.05]],.017,7,7,.05,.75); X.append((v,f)); Xw.append(np.repeat(w[k][None],len(v),0))
            v,f=join(X); B.add('Diken',v,f,np.concatenate(Xw),bone(0x7d6e58,0x1a120d,5),lv=2,uvk=.7)
        return B
    def clips(B):
        def agiz(c,f):  # eski kliplerde çene hiç oynamıyordu: f(t 0-1) = açıklık (derece), başın yan ekseninde (kaynakta çene boyna bağlı: başı burada izler)
            n=len(c['t']); H=B.W['Head'][:3,:3]; Jb=B.W['Jaw1'][:3,:3]; c['q']['Jaw1']=anim.mq(np.stack([anim.qm(c['q']['Head'][i])@H.T@anim.rv((1,0,0),f(i/(n-1)))@Jb for i in range(n)])); return c
        r=B.r; g=[(f'Tail{i}',.045*i,1.15+.12*i) for i in(1,2,3,4)]; C={}
        for a,f in(('Idle',15),('Walk',24),('Run',30),('Attack',30),('Death',30)): C[a]=r.klip(a,f,g)
        def vur(t):
            L,pp=r.poz(C['Idle'],0); e=ss(0,.2,t)*(1-ss(.25,1,t)); pp=pp+np.array([.02,-.05,-.09])*e
            for b,ax,d in(('Bone_005',(1,0,0),-7),('Bone_001',(0,1,0),9),('Neck1',(1,0,0),-20),('Neck2',(0,1,0),20),('Head',(0,0,1),14)): r.rot(L,pp,b,anim.rv(ax,d*e))
            return L,pp
        def dur(t):  # tetikte bekleyiş: baş alçak, soluk, iki yana tarayan bakış, gövdeden geç gelen kuyruk (eski klip yere yatıyordu)
            L,pp=r.poz(dik,0); w=2*np.pi*t; n=np.sin(3*w); pp=pp+np.array([.012*np.sin(w),-.022+.006*n,.008*np.cos(w)])
            for b,ax,d in(('Bone_005',(1,0,0),2+1.3*n),('Bone_001',(1,0,0),-1.5-1.1*n),('Neck1',(1,0,0),9+1.5*np.sin(3*w-.5)),('Neck2',(0,1,0),9*np.sin(w-.3)),('Neck3',(1,0,0),-5),('Head',(0,1,0),11*np.sin(w-.7)),('Head',(1,0,0),2*np.sin(3*w-1)),*((f'Tail{i}',(0,1,0),(5+3*i)*np.sin(2*w-.5*i)) for i in(1,2,3,4))): r.rot(L,pp,b,anim.rv(ax,d))
            return L,pp
        dik=C['Idle']; C['Idle']=r.kur('Idle',4.,dur,24); C['Hit']=r.kur('Hit',.45,vur); sn=lambda k:(lambda t:np.sin(2*np.pi*k*t))
        for k,f in dict(Idle=lambda t:-5+2.5*sn(6)(t),Walk=lambda t:2+2*sn(2)(t),Run=lambda t:9+5*sn(1)(t),Hit=lambda t:16*np.sin(np.pi*t)**.6,Death=lambda t:14*ss(0,.4,t),Attack=lambda t:30*ss(.08,.36,t)*(1-ss(.43,.48,t))-7*ss(.43,.48,t)*(1-ss(.6,.9,t))).items(): agiz(C[k],f)
        return C
    run('kurt_'+tur,build,clips,[('Idle',0,(1.57,1.05,0)),('Idle',.3,(.55,1.05,0)),('Run',.3,(1.3,1.05,0)),('Attack',.45,(.8,1.05,0)),('Death',1,(.9,1.05,.1))])
def charli(yon):
    """yanmış, gerilmiş deri: kaburga, omur, kabuk çatlağında kor, sırtta kül"""
    def g(P,N):
        o=flesh(0x4a3b33,0x17110f,.5,31)(P,N); y=yon(P); y/=np.linalg.norm(y,axis=1,keepdims=True); ax=np.abs(P[:,0]); s=(P[:,2]+.42*(P[:,1]-.95))/.066; gv=ss(-.36,-.26,P[:,2])*ss(.3,.16,P[:,2])*ss(.74,.8,P[:,1])*ss(1.1,1.03,P[:,1])*ss(.035,.07,ax); kb=(.5+.5*np.cos(s*2*np.pi))**1.6*gv; om=(.5+.5*np.cos(P[:,2]/.062*2*np.pi))*ss(.05,.015,ax)*ss(1.1,1.14,P[:,1])*ss(.42,.3,P[:,2])*ss(-.78,-.66,P[:,2])
        kr=ridge(P*np.array([26,12,26]),3,33); d,_,_=cells(P,.07,34,.7); yn=ss(-.05,.35,fbm(P*3.6,3,35)); d2,_,_=cells(P,.16,41,.9); yk=ss(.12,.42,fbm(P*3.1,3,40)); c1=ss(.0032,0,d2)*yk; c0=np.maximum(ss(.010,0,d)*yn*.8,ss(.014,0,d2)*yk); kl=ss(.0,.5,N[:,1])*ss(-.35,.3,fbm(P*9,3,36))
        o['mac']=kb*.013-gv*.006+om*.012; o['mic']=o['mic']+(kr-.5)*.005-c1*.005+fbm(P*120,2,37)*.0009; o['c']=o['c']*(.55+.7*ss(.2,.75,kr))[:,None]*(1-.45*gv*(1-kb))[:,None]; o['c']=mix(o['c'],hx(0x0d0a09),c0*.75); o['c']=mix(o['c'],hx(0x857c72),kl*.55+om*.25); o['c']=mix(o['c'],hx(0x6a2414),kb*ss(.1,.5,fbm(P*14,3,38))*.5); o['r']=np.clip(.78-.18*kb-.1*c0+.1*kl,.3,1); o['cav']=np.clip(o['cav']*(1-.45*gv*(1-kb))*(1-.4*c1),0,1); o['e']=mix((0,0,0),(1.,.2,.02),c1*ss(-.1,.4,fbm(P*7,2,39)+.2)*.8); return o
    return g
def kilmalz(yon): return postmalz(0x0e0b0a,0x4c443e,yon,1.2,.6,None,8)
if __name__=='__main__': make('tazi')
