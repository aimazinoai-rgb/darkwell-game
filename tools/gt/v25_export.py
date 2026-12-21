# v25 gerçekçi canavarlar (OpenGameArt) → glb. Animasyonu olmayan iskeletlere hareketler burada üretilir (bekle/yürü/koş/saldır/darbe/öl).
# Kullanım: python3 -I tools/gt/v25_export.py <kaynak> <çıktı> <ad...>   (lisanslar: public/assets/mon/CREDITS_OGA.md)
import re, bpy, sys, os, math
from mathutils import Matrix, Vector
argv = sys.argv[1:]; SRC, OUT = argv[0], argv[1]; ONLY = argv[2:]
os.makedirs(OUT, exist_ok=True)
R = math.radians
def q(axis, deg): return Matrix.Rotation(R(deg), 3, axis)

class Rig:
    """Kemikleri iskelet uzayındaki eksenlerde döndürür (X = sağ, Z = yukarı, -Y = yüz yönü). map: rol → kemik adı"""
    def __init__(s, arm, m, relax=0, scale=1.0, yaw=0):
        s.arm, s.m, s.relax, s.k = arm, m, relax, scale
        s.F = Matrix.Rotation(R(yaw), 3, 'Z')  # model başka yöne bakıyorsa eksenleri çevir
        bpy.context.view_layer.objects.active = arm; bpy.ops.object.mode_set(mode='EDIT'); eb = arm.data.edit_bones
        r = eb.new('Root0'); r.head = (0, 0, 0); r.tail = (0, 0, .2)
        for b in eb:
            if b.parent is None and b.name != 'Root0': b.parent = r
        bpy.ops.object.mode_set(mode='POSE')
        for pb in arm.pose.bones:
            pb.rotation_mode = 'QUATERNION'
            for c in list(pb.constraints): pb.constraints.remove(c)
        zs = [(b.head_local.z) for b in arm.data.bones]; s.h = max(zs) - min(zs)
    def key(s, f, rots, root=(0, 0, 0), rootrot=None):
        for pb in s.arm.pose.bones: pb.matrix_basis = Matrix.Identity(4)
        base = {}
        if s.relax: base = {'ual': q('Y', s.relax), 'uar': q('Y', -s.relax)}
        for role in s.m:
            Q = rots.get(role); B = base.get(role)
            if Q is None and B is None: continue
            Q = Q or Matrix.Identity(3)
            if B is not None: Q = Q @ B
            pb = s.arm.pose.bones[s.m[role]]; r = pb.bone.matrix_local.to_3x3(); Q = s.F @ Q @ s.F.inverted()
            pb.matrix_basis = (r.inverted() @ Q @ r).to_4x4()
        rb = s.arm.pose.bones['Root0']; r = rb.bone.matrix_local.to_3x3(); rr = s.F @ (rootrot or Matrix.Identity(3)) @ s.F.inverted()
        t = s.F @ Vector(root) * s.h; rb.matrix_basis = Matrix.Translation(r.inverted() @ t) @ (r.inverted() @ rr @ r).to_4x4()
        for pb in s.arm.pose.bones:
            pb.keyframe_insert('rotation_quaternion', frame=f)
            if pb.name == 'Root0': pb.keyframe_insert('location', frame=f)
    def clip(s, name, n, fn, step=2):
        s.arm.animation_data_create(); a = bpy.data.actions.new(name); s.arm.animation_data.action = a
        for f in range(0, n + 1, step): r = fn(f / n); s.key(f, r[0], *(r[1:]))
        s.arm.animation_data.action = None; return a

S = lambda t: math.sin(t * 2 * math.pi)
def ease(t, pts):  # [(zaman, değer)...] yumuşak geçiş
    for (a, x), (b, y) in zip(pts, pts[1:]):
        if t <= b: u = max(0, (t - a) / (b - a)); u = u * u * (3 - 2 * u); return x + (y - x) * u
    return pts[-1][1]
def biped(rig, heavy=1.0, hunch=0, atk='smash', amp=1.0):
    """iki ayaklı: heavy>1 ağır dev (yavaş, geniş salınım), hunch öne eğik duruş"""
    H = hunch
    def idle(t): b = S(t); return ({'sp': q('X', H + 2 * b), 'hd': q('X', -H * .6 - 2 * b) @ q('Z', 5 * S(t + .2)), 'ual': q('X', 4 * b) @ q('Y', 3 * b), 'uar': q('X', 4 * S(t + .1)) @ q('Y', -3 * b), 'fal': q('X', -12 - 3 * b), 'far': q('X', -12 - 3 * b), 'jaw': q('X', 4 + 4 * b)}, (0, 0, -.006 * (1 + b)))
    def gait(t, A, lean, arm):
        l, r = S(t), S(t + .5); kl, kr = max(0, S(t + .22)), max(0, S(t + .72))
        return ({'sp': q('X', H + lean) @ q('Z', 6 * l), 'hd': q('X', -(H + lean) * .7) @ q('Z', -5 * l), 'thl': q('X', -A * l), 'thr': q('X', -A * r), 'shl': q('X', A * 1.35 * kl + 6), 'shr': q('X', A * 1.35 * kr + 6), 'ftl': q('X', -A * .3 * l), 'ftr': q('X', -A * .3 * r),
                 'ual': q('X', arm * l), 'uar': q('X', arm * r), 'fal': q('X', -18 - 14 * max(0, -l)), 'far': q('X', -18 - 14 * max(0, -r)), 'jaw': q('X', 5)}, (0, 0, -.02 + .018 * abs(S(t)) * heavy), q('Y', 2.5 * heavy * l))
    def smash(t):
        up = ease(t, [(0, 0), (.38, 1), (.52, -.55), (.7, -.5), (1, 0)]); tw = ease(t, [(0, 0), (.38, 1), (.52, -1), (1, 0)])
        two = 1 if atk == 'smash' else .15
        return ({'sp': q('X', H - 16 * up) @ q('Z', 16 * tw * (1.4 - two)), 'hd': q('X', -H * .6 + 12 * up), 'uar': q('X', -140 * max(0, up) + 55 * max(0, -up) * -1), 'ual': q('X', (-140 * max(0, up) - 55 * max(0, -up)) * two), 'far': q('X', -40 * max(0, up) - 10), 'fal': q('X', (-40 * max(0, up)) * two - 10),
                 'thl': q('X', -14 * tw), 'thr': q('X', 14 * tw), 'shl': q('X', 10), 'shr': q('X', 10), 'jaw': q('X', 18 * max(0, -tw))}, (0, .05 * tw, -.03 * abs(tw)))
    def hit(t): k = ease(t, [(0, 0), (.25, 1), (1, 0)]); return ({'sp': q('X', H - 20 * k) @ q('Z', 10 * k), 'hd': q('X', -14 * k), 'ual': q('Y', -25 * k), 'uar': q('Y', 25 * k), 'thl': q('X', 10 * k), 'shl': q('X', 14 * k)}, (0, .03 * k, -.02 * k))
    def death(t):
        k = ease(t, [(0, 0), (.35, .25), (.75, 1), (1, 1)]); kn = ease(t, [(0, 0), (.35, 1), (.8, .25), (1, .2)]); b = .04 * math.sin(max(0, t - .75) * 4 * math.pi) * (t > .75 and t < 1)
        return ({'sp': q('X', H * (1 - k) - 10 * k), 'hd': q('X', -22 * k) @ q('Z', 25 * k), 'thl': q('X', -50 * kn), 'thr': q('X', -34 * kn), 'shl': q('X', 80 * kn), 'shr': q('X', 60 * kn), 'ual': q('Y', -50 * k) @ q('X', -20 * kn), 'uar': q('Y', 38 * k) @ q('X', -30 * kn), 'fal': q('X', -25 * k), 'far': q('X', -40 * k), 'jaw': q('X', 16 * k)}, (0, .30 * k, -.16 * kn + .10 * k + b), q('X', -84 * k))
    sp = heavy ** .5
    rig.clip('Idle', int(60 * sp), idle, 4); rig.clip('Walk', int(30 * sp), lambda t: gait(t, 26 * amp, 4, 20 * amp)); rig.clip('Run', int(19 * sp), lambda t: gait(t, 40 * amp, 14, 38 * amp), 1)
    rig.clip('Attack', int(24 * sp), smash, 1); rig.clip('Hit', 10, hit, 1); rig.clip('Death', int(34 * sp), death)

def quad(rig):
    """dört ayaklı yırtıcı: hl/hr ön omuz, el/er dirsek, wl/wr bilek; bl/br kalça, kl/kr diz, al/ar ayak bileği; t1..t3 kuyruk"""
    def tail(t, k=1): return {'t1': q('Z', 9 * k * S(t)), 't2': q('Z', 13 * k * S(t - .12)), 't3': q('Z', 17 * k * S(t - .24))}
    def idle(t): b = S(t); return ({'ch': q('X', 1.5 * b), 'nk': q('X', 5 + 3 * S(t + .15)), 'hd': q('X', -4 * b) @ q('Z', 10 * S(t + .3)), 'hl': q('X', -1.5 * b), 'hr': q('X', -1.5 * b), **tail(t)}, (0, 0, -.006 * (1 + b)))
    def leg(o, ph, t, A, f):
        a = S(t + ph); l = max(0, S(t + ph + .25)); u, m, d = ('h', 'e', 'w') if f else ('b', 'k', 'a'); s = o
        return {u + s: q('X', -A * a), m + s: q('X', (-1 if f else 1) * A * 1.1 * l), d + s: q('X', (1.2 if f else -.9) * A * l)}
    def walk(t): return ({**leg('l', 0, t, 24, 1), **leg('r', .5, t, 24, 1), **leg('r', .1, t, 22, 0), **leg('l', .6, t, 22, 0), 'ch': q('Z', 5 * S(t)), 'nk': q('X', 6 + 4 * S(2 * t)), 'hd': q('Z', -5 * S(t)), **tail(t)}, (0, 0, .012 * S(2 * t)))
    def run(t): b = S(t); return ({**leg('l', 0, t, 46, 1), **leg('r', .1, t, 46, 1), **leg('l', .5, t, 44, 0), **leg('r', .6, t, 44, 0), 'ch': q('X', 9 * b), 'nk': q('X', -8 - 8 * b), 'hd': q('X', -4 * b), **tail(t, .7)}, (0, 0, .05 * S(t + .3)), q('X', -6 * S(t + .1)))
    def bite(t):
        c = ease(t, [(0, 0), (.35, 1), (.52, -1), (.68, -.8), (1, 0)]); u, d = max(0, c), max(0, -c)
        return ({'ch': q('X', -18 * u + 10 * d), 'nk': q('X', -26 * u + 30 * d), 'hd': q('X', -20 * u + 12 * d) @ q('Y', 22 * d), 'hl': q('X', -34 * u - 42 * d), 'hr': q('X', -14 * u - 56 * d), 'el': q('X', -40 * u), 'er': q('X', -30 * u), 'bl': q('X', 14 * u + 22 * d), 'br': q('X', 14 * u + 22 * d), 'kl': q('X', 10 * u), 'kr': q('X', 10 * u), **tail(t, 1.5)}, (0, .05 * u - .16 * d, -.03 * u + .02 * d))
    def hit(t): k = ease(t, [(0, 0), (.25, 1), (1, 0)]); return ({'ch': q('Z', 14 * k), 'nk': q('X', -20 * k) @ q('Z', 18 * k), 'hl': q('X', 14 * k), 'br': q('X', -12 * k), **tail(t, 2)}, (0, .03 * k, -.03 * k))
    def death(t):
        k = ease(t, [(0, 0), (.25, .12), (.7, 1), (1, 1)]); kn = ease(t, [(0, 0), (.3, 1), (.8, .45), (1, .4)])
        return ({'nk': q('X', 26 * k) @ q('Z', 20 * k), 'hd': q('X', 12 * k), 'hl': q('X', -40 * kn), 'hr': q('X', -20 * kn), 'el': q('X', -55 * kn), 'er': q('X', -40 * kn), 'bl': q('X', -30 * kn), 'br': q('X', -14 * kn), 'kl': q('X', 50 * kn), 'kr': q('X', 36 * kn), 't1': q('X', 14 * k), 't2': q('Z', 20 * k)}, (.12 * k, 0, -.10 * kn - .02 * k), q('Y', 82 * k))
    rig.clip('Idle', 64, idle, 4); rig.clip('Walk', 26, walk, 1); rig.clip('Run', 14, run, 1); rig.clip('Attack', 22, bite, 1); rig.clip('Hit', 10, hit, 1); rig.clip('Death', 28, death, 1)

def skin(o, arm):
    """ısı haritası ağırlığı parçalı ağda tutmaz: köşe ağırlığı = kemik parçasına uzaklığın ters 5. kuvveti (en yakın 3 kemik, uzuvlar yalnız kendi tarafında)"""
    segs = [(b.name, b.head_local.copy(), b.tail_local.copy()) for b in arm.data.bones]; vg = {n: o.vertex_groups.new(name=n) for n, _, _ in segs}
    for v in o.data.vertices:
        c = v.co; d = []
        for n, a, b in segs:
            if len(n) == 2 and ((n[1] == 'l' and c.x < .12) or (n[1] == 'r' and c.x > -.12)): continue
            ab = b - a; t = max(0, min(1, (c - a).dot(ab) / ab.length_squared)); r = (c - a - ab * t).length
            if n in ('hips', 'chest'): r = max(.02, r - .45)
            d.append((max(r, .02) ** -5, n))
        d.sort(reverse=True); w = sum(x for x, _ in d[:3])
        for x, n in d[:3]: vg[n].add([v.index], x / w, 'REPLACE')
    o.parent = arm; m = o.modifiers.new('Rig', 'ARMATURE'); m.object = arm

def bake(arm):
    """eski sürüm .blend: "Legacy Slot" eylemi değerlendirilmiyor → eğriler elle okunup yeni eyleme anahtarlanır"""
    src = [(a.name, a, [c for l in a.layers for st in l.strips for b in st.channelbags for c in b.fcurves]) for a in bpy.data.actions]; arm.animation_data_clear(); arm.animation_data_create()
    for n, a, F in src:
        a.name = 'eski_' + n; f0, f1 = map(int, a.frame_range); arm.animation_data.action = bpy.data.actions.new(n)
        for f in sorted({*range(f0, f1 + 1, 2), f1}):
            for c in F:
                m = re.match(r'pose\.bones\["(.+)"\]\.(location|rotation_quaternion|scale)$', c.data_path)
                if m and m[1] in arm.pose.bones: getattr(arm.pose.bones[m[1]], m[2])[c.array_index] = c.evaluate(f)
            for b in arm.pose.bones: [b.keyframe_insert(k, frame=f) for k in ('location', 'rotation_quaternion')]
    arm.animation_data.action = None
    for _, a, _ in src: bpy.data.actions.remove(a)

def finish(name, ren=None, keepmesh=None, decim=None):
    arm = [o for o in bpy.data.objects if o.type == 'ARMATURE'][0]; bpy.ops.object.mode_set(mode='OBJECT') if bpy.context.object and bpy.context.object.mode != 'OBJECT' else None
    for o in list(bpy.data.objects):
        if o is arm: continue
        if o.type != 'MESH' or (keepmesh and o.name not in keepmesh) or (not keepmesh and not any(m.type == 'ARMATURE' for m in o.modifiers) and o.parent is not arm): bpy.data.objects.remove(o, do_unlink=True)
    for o in bpy.data.objects: o.hide_render = False; o.hide_viewport = False; o.hide_set(False)
    if ren is not None:
        want = {a.name: ren[a.name] for a in bpy.data.actions if a.name in ren}; acts = {n: bpy.data.actions[n] for n in want}
        for a in list(bpy.data.actions):
            if a.name not in want: bpy.data.actions.remove(a)
        for n, a in acts.items(): a.name = 'tmp_' + n
        for n, a in acts.items(): a.name = want[n]
    arm.data.pose_position = 'POSE'; arm.animation_data_create(); arm.animation_data.use_nla = True; arm.animation_data.action = None
    for b in arm.pose.bones:
        for c in b.constraints: c.mute = True
    for t in list(arm.animation_data.nla_tracks): arm.animation_data.nla_tracks.remove(t)
    for a in bpy.data.actions: t = arm.animation_data.nla_tracks.new(); t.name = a.name; st = t.strips.new(a.name, int(a.frame_range[0]), a); setattr(st, 'action_slot', a.slots[0]) if len(getattr(a, 'slots', [])) else None  # Blender 5: başka iskeletten gelen eylemde yuva elle bağlanır (yoksa klip boş kalır)
    if decim:
        for o in bpy.data.objects:
            if o.type == 'MESH' and o.data.shape_keys is None: m = o.modifiers.new('dec', 'DECIMATE'); m.ratio = decim; bpy.context.view_layer.objects.active = o; bpy.ops.object.modifier_move_to_index(modifier='dec', index=0); bpy.ops.object.modifier_apply(modifier='dec')
    bpy.ops.export_scene.gltf(filepath=os.path.join(OUT, name + '.glb'), export_format='GLB', export_animation_mode='NLA_TRACKS', export_apply=False, export_yup=True, export_image_format='AUTO', export_force_sampling=True, export_def_bones=False)
    print('YAZILDI', name, [a.name for a in bpy.data.actions], [(o.name, len(o.data.polygons)) for o in bpy.data.objects if o.type == 'MESH'])

def load(p):
    if p.endswith('.blend'): bpy.ops.wm.open_mainfile(filepath=os.path.join(SRC, p), use_scripts=False, load_ui=False)
    else: bpy.ops.wm.read_factory_settings(use_empty=True); bpy.ops.import_scene.gltf(filepath=os.path.join(SRC, p))
    if bpy.context.scene is None: pass
    for o in bpy.data.objects: 
        try: o.hide_set(False)
        except Exception: pass
    return [o for o in bpy.data.objects if o.type == 'ARMATURE'][0]
J = {}
def job(f): J[f.__name__] = f; return f

@job
def bonegolem():
    a = load('bone-golem/BoneGolem/Bone_Golem.blend')
    biped(Rig(a, dict(sp='MidSection', hd='Neck', jaw='Jaw', ual='Arm_L', uar='Arm_R', fal='Arm_L.001', far='Arm_R.001', thl='Leg_L', thr='Leg_R', shl='Leg_L.001', shr='Leg_R.001', ftl='Foot_L', ftr='Foot_R'), relax=48), 1.8, 10); finish('bonegolem')
@job
def troll():
    a = load('troll-mauler/troll.blend')
    for x in list(bpy.data.actions): bpy.data.actions.remove(x)
    biped(Rig(a, dict(sp='Bone.001', hd='Bone.003', ual='arm.L', uar='arm.R', fal='forearm.L', far='forearm.R', thl='thigh.L', thr='thigh.R', shl='shin.L', shr='shin.R', ftl='foot.L', ftr='foot.R'), relax=0), 1.9, 6); finish('troll', keepmesh=['med', 'cloth', 'eye med'])
@job
def minotaur():
    a = load('charging-minotaur/ChargerTaur.blend')
    for x in list(bpy.data.actions): bpy.data.actions.remove(x)
    biped(Rig(a, dict(sp='Back', hd='Head', ual='Upperarm.Left', uar='Upperarm.Right', fal='Forearm.Left', far='Forearm.Right', thl='Thigh.Left', thr='Thigh.Right', shl='Shin.Left', shr='Shin.Right', ftl='Foot.Left', ftr='Foot.Right'), relax=62), 1.4, 8, 'slash'); finish('minotaur')
@job
def lavagolem(): load('lava-golem/golem_clean.blend'); finish('lavagolem', {'idle': 'Idle', 'smash': 'Attack', 'walk': 'Walk'})
@job
def rockgolem(): load('rock-golem/RockGolem.blend'); finish('rockgolem', {'Attack1': 'Attack', 'Attack2': 'Attack2', 'Death': 'Death', 'Hurt1': 'Hit', 'Idle': 'Idle', 'Run': 'Walk'}, keepmesh=['stone'])
@job
def elegolem(): load('fireicestone-golem/golem_0.blend'); finish('elegolem', {'attack': 'Attack', 'attack2': 'Attack2', 'die': 'Death', 'flinch': 'Hit', 'idle': 'Idle', 'walk': 'Walk'})
@job
def lavaspawn(): load('lava-spawn-animated/lava spawn.blend'); finish('lavaspawn', {'Attack1': 'Attack', 'Die': 'Death', 'Idle': 'Idle', 'Walk': 'Walk'}, keepmesh=['LavaSpawn'])
@job
def werewolf(): load('werewolf-0/werewolf_source/werewolf.blend'); finish('werewolf', {'attack': 'Attack', 'death': 'Death', 'idle-loop': 'Idle', 'run-loop': 'Run', 'walk-loop': 'Walk'}, keepmesh=['Werewolf'])

@job
def darsh():
    a = load('darsh-undead-creature/Darsh.glb')
    for x in list(bpy.data.actions): bpy.data.actions.remove(x)
    biped(Rig(a, dict(sp='Bone.001', hd='Bone.003', ual='Bone.010', uar='Bone.006', fal='Bone.011', far='Bone.007', thl='Bone.013', thr='Bone.016', shl='Bone.014', shr='Bone.017'), relax=0), 1.6, 12); finish('darsh', keepmesh=['Undead'], decim=.4)
@job
def mutant():
    load('giant-mutant/Giant Mutant.glb'); finish('mutant', {'Death': 'Death', 'Giant Run': 'Run', 'idle': 'Idle', 'Jump Slam': 'Slam', 'Left Punch': 'Attack2', 'Right Punch': 'Attack'}, keepmesh=['Giant_Mesh'], decim=.13)

@job
def priest():
    a = load('the-dark-priest/dark_priest_game.blend')
    for x in list(bpy.data.actions): bpy.data.actions.remove(x)
    biped(Rig(a, dict(sp='chest', hd='head', ual='upper_arm.L', uar='upper_arm.R', fal='forearm.L', far='forearm.R', thl='thigh.L', thr='thigh.R', shl='shin.L', shr='shin.R'), relax=12), 1.5, 5, 'smash', .35); finish('priest', keepmesh=['body', 'helmet', 'mantle', 'robe', 'stripes'])
@job
def hound():
    bpy.ops.wm.open_mainfile(filepath=os.path.join(SRC, 'nightmare-hound/final.blend'), use_scripts=False, load_ui=False)
    o = bpy.data.objects['hound.002']; mw = o.matrix_world.copy(); o.parent = None
    for v in o.data.vertices: w = mw @ v.co / 100; v.co = (w.x, -w.z, w.y + 1.47)
    o.matrix_world = Matrix.Identity(4)
    for x in list(bpy.data.objects):
        if x is not o: bpy.data.objects.remove(x, do_unlink=True)
    ad = bpy.data.armatures.new('Rig'); arm = bpy.data.objects.new('Rig', ad); bpy.context.scene.collection.objects.link(arm); bpy.context.view_layer.objects.active = arm; bpy.ops.object.mode_set(mode='EDIT'); eb = ad.edit_bones; G = 1.47
    def bone(n, a, b, p=None): x = eb.new(n); x.head = (a[0], a[1], a[2] + G); x.tail = (b[0], b[1], b[2] + G); x.parent = eb[p] if p else None
    bone('hips', (0, .7, .7), (0, 0, .9)); bone('chest', (0, 0, .9), (0, -1.2, 1.0), 'hips'); bone('neck', (0, -1.2, 1.0), (0, -1.8, .7), 'chest'); bone('head', (0, -1.8, .7), (0, -2.5, .1), 'neck')
    bone('tail1', (0, .8, .7), (0, 1.5, .4), 'hips'); bone('tail2', (0, 1.5, .4), (0, 2.1, .2), 'tail1'); bone('tail3', (0, 2.1, .2), (0, 2.65, .1), 'tail2')
    for s, n in ((1, 'l'), (-1, 'r')):
        bone('h' + n, (.6 * s, -1.0, .5), (.8 * s, -1.0, -.25), 'chest'); bone('e' + n, (.8 * s, -1.0, -.25), (.8 * s, -1.35, -.95), 'h' + n); bone('w' + n, (.8 * s, -1.35, -.95), (.95 * s, -1.85, -1.4), 'e' + n)
        bone('b' + n, (.5 * s, .45, .4), (.6 * s, .15, -.45), 'hips'); bone('k' + n, (.6 * s, .15, -.45), (.7 * s, .1, -1.0), 'b' + n); bone('a' + n, (.7 * s, .1, -1.0), (.85 * s, -.5, -1.4), 'k' + n)
    bpy.ops.object.mode_set(mode='OBJECT'); o.select_set(True); arm.select_set(True); bpy.context.view_layer.objects.active = arm; skin(o, arm)
    m = {'ch': 'chest', 'nk': 'neck', 'hd': 'head', 't1': 'tail1', 't2': 'tail2', 't3': 'tail3'}
    for k in ('h', 'e', 'w', 'b', 'k', 'a'):
        for n in 'lr': m[k + n] = k + n
    quad(Rig(arm, m)); finish('hound')
@job
def dragon(): bake(load('cethiels-dragon-3d/dragon_oga/dragon-2_80.blend')); finish('dragon', {'Idle': 'Idle', 'Walk': 'Walk', 'Attack': 'Attack', 'Die': 'Death'}, keepmesh=['dragon'])
@job
def cityzombie():
    bpy.ops.wm.read_factory_settings(use_empty=True); Z = os.path.join(SRC, 'male-city-zombie-ready-for-use-in-game-engines/Male_City_Zombie')
    bpy.ops.import_scene.fbx(filepath=os.path.join(Z, 'InfectedCityMan.fbx')); main = [o for o in bpy.data.objects if o.type == 'ARMATURE'][0]; ren = {}
    if main.animation_data: main.animation_data_clear()
    for x in list(bpy.data.actions): bpy.data.actions.remove(x)
    sc = bpy.context.scene; P = 'CityDeadOutfit:'; main.animation_data_create()
    for f, n in [('Zombie Idle', 'Idle'), ('Zombie Walk', 'Walk'), ('Zombie Running', 'Run'), ('Zombie Attack', 'Attack'), ('Zombie Dying', 'Death'), ('Zombie Reaction Hit', 'Hit')]:
        b0 = set(bpy.data.objects); bpy.ops.import_scene.fbx(filepath=os.path.join(Z, f + '.fbx')); new = [o for o in bpy.data.objects if o not in b0]; sa = [o for o in new if o.type == 'ARMATURE'][0]
        a = sa.animation_data.action; f0, f1 = map(int, a.frame_range); act = bpy.data.actions.new('x_' + n); act.use_fake_user = True; main.animation_data.action = act; ren['x_' + n] = n
        for fr in sorted({*range(f0, f1 + 1, 3), f1}):  # dinlenme pozları farklı → kemiğin armatür uzayındaki yönü birebir aktarılır
            sc.frame_set(fr); M = {}
            for b in main.pose.bones:
                r = b.bone.matrix_local; rl = b.parent.bone.matrix_local.inverted() @ r if b.parent else r; base = (M[b.parent.name] if b.parent else Matrix.Identity(4)) @ rl
                q0 = sa.pose.bones.get(b.name.replace(P, 'mixamorig:')); rot = (q0.matrix if q0 else base).to_quaternion()
                loc = base.to_translation()
                if b.name == P + 'Hips' and q0: loc = r.to_translation() + (q0.matrix.to_translation() - q0.bone.matrix_local.to_translation())
                M[b.name] = Matrix.Translation(loc) @ rot.to_matrix().to_4x4(); b.rotation_mode = 'QUATERNION'; b.matrix_basis = base.inverted() @ M[b.name]
                b.keyframe_insert('rotation_quaternion', frame=fr)
                if b.name == P + 'Hips': b.keyframe_insert('location', frame=fr)
        main.animation_data.action = None
        for o in new: bpy.data.objects.remove(o, do_unlink=True)
        bpy.data.actions.remove(a)
    finish('cityzombie', ren, decim=.55)

def noact():
    for x in list(bpy.data.actions): bpy.data.actions.remove(x)
@job
def skinny(): a = load('skinny-troll/troll game.blend'); noact(); biped(Rig(a, dict(sp='Bone.002', hd='Bone.003', ual='Bone.002_L.001', uar='Bone.002_R.001', fal='Bone.002_L.002', far='Bone.002_R.002', thl='Bone_L.001', thr='Bone_R.001', shl='Bone_L.002', shr='Bone_R.002', ftl='Bone_L.003', ftr='Bone_R.003'), relax=62), 1.3, 9, 'slash', .8); finish('skinny', keepmesh=['Group58010', 'Volume97'], decim=.6)
@job
def chained(): a = load('chained-demon/Chained_Demon/ChainedDemon.blend'); noact(); biped(Rig(a, dict(sp='Spine2', hd='Neck', ual='Arm.L', uar='Arm.R', fal='Forearm.L', far='Forearm.R', thl='Thigh.L', thr='Thigh.R', shl='FirstKnee.L', shr='FirstKnee.R'), relax=58), 1.5, 8, 'smash', .8); finish('chained')
@job
def glutton():
    a = load('glutton-demon/glutton_final_0.blend'); noact(); o = bpy.data.objects['glutton.lopoly']; bpy.context.view_layer.objects.active = o
    for m in list(o.modifiers):
        if m.type == 'MIRROR': bpy.ops.object.modifier_apply(modifier=m.name)
    biped(Rig(a, dict(sp='core.001', hd='head', ual='Bone.002_L.001', uar='Bone.002_R.001', fal='Bone.002_L.002', far='Bone.002_R.002', thl='leg_L.001', thr='leg_R.001', shl='leg_L.002', shr='leg_R.002'), relax=0), 2.0, 3, 'smash', .8); finish('glutton', keepmesh=['glutton.lopoly'])

def prop(arm, name, bone, verts, faces, mat):
    """kemiğe bağlı elde taşınan eşya (kılıç, kalkan, yay)"""
    me = bpy.data.meshes.new(name); me.from_pydata([tuple(v) for v in verts], [], faces); me.update(); o = bpy.data.objects.new(name, me); bpy.context.scene.collection.objects.link(o)
    m = bpy.data.materials.get(mat) or bpy.data.materials.new(mat); me.materials.append(m); g = o.vertex_groups.new(name=bone); g.add(list(range(len(verts))), 1, 'REPLACE'); o.parent = arm; x = o.modifiers.new('Rig', 'ARMATURE'); x.object = arm
    e = o.modifiers.new('e', 'EDGE_SPLIT'); return o
def lathe(c, d, u, secs, n=6):
    """d ekseni boyunca (uzaklık, genişlik, kalınlık) kesitlerinden kapalı gövde"""
    d = d.normalized(); u = (u - d * u.dot(d)).normalized(); w = d.cross(u); V = []; F = []
    for t, a, b in secs: V += [c + d * t + u * (a * math.cos(k / n * 6.2832)) + w * (b * math.sin(k / n * 6.2832)) for k in range(n)]
    for i in range(len(secs) - 1): F += [(i * n + k, i * n + (k + 1) % n, (i + 1) * n + (k + 1) % n, (i + 1) * n + k) for k in range(n)]
    return V, F + [tuple(range(n))[::-1], tuple(range((len(secs) - 1) * n, len(secs) * n))]
def merge(*p):
    V, F = [], []
    for v, f in p: F += [tuple(i + len(V) for i in q) for q in f]; V += v
    return V, F
@job
def skeleton():
    a = load('skel/sk.glb'); noact(); [bpy.data.objects.remove(o, do_unlink=True) for o in list(bpy.data.objects) if 'Icosphere' in o.name]; X = Vector
    c = X((-.61, -.115, .985)); d = X((-.05, -1, .55)); u = X((.3, 0, 1))
    prop(a, 'sword', 'hand_R', *lathe(c, d, u, [(.1, .032, .008), (.55, .028, .007), (.86, .022, .005), (.98, .002, .001)], 4), 'pas'); prop(a, 'kabza', 'hand_R', *merge(lathe(c, d, u, [(-.14, .012, .012), (.08, .014, .012)]), lathe(c, d, u, [(-.17, .02, .02), (-.135, .024, .024)]), lathe(c + d.normalized() * .085, u, d, [(-.11, .012, .012), (0, .018, .016), (.11, .012, .012)])), 'deri')
    f0 = X((.47, -.08, 1.1)); n = X((.55, -.75, .25)); prop(a, 'shield', 'forearm_L', *lathe(f0 + n.normalized() * .05, n, X((0, 0, 1)), [(0, .27, .27), (.02, .28, .28), (.04, .2, .2), (.05, .07, .07), (.1, .06, .06), (.115, .02, .02)], 14), 'tahta')
    h = X((.61, -.115, .985)); up = X((.25, -.25, 1)).normalized(); fw = X((0, -1, 0)); P = []
    pts = [h + up * (t * .62) + fw * (.16 * (1 - t * t) - .02) for t in [-1, -.75, -.5, -.25, 0, .25, .5, .75, 1]]
    for i in range(8): P.append(lathe(pts[i], pts[i + 1] - pts[i], X((1, 0, 0)), [(0, .011 + .008 * (1 - abs(i - 3.5) / 4), .014), ((pts[i + 1] - pts[i]).length, .011 + .008 * (1 - abs(i - 2.5) / 5), .014)]))
    P.append(lathe(pts[0], pts[8] - pts[0], X((1, 0, 0)), [(0, .003, .003), ((pts[8] - pts[0]).length, .003, .003)], 3)); prop(a, 'bow', 'hand_L', *merge(*P), 'deri')
    b = a.data.bones; q0 = [x.name for x in b if x.name.endswith('_L') and x.head_local.z < .95 and 'inger' not in x.name and x.head_local.x < .3]; print('bacak', q0)
    biped(Rig(a, dict(sp='spine1', hd='neck', jaw='jaw', ual='upperarm_L', uar='upperarm_R', fal='forearm_L', far='forearm_R', thl=q0[0], thr=q0[0][:-1] + 'R', shl=q0[1], shr=q0[1][:-1] + 'R', ftl=q0[2], ftr=q0[2][:-1] + 'R'), relax=30), .9, 6, 'slash'); finish('skeleton')

if __name__ == '__main__':
    for n in (ONLY or list(J)): J[n]()
