# v22 kendi efekt flipbook'larımız (ücretsiz, bize ait): alev (döngülü), patlama, duman — 8x8 kare, kare başına 128 px → public/assets/vfx/fb_*.png
# Kullanım: python3 tools/gt/flipbook.py   (numpy + Pillow)
import numpy as np
from PIL import Image

N, S = 8, 128  # 8x8 kare, 128 px
rng = np.random.default_rng(7)
P = rng.random((64, 64, 64)).astype(np.float32)  # 3B değer gürültüsü kafesi (periyodik)

def vnoise(x, y, z):
    xi, yi, zi = np.floor(x).astype(int), np.floor(y).astype(int), np.floor(z).astype(int)
    xf, yf, zf = x - xi, y - yi, z - zi
    u, v, w = [t * t * (3 - 2 * t) for t in (xf, yf, zf)]
    g = lambda a, b, c: P[(xi + a) & 63, (yi + b) & 63, (zi + c) & 63]
    x00 = g(0, 0, 0) * (1 - u) + g(1, 0, 0) * u; x10 = g(0, 1, 0) * (1 - u) + g(1, 1, 0) * u
    x01 = g(0, 0, 1) * (1 - u) + g(1, 0, 1) * u; x11 = g(0, 1, 1) * (1 - u) + g(1, 1, 1) * u
    return (x00 * (1 - v) + x10 * v) * (1 - w) + (x01 * (1 - v) + x11 * v) * w

def fbm(x, y, z, o=5):
    s, a, f = 0, .5, 1
    for _ in range(o): s += a * vnoise(x * f, y * f, z * f); a *= .5; f *= 2.03
    return s

def ramp(t, stops):  # renk geçişi: [(t, (r,g,b,a)), ...]
    t = np.clip(t, 0, 1); out = np.zeros(t.shape + (4,), np.float32)
    for (t0, c0), (t1, c1) in zip(stops, stops[1:]):
        m = (t >= t0) & (t <= t1); k = ((t - t0) / max(1e-6, t1 - t0))[..., None]
        out[m] = (np.array(c0) * (1 - k) + np.array(c1) * k)[m]
    return out

yy, xx = np.mgrid[0:S, 0:S].astype(np.float32) / S  # 0..1 (y aşağı)
FIRE = [(0, (0, 0, 0, 0)), (.18, (.35, .04, .01, .0)), (.32, (.75, .12, .02, .55)), (.5, (1, .38, .05, .9)), (.7, (1, .68, .2, 1)), (.88, (1, .9, .62, 1)), (1, (1, 1, .9, 1))]

def frame_fire(i):  # döngülü: zaman çember üzerinde (iki gürültü katmanı çapraz geçiş)
    t = i / (N * N); up = yy  # alt=1 (y aşağı)
    def layer(ph):
        q = fbm(xx * 4 + 3.1, yy * 4 + (t + ph) * 6, ph * 9 + 1.3, 4)
        return fbm(xx * 5 + q * 1.6, yy * 5 + (t + ph) * 8, ph * 7, 5)
    n = layer(0) * (1 - t) + layer(1) * t
    shape = np.clip(1 - np.abs(xx - .5) * (1.7 + (1 - up) * 1.6), 0, 1) * np.clip(up * 1.15, 0, 1) ** .55 * np.clip((1 - up) * 14, 0, 1)
    v = np.clip(n * 1.6 * shape + shape * .7 - .32, 0, 1) ** 1.05
    return ramp(v * 1.15, FIRE)

def frame_boom(i):  # 0..1 tek seferlik: parlak çekirdek → alev topu → dağılan duman
    t = i / (N * N - 1); r = np.hypot(xx - .5, yy - .5) * 2
    R = .25 + .7 * (1 - (1 - t) ** 3)
    n = fbm(xx * 5 + t * 2, yy * 5 - t * 3, t * 4 + 2, 5)
    body = np.clip((R - r) / R + (n - .5) * .9, 0, 1)
    heat = np.clip(body * (1.25 - t * 1.4), 0, 1)
    fire = ramp(heat, FIRE)
    sm = np.clip(body * 1.2 - .1, 0, 1) * np.clip((t - .25) * 2, 0, 1) * (1 - t) ** .5
    smoke = np.zeros_like(fire); smoke[..., :3] = (.09 + n[..., None] * .12); smoke[..., 3] = sm * .85
    a = fire[..., 3:4]; out = fire * a + smoke * (1 - a); out[..., 3] = np.maximum(fire[..., 3], smoke[..., 3]); return out

def frame_smoke(i):  # 0..1 kabaran, kıvrılan, sönen duman
    t = i / (N * N - 1); r = np.hypot(xx - .5, yy - .5 + t * .08) * 2
    R = .35 + .55 * (1 - (1 - t) ** 2)
    n = fbm(xx * 4 + fbm(xx * 3, yy * 3, t * 3, 3) * 1.5, yy * 4 + t * 2, t * 2.5 + 5, 5)
    d = np.clip((R - r) / R * 1.4 + (n - .5) * 1.3, 0, 1) * (1 - t) ** 1.2 * np.clip(t * 10, 0, 1)
    out = np.zeros((S, S, 4), np.float32); out[..., :3] = (.55 + n[..., None] * .45); out[..., 3] = d; return out

def sheet(fn, name):
    img = np.zeros((N * S, N * S, 4), np.float32)
    for i in range(N * N):
        r, c = divmod(i, N); img[r * S:(r + 1) * S, c * S:(c + 1) * S] = fn(i)
    Image.fromarray((np.clip(img, 0, 1) * 255).astype(np.uint8), 'RGBA').save(f'public/assets/vfx/fb_{name}.png', optimize=True)
    print(name, 'tamam')

for fn, name in ((frame_fire, 'fire'), (frame_boom, 'boom'), (frame_smoke, 'smoke')): sheet(fn, name)
