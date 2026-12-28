# Klip şeridi: tek klibin N anı yan yana, oyun kamerasına yakın açıdan. python -I serit.py model.glb serit.png Klip [--n 6] [--boy 320] [--az 30] [--el 30] [--gen 1.6]
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from ortak import *
import argparse, tempfile
from PIL import Image, ImageDraw
p = argparse.ArgumentParser(); p.add_argument('model'); p.add_argument('cikti'); p.add_argument('klip'); p.add_argument('--n', type=int, default=6); p.add_argument('--boy', type=int, default=320); p.add_argument('--az', type=float, default=30); p.add_argument('--el', type=float, default=30); p.add_argument('--gen', type=float, default=1.6); p.add_argument('--ornek', type=int, default=16); a = p.parse_args()
temiz(); L = ac(a.model); S = bpy.context.scene; rig = next(o for o in bpy.data.objects if o.type == 'ARMATURE'); rig.animation_data_create()
for t in rig.animation_data.nla_tracks: t.mute = True
k = next((x for x in bpy.data.actions if a.klip.lower() in x.name.lower()), None)
if not k: raise SystemExit('klip yok: ' + str([x.name for x in bpy.data.actions]))
rig.animation_data.action = k; rig.animation_data.action_slot = k.slots[0]; f0, f1 = k.frame_range; S.frame_set(int(f0)); lo, hi = kutu(L); c = (lo + hi) / 2; R = float(np.linalg.norm(hi - lo)) / 2; g = R * R
ze = ag('z', [(c[0] + x * R * 12, c[1] + y * R * 12, lo[2] - .002) for x, y in ((-1, -1), (1, -1), (1, 1), (-1, 1))], [(0, 1, 2, 3)]); ze.data.materials.append(malzeme('z', (.012, .011, .01), .95))
P = lambda az, el, d: tuple(c + d * np.array([math.sin(az) * math.cos(el), -math.cos(az) * math.cos(el), math.sin(el)])); rd = math.radians
isik(P(rd(-40), rd(45), R * 3), c, 130 * g, (1, .62, .34), R * .7); isik(P(rd(150), rd(45), R * 3.4), c, 150 * g, (.42, .6, 1), R); dunya((.007, .008, .012)); kamera(P(rd(a.az), rd(a.el), R * 3 * a.gen), c - np.array([0, 0, R * .15]), 50); cycles(a.ornek, a.boy, a.boy); W = Image.new('RGB', (a.boy * a.n, a.boy)); d = ImageDraw.Draw(W); f = tempfile.mktemp('.png'); en = -1e9
for i in range(a.n):
    t = (i / (a.n - 1)) ** 1.35; x = f0 + (f1 - f0) * t; S.frame_set(int(x)); alt = kutu(L)[0][2] - lo[2]; en = min(alt, en) if en > -1e8 else alt; cek(f); W.paste(Image.open(f).convert('RGB'), (i * a.boy, 0)); d.text((i * a.boy + 6, 5), f'{(x - f0) / S.render.fps:.2f} sn', fill=(230, 210, 150))
W.save(a.cikti); say('şerit', a.cikti, 'yere en çok batma', round(-en * 100, 1), 'cm')
