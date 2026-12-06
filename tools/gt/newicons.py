# v13 yeni sınıf beceri ikonları: en yakın mevcut ikondan renk tonu kaydırılarak (Pillow)
import sys, os
from PIL import Image, ImageOps
D = 'public/assets/skillicons/'
M = {  # yeni: (kaynak, ton kaydırma derece)
 'soulfire': ('fireball', 120), 'bonescythe': ('cleave', 70), 'deathnova': ('pestilence', 40), 'bonearmor': ('icearmor', 60), 'dreadwalk': ('shadowstep', 100), 'golem': ('summon' if os.path.exists(D+'summon.png') else 'quake', 60), 'cursedland': ('cloud', 30), 'soulharvest': ('souldrain', 20), 'armyofdead': ('blackplague', 60),
 'punish': ('bash', 40), 'sacredfire': ('firebolt', 30), 'spinshield': ('shieldbash', 30), 'shieldglare': ('manashield', 180), 'fallingsword': ('leap', 30), 'consecrate': ('warcry', 30), 'condemn': ('quake', 40), 'sweep': ('whirl', 30), 'warhorse': ('vault', 40), 'holyaura': ('battlerage', 40), 'angels': ('shroud', 150), 'heavenfury': ('lightning', 30),
 'fists': ('bash', 180), 'deadlyreach': ('quickshot', 40), 'waveoflight': ('quake', 60), 'cyclone': ('whirl', 180), 'dashingstrike': ('vault', 180), 'sevensided': ('rend', 120), 'mantra': ('battlerage', 120), 'sanctuary': ('manashield', 40), 'palm': ('hota', 160), 'allies': ('shadowstep', 200), 'heavenfist': ('meteor', 40),
 'bloodslash': ('rend', 0), 'bloodlance': ('bonespear', 330), 'batswarm': ('multishot', 320), 'bloodbath': ('bloodnova', 20), 'crimson': ('battlerage', 340), 'bloodleap': ('leap', 340), 'feast': ('souldrain', 300), 'bloodpool': ('cloud', 270), 'bats': ('fanknives', 320), 'bloodmoon': ('firestorm', 330), 'sanguine': ('corpse', 300),
 'wavecut': ('cleave', 200), 'squall': ('iceshard', 20), 'flurry': ('whirl', 200), 'tempestrush': ('vault', 200), 'monsoon': ('rain', 180), 'whirlpool': ('frostnova', 20), 'stormspirits': ('chainlight', 40), 'seaborne': ('mantra' if False else 'battlerage', 200), 'thunderclap': ('lightning', 0), 'typhoon': ('blizzard', 30), 'tidal': ('multishot', 190),
 'thornlash': ('poisonarrow', 20), 'stonefist': ('bash', 60), 'earthspike': ('seismic', 20), 'entangle': ('graspgrave', 60), 'barkskin': ('icearmor', 270), 'rejuv': ('shroud', 60), 'grizzly': ('warcry', 70), 'tornado': ('whirl', 90), 'lavaburst': ('meteor', 0), 'cataclysm': ('quake', 100),
}
def hue(im, deg):
  im = im.convert('RGBA'); a = im.getchannel('A'); h, s, v = im.convert('RGB').convert('HSV').split()
  h = h.point(lambda x: (x + int(deg / 360 * 255)) % 256); out = Image.merge('HSV', (h, s, v)).convert('RGB').convert('RGBA'); out.putalpha(a); return out
def pas(k): return k.startswith(('p_', 'k_'))
src_p = {'n': 'p_power', 'c': 'p_ironskin', 'm': 'p_agile', 'b': 'p_bloodthirst', 't': 'p_haste', 'd': 'p_vigor'}
for k, (src, d) in M.items():
  if not os.path.exists(D + src + '.png'): src = 'quake'
  hue(Image.open(D + src + '.png'), d).save(D + k + '.png')
import re
for cls, base in src_p.items():
  for i in range(1, 7): b = base if os.path.exists(D + base + '.png') else 'p_power'; hue(Image.open(D + b + '.png'), i * 50).save(D + f'p_{cls}{i}.png')
  for i, kb in ((1, 'k_juggernaut'), (2, 'k_glass')): b = kb if os.path.exists(D + kb + '.png') else 'k_glass'; hue(Image.open(D + b + '.png'), 60 * i + 30).save(D + f'k_{cls}{i}.png')
print('ok', len(os.listdir(D)))
for k, (s, d) in {'ancients': ('warcry', 40), 'wolves': ('fanknives', 60), 'skeletons': ('graspgrave', 100)}.items(): hue(Image.open(D + s + '.png'), d).save(D + k + '.png')
