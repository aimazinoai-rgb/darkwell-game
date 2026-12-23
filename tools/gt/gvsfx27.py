"""Gorvan'a özgü sesler: oyundaki CC0 örnekleri kat kat bindirip kalınlaştırır. python3 gvsfx27.py <public/assets>"""
import numpy as np, subprocess, sys, glob, json
from scipy.signal import butter, sosfilt, fftconvolve
A = sys.argv[1]; SR = 44100; r = np.random.default_rng(9)
def f(x, lo, hi=None): return sosfilt(butter(2, [lo, hi] if hi and lo else (hi or lo), 'band' if hi and lo else ('low' if hi else 'high'), fs=SR, output='sos'), x)
def dec(p): return np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', p, '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True).stdout, np.float32).astype(float)
def pick(k, i): L = sorted(glob.glob(f'{A}/snd/{k}_*.ogg')); return dec(L[i % len(L)])
def rt(s, k): s = np.interp(np.arange(0, len(s) - 1, k), np.arange(len(s)), s); return s / (np.abs(s).max() + 1e-9)
ir = r.standard_normal(int(SR * 1.5)) * np.exp(-np.linspace(0, 8, int(SR * 1.5))); ir = f(ir, 100, 3000); ir /= np.sqrt((ir ** 2).sum())
def mix(n, *L, wet=.22, dur=None):
    N = int(max(t * SR + len(s) for s, t, g in L)) + SR; B = np.zeros(N)
    for s, t, g in L: i = int(t * SR); B[i:i + len(s)] += s * g
    B = B * (1 - wet) + fftconvolve(B, ir)[:N] * wet * 1.5; B = np.tanh(B * 1.5); e = np.where(np.abs(B) > .006)[0]; B = B[:min(N, (e[-1] if len(e) else N - 1) + 1)]
    if dur: B = B[:int(dur * SR)]
    B[-2000:] *= np.linspace(1, 0, 2000); B = B / np.abs(B).max() * .89; subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', '-c:a', 'libvorbis', '-q:a', '5', f'{A}/snd/{n}.ogg'], input=B.astype(np.float32).tobytes(), check=True); out.append(n + '.ogg')
def thud(b=46, d=.5): t = np.arange(int(d * SR)) / SR; return np.sin(2 * np.pi * (b * t + 34 * (1 - np.exp(-t * 26)) / 26 * 3)) * np.exp(-t * 7)
def whoosh(d=.45, a=180, b=900): n = int(d * SR); e = np.sin(np.linspace(0, np.pi, n)) ** 2; x = r.standard_normal(n); return (f(x, a, b) * e + f(x, 60, 220) * e * .8) * 2.2
def chain(n, d): B = np.zeros(int(d * SR) + 9000); [B.__setitem__(slice(i, i + 9000), B[i:i + 9000] + r.uniform(.3, 1) * sum(np.sin(2 * np.pi * b * m * np.arange(9000) / SR) * np.exp(-np.arange(9000) / SR * q) for m, q in ((1, 30), (1.5, 45), (2.4, 60)))) for i, b in ((int(k / n * d * SR), r.uniform(1100, 2300)) for k in range(n))]; return B / np.abs(B).max()
out = []
for i in range(3):
    mix(f'gv_chop_{i+1}', (whoosh(.42, 140, 700 + i * 90), 0, .8), (rt(pick('slam', i), .72), .3, .9), (thud(42 + i * 3), .3, .9), (rt(pick('metal', i + 2), .55), .31, .35), (rt(pick('hit', i), .7), .33, .4))
    mix(f'gv_hook_{i+1}', (whoosh(.5, 300, 1500), 0, .7), (chain(22 + i * 3, .75), .05, .5), (rt(pick('metal', i), .7), .62, .5), (thud(60, .25), .62, .4))
    mix(f'gv_eat_{i+1}', *[(rt(f(pick('hit', i * 3 + k), None, 1500), .6 + .06 * k), k * .34 + r.uniform(0, .07), .7) for k in range(5)], *[(rt(pick('bonedie', i + k), .75)[:9000], .2 + k * .8, .3) for k in range(2)], (rt(pick('v_brute_hurt', i), .55), .5, .25), wet=.12)
    mix(f'gv_growl_{i+1}', (rt(pick('roar', i), .62), 0, .9), (rt(pick('v_brute_atk', i), .5), .04, .6), (thud(38, .9), .05, .35), wet=.35)
    mix(f'gv_step_{i+1}', (thud(40 + i * 4, .4), 0, .9), (rt(f(pick('step', i), None, 1800), .6), 0, .5), (chain(4, .2), .03, .06), wet=.15)
    mix(f'gv_charge_{i+1}', (rt(pick('v_brute_atk', i + 1), .58), 0, .8), *[(thud(44, .3), .12 + k * .17, .6) for k in range(6)], (whoosh(1.1, 90, 420), .1, .5), wet=.25)
mix('gv_wheel_1', *[(chain(26, 1.1), k * 1.1, .28) for k in range(3)], (whoosh(3.3, 60, 260), 0, .9), *[(whoosh(.55, 500, 2600), k * .55, .22) for k in range(6)], (rt(pick('i_fire', 1), .6), .1, .5), wet=.25)
m = f'{A}/snd/manifest.json'; L = json.load(open(m)); json.dump(sorted(set(L) | set(out)), open(m, 'w')); print(len(out))
