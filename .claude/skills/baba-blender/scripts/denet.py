# Model denetçisi: üçgen, doku, ters normal, iskelet, DÜZ YÜZEY. Çıkış 1 = HATA var.
# python -I denet.py model.glb [--butce 9000] [--json rapor.json] [--harita duz.png]
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from ortak import *
import argparse, tempfile
from mathutils.kdtree import KDTree
p = argparse.ArgumentParser(); p.add_argument('model'); p.add_argument('--butce', type=int, default=9000); p.add_argument('--doku', type=int, default=2048); p.add_argument('--json'); p.add_argument('--harita'); p.add_argument('--px', type=int, default=150); a = p.parse_args()
temiz(); L = ac(a.model); HA, UY, B = [], [], {'model': os.path.basename(a.model)}
if not L: raise SystemExit('HATA: ağ yok')
# --- üçgen, malzeme, uv, ağ
B['ucgen'] = sum(len(ucgen(o)[1]) for o in L); B['ag'] = len(L); B['malzeme'] = len({s.material.name for o in L for s in o.material_slots if s.material})
if B['ucgen'] > a.butce * 1.5: HA.append(f"üçgen {B['ucgen']} > bütçe {a.butce} x1,5")
elif B['ucgen'] > a.butce: UY.append(f"üçgen {B['ucgen']} > bütçe {a.butce}")
if B['malzeme'] * max(1, B['ag']) > 4: UY.append(f"{B['ag']} ağ / {B['malzeme']} malzeme: çok çizim çağrısı")
ters = top = 0.; hac = 0.; acik = kot = 0
for o in L:
    m = o.data; m.calc_loop_triangles(); M = np.array(o.matrix_world); V = dizi(m.vertices, 'co', len(m.vertices), 3) @ M[:3, :3].T; F = dizi(m.loop_triangles, 'vertices', len(m.loop_triangles), 3, np.int32); G = dizi(m.loop_triangles, 'loops', len(m.loop_triangles), 3, np.int32)
    n = np.cross(V[F[:, 1]] - V[F[:, 0]], V[F[:, 2]] - V[F[:, 0]]); al = np.linalg.norm(n, axis=1); cn = dizi(m.corner_normals, 'vector', len(m.loops), 3) @ M[:3, :3].T; ort = cn[G].sum(1); t = (n * ort).sum(1) < 0; ters += al[t].sum(); top += al.sum(); kot += int((al < 1e-10).sum())
    bm = bmesh.new(); bm.from_mesh(m); bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-5 * max(1e-3, max(o.dimensions))); acik += sum(1 for e in bm.edges if len(e.link_faces) == 1); hac += bm.calc_volume(signed=True) * o.matrix_world.determinant(); bm.free()
    if not m.uv_layers: UY.append(f'{o.name}: uv yok')
B.update(ters_normal_yuzde=round(float(100 * ters / max(top, 1e-12)), 2), sifir_alan=kot, acik_kenar=acik, hacim_isareti='ters' if hac < 0 else 'dogru')
if B['ters_normal_yuzde'] > 3: HA.append(f"normali sarımına ters alan %{B['ters_normal_yuzde']}")
if hac < 0: UY.append('birleşik ağın hacmi eksi: içi dışına dönük olabilir')
if kot: UY.append(f'{kot} sıfır alanlı üçgen (NaN normal → karanlık ekran)')
# --- doku
B['doku'] = []
for i in bpy.data.images:
    if not i.size[0]: continue
    B['doku'].append([i.name, *i.size])
    if max(i.size) > a.doku: UY.append(f'doku {i.name} {i.size[0]} > {a.doku}')
    if i.size[0] % 4 or i.size[1] % 4: HA.append(f'doku {i.name} boyu 4 katı değil (KTX2 blok)')
if not B['doku']: UY.append('doku yok')
B['doku_mb_gpu'] = round(sum(w * h for _, w, h in B['doku']) * 1.333 / 1e6, 2)   # ASTC 4x4 / BC7: 1 bayt/piksel + mip
# --- iskelet
rig = next((o for o in bpy.data.objects if o.type == 'ARMATURE'), None)
if rig:
    kem = {b.name for b in rig.data.bones}; B['kemik'] = len(kem); B['kok'] = sum(1 for b in rig.data.bones if not b.parent); B['klip'] = [k.name for k in bpy.data.actions]; bos = fazla = 0
    for o in L:
        ad = {g.index: g.name for g in o.vertex_groups}
        for v in o.data.vertices:
            w = [g.weight for g in v.groups if ad[g.group] in kem and g.weight > 1e-4]; bos += not w; fazla += len(w) > 4
    if bos: HA.append(f'{bos} köşe hiçbir kemiğe bağlı değil')
    if fazla: UY.append(f'{fazla} köşede 4+ kemik')
    if len(kem) > 80: UY.append(f'{len(kem)} kemik')
    ek = [k for k in ('idle', 'walk', 'run', 'attack', 'death') if not any(k in x.lower() for x in B['klip'])]
    if ek: UY.append('eksik klip: ' + ', '.join(ek))
# --- düz yüzey: oyun kamerasından renk ve normal çizilir; telefon boyunda komşu pikselleri neredeyse aynı olan alanın payı
lo, hi = kutu(L); c = (lo + hi) / 2; boy = max(hi - lo); S = cycles(4, a.px * 2, a.px * 2, True, False); S.cycles.pixel_filter_type = 'BLACKMAN_HARRIS'; S.view_settings.view_transform = 'Raw'
mats = {s.material for o in L for s in o.material_slots if s.material}; R_ = {}
for k in ('renk', 'normal', 'ag'):
    for m in mats:
        nt = m.node_tree; b = next((n for n in nt.nodes if n.type == 'BSDF_PRINCIPLED'), None); o = next((n for n in nt.nodes if n.type == 'OUTPUT_MATERIAL' and n.is_active_output), None)
        if not o: continue
        e = nt.nodes.get('_d') or nt.nodes.new('ShaderNodeEmission'); e.name = '_d'
        for l in list(e.inputs[0].links): nt.links.remove(l)
        if k == 'renk':
            q = b.inputs['Base Color'] if b else None
            if q and q.links: nt.links.new(q.links[0].from_socket, e.inputs[0])
            else: e.inputs[0].default_value = q.default_value if q else (.5, .5, .5, 1)
        else:
            q = b.inputs['Normal'] if b and k == 'normal' else None; s = q.links[0].from_socket if q and q.links else nt.nodes.new('ShaderNodeNewGeometry').outputs['Normal']; v = nt.nodes.new('ShaderNodeVectorMath'); v.operation = 'MULTIPLY_ADD'; v.inputs[1].default_value = v.inputs[2].default_value = (.5, .5, .5); nt.links.new(s, v.inputs[0]); nt.links.new(v.outputs[0], e.inputs[0])
        nt.links.new(e.outputs[0], o.inputs['Surface'])
    for ac_, el in (('oyun', 52), ('ust', 82)):
        r = math.radians(el); kam = kamera(tuple(c + boy * 4 * np.array([.35 * math.cos(r), -math.cos(r), math.sin(r)])), c, 50, boy * 1.5); f = tempfile.mktemp('.png'); S.render.image_settings.file_format = 'PNG'; cek(f); i = bpy.data.images.load(f); x = np.empty(len(i.pixels), np.float32); i.pixels.foreach_get(x); R_[k, ac_] = x.reshape(i.size[1], i.size[0], 4)[::-1]; bpy.data.images.remove(i); bpy.data.objects.remove(kam)
def pay(im, esik, w=9):
    from numpy.lib.stride_tricks import sliding_window_view as sw
    al = im[..., 3] > .98; x = im[..., :3].astype(float); W = sw(x, (w, w), (0, 1)); A = sw(al, (w, w)).all((-1, -2)); s = W.std((-1, -2)).max(-1); return (s < esik) & A, A, s
D = {}
for ac_ in ('oyun', 'ust'):
    dr, A, sr = pay(R_['renk', ac_], .022); dn, _, sn = pay(R_['normal', ac_], .06); D[ac_] = (dr & dn, A); B['duz_' + ac_] = round(100 * float((dr & dn).sum()) / max(1, int(A.sum())), 1); B['renk_oynama_' + ac_] = round(float(np.median(sr[A])) if A.any() else 0, 3); B['bicim_oynama_' + ac_] = round(float(np.median(sn[A])) if A.any() else 0, 3); da, _, _ = pay(R_['ag', ac_], .05); B['kil_duz_' + ac_] = round(100 * float(da.sum()) / max(1, int(A.sum())), 1)   # kabartma dokusuz: siluet ve gölgeyi yalnız ağ verir
def ince(im, A, w=9):   # kabartmasız ağın ince biçimi: normalin yerel ortalamadan sapması (tüy, kırık, zırh kenarı); düşükse gövde tek kabarcıktır
    from numpy.lib.stride_tricks import sliding_window_view as sw
    x = im[..., :3].astype(float); W = sw(x, (w, w), (0, 1)); g = np.linspace(-1, 1, w); gx = (W * g[None]).mean((-1, -2)) / (g ** 2).mean(); gy = (W * g[:, None]).mean((-1, -2)) / (g ** 2).mean(); v = W.var((-1, -2)) - (gx ** 2 + gy ** 2) * (g ** 2).mean(); return float(np.median(np.sqrt(np.clip(v, 0, None)).max(-1)[A])) if A.any() else 0
B['kil_ince_ust'] = round(ince(R_['ag', 'ust'], D['ust'][1]), 4)
if B['kil_ince_ust'] < .04: UY.append(f"TEK KABARCIK: kabartmasız ağda ince biçim {B['kil_ince_ust']} < 0.04 (iyi örnekler 0.12-0.19): kürk, kırık, zırh kenarı ağda yok")
en = max(B['duz_oyun'], B['duz_ust'])
if en > 35: HA.append(f'DÜZ YÜZEY: telefon boyunda alanın %{en} tek parça (renk ve biçim oynamıyor)')
elif en > 15: UY.append(f'düz yüzey %{en}')
if B['kil_duz_ust'] > 25: UY.append(f"üstten KİL düz %{B['kil_duz_ust']}: ayrıntı yalnız dokuda, oyun kamerasında tek parça okunur")
if a.harita:
    from PIL import Image
    out = []
    for ac_ in ('oyun', 'ust'):
        for k in ('renk', 'normal'):
            x = R_[k, ac_][..., :3].copy()
            if k == 'renk': x = x ** (1 / 2.2)
            m, _ = D[ac_]; h = 4; x[h:-h, h:-h][m] = x[h:-h, h:-h][m] * .35 + np.array([.65, 0, .5]); out.append(x)
    Image.fromarray((np.clip(np.concatenate(out, 1), 0, 1) * 255).astype('u1')).resize((len(out) * 420, 420)).save(a.harita)
B['HATA'] = HA; B['UYARI'] = UY; B['sonuc'] = 'HATA' if HA else 'UYARI' if UY else 'TAMAM'
if a.json: json.dump(B, open(a.json, 'w'), default=float, ensure_ascii=False, indent=1)
print(json.dumps(B, default=float, ensure_ascii=False)); sys.stdout.flush(); os._exit(1 if HA else 0)
