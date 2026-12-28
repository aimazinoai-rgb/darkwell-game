# 6 yönlü şeridi iki ayrı ortam ışığında dizer (oyundaki gölgelendiricinin aynısı) ve ara kareyi hareket vektörüyle / düz geçişle kıyaslar.
# python duman_bak.py klasor patlama tablo.png
import sys, json, numpy as np
from PIL import Image, ImageDraw
from scipy.ndimage import map_coordinates
K, tur, cik = sys.argv[1:4]; J = json.load(open(f'{K}/{tur}.json')); n = J['kare']; rd = lambda s: np.asarray(Image.open(f'{K}/{tur}_{s}.png')).astype(np.float32) / 255; A, B, V = rd('a'), rd('b'), rd('v'); p = A.shape[0] // n; kes = lambda I, f: I[f // n * p:f // n * p + p, f % n * p:f % n * p + p]
def isikla(a, b, L, renk, ates):   # L: [(yön xyz sağ/üst/kameraya, rgb)], renk: dumanın kendi rengi
    c = np.zeros((*a.shape[:2], 3))
    for d, r in L:
        d = np.array(d, float); d /= np.linalg.norm(d); w = d * d; q = (a[..., 0] if d[0] > 0 else a[..., 1]) * w[0] + (a[..., 2] if d[1] > 0 else b[..., 0]) * w[1] + (b[..., 1] if d[2] > 0 else b[..., 2]) * w[2]; c += q[..., None] * np.array(r)
    t = b[..., 3:4]; e = np.clip(np.concatenate([t * 3.2, t ** 2 * 2.1, t ** 4 * 1.3], -1), 0, 4) * ates; return c * renk * a[..., 3:4] + e, a[..., 3:4]
ton = lambda c: np.clip((c * (2.51 * c + .03)) / (c * (2.43 * c + .59) + .14), 0, 1) ** (1 / 2.2)
bg = lambda: np.ones((p, p, 3)) * np.array([.018, .02, .026]) * np.linspace(.6, 1.8, p)[:, None, None]
R = np.array({'patlama': (.13, .11, .10), 'duman': (.22, .22, .24), 'toz': (.62, .52, .40)}[tur]); FR = [0, 1, 3, 5, 8, 12, 17, 23, 30]; O1 = [((.8, .5, .3), (2.4, 1.3, .55)), ((-.8, .3, -.3), (.25, .45, 1.0)), ((0, 1, .3), (.10, .12, .16))]; O2 = [((-.9, .1, .3), (.35, 1.4, .5)), ((.3, .9, -.4), (.35, .4, .6))]; S = []
for ad, L in (('duz (tek renk, isiksiz)', None), ('6 yon: sagda mesale, solda ay', O1), ('6 yon: solda zehir golu', O2)):
    r = []
    for f in FR:
        a, b = kes(A, f), kes(B, f)
        if L is None: a = a.copy(); b = b.copy(); a[..., :3] = .45; b[..., :3] = .45
        c, al = isikla(a, b, L or O1, R, 1.); r.append(ton(bg() * (1 - al) + c))
    S.append((ad, np.concatenate(r, 1)))
# ara kare: f ile f+1 arasının tam ortası, büyütülmüş üç yol
f = 3; m = J['hareket_olcek']; y, x = np.mgrid[0:p, 0:p].astype(np.float32); al = lambda I, dx, dy: np.stack([map_coordinates(I[..., k], [np.clip(y + dy, 0, p - 1), np.clip(x + dx, 0, p - 1)], order=1) for k in range(I.shape[-1])], -1); D = [(kes(V, q)[..., :2] * 2 - 1) * m * p for q in (f, f + 1)]
o = lambda a, b: (lambda q: ton(bg() * (1 - q[1]) + q[0]))(isikla(a, b, O1, R, 1.)); duz = o((kes(A, f) + kes(A, f + 1)) / 2, (kes(B, f) + kes(B, f + 1)) / 2); mv = o(*[(al(kes(I, f), -D[0][..., 0] * .5, -D[0][..., 1] * .5) + al(kes(I, f + 1), D[1][..., 0] * .5, D[1][..., 1] * .5)) / 2 for I in (A, B)])
z = len(FR) * p // 4; ara = np.concatenate([np.asarray(Image.fromarray((q * 255).astype('u1')).resize((z, z), Image.BICUBIC)) for q in (o(kes(A, f), kes(B, f)), duz, mv, o(kes(A, f + 1), kes(B, f + 1)))], 1); G = np.concatenate([(np.concatenate([s for _, s in S], 0) * 255).astype('u1'), np.pad(ara, ((0, 0), (0, len(FR) * p - ara.shape[1]), (0, 0)))], 0); I = Image.fromarray(G); d = ImageDraw.Draw(I)
for i, (ad, _) in enumerate(S): d.text((6, i * p + 4), ad, fill=(240, 220, 160))
for i, t in enumerate(('kare f', 'ara: duz gecis', 'ara: hareket vektoru', 'kare f+1')): d.text((i * z + 6, 3 * p + 4), t, fill=(240, 220, 160))
I.save(cik)
