# kil ya da dokulu ön izleme: python3 kil.py sinif:cins[:mimik=1,..] ... cikti.png
import bpy,sys,numpy as np,math
from kafa import *
def nesne(K,k,mim=None,ad='x',x=0,par=('Yuz','Dis','Dil','GozL','GozR','Kirpik'),mats=None):
    d=K.V[:NV]+K.kimlik(k)
    for m,w in (mim or {}).items(): d=d+w*K.ifade(IFADE[m])
    O=[]
    for p in par:
        q=parca(K,p); P=(q['S']@d)[q['vi']]; me=bpy.data.meshes.new(p); me.from_pydata([(a[0]+x,-a[2],a[1]) for a in P],[],q['tri'].tolist()); me.shade_smooth(); n=normal(P,q['vi'],q['tri']); me.normals_split_custom_set_from_vertices([(a[0],-a[2],a[1]) for a in n]); o=bpy.data.objects.new(p,me); bpy.context.collection.objects.link(o)
        uv=me.uv_layers.new(name='u'); L=np.array([l.vertex_index for l in me.loops]); uv.data.foreach_set('uv',q['uv'][L].ravel()); me.materials.append(mats(p) if mats else mat(p)); O.append(o)
    return O
def mat(p,_c={}):
    if p in _c: return _c[p]
    m=bpy.data.materials.new(p); m.use_nodes=True; b=m.node_tree.nodes['Principled BSDF']; b.inputs['Base Color'].default_value={'Yuz':(.50,.34,.26,1),'Dis':(.7,.66,.55,1),'Dil':(.4,.12,.1,1),'Kirpik':(.02,.015,.01,1)}.get(p,(.6,.6,.58,1)); b.inputs['Roughness'].default_value=.1 if p.startswith('Goz') else .5; _c[p]=m; return m
def sahne(w,h,n,X=.15,y=1.64,z=.9,lens=85):
    s=bpy.context.scene; s.render.engine='CYCLES'; s.cycles.samples=n; s.cycles.use_denoising=True; s.render.resolution_x=w; s.render.resolution_y=h; s.view_settings.view_transform='AgX'; W=bpy.data.worlds.new('w'); s.world=W; W.use_nodes=True; W.node_tree.nodes['Background'].inputs[0].default_value=(.10,.12,.16,1); W.node_tree.nodes['Background'].inputs[1].default_value=.5
    for loc,e,c,sz in(((-.7,-.9,2.3),16,(1,.84,.66),.35),((.9,-.5,1.7),5,(.6,.75,1),.5),((.5,.9,2.1),14,(.8,.88,1),.3)):
        l=bpy.data.lights.new('l','AREA'); l.energy=e; l.color=c; l.size=sz; o=bpy.data.objects.new('l',l); o.location=loc; bpy.context.collection.objects.link(o); from mathutils import Vector; o.rotation_euler=(Vector((0,0,1.64))-Vector(loc)).to_track_quat('-Z','Y').to_euler()
    c=bpy.data.cameras.new('c'); c.lens=lens; o=bpy.data.objects.new('c',c); o.location=(0,-z,y); o.rotation_euler=(math.pi/2,0,0); bpy.context.collection.objects.link(o); s.camera=o; return s
if __name__=='__main__':
    bpy.ops.wm.read_factory_settings(use_empty=True); A=sys.argv[1:-1]; KK={}; n=len(A)
    for i,a in enumerate(A):
        c,g,*m=a.split(':'); K=KK.setdefault(g,Kafa(g)); mm=dict((x.split('=')[0],float(x.split('=')[1])) for x in m[0].split(',')) if m and m[0] else {}; O=nesne(K,KIM[c][g] if c!='-' else [],mm,x=0); aci=float(m[1]) if len(m)>1 else 18
        e=bpy.data.objects.new('e',None); bpy.context.collection.objects.link(e); e.rotation_euler=(0,0,math.radians(aci)); e.location=((i-(n-1)/2)*.235,0,1.6-K.P['Head'][1])
        for o in O: o.parent=e
    s=sahne(420*n,520,24,z=1.05*max(1,n/2.2),lens=85*max(1,n/2.2)/n*1.75 if n>2 else 85); s.render.filepath=sys.argv[-1]; bpy.ops.render.render(write_still=True); print('gs',{g:(k.gs,k.dikis,len(k.yuz)) for g,k in KK.items()})
