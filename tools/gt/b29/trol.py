# Mezar Trolü: mezarları kazıp yiyen kambur dev. Sarkık karın, uzun kollar, altı dişli çene; sırtında tabut kapağı, belinde kurbanlarının başları, elinde kökünden sökülmüş kütük (mezar parmaklığı saplı).
from malz import *
from savas_agasi import clips
IR=(0x3c3936,0x5a3018,0x8a8074)
def build():
    M='macrodetails/'; V,F,ws,names,W,rig=body([(M+'caucasian-male-young',1.),(M+'universal-male-young-averagemuscle-averageweight',.2),(M+'universal-male-young-maxmuscle-averageweight',.75)],
     {'pelvis':(1,1.15,1.2),'spine_01':(1,1.3,1.4),'spine_02':(1,1.35,1.35),'spine_03':(1.04,1.5,1.4),'neck_01':(.75,1.5,1.6),'Head':(.85,.85,1.),'clavicle':(1.5,1.4),'upperarm':(1.2,1.5),'lowerarm':(1.3,1.6),'hand':(1.45,1.6),'finger':(1.3,1.6),'thigh':(.78,1.35),'calf':(.78,1.35),'foot':(1.15,1.5),'ball':(1.1,1.6)})
    V=crisp(V,F,1.,14); B=Boss('trol',names,W,rig); h=B.head; hd,s3,p=h('Head'),h('spine_03'),h('pelvis'); py=p[1]; B.gain=1.15; R=np.random.default_rng(9); say('gövde',V.min(0),V.max(0)); K=lambda *q:hd+np.array(q)
    o=mesh(V,F); N=norms(o); bpy.data.objects.remove(o); f0=flesh(0x57504a,0x1d1416,2.2,8)
    def ten(P,Nn): # sarkık, damarlı ölü deri; mezar toprağı ve liken: kıvrım ve yukarı bakan yerde birikir
        o=f0(P,Nn); n=fbm(P*7,4,31); t=ss(.05,.6,n+.4*Nn[:,1]); d,_,_=cells(P,.035,32,.6); si=ss(.012,.004,d)*0+ss(.2,.6,fbm(P*17,3,33))*t; o['c']=mix(o['c'],hx(0x241b13),t*.7); o['c']=mix(o['c'],hx(0x3a3c2e),si*.4); o['mic']=o['mic']+t*.0025*fbm(P*80,2,34); w=ridge(P*np.array([30,9,30]),3,35); o['mic']=o['mic']+(w-.5)*.0055; o['c']=o['c']*(.62+.6*ss(.25,.75,w))[:,None]; b_=ss(.15,.6,fbm(P*3.5,3,36)); o['c']=mix(o['c'],hx(0x3a1f22),b_*.45); o['r']=np.maximum(o['r']*(1-t)+.95*t,.62); return o
    B.add('Govde',V,F,ws,ten,lv=2,dec=.32,uvk=1.)
    # yüz: öne taşan çene, sarkık burun, kalın kaş
    v,f=tube(spline([K(-.085,.03,.02),K(-.078,-.075,.085),K(0,-.075,.15),K(.078,-.075,.085),K(.085,.03,.02)],16),np.interp(np.linspace(0,1,16),[0,.3,.5,.7,1],[.026,.036,.034,.036,.026]),12); B.add('Cene',v,f,'Head',ten,lv=2,uvk=.7)
    v,f=tube([K(0,.125,.105),K(0,.085,.135),K(0,.05,.155),K(0,.03,.15)],[.016,.021,.026,.016],12,flat=.8); B.add('Burun',v,f,'Head',ten,lv=2,uvk=.4)
    v,f=tube(spline([K(-.098,.125,.05),K(-.055,.128,.112),K(0,.108,.128),K(.055,.128,.112),K(.098,.125,.05)],14),[.018]+[.025]*12+[.018],10); B.add('Kas',v,f,'Head',ten,lv=2,uvk=.4); L=[]
    for q in(1,-1):
        L+= [horn(np.array([K(q*a_,-.06,.15-abs(a_)*.55),K(q*a_*1.06,y_*.5-.04,.175-abs(a_)*.55),K(q*a_*1.02,y_,.165-abs(a_)*.55)]),r_,7,6,.08,.8) for a_,y_,r_ in((.012,-.005,.010),(.034,.0 if q>0 else -.02,.011),(.058,.045 if q>0 else .02,.016),(.078,-.01,.010))]+[horn(np.array([K(q*a_,.03,.14-abs(a_)*.5),K(q*a_,-.02-.01*q,.148-abs(a_)*.5)]),.009,5,5,.1,.8) for a_ in(.01,.03,.05,.068)]
        v,f=sphere(K(q*.042,.082,.118),.014,8,6); B.add('Goz',v,f,'Head',eyeglow(hd[1]+.082,.042,(.85,.75,.45),(.03,.02,.01),.0045),lv=1,uvk=.15)
        v,f=horn(np.array([K(q*.09,.07,.01),K(q*.135,.085,-.03),K(q*.165,.05 if q>0 else .1,-.055)]),.028,9,8,.05,.6); B.add('Kulak',v,f,'Head',ten,lv=2,uvk=.4)
    v,f=sphere(K(0,-.015,.075),.075,12,8); B.add('Agiz',v,f,'Head',lambda P,N:dict(c=(.012,.004,.004),r=.35,m=0,cav=.3),lv=1,uvk=.2)
    B.add('Disler',*join(L),'Head',bone(0x7c6c48,0x1c120a,3),lv=2,uvk=.4)
    k=np.nonzero(((np.abs(V[:,0])<.2)&(V[:,2]<s3[2]-.06)&(V[:,1]>s3[1]-.05))|((V[:,1]>hd[1]+.12)&(V[:,2]<hd[2]+.04)))[0]; k=R.choice(k,min(230,len(k)),False); v,f=tufts(V[k]+N[k]*.008,N[k],.85,.24,.018,6,4,4); B.add('Sac',v,f,ws[np.repeat(k,16)][:len(v)],fur(0x14120e,0x3e3a2a),lv=1,uvk=.9)
    # sırtında zincirle bağlı kırık tabut kapağı
    nx,ny=9,15; g=np.array([[(x/(nx-1)-.5)*2,y/(ny-1),0.] for y in range(ny) for x in range(nx)]); w_=np.interp(g[:,1],[0,.68,1],[.12,.22,.14]); v=np.stack([g[:,0]*w_,(g[:,1]-.45)*.86-np.where((g[:,0]<-.3)&(g[:,1]>.85),.1,0),np.zeros(len(g))],1); f=[(y*nx+x,y*nx+x+1,(y+1)*nx+x+1,(y+1)*nx+x) for y in range(ny-1) for x in range(nx-1)]; v,f=solid(v,f,.035,0)
    zz=np.radians(-14); t_=np.radians(-12); Q=np.array([[1,0,0],[0,np.cos(t_),-np.sin(t_)],[0,np.sin(t_),np.cos(t_)]])@np.array([[np.cos(zz),-np.sin(zz),0],[np.sin(zz),np.cos(zz),0],[0,0,1]]); bk=V[(np.abs(V[:,0])<.12)&(np.abs(V[:,1]-s3[1])<.15)][:,2].min(); o0=np.array([.03,s3[1]-.02,bk-.05]); v=v@Q.T+o0
    def tahta(P,Nn): # çürük tahta: damar, kalas arası, haç oyma
        q=(P-o0)@Q; n=fbm(q*np.array([60,5,60]),4,51); pl=ss(.006,.002,np.abs(((q[:,0]/.105)%1)-.5)*.105-.0); pl=ss(.0045,0,np.abs((q[:,0]+.0525)%.105-.0525)); e=ss(.014,.009,np.minimum(np.maximum(np.abs(q[:,0]),np.abs(q[:,1]-.1)-.17),np.maximum(np.abs(q[:,1]-.17),np.abs(q[:,0])-.09))); c=mix(hx(0x3b2c1f),hx(0x120c08),ss(-.3,.4,n)); c=mix(c,hx(0x4a4a34),ss(.25,.7,fbm(P*9,3,52))*.5)*(1-.8*pl)[:,None]*(1-.55*e)[:,None]; return dict(mic=n*.004-pl*.01-e*.008,c=c,r=.85,m=0,cav=1-.7*pl-.4*e)
    B.add('Tabut',v,f,{'spine_03':.75,'spine_02':.25},tahta,lv=3,uvk=1.2)
    A=[(np.sin(t)*.36,s3[1]+.0+.13*np.cos(t)*1.,s3[2]+.02) for t in np.linspace(0,2*np.pi,2)]
    # kemer, yırtık çuval etek, belde üç kesik baş
    A,FF,WW,r=armor(V,F,ws,lambda C:(C[:,1]>py-.02)&(C[:,1]<py+.06)&(np.abs(C[:,0])<.36),.022,.018,8); B.add('Kemer',A,FF,WW,leather(0x2a1c13,5,r),lv=2,dec=.6,uvk=.6); o=mesh(A,FF); T=BVHTree.FromObject(o,bpy.context.evaluated_depsgraph_get()); bpy.data.objects.remove(o)
    A,FF,WW,r=armor(V,F,ws,lambda C:(C[:,1]<py+.0)&(C[:,1]>py-.24)&(np.abs(C[:,0])<.36),.012,.01,6); B.add('Don',A,FF,WW,cloth(0x2c241a,0x0c0906,py-.3,py,k=4),lv=1,dec=.4,uvk=.5)
    (v,f),w=strips(B,T,py,np.linspace(-.2,.2,5),[.34,.46,.52,.4,.3],1,.12,.3,.03,8,.3); B.add('OnEtek',v,f,w,cloth(0x3a3022,0x100b07,py-.6,py,k=6),lv=2,uvk=.9); (v,f),w=strips(B,T,py,np.linspace(-.2,.2,5),[.4,.5,.46,.5,.36],-1,.12,.3,.05); B.add('ArkaEtek',v,f,w,cloth(0x3a3022,0x100b07,py-.6,py,k=7),lv=2,uvk=.8)
    sk=[]
    for x in(-.19,.02,.2): r0=T.ray_cast(Vector((x,py+.02,1.)),Vector((0,0,-1))); sk.append(np.array([x,py-.09-.03*(x>0),(r0[0][2] if r0[0] else .2)+.055]))
    B.add('Baslar',*join([skull(c,.075,y,10) for c,y in zip(sk,(-25,5,30))]),'pelvis',skullm(np.array(sk),.075),lv=2,dec=.6,uvk=.9)
    for q,b in((1,'l'),(-1,'r')):
        a,bb=h('lowerarm_'+b),h('hand_'+b); v,f,r=lathe(a,bb,[(.55,.088),(.7,.085),(.92,.074)],14,(1.05,.95)); B.add('Sargi'+b,v,f,'lowerarm_'+b,leather(0x241a12,12+q,r),lv=2,uvk=.5)
    # kütük: elde ince, uçta boğumlu; mezar parmaklığı saplı
    c=h('hand_r')*.42+h('middle_01_r')*.58+np.array([0,-.04,0]); z=lambda *q:c+np.array(q); t=np.linspace(-.35,1.,20); P=np.stack([.02*np.sin(t*5),.018*np.cos(t*4),t],1)+c; v,f=tube(P,np.interp(t,[-.35,0,.35,.7,.95,1.],[.036,.034,.055,.105,.118,.08]),16)
    def kutuk(P,Nn): n=ridge((P-c)*np.array([26,26,4]),4,61); d,_,_=cells(P,.05,62,.6,(1,1,.35)); cr=ss(.006,0,d); m=ss(.25,.7,fbm(P*9,3,63)+Nn[:,1]*.3); return dict(mac=fbm((P-c)*np.array([9,9,5]),3,64)*.014,mic=(n-.5)*.009-cr*.007,c=mix(mix(hx(0x3a2a1c),hx(0x100a06),ss(.3,.8,1-n)),hx(0x3c4128),m*.45)*(1-.7*cr)[:,None],r=.9,m=0,cav=1-.6*cr)
    B.add('Kutuk',v,f,'hand_r',kutuk,lv=3,uvk=1.3); L=[]
    for a_,zz_ in((.3,.62),(2.2,.74),(3.9,.66),(5.2,.86),(1.3,.9)): d=np.array([np.cos(a_),np.sin(a_),.25]); q0=z(0,0,zz_)+d*.05; L.append(horn(np.array([q0,q0+d*.14,q0+d*.22]),.02,7,6,.05,.35))
    L+= [tube([z(np.cos(a)*.1,np.sin(a)*.1,.56+.012*np.sin(a*3)) for a in np.linspace(0,2*np.pi,15)],[.014]*15,6)]
    B.add('Demir',*join(L),'hand_r',metal(*IR,k=22,ru=1.),lv=2,uvk=.7)
    return B
if __name__=='__main__': run('trol',build,clips,[('Idle',0,(.45,1.,0)),('Attack',.6,(.5,1.,0)),('Idle',0,(-.6,-1.,.1)),('Walk',.2,(1.1,1.,0)),('Slam',.56,(.7,1.,0)),('Death',1.,(.5,1.,-.25))])
