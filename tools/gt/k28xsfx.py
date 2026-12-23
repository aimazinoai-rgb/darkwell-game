"""v28: 10 sınıfın takım sesleri. Var olan CC0 kayıtlardan, görüntünün anlarına kilitli katmanlar. python3 k28xsfx.py <public/assets>"""
import os
exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'k28sfx.py')).read().split('\nfor i in range(3):')[0]); out = []
P = lambda k, i, p=1.: rt(pick(k, i), p)
def nz(d, a, b, e=1.): n = int(d * SR); x = f(r.standard_normal(n), a, b); return x / np.abs(x).max() * np.exp(-np.linspace(0, 6 * e, n))
def wet(i, p=.6, hi=1600): return rt(f(pick('hit', i), None, hi), p)          # etli, ıslak darbe
def squish(d=.4, n=9): B = np.zeros(int(d * SR) + 6000); [B.__setitem__(slice(q, q + 2600), B[q:q + 2600] + nz(2600 / SR, 200, 1400 + r.uniform(0, 1500), 1.2) * r.uniform(.3, 1)) for q in r.integers(0, int(d * SR), n)]; return B / np.abs(B).max()
def crackle(d, n, a=900, b=7000): B = np.zeros(int(d * SR) + 1200); [B.__setitem__(slice(q, q + 700), B[q:q + 700] + nz(700 / SR, a, b, 1.4) * r.uniform(.2, 1)) for q in r.integers(0, int(d * SR), n)]; return B / np.abs(B).max()
def bell(b=98, d=3.2): t = np.arange(int(d * SR)) / SR; x = sum(g * np.sin(2 * np.pi * b * m * t + r.uniform(0, 6)) * np.exp(-t * q) for m, g, q in ((.5, .6, .7), (1, 1, 1.), (1.19, .7, 1.4), (1.5, .45, 1.9), (2, .7, 2.3), (2.52, .35, 3.4), (3.01, .3, 4.5), (4.1, .22, 6.5), (5.4, .15, 9))); return x / np.abs(x).max()
def buzz(d): t = np.arange(int(d * SR)) / SR; x = sum(np.sign(np.sin(2 * np.pi * np.cumsum(r.uniform(150, 260) * (1 + .12 * np.sin(2 * np.pi * r.uniform(.8, 3) * t + r.uniform(0, 6)))) / SR)) * (.5 + .5 * np.sin(2 * np.pi * r.uniform(1, 4) * t + r.uniform(0, 6))) for _ in range(9)); x = f(x, 160, 3200); return x / np.abs(x).max() * np.sin(np.linspace(0, np.pi, len(t))) ** .5
def zapS(d): n = int(d * SR); x = f(r.standard_normal(n), 1200, 9000) * (np.sign(np.sin(2 * np.pi * 100 * np.arange(n) / SR + 3 * np.cumsum(r.standard_normal(n)) / 260)) * .5 + .5); return x / np.abs(x).max() * np.exp(-np.linspace(0, 5, n))
def wood(p=1., d=.22): t = np.arange(int(d * SR)) / SR; x = sum(g * np.sin(2 * np.pi * b * p * t) * np.exp(-t * q) for b, g, q in ((180, 1, 26), (410, .6, 38), (770, .4, 55))) + .4 * nz(d, 300, 2600, 2.4); return x / np.abs(x).max()
for i in range(3):
    m = lambda k, *L, **o: mix(f'k_{k}_{i+1}', *L, **o)
    # temel saldırılar: kısa, kuru
    m('rend', (whoosh(.22, 300, 1600), 0, .5), (P('hit', i, .9), .06, .8), (wet(i + 1, .7), .07, .7), (thud(70, .18), .06, .5), wet=.1)
    m('wet', (wet(i, .8), 0, .8), (squish(.3, 7), .02, .6), (thud(74, .16), 0, .35), wet=.12)
    m('bone', (whoosh(.2, 500, 2600), 0, .35), (P('hitbone', i, .9), .05, .8), (P('bonedie', i, 1.3)[:7000], .05, .35), wet=.14)
    m('seal', (P('hit', i, .8), 0, .6), (P('metal', i, .8), 0, .45), (bell(420, .7), .01, .22), wet=.2)
    m('palm', (whoosh(.16, 300, 1800), 0, .4), (P('hit', i, 1.05), .04, .9), (thud(96, .12), .04, .6), wet=.08)
    m('spark', (zapS(.3), 0, .8), (crackle(.3, 26, 2000, 9000), .02, .5), (thud(90, .12), 0, .35), wet=.14)
    m('seed', (whoosh(.18, 400, 2200), 0, .4), (wood(1.3, .14), .05, .7), (crackle(.2, 10, 500, 4000), .06, .35), wet=.12)
    m('glass', (glass(i, 1.5), 0, .8), (squish(.3, 6), .05, .5), wet=.14)
    # Barbar
    m('throw', *[(whoosh(.2, 260, 1500), k * .13, .7 - k * .14) for k in range(3)], (P('swing', i, .8), 0, .6), wet=.1)
    m('rip', (wet(i, .55), 0, .9), (squish(.4, 14), .03, .7), (P('metal', i, .7), 0, .25), (thud(52, .3), 0, .6), wet=.16)
    m('axeback', *[(whoosh(.16, 300, 1900), k * .09, .4 + k * .14) for k in range(2)], (P('metal', i + 1, .75), .2, .6), (wood(.8), .2, .5), wet=.12)
    m('rift', (P('slam', i, .7), 0, .9), (thud(32, .9), 0, 1.), (rumble(1.4, 0), .05, .8), *[(rt(pick('urnbreak', i + k), .5), .06 + k * .09, .35) for k in range(6)], wet=.28)
    m('charge', *[(thud(46, .24), k * .1, .7) for k in range(6)], (rumble(.7), 0, .5), (P('v_brute_atk', i, .75), 0, .5), (whoosh(.6, 100, 600), 0, .5), wet=.18)
    m('howl', (P('warcry', i, .8), 0, .9), (P('v_human_atk', i, .6), .05, .7), (P('roar', i, .85), .1, .45), (thud(36, 1.), .05, .6), wet=.4)
    # Avcı
    m('rope', (P('bark' if False else 'swing', i, 1.5), 0, .3), (P('arrow', i, .8), 0, .6), *[(nz(.09, 300, 1500, 1.6), .1 + k * .06, .5) for k in range(5)], (thud(88, .12), .4, .5), wet=.08)
    m('iron', *[(P('metal', i + k, 1.7 + .13 * k)[:6000], .02 + k * .05 + r.uniform(0, .02), .35) for k in range(8)], wet=.16)
    m('fuse', (sizzle(1.5), 0, .8), (P('i_fire', i, 1.6)[:7000], 0, .4), wet=.1)
    m('recall', *[(whoosh(.18, 700, 3600), k * .035, .4) for k in range(6)], *[(P('arrow', i + k, 1.1 + k * .08)[:6000], .1 + k * .04, .4) for k in range(5)], (wet(i, .8), 0, .6), wet=.14)
    m('thud', (thud(58, .28), 0, .9), (P('hit', i, .7), 0, .8), (wood(.7), .01, .3), wet=.12)
    # Veba
    m('flies', (buzz(1.7), 0, .8), wet=.12)
    m('vomit', (P('v_undead_atk', i, .7), 0, .6), (squish(.7, 26), .05, .9), (P('v_slime_atk', i, .8), .08, .6), wet=.18)
    m('wetbig', (wet(i, .45), 0, 1.), (squish(.7, 26), .03, .8), (thud(46, .4), 0, .7), (P('v_slime_die', i, .8), .05, .5), wet=.2)
    m('pop', (nz(.09, 150, 1800, 1.4), 0, .9), (squish(.35, 14), .02, .8), (thud(84, .16), 0, .6), wet=.12)
    m('chain', (whoosh(.3, 300, 1500), 0, .4), (chain(26, .6), .02, .7), (P('metal', i, .8), .18, .4), wet=.16)
    # Ölü çağıran
    m('hands', (rumble(.8), 0, .7), *[(P('urnbreak', i + k, .6), .05 + k * .07, .28) for k in range(5)], (P('v_undead_atk', i, .55), .15, .6), (P('v_undead_hurt', i + 1, .6), .4, .4), wet=.32)
    m('grave', (rumble(.6), 0, .7), (P('bonedie', i, .8)[::-1], .05, .5), (P('v_undead_atk', i, .7), .25, .7), (thud(44, .5), .1, .6), wet=.35)
    m('bonewall', *[(P('hitbone', i + k, .6 + k * .05), k * .05, .5) for k in range(6)], (thud(40, .6), .05, .9), (rumble(.7, 0), 0, .5), wet=.24)
    m('bonebreak', (P('bonedie', i, .7), 0, .9), *[(P('hitbone', i + k, .9 + k * .1), k * .03, .5) for k in range(6)], (thud(48, .4), 0, .8), (whoosh(.4, 500, 2600), .03, .5), wet=.22)
    m('meat', (rumble(1.2), 0, .6), (squish(1.1, 40), 0, .7), (P('v_undead_die', i, .55), .05, .6), *[(P('hitbone', i + k, .6), .15 + k * .17, .3) for k in range(5)], wet=.24)
    # Haçlı
    m('shield', (P('metal', i, .7), 0, .9), (bell(300, .8), 0, .3), (thud(70, .2), 0, .5), wet=.2)
    m('holy', (P('c_holy', i, .7), 0, .7), (bell(196, 2.2), .05, .35), (rumble(.6), 0, .4), wet=.45)
    m('hammer', (P('metal', i + 1, .5), 0, .8), (bell(130, 1.6), 0, .4), (thud(34, .9), 0, 1.), (P('slam', i, .8), 0, .8), (rumble(1., 0), .03, .5), wet=.3)
    # Keşiş
    m('kick', (P('hit', i, .75), 0, .9), (thud(62, .25), 0, .9), (nz(.05, 400, 3000), 0, .5), wet=.12)
    m('bell', (bell(74 + i * 2, 3.6), 0, 1.), (P('metal', i, .4), 0, .25), (thud(40, .7), 0, .7), wet=.42)
    m('gust', (whoosh(.7, 120, 1100), 0, 1.), (whoosh(.4, 600, 3600), .06, .4), (thud(50, .3), .04, .5), wet=.2)
    # Kan şövalyesi
    m('harvest', (squish(.6, 20), 0, .6), (P('c_blood', i, .7), 0, .7), (whoosh(.6, 200, 1400)[::-1], .05, .6), (thud(44, .6), .3, .8), (P('heart' if False else 'v_ghost_atk', i, .6), .1, .3), wet=.35)
    # Fırtına
    m('rod', (whoosh(.18, 500, 2600), 0, .4), (P('metal', i, .55), .16, .9), (thud(42, .5), .16, .9), (zapS(.6), .2, .5), wet=.22)
    m('wind', (whoosh(1.7, 90, 700), 0, 1.), (whoosh(1.4, 400, 2200), .2, .4), (rumble(1.4, 0), 0, .4), wet=.25)
    m('thunder', (zapS(.35), 0, .9), (nz(.12, 800, 9000, 1.2), 0, .8), (P('i_lightning', i, .8), 0, .6), (thud(34, 1.1), .02, 1.), (rumble(1.9, 0), .08, .9), wet=.34)
    # Druid
    m('roots', (rumble(.8), 0, .7), *[(wood(.5 + .08 * k, .25), .04 + k * .07, .5) for k in range(7)], (crackle(.9, 50, 300, 3600), .05, .6), wet=.2)
    m('wolf', (P('v_beast_atk', i, .85), 0, .8), (P('v_beast_atk', i + 1, 1.05), .16, .5), wet=.4)
    m('bear', (P('v_brute_atk', i, .62), 0, .8), (P('roar', i, .8), .03, .7), *[(thud(42, .3), .1 + k * .17, .8) for k in range(5)], wet=.3)
    m('tree', (rumble(.6), 0, .8), *[(wood(.4 + .07 * k, .3), .02 + k * .06, .6) for k in range(8)], (crackle(1.1, 70, 300, 4200), .05, .7), (thud(38, .7), .12, .9), wet=.24)
    # Simyacı
    m('foam', (nz(1.5, 1400, 8000, .5), 0, .5), (squish(1., 30), 0, .5), (crackle(1.3, 60, 1500, 7000), .1, .3), wet=.12)
    m('steam', (nz(1.6, 1800, 9500, .7), 0, .9), (thud(48, .5), 0, .8), (P('smallboom', i, 1.1), 0, .5), wet=.24)
    m('barrel', (wood(.6, .3), 0, .9), (thud(62, .25), 0, .8), (wood(.75, .2), .14, .4), wet=.12)
    m('gold', (bell(740, 1.4), 0, .4), (P('gold', i, .8), .02, .6), (P('c_holy', i, 1.2), 0, .35), (crackle(.6, 30, 3000, 9000), .1, .3), wet=.35)
    m('goldbreak', (P('metal', i, .9), 0, .7), *[(P('gold', i + k, .8 + k * .12), .03 + k * .07, .5) for k in range(5)], (thud(60, .3), 0, .7), wet=.2)
m = f'{A}/snd/manifest.json'; L = json.load(open(m)); json.dump(sorted(set(L) | set(out)), open(m, 'w')); print(len(out), 'ses')
