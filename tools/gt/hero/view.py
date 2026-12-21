# view.py <glb> <çıktı.png> <yaw> <parça,parça;parça,...> [yakın]
import bpy,sys,math,mathutils
f,out,yaw,sets=sys.argv[1:5]; close=len(sys.argv)>5
bpy.ops.wm.read_factory_settings(use_empty=True); bpy.ops.import_scene.gltf(filepath=f); S=bpy.context.scene
C={'Skin':(.52,.36,.27,0,.55),'Eyes':(.7,.7,.7,0,.2),'Steel':(.33,.34,.36,1,.42),'trim':(.45,.33,.16,1,.35),'Chain':(.12,.12,.13,.8,.5),'Leather':(.09,.05,.03,0,.55),'Cloth':(.055,.05,.06,0,.9),'Cloth2':(.12,.03,.03,0,.9),'Cape':(.10,.015,.015,0,.95),'Fur':(.12,.09,.07,0,1),'Hair':(.05,.035,.025,0,.6),'HairCap':(.03,.02,.015,0,.8),'Bone':(.4,.33,.24,0,.6)}
for m in bpy.data.materials:
    c=C.get(m.name.split('.')[0]); 
    if not c: continue
    m.use_nodes=True; n=m.node_tree; b=next(x for x in n.nodes if x.type=='BSDF_PRINCIPLED'); at=n.nodes.new('ShaderNodeVertexColor'); at.layer_name='Color'; mx=n.nodes.new('ShaderNodeMix'); mx.data_type='RGBA'; mx.blend_type='MULTIPLY'; mx.inputs[0].default_value=1; mx.inputs[6].default_value=(*c[:3],1); n.links.new(at.outputs[0],mx.inputs[7]); n.links.new(mx.outputs[2],b.inputs['Base Color']); b.inputs['Metallic'].default_value=c[3]; b.inputs['Roughness'].default_value=c[4]
ms={o.name:o for o in bpy.data.objects if o.type=='MESH'}; arm=next(o for o in bpy.data.objects if o.type=='ARMATURE')
B=arm.pose.bones
for s,k in(('l',1),('r',-1)):
    b=B['upperarm_'+s]; b.rotation_mode='QUATERNION'; M=b.matrix.copy(); R=mathutils.Matrix.Rotation(math.radians(58*k),4,'Y'); h=M.translation.copy(); b.matrix=mathutils.Matrix.Translation(h)@R@mathutils.Matrix.Translation(-h)@M; bpy.context.view_layer.update()
    b=B['lowerarm_'+s]; M=b.matrix.copy(); h=M.translation.copy(); R=mathutils.Matrix.Rotation(math.radians(-25),4,'X'); b.matrix=mathutils.Matrix.Translation(h)@R@mathutils.Matrix.Translation(-h)@M; bpy.context.view_layer.update()
    b=B['thigh_'+s]; M=b.matrix.copy(); h=M.translation.copy(); R=mathutils.Matrix.Rotation(math.radians(-14*k),4,'X'); b.matrix=mathutils.Matrix.Translation(h)@R@mathutils.Matrix.Translation(-h)@M; bpy.context.view_layer.update()
dg=bpy.context.evaluated_depsgraph_get(); sets=[x.split(',') for x in sets.split(';')]
for i,st in enumerate(sets):
    for n in st:
        me=bpy.data.meshes.new_from_object(ms[n].evaluated_get(dg)); o=bpy.data.objects.new('c',me); o.matrix_world=mathutils.Matrix.Translation((i*1.15,0,0))@mathutils.Matrix.Rotation(math.radians(float(yaw)),4,'Z')@ms[n].matrix_world; S.collection.objects.link(o)
for o in ms.values(): o.hide_render=True
N=len(sets); c=bpy.data.cameras.new('c'); c.type='ORTHO'; q=bpy.data.objects.new('c',c); S.collection.objects.link(q); S.camera=q
if close: c.ortho_scale=N*.62 if N>1 else .75; t=mathutils.Vector(((N-1)*1.15/2,0,1.5)); 
else: c.ortho_scale=N*1.15; t=mathutils.Vector(((N-1)*1.15/2,0,.93))
if close:
    k=0
    for o in S.collection.objects:
        if o.name.startswith('c.') or o.name=='c':
            if o.type=='MESH': o.location.x*=.62/1.15
    t.x*=.62/1.15
q.location=t+mathutils.Vector((0,-4,.9)); q.rotation_euler=(t-q.location).to_track_quat('-Z','Y').to_euler()
S.render.engine='CYCLES'; S.cycles.samples=20; S.cycles.use_denoising=False; S.render.resolution_x=1500; S.render.resolution_y=int(1500/N*(1.7 if not close else 1.0)); S.view_settings.view_transform='Standard'
w=bpy.data.worlds.new('w'); w.use_nodes=True; w.node_tree.nodes['Background'].inputs[0].default_value=(.10,.11,.14,1); w.node_tree.nodes['Background'].inputs[1].default_value=2.2; S.world=w
for r,e,cl in(((.8,.2,.6),4.5,(1,.82,.6)),((-.9,0,-2.4),3,(.5,.65,1))): l=bpy.data.lights.new('l','SUN'); l.energy=e; l.color=cl; l.angle=.1; a=bpy.data.objects.new('l',l); a.rotation_euler=r; S.collection.objects.link(a)
S.render.filepath=out; bpy.ops.render.render(write_still=True)
