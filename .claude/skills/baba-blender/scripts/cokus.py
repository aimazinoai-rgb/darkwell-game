# Boss çöküşü: iskeletli glb → kemiklerden Bullet bez bebeği → 'Cokus' klibi aynı iskelete pişer (oyunda maliyeti hazır klip kadar).
# python -I cokus.py model.glb cikti.glb [--klip Hit --an .5] [--it 0 1.6 .2] [--sn 2.4] [--gev 34] [--yalniz]
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from ortak import *
import argparse
from mathutils import Quaternion
p = argparse.ArgumentParser(); p.add_argument('model'); p.add_argument('cikti'); p.add_argument('--klip', default='Hit'); p.add_argument('--an', type=float, default=.5); p.add_argument('--it', type=float, nargs=3, default=(0, 1.5, .2), help='göğse ilk hız m/sn, 2 m boya göre (+Y = geriye)'); p.add_argument('--sn', type=float, default=2.4); p.add_argument('--gev', type=float, default=34, help='eklem açı sınırı, derece'); p.add_argument('--ad', default='Cokus'); p.add_argument('--pay', type=float, default=.012); a = p.parse_args()
temiz(); L = ac(a.model); S = bpy.context.scene; S.render.fps = 30; rig = next(o for o in bpy.data.objects if o.type == 'ARMATURE'); rig.animation_data_create(); [setattr(t, 'mute', True) for t in rig.animation_data.nla_tracks]; k = next(x for x in bpy.data.actions if a.klip.lower() in x.name.lower()); rig.animation_data.action = k; rig.animation_data.action_slot = k.slots[0]; S.frame_set(int(k.frame_range[0] + (k.frame_range[1] - k.frame_range[0]) * a.an)); bpy.context.view_layer.update()
BN = [b.name for b in rig.data.bones]; IX = {n: i for i, n in enumerate(BN)}; PA = [IX[b.parent.name] if b.parent else -1 for b in rig.data.bones]; RW = rig.matrix_world.copy(); PZ = [RW @ rig.pose.bones[n].matrix for n in BN]; V = []; W = []
for o in L:
    v, _ = ucgen(o); g = {x.index: IX.get(x.name, -1) for x in o.vertex_groups}; V.append(v); W += [g[max(q.groups, key=lambda e: e.weight).group] if q.groups else 0 for q in o.data.vertices]
V = np.concatenate(V); W = np.array(W); say_ = np.bincount(W, minlength=len(BN)).astype(float); ana = list(range(len(BN))); lo, hi = V.min(0), V.max(0); H = hi[2] - lo[2]
sira = sorted(range(len(BN)), key=lambda i: -len(rig.data.bones[i].parent_recursive))   # yapraktan köke: küçük kemik (parmak, zincir) atasına katılır
bir = np.arange(len(BN))
def kok(i):
    while bir[i] != i: i = bir[i]
    return i
for i in sira:
    P_ = V[[kok(w) == i for w in W]] if say_[i] else np.zeros((0, 3)); kucuk = say_[i] < a.pay * len(V) or len(P_) < 8 or np.prod(np.ptp(P_, 0)) < (H * .03) ** 3
    if kucuk and PA[i] >= 0: bir[i] = PA[i]; say_[PA[i]] += say_[i]
KW = np.array([kok(i) for i in range(len(BN))]); A = [i for i in range(len(BN)) if KW[i] == i and (KW[W] == i).sum() >= 8]; say('gövde kemikleri', [BN[i] for i in A])
bpy.ops.rigidbody.world_add(); RB = S.rigidbody_world; RB.substeps_per_frame = 20; RB.solver_iterations = 60; RB.collection = bpy.data.collections.new('rb'); RB.constraints = bpy.data.collections.new('rc'); N = int(a.sn * 30); S.frame_start = 1; S.frame_end = N; RB.point_cache.frame_start = 1; RB.point_cache.frame_end = N; olc = (H / 2) ** .5
OB = {}
for i in A:
    q = V[KW[W] == i]; c = (q.min(0) + q.max(0)) / 2; bm = bmesh.new(); [bm.verts.new(x) for x in (q - c)[::max(1, len(q) // 300)] * .8]; h = bmesh.ops.convex_hull(bm, input=bm.verts); bmesh.ops.delete(bm, geom=list({x for x in h['geom_interior'] + h['geom_unused'] if isinstance(x, bmesh.types.BMVert)}), context='VERTS'); m = bpy.data.meshes.new('b'); bm.to_mesh(m); bm.free(); o = bpy.data.objects.new('rb_' + BN[i], m); o.location = c; o.rotation_mode = 'QUATERNION'; S.collection.objects.link(o); RB.collection.objects.link(o); b = o.rigid_body; b.collision_shape = 'CONVEX_HULL'; b.use_margin = True; b.collision_margin = .004 * H; b.mass = max(1., float(np.prod(np.ptp(q, 0))) * 500); b.friction = .9; b.restitution = 0; b.linear_damping = .10; b.angular_damping = .45; OB[i] = (o, c)
g_ = [c for _, c in OB.values()]; yk = np.array([c[2] for c in g_]); gog = max(c[2] for c in g_)
for i, (o, c) in OB.items():
    b = o.rigid_body; u = max(0, (c[2] - lo[2]) / (gog - lo[2])) ** 1.5; o.keyframe_insert('location', frame=1); o.location = c + np.array(a.it) * u * olc * 2 / 30; o.keyframe_insert('location', frame=3); b.kinematic = True; b.keyframe_insert('kinematic', frame=1); b.kinematic = False; b.keyframe_insert('kinematic', frame=3)
    for lay in o.animation_data.action.layers:
        for st in lay.strips:
            for cb in st.channelbags:
                for fc in cb.fcurves:
                    for kp in fc.keyframe_points: kp.interpolation = 'LINEAR' if 'kinematic' not in fc.data_path else 'CONSTANT'
    j = PA[i]
    while j >= 0 and KW[j] not in OB: j = PA[KW[j]]
    if j >= 0 and KW[j] != i:
        e = bpy.data.objects.new('c', None); e.location = PZ[i].translation; S.collection.objects.link(e); RB.constraints.objects.link(e); x = e.rigid_body_constraint; x.type = 'GENERIC'; x.object1 = OB[KW[j]][0]; x.object2 = o; x.disable_collisions = True
        for t in 'xyz': setattr(x, f'use_limit_lin_{t}', True); setattr(x, f'limit_lin_{t}_lower', 0); setattr(x, f'limit_lin_{t}_upper', 0); setattr(x, f'use_limit_ang_{t}', True); s_ = math.radians(a.gev * (2.2 if t == 'x' and any(z in BN[i].lower() for z in ('calf', 'thigh', 'leg', 'shin', 'lowerarm')) else 1)); setattr(x, f'limit_ang_{t}_lower', -s_); setattr(x, f'limit_ang_{t}_upper', s_)
bpy.ops.mesh.primitive_cube_add(size=1, location=(0, 0, lo[2] - .5)); z = bpy.context.object; z.scale = (60, 60, 1); bpy.ops.object.transform_apply(location=False, rotation=False, scale=True); RB.collection.objects.link(z); z.rigid_body.type = 'PASSIVE'; z.rigid_body.collision_shape = 'BOX'; z.rigid_body.friction = 1.
PM = {i: Matrix.Translation(-Vector(OB[i][1])) @ PZ[i] for i in A}; PO = np.zeros((N, len(BN), 4, 4)); LK = [PZ[PA[i]].inverted() @ PZ[i] if PA[i] >= 0 else None for i in range(len(BN))]; ILK = sorted(range(len(BN)), key=lambda i: len(rig.data.bones[i].parent_recursive)); kok_i = next(i for i in ILK if i in OB)
for f in range(N):
    S.frame_set(f + 1); dg = bpy.context.evaluated_depsgraph_get(); G = {}
    for i in ILK:
        t = OB[i][0].evaluated_get(dg).matrix_world @ PM[i] if i in OB else None
        if PA[i] < 0: M = PZ[i].copy() if t is None else t
        else:
            M = G[PA[i]] @ LK[i]
            if t is not None: M = Matrix.LocRotScale(t.translation if i == kok_i else M.translation, t.to_quaternion(), PZ[i].to_scale())   # eklem uzamaz: yalnız dönme alınır, kök konumu da
        G[i] = M; PO[f, i] = M
bpy.ops.rigidbody.world_remove()
for x in [q for q in bpy.data.actions if q.name.startswith('rb_')]: bpy.data.actions.remove(x)
for o in list(bpy.data.objects):
    if o.name.startswith(('rb_', 'c')) and o not in L and o is not rig or o is z: bpy.data.objects.remove(o)
act = bpy.data.actions.new(a.ad); act.use_fake_user = True; rig.animation_data.action = act; RI = RW.inverted(); REST = [b.matrix_local.copy() for b in rig.data.bones]; en = 0
def yaz(f, dz, key=True):
    for i in ILK:
        M = RI @ (Matrix.Translation((0, 0, dz)) @ Matrix(PO[f, i])); r = REST[i]
        if PA[i] >= 0: Mp = RI @ (Matrix.Translation((0, 0, dz)) @ Matrix(PO[f, PA[i]])); r = Mp @ REST[PA[i]].inverted() @ REST[i]
        b = rig.pose.bones[BN[i]]; b.rotation_mode = 'QUATERNION'; b.matrix_basis = r.inverted() @ M
        if key: b.keyframe_insert('rotation_quaternion', frame=f + 1); (i == kok_i or PA[i] < 0) and b.keyframe_insert('location', frame=f + 1)
DZ = np.zeros(N); S.frame_set(1); rig.animation_data.action = None
for f in range(0, N, 2): yaz(f, 0, False); bpy.context.view_layer.update(); DZ[f:f + 2] = lo[2] - kutu(L)[0][2]
rig.animation_data.action = act; DZ = np.maximum(DZ, 0) if DZ.max() > 0 else DZ * 0; DZ = np.convolve(np.pad(DZ, 3, 'edge'), np.ones(7) / 7, 'valid')
for f in range(N): yaz(f, DZ[f])
say('kare', N, 'en çok kaldırma', round(DZ.max() * 100, 1), 'cm; son boy', (S.frame_set(N), round(float(kutu(L)[1][2] - lo[2]), 2))[1], 'ilk', round(float(H), 2)); S.frame_set(1)
disa(a.cikti, [rig, *L], True); say('yazıldı', a.cikti, os.path.getsize(a.cikti) // 1024, 'KB', [x.name for x in bpy.data.actions])
