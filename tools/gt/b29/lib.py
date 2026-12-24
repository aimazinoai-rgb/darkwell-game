# v29 boss heykel hattı (Blender 5.3 bpy, başsız). Her parça: az çokgenli kafes + sculpt(P,N) → iri biçim (iki modele de) + ince yüzey (yalnız yüksek modele).
# Yüksek model Cycles ile düşük modele pişirilir: normal + renk + pürüz/metal + kor. Gövde MakeHuman (CC0), iskelet ve klipler kahramanınki; oran kemik kemik değişir.
import sys,os,json,struct,time,numpy as np
sys.path.insert(0,os.path.join(os.path.dirname(__file__),'../hero')); import mh
from skel import skel
from scipy.spatial import cKDTree
import bpy
from mathutils import Vector
from mathutils.bvhtree import BVHTree
T0=time.time(); say=lambda *a:print(f'[{time.time()-T0:5.1f}]',*a,flush=True)
# ---------- gürültü
_r=np.random.default_rng(5); PERM=_r.permutation(4096); RV=_r.random(4096)*2-1
def vnoise(p,seed=0):
    p=p+seed*17.13; i=np.floor(p).astype(np.int64); f=p-i; u=f*f*f*(f*(f*6-15)+10); o=0
    h=lambda x,y,z: RV[PERM[(PERM[(PERM[x&4095]+y)&4095]+z)&4095]]
    for dx in(0,1):
        for dy in(0,1):
            for dz in(0,1): o=o+h(i[:,0]+dx,i[:,1]+dy,i[:,2]+dz)*(u[:,0] if dx else 1-u[:,0])*(u[:,1] if dy else 1-u[:,1])*(u[:,2] if dz else 1-u[:,2])
    return o
def fbm(p,o=4,seed=0,g=.5): return sum(vnoise(p*2**k,seed+k)*g**k for k in range(o))/sum(g**k for k in range(o))
def ridge(p,o=4,seed=0): return sum((1-np.abs(vnoise(p*2**k,seed+k))*2)*.5**k for k in range(o))/sum(.5**k for k in range(o))
def cells(p,s,seed=0,warp=.25,sc=(1,1,1)):
    """s: hücre boyu (m). Döner: çatlağa uzaklık (m, 0=çatlak), hücre no, merkeze uzaklık"""
    sc=np.array(sc); q=(p+np.stack([fbm(p/s*.9,3,seed+k*7) for k in range(3)],1)*s*warp)/s*sc; a,b=np.floor(q.min(0)).astype(int)-1,np.ceil(q.max(0)).astype(int)+2; r=np.random.default_rng(seed+99)
    occ=np.unique(np.floor(q).astype(np.int64),axis=0); nb=np.unique((occ[:,None]+np.array([[x,y,z] for x in(-1,0,1) for y in(-1,0,1) for z in(-1,0,1)])[None]).reshape(-1,3),axis=0); pts=nb+r.random(nb.shape); t=cKDTree(pts); d,i=t.query(q,k=2,workers=4); return (d[:,1]-d[:,0])*s*.5,i[:,0],d[:,0]
def ss(a,b,x): t=np.clip((x-a)/(b-a),0,1); return t*t*(3-2*t)
def mix(a,b,t): t=np.asarray(t); t=t[:,None] if t.ndim==1 else t; return np.asarray(a)*(1-t)+np.asarray(b)*t
def hx(h): c=np.array([(h>>16)&255,(h>>8)&255,h&255])/255; return c**2.2
# ---------- gövde
def adj(F,n):
    from scipy.sparse import coo_matrix
    a=np.array([(f[i],f[(i+1)%len(f)]) for f in F for i in range(len(f))]); A=coo_matrix((np.ones(len(a)*2),(np.r_[a[:,0],a[:,1]],np.r_[a[:,1],a[:,0]])),(n,n)).tocsr(); A.data[:]=1; d=np.asarray(A.sum(1)).ravel(); d[d==0]=1; return A,d[:,None]
def smooth(X,F,it,k=.5):
    A,d=adj(F,len(X)); X=np.asarray(X,float).copy()
    for _ in range(it): X=(1-k)*X+k*(A@X)/d
    return X
def body(targets,bones,g='m',fat=1.,soft=26):
    """bones: {ad: (uzunluk, kalınlık[, kalınlık2])}; döner V(T duruşu), yüzler, ağırlık, adlar, yeni W"""
    V,VT,F,FT,G,ws,names,P=mh.fit(g,targets,fat); j,bn,_,_,W=skel(f'/tmp/claude-0/x/hero/old_{g}.glb'); P={n:W[n][:3,3].copy() for n in names}
    par={}; nd=j['nodes']; 
    for i,n in enumerate(nd):
        for c in n.get('children',[]): par[nd[c]['name']]=n['name']
    kid={}; [kid.setdefault(p,[]).append(c) for c,p in par.items()]; main={'pelvis':'spine_01','spine_03':'neck_01'}
    for s in 'lr': main[f'hand_{s}']=f'middle_01_{s}'
    ax={}
    for n in names:
        c=main.get(n) or next((c for c in kid.get(n,[]) if c in P),None); d=P[c]-P[n] if c else (P[n]-P[par[n]] if par.get(n) in P else np.array([0,1.,0])); ax[n]=d/max(np.linalg.norm(d),1e-6)
    get=lambda n:(lambda q:(q+(q[1],))[:3] if len(q)==2 else q)(tuple(bones.get(n) or bones.get(n[:-2]) or (bones.get('finger',(1,1)) if n[:-5] in('index','middle','ring','pinky','thumb') or n[:-2].endswith(('_leaf',)) else (1,1))))
    S={}; Q={}
    for n in names: L,t,t2=get(n); u=ax[n]; z=np.array([0,0,1.])-u*u[2]; z/=max(np.linalg.norm(z),1e-6); S[n]=t*np.eye(3)+(L-t)*np.outer(u,u)+(t2-t)*np.outer(z,z)
    def go(n):
        p=par.get(n); Q[n]=P[n]*1. if p not in Q else Q[p]+S[p]@(P[n]-P[p])
        for c in kid.get(n,[]):
            if c in P: go(c)
    r=[n for n in names if par.get(n) not in P]; [go(n) for n in r]; A=np.zeros_like(V)
    keep=[f for f,q in zip(F,G) if max(f)<13380]; wf=smooth(ws,[f for f in F],soft) if soft else ws; wf/=np.maximum(wf.sum(1,keepdims=True),1e-9)  # biçim ağırlığı yumuşak: oranlar kat yapmadan geçer
    for k,n in enumerate(names): A+=wf[:,k:k+1]*((V-P[n])@S[n].T+Q[n])
    lo=A[:13380,1].min(); A[:,1]-=lo; W2={}
    for n in names: m=W[n].copy(); m[:3,3]=Q[n]-np.array([0,lo,0]); W2[n]=m
    return A[:13380],keep,ws[:13380],names,W2,(j,W)
# ---------- ağ yardımcıları
def mesh(V,F,name='m'):
    m=bpy.data.meshes.new(name); m.from_pydata([tuple(map(float,v)) for v in V],[],[tuple(map(int,f)) for f in F]); m.update(); o=bpy.data.objects.new(name,m); bpy.context.collection.objects.link(o); return o
def arr(o):
    m=o.data; v=np.empty(len(m.vertices)*3,np.float32); m.vertices.foreach_get('co',v); return v.reshape(-1,3).astype(float)
def norms(o):
    m=o.data; v=np.empty(len(m.vertices)*3,np.float32); m.vertex_normals.foreach_get('vector',v); return v.reshape(-1,3).astype(float)
def setv(o,V): o.data.vertices.foreach_set('co',V.astype(np.float32).ravel()); o.data.update()
def only(o):
    bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.context.view_layer.objects.active=o
def mod(o,t,**k):
    m=o.modifiers.new('m',t); [setattr(m,a,b) for a,b in k.items()]; only(o); bpy.ops.object.modifier_apply(modifier=m.name); return o
def tube(path,rad,n=12,cap=True,tw=0,flat=1.):
    """yol boyunca boru; rad: yarıçap dizisi"""
    P=np.array(path,float); m=len(P); T=np.gradient(P,axis=0); T/=np.linalg.norm(T,axis=1,keepdims=True); up=np.array([0,0,1.]) if abs(T[0][2])<.9 else np.array([1.,0,0]); V=[];F=[]; a=np.cross(T[0],up); a/=np.linalg.norm(a)
    for i in range(m):
        a=a-T[i]*(a@T[i]); a/=np.linalg.norm(a); b=np.cross(T[i],a)
        for k in range(n): q=k/n*2*np.pi+tw*i; V.append(P[i]+(a*np.cos(q)+b*np.sin(q)*flat)*rad[i])
    for i in range(m-1):
        for k in range(n): F.append((i*n+k,i*n+(k+1)%n,(i+1)*n+(k+1)%n,(i+1)*n+k))
    if cap: V+=[P[0],P[-1]]; c=len(V)-2; F+=[(c,(k+1)%n,k) for k in range(n)]+[(c+1,(m-1)*n+k,(m-1)*n+(k+1)%n) for k in range(n)]
    return np.array(V),F
def spline(p,n):
    p=np.array(p,float); m=len(p); t=np.linspace(0,m-1.0001,n); i=t.astype(int); f=(t-i)[:,None]; g=lambda k:p[np.clip(i+k,0,m-1)]; a,b,c,d=g(-1),g(0),g(1),g(2); return .5*((2*b)+(-a+c)*f+(2*a-5*b+4*c-d)*f*f+(-a+3*b-3*c+d)*f**3)
def horn(p,r0,n=26,s=14,tip=.02,pw=.8): P=spline(p,n); t=np.linspace(0,1,n); return tube(P,r0*((1-t)**pw*(1-tip)+tip),s)
def mirror(V,F): V=V.copy(); V[:,0]*=-1; return V,[tuple(reversed(f)) for f in F]
def join(L):
    V=[];F=[];k=0
    for v,f in L: V.append(np.asarray(v,float)); F+=[tuple(i+k for i in q) for q in f]; k+=len(v)
    return np.concatenate(V),F
def sphere(c,r,n=12,m=8): 
    V=[];F=[]
    for i in range(m+1):
        a=i/m*np.pi
        for k in range(n): b=k/n*2*np.pi; V.append((np.sin(a)*np.cos(b),np.cos(a),np.sin(a)*np.sin(b)))
    for i in range(m):
        for k in range(n): F.append((i*n+k,i*n+(k+1)%n,(i+1)*n+(k+1)%n,(i+1)*n+k))
    return np.array(V)*np.asarray(r)+np.asarray(c),F
def crisp(V,F,k=1.,it=14,msk=None):
    """biçimi keskinleştir: yumuşatılmış hâlden farkı büyüt (kas, kemik, yüz hattı)"""
    S=smooth(V,F,it)
    D=(V-S)*k; return V+(D if msk is None else D*msk(V)[:,None])
def shell(V,F,ws,mask,off,thick,name='shell'):
    """gövdenin bir bölgesinden giysi/zırh kabuğu: mask(yüz merkezi)->bool; off: dışa mesafe (sayı ya da işlev)"""
    C=np.array([V[list(f)].mean(0) for f in F]); k=np.nonzero(mask(C))[0]; o=mesh(V,F); N=norms(o); bpy.data.objects.remove(o); u=np.unique(np.concatenate([F[i] for i in k])); mp=-np.ones(len(V),int); mp[u]=np.arange(len(u)); d=off(V[u]) if callable(off) else np.full(len(u),off); A=V[u]+N[u]*d[:,None]; FF=[tuple(mp[list(F[i])]) for i in k]; W=ws[u]
    if thick:
        n=len(u); B=A-N[u]*thick; e={}; 
        for f in FF:
            for a,b in zip(f,f[1:]+f[:1]): e[(a,b)]=1
        rim=[(a,b) for a,b in e if (b,a) not in e]; FF=FF+[tuple(reversed([i+n for i in f])) for f in FF]+[(b,a,a+n,b+n) for a,b in rim]; A=np.concatenate([A,B]); W=np.concatenate([W,W])
    return A,FF,W
class Boss:
    def __init__(s,key,names,W,rig): s.key=key; s.names=names; s.W=W; s.rig=rig; s.P=[]; s.gain=1.; bpy.ops.wm.read_factory_settings(use_empty=True)
    def w(s,n,b,k=None):
        w=np.zeros((n,len(s.names)),np.float32)
        if isinstance(b,str): w[:,s.names.index(b)]=1
        else:
            for q,v in b.items(): w[:,s.names.index(q)]=v
        return w
    def head(s,b): return s.W[b][:3,3]
    def add(s,name,V,F,ws,sculpt,lv=2,dec=1.,smooth=True,simple=False,base=0,uvk=1.,grp=None):
        """lv: yüksek model bölme; base: düşük modelin bölmesi; dec: düşük model sadeleştirme; uvk: doku payı"""
        if isinstance(ws,(str,dict)): ws=s.w(len(V),ws)
        s.P.append(dict(name=name,V=np.asarray(V,float),F=F,ws=ws,sc=sculpt,lv=lv,dec=dec,simple=simple,base=base,uvk=uvk,grp=grp))
    def apose(s,deg=48):
        """parçalar T duruşunda kurulur, kollar inik pişirilir: koltuk altı ve göğüs katlanmaz"""
        import anim; r=anim.Rig(s.names,s.W,s.rig); L={n:r.Q[n].copy() for n in s.names}; pp=r.L['pelvis'].copy()
        for q,k in(('l',-1),('r',1)): r.rot(L,pp,'clavicle_'+q,anim.rv([0,0,1],k*deg*.12)); r.rot(L,pp,'upperarm_'+q,anim.rv([0,0,1],k*deg*.88))
        for p in s.P: p['V0']=p['V']; p['V']=anim.skin(r,p['V'],p['ws']/np.maximum(p['ws'].sum(1,keepdims=True),1e-9),L,pp)
        R,T=r.fk(L,pp); W={}
        for n in s.names: m=np.eye(4); m[:3,:3]=R[n]; m[:3,3]=T[n]; W[n]=m
        s.W0=s.W; s.W=W
    def build(s):
        s.H=[];s.L=[]; s.apose()
        for i,p in enumerate(s.P):
            ob=mesh(p['V'],p['F'],p['name']); st='SIMPLE' if p['simple'] else 'CATMULL_CLARK'
            hi=ob.copy(); hi.data=ob.data.copy(); bpy.context.collection.objects.link(hi)
            t=cKDTree(p['V'])
            if p['base']: mod(ob,'SUBSURF',levels=p['base'],render_levels=p['base'],subdivision_type=st)
            mod(hi,'SUBSURF',levels=p['lv'],render_levels=p['lv'],subdivision_type=st)
            zz=[]  # aynı bölmenin T duruşundaki yeri: desen koordinatı gövdeyle birlikte bükülmesin
            for b_ in((p['base'],p['lv'])): z=mesh(p['V0'],p['F'],'z'); b_ and mod(z,'SUBSURF',levels=b_,render_levels=b_,subdivision_type=st); zz.append(arr(z)); bpy.data.objects.remove(z)
            for o,h in((ob,0),(hi,1)):
                V=arr(o); N=norms(o); r=p['sc'](zz[h],N); mac=r['mac'] if 'mac' in r else 0; 
                if not h and st=='CATMULL_CLARK' and not p['base']: # kafesi limit yüzeyine çek: yüksek modelle aynı yerde dursun
                    th=cKDTree(s_h:=arr(hi)); V=V+(s_h[th.query(V)[1]]-V)*.85
                D=np.zeros(len(V))+mac+(r.get('mic',0) if h else 0); V=V+(r['mv'] if 'mv' in r else 0)+N*D[:,None]; setv(o,V); o.data.shade_smooth()
                if h:
                    mic=np.zeros(len(V))+r.get('mic',0); n=len(V); full=lambda q,k:np.broadcast_to(np.asarray(q,float).reshape((-1,k) if np.ndim(q)>1 or k==1 else (1,k)),(n,k))
                    cv=np.clip(r.get('cav',np.ones(n)),0,1); 
                    for nm,a in(('c',full(r['c'],3)),('o',np.concatenate([full(cv,1),full(r.get('r',.7),1),full(r.get('m',0.),1)],1)),('e',full(r.get('e',(0,0,0)),3))):
                        at=o.data.attributes.new(nm,'FLOAT_COLOR','POINT'); at.data.foreach_set('color',np.concatenate([a,np.ones((n,1))],1).astype(np.float32).ravel())
            d,ix=t.query(arr(ob),k=min(4,len(p['V']))); d=np.atleast_2d(d); ix=np.atleast_2d(ix); k=1/(d+1e-5)**2; k/=k.sum(1,keepdims=True); w=(p['ws'][ix]*k[:,:,None]).sum(1); 
            for bi in np.nonzero(w.max(0)>.01)[0]:
                vg=ob.vertex_groups.new(name=s.names[bi]); q=np.nonzero(w[:,bi]>.004)[0]
                for v in q: vg.add([int(v)],float(w[v,bi]),'REPLACE')
            if p['dec']<1: mod(ob,'DECIMATE',ratio=p['dec'])
            s.L.append(ob); s.H.append(hi)
        say('ağlar',[(o.name,len(o.data.polygons)) for o in s.L],'yüksek',sum(len(o.data.polygons) for o in s.H))
    def unwrap(s):
        bpy.ops.object.select_all(action='DESELECT')
        for o in s.L: o.select_set(True)
        bpy.context.view_layer.objects.active=s.L[0]; bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.uv.smart_project(angle_limit=1.15,island_margin=.002,area_weight=.6); bpy.ops.uv.select_all(action='SELECT'); bpy.ops.uv.average_islands_scale(); bpy.ops.object.mode_set(mode='OBJECT')
        for o,p in zip(s.L,s.P):
            if p['uvk']!=1: u=o.data.uv_layers[0].data; a=np.empty(len(u)*2,np.float32); u.foreach_get('uv',a); u.foreach_set('uv',a*p['uvk']**.5)
        for o in s.L: o.select_set(True)
        bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.uv.select_all(action='SELECT'); bpy.ops.uv.pack_islands(margin=getattr(s,'pm',.0025),rotate=True); bpy.ops.object.mode_set(mode='OBJECT'); say('uv')
    def bake(s,out,res=2048,ext=.03):
        sc=bpy.context.scene; sc.render.engine='CYCLES'; sc.cycles.device='CPU'; sc.cycles.samples=1; sc.render.threads_mode='FIXED'; sc.render.threads=4; os.makedirs(out,exist_ok=True); s.out=out
        for i,(l,h) in enumerate(zip(s.L,s.H)): l.location.y=h.location.y=i*9.   # parçalar ayrık: birbirine pişmesin
        hm=bpy.data.materials.new('hi'); hm.use_nodes=True; nt=hm.node_tree; nt.nodes.clear(); at=nt.nodes.new('ShaderNodeAttribute'); em=nt.nodes.new('ShaderNodeEmission'); mo=nt.nodes.new('ShaderNodeOutputMaterial'); nt.links.new(at.outputs['Color'],em.inputs[0]); nt.links.new(em.outputs[0],mo.inputs[0])
        for h in s.H: h.data.materials.clear(); h.data.materials.append(hm)
        lm=bpy.data.materials.new('lo'); lm.use_nodes=True; N=lm.node_tree.nodes; tx=N.new('ShaderNodeTexImage'); N.active=tx; s.im={}
        for l in s.L: l.data.materials.clear(); l.data.materials.append(lm)
        bk=sc.render.bake; bk.use_selected_to_active=True; bk.cage_extrusion=ext; bk.max_ray_distance=ext*2.4; bk.margin=getattr(s,'mar',10); bk.use_clear=False
        for k in 'nceo':
            im=bpy.data.images.new(k,res,res,float_buffer=False,is_data=k!='c'); im.colorspace_settings.name='sRGB' if k=='c' else 'Non-Color'; im.generated_color=(.5,.5,1,1) if k=='n' else (0,0,0,1); tx.image=im; s.im[k]=im; at.attribute_name=k if k!='n' else 'c'
            for l,h in zip(s.L,s.H):
                for q in s.L+s.H: q.hide_render=q not in(l,h)
                bpy.ops.object.select_all(action='DESELECT'); h.select_set(True); l.select_set(True); bpy.context.view_layer.objects.active=l; bpy.ops.object.bake(type='NORMAL' if k=='n' else 'EMIT')
            say('pişti',k)
        for i,(l,h) in enumerate(zip(s.L,s.H)): l.location.y=h.location.y=0; h.hide_render=True; l.hide_render=False
        ao=bpy.data.images.new('a',res//2,res//2,is_data=True); ao.colorspace_settings.name='Non-Color'; tx.image=ao; bk.use_selected_to_active=False; bk.margin=6; sc.cycles.samples=24; sc.world=bpy.data.worlds.new('w'); sc.world.light_settings.distance=.35
        for l in s.L: only(l); bpy.ops.object.bake(type='AO')
        g=lambda im:(lambda a:(im.pixels.foreach_get(a),a.reshape(im.size[1],im.size[0],4))[1])(np.empty(im.size[0]*im.size[1]*4,np.float32)); A=np.kron(g(ao)[:,:,0],np.ones((2,2),np.float32)); o=g(s.im['o']); c=g(s.im['c'])
        # ışının ıskaladığı ya da ters yüze çarptığı noktalar en yakın sağlam dokudan dolar
        from scipy.ndimage import distance_transform_edt as edt, gaussian_filter as gf
        n=g(s.im['n']); e=g(s.im['e']); bad=(c[:,:,:3].max(2)<.012)|(n[:,:,2]<.62); ix=edt(bad,return_distances=False,return_indices=True); c,o,e=(x[ix[0],ix[1]] for x in(c,o,e)); n[bad]=(.5,.5,1,1); say('dolan doku %',round(float(bad.mean()*100),1))
        s.im['n'].pixels.foreach_set(n.ravel()); s.im['e'].pixels.foreach_set(e.ravel()); o[:,:,0]=np.clip(o[:,:,0]*(.25+.75*A),0,1); s.im['o'].pixels.foreach_set(o.ravel()); c[:,:,:3]=np.clip(c[:,:,:3]*(.6+.4*A)[:,:,None]*s.gain,0,1); s.im['c'].pixels.foreach_set(c.ravel())  # gölge biraz renge de: oyun ışığı ucuz
        for k,im in s.im.items(): im.filepath_raw=f'{out}/{k}.png'; im.file_format='PNG'; im.save()
        for h in s.H: bpy.data.objects.remove(h)
        N.clear(); L=lm.node_tree.links; b=N.new('ShaderNodeBsdfPrincipled'); mo=N.new('ShaderNodeOutputMaterial'); L.new(b.outputs[0],mo.inputs[0]); t={}
        for k in s.im: t[k]=N.new('ShaderNodeTexImage'); t[k].image=s.im[k]
        L.new(t['c'].outputs[0],b.inputs['Base Color']); nm=N.new('ShaderNodeNormalMap'); L.new(t['n'].outputs[0],nm.inputs[1]); L.new(nm.outputs[0],b.inputs['Normal']); sp=N.new('ShaderNodeSeparateColor'); L.new(t['o'].outputs[0],sp.inputs[0]); L.new(sp.outputs[1],b.inputs['Roughness']); L.new(sp.outputs[2],b.inputs['Metallic']); L.new(t['e'].outputs[0],b.inputs['Emission Color']); b.inputs['Emission Strength'].default_value=3; say('doku tamam')
    def weights(s,o):
        n=len(o.data.vertices); w=np.zeros((n,len(s.names))); g={x.index:s.names.index(x.name) for x in o.vertex_groups}
        for v in o.data.vertices:
            for q in v.groups: w[v.index,g[q.group]]=q.weight
        return w/np.maximum(w.sum(1,keepdims=True),1e-9)
    def poses(s,f,clips,P,**k):
        """P: [(klip, an, bakış)] → oyundaki duruşla görüntü"""
        import anim; r=s.rig if isinstance(s.rig,anim.Rig) else anim.Rig(s.names,s.W,s.rig); R=[(arr(o),s.weights(o)) for o in s.L]; k.setdefault('H',getattr(s,'camH',None) or max(v[:,1].max() for v,_ in R))
        for i,(c,t,v) in enumerate(P):
            L,pp=anim.at(clips[c],r,t)
            for o,(V,w) in zip(s.L,R): setv(o,anim.skin(r,V,w,L,pp))
            s.shot(f'{f}{i}',(v,),**k)
        for o,(V,w) in zip(s.L,R): setv(o,V)
    def shot(s,f,views=((.5,1.05,0),),w=520,h=640,sp=24,H=None):
        sc=bpy.context.scene; sc.render.engine='CYCLES'; sc.cycles.samples=sp; sc.cycles.use_denoising=True; sc.render.resolution_x=w; sc.render.resolution_y=h; V=np.concatenate([arr(o) for o in s.L]); H=H or V[:,1].max(); cam=bpy.data.objects.new('k',bpy.data.cameras.new('k')); cam.data.lens=60; bpy.context.collection.objects.link(cam); sc.camera=cam; wd=sc.world or bpy.data.worlds.new('w'); sc.world=wd; wd.use_nodes=True; bg=wd.node_tree.nodes.get('Background') or wd.node_tree.nodes.new('ShaderNodeBackground'); bg.inputs[0].default_value=(.05,.055,.07,1); bg.inputs[1].default_value=1; ls=[]
        for p,c,e in(((-2.2,3.2,3.2),(1,.8,.6),260),((2.8,2.4,-2.4),(.5,.65,1),260),((2.6,1.2,3),(.7,.75,1),50)):
            l=bpy.data.lights.new('l','AREA'); l.energy=e; l.size=1.4; l.color=c; o=bpy.data.objects.new('l',l); o.location=p; o.rotation_euler=(Vector((0,H*.55,0))-Vector(p)).to_track_quat('-Z','Y').to_euler(); bpy.context.collection.objects.link(o); ls.append(o)
        for i,(a,d,y) in enumerate(views):
            t=Vector((0,H*(.5+y),0)); d=d*H*2.1; p=t+Vector((np.sin(a)*d,H*.12,np.cos(a)*d)); cam.location=p; f_=(t-p).normalized(); r=f_.cross(Vector((0,1,0))).normalized(); u=r.cross(f_); from mathutils import Matrix; cam.rotation_euler=Matrix((r,u,-f_)).transposed().to_euler(); sc.render.filepath=f'{f}_{i}.png'; bpy.ops.render.render(write_still=True)
        for o in ls+[cam]: bpy.data.objects.remove(o)
        say('görüntü',f)

def geo(B,objs):
    P=[];N_=[];U=[];WW=[];I=[];k=0
    for o in objs:
        m=o.data; m.calc_loop_triangles(); w=B.weights(o); v=arr(o); nl=len(m.loops); vi=np.empty(nl,np.int32); m.loops.foreach_get('vertex_index',vi); cn=np.empty(nl*3,np.float32); m.corner_normals.foreach_get('vector',cn); uv=np.empty(nl*2,np.float32); m.uv_layers[0].data.foreach_get('uv',uv); cn=cn.reshape(-1,3); uv=uv.reshape(-1,2)
        key=np.concatenate([vi[:,None],np.round(uv*8192),np.round(cn*200)],1).astype(np.int64); _,f,inv=np.unique(key,axis=0,return_index=True,return_inverse=True); inv=inv.ravel(); tr=np.empty(len(m.loop_triangles)*3,np.int32); m.loop_triangles.foreach_get('loops',tr)
        P.append(v[vi[f]]);N_.append(cn[f]);U.append(np.stack([uv[f,0],1-uv[f,1]],1));WW.append(w[vi[f]]);I.append(inv[tr]+k); k+=len(f)
    P,N_,U,WW,I=map(np.concatenate,(P,N_,U,WW,I)); t=I.reshape(-1,3).copy(); g=np.cross(P[t[:,1]]-P[t[:,0]],P[t[:,2]]-P[t[:,0]]); bad=(g*N_[t].sum(1)).sum(1)<0; t[bad]=t[bad][:,::-1]; I=t.ravel(); say('ters yüz düzeltildi',int(bad.sum())); tp=np.argsort(-WW,1)[:,:4]; w4=np.take_along_axis(WW,tp,1); w4/=w4.sum(1,keepdims=True); return P,N_,U,I,tp,w4
def export(B,clips,out):
    """tek ağ, tek malzeme, kendi klipleri → ham glb (sonra paket.mjs)"""
    import anim; r=B.rig if isinstance(B.rig,anim.Rig) else anim.Rig(B.names,B.W,B.rig); buf=bytearray();BV=[];AC=[]
    def add(a,ct,ty,tgt=None,mm=False):
        while len(buf)%4: buf.extend(b'\0')
        BV.append({'buffer':0,'byteOffset':len(buf),'byteLength':a.nbytes,**({'target':tgt} if tgt else {})}); buf.extend(a.tobytes()); x={'bufferView':len(BV)-1,'componentType':ct,'count':len(a),'type':ty}
        if mm: x['min']=np.atleast_1d(a.min(0)).tolist();x['max']=np.atleast_1d(a.max(0)).tolist()
        AC.append(x); return len(AC)-1
    ND=[];ix={}
    for n in r.order: ix[n]=len(ND); ND.append({'name':n,'translation':r.L[n].tolist(),'rotation':anim.mq(r.Q[n][None])[0].tolist()})
    for n in r.order:
        p=r.par.get(n)
        if p in ix: ND[ix[p]].setdefault('children',[]).append(ix[n])
    roots=[ix[n] for n in r.order if r.par.get(n) not in ix]; ib=np.stack([np.linalg.inv(B.W[n]).T.reshape(16) for n in B.names]).astype('<f4'); sk={'joints':[ix[n] for n in B.names],'inverseBindMatrices':add(ib,5126,'MAT4')}
    MS=[]; nt=0
    for g in dict.fromkeys(p['grp'] for p in B.P):
        P,N_,U,I,tp,w4=geo(B,[o for o,p in zip(B.L,B.P) if p['grp']==g]); nt+=len(I)//3
        MS.append({'name':g or B.key,'primitives':[{'attributes':{'POSITION':add(P.astype('<f4'),5126,'VEC3',34962,True),'NORMAL':add(N_.astype('<f4'),5126,'VEC3',34962),'TEXCOORD_0':add(U.astype('<f4'),5126,'VEC2',34962),'JOINTS_0':add(tp.astype('<u2'),5123,'VEC4',34962),'WEIGHTS_0':add(w4.astype('<f4'),5126,'VEC4',34962)},'indices':add(I.astype('<u4'),5125,'SCALAR',34963),'material':0}]}); ND.append({'name':g or B.key,'mesh':len(MS)-1,'skin':0})
    AN=[]
    for c in clips.values():
        ch=[];sm=[]; t0=add(c['t'].astype('<f4'),5126,'SCALAR',None,True); t1=add(c['t'][:1].astype('<f4'),5126,'SCALAR',None,True)
        for n,q in c['q'].items(): sm.append({'input':t0 if len(q)>1 else t1,'output':add(q.astype('<f4'),5126,'VEC4'),'interpolation':'LINEAR'}); ch.append({'sampler':len(sm)-1,'target':{'node':ix[n],'path':'rotation'}})
        sm.append({'input':t0,'output':add(c['p'].astype('<f4'),5126,'VEC3'),'interpolation':'LINEAR'}); ch.append({'sampler':len(sm)-1,'target':{'node':ix['pelvis'],'path':'translation'}}); AN.append({'name':c['name'],'samplers':sm,'channels':ch})
    J={'asset':{'version':'2.0','copyright':'Gövde: MakeHuman (CC0); heykel, doku, hareket: Baba Masalları'},'scene':0,'scenes':[{'nodes':roots+[i for i,q in enumerate(ND) if 'mesh' in q]}],'nodes':ND,'meshes':MS,'skins':[sk],'animations':AN,'materials':[{'name':'b29_'+B.key,'doubleSided':True,'pbrMetallicRoughness':{}}],'accessors':AC,'bufferViews':BV,'buffers':[{'byteLength':len(buf)+(-len(buf)%4)}]}
    js=json.dumps(J).encode(); js+=b' '*(-len(js)%4); buf.extend(b'\0'*(-len(buf)%4)); open(out,'wb').write(struct.pack('<4sII',b'glTF',2,28+len(js)+len(buf))+struct.pack('<I4s',len(js),b'JSON')+js+struct.pack('<I4s',len(buf),b'BIN\0')+bytes(buf)); say('glb',nt,'üçgen',len(MS),'ağ',len(buf)//1024,'KB')
def run(key,build,clips,P):
    """ortak akış: python <boss>.py [hizli]"""
    import glob; o='/tmp/claude-0/x/b29/'+key; fast='hizli' in sys.argv; B=build(); 
    if not fast:
        for p in B.P: p['lv']+=p.get('final',1 if p['name']=='Govde' else 0)
    B.build(); B.unwrap(); B.bake(o,1024 if fast else 2048); C=clips(B); export(B,C,o+'/ham.glb'); [os.remove(f) for f in glob.glob(o+'/g_*.png')]
    if 'gorme' not in sys.argv: B.poses(o+'/g_',C,P,w=360,h=440,sp=12)
    say('bitti')
