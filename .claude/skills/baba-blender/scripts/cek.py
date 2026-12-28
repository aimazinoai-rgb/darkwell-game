# Model çek: glb → tek tablo. Üst sıra: karanlık ışıkta 4 açı. Alt sıra: kil (yalnız biçim) 3 açı + oyun kamerasından TELEFON boyu (1x ve 4x).
# python -I cek.py model.glb tablo.png [--klip Run --an .4] [--px 110] [--boy 360] [--ornek 16] [--yon 0]
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from ortak import *
import argparse, tempfile
from PIL import Image, ImageDraw
p = argparse.ArgumentParser(); p.add_argument('model'); p.add_argument('cikti'); p.add_argument('--klip'); p.add_argument('--an', type=float, default=.4); p.add_argument('--px', type=int, default=110, help='telefonda nesnenin piksel boyu'); p.add_argument('--boy', type=int, default=360); p.add_argument('--ornek', type=int, default=16); p.add_argument('--yon', type=float, default=0, help='modelin önü -Y değilse derece'); p.add_argument('--parlak', type=float, default=1.); a = p.parse_args()
temiz(); L = ac(a.model); S = bpy.context.scene
if not L: raise SystemExit('ağ yok')
klipler = [k.name for k in bpy.data.actions]; rig = next((o for o in bpy.data.objects if o.type == 'ARMATURE'), None)
if rig:
    rig.animation_data_create()
    for t in rig.animation_data.nla_tracks: t.mute = True
    ad = a.klip or next((k for k in klipler if 'idle' in k.lower()), klipler[0] if klipler else None)
    if ad:
        k = next(x for x in bpy.data.actions if ad.lower() in x.name.lower()); rig.animation_data.action = k
        if k.slots: rig.animation_data.action_slot = k.slots[0]
        f0, f1 = k.frame_range; S.frame_set(int(f0 + (f1 - f0) * a.an))
lo, hi = kutu(L); c = (lo + hi) / 2; R = float(np.linalg.norm(hi - lo)) / 2; H = float(hi[2] - lo[2]); say('kutu', np.round(hi - lo, 2), 'klip', klipler)
ze = ag('zemin', [(c[0] + x * R * 9, c[1] + y * R * 9, lo[2]) for x, y in ((-1, -1), (1, -1), (1, 1), (-1, 1))], [(0, 1, 2, 3)]); ze.data.materials.append(malzeme('zemin', (.012, .011, .010), .95))
g = a.parlak * R * R   # ışık gücü nesne boyuna göre
def P(az, el, d): az = math.radians(az + a.yon); el = math.radians(el); return tuple(c + d * np.array([math.sin(az) * math.cos(el), -math.cos(az) * math.cos(el), math.sin(el)]))
isik(P(-40, 40, R * 3), c, 120 * g, (1, .62, .34), R * .7); isik(P(150, 45, R * 3.4), c, 150 * g, (.42, .6, 1), R * .9); isik(P(60, 25, R * 4), c, 9 * g, (.7, .8, 1), R * 2); dunya((.006, .007, .010), 1.)
T = tempfile.mkdtemp(); n = a.boy; cycles(a.ornek, n, n); K = []
def al(ad, az, el, w=n, orto=None, d=3.05):
    k = kamera(P(az, el, R * d), c, 50, orto); S.render.resolution_x = S.render.resolution_y = w; f = f'{T}/{ad}.png'; cek(f); bpy.data.objects.remove(k); return Image.open(f).convert('RGB')
for i, (ad, az) in enumerate((('on', 0), ('yan', 90), ('arka', 180), ('capraz', 35))): K.append((ad, al(ad, az, 12)))
UST = al('oyun', 25, 52); el = math.radians(52); w = int(a.px * 1.35); T1 = al('tel', 25, 52, w, orto=max(H, (hi - lo)[:2].max()) * 1.35)   # oyun kamerası ~52 derece
kil = malzeme('kil', (.32, .3, .28), .75); eski = [(o, [s.material for s in o.material_slots]) for o in L]
for o in L:
    for s in o.material_slots: s.material = kil
    if not o.material_slots: o.data.materials.append(kil)
K2 = [('kil capraz', al('k1', 35, 12)), ('kil USTTEN', al('k2', 25, 60)), ('kil arka', al('k3', 200, 20))]
W = Image.new('RGB', (n * 5, n * 2 + 26), (12, 12, 14)); d = ImageDraw.Draw(W)
for i, (ad, im) in enumerate(K + [('oyun acisi', UST)]): W.paste(im, (i * n, 0)); d.text((i * n + 6, 5), ad, fill=(230, 210, 150))
for i, (ad, im) in enumerate(K2): W.paste(im, (i * n, n)); d.text((i * n + 6, n + 5), ad, fill=(230, 210, 150))
b = Image.new('RGB', (n * 2, n), (12, 12, 14)); z = 3; q = T1.resize((w * z, w * z), Image.NEAREST); m = (w * z - (n - 30)) // 2; q = q.crop((max(0, m), max(0, m), w * z - max(0, m), w * z - max(0, m))); b.paste(T1, (10, 30)); b.paste(q, (w + 30, 24)); W.paste(b, (n * 3, n)); d.text((n * 3 + 6, n + 5), f'telefon {a.px}px: 1x ve {z}x', fill=(230, 210, 150))
nt = sum(len(ucgen(o)[1]) for o in L); d.text((8, n * 2 + 7), f'{os.path.basename(a.model)}  {nt} ucgen  {len(L)} ag  klip: {", ".join(klipler)[:90]}', fill=(200, 200, 200)); W.save(a.cikti); say('tablo', a.cikti)
