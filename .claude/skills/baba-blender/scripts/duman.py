# Patlama / duman şeridi: kendi 3B akışkan çözücümüz (pip bpy'de Mantaflow bozuk) → 6 YÖNLÜ IŞIK haritası + ısı + hareket vektörü.
# python duman.py klasor [--tur patlama|duman|toz] [--n 96] [--kare 6] [--px 170] [--sn 1.3] [--tohum 2]
# a.png = R sağdan, G soldan, B üstten ışık, A saydamlık;  b.png = R alttan, G önden, B arkadan, A ısı;  v.png = RG hareket (kare genişliği/kare, 0.5 = durgun)
import sys, os, time, argparse, json, numpy as np
from scipy.fft import rfftn, irfftn
from scipy.ndimage import map_coordinates, zoom, gaussian_filter
from PIL import Image
p = argparse.ArgumentParser(); p.add_argument('klasor'); p.add_argument('--tur', default='patlama', choices=('patlama', 'duman', 'toz')); p.add_argument('--n', type=int, default=96); p.add_argument('--kare', type=int, default=6); p.add_argument('--px', type=int, default=170); p.add_argument('--sn', type=float, default=1.3); p.add_argument('--tohum', type=int, default=2); p.add_argument('--k', type=float, default=0, help='ışık sönümü'); a = p.parse_args(); os.makedirs(a.klasor, exist_ok=True); T0 = time.time()
from concurrent.futures import ThreadPoolExecutor
TP = ThreadPoolExecutor(4); N = a.n; h = 3.4 / N; r = np.random.default_rng(a.tohum); f4 = np.float32; NF = a.kare ** 2; ALT = 2; dt = a.sn / NF / ALT; X, Y, Z = np.meshgrid(*[(np.arange(N, dtype=f4) + .5) * h] * 3, indexing='ij'); X -= 1.7; Y -= 1.7; Z -= .35; IJ = np.stack(np.meshgrid(*[np.arange(N, dtype=f4)] * 3, indexing='ij'))
def gur(s, o=3):
    q = 0
    for k in range(o): m = max(2, int(round(N * h / s * 2 ** k))); b = r.normal(size=(m + 3,) * 3).astype(f4); q = q + map_coordinates(b, IJ / N * m + 1, order=2, mode='nearest', prefilter=False) * .55 ** k
    return q / 1.4
k_ = [np.fft.fftfreq(N, h) * 2 * np.pi] * 2 + [np.fft.rfftfreq(N, h) * 2 * np.pi]; KX, KY, KZ = [q.astype(f4) for q in np.meshgrid(*k_, indexing='ij')]; K2 = KX ** 2 + KY ** 2 + KZ ** 2; K2[0, 0, 0] = 1
def izdus(U, D):   # ıraksamayı D'ye eşitle (patlama gazı şişirir)
    F = [rfftn(u, workers=4) for u in U]; q = (1j * (KX * F[0] + KY * F[1] + KZ * F[2]) - (rfftn(D, workers=4) if D is not None else 0)) / K2; return [irfftn(f + 1j * k * q, s=(N,) * 3, workers=4).astype(f4) for f, k in zip(F, (KX, KY, KZ))]
def tasi(S, U, d=dt):   # MacCormack: ince ayrıntı erimez
    g = IJ - np.stack(U) * (d / h); i = IJ + np.stack(U) * (d / h); t = lambda q, c: map_coordinates(q, c, order=1, mode='nearest')
    def bir(q): s = t(q, g); w = s + .5 * (q - t(s, i)); lo = np.minimum(s, q.min()); return np.where(np.abs(w - s) > .35 * (np.abs(s) + 1e-3), s, w).astype(f4)
    return list(TP.map(bir, S))
kn = np.clip(np.minimum(np.minimum(1.7 - np.abs(X), 1.7 - np.abs(Y)), np.minimum(Z + .35, 3.05 - Z)) / .3, 0, 1).astype(f4); yer = (Z > 0).astype(f4)
g1, g2 = gur(.55), gur(.22); U = [np.zeros_like(X) for _ in range(3)]; Dn = np.zeros_like(X); Is = np.zeros_like(X); KR = []; tur = a.tur
if tur == 'patlama': R0 = np.sqrt(X ** 2 + Y ** 2 + (Z - .32) ** 2); m = 1 / (1 + np.exp(np.clip((R0 - .40 - .30 * g1 - .12 * g2) / .03, -50, 50))); Is += m * (1 + .25 * g2); Dn += m * .7; U = [q * m * (5 + 7 * g1).clip(0) / np.maximum(R0, .05) for q in (X, Y, np.maximum(Z, 0) * 1.1)]
if tur == 'toz': R0 = np.sqrt(X ** 2 + Y ** 2); m = np.exp(-((R0 - .35) / .2) ** 2) * (Z > 0) * (Z < .16 + .1 * g1); Dn += m * (1 + .5 * g2).clip(0); U = [X / np.maximum(R0, .05) * m * 5, Y / np.maximum(R0, .05) * m * 5, m * (1.4 + 1.2 * g1)]
for f in range(NF):
    for s in range(ALT):
        t = (f * ALT + s) * dt
        if tur == 'duman': m = np.exp(-(X ** 2 + Y ** 2) / .045 - (Z - .1) ** 2 / .012); q = map_coordinates(g2, IJ + np.array([t * 31, 0, t * 47])[:, None, None, None] % N, order=1, mode='wrap'); Dn = np.minimum(Dn + m * (1 + q).clip(0) * dt * 14, 1.2); Is = np.minimum(Is + m * dt * 9, .8)
        U[2] = U[2] + dt * ({'patlama': 2.3, 'duman': 5.5, 'toz': .2}[tur] * Is - (.35 if tur == 'patlama' else .15) * Dn)
        W = [np.gradient(U[2], h, axis=1) - np.gradient(U[1], h, axis=2), np.gradient(U[0], h, axis=2) - np.gradient(U[2], h, axis=0), np.gradient(U[1], h, axis=0) - np.gradient(U[0], h, axis=1)]; w = np.sqrt(sum(q * q for q in W)) + 1e-5; G = np.gradient(w, h); gn = np.sqrt(sum(q * q for q in G)) + 1e-4; G = [q / gn for q in G]; e = h * {'patlama': 3.6, 'duman': 1.6, 'toz': 1.8}[tur] * dt * 2.2   # girdap güçlendirme
        U = [U[0] + e * (G[1] * W[2] - G[2] * W[1]), U[1] + e * (G[2] * W[0] - G[0] * W[2]), U[2] + e * (G[0] * W[1] - G[1] * W[0])]
        U = [u * kn for u in U]; U[2] = np.where(Z < .02, np.maximum(U[2], 0) * .2, U[2]); D = Is * (1 + .8 * g2) * 11 * np.exp(-t / .10) if tur == 'patlama' else None; U = izdus(U, D)
        *U, Dn, Is = tasi([*U, Dn, Is], U); Dn = np.clip(Dn, 0, 4) * yer * (1 - (1 - kn) * .30); Is = np.clip(Is, 0, 2) * yer; yan = Is * np.clip(1 - np.exp(-dt * (1.5 + 2.4 * (1 - Is).clip(0))), 0, 1); Is = Is - yan; Dn = Dn * np.exp(-dt * (.45 + .9 * max(0, t / a.sn - .45))) + yan * (.55 if tur == 'patlama' else 0)
    # --- ışın yok: ışık eksenlere paralel olduğundan sönüm birikimli toplamdır (6 yön, tam ölçü, ucuz)
    k = (a.k or {'patlama': 5.5, 'duman': 5., 'toz': 3.4}[tur]) * h * 2.2; q = Dn; cs = lambda ax, ters: (np.flip(np.cumsum(np.flip(q, ax), ax), ax) if ters else np.cumsum(q, ax)); L = [np.exp(-k * c) for c in (cs(0, 1), cs(0, 0), cs(2, 1), cs(2, 0), cs(1, 0), cs(1, 1))]   # sağ, sol, üst, alt, ön(-y), arka
    ok = k * 2.4; tr = np.exp(-ok * np.cumsum(q, 1)); on = np.concatenate([np.ones_like(tr[:, :1]), tr[:, :-1]], 1); ag = on - tr; A = ag.sum(1); C = [np.where(A > 1e-3, (ag * l).sum(1) / np.maximum(A, 1e-3), 0) for l in L]
    ha = (on * np.clip(Is - .12, 0, None) ** 1.5).sum(1) * h * 5; vg = ag + on * Is * .1; vt = np.maximum(vg.sum(1), 1e-4); vx, vz = [(vg * U[i]).sum(1) / vt for i in (0, 2)]; mv = np.clip(vt * 20, 0, 1); KR.append(np.stack([*C, A, ha, vx * mv, vz * mv], -1))
    if f % 9 == 0: print(f'[{time.time()-T0:5.1f}] kare {f}/{NF} duman {Dn.sum() * h ** 3:.2f} ısı {Is.max():.2f} hız {max(np.abs(u).max() for u in U):.1f}', flush=True)
KR = np.stack(KR); n = a.px; W = a.kare * n; s0 = n / N
B = np.zeros((W, W, 10), f4)
for f, q in enumerate(KR): q = np.flip(np.swapaxes(q, 0, 1), 0); z = zoom(q, (s0, s0, 1), order=3); y, x = f // a.kare * n, f % a.kare * n; e = np.minimum(np.arange(n), np.arange(n)[::-1]); m = np.clip(np.minimum(e[:, None], e[None]) / 5, 0, 1)[..., None]; z = z[:n, :n].copy(); z[..., 6:] *= m; B[y:y + n, x:x + n] = z
vm = np.abs(B[..., 8:]).max() * a.sn / NF / 3.4; o = lambda q: (np.clip(q, 0, 1) * 255 + .5).astype('u1'); hm = np.quantile(B[..., 7][B[..., 7] > .01], .995) if (B[..., 7] > .01).any() else 1
Image.fromarray(o(np.stack([B[..., 0], B[..., 1], B[..., 2], B[..., 6]], -1))).save(a.klasor + f'/{tur}_a.png'); Image.fromarray(o(np.stack([B[..., 3], B[..., 4], B[..., 5], B[..., 7] / hm], -1))).save(a.klasor + f'/{tur}_b.png'); Image.fromarray(o(np.dstack([B[..., 8] * a.sn / NF / 3.4 / vm * .5 + .5, -B[..., 9] * a.sn / NF / 3.4 / vm * .5 + .5, 0 * B[..., 8]]))).save(a.klasor + f'/{tur}_v.png')
json.dump({'kare': a.kare, 'sn': a.sn, 'hareket_olcek': float(vm), 'boy_m': 3.4, 'yer_uv': .35 / 3.4}, open(a.klasor + f'/{tur}.json', 'w')); print(f'[{time.time()-T0:5.1f}] bitti hareket ölçeği {vm:.4f}')
