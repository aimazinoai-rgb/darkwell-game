# Gerçek gaz simülasyonuyla efekt şeridi (kendi çözücümüz: advection + kaldırma + girdap + DCT basınç; ışın yürüyüşüyle çizim). CC0, kendi üretimimiz.
# python gaz28.py <tür> <çıktı> [ızgara] [kare px]  →  <tür>.webp: 6×6 kare; sol yarı ön-çarpımlı renk, sağ yarı saydamlık
import sys, os, math, numpy as np, numba as nb
from scipy.fft import dctn, idctn
from PIL import Image
kind, out = sys.argv[1], sys.argv[2]; R = int(sys.argv[3]) if len(sys.argv) > 3 else 96; PX = int(sys.argv[4]) if len(sys.argv) > 4 else 192; os.makedirs(out, exist_ok=True)
K = { # boy: ızgara oranı (x,y,z); sub: kare başına adım; warm: ön adım; cam: eğim (0 = yandan, 90 = tepeden)
  'patlama': dict(boy=(1, 1, 1), sub=2, warm=1, kal=.55, sog=.962, sis=.988, vort=22, cam=38, z0=.02, amb=(.007, .0055, .0045), alb=(.040, .031, .025), kes=60, em=3.4),
  'alev':    dict(boy=(.7, .7, 1), sub=1, warm=46, kal=2.7, sog=.905, sis=.9, vort=15, cam=24, z0=0, amb=(.03, .026, .024), alb=(.12, .10, .09), kes=16, em=3.2),
  'toz':     dict(boy=(1, 1, .5), sub=2, warm=1, kal=-.25, sog=1, sis=.965, vort=16, cam=42, z0=0, amb=(.07, .058, .046), alb=(.30, .25, .20), kes=26, em=0),
  'buzsis':  dict(boy=(1, 1, .5), sub=2, warm=1, kal=-.5, sog=1, sis=.962, vort=13, cam=42, z0=0, amb=(.22, .30, .38), alb=(.62, .76, .88), kes=18, em=0),
  'duman':   dict(boy=(.62, .62, 1), sub=2, warm=30, kal=1.5, sog=.985, sis=.982, vort=8, cam=24, z0=0, amb=(.012, .010, .009), alb=(.055, .047, .042), kes=30, em=0) }[kind]
NF = 36; X, Y, Z = [int(R * b) for b in K['boy']]; rng = np.random.RandomState(11); dt = .62
g = np.stack(np.meshgrid(np.arange(X), np.arange(Y), np.arange(Z), indexing='ij')).astype(np.float32)
@nb.njit(parallel=True, fastmath=True, cache=True)
def adv(f, u, v, w, s):
    X, Y, Z = f.shape; o = np.empty_like(f)
    for i in nb.prange(X):
        for j in range(Y):
            for k in range(Z):
                x = min(max(i - s * u[i, j, k], 0), X - 1.001); y = min(max(j - s * v[i, j, k], 0), Y - 1.001); z = min(max(k - s * w[i, j, k], 0), Z - 1.001); a = int(x); b = int(y); c = int(z); x -= a; y -= b; z -= c
                o[i, j, k] = ((f[a, b, c] * (1 - x) + f[a + 1, b, c] * x) * (1 - y) + (f[a, b + 1, c] * (1 - x) + f[a + 1, b + 1, c] * x) * y) * (1 - z) + ((f[a, b, c + 1] * (1 - x) + f[a + 1, b, c + 1] * x) * (1 - y) + (f[a, b + 1, c + 1] * (1 - x) + f[a + 1, b + 1, c + 1] * x) * y) * z
    return o
def mac(f, V, s): # keskin taşıma (MacCormack, sınırlı)
    a = adv(f, *V, s); b = adv(a, *V, -s); r = a + .5 * (f - b); lo = np.minimum(a, f.min()); return np.clip(r, 0 if f.min() >= 0 else -1e9, max(f.max(), 1e-6)) if f.min() >= 0 else r
def noise(n, oc=3, seed=0): # yumuşak 3B gürültü
    r = np.random.RandomState(seed); from scipy.ndimage import zoom; o = np.zeros((X, Y, Z), np.float32); A = 1
    for q in range(oc): m = n * 2 ** q; s = r.rand(*[max(2, int(m * d / R) + 2) for d in (X, Y, Z)]).astype(np.float32); o += A * zoom(s, [X / s.shape[0], Y / s.shape[1], Z / s.shape[2]], order=1)[:X, :Y, :Z]; A *= .55
    return (o - o.min()) / (o.max() - o.min())
lam = [2 * np.cos(np.pi * np.arange(n) / n) - 2 for n in (X, Y, Z)]; L = lam[0][:, None, None] + lam[1][None, :, None] + lam[2][None, None, :]; L[0, 0, 0] = 1
def proj(V):
    d = np.zeros((X, Y, Z), np.float32); d[:-1] += V[0][1:]; d[1:] -= V[0][:-1]; d[:, :-1] += V[1][:, 1:]; d[:, 1:] -= V[1][:, :-1]; d[..., :-1] += V[2][..., 1:]; d[..., 1:] -= V[2][..., :-1]; d *= .5
    p = dctn(d - EXP, type=2, workers=4); p /= L; p[0, 0, 0] = 0; p = idctn(p, type=2, workers=4).astype(np.float32)
    for a in range(3): V[a] -= np.gradient(p, axis=a).astype(np.float32)
    V[2][..., 0] = np.maximum(V[2][..., 0], 0); return V
cx, cy = X / 2, Y / 2; r2 = np.hypot(g[0] - cx, g[1] - cy); N1 = noise(7, 3, 1); N2 = noise(12, 3, 2); V = [np.zeros((X, Y, Z), np.float32) for _ in range(3)]; D = np.zeros((X, Y, Z), np.float32); T = D.copy(); EXP = D.copy(); ang = np.arctan2(g[1] - cy, g[0] - cx)
if kind == 'patlama': # dokuz ayrı lob: her biri kendi yönüne fırlar → tek mantar değil, parçalı top
    for i in range(12):
        a = i * 2.399 + rng.uniform(-.3, .3); e = rng.uniform(.05, 1.35); d = (math.cos(a) * math.cos(e), math.sin(a) * math.cos(e), math.sin(e)); o = R * .055; rr = R * rng.uniform(.045, .085); q = np.sqrt((g[0] - cx - d[0] * o) ** 2 + (g[1] - cy - d[1] * o) ** 2 + (g[2] - R * .07 - d[2] * o) ** 2); S = np.clip((rr * (.6 + .8 * N2) - q) / 2 + .5, 0, 1); T[:] = np.maximum(T, S * rng.uniform(.85, 1.25)); D[:] = np.maximum(D, S * .7); P = R * .15 * rng.uniform(.55, 1.5)
        for c in range(3): V[c] += S * d[c] * P
TN = [noise(9, 3, 20 + i) for i in range(6)] if kind == 'patlama' else None
W0 = np.clip(noise(16, 4, 40) * 2.4 - .7, 0, 1).astype(np.float32); WN = W0.copy()
SP = np.clip(np.minimum.reduce([g[0], X - 1 - g[0], g[1], Y - 1 - g[1], Z - 1 - g[2]]) / 7, 0, 1) ** .5 # kenarda sönüm: duvardan geri tepme ve çizgi olmaz
if kind in ('toz', 'buzsis'):
    n = np.interp(ang, np.linspace(-np.pi, np.pi, 33), np.r_[(q := rng.uniform(.3, 1.9, 32)), q[0]]).astype(np.float32); rr = r2 / (R * .17 * (.45 + .75 * N1)); S = np.clip((1.15 - rr) * 3, 0, 1) * np.clip(1 - g[2] / (R * .10 * (.2 + 1.6 * N2)), 0, 1); D[:] = S * (.5 + N2); F = S * R * (.13 if kind == 'toz' else .11) * n * np.clip(r2 / (R * .11), 0, 1.25); V[0] += F * np.cos(ang); V[1] += F * np.sin(ang); V[2] += S * R * .035 * N1 * n
def step(t):
    global D, T, V, WN
    if kind in ('alev', 'duman'):
        a = t * .21; q = np.sqrt(((g[0] - cx - R * .02 * math.sin(a * 2.1)) / 1) ** 2 + ((g[1] - cy - R * .02 * math.cos(a * 1.7)) / 1) ** 2 + ((g[2] - R * .05) * (2.1 if kind == 'alev' else .9)) ** 2); nn = np.roll(N1, int(t * 2.3), axis=2); S = np.clip((R * ((.13 if kind == 'alev' else .105) + .08 * nn) - q) / 2 + .5, 0, 1); T = np.maximum(T, S * (1.15 if kind == 'alev' else .8)); D = np.maximum(D, S * (.35 if kind == 'alev' else .9))
        V[0] += S * (np.roll(N2, int(t * 3), axis=1) - .5) * R * .020; V[1] += S * (np.roll(N1, int(t * 3), axis=0) - .5) * R * .020
    EXP[:] = 0
    if kind == 'patlama' and t < 12:
        EXP[:] = np.clip(T - .25, 0, 1) * .55 * np.clip(TN[t % 3] * 2.2 - .75, 0, 1.4) * (1 - t / 12)
        for c in range(3): V[c] += np.clip(T, 0, 1) * (TN[(t + c) % 3 + 3 * (c == 2)] - .5) * R * .085 * (1 - t / 14)
    V[2] += dt * K['kal'] * (T if K['em'] or kind == 'duman' else D) * R / 96 * .55
    if K['vort']:
        gx = [np.gradient(c) for c in V]; wx = gx[2][1] - gx[1][2]; wy = gx[0][2] - gx[2][0]; wz = gx[1][0] - gx[0][1]; m = np.sqrt(wx ** 2 + wy ** 2 + wz ** 2); G = np.gradient(m); l = np.sqrt(G[0] ** 2 + G[1] ** 2 + G[2] ** 2) + 1e-4; G = [c / l for c in G]; e = K['vort'] * .055 * dt * np.clip(D + T, 0, 1)
        V[0] += e * (G[1] * wz - G[2] * wy); V[1] += e * (G[2] * wx - G[0] * wz); V[2] += e * (G[0] * wy - G[1] * wx)
    V = proj([c.astype(np.float32) for c in V]); V = [adv(c, *V, dt) * .992 * SP for c in V]; s = dt
    WN = np.clip(mac(WN, V, s), 0, 1).astype(np.float32); WN += (np.roll(W0, t * 3, axis=2) - WN) * (.10 if kind in ('alev', 'duman') else .0)
    T = np.clip(mac(T, V, s), 0, 1.3) * K['sog'] - (.0035 if K['em'] else 0); T = np.maximum(T, 0).astype(np.float32); D = np.clip(mac(D, V, s), 0, 2) * K['sis']
    if kind == 'patlama': D = np.minimum(D + np.clip(.55 - np.abs(T - .42) * 3, 0, 1) * .05, 1.6) # soğuyan alev is olur
    k = .82 + .18 * SP; D = (D * k).astype(np.float32); T = (T * k).astype(np.float32)
@nb.njit(parallel=True, fastmath=True, cache=True)
def sweep(D, T, X, Y, Z, W, PX, ct, st, z0, kes, dep):
    # güneş yolu: yukarıdan hafif eğik geçirgenlik
    S = np.empty_like(D)
    for i in nb.prange(X):
        for j in range(Y):
            a = 0.
            for k in range(Z - 1, -1, -1): a += D[i, j, k]; S[i, j, k] = a
    im = np.zeros((PX, PX, 5), np.float32); n = dep
    for py in nb.prange(PX):
        for px in range(PX):
            u = ((px + .5) / PX - .5) * W; v = (.5 - (py + .5) / PX) * W; tr = 1.; r = 0.; gg = 0.; b = 0.; l1 = 0.
            for q in range(n):
                s = (q - n / 2) # derinlik
                x = X / 2 + u; y = Y / 2 + v * st + s * ct; z = Z * z0 + v * ct - s * st
                z += W * .36 if z0 < 1 else 0
                if x < 0 or y < 0 or z < 0 or x > X - 1.01 or y > Y - 1.01 or z > Z - 1.01: continue
                a = int(x); c = int(y); e = int(z); fx = x - a; fy = y - c; fz = z - e
                def_ = 0.; t_ = 0.; s_ = 0.
                for ii in (0, 1):
                    for jj in (0, 1):
                        for kk in (0, 1):
                            w = (fx if ii else 1 - fx) * (fy if jj else 1 - fy) * (fz if kk else 1 - fz); def_ += w * D[a + ii, c + jj, e + kk]; t_ += w * T[a + ii, c + jj, e + kk]; s_ += w * S[a + ii, c + jj, e + kk]
                if def_ < .004 and t_ < .03: continue
                al = 1 - math.exp(-def_ * kes / X); li = math.exp(-s_ * kes / X * .55); l1 += tr * al * li; r += tr * al # 0: ışıklı madde, 1: madde
                h = max(0., t_ - .10); gg += tr * h * h * (1.6 / X) * 60; b += tr * h * h * h * (1.6 / X) * 60; tr *= 1 - al
            im[py, px, 0] = l1; im[py, px, 1] = r; im[py, px, 2] = gg; im[py, px, 3] = b; im[py, px, 4] = 1 - tr
    return im
def draw():
    t = math.radians(K['cam']); W = {'patlama': .92, 'alev': 1.02, 'toz': 1.0, 'buzsis': 1.0, 'duman': 1.02}[kind] * R; im = sweep((D * (.35 + 1.3 * WN)).astype(np.float32), (T * (.55 + .6 * WN)).astype(np.float32) if K['em'] else T, X, Y, Z, W, PX, math.cos(t), math.sin(t), K['z0'], K['kes'], int(R * 1.7)); lit, mat, h2, h3, a = [im[..., i] for i in range(5)]; c = np.stack([lit * K['alb'][i] * 1.5 + mat * K['amb'][i] for i in range(3)], -1)
    if K['em']: # kara cisim: koyu kırmızı → turuncu → açık sarı (beyaza kaçmaz, pembe yok)
        e = 1 - np.exp(-h2 * K['em'] * .55); k = np.clip(h3 / np.maximum(h2, 1e-4), 0, 1); s = [0, .22, .42, .62, .82, 1]; ramp = [(.10, .012, .002), (.55, .055, .008), (.95, .20, .025), (1, .42, .08), (1, .66, .24), (1, .86, .55)]; c += e[..., None] * np.stack([np.interp(k * (.98 if kind == 'patlama' else .92), s, [q[i] for q in ramp]) for i in range(3)], -1)
    return np.clip(c, 0, 1), np.clip(a, 0, 1)
SH = np.zeros((6 * PX, 12 * PX, 3), np.uint8); t = 0
for _ in range(K['warm']): step(t); t += 1
F = []
for i in range(NF + (6 if kind in ('alev', 'duman') else 0)):
    F.append(draw())
    for _ in range(K['sub']): step(t); t += 1
if len(F) > NF: # döngü: son altı kare başa harmanlanır
    for i in range(6): k = i / 6; F[i] = tuple(F[i][q] * k + F[NF + i][q] * (1 - k) for q in (0, 1))
edge = np.clip(np.minimum.reduce([np.arange(PX), np.arange(PX)[::-1]]) / (PX * .06), 0, 1); E = np.minimum.outer(edge, edge)
if kind in ('alev', 'duman'): E = E * np.clip(np.arange(PX) / (PX * .34), 0, 1)[:, None] ** 1.3
for i in range(NF):
    c, a = F[i]; f = 1.
    if kind not in ('alev', 'duman'): f = min(1, (NF - 1 - i) / 9)
    y, x = i // 6 * PX, i % 6 * PX; SH[y:y + PX, x:x + PX] = (np.clip(c * (E * f)[..., None], 0, 1) ** (1 / 2.2) * 255); SH[y:y + PX, x + 6 * PX:x + 7 * PX] = (a * E * f * 255)[..., None]
Image.fromarray(SH).save(f'{out}/{kind}.webp', quality=90, method=5); print(kind, 'yazıldı', D.max(), T.max())
