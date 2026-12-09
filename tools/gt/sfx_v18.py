# v18 ses temizliği (Emre Bey: "korna sesi geliyor, komik"): karikatür/boru kaynaklı grupları karanlık-organik kayıtlarla değiştirir.
# Ölçümle bulunan korna: warcry (Wesnoth horn-signals, 613 Hz armonik dizi). Wesnoth'un karikatür canavar/fanfar sesleri de çıkarıldı.
# Kaynaklar: Unvanquished res-legacy (CC-BY-SA), Freedoom (BSD-3), Flare (CC-BY-SA 3.0), 0 A.D. (CC-BY-SA 3.0), Wesnoth (GPL-2, yalnız büyü/ateş kayıtları)
# Kullanım: python3 tools/gt/sfx_v18.py <unv res-legacy> <freedoom sounds> <flare soundfx> <0ad audio> <wesnoth sounds>
import glob, json, os, subprocess, sys

U, D, F, A, W = [p.rstrip('/') for p in sys.argv[1:6]]
OUT = 'public/assets/snd'
g = lambda pat: sorted(glob.glob(pat))
ex = lambda *ps: [p for p in ps if os.path.isfile(p)]

def one(src, out, af, lufs):
  r = subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', src, '-ac', '1', '-ar', '44100', '-af', f'silenceremove=start_periods=1:start_threshold=-48dB,{af},loudnorm=I={lufs}:TP=-2:LRA=10', '-c:a', 'libvorbis', '-q:a', '5', out], capture_output=True, text=True)
  if r.returncode: print('HATA', src, r.stderr[:160])
  return not r.returncode

def group(name, srcs, lufs, dur, pitch=1.0, extra=''):
  for f in glob.glob(f'{OUT}/{name}_[0-9]*.*'): os.remove(f)
  pf = f'asetrate={int(44100 * pitch)},aresample=44100,' if pitch != 1 else ''
  af = f'{pf}highpass=f=60,{extra}atrim=0:{dur},afade=t=out:st={max(0.0, dur - 0.25):.2f}:d=0.25'
  n = 0
  for s in srcs[:10]:
    if one(s, f'{OUT}/{name}_{n + 1}.ogg', af, lufs): n += 1
  print(name, n)

HM, HB = f'{U}/sound/player/human_male', f'{U}/sound/player/human_bsuit'
# savaş narası: boru yerine derin insan kükremesi (perdesi düşürülmüş)
group('warcry', ex(f'{HM}/taunt.flac', f'{HB}/taunt.flac', f'{U}/sound/player/builder/taunt.flac', f'{U}/sound/player/level4/taunt.flac'), -17, 2.0, .82, 'lowpass=f=7000,')
# boss kükremesi: dev canavarlar (karikatür ogre/grifon yok)
group('roar', ex(f'{U}/sound/player/level4/taunt.flac', f'{U}/sound/player/level4/charge_start.flac', f'{D}/dscybsit.wav', f'{D}/dsbrssit.wav', f'{D}/dsbossit.wav', f'{U}/sound/player/level3/taunt.flac'), -15, 3.0)
group('mdie', ex(f'{D}/dsbgdth1.wav', f'{D}/dsbgdth2.wav', f'{D}/dssgtdth.wav', f'{D}/dsbrsdth.wav', f'{F}/enemies/zombie_die.ogg', f'{F}/enemies/minotaur_die.ogg', f'{U}/sound/player/level2/death1.flac'), -17, 2.0)
group('v_brute_atk', ex(f'{D}/dsbrssit.wav', f'{D}/dsdmact.wav', f'{F}/enemies/minotaur_phys.ogg', f'{U}/sound/player/level3/taunt.flac'), -17, 1.8)
group('v_brute_hurt', ex(f'{D}/dsdmpain.wav', f'{F}/enemies/minotaur_hit.ogg', *g(f'{U}/sound/player/level3/pain*.flac')[:2]), -18, 1.0)
group('v_brute_die', ex(f'{D}/dsbrsdth.wav', f'{D}/dssgtdth.wav', f'{F}/enemies/minotaur_die.ogg', f'{F}/enemies/minotaur_critdie.ogg', f'{D}/dskntdth.wav'), -16, 2.5)
group('v_imp_atk', ex(f'{D}/dsbgsit1.wav', f'{D}/dsbgsit2.wav', f'{D}/dsbgact.wav'), -18, 1.5)
group('v_imp_hurt', ex(f'{D}/dsdmpain.wav', f'{F}/enemies/goblin_hit.ogg'), -18, 1.0)
group('v_imp_die', ex(f'{D}/dsbgdth1.wav', f'{D}/dsbgdth2.wav'), -17, 2.0)
group('v_human_atk', ex(f'{HM}/taunt.flac', f'{HB}/taunt.flac', f'{HM}/jump1.flac', f'{U}/sound/player/builder/taunt.flac'), -18, 1.4)
group('v_human_hurt', g(f'{HM}/pain*.flac') + g(f'{HB}/pain*.flac'), -19, 1.0)
group('v_human_die', g(f'{HM}/death*.flac') + g(f'{A}/actor/human/death/male_death_0*.ogg')[:4], -17, 2.5)
group('hurt', g(f'{HM}/pain*.flac') + g(f'{HB}/pain*.flac')[:2], -19, 1.0)
group('death', g(f'{A}/actor/human/death/male_death_0*.ogg')[:4] + g(f'{HM}/death*.flac'), -16, 3.0)
# seviye/efsanevi: borulu fanfar yerine kutsal parıltı (karanlık tonla uyumlu)
group('levelup', ex(f'{W}/magic-holy-1.ogg', f'{W}/magic-holy-3.ogg', f'{F}/powers/heal.ogg'), -16, 2.5)
group('legend', ex(*[f'{W}/magic-holy-{i}.ogg' for i in range(1, 5)], f'{F}/powers/shield.ogg'), -16, 2.5)
group('smallboom', g(f'{A}/attack/impact/siegeprojectilehit*.ogg') + ex(f'{D}/dsbarexp.wav', f'{D}/dsfirxpl.wav'), -16, 1.5)
group('trap', ex(f'{F}/powers/spikes.ogg', f'{F}/powers/block.ogg') + g(f'{A}/attack/impact/shield_metal*.ogg')[:3], -17, 1.2)
group('poison', ex(f'{W}/poison.ogg', f'{W}/hiss.wav', f'{W}/squishy-strike.wav'), -17, 1.8)

# ok sesleri: uçuş ıslığı (tonal, seri atışta düdük gibi) yerine yay ve isabet
group('multishot', g(f'{A}/attack/weapon/bow_attack*.ogg')[:6] + ex(f'{F}/powers/shoot.ogg', f'{W}/bow.ogg'), -17, 1.0)
group('rain', g(f'{A}/attack/impact/arrow_dirt*.ogg')[:5] + g(f'{A}/attack/weapon/bow_attack*.ogg')[:3], -17, 1.2)
# hayalet: çizgi film "uuu" iniltisi yerine uçan kafatası/ruh (Freedoom)
group('v_ghost_atk', ex(f'{D}/dssklatk.wav', f'{D}/dsvilsit.wav'), -18, 1.6)
group('v_ghost_hurt', ex(f'{D}/dspopain.wav', f'{D}/dsdmpain.wav'), -19, 1.0)
group('v_ghost_die', ex(f'{D}/dsskldth.wav', f'{D}/dsvildth.wav'), -17, 2.0)
for f in glob.glob(f'{OUT}/i_death_3.ogg'): os.remove(f)
group('summon', ex(f'{W}/magic-dark-big.ogg', f'{W}/magic-dark.ogg', f'{F}/powers/teleport.ogg', f'{U}/sound/player/alienevolve.flac'), -16, 2.5)  # iniltisiz karanlık çağırma  # Wesnoth iniltisi (ölçümde tonal 0,95)

# v17.4 Nekromant / ölüm elementi: büyü çanı yerine kemik — savurma (atış), çatırtı ve kırılma (isabet)
group('c_death', ex(f'{D}/dsskeswg.wav', f'{W}/skeleton-big-hit-1.ogg', f'{D}/dsskeact.wav'), -21, 0.5, .9, 'lowpass=f=6500,')
group('i_death', ex(f'{F}/enemies/skeleton_hit.ogg', f'{W}/skeleton-hit-1.ogg', f'{W}/skeleton-hit-2.ogg', f'{W}/skeleton-big-hit-2.ogg', f'{D}/dsskepch.wav', f'{F}/enemies/skeleton_phys.ogg'), -19, 0.7)
# ganimet/seviye: kilise çanı yerine koyu, kısa metal ve derinleştirilmiş parıltı
group('levelup', ex(f'{W}/magic-holy-1.ogg', f'{F}/powers/heal.ogg'), -17, 2.2, .72, 'lowpass=f=4500,')
group('legend', ex(f'{W}/magic-holy-2.ogg', f'{W}/magic-holy-4.ogg', f'{F}/powers/shield.ogg'), -17, 2.0, .75, 'lowpass=f=5000,')
group('rare', g(f'{A}/attack/impact/shield_metal*.ogg')[:3], -21, 0.8, .85)
group('drop_jewel', g(f'{A}/resource/mining/mine_stone*.ogg')[:4], -22, 0.8)

files = sorted(f for f in os.listdir(OUT) if f.endswith(('.ogg', '.mp3', '.wav')))
json.dump(files, open(f'{OUT}/manifest.json', 'w'), ensure_ascii=False)
open(f'{OUT}/CREDITS_v18_sfx.md', 'w').write('# v18 ses temizliği\n\nwarcry/roar/mdie/v_brute/v_imp/v_human/hurt/death/levelup/legend/smallboom/trap/poison yeniden üretildi (tools/gt/sfx_v18.py).\n- Unvanquished (res-legacy sound/player) — CC-BY-SA\n- Freedoom — BSD-3\n- Flare — CC-BY-SA 3.0\n- 0 A.D. — CC-BY-SA 3.0\n- Wesnoth — GPL-2 (yalnız büyü parıltısı/zehir)\n')
