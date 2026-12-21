# MakeHuman (CC0) gövdesini oyunun kahraman iskeletine (T duruşu) oturtur → npz
import numpy as np,gzip,json,sys,os
sys.path.insert(0,os.path.dirname(__file__)); from skel import skel
D='/tmp/claude-0/x/src/mpfb/src/mpfb/data/'
def base():
    V=[];VT=[];F=[];FT=[];G=[];g=''
    for l in open(D+'3dobjs/base.obj'):
        s=l.split()
        if not s: continue
        if s[0]=='v': V.append([float(x) for x in s[1:4]])
        elif s[0]=='vt': VT.append([float(x) for x in s[1:3]])
        elif s[0]=='g': g=s[1]
        elif s[0]=='f': F.append([int(x.split('/')[0])-1 for x in s[1:]]); FT.append([int(x.split('/')[1])-1 for x in s[1:]]); G.append(g)
    return np.array(V),np.array(VT),F,FT,np.array(G)
def target(V,name,w):
    for l in gzip.open(D+'targets/'+name+'.target.gz','rt'):
        if l[0]=='#' or not l.strip(): continue
        i,x,y,z=l.split(); V[int(i)]+=w*np.array([float(x),float(y),float(z)])
RIG=json.load(open(D+'rigs/standard/rig.game_engine.json')); WG=json.load(open(D+'rigs/standard/weights.game_engine.json'))['weights']; VG=json.load(open(D+'mesh_metadata/basemesh_vertex_groups.json'))
def idx(g): return np.concatenate([np.arange(a,b+1) for a,b in VG[g]])
def pt(V,s):
    if s['strategy']=='CUBE': return V[idx(s['cube_name'])].mean(0)
    if s['strategy']=='VERTEX': return V[s['vertex_index']]
    return V[s['vertex_indices']].mean(0)
def rot(a,b):
    a=a/np.linalg.norm(a);b=b/np.linalg.norm(b);v=np.cross(a,b);c=a@b
    if c<-.9999: return -np.eye(3)
    K=np.array([[0,-v[2],v[1]],[v[2],0,-v[0]],[-v[1],v[0],0]]); return np.eye(3)+K+K@K/(1+c)
def frame(d,s):
    d=d/np.linalg.norm(d); s=s-d*(s@d); s/=np.linalg.norm(s); return np.stack([d,s,np.cross(d,s)],1)
def fit(g,targets,fat=1.):
    V,VT,F,FT,G=base()
    for n,w in targets: target(V,n,w)
    j,bn,names,bind,W=skel(f'/tmp/claude-0/x/hero/old_{g}.glb')
    H={('Head' if k=='head' else k):pt(V,b['head']) for k,b in RIG.items()}; T={('Head' if k=='head' else k):pt(V,b['tail']) for k,b in RIG.items()}
    P={n:W[n][:3,3] for n in names}
    ch={'pelvis':'spine_01','spine_01':'spine_02','spine_02':'spine_03','spine_03':'neck_01','neck_01':'Head'}
    for s in 'lr':
        ch.update({f'clavicle_{s}':f'upperarm_{s}',f'upperarm_{s}':f'lowerarm_{s}',f'lowerarm_{s}':f'hand_{s}',f'hand_{s}':f'middle_01_{s}',f'thigh_{s}':f'calf_{s}',f'calf_{s}':f'foot_{s}',f'foot_{s}':f'ball_{s}'})
        for f in ['index','middle','ring','pinky','thumb']: ch.update({f'{f}_01_{s}':f'{f}_02_{s}',f'{f}_02_{s}':f'{f}_03_{s}'})
    gs=(P['Head'][1]-P['calf_l'][1])/(H['Head'][1]-H['calf_l'][1]); X={}
    print('ölçek',gs)
    for b in sorted(H,key=lambda b: b not in ch and b!='Head'):
        if b=='Root' or b not in P: continue
        c=ch.get(b)
        if c and c in H: ds,dt=H[c]-H[b],P[c]-P[b]
        elif b=='Head': ds,dt=np.array([0,1.,0]),np.array([0,1/gs,0])*1  # baş dik
        else:
            par={v:k for k,v in ch.items()}.get(b); ds=T[b]-H[b]; dt=X[par][0]@ds/ (np.linalg.norm(X[par][0]@ds)) *np.linalg.norm(ds)*gs if par else ds*gs
        R=None; s=b[-1]
        if b.startswith(('hand','lowerarm')):  # avuç düzlemi: bükülme doğru olsun
            a=H[f'index_01_{s}']-H[f'pinky_01_{s}'],P[f'index_01_{s}']-P[f'pinky_01_{s}']; k=1 if b.startswith('hand') else .5
            R1=frame(dt,a[1])@frame(ds,a[0]).T
            if b.startswith('hand'): R=R1
            else: # yarım bükülme
                R0=rot(ds,dt); Q=R1@R0.T; ang=np.arccos(np.clip((np.trace(Q)-1)/2,-1,1)); ax=np.array([Q[2,1]-Q[1,2],Q[0,2]-Q[2,0],Q[1,0]-Q[0,1]]); ax=ax/(np.linalg.norm(ax)+1e-9); K=np.array([[0,-ax[2],ax[1]],[ax[2],0,-ax[0]],[-ax[1],ax[0],0]]); t=ang*k; R=(np.eye(3)+np.sin(t)*K+(1-np.cos(t))*K@K)@R0
        if R is None: R=rot(ds,dt)
        if b in('pelvis','spine_01','spine_02','spine_03'): R=np.eye(3)
        L=np.linalg.norm(dt)/np.linalg.norm(ds); u=ds/np.linalg.norm(ds); sc=gs*fat
        if b=='Head' or b.startswith(('hand','foot')) : L=gs
        S=sc*np.eye(3)+(L-sc)*np.outer(u,u); X[b]=(R@S,H[b],P[b])
    N=len(V); A=np.zeros((N,3)); tot=np.zeros(N); WT={}
    for b,l in WG.items():
        b='Head' if b=='head' else b
        if b not in X: continue
        i=np.array([a for a,_ in l],int); w=np.array([x for _,x in l]); 
        if not len(i): continue
        M,h,p=X[b]; A[i]+=w[:,None]*((V[i]-h)@M.T+p); tot[i]+=w; WT[b]=(i,w)
    print('ağırlıksız',(tot[:13380]<.01).sum()); A/=np.maximum(tot,1e-6)[:,None]
    ws=np.zeros((N,len(names)),np.float32)
    for b,(i,w) in WT.items(): ws[i,names.index(b)]=w
    ws/=np.maximum(ws.sum(1,keepdims=True),1e-6)
    return A,VT,F,FT,G,ws,names,P
if __name__=='__main__':
    M='macrodetails/'
    sets={'m':[(M+'caucasian-male-young',1),(M+'universal-male-young-maxmuscle-averageweight',.8),(M+'universal-male-old-averagemuscle-averageweight',.2)],
          'f':[(M+'caucasian-female-young',1),(M+'universal-female-young-maxmuscle-averageweight',.45),(M+'universal-female-young-averagemuscle-averageweight',.55)]}
    import pickle
    for g in 'mf':
        r=fit(g,sets[g]); pickle.dump(r,open(f'/tmp/claude-0/x/hero/fit_{g}.pkl','wb')); print(g,r[0][:13380].min(0),r[0][:13380].max(0))
