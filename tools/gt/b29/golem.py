# Golem: ayağa kalkmış moloz yığını. Kocaman omuz ve yumruk, gövdeye gömülü küçük baş; kaya blokları birbirine sürtünür, aralarından içindeki şey sızar.
# tur: tas (yosunlu mezar taşı + rün) · ates (bazalt + kor yarıklar) · buz (kirli buz + kırağı dikenleri)
from malz import *
def kaya(c,r,seed,yon=None,cut=11,lo=.55,n=20,m=13):
    """düzlemlerle yontulmuş blok; yon: uzun ekseni (y) bu yöne döner"""
    R=np.random.default_rng(seed); v,f=sphere((0,0,0),1.,n,m); d=v/np.maximum(np.linalg.norm(v,axis=1,keepdims=True),1e-9); q=R.normal(size=(cut,3)); q/=np.linalg.norm(q,axis=1,keepdims=True); q=np.concatenate([q,np.eye(3),-np.eye(3)]); h=R.uniform(lo,.86,len(q))
    k=np.min(np.where(d@q.T>1e-3,h/np.maximum(d@q.T,1e-3),9),1); v=d*np.minimum(k,1.05)[:,None]*np.asarray(r)
    if yon is not None: y=np.asarray(yon,float); y/=np.linalg.norm(y); x=np.cross(y,(0,0,1) if abs(y[2])<.9 else (1,0,0)); x/=np.linalg.norm(x); v=v@np.stack([x,y,np.cross(x,y)])
    return v+np.asarray(c),f
def tas(tur,k=1,run=None,bas=1.):
    A=dict(tas=(0x5d5850,0x24211d),ates=(0x2b2624,0x0c0908),buz=(0x3d5562,0x0e1a22))[tur]
    def g(P,N):
        n=fbm(P*5,4,11+k); f=fbm(P*34,4,12+k); d,i,_=cells(P,.17,13+k,.45); d2,_,_=cells(P,.055,14+k,.5); a=ss(-.25,.35,n); cr=ss(.009,0,d); c2=ss(.0025,0,d2)*a; st=ridge(P*np.array([14,46,14]),3,15+k)
        c=mix(hx(A[0]),hx(A[1]),ss(-.35,.45,-n*.9+f*.5))*(.78+.44*RV[i%4096])[:,None]; c=mix(c,c*.25,np.clip(cr+c2*.6,0,1)); mic=f*.0045+(st-.5)*.004-cr*.012-c2*.004; up=N[:,1]; o=dict(m=0,cav=1-.75*cr-.4*c2)
        if tur=='tas':
            y=ss(.3,.85,up*.75+fbm(P*7,4,16+k)*.8); c=mix(c,mix(hx(0x23261a),hx(0x3d3f28),ss(-.3,.4,f)),y*.7); mic=mic+y*(.004+.004*fbm(P*90,2,17)); o.update(r=.86+.1*y)
        elif tur=='ates':
            hv=ss(-.02,.42,fbm(P*3.2,3,18))*bas; w=cr*hv; c=mix(c,hx(0x6c625a),ss(.2,.8,up*.6+n)*.4); c=c+(ss(.03,0,d)*hv)[:,None]*np.array([.07,.008,0]); o.update(r=.82-.2*ss(.1,.5,-n),e=mix((0,0,0),(.8,.085,.004),w*ss(.0055,.0,d)*(.35+.65*ss(-.2,.4,fbm(P*11,3,20)))))
        else:
            y=ss(.25,.85,up*.8+fbm(P*8,4,16+k)*.7); c=mix(c,hx(0x8296a0),y*.6); c=mix(c,hx(0x90a8b2),(ss(.004,0,d)+.5*c2)*.35); mic=mic*.6+y*.003; o.update(r=.3+.55*y+.12*ss(-.2,.4,f))
        if run is not None and tur=='tas': # göğüste oyulmuş, sönmeye yüz tutmuş mühür
            q=P-run; q=q[:,:2]; l=np.hypot(q[:,0],q[:,1]); t=np.arctan2(q[:,1],q[:,0]); z=(N[:,2]>.15); s=np.minimum(np.abs(l-.115),np.where(l<.115,np.minimum(np.abs(q[:,0]),np.minimum(np.abs(q[:,1]-.05),np.abs(q[:,1]+.035+np.abs(q[:,0])*.5))),9)); e=ss(.0095,.004,s)*z; mic=mic-e*.014; c=mix(c,c*.3,e); o['e']=mix((0,0,0),(.62,.30,.07),e*ss(-.45,.25,fbm(P*9,3,19))); o['cav']=o['cav']*(1-.4*e)
        return dict(o,mic=mic,c=c)
    return g
def make(tur):
    def build():
        M='macrodetails/'; V,F,ws,names,W,rig=body([(M+'caucasian-male-young',1.),(M+'universal-male-young-maxmuscle-averageweight',1.1)],{'pelvis':(1,1.,1.),'spine_01':(1,1.3,1.3),'spine_02':(1,1.6,1.45),'spine_03':(1.,1.55,1.3),'neck_01':(.45,1.6,1.6),'Head':(.7,.7,.7),'clavicle':(1.9,1.4),'upperarm':(1.05,1.15),'lowerarm':(1.2,1.1),'hand':(1.2,1.2),'finger':(.8,1.2),'thigh':(.72,1.),'calf':(.72,.95),'foot':(1.,1.3),'ball':(.9,1.3)})
        B=Boss('golem_'+tur,names,W,rig); h=B.head; B.gain=dict(tas=1.35,ates=1.2,buz=1.25)[tur]; R=np.random.default_rng(7); sd=[20]; T=lambda k=1,**o: tas(tur,k,**o); say('gövde',V.min(0),V.max(0),*[(n,np.round(h(n),2)) for n in('pelvis','spine_03','Head','upperarm_l','lowerarm_l','hand_l','calf_l','foot_l','ball_l')])
        def K(c,r,yon=None,**o): sd[0]+=1; return kaya(c,r,sd[0],yon,**o)
        # içteki karanlık öz: bloklar ayrılınca boşluk görünmez
        k={'tas':charred([],2,.3,0,0x1c1713),'ates':charred([(h('spine_03'),.12),(h('spine_01'),.06)],2,.2,1.6,0x2a100a),'buz':flesh(0x1c2c36,0x0a1218,.2,3)}[tur]; B.add('Oz',V,F,ws,k,lv=1,dec=.12,uvk=.45)
        p,s1,s3,hd=h('pelvis'),h('spine_01'),h('spine_03'),h('Head'); L=[]
        # gövde: tek büyük göğüs bloğu, sırtta kamburlaşan kayalar, belde sıkışmış moloz
        c=s3+np.array([0,.05,.13]); B.add('Gogus',*join([K(c,(.34,.29,.24),n=28,m=18,cut=15),K(c+[0,-.24,.03],(.235,.15,.17))]),'spine_03',T(3,run=c+np.array([0,.09,.2])),lv=3,dec=.32,uvk=1.6)
        for x,y,z,r in((-.17,.16,-.14,.19),(.19,.14,-.13,.2),(.0,.26,-.13,.17),(-.06,-.03,-.2,.2),(.17,-.08,-.17,.15),(-.22,-.12,-.1,.14)): L.append(K(s3+[x,y,z],(r*1.1,r*.9,r)))
        B.add('Sirt',*join(L),'spine_03',T(5),lv=2,dec=.32,uvk=1.4); L=[K(s1+[x,y,z],(r,r*.8,r)) for x,y,z,r in((.12,.02,.07,.14),(-.12,.05,.06,.13),(0,.0,-.1,.15),(.0,.09,.09,.12),(-.17,-.02,-.04,.11),(.17,.07,-.04,.1))]; B.add('Bel',*join(L),{'spine_01':.7,'spine_02':.3},T(6),lv=2,dec=.32,uvk=.9)
        L=[K(p+[x,y,z],(r,r*.85,r)) for x,y,z,r in((0,.0,.08,.16),(0,.02,-.09,.17),(.16,.02,0,.13),(-.16,.0,0,.13),(.0,-.12,.03,.1))]; B.add('Kalca',*join(L),'pelvis',T(7),lv=2,dec=.32,uvk=.9)
        # baş: omuzlara gömülü kütük; alın levhası gözleri gölgeler
        o=hd+np.array([0,.03,.09]); B.add('Bas',*join([K(o,(.115,.13,.125),n=22,m=14),K(o+[0,-.085,.045],(.09,.05,.085)),K(o+[0,.055,.085],(.125,.032,.06),lo=.75),K(o+[0,.12,-.05],(.1,.07,.1))]),'Head',T(9,bas=.25),lv=3,dec=.32,uvk=1.2)
        G=dict(tas=((1.,.55,.14),(.12,.04,.0)),ates=((1.,.42,.06),(.3,.03,.0)),buz=((.35,.8,1.),(.02,.07,.12)))[tur]
        for q in(1,-1): v,f=sphere(o+[q*.045,.012,.112],(.021,.014,.014),10,8); B.add('Goz',v,f,'Head',eyeglow(o[1]+.012,o[0]+.045,*G,.016),lv=1,uvk=.2)
        for q,b in((1,'l'),(-1,'r')):
            a,e,w,m=h('upperarm_'+b),h('lowerarm_'+b),h('hand_'+b),h('middle_01_'+b); d=np.array([q,0,0.]); g=1.12 if q<0 else 1. # sağ kol daha iri: siluet bakışımsız
            B.add('Omuz'+b,*join([K(a+[q*.0,.05,0],np.array([.2,.19,.2])*g,n=26,m=17,cut=14),K(a+[-q*.06,.2,-.04],np.array([.12,.09,.12])*g),K(a+[q*.13,.14,-.02],np.array([.09,.1,.09])*g)]),{'upperarm_'+b:.7,'clavicle_'+b:.3},T(11+q),lv=3,dec=.32,uvk=1.4)
            B.add('Pazu'+b,*join([K(a*.45+e*.55,(.115*g,.13,.115*g),d),K(e+[0,.0,-.03],np.array([.1,.1,.1])*g)]),'upperarm_'+b,T(14+q),lv=2,dec=.32,uvk=.8)
            B.add('Kol'+b,*join([K(e*.55+w*.45,(.15*g,.17,.15*g),d,n=22,m=14),K(e*.15+w*.85+[0,.05,.02],np.array([.12,.11,.13])*g),K(e*.4+w*.6+[0,.12,-.05],np.array([.1,.07,.08])*g)]),'lowerarm_'+b,T(17+q),lv=3,dec=.32,uvk=1.3)
            c=w*.3+m*.7; L=[K(c,np.array([.14,.12,.14])*g,n=22,m=14)]+[K(c+np.array([q*(.1+.015*(j%2)),-.045,-.095+.063*j])*g,np.array([.055,.06,.038])*g,lo=.7) for j in range(4)]+[K(c+np.array([q*.02,-.06,.13])*g,np.array([.05,.045,.05])*g)]; B.add('Yumruk'+b,*join(L),'hand_'+b,T(20+q),lv=3,dec=.32,uvk=1.3)
            t,cf,ft,bl=h('thigh_'+b),h('calf_'+b),h('foot_'+b),h('ball_'+b); u=np.array([0,-1.,0])
            B.add('But'+b,*join([K(t*.5+cf*.5,(.165,.18,.17),u),K(t*.85+cf*.15+[q*.05,0,0],(.13,.11,.13))]),'thigh_'+b,T(23+q),lv=2,dec=.32,uvk=.9); B.add('Baldir'+b,*join([K(cf*.45+ft*.55,(.16,.165,.165),u),K(cf+[0,.0,.03],(.145,.13,.14))]),'calf_'+b,T(26+q),lv=2,dec=.32,uvk=.9)
            z=(ft+bl)/2; z[1]=.055; B.add('Ayak'+b,*join([K(z,(.15,.085,.2),lo=.75),K([bl[0]+q*.05,.04,bl[2]+.09],(.065,.05,.075)),K([bl[0]-q*.05,.04,bl[2]+.095],(.065,.05,.075))]),'foot_'+b,T(29+q),lv=2,dec=.32,uvk=.9)
        if tur!='tas': # ates: sırttan fışkıran bazalt dilimleri · buz: kırağı dikenleri
            L=[]
            for j in range(11 if tur=='buz' else 7): x=R.uniform(-.27,.27); y=R.uniform(-.02,.27); a_=s3+np.array([x,y,-.2]); dr=np.array([x*1.5+R.normal(0,.15),.75+R.uniform(0,.5),-.65]); dr/=np.linalg.norm(dr); l=R.uniform(.16,.36); L.append(horn(np.array([a_,a_+dr*l*.5,a_+dr*l]),R.uniform(.035,.06),6,6,.06,.8))
            B.add('Diken',*join(L),'spine_03',T(33),lv=2,dec=.32,uvk=.8)
        else: # mezar taşı kırığı ve zincir: dağılmış mezarlıktan kalkmış
            nx,ny=13,17; g=np.array([[(x/(nx-1)-.5)*2,y/(ny-1),0] for y in range(ny) for x in range(nx)]); v=g*[.12,.44,1]; top=.30+.14*np.sqrt(np.clip(1-g[:,0]**2,0,1)); v[:,1]=g[:,1]*top; f=[(y*nx+x,y*nx+x+1,(y+1)*nx+x+1,(y+1)*nx+x) for y in range(ny-1) for x in range(nx-1)]; v[:,1]-=np.where((g[:,0]>.35)&(g[:,1]>.7),(g[:,0]-.35)*.16,0); v,f=solid(v,f,.05,0)
            t_=np.radians(-24); zz=np.radians(-16); Q=np.array([[1,0,0],[0,np.cos(t_),-np.sin(t_)],[0,np.sin(t_),np.cos(t_)]])@np.array([[np.cos(zz),-np.sin(zz),0],[np.sin(zz),np.cos(zz),0],[0,0,1]]); o0=s3+np.array([.07,.1,-.26]); v=v@Q.T+o0; bt=bone(0x6a6458,0x1a1814,4)
            def mt(P,N): # aşınmış haç oyması
                o=bt(P,N); q=(P-o0)@Q; e=ss(.013,.008,np.minimum(np.maximum(np.abs(q[:,0]),np.abs(q[:,1]-.27)-.1),np.maximum(np.abs(q[:,1]-.31),np.abs(q[:,0])-.055)))*ss(-.35,.1,fbm(P*14,3,41)); o['mic']=o['mic']-e*.011; o['c']=o['c']*(1-.65*e)[:,None]; o['cav']=o['cav']*(1-.5*e); return o
            B.add('MezarTasi',v,f,'spine_03',mt,lv=3,uvk=.9)
        return B
    return build
def clips(B,fist=1.,lean=12,egil=0,hiz=1.):
    """silahsız: ağır adım, tek yumruk savuruş, iki yumruk yere"""
    import anim as a; r=a.Rig(B.names,B.W,B.rig); S=np.sin; f=dict(foot_l=(.13,0,.08),foot_r=(-.13,0,-.06))
    ST=dict(hip=(0,-.05-egil*.006,0),spine=(20+egil,-6,0),neck=(-16-egil*.8,6,0),ua_r=(-.62,-.75,.2),la_r=(-.05,-.85,.5),ua_l=(.62,-.77,.16),la_l=(.08,-.88,.45),fist=fist,**f); C=a.takim(r,ST,3.4/hiz,1.5/hiz,1./hiz,lean,1.7/hiz,.75,1.3,.05+egil*.004)
    A1=dict(ST,hip=(-.06,-.1,-.12),spine=(2,-50,-6),neck=(-6,42,0),ua_r=(-.88,.3,-.35),la_r=(-.35,.75,-.3),ua_l=(.35,-.5,.8),la_l=(-.3,.2,.9)); A2=a.add(A1,dict(spine=(-3,-8,-2))); A3=dict(ST,hip=(.07,-.17,.2),spine=(34,42,8),neck=(-26,-30,0),ua_r=(.1,-.45,.9),la_r=(.35,-.6,.72),ua_l=(.85,-.4,-.35),la_l=(.6,-.6,-.3)); A4=a.add(A3,dict(spine=(5,12,2)))
    C.append(a.clip(r,'Attack',1.2,'Idle_Loop',lambda t:a.keyed([(0,ST),(.38,A1,'out'),(.5,A2,'lin'),(.6,A3,'in'),(.76,A4,'out'),(1,ST)],t),fps=30))
    U=dict(ST,hip=(0,.02,-.07),spine=(-24,0,0),neck=(4,0,0),ua_r=(-.38,.92,-.05),la_r=(.1,.95,-.25),ua_l=(.38,.92,-.05),la_l=(-.1,.95,-.25),cl_l=14,cl_r=14); D=dict(ST,hip=(0,-.27,.12),spine=(66,0,0),neck=(-48,0,0),ua_r=(-.2,-.65,.75),la_r=(.05,-.85,.5),ua_l=(.2,-.65,.75),la_l=(-.05,-.85,.5))
    C.append(a.clip(r,'Slam',1.5,'Idle_Loop',lambda t:a.keyed([(0,ST),(.34,U,'out'),(.47,a.add(U,dict(spine=(-5,0,0))),'lin'),(.56,D,'in'),(.78,a.add(D,dict(spine=(3,0,0)))),(1,ST)],t),fps=30))
    Q=dict(ST,hip=(0,0,.03),spine=(-14,0,0),neck=(-20,0,0),ua_l=(.9,-.1,-.1),la_l=(.5,.75,.3),ua_r=(-.9,-.1,-.1),la_r=(-.5,.75,.3)); C.append(a.clip(r,'Roar',2.,'Idle_Loop',lambda t:a.add(a.keyed([(0,ST),(.2,a.add(ST,dict(spine=(16,0,0)))),(.36,Q,'out'),(.8,Q),(1,ST)],t),dict(neck=(2*S(t*80)*(.36<t<.8),0,0))),fps=30)); C.append(a.olum(r,ST,a.KNEEL,-1)); return {c['name']:c for c in C}
SHOT=[('Idle',0,(.45,1.,0)),('Attack',.6,(.5,1.,0)),('Idle',0,(-.6,-1.,.1)),('Walk',.2,(1.1,1.,0)),('Slam',.56,(.7,1.,0)),('Death',1.,(.5,1.,-.25))]
if __name__=='__main__': run('golem',make('tas'),clips,SHOT)
