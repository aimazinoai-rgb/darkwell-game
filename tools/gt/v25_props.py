"""v25 kasvetli süs paketi: KayKit oyuncak süslerin yerine aynı adlarla taş/ahşap/demir/kemik gerçekçi süsler.
Kullanım: python3 -I tools/gt/v25_props.py <çıktı.glb> <sade_iskelet.glb>   (sonra v25_packprops.mjs dokuları bağlar)
Boyutlar eski modellerin kutusuna eşit (dünya kodundaki ölçekler aynı kalır)."""
import bpy, bmesh, math, random, sys
from mathutils import Vector as V, Matrix, noise
OUT, SK = sys.argv[-2:]; random.seed(7)
bpy.ops.wm.read_factory_settings(use_empty=True)
MAT = {}
def mat(n):
    if n not in MAT: MAT[n] = bpy.data.materials.new(n); MAT[n].use_nodes = True
    return MAT[n]
class B:  # tek süs: malzemeli parçaların toplamı
    def __init__(s): s.bm = bmesh.new(); s.ms = []; s.uv = s.bm.loops.layers.uv.new('UVMap')
    def _tag(s, vs, m, uvs, rough, seed):
        if m not in s.ms: s.ms.append(m)
        i = s.ms.index(m); vs = set(vs); fs = [f for f in s.bm.faces if f.material_index == 0 and not f.tag and all(v in vs for v in f.verts)]
        if rough:
            for v in vs: v.co += noise.noise_vector(v.co * 2.3 + V((seed, 0, 0))) * rough
        for f in fs:
            f.tag = True; f.material_index = i; f.normal_update(); n = f.normal; ax = max(range(3), key=lambda k: abs(n[k]))
            for l in f.loops: c = l.vert.co; l[s.uv].uv = ((c.y, c.z) if ax == 0 else (c.x, c.z) if ax == 1 else (c.x, c.y)); l[s.uv].uv *= uvs
    def box(s, sz, at, m, uvs=.5, rough=0, rot=None, sub=0, bev=.04):
        r = bmesh.ops.create_cube(s.bm, size=1); M = Matrix.Translation(V(at)) @ (rot.to_4x4() if rot else Matrix.Identity(4)) @ Matrix.Diagonal((*sz, 1)); bmesh.ops.transform(s.bm, matrix=M, verts=r['verts']); vs = r['verts']
        es = {e for v in vs for e in v.link_edges}
        if bev: q = bmesh.ops.bevel(s.bm, geom=list(es), offset=min(bev, min(sz) * .3), segments=1, affect='EDGES'); vs = list({v for f in q['faces'] for v in f.verts} | {v for v in vs if v.is_valid})
        if sub: es = {e for v in vs for e in v.link_edges}; q = bmesh.ops.subdivide_edges(s.bm, edges=list(es), cuts=sub, use_grid_fill=True); vs = list({v for v in q['geom'] if isinstance(v, bmesh.types.BMVert)} | {v for v in vs if v.is_valid} )
        s._tag(vs, m, uvs, rough, random.random() * 50)
    def tube(s, pts, rad, m, n=8, uvs=.5, rough=0, cap=True):  # pts boyunca değişken yarıçaplı boru
        rings = []; up = V((0, 0, 1))
        for i, p in enumerate(pts):
            d = (V(pts[min(i + 1, len(pts) - 1)]) - V(pts[max(i - 1, 0)])).normalized(); u = d.orthogonal() if i == 0 else (u - d * u.dot(d)); u = u.normalized(); w = d.cross(u); r = rad[i]
            rings.append([s.bm.verts.new(V(p) + (u * math.cos(k / n * 6.28318) + w * math.sin(k / n * 6.28318)) * r) for k in range(n)])
        for a, b in zip(rings, rings[1:]):
            for k in range(n): s.bm.faces.new((a[k], a[(k + 1) % n], b[(k + 1) % n], b[k]))
        if cap: s.bm.faces.new(rings[0][::-1]); s.bm.faces.new(rings[-1])
        s._tag([v for r in rings for v in r], m, uvs, rough, random.random() * 50)
    def lathe(s, prof, m, n=16, at=(0, 0, 0), **k): s.tube([(at[0], at[1], at[2] + z) for z, _ in prof], [r for _, r in prof], m, n, **k)
    def sheet(s, w, h, nx, ny, fn, m, uvs=.7):  # kumaş
        g = [[s.bm.verts.new(fn(i / nx, j / ny)) for i in range(nx + 1)] for j in range(ny + 1)]
        for j in range(ny):
            for i in range(nx): s.bm.faces.new((g[j][i], g[j][i + 1], g[j + 1][i + 1], g[j + 1][i]))
        s._tag([v for r in g for v in r], m, uvs, 0, 0)
    def done(s, name, smooth=35):
        bmesh.ops.recalc_face_normals(s.bm, faces=s.bm.faces); me = bpy.data.meshes.new(name)
        for e in s.bm.edges: e.smooth = len(e.link_faces) == 2 and e.calc_face_angle(3) < math.radians(smooth)
        for f in s.bm.faces: f.smooth = True
        s.bm.to_mesh(me); [me.materials.append(mat(m)) for m in s.ms]; o = bpy.data.objects.new(name, me); bpy.context.scene.collection.objects.link(o); return o
R = lambda ax, d: Matrix.Rotation(math.radians(d), 3, ax)
rnd = random.uniform
# --- taş ---
def pillar(name, w, h, deco):
    b = B(); b.box((w, w, .32), (0, 0, .16), 'tas', rough=.03, sub=1); b.box((w * .84, w * .84, .2), (0, 0, .42), 'tas', rough=.02); r = w * .3
    for a in range(8 if deco else 4): q = a / (8 if deco else 4) * 6.283 + .39; b.tube([(math.cos(q) * r, math.sin(q) * r, .5), (math.cos(q) * r, math.sin(q) * r, h - .55)], [w * .13] * 2, 'tas', 7, rough=.012)
    b.lathe([(.5, r * 1.02), (h - .55, r * 1.02)], 'tas', 12, rough=.012); b.lathe([(h * .5 - .1, r * 1.5), (h * .5, r * 1.6), (h * .5 + .1, r * 1.5)], 'tas', 12, rough=.015)
    b.lathe([(h - .6, r * 1.45), (h - .45, r * 1.5), (h - .25, w * .52)], 'tas', 12, rough=.015); b.box((w * .98, w * .98, .25), (0, 0, h - .125), 'tas', rough=.03, sub=1)
    if deco:
        for a in range(4): b.box((.1, .1, .5), tuple(R('Z', a * 90) @ V((w * .47, 0, h * .5))), 'demir', bev=.02); b.tube([tuple(R('Z', a * 90) @ V((w * .47, 0, h * .5 - .2 * k))) for k in range(4)], [.03] * 4, 'demir', 5)
    b.done(name)
pillar('pillar', 1.5, 4, 0); pillar('pillar_decorated', 1.8, 4, 1); pillar('hb_pillar', 1.0, 4.4, 0)
b = B(); b.lathe([(0, .36), (.1, .36), (.14, .3), (.2, .26), (1.12, .24), (1.18, .28), (1.24, .33), (1.4, .35)], 'tas', 14, rough=.008); b.done('column')
b = B(); y = 0  # duvar: düzensiz kesme taş sıraları
for r in range(8):
    x = -2 - (r % 2) * .3
    while x < 2: w = rnd(.55, 1.0); x1 = min(2, x + w); x0 = max(-2, x); (x1 - x0 > .12) and b.box((x1 - x0 - .025, .8 + rnd(-.09, .09), .485), ((x0 + x1) / 2, 0, .25 + r * .5), 'duvar', .35, rough=.03, bev=0); x += w
b.box((4, .55, 3.9), (0, 0, 1.95), 'duvar', .35, bev=0); b.box((4.02, 1, .22), (0, 0, 3.93), 'tas', rough=.03, sub=1, bev=0); b.box((4.0, .98, .3), (0, 0, .15), 'tas', rough=.03, sub=1, bev=0); b.done('wall')
def slab(b, w, h, d, top, at=(0, 0, 0), rot=None, chip=.02):  # mezar taşı levhası
    n = 9; pr = [(-w / 2, 0), (-w / 2, h * top)] + [(-w / 2 + w * i / n, h * top + (h * (1 - top)) * math.sin(math.pi * i / n)) for i in range(1, n)] + [(w / 2, h * top), (w / 2, 0)]; vs = []
    for s in (-1, 1): vs.append([b.bm.verts.new((rot or Matrix.Identity(3)) @ V((x, s * d / 2, z)) + V(at)) for x, z in pr])
    f = [b.bm.faces.new(vs[0]), b.bm.faces.new(vs[1][::-1])]; [b.bm.faces.new((vs[0][i], vs[1][i], vs[1][(i + 1) % len(pr)], vs[0][(i + 1) % len(pr)])) for i in range(len(pr))]; b._tag(vs[0] + vs[1], 'tas', .5, chip, rnd(0, 50))
b = B(); slab(b, 1.15, 1.5, .24, .72, (0, 0, .05), R('X', -5) @ R('Y', 3)); b.box((1.4, .42, .2), (0, 0, .1), 'tas', rough=.03, sub=1); b.box((.6, .06, .05), (0, -.17, .95), 'tas'); b.box((.05, .06, .5), (0, -.17, .9), 'tas'); b.done('hb_gravestone')
def mound(b):
    for i in range(16): a = i / 16 * 6.283; b.box((rnd(.2, .34), rnd(.16, .28), rnd(.12, .22)), (math.cos(a) * .82, math.sin(a) * 1.3 - .75, .06), 'tas', rough=.05, rot=R('Z', rnd(0, 90)))
    b.lathe([(0, .95), (.12, .8), (.22, .45), (.26, .1)], 'toprak', 14, at=(0, -.75, 0), rough=.09)
b = B(); mound(b); slab(b, 1.05, 2.0, .26, .65, (0, .55, 0), R('X', 6) @ R('Y', -4)); b.done('hb_grave_A')
b = B(); mound(b); b.box((.26, .22, 2.15), (0, .55, 1.05), 'tas', rough=.025, sub=2, rot=R('Y', 5)); b.box((1.15, .2, .26), (.05, .55, 1.5), 'tas', rough=.025, sub=1, rot=R('Y', 5)); b.done('hb_grave_B')
b = B(); b.box((.13, .1, 1.2), (0, 0, .6), 'ahsap', rough=.015, rot=R('Y', 6)); b.box((.75, .08, .13), (.02, -.05, .85), 'ahsap', rough=.015, rot=R('Y', -5)); b.done('hb_gravemarker_A')
b = B(); [b.box((rnd(.25, 1.1), rnd(.25, .9), rnd(.2, .7)), (rnd(-3.4, 3.4), rnd(-1.2, 1.2), rnd(.05, .9) ), 'duvar', .4, rough=.09, sub=1, rot=R('Z', rnd(0, 180)) @ R('X', rnd(-30, 30))) for _ in range(34)]; b.done('rubble_large')
# --- demir/ahşap ---
def torchhead(b, z=0, y=0):
    b.tube([(0, y, z - .4), (0, y, z + .15)], [.05, .075], 'ahsap', 8, rough=.008); b.lathe([(.1, .1), (.2, .15), (.3, .17), (.32, .13)], 'demir', 8, at=(0, y, z)); [b.tube([(math.cos(a) * .15, math.sin(a) * .15 + y, z + .25), (math.cos(a) * .2, math.sin(a) * .2 + y, z + .5), (math.cos(a) * .15, math.sin(a) * .15 + y, z + .68)], [.016, .014, .006], 'demir', 4) for a in [0, 1.57, 3.14, 4.71]]; b.lathe([(.28, .13), (.42, .1), (.5, .03)], 'kor', 7, at=(0, y, z), rough=.03)
b = B(); torchhead(b); b.done('torch_lit')
b = B(); torchhead(b, 0, -.28); b.box((.2, .05, .5), (0, 0, -.05), 'demir', bev=.02); b.tube([(0, 0, -.15), (0, -.16, -.2), (0, -.28, -.08)], [.03, .03, .03], 'demir', 6); b.tube([(0, 0, .12), (0, -.2, .1), (0, -.28, .05)], [.022] * 3, 'demir', 6); b.done('torch_mounted')
def fence(name, br):
    b = B()
    for i in range(13):
        x = -1.9 + i * .317; h = rnd(1.6, 2.15)
        if br and 4 < i < 9: h *= rnd(.2, .55)
        b.tube([(x + rnd(-.03, .03), rnd(-.03, .03), 0), (x + rnd(-.05, .05), rnd(-.05, .05), h * .6), (x + rnd(-.07, .07), rnd(-.05, .05), h - .28), (x + rnd(-.07, .07), 0, h)], [.085, .08, .075, .008], 'ahsap', 6, rough=.02)
    for z in (.55, 1.25): b.tube([(-2, .09, z + rnd(-.05, .05)), (0, .1, z + rnd(-.05, .05)), (2, .09, z + rnd(-.05, .05))], [.06, .065, .06], 'ahsap', 6, rough=.02)
    b.done(name)
fence('hb_fence', 0); fence('hb_fence_broken', 1)
b = B(); b.tube([(0, 0, 0), (.02, 0, 1.2), (-.01, .02, 2.2)], [.2, .18, .15], 'ahsap', 8, rough=.03); b.done('hb_fence_pillar')
def lantern(b, x, y, z, s=1):
    b.lathe([(0, .13 * s), (.03 * s, .15 * s), (.06 * s, .12 * s)], 'demir', 6, at=(x, y, z)); b.lathe([(.36 * s, .15 * s), (.44 * s, .1 * s), (.52 * s, .02 * s)], 'demir', 6, at=(x, y, z)); b.lathe([(.08 * s, .06 * s), (.2 * s, .07 * s), (.32 * s, .02 * s)], 'kor', 6, at=(x, y, z))
    for k in range(6): a = k / 6 * 6.283; b.tube([(x + math.cos(a) * .125 * s, y + math.sin(a) * .125 * s, z + .04 * s), (x + math.cos(a) * .125 * s, y + math.sin(a) * .125 * s, z + .38 * s)], [.012 * s] * 2, 'demir', 4)
b = B(); b.box((.42, .42, .08), (0, 0, .04), 'tas', rough=.015); b.box((.3, .3, .2), (0, 0, .16), 'tas', rough=.012); lantern(b, 0, 0, .26, 1.2); b.done('hb_lantern_standing')
b = B(); b.box((.5, .5, .2), (0, 0, .1), 'tas', rough=.03, sub=1); b.tube([(0, 0, .1), (.02, 0, 1.6), (0, 0, 3.2)], [.09, .08, .07], 'ahsap', 7, rough=.02); b.tube([(0, 0, 3.0), (0, -.5, 3.12), (0, -.95, 3.0)], [.06, .05, .04], 'ahsap', 6); b.tube([(0, 0, 2.5), (0, -.5, 3.05)], [.035, .035], 'ahsap', 6); b.tube([(0, -.9, 3.0), (0, -.9, 2.72)], [.012] * 2, 'demir', 4); lantern(b, 0, -.9, 2.2, 1); b.done('hb_post_lantern')
b = B(); b.box((1.1, 1.1, .22), (0, 0, .11), 'tas', rough=.03, sub=1); b.box((.8, .8, .5), (0, 0, .47), 'tas', rough=.02, sub=1); slab(b, .75, 1.05, .22, .6, (0, .18, .72)); 
for i in range(9): a = rnd(3.4, 6.0); r = rnd(.28, .48); h = rnd(.08, .28); x, y = math.cos(a) * r, math.sin(a) * r * .9; b.lathe([(0, .045), (h * .9, .04), (h, .02)], 'mum', 6, at=(x, y, .72 if abs(y) < .38 else .22)); b.lathe([(h, .012), (h + .04, .018), (h + .1, .002)], 'kor', 4, at=(x, y, .72 if abs(y) < .38 else .22))
b.done('hb_shrine_candles')
b = B(); [b.lathe([(0, .07), (h * .9, .06), (h, .035)], 'mum', 7, at=(x, y, 0), rough=.006) or b.lathe([(h, .014), (h + .05, .022), (h + .13, .002)], 'kor', 5, at=(x, y, 0)) for x, y, h in [(-.14, 0, .5), (.1, .08, .74), (.08, -.12, .32)]]; b.done('candle_triple')
b = B(); [b.box((.62, .16, .5 * k), (sx * 1.75, 0, .5), 'tas') for sx in (-1, 1) for k in ()]
for sx in (-1, 1):
    for i in range(6): b.box((.72 + rnd(-.05, .05), .72, .56), (sx * 1.72, 0, .29 + i * .55), 'duvar', .4, rough=.03, bev=.06, sub=1)
for i in range(9): a = math.pi * (i + .5) / 9; b.box((.62, .7, .62), (math.cos(a) * 1.7, 0, 3.2 + math.sin(a) * 1.05), 'duvar', .4, rough=.03, bev=.06, rot=R('Y', 90 - math.degrees(a)), sub=1)
b.done('hb_arch_gate')
b = B(); [b.box((.98 if i else .7, 2.7, .1), (0, 0, z), 'ahsap', rough=.012, rot=R('Z', 0)) for i, z in ((0, .3),)]; b.box((.9, 2.8, .55), (0, 0, .42), 'ahsap', rough=.015, sub=1); b.box((1.06, 2.95, .14), (.22, .08, .8), 'ahsap', rough=.015, rot=R('Z', 9) @ R('Y', 6), sub=1); [b.box((.97, .08, .6), (0, y, .43), 'demir', bev=.01) for y in (-.9, .9)]; b.done('hb_coffin')
b = B(); [b.lathe([(0, .085), (.022, .085)], 'altin', 10, at=(rnd(-.55, .55) * (1 - k / 170), rnd(-.65, .65) * (1 - k / 170), .02 + k * .0036)) for k in range(130)]; b.done('coin_stack_large')
b = B(); b.box((.16, .035, 1.35), (-.1, 0, .2), 'demir', bev=.012, rot=R('Y', 14)); b.box((.55, .06, .07), (.09, 0, .88), 'demir', rot=R('Y', 14)); b.tube([(.1, 0, .9), (.19, 0, 1.22)], [.035] * 2, 'ahsap', 6); b.lathe([(0, .5), (.05, .48), (.1, .2), (.16, .05)], 'ahsap', 14, at=(.1, .1, -.7), rough=.03); b.done('sword_shield_broken')
def banner(name, w, col):
    b = B(); b.tube([(-w / 2 - .12, -.1, 3.55), (0, -.1, 3.5), (w / 2 + .12, -.1, 3.55)], [.035] * 3, 'demir', 6)
    b.sheet(w, 2.9, 12, 16, lambda u, v: V((-w / 2 + w * u * (1 - .12 * v) + w * .06 * v, -.12 + math.sin(u * 9 + v * 2) * .05 * (.3 + v) , 3.52 - 2.9 * v * (1 - (.26 * abs(math.sin(u * 17)) + .1 * math.sin(u * 41)) * (v > .9)))), col); b.done(name)
banner('banner_triple_red', 2.4, 'sancak'); banner('banner_patternA_red', 1.4, 'sancak'); banner('banner_red', 1.4, 'sancak')
# --- ölü ağaçlar: özyinelemeli dal ---
def tree(name, h, dep, spread, seed, hang=0):
    random.seed(seed); b = B()
    def br(p, d, l, r, k):
        n = 5; pts = [p]; 
        for i in range(n): d = (d + V((rnd(-1, 1), rnd(-1, 1), rnd(-.45, .75))) * .22).normalized(); p = p + d * l / n; pts.append(p)
        b.tube([tuple(q) for q in pts], [r * (1 - .5 * i / n) for i in range(n + 1)] if k else [r * (1 - .92 * i / n) for i in range(n + 1)], 'kabuk', max(4, 4 + k * 2), .6, rough=r * .16, cap=not k)
        if not k: return
        for i in range(2 + (k > 1)): t = rnd(.45, 1) if i else 1; q = pts[int(t * n)]; a = rnd(0, 6.283); br(q, (d * .75 + V((math.cos(a), math.sin(a), rnd(-.1, .5))) * spread).normalized(), l * rnd(.55, .78), r * (.5 if i else .52), k - 1)
    br(V((0, 0, -.25)), V((rnd(-.12, .12), rnd(-.1, .1), 1)), h * .46, h * .06, dep); [b.tube([(0, 0, .25), (math.cos(a) * h * .07, math.sin(a) * h * .07, .06), (math.cos(a) * h * .16, math.sin(a) * h * .16, -.12)], [h * .035, h * .028, .01], 'kabuk', 5, rough=.02) for a in (0, 1.4, 2.7, 4.0, 5.2)]
    for i in range(hang): x, y = rnd(-.9, .9), rnd(-.5, .5); b.tube([(x, y, h * .72), (x, y, h * .45)], [.015] * 2, 'demir', 4); b.lathe([(0, .12), (.16, .15), (.3, .05)], 'demir', 7, at=(x, y, h * .39))
    o = b.done(name, 60); sc = h / max(v.co.z for v in o.data.vertices); o.data.transform(Matrix.Scale(sc, 4)); random.seed(seed + 1)
tree('hb_tree_dead_large', 5.1, 3, .95, 3); tree('hb_tree_dead_large_decorated', 5.4, 3, .9, 11, 3); tree('hb_tree_dead_medium', 4.2, 3, 1.05, 21); tree('hb_tree_dead_small', 3.0, 2, 1.1, 5)
# --- kemik: gerçek iskelet modelinden kesilir (doku iskeletle ortak) ---
own = set(bpy.data.objects); bpy.ops.import_scene.gltf(filepath=SK); sk = [o for o in bpy.data.objects if o not in own and o.type == 'MESH' and o.vertex_groups][0]; gn = {g.index: g.name for g in sk.vertex_groups}
def cut(name, want, size, rots, axis=2, copies=1):
    dom = [gn[max(v.groups, key=lambda g: g.weight).group] if v.groups else '' for v in sk.data.vertices]; uvl = sk.data.uv_layers[0].data; bm = bmesh.new(); uv = bm.loops.layers.uv.new('UVMap'); keep = [i for i, d in enumerate(dom) if want(d)]; co = {i: sk.matrix_world @ sk.data.vertices[i].co for i in keep}; lo = V([min(c[k] for c in co.values()) for k in range(3)]); hi = V([max(c[k] for c in co.values()) for k in range(3)]); mid = (lo + hi) / 2; s = size / max(hi - lo)
    for c in range(copies):
        M = Matrix.Translation((0, 0, 0) if copies == 1 else (rnd(-.25, .25), rnd(-.2, .2), .03 + c * .035)) @ (rots @ (R('Z', rnd(0, 360)) if copies > 1 else Matrix.Identity(3))).to_4x4(); vm = {i: bm.verts.new(M @ ((co[i] - mid) * s)) for i in keep}
        for p in sk.data.polygons:
            if all(i in vm for i in p.vertices):
                try: f = bm.faces.new([vm[i] for i in p.vertices])
                except ValueError: continue
                f.smooth = True
                for l, li in zip(f.loops, p.loop_indices): l[uv].uv = uvl[li].uv
    bmesh.ops.delete(bm, geom=[v for v in bm.verts if not v.link_faces], context='VERTS'); z0 = min(v.co.z for v in bm.verts); [setattr(v, 'co', v.co - V((0, 0, z0))) for v in bm.verts]
    me = bpy.data.meshes.new(name); bm.to_mesh(me); me.materials.append(mat('kemik')); o = bpy.data.objects.new(name, me); bpy.context.scene.collection.objects.link(o)
cut('hb_skull', lambda n: n in ('head', 'jaw', 'eye_L', 'eye_R'), .8, R('X', -18) @ R('Z', 0)); cut('hb_ribcage', lambda n: n.startswith(('spine', 'chest', 'neck')), 1.0, R('X', 78)); cut('hb_bone_A', lambda n: n in ('forearm_L', 'calf_L', 'thigh_L'), .9, R('X', 90), copies=4)
for o in list(bpy.data.objects):
    if o not in own and not o.name.startswith('hb_'): bpy.data.objects.remove(o, do_unlink=True)
for o in bpy.data.objects: print('SÜS', o.name, len(o.data.polygons), [round(x, 1) for x in o.dimensions])
bpy.ops.export_scene.gltf(filepath=OUT, export_format='GLB', export_yup=True, export_image_format='NONE', export_animations=False, export_materials='PLACEHOLDER' if 0 else 'EXPORT')
