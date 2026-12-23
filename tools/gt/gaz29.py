# v29 gerçek yangın/duman simülasyonu (Blender Mantaflow) + Cycles hacim çizimi → 6×6 şerit (sol yarı ön-çarpımlı renk, sağ yarı saydamlık).
# apt blender 4.0.2 + LD_PRELOAD=manta_shim.so (Ubuntu paketinde Mantaflow kaydı hatalı; gcc -shared -fPIC -D_GNU_SOURCE manta_shim.c -ldl)
# kullanım: blender -b -P gaz29.py -- patlama|alev|duman|toz <çıktı klasörü> [çözünürlük=112] [hücre=256]
import bpy,sys,os,math,random
a_=sys.argv[sys.argv.index('--')+1:]; k,out=a_[:2]; RES=int(a_[2]) if len(a_)>2 else 112; C=int(a_[3]) if len(a_)>3 else 256; os.makedirs(out,exist_ok=True); random.seed(7)
bpy.ops.wm.read_factory_settings(use_empty=True); sc=bpy.context.scene; LOOP=k in('alev','duman'); N=36; END={'patlama':32,'toz':44}.get(k,120); sc.frame_start=1; sc.frame_end=END; sc.render.fps=24
def cube(s,l): bpy.ops.mesh.primitive_cube_add(size=1,location=l); o=bpy.context.object; o.scale=s; bpy.ops.object.transform_apply(scale=True,location=False); return o
H={'patlama':3.8,'alev':4.6,'duman':4.6,'toz':3.}[k]; WD={'toz':5.4,'patlama':3.8,'alev':2.5}.get(k,4.2); dom=cube((WD,WD,H),(0,0,H/2)); m=dom.modifiers.new('f','FLUID'); m.fluid_type='DOMAIN'; d=m.domain_settings; d.domain_type='GAS'; d.resolution_max=RES; d.cache_directory=out+'/cache_'+k; d.cache_type='ALL'; d.cache_frame_start=1; d.cache_frame_end=END; d.use_adaptive_domain=False
d.use_noise=True; d.noise_scale=2; d.noise_strength=.7 if k=='patlama' else .6; d.noise_pos_scale=2.; d.vorticity={'patlama':.16,'alev':.32,'duman':.22,'toz':.35}[k]; d.alpha=.35 if k!='toz' else .02; d.beta={'patlama':1.0,'alev':4.6,'duman':.9,'toz':.05}[k]; d.burning_rate={'patlama':.42,'alev':.46}.get(k,.75); d.flame_smoke=1.1 if k=='patlama' else .2; d.flame_vorticity=.35; d.flame_max_temp=2.6; d.flame_ignition=1.4; d.use_dissolve_smoke=True; d.dissolve_speed={'patlama':34,'alev':16,'duman':70,'toz':40}[k]; d.use_dissolve_smoke_log=k!='patlama'; d.time_scale={'patlama':1.25,'toz':1.4}.get(k,1.)
for b in('front','back','left','right','top'): setattr(d,'use_collision_border_'+b,False)
d.use_collision_border_bottom=k in('patlama','toz')
m.show_viewport=False   # yayıcılar kurulurken çözücü tetiklenmesin (yakıt ızgarası henüz yok → çöker)
def em(l,r,t0,t1,v=(0,0,0),fuel=1.,typ='FIRE',den=1.):
    bpy.ops.mesh.primitive_ico_sphere_add(radius=r,location=l,subdivisions=2); o=bpy.context.object
    for q in o.data.vertices: q.co*=random.uniform(.7,1.3)
    f=o.modifiers.new('f','FLUID'); f.fluid_type='FLOW'; s=f.flow_settings; s.flow_type=typ; s.flow_behavior='INFLOW'; s.fuel_amount=fuel; s.density=den; s.temperature=1.5 if typ!='SMOKE' else .6; s.use_initial_velocity=True; s.velocity_normal=.0; s.velocity_coord=v; s.surface_distance=.6; s.subframes=2
    s.use_inflow=True; s.keyframe_insert('use_inflow',frame=t0); s.use_inflow=False; s.keyframe_insert('use_inflow',frame=t1)
    if t0>1: s.use_inflow=False; s.keyframe_insert('use_inflow',frame=1); s.use_inflow=True; s.keyframe_insert('use_inflow',frame=t0)
    o.hide_render=True
if k=='patlama':
    for i in range(15): a=i*2.4; e=random.uniform(-.1,1.25); q=random.uniform(.1,.42); D=(math.cos(a)*math.cos(e),math.sin(a)*math.cos(e),math.sin(e)); sp=random.uniform(2.5,8.); em((D[0]*q,D[1]*q,.62+D[2]*q),random.uniform(.13,.27),1,random.choice((4,5,6)),tuple(x*sp for x in D),random.uniform(1.3,2.4),'BOTH')
elif k=='toz':
    for i in range(16): a=i/16*6.283+random.uniform(-.15,.15); D=(math.cos(a),math.sin(a)); sp=random.uniform(4.,7.5); em((D[0]*.35,D[1]*.35,.16),random.uniform(.1,.2),1,random.choice((5,6,7)),(D[0]*sp,D[1]*sp,random.uniform(.4,2.2)),0,'SMOKE',random.uniform(.7,1.4))
elif k=='alev':
    for i in range(8): a=i*2.4; q=.2*math.sqrt(i); em((math.cos(a)*q,math.sin(a)*q,.14+random.uniform(0,.06)),random.uniform(.06,.115),1,END+5,(-math.cos(a)*.55,-math.sin(a)*.55,random.uniform(1.6,3.4)),random.uniform(.8,1.9),'BOTH',.12)   # ince ve ayrık kaynaklar: her biri kendi dilini çeker (iri ve sık kaynak top top yanıyordu)
    d.use_dissolve_smoke=True
else:
    for i in range(5): a=i*2.4; em((math.cos(a)*.22,math.sin(a)*.22,.3),random.uniform(.13,.2),1,END+5,(0,0,random.uniform(.5,1.1)),0,'SMOKE',1.)
if LOOP: # türbülans: her an başka
    bpy.ops.object.effector_add(type='TURBULENCE',location=(0,0,1.5)); t=bpy.context.object.field; t.strength=2.2; t.size=.6; t.flow=.2; bpy.context.object.keyframe_insert('location',frame=1); bpy.context.object.location=(1.5,.8,4); bpy.context.object.keyframe_insert('location',frame=END)
m.show_viewport=True; bpy.context.view_layer.objects.active=dom; dom.select_set(True); bpy.ops.fluid.bake_all(); print('simülasyon bitti',flush=True)
sys.stdout.flush(); os._exit(0)   # 4.0.2 paketi kapanışta/çizimde çöküyor; çizim gaz29_ciz.py'de
