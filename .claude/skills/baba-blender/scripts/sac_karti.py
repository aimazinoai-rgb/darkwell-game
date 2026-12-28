# İnce saç kartı dokusu: gerçek teller (boru ağı) → Cycles → renk+saydamlık (gri; oyunda renkle çarpılır) ve veri (R kök-uç/derinlik gölgesi, G derinlik, B yön).
# python -I sac_karti.py klasor [--boy 1024] [--kart 8] [--ornek 24] [--tohum 3]    Kartlar: 0-2 sık taban, 3-5 orta, 6-7 seyrek uçuşan tel. Üst = kök.
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from ortak import *
import argparse
from PIL import Image, ImageFilter
p = argparse.ArgumentParser(); p.add_argument('klasor'); p.add_argument('--boy', type=int, default=1024); p.add_argument('--kart', type=int, default=8); p.add_argument('--ornek', type=int, default=24); p.add_argument('--tohum', type=int, default=3); a = p.parse_args(); os.makedirs(a.klasor, exist_ok=True)
temiz(); r = np.random.default_rng(a.tohum); V, F, C = [], [], []; w = 1 / a.kart; M = 28; px = 1 / a.boy; k0 = 0; t = np.linspace(0, 1, M)
for s in range(a.kart):
    q = s / max(1, a.kart - 1); n = int(230 * (1 - q) ** 1.1 + 34); om = r.integers(3, 6); merkez = r.uniform(.22, .78, om); yay = r.uniform(-.10, .10, om)
    for i in range(n):
        g = r.integers(om); kac = r.random() < .10 + .25 * q                          # tel bir tutama aittir; bazısı tutamdan kaçar
        x0 = r.uniform(.06, .94); xu = np.clip(merkez[g] + r.normal(0, .045 if not kac else .17), .05, .95); boy = r.uniform(.72, .99) if not kac else r.uniform(.45, .95)
        x = x0 + (xu - x0) * t ** (1.1 + r.random()) + yay[g] * np.sin(np.pi * t) + r.uniform(.002, .012) * np.sin(r.uniform(1, 4) * 6.28 * t + r.uniform(0, 6.28)) * t
        x = np.clip(x, .02, .98); z = r.uniform(-.5, .5) * (1 - .5 * t) * .03; y = 1 - (r.random() ** 2 * .035 + t * boy * .96); rad = px * r.uniform(.42, .85) * (1 - t ** 3 * .9)
        X = np.stack([(s + x) * w, y, np.broadcast_to(z, M)], 1); T = np.gradient(X, axis=0); T /= np.linalg.norm(T, axis=1, keepdims=True); B = np.stack([-T[:, 1], T[:, 0], 0 * t], 1); ton = r.uniform(.48, 1.) * (1.12 if r.random() < .12 else 1)
        for j in range(3): V.append(X + B * (rad * (j - 1))[:, None] + np.array([0, 0, 1.]) * (rad * (j == 1))[:, None])
        c = np.stack([np.full(M, ton), z / .03 + .5, T[:, 0] * .5 + .5, t * boy], 1); C += [c, c, c]
        for m in range(M - 1):
            for j in (0, 1): F.append((k0 + j * M + m, k0 + j * M + m + 1, k0 + (j + 1) * M + m + 1, k0 + (j + 1) * M + m))
        k0 += 3 * M
V = np.concatenate(V); C = np.clip(np.concatenate(C), 0, 1); o = ag('tel', V, F); say('tel ağı', len(F) * 2, 'üçgen')
at = o.data.attributes.new('c', 'FLOAT_COLOR', 'POINT'); at.data.foreach_set('color', np.concatenate([C[:, :3], np.ones((len(C), 1))], 1).astype(np.float32).ravel())
m = bpy.data.materials.new('m'); nt = m.node_tree; nt.nodes.clear(); x = nt.nodes.new('ShaderNodeAttribute'); x.attribute_name = 'c'; e = nt.nodes.new('ShaderNodeEmission'); u = nt.nodes.new('ShaderNodeOutputMaterial'); nt.links.new(x.outputs['Color'], e.inputs[0]); nt.links.new(e.outputs[0], u.inputs[0]); o.data.materials.append(m)
kamera((.5, .5, 5), (.5, .5, 0), 50, 1.); S = cycles(a.ornek, a.boy, a.boy, True, False); S.view_settings.view_transform = 'Raw'; S.cycles.max_bounces = 0; f = a.klasor + '/_ham.png'; cek(f); say('çizildi')
im = np.asarray(Image.open(f).convert('RGBA')).astype(np.float32) / 255; os.remove(f); A = im[..., 3]
from numpy.fft import rfft2, irfft2
def bul(q, s): fy = np.fft.fftfreq(q.shape[0])[:, None]; fx = np.fft.rfftfreq(q.shape[1])[None]; return irfft2(rfft2(q) * np.exp(-2 * (np.pi * s) ** 2 * (fx ** 2 + fy ** 2)), q.shape)
ks = np.clip(1 - .55 * (bul(A, 5) * (1 - im[..., 1])), .25, 1); y = np.linspace(0, 1, a.boy)[:, None]; kok = .55 + .45 * np.clip(y / .35, 0, 1)       # derindeki tel ve kök koyu
W = np.maximum(bul(A, 3), 1e-4); dol = lambda q: np.where(A > .02, q, bul(q * A, 3) / W)                                                        # telin rengi boşluğa taşar: mip'te kara kenar olmasın
renk = np.clip(dol(im[..., 0]) * dol(ks) * kok, 0, 1)
ka = [float((A[:, int(s * a.boy / a.kart):int((s + 1) * a.boy / a.kart)]).mean()) for s in range(a.kart)]; q8 = lambda z: (np.clip(z, 0, 1) * 255 + .5).astype('u1')
Image.fromarray(np.dstack([q8(renk)] * 3 + [q8(A)])).save(a.klasor + '/sac.png'); Image.fromarray(np.dstack([q8(ks * kok), q8(dol(im[..., 1])), q8(dol(im[..., 2]))])).save(a.klasor + '/sac_veri.png')
# mip zinciri: her kademede örtü sabit kalır (yoksa uzakta saç erir). Kademe başına alfa çarpanı yazılır.
h = float((A > .5).mean()); z = A.copy(); cz = []
while min(z.shape) > 8:
    z = z.reshape(z.shape[0] // 2, 2, z.shape[1] // 2, 2).mean((1, 3)); lo, hi = .2, 6.
    for _ in range(18): k = (lo + hi) / 2; lo, hi = (k, hi) if (z * k > .5).mean() < h else (lo, k)
    cz.append(round(k, 2))
json.dump({'kart_ortu': [round(q, 2) for q in ka], 'mip_alfa_carpani': cz, 'esik': .5}, open(a.klasor + '/sac.json', 'w')); say('kart örtüsü', [round(q, 2) for q in ka], 'mip çarpanı', cz)
