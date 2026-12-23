"""v28 Büyücü takımının sesleri: CC0 kayıtlar, görüntünün anlarına kilitli katmanlar. python3 k28sfx.py <public/assets>"""
import os
exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'gvsfx27.py')).read().split('\nout = []')[0]); out = []
def crack(i, p=1.): return rt(f(pick('i_cold', i), 500, None), p)
def glass(i, p=1.6): return rt(f(pick('urnbreak', i), 900, None), p)
def rumble(d, up=1): n = int(d * SR); x = f(r.standard_normal(n), 30, 170); e = np.linspace(.05, 1, n) ** 2 if up else np.linspace(1, .1, n); return x / np.abs(x).max() * e
def sizzle(d): n = int(d * SR); x = f(r.standard_normal(n), 2500, 9000) * (r.random(n) > .985).astype(float); x = f(x, 1200, 8000); return x / (np.abs(x).max() + 1e-9) * np.linspace(1, 0, n)
for i in range(3):
    mix(f'k_ember_{i+1}', (rt(pick('c_fire', i), 1.05), 0, .7), (whoosh(.28, 400, 2400), 0, .35), wet=.12)
    mix(f'k_stick_{i+1}', (rt(pick('i_fire', i), 1.2), 0, .7), (sizzle(.7), .04, .5), (thud(80, .15), 0, .4), wet=.14)
    mix(f'k_ignite_{i+1}', (rt(pick('fireball', i), .85), 0, .9), (thud(44, .5), 0, .7), (rt(pick('firebolt', i), .7), .12, .5), (sizzle(1.3), .1, .4), wet=.22)
    # altı sıra buz: her sıra bir çatırtı, giderek kalın (görüntüde sıra arası 75 ms)
    mix(f'k_icerow_{i+1}', *[(crack(i + k, 1.35 - k * .11), k * .075, .35 + k * .1) for k in range(6)], *[(thud(74 - k * 6, .22), k * .075, .22 + k * .06) for k in range(6)], (rt(pick('frost', i), .8), .38, .5), wet=.24)
    mix(f'k_shatter_{i+1}', (glass(i, 1.7), 0, .9), (glass(i + 3, 2.2), .05, .5), (crack(i, .8), 0, .6), (thud(56, .35), 0, .7), (glass(i + 5, 2.7), .16, .3), wet=.26)
    mix(f'k_grip_{i+1}', (rt(pick('shroud', i), .8)[::-1], 0, .6), (rumble(.55), 0, .8), (thud(38, .6), .5, .6), wet=.4)
    mix(f'k_ash_{i+1}', (rt(pick('fireball', i), 1.1)[::-1][-9000:], 0, .5), (whoosh(.45, 160, 1500), .08, .8), (sizzle(1.1), .2, .5), (rt(pick('i_fire', i), .7), .2, .4), wet=.2)
    mix(f'k_blast_{i+1}', (rt(pick('smallboom', i), .8), 0, .9), (rt(pick('i_fire', i + 1), .55), .02, .6), (thud(36, .8), 0, .9), (rumble(1.1, 0), .05, .5), (sizzle(1.2), .3, .3), wet=.28)
    # düşen kaya: 0,8 sn boyunca yaklaşan uğultu
    mix(f'k_rockfall_{i+1}', (rumble(.82), 0, 1.), (whoosh(1.5, 120, 700)[:int(.82 * SR)], 0, .8), wet=.12, dur=.95)
    mix(f'k_rockhit_{i+1}', (rt(pick('meteor', i), .75), 0, .9), (thud(30, 1.1), 0, 1.), (rt(pick('slam', i), .75), 0, .7), *[(rt(pick('urnbreak', i + k), .55), .12 + k * .13, .3) for k in range(4)], (rumble(1.5, 0), .05, .6), wet=.3)
    mix(f'k_roll_{i+1}', (rumble(1.3, 0), 0, .8), *[(thud(50 + r.uniform(-8, 8), .2), k * .13 + r.uniform(0, .03), .5) for k in range(9)], *[(rt(pick('urnbreak', i + k), .45), k * .28, .22) for k in range(4)], wet=.18)
    mix(f'k_crumble_{i+1}', (rt(pick('smallboom', i + 2), .7), 0, .8), *[(rt(pick('urnbreak', i + k), .5 + .06 * k), .03 + k * .09, .5) for k in range(6)], (thud(40, .7), 0, .8), wet=.28)
m = f'{A}/snd/manifest.json'; L = json.load(open(m)); json.dump(sorted(set(L) | set(out)), open(m, 'w')); print(len(out))
