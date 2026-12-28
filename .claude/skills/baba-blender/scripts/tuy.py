# Tüy/yosun/pul tutamı ekle: tek kabarcık gövdenin üstüne ağdan tutam diker; kemik ağırlığı ve dokusu altındaki yüzeyden gelir → yeni malzeme, doku, çizim yok.
# python -I tuy.py model.glb cikti.glb [--adet 620] [--boy .15] [--en .017] [--kemik "spine|pelvis|neck"] [--akis 0 1 -.25] [--kalk .24] [--ustten .0]
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from ortak import *
import argparse, re
from mathutils.kdtree import KDTree
p = argparse.ArgumentParser(); p.add_argument('model'); p.add_argument('cikti'); p.add_argument('--adet', type=int, default=620); p.add_argument('--boy', type=float, default=.15, help='nesne boyuna oran'); p.add_argument('--en', type=float, default=.017); p.add_argument('--kemik', default='spine|pelvis|neck|clavicle|upperarm|leg'); p.add_argument('--akis', type=float, nargs=3, default=(0, 1, -.25), help='tüyün yattığı yön, model uzayı (+Y geri)'); p.add_argument('--kalk', type=float, default=.24); p.add_argument('--ustten', type=float, default=-.1, help='yalnız normali bundan yukarı bakan yüzey'); p.add_argument('--ada', type=float, default=.12, help='bu paydan küçük ayrı parçalar atlanır'); a = p.parse_args()
temiz(); L = ac(a.model); o = max(L, key=lambda q: len(q.data.polygons)); m = o.data; r = np.random.default_rng(4); m.calc_loop_triangles(); n = len(m.vertices); V = dizi(m.vertices, 'co', n, 3); T = dizi(m.loop_triangles, 'vertices', len(m.loop_triangles), 3, np.int32); G = dizi(m.loop_triangles, 'loops', len(m.loop_triangles), 3, np.int32); U = dizi(m.uv_layers[0].data, 'uv', len(m.loops), 2); CN = dizi(m.corner_normals, 'vector', len(m.loops), 3); H = float(np.linalg.norm(V.max(0) - V.min(0))) * .55
iy = {g.index for g in o.vertex_groups if re.search(a.kemik, g.name, re.I)}; w = np.array([sum(g.weight for g in v.groups if g.group in iy) for v in m.vertices]); FN = np.cross(V[T[:, 1]] - V[T[:, 0]], V[T[:, 2]] - V[T[:, 0]]); al = np.linalg.norm(FN, axis=1); FN /= np.maximum(al, 1e-12)[:, None]; pr = al * (w[T].mean(1) > .5) * (FN[:, 2] > a.ustten) * (al < np.quantile(al, .995))
from scipy.sparse import coo_matrix; from scipy.sparse.csgraph import connected_components   # yalnız gövde adası: buz, boynuz, diş gibi ayrı parçalara tüy dikilmez
_, kv = np.unique(np.round(V * 1e4).astype(np.int64), axis=0, return_inverse=True); kv = kv.ravel(); e_ = np.concatenate([kv[T[:, [0, 1]]], kv[T[:, [1, 2]]]]); _, ad_ = connected_components(coo_matrix((np.ones(len(e_)), e_.T), (kv.max() + 1,) * 2), directed=False); ada = ad_[kv[T[:, 0]]]; top_ = np.bincount(ada, al); pr = pr * (top_[ada] > a.ada * al.sum()); say('uygun alan %', round(100 * float(pr.sum() / al.sum())))
i = r.choice(len(T), a.adet * 8, p=pr / pr.sum()); bw = r.dirichlet((1, 1, 1), len(i)); P = (V[T[i]] * bw[..., None]).sum(1); K = [0]; d = np.linalg.norm(P - P[0], axis=1)
for _ in range(a.adet - 1): j = int(d.argmax()); K.append(j); d = np.minimum(d, np.linalg.norm(P - P[j], axis=1))
bm = bmesh.new(); bm.from_mesh(m); dl = bm.verts.layers.deform.verify(); uv = bm.loops.layers.uv.active; bm.verts.ensure_lookup_table(); ak = np.array(a.akis, float); ak /= np.linalg.norm(ak); DW = [dict(v[dl].items()) for v in bm.verts]
for q in K:
    t = T[i[q]]; N = (CN[G[i[q]]] * bw[q][:, None]).sum(0); N /= np.linalg.norm(N); u0 = (U[G[i[q]]] * bw[q][:, None]).sum(0); y = ak + r.normal(0, .22, 3); y -= N * (y @ N); y = y / max(np.linalg.norm(y), 1e-6) + N * a.kalk * r.uniform(.6, 1.5); y /= np.linalg.norm(y); b = np.cross(N, y); b /= np.linalg.norm(b); l = H * a.boy * r.uniform(.6, 1.35); e = H * a.en * r.uniform(.7, 1.3); p0 = P[q] - N * e * .25
    X = [p0 - b * e, p0 + b * e, p0 + N * e * .75 - y * e * .3, p0 + y * l * .55 + b * r.normal(0, .2) * e - np.array([0, 0, l * .02]) + b * e * .55, p0 + y * l * .55 - b * e * .55, p0 + y * l - np.array([0, 0, l * .16]) + b * r.normal(0, .5) * e]; vs = [bm.verts.new(x) for x in X]
    for v in vs: g_ = max(range(3), key=lambda s: bw[q][s]); [v[dl].__setitem__(k_, x) for k_, x in DW[t[g_]].items()]
    for f_, sr in (((0, 2, 4), 1), ((2, 3, 4), 1), ((2, 1, 3), 1), ((4, 3, 5), 1)):
        f = bm.faces.new([vs[s] for s in f_]); f.normal_update()
        if f.normal.dot(Vector(N)) < 0: f.normal_flip()
        f.smooth = True; f.material_index = m.polygons[m.loop_triangles[i[q]].polygon_index].material_index
        for lp in f.loops: s = vs.index(lp.vert); lp[uv].uv = u0 + np.array([(s % 2 - .5) * .010, {0: 0, 1: 0, 2: 0, 3: .010, 4: .010, 5: .022}[s]])
bm.to_mesh(m); bm.free(); m.update(); say('tutam', a.adet, 'eklenen üçgen', a.adet * 4, 'toplam', len(m.polygons)); rig = next((x for x in bpy.data.objects if x.type == 'ARMATURE'), None); disa(a.cikti, [x for x in (rig, *L) if x], bool(rig)); say('yazıldı', a.cikti)
