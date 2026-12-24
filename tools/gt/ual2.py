"""v29.3 kahraman hareketleri: Universal Animation Library 2 (Quaternius, CC0) -> public/assets/hero/anims2.json
Kullanım: python3 -I tools/gt/ual2.py <UAL2_Standard.glb> <hedef.json> ; iskelet adları kahramanla aynı, dönüşler aynen, kalça konumu bacak boyuyla ölçekli."""
import json, struct, sys, bisect
d = open(sys.argv[1], 'rb').read(); n = struct.unpack('<I', d[12:16])[0]; G = json.loads(d[20:20 + n]); B = d[28 + n:]
A, V, N = G['accessors'], G['bufferViews'], G['nodes']; K = {'SCALAR': 1, 'VEC3': 3, 'VEC4': 4}
def oku(i):
    a = A[i]; assert a['componentType'] == 5126; k = K[a['type']]; v = V[a['bufferView']]; o = v.get('byteOffset', 0) + a.get('byteOffset', 0); s = v.get('byteStride', 4 * k)
    return [struct.unpack_from('<%df' % k, B, o + j * s) for j in range(a['count'])]
BACAK = 1.035; FPS = 30
KEM = {t['name'].rsplit('.', 1)[0] for c in json.load(open('public/assets/hero/anims.json')) for t in c['tracks']}
# ad: [(kaynak, başlangıç, bitiş)], bitiş None = sonuna kadar
L = {'Kilic1': [('Sword_Regular_A', 0, None), ('Sword_Regular_A_Rec', 0, .5)], 'Kilic2': [('Sword_Regular_B', 0, None), ('Sword_Regular_B_Rec', .3, 1.03)], 'Kilic3': [('Sword_Regular_C', .2, 1.12), ('Sword_Regular_C', 1.42, 2)],
     'KilicHucum': [('Sword_Dash_RM', 0, None)], 'Blok': [('Sword_Block', 0, None)], 'KalkanDur': [('Idle_Shield_Loop', 0, None)], 'KalkanVur': [('Shield_OneShot', 0, None)], 'KalkanHucum': [('Shield_Dash_RM', 0, None)],
     'Kanca': [('Melee_Hook', 0, None), ('Melee_Hook_Rec', 0, .3)], 'Firlat': [('OverhandThrow', 0, None)], 'SicraJump': [('NinjaJump_Start', 0, None)]}
KL = {a['name']: a for a in G['animations']}
def ornek(T, D, t):
    i = bisect.bisect_right(T, t)
    if i <= 0: return D[0]
    if i >= len(T): return D[-1]
    k = (t - T[i - 1]) / max(1e-6, T[i] - T[i - 1]); a, b = D[i - 1], D[i]
    if len(a) == 4 and sum(x * y for x, y in zip(a, b)) < 0: b = [-x for x in b]
    q = [x + (y - x) * k for x, y in zip(a, b)]
    if len(q) == 4: m = sum(x * x for x in q) ** .5; q = [x / m for x in q]
    return q
C = []
for ad, par in L.items():
    iz, son = {}, 0
    for kay, b, s in par:
        a = KL[kay]; ch = {}
        for c in a['channels']:
            nm, yol = N[c['target']['node']].get('name'), c['target']['path']; sm = a['samplers'][c['sampler']]; assert sm.get('interpolation', 'LINEAR') != 'CUBICSPLINE'
            ch[(nm, yol)] = ([x[0] for x in oku(sm['input'])], oku(sm['output']))
        s = s or max(v[0][-1] for v in ch.values()); k = max(1, round((s - b) * FPS)); R = ch.get(('root', 'translation'))
        for j in range(0 if not iz else 1, k + 1):
            t = b + (s - b) * j / k
            for (nm, yol), (T, D) in ch.items():
                if nm not in KEM or yol == 'scale' or yol == 'translation' and nm != 'pelvis': continue
                q = ornek(T, D, t)
                if yol == 'translation': q = [x * BACAK for x in q]
                iz.setdefault((nm, yol), ([], []))[0].append(round(son + t - b, 4)); iz[(nm, yol)][1].append(q)
        son += s - b
    TR = []
    for (nm, yol), (T, D) in iz.items():
        for i in range(1, len(D)):
            if yol == 'rotation' and sum(x * y for x, y in zip(D[i], D[i - 1])) < 0: D[i] = [-x for x in D[i]]
        if all(max(abs(x - y) for x, y in zip(q, D[0])) < 2e-4 for q in D): T, D = T[:1], D[:1]
        r = yol == 'rotation'; TR.append({'name': nm + ('.quaternion' if r else '.position'), 'type': 'quaternion' if r else 'vector', 'times': T, 'values': [round(x, 4) for q in D for x in q]})
    C.append({'name': ad, 'duration': round(son, 4), 'tracks': TR, 'uuid': 'u2-' + ad, 'blendMode': 2500})
json.dump(C, open(sys.argv[2], 'w'), separators=(',', ':')); print(len(C), 'hareket', sum(len(c['tracks']) for c in C), 'iz')
