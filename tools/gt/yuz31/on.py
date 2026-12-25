# dokulu ön izleme: python3 on.py sorc:m[:mimik=..][:açı] … çıktı.png
import bpy; from kil import *; from goz import *; from kimlik import DOKU; T='/tmp/claude-0/x/yuz/t/'
def mm(ad,tip):
    m=bpy.data.materials.new(ad+tip); m.use_nodes=True; nt=m.node_tree; b=nt.nodes['Principled BSDF']; tx=lambda p,ncs=1:(lambda n:(setattr(n,'image',bpy.data.images.load(p,check_existing=True)),setattr(n.image.colorspace_settings,'name','Non-Color') if ncs else 0,n)[-1])(nt.nodes.new('ShaderNodeTexImage')); lk=nt.links.new
    if tip=='y': c=tx(T+ad+'_c.png',0); lk(c.outputs[0],b.inputs['Base Color']); o=tx(T+ad+'_o.png'); s=nt.nodes.new('ShaderNodeSeparateColor'); lk(o.outputs[0],s.inputs[0]); lk(s.outputs[1],b.inputs['Roughness']); n=tx(T+ad+'_n.png'); q=nt.nodes.new('ShaderNodeNormalMap'); lk(n.outputs[0],q.inputs[1]); lk(q.outputs[0],b.inputs['Normal']); b.inputs['Subsurface Weight'].default_value=.12; b.inputs['Subsurface Radius'].default_value=(1,.35,.2); b.inputs['Subsurface Scale'].default_value=.004
    if tip=='g': c=tx(T+ad+'_g.png',0); lk(c.outputs[0],b.inputs['Base Color']); b.inputs['Roughness'].default_value=.04
    if tip=='k': c=tx(T+'kirpik.png',0); lk(c.outputs[1],b.inputs['Alpha']); b.inputs['Base Color'].default_value=(.01,.006,.004,1)
    return m
def mesh(P,T_,uv,m,n=None):
    me=bpy.data.meshes.new('m'); me.from_pydata([(a[0],-a[2],a[1]) for a in P],[],T_.tolist()); me.shade_smooth()
    if n is not None: me.normals_split_custom_set_from_vertices([(a[0],-a[2],a[1]) for a in n])
    l=me.uv_layers.new(name='u'); L=np.array([q.vertex_index for q in me.loops]); l.data.foreach_set('uv',uv[L].ravel()); me.materials.append(m); o=bpy.data.objects.new('o',me); bpy.context.collection.objects.link(o); return o
if __name__=='__main__':
    bpy.ops.wm.read_factory_settings(use_empty=True); A=sys.argv[1:-1]; KK={}; n=len(A); Q=pickle.load(open(T+'../taban.pkl','rb'))['Q']; kirpikdoku(T+'kirpik.png')
    for i,a in enumerate(A):
        c,g,*m=a.split(':'); K=KK.setdefault(g,Kafa(g)); ad=c+'_'+g; doku(T+ad+'_g.png',DOKU[c][g]['goz']); d0=K.kimlik(KIM[c][g]); d=d0.copy(); aci=float(m[1]) if len(m)>1 else 18
        for x in (m[0].split(',') if m and m[0] else []): k,w=x.split('='); d=d+float(w)*K.ifade(IFADE[k])
        e=bpy.data.objects.new('e',None); bpy.context.collection.objects.link(e); O=[]
        for p in('Yuz','Dis','Dil'): q=Q[p]; P=(q['S']@(K.V[:NV]+d))[q['vi']]; O.append(mesh(P,q['tri'],q['O'],mm(ad,'y'),normal(P,q['vi'],q['tri'])))
        for s in(1,-1): P,nn,uv,t=goz(K,d0,s); O.append(mesh(P,t,uv,mm(ad,'g'),nn))
        P,q,o=kirpik(K,d); O.append(mesh(P,q['tri'],o,mm(ad,'k')))
        for o in O: o.parent=e
        e.rotation_euler=(0,0,math.radians(aci)); e.location=((i-(n-1)/2)*.235,0,1.6-K.P['Head'][1])
    H=int(os.environ.get('H',560)); s=sahne(int(H*.72)*n,H,20,z=1.05*max(1,n/2.2),lens=(85*max(1,n/2.2)/n*1.75 if n>2 else 85*(1.35 if n==1 else .85)),y=1.635); s.render.filepath=sys.argv[-1]; bpy.ops.render.render(write_still=True)
