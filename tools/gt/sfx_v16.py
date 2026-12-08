# v16 ses tasarımı: elemente özgü katmanlı atış (c_<el>) ve isabet (i_<el>) sesleri + canavar aileleri.
# Diablo III/IV yöntemi: gövde (kütüphane sesi) + alt bas darbe (sentez) + keskin ön vuruş (sentez) + hafif sıkıştırma, LUFS eşitleme.
# Kaynaklar: Flare (CC-BY-SA 3.0), Freedoom (BSD-3), Battle for Wesnoth (GPL-2), 0 A.D. (CC-BY-SA 3.0).
# Kullanım: python3 tools/gt/sfx_v16.py <flare soundfx> <freedoom sounds> <wesnoth sounds> <0ad audio>
import glob, json, os, subprocess, sys, random

F, D, W, A = [p.rstrip('/') for p in sys.argv[1:5]]
OUT = 'public/assets/snd'
random.seed(16)
ex = lambda *ps: [p for p in ps if os.path.isfile(p)]
g = lambda base, pat: sorted(glob.glob(f'{base}/{pat}'))

# element: (isabet gövdeleri, atış tatlandırıcıları, bas Hz, ön vuruş bandı Hz, LUFS)
EL = {
  'fire':      (ex(f'{F}/powers/fireball.ogg', f'{F}/powers/burn.ogg', f'{D}/dsfirxpl.wav', f'{W}/fire.wav', f'{W}/melee-fire.ogg') + g(A, 'attack/fire/sz1*.ogg')[:3],
                ex(f'{F}/powers/fireball.ogg', f'{D}/dsfirsht.wav', f'{W}/melee-fire.ogg', f'{W}/torch.ogg'), 60, 2500, -15),
  'cold':      (ex(f'{F}/powers/freeze.ogg', f'{W}/petrified.ogg', f'{W}/water-blast.wav', f'{W}/slowed.wav', f'{F}/powers/timestop.ogg'),
                ex(f'{F}/powers/freeze.ogg', f'{W}/slowed.wav', f'{W}/magic-faeriefire-miss.ogg'), 70, 5000, -16),
  'lightning': (ex(f'{F}/powers/shock.ogg', f'{F}/powers/thunder.ogg', f'{W}/lightning.ogg', f'{W}/lightning-miss.ogg'),
                ex(f'{F}/powers/shock.ogg', f'{W}/lightning-miss.ogg', f'{W}/magic-missile-1-miss.ogg'), 50, 4500, -15),
  'poison':    (ex(f'{W}/poison.ogg', f'{W}/magic-thorns-1.ogg', f'{W}/magic-thorns-2.ogg', f'{W}/mud-glob.ogg', f'{W}/squishy-hit.wav'),
                ex(f'{W}/magic-thorns-miss-1.ogg', f'{W}/magic-thorns-miss-2.ogg', f'{W}/mud-glob-miss.ogg'), 65, 1800, -16),
  'blood':     (ex(f'{D}/dsslop.wav', f'{D}/dsclaw.wav', f'{W}/squishy-strike.wav', f'{W}/bite.ogg', f'{W}/claws.ogg'),
                ex(f'{W}/squishy-miss.wav', f'{W}/magic-dark-miss.ogg', f'{W}/dagger-swish.wav'), 55, 2200, -15),
  'death':     (ex(f'{W}/magic-dark.ogg', f'{W}/magic-dark-big.ogg', f'{D}/dsvilatk.wav', f'{W}/wail-sml.wav', f'{D}/dsbospit.wav'),
                ex(f'{W}/magic-dark-miss.ogg', f'{W}/magic-dark-big-miss.ogg', f'{D}/dsvilact.wav'), 45, 1600, -16),
  'holy':      (ex(*[f'{W}/magic-holy-{i}.ogg' for i in range(1, 5)], f'{F}/powers/heal.ogg', f'{F}/powers/shield.ogg'),
                ex(*[f'{W}/magic-holy-miss-{i}.ogg' for i in range(1, 5)], f'{F}/powers/shield.ogg'), 60, 6000, -16),
}

def run(args):
  r = subprocess.run(['ffmpeg', '-v', 'error', '-y', *args], capture_output=True, text=True)
  if r.returncode: print('HATA', r.stderr[:300])
  return r.returncode == 0

def impact(src, out, bass, band, lufs, pitch):
  # gövde (perde oynatılmış) + alt bas darbe + keskin ön vuruş → sıkıştır → eşitle
  body = f"[0:a]aresample=44100,asetrate={int(44100 * pitch)},aresample=44100,silenceremove=start_periods=1:start_threshold=-45dB,atrim=0:1.1,highpass=f=45,volume=1.0[b]"
  sub = f"aevalsrc='0.8*sin(2*PI*({bass}+{bass * 1.4}*exp(-t*22))*t)*exp(-t*14)':s=44100:d=0.35[s]"
  tr = f"anoisesrc=d=0.035:c=white:a=0.6:r=44100,highpass=f={band},afade=t=out:st=0.005:d=0.03[t]"
  mix = f"[b][s][t]amix=inputs=3:weights='1 0.55 0.35':normalize=0,acompressor=threshold=0.25:ratio=3:attack=3:release=120,afade=t=out:st=0.85:d=0.25,loudnorm=I={lufs}:TP=-1.5:LRA=9"
  return run(['-i', src, '-filter_complex', f'{body};{sub};{tr};{mix}', '-ac', '1', '-ar', '44100', '-c:a', 'libvorbis', '-q:a', '5', out])

def cast(src, out, band, lufs, pitch):
  # hava sesi (pembe gürültü, bant geçiren, yükselip sönen) + element tatlandırıcı (ilk 0,45 sn)
  air = f"anoisesrc=d=0.5:c=pink:a=0.7:r=44100,bandpass=f={min(band, 3000)}:width_type=o:w=1.4,afade=t=in:d=0.12,afade=t=out:st=0.15:d=0.35[w]"
  sw = f"[0:a]aresample=44100,asetrate={int(44100 * pitch)},aresample=44100,silenceremove=start_periods=1:start_threshold=-45dB,atrim=0:0.55,afade=t=out:st=0.35:d=0.2[e]"
  mix = f"[w][e]amix=inputs=2:weights='0.6 1':normalize=0,acompressor=threshold=0.3:ratio=2.5,loudnorm=I={lufs - 3}:TP=-2:LRA=9"
  return run(['-i', src, '-filter_complex', f'{air};{sw};{mix}', '-ac', '1', '-ar', '44100', '-c:a', 'libvorbis', '-q:a', '5', out])

os.makedirs(OUT, exist_ok=True)
for el, (bodies, sweets, bass, band, lufs) in EL.items():
  for pre in ('i_', 'c_'):
    for f in glob.glob(f'{OUT}/{pre}{el}_[0-9]*.ogg'): os.remove(f)
  n = 0
  for i in range(6):
    if not bodies: break
    if impact(bodies[i % len(bodies)], f'{OUT}/i_{el}_{i + 1}.ogg', bass, band, lufs, random.uniform(.9, 1.08)): n += 1
  m = 0
  for i in range(4):
    if not sweets: break
    if cast(sweets[i % len(sweets)], f'{OUT}/c_{el}_{i + 1}.ogg', band, lufs, random.uniform(.92, 1.06)): m += 1
  print(el, 'isabet', n, 'atış', m)

# canavar aileleri: Flare/Freedoom ile zenginleştir (eski gruplar silinmez, ek dosya numaraları 20+)
VO = {
  'v_bug_atk': g(F, 'enemies/antlion_phys.ogg') + g(F, 'enemies/antlion_ment.ogg') + ex(f'{D}/dsbspact.wav'),
  'v_bug_hurt': g(F, 'enemies/antlion_hit.ogg') + ex(f'{D}/dsbspwlk.wav'),
  'v_bug_die': g(F, 'enemies/antlion_*die.ogg') + ex(f'{D}/dsbspdth.wav', f'{D}/dsspidth.wav'),
  'v_demon_atk': ex(f'{D}/dssgtatk.wav', f'{D}/dsbgact.wav', f'{D}/dsbrssit.wav') + g(F, 'enemies/minotaur_phys.ogg'),
  'v_demon_hurt': ex(f'{D}/dsdmpain.wav') + g(F, 'enemies/minotaur_hit.ogg'),
  'v_demon_die': ex(f'{D}/dssgtdth.wav', f'{D}/dsbgdth1.wav', f'{D}/dsbrsdth.wav', f'{D}/dscacdth.wav') + g(F, 'enemies/minotaur_*die.ogg'),
  'v_undead_atk': g(F, 'enemies/zombie_phys.ogg') + g(F, 'enemies/zombie_ment.ogg'),
  'v_undead_hurt': g(F, 'enemies/zombie_hit.ogg'), 'v_undead_die': g(F, 'enemies/zombie_*die.ogg'),
  'v_bone_atk': g(F, 'enemies/skeleton_phys.ogg') + ex(f'{D}/dsskeatk.wav'), 'v_bone_hurt': g(F, 'enemies/skeleton_hit.ogg'), 'v_bone_die': g(F, 'enemies/skeleton_*die.ogg') + ex(f'{D}/dsskedth.wav'),
}
for name, src in VO.items():
  for f in glob.glob(f'{OUT}/{name}_2[0-9].ogg'): os.remove(f)
  for i, s in enumerate(src[:6]):
    run(['-i', s, '-ac', '1', '-ar', '44100', '-af', 'silenceremove=start_periods=1:start_threshold=-45dB,atrim=0:2,afade=t=out:st=1.8:d=0.2,loudnorm=I=-17:TP=-1.5:LRA=11', '-c:a', 'libvorbis', '-q:a', '5', f'{OUT}/{name}_{20 + i}.ogg'])
  print(name, len(src[:6]))

files = sorted(f for f in os.listdir(OUT) if f.endswith(('.ogg', '.mp3', '.wav')))
json.dump(files, open(f'{OUT}/manifest.json', 'w'), ensure_ascii=False)
open(f'{OUT}/CREDITS_v16_sfx.md', 'w').write('# v16 ses tasarımı\n\nc_* (atış) ve i_* (isabet): katmanlı (kütüphane gövdesi + sentez bas + sentez ön vuruş), tools/gt/sfx_v16.py.\n- Flare (flareteam/flare-game, fantasycore/soundfx) — CC-BY-SA 3.0\n- Freedoom (freedoom/freedoom, sounds) — BSD-3-Clause\n- Battle for Wesnoth — GPL-2.0\n- 0 A.D. (Wildfire Games) — CC-BY-SA 3.0\n')
