# gaz29.py önbelleği (VDB) → Cycles hacim çizimi: <bpy 5.3 python> gaz29_ciz.py tür klasör hücre parça/toplam
import bpy,sys,os,math,numpy as np   # EXR → .npy: PNG'nin çarpımsız rengi saydam alevin ışığını siliyor
k,out,C,pr=sys.argv[1:5]; C=int(C); pi,pn=map(int,pr.split('/')); LOOP=k in('alev','duman'); N=36; END={'patlama':27,'toz':44}.get(k,120); H={'patlama':3.8,'alev':4.6,'duman':4.6,'toz':3.}[k]; WD={'toz':5.4,'patlama':3.8,'alev':2.5}.get(k,4.2)
bpy.ops.wm.read_factory_settings(use_empty=True); sc=bpy.context.scene
mt=bpy.data.materials.new('v'); mt.use_nodes=True; nt=mt.node_tree; nt.nodes.clear(); L=nt.links; o=nt.nodes.new('ShaderNodeOutputMaterial'); v=nt.nodes.new('ShaderNodeVolumePrincipled'); L.new(v.outputs[0],o.inputs['Volume']); A=lambda n:(lambda a:(setattr(a,'attribute_name',n),a)[1])(nt.nodes.new('ShaderNodeAttribute'))
def M(op,a,b): q=nt.nodes.new('ShaderNodeMath'); q.operation=op; [L.new(x,q.inputs[i]) if hasattr(x,'links') else setattr(q.inputs[i],'default_value',x) for i,x in enumerate((a,b))]; return q.outputs[0]
de=A('density_noise').outputs['Fac']; fl=A('flame_noise').outputs['Fac']; col={'toz':(.5,.42,.33,1),'duman':(.1,.095,.09,1)}.get(k,(.2,.17,.15,1)); v.inputs['Color'].default_value=col; v.inputs['Density Attribute'].default_value=''; v.inputs['Blackbody Intensity'].default_value=0; v.inputs['Anisotropy'].default_value=.25
L.new(M('MULTIPLY',de,{'patlama':8.,'toz':5.,'duman':6.,'alev':1.2}[k]),v.inputs['Density'])
if k in('patlama','alev'):
    r=nt.nodes.new('ShaderNodeValToRGB'); e=r.color_ramp; S=[(.0,(0,0,0,1)),(.12,(.16,.012,.0015,1)),(.32,(.75,.09,.008,1)),(.58,(1.,.27,.03,1)),(.85,(1.,.56,.14,1)),(1.,(1.,.8,.42,1))]
    while len(e.elements)<len(S): e.elements.new(.5)
    for q,(p,c) in zip(e.elements,S): q.position=p; q.color=c
    L.new(M('MULTIPLY',fl,.92 if k=='patlama' else .8),r.inputs[0]); L.new(r.outputs[0],v.inputs['Emission Color']); L.new(M('MULTIPLY',M('POWER',fl,2.6 if k=='patlama' else 1.7),18. if k=='patlama' else 4.2),v.inputs['Emission Strength'])
cam=bpy.data.objects.new('c',bpy.data.cameras.new('c')); sc.collection.objects.link(cam); sc.camera=cam; cam.data.type='ORTHO'; cam.data.ortho_scale=max(WD,H)*(.98 if k!='toz' else 1.); cam.location=(0,-9,H*.5+2.2); (setattr(cam.data,'ortho_scale',3.05),setattr(cam,'location',(0,-9,H*.5+2.2-.92))) if k=='alev' else None;   # alev kareyi doldursun
cam.rotation_euler=(math.radians(90-13.7),0,0)
def sun(rot,e,c): l=bpy.data.lights.new('s','SUN'); l.energy=e; l.color=c; l.angle=.15; b=bpy.data.objects.new('s',l); b.rotation_euler=rot; sc.collection.objects.link(b)
sun((.5,.35,0),3.2,(1,.9,.8)); sun((1.2,-.9,0),.8,(.6,.75,1)); sc.world=bpy.data.worlds.new('w'); sc.render.film_transparent=True; sc.render.engine='CYCLES'; sc.cycles.device='CPU'; sc.cycles.samples=40; sc.cycles.use_denoising=True; sc.cycles.volume_bounces=1; sc.cycles.volume_step_rate=2.; sc.render.threads_mode='FIXED'; sc.render.threads=int(os.environ.get('T','3')); sc.render.resolution_x=sc.render.resolution_y=C; sc.view_settings.view_transform='Standard'; sc.render.image_settings.file_format='OPEN_EXR'; sc.render.image_settings.color_mode='RGBA'
FR=[int(round(1+(i/(N-1))**1.12*(END-2))) for i in range(N)] if not LOOP else [END-N-11+i for i in range(N+12)]
vo=None
for i,f in enumerate(FR):
    if i%pn!=pi: continue
    if vo: bpy.data.objects.remove(vo)
    p=f'{out}/cache_{k}/noise/fluid_noise_{f:04d}.vdb'
    if not os.path.exists(p): print('YOK',p); continue
    bpy.ops.object.volume_import(filepath=p); vo=bpy.context.object; vo.data.materials.append(mt); vo.data.grids.load(); vo.location=(-WD/2,-WD/2,0); vo.data.render.space='OBJECT'
    if i==pi: print('kutu',vo.dimensions[:],flush=True)
    t=f'{out}/{k}_{i:02d}'; sc.render.filepath=t+'.exr'; bpy.ops.render.render(write_still=True); g=bpy.data.images.load(t+'.exr'); x=np.array(g.pixels[:],np.float32).reshape(C,C,4)[::-1]; np.save(t+'.npy',x); bpy.data.images.remove(g); os.remove(t+'.exr')
print('çizim bitti',k,flush=True); sys.stdout.flush(); os._exit(0)
