# Buz Ayısı: donmuş diyarın aç devi. Omuz kamburundan ve ön kollarından buz fışkırır, keçeleşmiş postu buz bağlamış, böğrü çökük, ağzı kanlı.
from dort import *
SIL='Ursidae_Armature_Ursidae_'
def build():
    r=Isk('zad_polarbear',SIL+'Pelvis',SIL); B=Dort('ayi',r.n,r.W,r); B.r=r; B.gain=1.1; B.camH=2.2; h=B.head; R=np.random.default_rng(9)
    L=[elp('Spine_2',(0,.86,.1),(.31,.34,.33),.09),elp('Spine_2',(0,1.1,.1),(.2,.2,.24),.1),elp('Spine_1',(0,.84,-.28),(.27,.27,.32),.1),elp('Spine',(0,.86,-.55),(.25,.27,.27),.09),elp('pelvis',(0,.9,-.8),(.23,.24,.22),.09),kap('Spine_1',(0,1.12,.0),(0,1.08,-.7),.07,.075,.08),
       elp('Spine_3',(0,.95,.36),(.2,.22,.2),.09),kap('Neck',(0,.96,.38),(0,.91,.6),.19,.15,.07),kap('Neck',(0,.82,.4),(0,.8,.58),.13,.1,.07),elp('pelvis',(0,.9,-1.02),(.06,.07,.06),.05)]
    L+=ay([kap('Upperarm_L',(.17,1.06,.12),(.31,.76,.24),.15,.15,.07,.85),kap('Arm_L',(.31,.78,.2),(.335,.46,.1),.15,.105,.06),kap('Arm_L',(.3,.84,.06),(.34,.48,.05),.09,.07,.06),kap('Forearm_L',(.335,.46,.1),(.33,.12,.15),.105,.082,.05),kap('Forearm_L',(.345,.44,.06),(.345,.26,.09),.06,.04,.05),elp('Paw_L',(.33,.075,.2),(.105,.068,.125),.04),
        kap('Leg_L',(.15,.92,-.76),(.24,.6,-.6),.19,.135,.07,.8),kap('Foreleg_L',(.24,.62,-.62),(.235,.36,-.7),.13,.085,.06),kap('Shin_L',(.235,.38,-.7),(.23,.12,-.76),.085,.062,.05),elp('Ankle_L',(.23,.1,-.8),(.06,.07,.06),.04),elp('Foot_L',(.23,.05,-.68),(.085,.05,.13),.035)]
        +[kap('Claw_L',(.33+x,.06,.26),(.33+x*1.15,.036,.335-abs(x)*.45),.036,.027,.02) for x in(-.078,-.039,0,.039,.078)]+[kap('Toe_L',(.23+x,.042,-.6),(.23+x*1.1,.03,-.545-abs(x)*.4),.026,.02,.018) for x in(-.058,-.02,.02,.058)])
    V,F,w=ag(L,B.names,.023)
    def yon(P): b=ss(.7,.45,P[:,1]); o=ss(.45,.6,P[:,2]); return np.stack([P[:,0]*.5,-.55-b*1.5,-1+b*.95-o*.1],1)
    def alt(P,N,c,b,m):
        k=ss(.42,.15,P[:,1]); c=mix(c,hx(0x2b2622),k*.55); bz=ss(.0,.55,fbm(P*2.2,2,41)+.25)*ss(.15,.75,N[:,1])*ss(.86,1.05,P[:,1])*ss(.62,.4,P[:,2]); c=mix(c,hx(0x9fb4be),bz*.38); s=ss(.5,.72,P[:,2])*ss(.95,.8,P[:,1]); return mix(c,hx(0x3a0f0c),s*ss(-.25,.35,fbm(P*9,3,42))*.7)
    f0=postmalz(0x23262b,0x7d8286,yon,.62,1.25,alt,8); B.add('Govde',V,F,w,f0,lv=2,dec=.17)
    # ---- baş: burun 20° aşağı; geniş, basık, kırık çeneli
    th=np.radians(20); O=np.array([0,.9,.68]); up=np.array([0,np.cos(th),np.sin(th)]); fw=np.array([0,-np.sin(th),np.cos(th)]); K=lambda x,u,v:np.array([x,0,0])+O+up*u+fw*v; loc=lambda P:np.stack([P[:,0],(P-O)@up,(P-O)@fw],1)
    def E_(b,c,r_,k): _,f,_=elp(b,c,r_); return b,lambda P:f(loc(P)),k
    def C_(b,a_,c,r0,r1,k,sx=1.): _,f,_=kap(b,a_,c,r0,r1,.01,sx); return b,lambda P:f(loc(P)),k
    H=[E_('Head',(0,.03,-.03),(.135,.115,.15),.04),C_('Head',(0,.05,.08),(0,.012,.33),.07,.046,.04),C_('Neck',(0,.0,-.05),(0,-.02,-.2),.13,.16,.07)]+ay([C_('Head',(.04,-.012,.12),(.032,-.02,.325),.05,.04,.03),C_('Head',(.045,.098,.1),(.1,.08,.0),.026,.03,.025),E_('Head',(.105,-.02,.0),(.05,.075,.09),.04),E_('Head',(.024,.022,.355),(.021,.02,.02),.014)])
    oy=ay([E_('Head',(.068,.056,.128),(.022,.018,.026),.014),E_('Head',(.015,.02,.378),(.009,.007,.014),.006)])+[C_('Head',(0,-.066,.08),(0,-.06,.33),.036,.026,.016)]
    v,f,wh=ag(H,B.names,.0125,oy,sig=.03)
    def bas(P,N):
        p=loc(P); q=f0(P,N); mz=ss(.12,.2,p[:,2]); nz=ss(.345,.362,p[:,2])*ss(-.014,.0,p[:,1]); kr=np.sin(p[:,2]*2*np.pi/.03+np.abs(p[:,0])*50)*ss(.14,.19,p[:,2])*ss(.32,.26,p[:,2])*ss(.0,.04,p[:,1]); ic=ss(-.036,-.052,p[:,1])*ss(.066,.045,np.abs(p[:,0]))*ss(.04,.09,p[:,2]); ey=np.exp(-((np.abs(p[:,0])-.068)**2+(p[:,1]-.056)**2+(p[:,2]-.128)**2)/.0014)
        q['mac']=q.get('mac',0)*(1-.8*mz)*.6+kr*.0035; q['mic']=q['mic']*(1-.55*mz); q['c']=mix(q['c'],hx(0x0b0a0b),np.clip(nz+ey*.9,0,1)); q['c']=mix(q['c'],hx(0x4a1410),ic); q['c']=mix(q['c'],hx(0x4a120e),mz*ss(-.1,.4,fbm(P*14,3,5))*ss(.05,-.03,p[:,1])*.75); q['r']=q['r']*(1-.55*np.clip(nz+ic,0,1)); q['cav']=np.clip(q['cav']*(1-.45*np.clip(ey,0,1)),0,1); q['c']=q['c']*(1+.2*kr)[:,None]; return q
    B.add('Kafa',v,f,wh,bas,lv=2,dec=.17,uvk=1.7)
    J=[C_('Head_Bottom',(0,-.128,.26),(0,-.125,.31),.032,.026,.03)]+ay([C_('Head_Bottom',(.09,-.06,-.02),(.058,-.11,.12),.042,.032,.03),C_('Head_Bottom',(.058,-.11,.12),(.024,-.128,.3),.03,.024,.03)])+[C_('Head_Bottom',(0,-.13,.08),(0,-.135,.27),.04,.024,.03)]
    v,f,wj=ag(J,B.names,.012,sig=.02)
    def cene(P,N): p=loc(P); q=f0(P,N); ic=ss(-.2,.35,N@up)*ss(.045,.03,np.abs(p[:,0])); q['c']=mix(q['c'],hx(0x4a120e),np.clip(ic+ss(.05,.25,p[:,2])*.5,0,1)); q['r']=q['r']*(1-.5*ic); q['mac']=q.get('mac',0)*.4; return q
    B.add('Cene',v,f,wj,cene,lv=2,dec=.22,uvk=1.3)
    for s in(1,-1): v,f=tube([K(s*.072,-.015,-.04),K(s*.08,-.05,.03),K(s*.072,-.075,.1),K(s*.056,-.08,.15)],[.045,.05,.036,.01],8,True,0,.5); B.add('Yanak'+'sa'[s<0],v,f,{'Head':.5,'Head_Bottom':.5},lambda P,N:dict(mic=fbm(P*110,2,19)*.002,c=hx(0x3a1210)*(.7+.4*fbm(P*40,2,18))[:,None],r=.38,m=0),lv=1,uvk=.4)
    dis=lambda x,u,v_,l,r_,y=-1:horn([K(x,u,v_),K(x*1.05,u+y*l*.55,v_),K(x*1.02,u+y*l,v_-l*.16)],r_,6,6,.05,.8); D=[];E2=[]
    for s in(1,-1):
        D+=[dis(s*.046,-.04,.318,.092,.0185)]+[dis(s*(.05+.003*i),-.042,.27-.04*i,(.03,.036,.034)[i],.0125) for i in range(3)]+[dis(s*x,-.036,.35,.024,.009) for x in(.011,.028)]
        E2+=[dis(s*.032,-.118,.31,.068,.016,1)]+[dis(s*(.04+.007*i),-.106,.26-.04*i,(.024,.03,.028)[i],.011,1) for i in range(3)]
    v,f=join(D); B.add('Dis_u',v,f,'Head',bone(0xa8996e,0x4a2c14),lv=1,uvk=.5); v,f=join(E2); B.add('Dis_a',v,f,'Head_Bottom',bone(0xa8996e,0x4a2c14),lv=1,uvk=.5)
    v,f=tube([K(0,-.12,.06),K(0,-.1,.16),K(0,-.1,.25),K(0,-.118,.32)],[.03,.036,.032,.012],8,True,0,.35); B.add('Dil',v,f,'Head_Bottom',lambda P,N:dict(mic=fbm(P*120,2,9)*.0016,c=hx(0x4a1a22)*(.8+.3*fbm(P*30,2,8))[:,None],r=.28,m=0),lv=1,uvk=.3)
    for s in(1,-1):
        v,f=sphere(K(s*.112,.125,-.035),.05,10,7); v=v+(v-K(s*.112,.125,-.035))@np.diag([.15,.25,-.6]); B.add('Kulak'+'lr'[s<0],v,f,'Head',f0,lv=2,dec=.6,uvk=.8)
        v,f=sphere(K(s*.073,.057,.13),.022,10,7); B.add('Goz'+'lr'[s<0],v,f,'Head',eyeglow(K(s*.073,.057,.13)[1],s*.073,(.45,.95,1.25),(.05,.16,.28),.02),lv=1,uvk=.9)
    X=[];Xw=[]
    for s,sd in((1,'_L'),(-1,'_R')):
        for bn,cx,cz,xs,l in(('Claw',.33,.335,(-.078,-.039,0,.039,.078),1.),('Toe',.23,-.545,(-.058,-.02,.02,.058),.6)):
            for x in xs: p=np.array([s*(cx+x*1.15),.044,cz-abs(x)*.45+.008]); v,f=horn([p,p+np.array([0,.008,.05])*l,p+np.array([0,-.036,.098])*l],.0165*(.6+.4*l),6,7,.05,.7); X.append((v,f)); Xw.append(B.w(len(v),bn+sd))
    v,f=join(X); B.add('Pence',v,f,np.concatenate(Xw),bone(0x25211e,0x0a0808,3),lv=1,uvk=.45)
    o=mesh(V,F); N=norms(o); bpy.data.objects.remove(o); Y=yon(V); Y/=np.linalg.norm(Y,axis=1,keepdims=True); z,y,x=V[:,2],V[:,1],np.abs(V[:,0]); sec=lambda m,n:(lambda k:R.choice(k,min(n,len(k)),False))(np.nonzero(m)[0])
    for i,(k,l,rr,kb) in enumerate([(sec((z>.2)&(z<.62)&(y>.95),64),.19,.036,.35),(sec((z>.25)&(z<.62)&(y<.85)&(y>.66),40),.22,.034,.1),(sec((np.abs(z+.2)<.42)&(y<.68)&(y>.54)&(x<.2),50),.15,.034,.1),(sec((z<.2)&(z>-.95)&(y>1.02),60),.14,.032,.3),(sec((x>.24)&(y>.42)&(y<.66)&(z<.12),30),.09,.024,.3)]): v,f=tutam(V[k],Y[k],N[k],l,rr,5+i,3,kb); B.add(f'Tuy{i}',v,f,np.repeat(w[k],9,0),postmalz(0x24262b,0x8b9094,yon,.62,.8,None,8),lv=1,uvk=.55)
    # buz: kambur, sırt ve ön kolda kırık prizmalar; kökü postun içinde
    def buz(P,N): q=fbm(P*np.array([26,7,26]),3,61); c=mix(np.repeat(hx(0x1c3442)[None],len(P),0),hx(0xa9c6d2),ss(-.35,.5,q+N[:,1]*.35)); return dict(mac=q*.004,mic=fbm(P*90,2,62)*.0012,c=c,r=.2+.25*ss(.1,.5,q),m=0,cav=.75+.25*ss(-.4,.3,q))
    X=[];Xw=[]
    def kris(k,l,g,d):
        p=V[k]-d*l*.22; a=np.cross(d,[.3,.2,1.]); a/=np.linalg.norm(a); b=np.cross(d,a); n=6; ry=R.uniform(.72,1.15,n); th_=np.arange(n)/n*2*np.pi+R.uniform(0,1); S=[]
        for t,q in((0,.8),(.35,1.),(.78,.72)): S+=[p+d*l*t+(a*np.cos(u)+b*np.sin(u))*g*q*e for u,e in zip(th_,ry)]
        S.append(p+d*l+a*g*R.uniform(-.3,.3)); f=[(i*n+j,i*n+(j+1)%n,(i+1)*n+(j+1)%n,(i+1)*n+j) for i in(0,1) for j in range(n)]+[(2*n+j,2*n+(j+1)%n,3*n) for j in range(n)]; X.append((np.array(S),f)); Xw.append(np.repeat(w[k][None],len(S),0))
    for zz,xx,l,g in((.24,.05,.4,.062),(.12,-.09,.5,.075),(.1,.13,.34,.055),(-.04,.03,.44,.066),(.3,-.13,.28,.05),(-.12,-.13,.3,.05),(-.26,.06,.3,.05),(-.44,-.05,.24,.044),(-.62,.05,.18,.036),(.02,.22,.22,.042),(.0,-.24,.24,.042)):
        k=np.argmin((z-zz)**2+(V[:,0]-xx)**2-(y*.6)); kris(k,l,g,(lambda d:d/np.linalg.norm(d))(np.array([xx*1.6,1.,-.38])+R.normal(0,.1,3)))
    for s in(1,-1):
        for yy,l in((.66,.2),(.55,.24),(.42,.17)): k=np.argmin((y-yy)**2+(V[:,0]-s*.44)**2+(z-.08)**2); kris(k,l,.036,(lambda d:d/np.linalg.norm(d))(np.array([s*.9,.55,-.45])+R.normal(0,.12,3)))
    v,f=join(X); B.add('Buz',v,f,np.concatenate(Xw),buz,lv=2,smooth=False,uvk=.9) if 'smooth' in B.add.__code__.co_varnames else B.add('Buz',v,f,np.concatenate(Xw),buz,lv=2,uvk=.9)
    return B
def clips(B):
    r=B.r; C={}; sn=lambda k:(lambda t:np.sin(2*np.pi*k*t))
    for a,f in(('Idle',20),('Walk',24),('Run',30),('Attack',30)): C[a]=r.klip(a,f)
    dik=C['Idle']
    def vur(t):
        L,pp=r.poz(dik,0); e=ss(0,.2,t)*(1-ss(.25,1,t)); pp=pp+np.array([.02,-.04,-.08])*e
        for b,ax,d in(('Spine_1',(1,0,0),-6),('Spine_2',(0,1,0),8),('Neck',(1,0,0),-16),('Head',(0,1,0),20)): r.rot(L,pp,b,anim.rv(ax,d*e))
        return L,pp
    def ol(t): # ön ayakları çözülür, burnu üstüne çöker, sonra yana devrilir
        L,pp=r.poz(dik,0); a=ss(0,.38,t); b=ss(.34,.8,t)**1.3; s=np.sin(np.pi*ss(.78,1,t))*.035; pp=pp*np.array([1,1,1])+np.array([-.28*b,-.2*a-.4*b+s,.06*a])
        r.rot(L,pp,'pelvis',anim.rv((1,0,0),13*a*(1-b))); r.rot(L,pp,'pelvis',anim.rv((0,0,1),82*b))
        for q in 'LR':
            r.rot(L,pp,'Upperarm_'+q,anim.rv((1,0,0),34*a)); r.rot(L,pp,'Forearm_'+q,anim.rv((1,0,0),-52*a+22*b)); r.rot(L,pp,'Foreleg_'+q,anim.rv((1,0,0),26*a))
        r.rot(L,pp,'Neck',anim.rv((1,0,0),24*a-12*b)); r.rot(L,pp,'Head',anim.rv((1,0,0),14*a)); return L,pp
    C['Hit']=r.kur('Hit',.5,vur); C['Death']=r.kur('Death',1.5,ol)
    H=B.W['Head'][:3,:3]; Jb=B.W['Head_Bottom'][:3,:3]
    for k,f in dict(Idle=lambda t:-3+3*sn(2)(t),Walk=lambda t:2+2*sn(1)(t),Run=lambda t:9+5*sn(1)(t),Hit=lambda t:18*np.sin(np.pi*t)**.6,Death=lambda t:20*ss(0,.4,t),Attack=lambda t:28*ss(.08,.32,t)*(1-ss(.5,.62,t))).items(): c=C[k]; n=len(c['t']); c['q']['Head_Bottom']=np.repeat(anim.mq((H.T@Jb)[None]),n,0) if 0 else anim.mq(np.stack([H.T@anim.rv((1,0,0),f(i/(n-1)))@Jb for i in range(n)]))
    return C
if __name__=='__main__': run('ayi',build,clips,[('Idle',0,(1.57,1.05,0)),('Idle',.4,(.55,1.05,0)),('Run',.3,(1.3,1.05,0)),('Attack',.4,(.8,1.05,0)),('Death',1,(.9,1.05,.1))])
