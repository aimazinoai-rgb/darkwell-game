# Sürünün iki ölüsü. tur: curuk (Çürük Ölü: şişmiş, kefen artıklı, bir kolu kemik, karnı açık) · les (Leş Yiyici: deri kemik, dört ayak alçaklığında, kocaman ağız ve pençe)
from malz import *
import golem
def make(tur):
    les=tur=='les'
    def build():
        M='macrodetails/'; V,F,ws,names,W,rig=body([(M+'caucasian-male-young',1.),(M+'universal-male-young-averagemuscle-'+('minweight' if les else 'averageweight'),1.25 if les else .8)],
         {'pelvis':(1,.8,.8),'spine_01':(.95,.72,.78),'spine_02':(1.05,.9,.95),'spine_03':(1.1,1.02,1.05),'neck_01':(1.25,.85,.85),'Head':(.95,.95,1.),'clavicle':(1.05,.9),'upperarm':(1.15,.8),'lowerarm':(1.3,.82),'hand':(1.4,1.05),'finger':(1.6,1.),'thigh':(.95,.8),'calf':(.98,.75),'foot':(1.1,1.),'ball':(1.1,1.)} if les else
         {'pelvis':(1,1.02,1.05),'spine_01':(1,.98,1.12),'spine_02':(1,1.,1.05),'spine_03':(1,1.05,1.05),'neck_01':(.95,1.,1.),'Head':(1.,1.,1.),'clavicle':(1.05,1.),'upperarm':(1.05,.95),'lowerarm':(1.08,.9),'hand':(1.15,1.05),'finger':(1.15,1.)})
        V=crisp(V,F,1.8 if les else 1.2,16); B=Boss('olu_'+tur,names,W,rig); h=B.head; B.gain=1.2; hd,s3,s1,p=h('Head'),h('spine_03'),h('spine_01'),h('pelvis'); py=p[1]; R=np.random.default_rng(6); o=mesh(V,F); N=norms(o); bpy.data.objects.remove(o); K=lambda *q:hd+np.array(q)
        f0=flesh(0x5a5348 if not les else 0x5c4a42,0x211a16,2.4,4 if les else 9); yar=[(s1+[.03,.05,.13],.115),(s3+[-.10,.0,.13],.085),(s3+[.13,.1,.08],.06),(h('upperarm_r')*.4+h('lowerarm_r')*.6,.055),(h('lowerarm_l')*.45+h('hand_l')*.55,.09),(h('calf_r')*.6+h('foot_r')*.4,.06),(h('thigh_l')*.6+h('calf_l')*.4+[0,0,.08],.05)] if not les else [(s3+[.0,.02,-.12],.09),(hd+[0,-.02,.1],.06),(s3+[.08,-.02,.12],.07),(s1+[-.05,.02,.1],.06),(h('hand_l'),.07),(h('hand_r'),.07)]
        def et(P,Nn):
            o=f0(P,Nn); w=ridge(P*np.array([28,11,28]),3,71); b_=fbm(P*4,4,72); q=ss(.05,.5,b_); d,_,_=cells(P,.045,73,.6); s_=ss(.004,0,d)*q; o['mic']=o['mic']+(w-.5)*(.006 if les else .0035)-s_*.004-q*.0015; o['c']=o['c']*(.6+.6*ss(.25,.75,w))[:,None]; o['c']=mix(o['c'],hx(0x2c2a1c if not les else 0x35201c),q*.6); o['c']=mix(o['c'],hx(0x120807),s_*.8)
            for c,r in yar: # açık yara: içeri göçmüş, ıslak et
                l=np.linalg.norm(P-c,axis=1)+fbm(P*22,3,74)*r*.35; e=ss(r,r*.6,l); o['mic']=o['mic']-e*.012+ss(r*1.25,r,l)*(1-e)*.003; o['c']=mix(o['c'],mix(hx(0x3e0c08),hx(0x120404),ss(-.2,.4,fbm(P*45,3,75))),e); o['r']=o['r']*(1-e)+.28*e; o['cav']=o['cav']*(1-.35*e)
            for c,r in yar: # yaradan aşağı süzülmüş, kurumuş kan
                q_=P-c; e=ss(r*.9,r*.3,np.abs(q_[:,0]+.012*fbm(P*18,2,78)))*ss(r*3.6,0,-q_[:,1])*(q_[:,1]<r*.3)*(np.abs(q_[:,2])<r*1.3)*ss(-.1,.25,fbm(P*np.array([60,5,60]),3,79)); o['c']=mix(o['c'],hx(0x2a0805),e*.85); o['r']=o['r']*(1-.35*e)
            t=ss(.35,0,P[:,1])*ss(-.3,.3,fbm(P*9,3,76)); o['c']=mix(o['c'],hx(0x241a12),t*.7); o['r']=np.clip(o['r']+.05,.28,1); return o
        B.add('Govde',V,F,ws,et,lv=2,dec=.2,uvk=1.)
        o=K(0,.065,.05); sz=.128 if les else .12; v,f,C=kafatasi(o,sz,0,-3,n=36,m=28,ag=.75 if les else .35)
        def yuz(P,Nn): q=et(P,Nn); w=np.max([ss(1.2,.7,np.linalg.norm(P-c,axis=1)/r) for c,r in C],0); t=ss(.0,-.03,P[:,1]-(o[1]-sz*.6))*ss(.0,.05,P[:,2]-o[2]-sz*.35); q['c']=mix(q['c'],hx(0x6a5a3c),t*.6); m=ss(.1,.45,fbm((P-o)*14,3,77)); q['c']=mix(q['c'],hx(0x75664a),m*.55)*(1-.93*w)[:,None]; q['cav']=q['cav']*(1-.8*w); return q
        B.add('Yuz',v,f,'Head',yuz,lv=2,dec=.24,uvk=1.5)
        for q in(1,-1):
            if les or q>0: c=C[0 if q>0 else 1][0]; v,f=sphere(c+[0,0,.0],.0115,7,5); B.add('Goz',v,f,'Head',eyeglow(c[1],0,*(((.9,.55,.2),(.08,.03,0)) if les else ((.75,.8,.6),(.04,.05,.03))),.6),lv=1,uvk=.1)
        k=np.nonzero((V[:,1]>hd[1]+.1)&(V[:,2]<hd[2]+.03))[0]; k=R.choice(k,min(26 if les else 46,len(k)),False); v,f=tufts(V[k]+N[k]*.006,N[k],.95,.17,.009,6,4,3); B.add('Sac',v,f,'Head',fur(0x15110d,0x3c3428),lv=1,uvk=.4)
        # kaburga: deriyi yırtıp çıkan yan
        L=[]
        for i,y in enumerate((.02,-.045,-.11,-.17)):
            t=np.linspace(0,1,6); a=-.35+t*1.75; L.append(tube(np.stack([-np.cos(a)*(.15-.008*i),y-.05*t,np.sin(a)*(.125-.004*i)+.01],1)+s3,np.interp(t,[0,.2,1],[.008,.013,.007]),6))
        B.add('Kaburga',*join(L),{'spine_03':.6,'spine_02':.4},bone(0x75664a,0x20130c,3),lv=1,dec=.6,uvk=.5)
        if not les: # sol önkol: eti dökülmüş iki kemik
            a,e=h('lowerarm_l'),h('hand_l'); 
        for q,b in((1,'l'),(-1,'r')):
            L=[]
            for fg in('index','middle','ring','pinky'):
                if fg+'_03_'+b in names: c=h(fg+'_03_'+b); u=c-h(fg+'_02_'+b); u/=np.linalg.norm(u); l=.13 if les else .045; B.add('Tirnak'+fg+b,*horn(np.array([c,c+u*l*.55+[0,-.004,0],c+u*l+[0,-.035 if les else -.008,0]]),.0115,6,5,.06,.85),fg+'_03_'+b,bone(0x2a2118,0x080504,3),lv=1,uvk=.12)
        A,FF,WW,r=armor(V,F,ws,lambda C:(C[:,1]>py-.24)&(C[:,1]<py+.07)&(np.abs(C[:,0])<.3),.016,.014,16); bez=(0x3a3226,0x100c08) if not les else (0x2a1f18,0x0a0605); B.add('Don',A,FF,WW,cloth(*bez,py-.25,py+.05,k=4),lv=2,dec=.32,uvk=.6); o_=mesh(A,FF); T=BVHTree.FromObject(o_,bpy.context.evaluated_depsgraph_get()); bpy.data.objects.remove(o_)
        for sd in(1,-1): (v,f),w=strips(B,T,py+.03,np.linspace(-.12,.12,4),[.3,.46,.34,.38] if not les else [.3,.42,.36,.28],sd,.105,.2,.02,7,.35); B.add('Etek'+str(sd),v,f,w,cloth(*bez,py-.5,py,k=6+sd),lv=2,dec=.6,uvk=.6)
        if not les: # boynunda kopuk ip
            n0=h('neck_01'); i=(np.abs(V[:,1]-(n0[1]+.03))<.02)&(np.abs(V[:,0])<.12); X=V[i]; c=X.mean(0); c[0]=0; rx=np.abs(X[:,0]).max()+.006; rz=np.ptp(X[:,2])/2+.008; c[2]=(X[:,2].max()+X[:,2].min())/2; t=np.linspace(0,2*np.pi,19); B.add('Ip',*join([tube([c+[np.sin(k)*rx,-.02*np.cos(k),np.cos(k)*rz] for k in t],[.012]*19,6),tube([c+[.02,-.02,rz],c+[.04,-.12,rz+.03],c+[.03,-.25,rz+.055]],[.012,.011,.016],6)]),{'neck_01':.6,'spine_03':.4},leather(0x4a3a22,7),lv=2,uvk=.4)
        return B
    return build
curukclips=lambda B: golem.clips(B,.3,16,4,.95)
lesclips=lambda B: golem.clips(B,.25,44,26,1.7)
SHOT=[('Idle',0,(.45,1.,0)),('Attack',.6,(.5,1.,0)),('Idle',0,(-.6,-1.,.1)),('Run',.2,(1.1,1.,0)),('Walk',.3,(.7,1.,0)),('Death',1.,(.5,1.,-.25))]
if __name__=='__main__': run('olu',make('curuk'),curukclips,SHOT)
