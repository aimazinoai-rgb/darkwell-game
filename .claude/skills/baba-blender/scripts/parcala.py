# Nesneyi parçala: glb → İÇİ DOLU parçalar + Bullet ile önceden pişmiş dağılma. İki çıktı:
#   <ad>_parca.glb : parça başına düğüm (oyunun kendi katı cisim adımı, client/phys.js savurur)
#   <ad>_kirik.glb : TEK iskeletli ağ, parça başına bir kemik, 'Kir' klibi → bir çizim çağrısı
# python -I parcala.py model.glb klasor [--n 12] [--lif 2.5] [--eksen 0] [--ucgen 3000] [--guc 2.6] [--sn 2.0] [--darbe -1 0 .3] [--ic .5]
# --lif: ahşapta kırık liflere paralel uzar (taşta 1). İç yüz aynı malzemeyi kullanır, köşe rengiyle koyulaşır (yeni malzeme yok).
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from ortak import *
import argparse
p = argparse.ArgumentParser(); p.add_argument('model'); p.add_argument('klasor'); p.add_argument('--n', type=int, default=12); p.add_argument('--lif', type=float, default=2.5); p.add_argument('--eksen', type=int, default=-1); p.add_argument('--ucgen', type=int, default=3000); p.add_argument('--guc', type=float, default=2.6); p.add_argument('--sn', type=float, default=2.); p.add_argument('--darbe', type=float, nargs=3, default=(-1, 0, .3)); p.add_argument('--kiymik', type=float, default=.035, help='kırık ağzının tırtığı (nesne boyuna oran); 0 = düz kesik'); p.add_argument('--ic', type=float, default=.5); p.add_argument('--tohum', type=int, default=5); p.add_argument('--yogunluk', type=float, default=500.); a = p.parse_args(); os.makedirs(a.klasor, exist_ok=True)
ad = os.path.splitext(os.path.basename(a.model))[0]; temiz(); L = ac(a.model); r = np.random.default_rng(a.tohum); S = bpy.context.scene
for o in L: M = o.matrix_world.copy(); o.parent = None; o.matrix_world = M
bpy.ops.object.select_all(action='DESELECT'); [o.select_set(True) for o in L]; bpy.context.view_layer.objects.active = L[0]
if len(L) > 1: bpy.ops.object.join()
o = bpy.context.view_layer.objects.active; bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
for q in list(bpy.data.objects):
    if q is not o: bpy.data.objects.remove(q)
o.modifiers.clear(); o.vertex_groups.clear(); nt = len(ucgen(o)[1])
if nt > a.ucgen: m = o.modifiers.new('d', 'DECIMATE'); m.ratio = a.ucgen / nt; bpy.ops.object.modifier_apply(modifier='d')
bm0 = bmesh.new(); bm0.from_mesh(o.data); bmesh.ops.remove_doubles(bm0, verts=bm0.verts, dist=1e-5); bm0.verts.ensure_lookup_table()
if not o.data.uv_layers: bm0.loops.layers.uv.new('UVMap')
bm0.loops.layers.float_color.new('Color'); V, T = ucgen(o); lo, hi = V.min(0), V.max(0); C = (lo + hi) / 2; ek = a.eksen if a.eksen >= 0 else int((hi - lo).argmax())
# kıymık: kesik ağzının kenarı bölünür, yeni köşeler DIŞ YÜZÜN DÜZLEMİNDE sağa sola kayar (yüzey bozulmaz); kayma yere bağlı olduğundan iki komşu parça birbirine oturur
bo = float(np.linalg.norm(hi - lo)); FZ = r.uniform(0, 6.28, (5, 1)); FK = r.normal(0, 1, (5, 3)) * np.array([14, 25, 45, 80, 130])[:, None] / bo
def kiymikla(bm, tag):
    for e in [e for e in bm.edges if len(e.link_faces) == 2 and e.link_faces[0][tag] != e.link_faces[1][tag] and e.calc_length() > bo * .02]:
        if not e.is_valid: continue
        L_ = e.calc_length(); dis = next(f for f in e.link_faces if not f[tag]); d = (e.verts[1].co - e.verts[0].co) / L_; q = np.array(dis.normal.cross(d)); q *= np.sign(q[np.abs(q).argmax()]); p0 = np.array(e.verts[0].co)
        g = bmesh.ops.subdivide_edges(bm, edges=[e], cuts=int(min(9, 1 + L_ / bo / .022)))['geom_inner']
        for v in g:
            if isinstance(v, bmesh.types.BMVert): x = np.array(v.co); u = float(np.linalg.norm(x - p0)) / L_; k = float((np.sin(FK @ x[:, None] + FZ).ravel() * (1, .9, .7, .5, .3)).sum()) / 1.6; v.co += Vector(q * k * min(a.kiymik * bo, L_ * .3) * min(1, 6 * u * (1 - u)))
# çekirdekler yüzeyde eşit serpilir; lif ekseni kısaltılmış uzayda ölçülür → parça lif boyunca uzar
al = np.linalg.norm(np.cross(V[T[:, 1]] - V[T[:, 0]], V[T[:, 2]] - V[T[:, 0]]), axis=1); i = r.choice(len(T), 4000, p=al / al.sum()); w = r.dirichlet((1, 1, 1), 4000); Q = (V[T[i]] * w[..., None]).sum(1); sc = np.ones(3); sc[ek] = 1 / a.lif
K = [int(r.integers(4000))]; d = np.linalg.norm((Q - Q[K[0]]) * sc, axis=1)
for _ in range(a.n - 1): e = d * r.uniform(.6, 1, len(d)); j = int(e.argmax()); K.append(j); d = np.minimum(d, np.linalg.norm((Q - Q[j]) * sc, axis=1))
P = Q[K]; PR = []; uc = ic_top = 0
def kapat(bm, kes, n):
    """kesik ağzını doldurur; dolmayan halka sayısı döner"""
    k = [e for e in kes if e.is_valid and len(e.link_faces) == 1]
    if not k: return []
    f = bmesh.ops.triangle_fill(bm, use_beauty=True, edges=k, normal=n)['geom']; return [g for g in f if isinstance(g, bmesh.types.BMFace)]
for i in range(a.n):
    bm = bm0.copy(); ic = []; tag = bm.faces.layers.int.new('ic')
    for j in np.argsort(((P - P[i]) ** 2).sum(1))[1:]:
        if not bm.faces: break
        n = (P[j] - P[i]) * sc * sc; nn = Vector(n / np.linalg.norm(n)); co = Vector((P[i] + P[j]) / 2); g = bm.verts[:] + bm.edges[:] + bm.faces[:]
        k = bmesh.ops.bisect_plane(bm, geom=g, dist=1e-6, plane_co=co, plane_no=nn, clear_outer=True)['geom_cut']
        uv = bm.loops.layers.uv.active; yeni = kapat(bm, [x for x in k if isinstance(x, bmesh.types.BMEdge)], nn)
        for f in yeni:
            f[tag] = 1; f.smooth = False; f.normal_update()
            if f.normal.dot(nn) < 0: f.normal_flip()
            for l in f.loops:   # iç yüzün dokusu: kesikteki komşu yüzün uv'si (aynı atlas, aynı malzeme)
                b = next((x for x in l.vert.link_loops if x.face[tag] == 0), None)
                if b: l[uv].uv = b[uv].uv
                if b: f.material_index = b.face.material_index
    if len(bm.faces) < 4: bm.free(); continue
    if a.kiymik: bm.normal_update(); kiymikla(bm, tag); bmesh.ops.triangulate(bm, faces=[f for f in bm.faces if len(f.verts) > 4], ngon_method='EAR_CLIP')
    c = bm.loops.layers.float_color.active
    for f in bm.faces:
        q = a.ic * r.uniform(.8, 1.15) if f[tag] else 1.
        for l in f.loops: l[c] = (q, q * (.94 if f[tag] else 1), q * (.88 if f[tag] else 1), 1)
        ic_top += f[tag]
    bmesh.ops.triangulate(bm, faces=bm.faces); m = bpy.data.meshes.new(f'p{len(PR)}'); bm.faces.layers.int.remove(tag); bm.to_mesh(m); bm.free()
    for x in o.data.materials: m.materials.append(x)
    vv = dizi(m.vertices, 'co', len(m.vertices), 3); me = (vv.min(0) + vv.max(0)) / 2; m.vertices.foreach_set('co', (vv - me).astype(np.float32).ravel()); m.update(); q = bpy.data.objects.new(f'{ad}_p{len(PR)}', m); q.location = me; S.collection.objects.link(q); PR.append(q); uc += len(m.polygons)
bpy.data.objects.remove(o); bpy.context.view_layer.update(); say(len(PR), 'parça', nt, '→', uc, 'üçgen; iç yüz', ic_top)
disa(f'{a.klasor}/{ad}_parca.glb', PR)
# ---- Bullet: ilk 2 karede darbe yönünde itilir, sonra serbest
bpy.ops.rigidbody.world_add(); W = S.rigidbody_world; S.render.fps = 30; W.substeps_per_frame = 12; W.solver_iterations = 20; W.collection = bpy.data.collections.new('rb'); N = int(a.sn * 30); S.frame_start = 1; S.frame_end = N; W.point_cache.frame_start = 1; W.point_cache.frame_end = N
bpy.ops.mesh.primitive_plane_add(size=60, location=(C[0], C[1], lo[2])); ze = bpy.context.object; W.collection.objects.link(ze); ze.rigid_body.type = 'PASSIVE'; ze.rigid_body.collision_shape = 'BOX' if False else 'MESH'; ze.rigid_body.friction = .8; ze.rigid_body.restitution = .15
vur = np.array([C[0], C[1], lo[2] + (hi[2] - lo[2]) * .75]) + np.array(a.darbe) * (hi - lo) * .5; yon = -np.array(a.darbe, float); yon[2] = abs(yon[2]) * .5; yon /= np.linalg.norm(yon); a.guc *= min(1.6, (bo / 2.2) ** .5)
VK = [q for q in PR]; PX = []   # çarpışma vekili: dışbükey kabuk %72 → içbükey parçaların kabukları iç içe başlayıp birbirini fırlatmaz
for q in VK: x = q.copy(); x.data = q.data.copy(); v_ = dizi(x.data.vertices, 'co', len(x.data.vertices), 3); x.data.vertices.foreach_set('co', (v_ * .72).ravel()); x.data.update(); S.collection.objects.link(x); PX.append(x)
for q in PX:
    W.collection.objects.link(q); b = q.rigid_body; b.type = 'ACTIVE'; b.collision_shape = 'CONVEX_HULL'; b.use_margin = True; b.collision_margin = .002; b.mass = max(.2, float(np.prod(q.dimensions)) * a.yogunluk * .4); b.friction = .7; b.restitution = .12; b.linear_damping = .06; b.angular_damping = .18
    x = np.array(q.location); u = x - vur; D = float(np.linalg.norm(u)); g = a.guc * np.exp(-D / bo * 1.4); hz = (yon * 1.1 + u / max(D, .05) * .55 + np.array([0, 0, .25])) * g * r.uniform(.7, 1.25); av = np.cross(u, yon) / max(D, .05) * g * r.uniform(1, 3)
    b.kinematic = True; b.keyframe_insert('kinematic', frame=1); q.rotation_mode = 'QUATERNION'; q.keyframe_insert('location', frame=1); q.keyframe_insert('rotation_quaternion', frame=1); q.location = x + hz / 30 * 2; q.rotation_quaternion = Matrix.Rotation(float(np.linalg.norm(av)) / 30 * 2, 3, Vector(av).normalized()).to_quaternion() if np.linalg.norm(av) > 1e-6 else (1, 0, 0, 0); q.keyframe_insert('location', frame=3); q.keyframe_insert('rotation_quaternion', frame=3); b.keyframe_insert('kinematic', frame=3); b.kinematic = False; b.keyframe_insert('kinematic', frame=4)
    for lay in q.animation_data.action.layers:
        for st in lay.strips:
            for cb in st.channelbags:
                for fc in cb.fcurves:
                    for kp in fc.keyframe_points: kp.interpolation = 'LINEAR' if 'kinematic' not in fc.data_path else 'CONSTANT'
TR = np.zeros((N, len(PR), 7))
for f in range(1, N + 1):
    S.frame_set(f); dg = bpy.context.evaluated_depsgraph_get()
    for i, q in enumerate(PX): M = q.evaluated_get(dg).matrix_world; TR[f - 1, i] = (*M.translation, *M.to_quaternion())
from mathutils import Quaternion
for i, q in enumerate(PR):   # görünen parça yere batmaz: en alçak köşesi zeminin üstüne kaldırılır
    v_ = dizi(q.data.vertices, 'co', len(q.data.vertices), 3); q0 = TR[0, i, 2] + v_[:, 2].min()
    for f in range(N): z_ = TR[f, i, 2] + (v_ @ np.array(Quaternion(TR[f, i, 3:]).to_matrix()).T)[:, 2].min(); TR[f, i, 2] += max(0, min(lo[2], q0) - z_)
son = np.linalg.norm(TR[-1, :, :3] - TR[-8, :, :3], axis=1).max(); say('fizik', N, 'kare; son çeyrek saniyede en çok', round(float(son) * 100, 1), 'cm; en alçak merkez', round(float(TR[-1, :, 2].min() - lo[2]), 3))
# ---- tek iskeletli ağ: parça = kemik
bpy.ops.rigidbody.world_remove(); bpy.data.objects.remove(ze); [bpy.data.objects.remove(q) for q in PX]
for q in PR: q.animation_data_clear(); q.location = TR[0, PR.index(q), :3]; q.rotation_quaternion = (1, 0, 0, 0)
A = bpy.data.armatures.new('kirik'); R = bpy.data.objects.new(ad + '_kirik', A); S.collection.objects.link(R); bpy.context.view_layer.objects.active = R; bpy.ops.object.mode_set(mode='EDIT')
for i, q in enumerate(PR): b = A.edit_bones.new(f'k{i}'); b.head = q.location; b.tail = q.location + Vector((0, .05, 0)); b.roll = 0
bpy.ops.object.mode_set(mode='OBJECT')
for i, q in enumerate(PR): g = q.vertex_groups.new(name=f'k{i}'); g.add(range(len(q.data.vertices)), 1., 'REPLACE')
bpy.ops.object.select_all(action='DESELECT'); [q.select_set(True) for q in PR]; bpy.context.view_layer.objects.active = PR[0]; bpy.ops.object.join(); G = bpy.context.object; bpy.ops.object.transform_apply(location=True, rotation=True, scale=True); G.name = ad + '_ag'; G.parent = R; m = G.modifiers.new('a', 'ARMATURE'); m.object = R
R.animation_data_create(); act = bpy.data.actions.new('Kir'); R.animation_data.action = act; RI = [R.data.bones[f'k{i}'].matrix_local.copy() for i in range(len(PR))]
for f in range(0, N, 1):
    for i in range(len(PR)):
        b = R.pose.bones[f'k{i}']; b.rotation_mode = 'QUATERNION'; M = Matrix.LocRotScale(Vector(TR[f, i, :3]), Quaternion(TR[f, i, 3:]), None) @ Matrix.Translation(-Vector(TR[0, i, :3])); b.matrix_basis = RI[i].inverted() @ M @ RI[i]; b.keyframe_insert('location', frame=f + 1); b.keyframe_insert('rotation_quaternion', frame=f + 1)
S.frame_set(1); disa(f'{a.klasor}/{ad}_kirik.glb', [R, G], True); say('yazıldı', os.path.getsize(f'{a.klasor}/{ad}_kirik.glb') // 1024, 'KB')
