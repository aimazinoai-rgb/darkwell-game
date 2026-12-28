# Ortak yardımcılar: ekransız bpy 5.3. import bpy HER ZAMAN mathutils/bmesh'ten önce gelir.
import bpy, bmesh, sys, os, math, time, json, struct
import numpy as np
from mathutils import Vector, Matrix
T0 = time.time()
def say(*a): print(f'[{time.time()-T0:6.1f}]', *a, flush=True)
def temiz():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    return bpy.context.scene
def ac(yol):
    """glb/gltf/obj/fbx/blend/ply yükler, ağ nesnelerini döndürür"""
    once = set(bpy.data.objects); u = os.path.splitext(yol)[1].lower()
    if u in ('.glb', '.gltf'): bpy.ops.import_scene.gltf(filepath=yol)
    elif u == '.obj': bpy.ops.wm.obj_import(filepath=yol)
    elif u == '.ply': bpy.ops.wm.ply_import(filepath=yol)
    elif u == '.fbx': bpy.ops.import_scene.fbx(filepath=yol)
    elif u == '.blend':
        with bpy.data.libraries.load(yol) as (a, b): b.objects = a.objects   # betik çalıştırmaz
        for o in b.objects:
            if o: bpy.context.scene.collection.objects.link(o)
    else: raise SystemExit('bilinmeyen tür ' + u)
    bpy.context.view_layer.update()
    return [o for o in bpy.data.objects if o not in once and o.type == 'MESH' and o.name != 'Icosphere' and not o.name.startswith('Icosphere')]
def dizi(col, ad, n, k, t=np.float32):
    a = np.empty(n * k, t); col.foreach_get(ad, a); return a.reshape(n, k) if k > 1 else a
def ucgen(o):
    """değerlendirilmiş (iskelet pozlu) dünya konumları ve üçgenler"""
    dg = bpy.context.evaluated_depsgraph_get(); e = o.evaluated_get(dg); m = e.to_mesh(); m.calc_loop_triangles()
    V = dizi(m.vertices, 'co', len(m.vertices), 3); T = dizi(m.loop_triangles, 'vertices', len(m.loop_triangles), 3, np.int32); M = np.array(o.matrix_world); e.to_mesh_clear()
    return V @ M[:3, :3].T + M[:3, 3], T
def kutu(L):
    P = np.concatenate([ucgen(o)[0] for o in L]); return P.min(0), P.max(0)
def ag(ad, V, F, uv=None):
    m = bpy.data.meshes.new(ad); m.from_pydata([tuple(map(float, v)) for v in V], [], [tuple(map(int, f)) for f in F]); m.update()
    if uv is not None:
        l = m.uv_layers.new(name='UVMap'); vi = dizi(m.loops, 'vertex_index', len(m.loops), 1, np.int32); l.data.foreach_set('uv', np.asarray(uv, np.float32)[vi].ravel())
    o = bpy.data.objects.new(ad, m); bpy.context.scene.collection.objects.link(o); return o
def isik(p, hedef, w, renk, boy):
    l = bpy.data.lights.new('i', 'AREA'); l.energy = w; l.color = renk; l.size = boy; o = bpy.data.objects.new('i', l); o.location = p
    o.rotation_euler = (Vector(hedef) - Vector(p)).to_track_quat('-Z', 'Y').to_euler(); bpy.context.scene.collection.objects.link(o); return o
def kamera(p, hedef, mm=50, orto=None):
    c = bpy.data.cameras.new('k'); c.lens = mm; c.clip_start = .01; c.clip_end = 1000
    if orto: c.type = 'ORTHO'; c.ortho_scale = orto
    o = bpy.data.objects.new('k', c); o.location = p; o.rotation_euler = (Vector(hedef) - Vector(p)).to_track_quat('-Z', 'Y').to_euler(); bpy.context.scene.collection.objects.link(o); bpy.context.scene.camera = o; return o
def cycles(ornek=24, w=512, h=512, saydam=False, gurultusuz=True):
    s = bpy.context.scene; s.render.engine = 'CYCLES'; s.cycles.device = 'CPU'; s.cycles.samples = ornek; s.cycles.use_denoising = gurultusuz
    s.render.resolution_x = w; s.render.resolution_y = h; s.render.resolution_percentage = 100; s.render.film_transparent = saydam; s.render.use_persistent_data = True; s.view_settings.view_transform = 'Standard'
    return s
def dunya(renk, guc=1.):
    s = bpy.context.scene; w = bpy.data.worlds.new('d'); s.world = w; b = w.node_tree.nodes.get('Background') or w.node_tree.nodes.new('ShaderNodeBackground'); b.inputs[0].default_value = (*renk, 1); b.inputs[1].default_value = guc
def cek(yol):
    s = bpy.context.scene; s.render.image_settings.file_format = 'PNG'; s.render.image_settings.color_mode = 'RGBA'; s.render.filepath = yol; bpy.ops.render.render(write_still=True)
def malzeme(ad, renk, r=.8, m=0.):
    t = bpy.data.materials.new(ad); b = next(n for n in t.node_tree.nodes if n.type == 'BSDF_PRINCIPLED'); b.inputs['Base Color'].default_value = (*renk, 1); b.inputs['Roughness'].default_value = r; b.inputs['Metallic'].default_value = m; return t
def disa(yol, L, anim=False):
    bpy.ops.object.select_all(action='DESELECT')
    for o in L: o.select_set(True)
    bpy.ops.export_scene.gltf(filepath=yol, export_format='GLB', use_selection=True, export_animations=anim, export_yup=True, export_apply=not anim)
