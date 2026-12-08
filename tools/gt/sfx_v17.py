# v17 ses yenileme (Emre Bey: "sesler alakasız, atmosfer yok, yaratık sesleri kötü"):
#  1) Canavar sesleri modele göre: Unvanquished canavarlarının kendi sesleri (dretch/mantis/marauder/dragoon/tyrant) → v_unv0..4
#  2) Element atış/isabet sesleri YAPAY KATMANSIZ (v16'daki sentez gürültü/bas kaldırıldı): yalnız kayıt + eşitleme
#  3) Bölge ortam sesleri (atmosfer): bataklık, buz, mahzen, lav, ova, kasaba
# Kaynaklar: Unvanquished res-legacy (CC-BY-SA), 0 A.D. (CC-BY-SA 3.0), Battle for Wesnoth (GPL-2), Flare (CC-BY-SA 3.0), Freedoom (BSD-3)
# Kullanım: python3 tools/gt/sfx_v17.py <unv res-legacy> <0ad audio> <wesnoth sounds> <flare soundfx> <freedoom sounds>
import glob, json, os, subprocess, sys

U, A, W, F, D = [p.rstrip('/') for p in sys.argv[1:6]]
OUT, MUS = 'public/assets/snd', 'public/assets/music'
ex = lambda *ps: [p for p in ps if os.path.isfile(p)]

def ff(args):
  r = subprocess.run(['ffmpeg', '-v', 'error', '-y', *args], capture_output=True, text=True)
  if r.returncode: print('HATA', r.stderr[:240])
  return not r.returncode

def one(src, out, af, lufs):
  return ff(['-i', src, '-ac', '1', '-ar', '44100', '-af', f'silenceremove=start_periods=1:start_threshold=-48dB,{af},loudnorm=I={lufs}:TP=-2:LRA=10', '-c:a', 'libvorbis', '-q:a', '5', out])

def group(name, srcs, af, lufs, maxn=8):
  for f in glob.glob(f'{OUT}/{name}_[0-9]*.ogg'): os.remove(f)
  n = 0
  for s in srcs[:maxn]:
    if one(s, f'{OUT}/{name}_{n + 1}.ogg', af, lufs): n += 1
  print(name, n); return n

# 1) canavar sesleri — model başına (Unvanquished level0..4)
L = lambda lv, pat: sorted(glob.glob(f'{U}/sound/player/level{lv}/{pat}.flac'))
VA = 'highpass=f=70,atrim=0:2.2,afade=t=out:st=1.9:d=0.3'
for lv in range(5):
  group(f'v_unv{lv}_atk', L(lv, 'taunt') + L(lv, 'jump1') + (L(lv, 'grab') if lv == 1 else []) + (L(lv, 'charge_prepare') if lv == 4 else []), VA, -17)
  group(f'v_unv{lv}_hurt', L(lv, 'pain*'), 'highpass=f=80,atrim=0:1,afade=t=out:st=0.8:d=0.2', -19)
  group(f'v_unv{lv}_die', L(lv, 'death*'), 'highpass=f=60,atrim=0:3,afade=t=out:st=2.6:d=0.4', -16)

# 2) element sesleri — yalnız kayıt: isabette kısa, gövde EQ'su (çamur 250 Hz -3 dB, sert üst kesim), atışta kısa
IMP = 'highpass=f=110,equalizer=f=260:t=q:w=1:g=-3,lowpass=f=9000,atrim=0:0.7,afade=t=out:st=0.5:d=0.2'
CAS = 'highpass=f=160,equalizer=f=280:t=q:w=1:g=-3,lowpass=f=9500,atrim=0:0.5,afade=t=out:st=0.32:d=0.18'
E = {
  'fire':      (ex(f'{F}/powers/fireball.ogg', f'{F}/powers/burn.ogg', f'{W}/fire.wav', f'{W}/melee-fire.ogg', *sorted(glob.glob(f'{A}/attack/fire/sz1*.ogg'))[:3]), ex(f'{F}/powers/fireball.ogg', f'{W}/melee-fire.ogg', f'{W}/torch.ogg', f'{W}/flame-big.ogg')),
  'cold':      (ex(f'{F}/powers/freeze.ogg', f'{W}/petrified.ogg', f'{W}/water-blast.wav', f'{W}/slowed.wav'), ex(f'{F}/powers/freeze.ogg', f'{W}/slowed.wav', f'{W}/magic-faeriefire-miss.ogg')),
  'lightning': (ex(f'{F}/powers/shock.ogg', f'{W}/lightning.ogg', f'{W}/lightning-miss.ogg', f'{F}/powers/thunder.ogg'), ex(f'{F}/powers/shock.ogg', f'{W}/lightning-miss.ogg')),
  'poison':    (ex(f'{W}/poison.ogg', f'{W}/magic-thorns-1.ogg', f'{W}/magic-thorns-2.ogg', f'{W}/mud-glob.ogg'), ex(f'{W}/magic-thorns-miss-1.ogg', f'{W}/magic-thorns-miss-2.ogg', f'{W}/mud-glob-miss.ogg')),
  'blood':     (ex(f'{W}/squishy-strike.wav', f'{W}/bite.ogg', f'{W}/claws.ogg', f'{D}/dsclaw.wav'), ex(f'{W}/squishy-miss.wav', f'{W}/dagger-swish.wav')),
  'death':     (ex(f'{W}/magic-dark.ogg', f'{W}/magic-dark-big.ogg', f'{W}/wail-sml.wav'), ex(f'{W}/magic-dark-miss.ogg', f'{W}/magic-dark-big-miss.ogg')),
  'holy':      (ex(*[f'{W}/magic-holy-{i}.ogg' for i in range(1, 5)], f'{F}/powers/heal.ogg'), ex(*[f'{W}/magic-holy-miss-{i}.ogg' for i in range(1, 5)])),
}
for el, (imp, cas) in E.items():
  group(f'i_{el}', imp, IMP, -19, 6); group(f'c_{el}', cas, CAS, -21, 4)

# 3) ortam sesleri: 60 sn döngü, katmanlar karıştırılır, uçlar yumuşak (döngü dikişi duyulmasın)
def amb(name, layers, lufs=-30):
  ins, fil = [], []
  for i, (src, vol) in enumerate(layers):
    ins += ['-stream_loop', '-1', '-i', src]; fil.append(f'[{i}:a]aresample=44100,aformat=channel_layouts=stereo,volume={vol}[a{i}]')
  mix = ''.join(f'[a{i}]' for i in range(len(layers))) + f'amix=inputs={len(layers)}:normalize=0,highpass=f=50,atrim=0:60,afade=t=in:d=1.5,afade=t=out:st=58.5:d=1.5,loudnorm=I={lufs}:TP=-3:LRA=12'
  ok = ff([*ins, '-filter_complex', ';'.join(fil) + ';' + mix, '-t', '60', '-c:a', 'libvorbis', '-q:a', '3', f'{MUS}/{name}.ogg']); print(name, ok)
AW, AD = f'{A}/ambient/weather', f'{A}/ambient/water'
amb('amb_swamp', [(f'{AD}/river_slow_21.ogg', .55), (f'{W}/ambient/night.ogg', .9), (f'{U}/sound/ambient/water_drip_slow.flac', .5)])
amb('amb_ice', [(f'{AW}/windstorm_11.ogg', .7), (f'{U}/sound/ambient/wind1.flac', .6), (f'{U}/sound/ambient/water_drip_med.flac', .35)])
amb('amb_crypt', [(f'{U}/sound/ambient/water_drip_med.flac', .6), (f'{U}/sound/ambient/wind2.flac', .45), (f'{U}/sound/ambient/water_drip_slow.flac', .4)], -32)
amb('amb_lava', [(f'{MUS}/amb_hell.ogg', .8), (sorted(glob.glob(f'{A}/attack/fire/c_1*.ogg'))[0], .5), (f'{U}/sound/ambient/steam.flac', .25)])
amb('amb_ash', [(f'{AW}/wind_11.ogg', .7), (f'{AW}/windgust_11.ogg', .35), (f'{W}/ambient/night.ogg', .25)])
amb('amb_town2', [(f'{MUS}/amb_town.ogg', .8), (f'{W}/ambient/campfire.ogg', .6)], -29)

files = sorted(f for f in os.listdir(OUT) if f.endswith(('.ogg', '.mp3', '.wav')))
json.dump(files, open(f'{OUT}/manifest.json', 'w'), ensure_ascii=False)
open(f'{OUT}/CREDITS_v17_sfx.md', 'w').write('# v17 ses yenileme\n\n- v_unv*: Unvanquished (UnvanquishedAssets/res-legacy_src.dpkdir, sound/player/level0-4) — CC-BY-SA; canavar modelleriyle aynı oyundan.\n- i_*/c_*: yapay katman yok; Flare (CC-BY-SA 3.0), Battle for Wesnoth (GPL-2), 0 A.D. (CC-BY-SA 3.0), Freedoom (BSD-3).\n- amb_swamp/ice/crypt/lava/ash/town2 (music klasörü): 0 A.D. ortam (CC-BY-SA 3.0), Wesnoth ambient (GPL-2), Unvanquished ambient (CC-BY-SA).\nAraç: tools/gt/sfx_v17.py\n')
