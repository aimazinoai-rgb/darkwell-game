# İskelet ailesi: mezardan kalkmış asker (paslı kılıç, kırık kalkan), okçu (kemik yay, sadak), Kemik Rahibi (kefen cübbe, kafatası asa).
# Hepsi aynı kemik kafesinden: tek tek kaburga, omur, çift önkol kemiği, parmak boğumları; aralarında kurumuş sinir ve bez.
from malz import *
from kemik import uyluk as uy_
uyluk=lambda a,b,r: uy_(a,b,r*1.18)
def make(tur):
    rahip,okcu=tur=='rahip',tur=='okcu'
    def build():
        M='macrodetails/'; V,F,ws,names,W,rig=body([(M+'caucasian-male-old',1.),(M+'universal-male-young-averagemuscle-minweight',.8)],{'pelvis':(1,.82,.8),'spine_01':(1,.72,.8),'spine_02':(1,.85,.85),'spine_03':(1.03,.96,.95),'neck_01':(1.02,.8,.8),'Head':(.9,.85,.85),'clavicle':(1.08,.8),'upperarm':(1.06,.6),'lowerarm':(1.08,.6),'hand':(1.12,.8),'finger':(1.2,.8),'thigh':(1.02,.62),'calf':(1.03,.6),'foot':(1.05,.8),'ball':(1.1,.9)})
        B=Boss(dict(savasci='iskelet',okcu='iskelet_okcu',rahip='iskelet_rahip')[tur],names,W,rig); h=B.head; B.gain=1.15; R=np.random.default_rng(dict(savasci=4,okcu=9,rahip=14)[tur]); p,s1,s2,s3,n0,hd=(h(q) for q in('pelvis','spine_01','spine_02','spine_03','neck_01','Head')); say('gövde',V.min(0),V.max(0)); py=p[1]
        kc=dict(savasci=0x86765a,okcu=0x78694c,rahip=0x8f836c)[tur]; bn=lambda k: bone(kc,0x1c120b,k)
        # göğüs kafesi: dokuz çift kaburga, göğüs kemiği
        L=[]; g0=s3+[0,.03,.005]
        for i in range(9):
            w=np.interp(i,[0,2,6,8],[.075,.125,.138,.115]); z=np.interp(i,[0,2,6,8],[.06,.095,.112,.09]); y=.105-.04*i; son=np.interp(i,[0,6,7,8],[.98,.93,.72,.55])
            for q in(1,-1):
                if (i,q) in dict(savasci=[(5,1),(6,1)],okcu=[(4,-1)],rahip=[])[tur]: son_=.42
                else: son_=son
                t=np.linspace(0,1,8); a=-.5*np.pi+t*np.pi*son_; L.append(tube(np.stack([q*(np.cos(a)*w+.006),y-.055*np.sin(t*np.pi*.5)+.012*np.sin(t*np.pi),np.sin(a)*z*(.72 if rahip else 1)],1)+g0,np.interp(t,[0,.12,.7,1],[.0115,.0105,.0095,.0075])*(.8 if rahip else 1),6,flat=1.))
        v,f=sphere(g0+[0,-.035,.098],(.017,.1,.0085),8,8); L.append((v,f)); B.add('Kaburga',*join(L),{'spine_03':.75,'spine_02':.25},bn(2),lv=2,dec=.55,uvk=1.4)
        # omurga: tek tek omur, arkaya diken
        L=[]
        for t in np.linspace(0,1,13):
            c=(p*(1-t)+(s3+[0,.0,0])*t if t<.75 else (s3*(1-(t-.75)*4)+hd*(t-.75)*4))+np.array([0,.02,-.052+.0*t]); L+=[sphere(c,(.026,.017,.024),8,5),horn(np.array([c+[0,0,-.015],c+[0,-.012,-.045],c+[0,-.028,-.062]]),.009,5,5,.3,.8)]
        B.add('Omurga',*join(L),smooth_ws(B,join(L)[0]),bn(3),lv=1,dec=.6,uvk=.6)
        # leğen, kürek, köprücük
        L=[sphere(p+[0,.0,-.045],(.045,.05,.022),8,6)]
        for q in(1,-1): t=np.linspace(0,1,9); L+=[tube(np.stack([q*(.03+.1*np.sin(t*2.6)),.055+.0*t-.14*t**1.5,-.05+.13*np.sin(t*2.3)],1)+p,np.interp(t,[0,.4,1],[.02,.026,.014]),7,flat=.7)]
        B.add('Legen',*join(L),'pelvis',bn(4),lv=2,dec=.5,uvk=.6)
        for q,b in((1,'l'),(-1,'r')):
            a,e,w_,m=h('upperarm_'+b),h('lowerarm_'+b),h('hand_'+b),h('middle_01_'+b)
            v,f=join([uyluk(n0+[q*.02,-.045,.035],a+[-q*.01,.02,.01],.0095),sphere(a+[-q*.05,-.05,-.055],(.042,.062,.012),8,6)]); B.add('Kopru'+b,v,f,{'clavicle_'+b:.7,'spine_03':.3},bn(5+q),lv=2,dec=.6,uvk=.4)
            B.add('Pazu'+b,*uyluk(a,e,.0185),'upperarm_'+b,bn(8+q),lv=2,dec=.8,uvk=.5)
            B.add('Kol'+b,*join([uyluk(e+[0,.0,.011],w_+[0,0,.012],.0125),uyluk(e+[0,.0,-.013],w_+[0,0,-.011],.0115)]),'lowerarm_'+b,bn(11+q),lv=2,dec=.8,uvk=.6)
            v,f=join([sphere(w_*(1-t)+m*t+[0,0,z],(.013,.009,.009),6,5) for t,z in((.05,.012),(.05,-.01),(.2,0))]+[uyluk(w_*.85+h(k+'_01_'+b)*.15,h(k+'_01_'+b),.0068) for k in('index','middle','ring','pinky')]); B.add('El'+b,v,f,'hand_'+b,bn(12+q),lv=1,dec=.7,uvk=.4)
            for k in('index','middle','ring','pinky','thumb'):
                for i in(1,2,3):
                    n,nn=f'{k}_0{i}_{b}',f'{k}_0{i+1}_{b}'
                    if n in names: c=h(n); c2=h(nn) if nn in names else c+(c-h(f'{k}_0{i-1}_{b}'))*.8; B.add('Pr'+k+str(i)+b,*tube([c,c*.8+c2*.2,c*.3+c2*.7,c2],[.0085,.0058,.0055,.0075 if i<3 else .003],5),n,bn(14),lv=1,uvk=.1)
            t_,c_,f_,l_=h('thigh_'+b),h('calf_'+b),h('foot_'+b),h('ball_'+b); B.add('But'+b,*join([uyluk(t_+[-q*.0,-.01,0],c_+[0,.012,0],.0235),sphere(c_+[0,.0,.03],(.019,.022,.011),7,5)]),'thigh_'+b,bn(15+q),lv=2,dec=.8,uvk=.6)
            B.add('Baldir'+b,*join([uyluk(c_-[0,.012,0],f_+[0,.015,0],.0195),uyluk(c_+[q*.022,-.04,-.012],f_+[q*.02,.0,-.006],.0095)]),'calf_'+b,bn(18+q),lv=2,dec=.8,uvk=.6)
            v,f=join([sphere(f_+[0,-.045,-.03],(.021,.024,.034),7,6)]+[uyluk(f_+[x*.5,-.035,.015],[l_[0]+x,.02,l_[2]],.0085) for x in(-.028,-.01,.009,.027)]); B.add('Ayak'+b,v,f,'foot_'+b,bn(21+q),lv=1,dec=.7,uvk=.5)
            v,f=join([tube([[l_[0]+x,.02,l_[2]],[l_[0]+x*1.15,.016,l_[2]+.03],[l_[0]+x*1.2,.007,l_[2]+.055-abs(x)*.4]],[.009,.0065,.004],5) for x in(-.028,-.01,.009,.027)]); B.add('Parmak'+b,v,f,'ball_'+b,bn(23),lv=1,uvk=.2)
        # kafatası ve gözde cılız ışık
        o=hd+np.array([0,.07,.03]); v,f,C=kafatasi(o,.118,0,-4,n=42,m=32,ag=dict(savasci=.35,okcu=.12,rahip=.5)[tur]); B.add('Kafa',v,f,'Head',kafam(C,6,kc),lv=2,dec=.32,uvk=2.)
        isik=((.16,.42,.6),(.01,.04,.07)) if rahip else ((.75,.24,.05),(.06,.012,.0))
        for q in(0,1): c=C[q][0]; v,f=sphere(c+[0,0,-.014],.0075,7,5); B.add('Goz',v,f,'Head',eyeglow(c[1],0,*isik,.7),lv=1,uvk=.1)
        # kurumuş sinir: eklemlerde ve kaburga arasında
        L=[]
        for q,b in((1,'l'),(-1,'r')):
            for k in range(3): x=R.uniform(-.01,.01); L.append(tube([s3+[q*.05,.1-.03*k,.08+x],s3+[q*(.085+x),.03-.05*k,.075],s3+[q*.05,-.06-.05*k,.09+x]],[.004,.0025,.004],4))
        B.add('Sinir',*join(L),'spine_03',leather(0x3c2018,3),lv=1,uvk=.2)
        # peştamal
        bez=dict(savasci=(0x3a2a22,0x100a07),okcu=(0x343026,0x0e0c08),rahip=(0x413a33,0x0e0b0a))[tur]
        A,FF,WW,r=armor(V,F,ws,lambda C:(C[:,1]>py-.1)&(C[:,1]<py+.075)&(np.abs(C[:,0])<.3),.02,.012,16); B.add('Kusak',A,FF,WW,cloth(*bez,py-.12,py+.06,k=4),lv=2,dec=.3,uvk=.5); o_=mesh(A,FF); T=BVHTree.FromObject(o_,bpy.context.evaluated_depsgraph_get()); bpy.data.objects.remove(o_)
        for sd in(1,-1): (v,f),w=strips(B,T,py+.03,np.linspace(-.13,.13,6 if rahip else 4),[.8,.88,.84,.9,.8,.86] if rahip else [.3,.52,.4,.34],sd,.088 if rahip else .1,.5 if rahip else .2,.05 if rahip else .02,9,.7 if rahip else .35); B.add('Etek'+str(sd),v,f,w,cloth(*bez,py-.8 if rahip else py-.5,py,k=6+sd),lv=2,dec=.55,uvk=1. if rahip else .6)
        ir=lambda k,rim=None,**o: metal(0x4a4038,0x5e2f16,0x8a7f70,rim=rim,k=k,**{**dict(ru=1.5,dent=1.6,bw=.012),**o})
        gr=lambda b:h('hand_'+b)*.42+h('middle_01_'+b)*.58+np.array([0,-.028,0])
        if tur=='savasci':
            # sağ omuzda paslı levha, başta yarık miğfer, yaka zırhı
            v,f,rm=pad(h('upperarm_r')+[.0,.0,0],-1,R=.092,L=3,thick=.009,flare=.006); B.add('Omuzluk',v,f,{'upperarm_r':.65,'clavicle_r':.35},ir(3,rm),lv=2,dec=.5,uvk=.7)
            v,f=sphere((0,0,0),1.,20,14); f=[q for q in f if v[list(q),1].mean()>.02]; k=sorted({i for q in f for i in q}); ix={a:b for b,a in enumerate(k)}; v=v[k]; f=[tuple(ix[i] for i in q) for q in f]
            sv=v*[.104,.142,.128]+o+[0,.022,-.012]; sv[:,0]*=1+.0*sv[:,0]; dn=((sv-(o+[.07,.12,.05]))**2).sum(1); sv-=(sv-o)*(.16*np.exp(-dn/.0011))[:,None]; L=[solid(sv,f,.006)]; t=np.linspace(0,2*np.pi,25); L.append(tube(np.stack([np.sin(t)*.107,.026+.004*np.sin(t*3),np.cos(t)*.131-.012],1)+o,[.0085]*25,6)); L.append(tube(np.stack([0*t[:13],.022+.146*np.sin(t[:13]/2.),-.012+.133*np.cos(t[:13]/2.)],1)+o,[.0075]*13,6)); L.append(solid(np.array([o+[x*(1.2-.5*(y<0)),y,.124-abs(x)*.5] for y in(.03,-.005,-.045) for x in(-.011,.011)]),[(0,1,3,2),(2,3,5,4)],.006))
            B.add('Migfer',*join(L),'Head',ir(4,None,ru=1.7),lv=2,dec=.5,grp='wlC',uvk=1.)
            # kılıç: çentikli, ucu kırık
            c=gr('r'); z=lambda *q:c+np.array(q); zs=np.linspace(.09,.86,16); ks=[]; vs=[]
            for i,t in enumerate(zs): g=.027*(1-.25*(t-.09)/.77); d=R.uniform(0,.007)*(i%3==1); vs+=[z(-g+d,0,t),z(0,.0058,t),z(g-d*.6,0,t),z(0,-.0058,t)]
            vs=np.array(vs); vs[-4:]+=[[0,0,-.05],[0,0,0],[0,0,.045],[0,0,0]]; f=[(i*4+j,i*4+(j+1)%4,i*4+4+(j+1)%4,i*4+4+j) for i in range(15) for j in range(4)]+[(3,2,1,0),(60,61,62,63)]; B.add('Kilic',vs,f,'hand_r',ir(7,None,ru=1.1),lv=2,simple=True,uvk=.9)
            B.add('Kabza',*join([tube([z(0,0,t) for t in(-.12,-.05,.08)],[.013,.012,.013],7),sphere(z(0,0,-.135),(.022,.022,.02),8,6)]),'hand_r',leather(0x2c1c12,8),lv=1,uvk=.3); B.add('Balcak',*tube([z(-.1,0,.075),z(-.05,0,.088),z(0,0,.09),z(.05,0,.088),z(.1,0,.075)],[.011,.009,.011,.009,.011],6),'hand_r',ir(9),lv=2,uvk=.3)
            # kalkan: tahtalar, demir göbek, kırık kenar (sol önkola bağlı; el +Z'ye değil dışa bakar)
            k0=h('lowerarm_l')*.35+h('hand_l')*.65+np.array([0,.0,-.062]); L=[]
            for i in range(6): x=-.215+.086*i; u=np.sqrt(max(.265**2-x*x,.0)); a_,b_=-u*R.uniform(.88,1.),u*R.uniform(.9,1.); b_*=.45 if i==4 else 1.; L.append(solid(np.array([k0+[xx,yy,-.028*(1-(xx*xx+yy*yy)/.07)] for yy in np.linspace(a_,b_,5) for xx in(x-.041,x+.041)]),[(2*j,2*j+1,2*j+3,2*j+2) for j in range(4)],.013))
            B.add('Kalkan',*join(L),'lowerarm_l',leather(0x35261a,11),lv=2,simple=True,uvk=1.1)
            t=np.linspace(-.35,5.1,22); B.add('KalkanCember',*join([tube(np.stack([np.sin(t)*.265,np.cos(t)*.265,0*t+.004],1)+k0,[.0125]*22,6),sphere(k0+[0,0,-.03],(.062,.062,.035),12,7),tube([k0+[-.25,0,-.012],k0+[-.1,0,-.034],k0+[.1,0,-.034],k0+[.25,0,-.012]],[.009]*4,5)]),'lowerarm_l',ir(12),lv=2,dec=.6,uvk=.7)
        if okcu:
            # yay: iki kaburga kemiği, sinir kiriş (ekseni elin +Z'si, karnı dirseğe bakar)
            c=gr('l'); t=np.linspace(-1,1,19); B.add('Yay',*tube(np.stack([c[0]+.05-.2*t*t+.055*t**6,0*t+c[1],c[2]+t*.6],1),np.interp(np.abs(t),[0,.12,.2,1],[.0175,.018,.0145,.007]),7),'hand_l',bn(30),lv=2,uvk=.7)
            B.add('YaySargi',*tube([c+[.047,0,z] for z in(-.065,-.02,.02,.065)],[.0205]*4,7),'hand_l',leather(0x2a1a10,5),lv=1,uvk=.2); B.add('Kiris',*tube([c+[-.095,0,z] for z in(-.6,0,.6)],[.0028]*3,4),'hand_l',leather(0x8a7a5c,6),lv=1,uvk=.1)
            # sadak + oklar, omuz kayışı, sol kolda deri bileklik, yırtık kukuleta
            q0,q1=s3+[.09,-.2,-.135],s3+[-.075,.16,-.15]; d=(q1-q0)/np.linalg.norm(q1-q0); B.add('Sadak',*tube([q0,q0+d*.12,q0+d*.3,q1],[.036,.043,.047,.052],10),'spine_03',leather(0x2e2016,7),lv=2,uvk=.6)
            L=[];T_=[]
            for i in range(7): e_=q1+np.array([R.uniform(-.03,.03),0,R.uniform(-.026,.026)]); u=e_+d*R.uniform(.1,.17)+[R.uniform(-.02,.02),0,0]; L.append(tube([e_-d*.05,u],[.0042,.0042],4)); T_+=[solid(np.array([u,u-d*.07,u-d*.08+k,u-d*.015+k]),[(0,1,2,3)],.0025) for k in(np.array([.017,0,.005]),np.array([-.013,0,.012]))]
            B.add('Oklar',*join(L),'spine_03',leather(0x4a3a24,8),lv=1,uvk=.3); B.add('Tuyler',*join(T_),'spine_03',cloth(0x4c4640,0x1a1512,0,1,k=9),lv=1,simple=True,uvk=.4)
            t=np.linspace(0,2*np.pi,20); B.add('Kayis',*tube(np.stack([-.0+.155*np.cos(t),.17*-np.cos(t)-.02,.135*np.sin(t)],1)+s3,[.0125]*20,6,flat=.6),'spine_03',leather(0x2a1c12,9),lv=1,uvk=.4)
        if not tur=='savasci': # kukuleta: başın arkasından omza dökülen yırtık bez
            n=18; ks=[]
            for y,rx,rz,zz in((.135,.045,.05,-.02),(.115,.098,.112,-.018),(.05,.126,.138,-.022),(-.03,.128,.135,-.03),(-.1,.112,.115,-.035),(-.165,.15,.13,-.035),(-.225,.2,.15,-.035)): ks.append([o+[np.sin(a)*rx,y+(.012*np.sin(a*5) if y<-.2 else 0),np.cos(a)*rz+zz] for a in np.linspace(.66 if -.12<y<.12 else .3,2*np.pi-(.66 if -.12<y<.12 else .3),n)])
            v=np.array(ks).reshape(-1,3); f=[(i*n+j,i*n+n+j,i*n+n+j+1,i*n+j+1) for i in range(6) for j in range(n-1)]; f+=[(j,j+1,n-1-j) if j+1==n-1-j else (j,j+1,n-2-j,n-1-j) for j in range(n//2-1)]
            v,f=solid(v,f,.009); w=B.w(len(v),'Head'); a=ss(-.05,-.16,v[:,1]-o[1])[:,None]; w=w*(1-a)+B.w(len(v),{'spine_03':.8,'neck_01':.2})*a; B.add('Kukuleta',v,f,w,cloth(*bez,o[1]-.3,o[1]+.1,k=12),lv=2,dec=.6,uvk=1.2)
        if rahip:
            # cübbenin gövdesi ve geniş kol ağzı; boyunda kemik gerdanlık; asada kafatası
            A,FF,WW,r=armor(V,F,ws,lambda C:(C[:,1]>py-.02)&(C[:,1]<n0[1]-.02)&(np.abs(C[:,0])<.2)&~((np.abs(C[:,0])<.075)&(C[:,2]>.0)&(C[:,1]>s2[1]+.02)),.062,.012,14); B.add('Cubbe',A,FF,WW,cloth(*bez,py-.1,n0[1],k=13),lv=2,dec=.3,uvk=1.3)
            for q,b in((1,'l'),(-1,'r')):
                a,e,w_=h('upperarm_'+b),h('lowerarm_'+b),h('hand_'+b); L=[]; n=14
                for t,rr,dy in((-.06,.1,.0),(.3,.078,-.004),(.55,.07,-.012),(.8,.092,-.04),(1.,.125,-.085)): c=(a+(e-a)*t*2 if t<.5 else e+(w_-e)*(t-.5)*1.8)+[0,dy,0]; L.append([c+[q*.025*np.sin(k*3)*(t>.9),np.cos(k)*rr*(1.25 if t>.7 else 1),np.sin(k)*rr*.8] for k in np.linspace(0,2*np.pi,n+1)[:-1]])
                v=np.array(L).reshape(-1,3); f=[(i*n+j,i*n+(j+1)%n,(i+1)*n+(j+1)%n,(i+1)*n+j) for i in range(4) for j in range(n)]; f=f if q<0 else [tuple(reversed(k)) for k in f]; v,f=solid(v,f,.009); k=ss(-.04,.05,(v[:,0]-e[0])*q)[:,None]; B.add('Yen'+b,v,f,B.w(len(v),'upperarm_'+b)*(1-k)+B.w(len(v),'lowerarm_'+b)*k,cloth(*bez,e[1]-.2,e[1]+.05,k=15+q),lv=2,dec=.6,uvk=.9)
            sk=[];L=[]
            for i,a in enumerate(np.linspace(-1.05,1.05,5)): c=s3+[np.sin(a)*.15,.015-.075*np.cos(a),.1+.07*np.cos(a)]; k=kafatasi(c,.036 if i!=2 else .05,np.degrees(a)*.8,0,n=20,m=15); L.append(k[:2]); sk+=k[2]
            B.add('Gerdan',*join(L),'spine_03',kafam(sk,9,0x80745c),lv=1,dec=.3,uvk=.7)
            c=gr('r'); z=lambda *q:c+np.array(q); t=np.linspace(-.72,.78,15); B.add('Asa',*tube(np.stack([c[0]+.012*np.sin(t*7),c[1]+.01*np.cos(t*9),c[2]+t],1),.0155+.004*np.sin(t*23),8),'hand_r',leather(0x2a2019,21),lv=2,uvk=.8)
            v,f,Ck=kafatasi((0,0,0),.082,0,0,n=30,m=22,ag=.4); D=np.array([[1,0,0],[0,0,-1],[0,1,0]],float); y0=z(0,0,.86); v=v@D.T+y0; Ck=[(np.asarray(k[0])@D.T+y0,)+tuple(k[1:]) for k in Ck]; B.add('AsaKafa',v,f,'hand_r',kafam(Ck,10,0x857a62),lv=1,dec=.35,uvk=.8)
            for k in Ck[:2]: v,f=sphere(k[0],.0105,6,5); B.add('AsaGoz',v,f,'hand_r',lambda P,N:dict(c=(.02,.03,.04),r=.4,e=(.12,.34,.5)),lv=1,uvk=.1)
            B.add('AsaBoynuz',*join([horn(np.array([y0+[q*.05,0,.03],y0+[q*.14,0,.06],y0+[q*.16,.0,.16],y0+[q*.11,.0,.24]]),.017,12,7,.05,.8) for q in(1,-1)]),'hand_r',bone(0x4a3d2e,0x0e0906,22),lv=1,uvk=.4)
        return B
    return build
def smooth_ws(B,v):
    """omurga ağırlığı: yüksekliğe göre kemikten kemiğe geçer"""
    N=['pelvis','spine_01','spine_02','spine_03','neck_01','Head']; Y=[B.head(n)[1] for n in N]; w=np.zeros((len(v),len(B.names)),np.float32); t=np.clip(np.interp(v[:,1],Y,range(6)),0,4.6)
    for i,n in enumerate(N): w[:,B.names.index(n)]=np.clip(1-np.abs(t-i),0,1)
    return w/w.sum(1,keepdims=True)
def silahli(B):
    """kılıç kalkan: kalkan önde, kılıç yanda; savuruş omuzdan çapraz iner"""
    import anim as a; r=a.Rig(B.names,B.W,B.rig); S=np.sin
    ST=dict(hip=(0,-.07,0),spine=(16,-22,0),neck=(-12,20,0),ua_r=(-.55,-.8,-.05),la_r=(-.2,-.35,.9),wd_r=(.1,.55,.85),ua_l=(.5,-.7,.5),la_l=(-.45,.15,.85),fist=1.,foot_l=(.1,0,.12),foot_r=(-.11,0,-.1)); C=a.takim(r,ST,2.6,1.25,.82,14,1.3,.95,1.2,.05)
    A1=dict(ST,hip=(-.04,-.08,-.1),spine=(-4,-46,-6),neck=(-2,38,0),ua_r=(-.7,.6,-.3),la_r=(.1,.8,-.45),wd_r=(.1,.5,-.85)); A2=a.add(A1,dict(spine=(-3,-7,0))); A3=dict(ST,hip=(.05,-.17,.2),spine=(32,34,6),neck=(-24,-24,0),ua_r=(.2,-.35,.9),la_r=(.5,-.5,.7),wd_r=(.55,-.6,.55),ua_l=(.85,-.45,-.25),la_l=(.4,-.4,.4),foot_l=(.11,0,.28)); A4=a.add(A3,dict(spine=(4,12,0))); A4['wd_r']=(.85,-.45,-.1)
    C.append(a.clip(r,'Attack',.95,'Idle_Loop',lambda t:a.keyed([(0,ST),(.36,A1,'out'),(.47,A2,'lin'),(.57,A3,'in'),(.74,A4,'out'),(1,ST)],t),fps=30)); C.append(a.olum(r,ST,a.KNEEL,-1,1.9)); return {c['name']:c for c in C}
def okclips(B):
    """yay solda: gövde yan döner, sağ el kirişi yanağa çeker, bırakır"""
    import anim as a; r=a.Rig(B.names,B.W,B.rig)
    ST=dict(hip=(0,-.06,0),spine=(14,-20,0),neck=(-10,18,0),ua_l=(.5,-.78,.35),la_l=(.0,-.35,.9),wd_l=(.25,.95,.15),ua_r=(-.5,-.82,.1),la_r=(.15,-.5,.8),fist=1.,foot_l=(.1,0,.12),foot_r=(-.11,0,-.1)); C=a.takim(r,ST,2.8,1.25,.82,14,1.2,.95,1.2,.05)
    A1=dict(ST,hip=(0,-.07,.02),spine=(4,-58,0),neck=(-2,56,0),ua_l=(.12,.03,.99),la_l=(.02,.02,1.),wd_l=(.08,1.,0),ua_r=(-.3,-.1,.9),la_r=(.6,.1,.75)); A2=dict(A1,hip=(0,-.09,-.05),spine=(0,-66,0),neck=(0,64,0),ua_r=(-.75,.12,-.62),la_r=(.62,.12,.78)); A3=a.add(A2,dict(spine=(-2,-2,0))); A4=dict(A2,ua_r=(-.85,.1,-.5),la_r=(-.4,.35,-.8),spine=(-6,-68,0))
    C.append(a.clip(r,'Attack',1.1,'Idle_Loop',lambda t:a.keyed([(0,ST),(.2,A1,'out'),(.42,A2,'out'),(.56,A3,'lin'),(.6,A4,'in'),(.76,A4),(1,ST)],t),fps=30)); C.append(a.olum(r,ST,a.KNEEL,1,1.9)); return {c['name']:c for c in C}
def rahipclips(B):
    """asa sağda dik; büyüde asa göğe kalkar, sol el ileri uzanır"""
    import anim as a; r=a.Rig(B.names,B.W,B.rig); S=np.sin
    ST=dict(hip=(0,-.05,0),spine=(22,-6,0),neck=(-16,6,0),ua_r=(-.5,-.7,.5),la_r=(-.2,-.1,.95),wd_r=(-.05,1.,.08),ua_l=(.45,-.8,.3),la_l=(-.35,.1,.9),fist=.75,foot_l=(.09,0,.08),foot_r=(-.09,0,-.06)); C=a.takim(r,ST,3.4,1.5,1.,16,1.2,.95,1.3,.05)
    A1=dict(ST,hip=(0,-.09,-.08),spine=(26,-22,0),neck=(-14,20,0),ua_l=(.4,-.75,.1),la_l=(-.45,.4,.75)); A2=dict(ST,hip=(0,.0,.06),spine=(-6,14,0),neck=(-6,-10,0),ua_r=(-.55,.7,.4),la_r=(-.15,.95,.25),wd_r=(.02,.95,.3),ua_l=(.2,-.05,1.),la_l=(.0,.25,1.),fist=.4,cl_r=12); A3=a.add(A2,dict(spine=(5,3,0)))
    C.append(a.clip(r,'Attack',1.3,'Idle_Loop',lambda t:a.keyed([(0,ST),(.32,A1,'out'),(.52,A2,'in'),(.76,A3),(1,ST)],t),fps=30)); C.append(a.olum(r,ST,a.KNEEL,1,2.3)); return {c['name']:c for c in C}
SHOT=[('Idle',0,(.45,1.,0)),('Attack',.57,(.5,1.,0)),('Idle',0,(-.6,-1.,.1)),('Run',.2,(1.1,1.,0)),('Attack',.4,(.7,1.,0)),('Death',1.,(.5,1.,-.25))]
if __name__=='__main__': run('iskelet',make('savasci'),silahli,SHOT)
