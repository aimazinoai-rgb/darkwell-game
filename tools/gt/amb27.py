"""Mahzen ortam sesleri (kendi üretimimiz + oyundaki CC0 örnekler): amb_cellar1/2 (damla, tahta, aşağıdan satır), amb_hall (ocak, çıtırtı, zincir).
python3 amb27.py <public/assets> — kesintisiz döngü, 80 sn"""
import numpy as np, subprocess, sys, glob, os
from scipy.signal import butter, sosfilt, fftconvolve
A = sys.argv[1]; SR = 44100; L = 80 * SR; r = np.random.default_rng(27)
def f(x, lo, hi=None, o=2): return sosfilt(butter(o, [lo, hi] if hi and lo else (hi or lo), 'band' if hi and lo else ('low' if hi else 'high'), fs=SR, output='sos'), x)
def dec(p): return np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', p, '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True).stdout, np.float32).astype(float)
def noise(n=L): # döngü başı/sonu çapraz geçişli
    x = r.standard_normal(n + SR); k = np.linspace(0, 1, SR); x[:SR] = x[:SR] * np.sqrt(k) + x[n:] * np.sqrt(1 - k); return x[:n]
ir = r.standard_normal(int(SR * 2.6)) * np.exp(-np.linspace(0, 7, int(SR * 2.6))); ir = f(ir, 120, 2600); ir /= np.sqrt((ir ** 2).sum())
def put(B, s, t, pan=0., g=1., rate=1., wet=0.):
    if rate != 1: s = np.interp(np.arange(0, len(s) - 1, rate), np.arange(len(s)), s)
    s = s / (np.abs(s).max() + 1e-9) * g
    if wet: s = np.concatenate((s, np.zeros(len(ir) - 1))) * (1 - wet) + fftconvolve(s, ir) * wet * 1.6
    i = (int(t * SR) + np.arange(len(s))) % L; np.add.at(B[0], i, s * np.sqrt((1 - pan) / 2)); np.add.at(B[1], i, s * np.sqrt((1 + pan) / 2))
def bank(*n): return [dec(p) for k in n for p in sorted(glob.glob(f'{A}/snd/{k}_*.ogg'))[:6]]
def drip(): n = int(.09 * SR); t = np.arange(n) / SR; b = r.uniform(900, 1900); return np.sin(2 * np.pi * (b * t + 2600 * t * t)) * np.exp(-t * 55)
def creak(): # yapış-kay: sıklığı değişen darbeler + tahta tınısı
    n = int(r.uniform(.7, 1.8) * SR); x = np.zeros(n); t = 0; b = r.uniform(26, 60)
    while t < n: x[int(t)] = r.uniform(.5, 1); t += SR / (b * (1 + .5 * np.sin(t / n * 3.1)) * r.uniform(.9, 1.1))
    return (f(x, 260, 420) + .6 * f(x, 700, 900) + .3 * f(x, 1500, 1900)) * np.sin(np.linspace(0, np.pi, n)) ** .6
def chain(): # halka şıngırtısı
    n = int(1.4 * SR); x = np.zeros(n)
    for _ in range(r.integers(5, 12)):
        i = int(abs(r.normal(.25, .3)) * SR) % (n - 9000); t = np.arange(9000) / SR; b = r.uniform(1500, 3300); x[i:i + 9000] += r.uniform(.2, 1) * sum(np.sin(2 * np.pi * b * m * t) * np.exp(-t * d) for m, d in ((1, 28), (1.51, 40), (2.37, 55)))
    return x
def base(lo, hi, g): return np.stack([f(noise(), lo, hi) * g, f(noise(), lo, hi) * g])
def save(n, B, lufs):
    B = np.tanh(B * 1.1); subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '2', '-i', '-', '-af', f'volume={lufs - 20 * np.log10(np.sqrt((B ** 2).mean()) + 1e-9):.1f}dB,alimiter=limit=.9', '-c:a', 'libvorbis', '-q:a', '4', f'{A}/music/{n}.ogg'], input=B.T.astype(np.float32).tobytes(), check=True); print(n)
chop, moan = bank('slam'), bank('hit')
for fl in (1, 2): # 1. ve 2. kat: kasap aşağıda doğruyor, indikçe yaklaşıyor
    B = base(30, 110, .5) + base(180, 520, .05) * (1 + .5 * np.sin(np.linspace(0, 6 * np.pi, L)))
    for _ in range(46): put(B, drip(), r.uniform(0, 80), r.uniform(-.8, .8), r.uniform(.04, .14), 1, .55)
    for _ in range(9): put(B, creak(), r.uniform(0, 80), r.uniform(-.7, .7), r.uniform(.05, .13), 1, .5)
    for t0 in (9, 31, 58): # üçlü satır vuruşu, duvar ardından
        for k in range(r.integers(3, 6)): s = f(chop[r.integers(len(chop))][:SR], None, 260 if fl == 1 else 620); put(B, s, t0 + k * r.uniform(.8, .95), .2, .3 if fl == 1 else .5, .8, .6)
    if fl == 2:
        for _ in range(5): put(B, chain(), r.uniform(0, 80), r.uniform(-.8, .8), .07, .8, .6)
    save(f'amb_cellar{fl}', B, -27)
B = base(35, 140, .7) + base(200, 900, .10) # salon: ocak uğultusu
g = 1 + .35 * f(noise(), None, .8) / .004 * .02; B *= g
for _ in range(620): # çıtırtı
    n = r.integers(80, 900); s = r.standard_normal(n) * np.exp(-np.linspace(0, 7, n)); put(B, f(s, r.uniform(700, 2500), r.uniform(4000, 9000)), r.uniform(0, 80), float(np.clip(r.normal(0, .25), -.9, .9)), r.exponential(.07), 1, .12)
for _ in range(16): put(B, chain(), r.uniform(0, 80), r.uniform(-.9, .9), r.uniform(.05, .12), r.uniform(.6, .85), .5)
for _ in range(9): put(B, creak(), r.uniform(0, 80), r.uniform(-.8, .8), r.uniform(.05, .1), .75, .5)
for _ in range(10): put(B, f(moan[r.integers(len(moan))][:SR], None, 900), r.uniform(0, 80), r.uniform(-.5, .5), .1, .6, .5) # damlayan yağ, et
save('amb_hall', B, -25)
