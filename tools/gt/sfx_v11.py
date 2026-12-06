# v11 ses kütüphanesi: 0 A.D. (CC-BY-SA 3.0) + Battle for Wesnoth (GPL-2) seslerinden oyun ses grupları.
# Kullanım: python3 tools/gt/sfx_v11.py <0ad audio dizini> <wesnoth sounds dizini>
# Her grup: tek kanal, 44.1 kHz, baştaki sessizlik kesilir, kategoriye göre ses seviyesi (LUFS) eşitlenir, Vorbis q4.
import glob, json, os, subprocess, sys

A, W = sys.argv[1].rstrip('/'), sys.argv[2].rstrip('/')
OUT = 'public/assets/snd'
a = lambda p: sorted(glob.glob(f'{A}/{p}'))
w = lambda p: sorted(glob.glob(f'{W}/{p}'.replace('.ogg', '.*'))) # Wesnoth'ta bir kısmı .wav

# ad: (kaynaklar, hedef LUFS, en uzun süre sn)
G = {
  'swing':     (w('dagger-swish.ogg') + w('hatchet-miss.ogg') + w('staff-miss.ogg') + w('club-miss.ogg') + w('mace-miss.ogg') + w('spear-miss.ogg') + w('sword.ogg'), -18, 1.0),
  'whirl':     (w('flail-miss.ogg') + w('club-miss.ogg') + w('mace-miss.ogg') + w('staff-miss.ogg'), -17, 1.5),
  'hit':       (a('attack/weapon/swordhit_1*.ogg')[:10] + a('attack/impact/flesh*.ogg') + w('mace-*.ogg') + w('club.ogg') + w('axe.ogg'), -16, 1.0),
  'hitbone':   (w('skeleton-hit-*.ogg') + w('skeleton-big-hit-*.ogg'), -16, 1.0),
  'metal':     (a('attack/impact/shield_metal*.ogg')[:8], -17, 1.2),
  'bash':      (a('attack/impact/shield_wood*.ogg')[:6] + w('mace-*.ogg') + w('fist.ogg'), -15, 1.2),
  'slam':      (w('rumble.ogg') + w('cave-in.ogg') + a('attack/destruction/building_collapse*.ogg'), -14, 2.5),
  'quake':     (w('cave-in.ogg') + w('rumble.ogg') + a('attack/destruction/building_collapse*.ogg'), -13, 3.0),
  'boom':      (w('explosion.ogg') + a('attack/destruction/explode_debris*.ogg') + a('attack/impact/siegeprojectilehit*.ogg'), -13, 2.5),
  'smallboom': (a('attack/impact/siegeprojectilehit*.ogg') + w('mud-glob.ogg') + w('fuse.ogg'), -16, 1.5),
  'firebolt':  (w('magic-missile-*.ogg') + w('melee-fire.ogg') + w('torch.ogg'), -17, 1.5),
  'fireball':  (w('flame-big.ogg') + w('fire.ogg') + w('torch.ogg'), -15, 2.0),
  'meteor':    (w('flame-big.ogg') + w('fire.ogg') + a('attack/destruction/building_collapse*.ogg'), -13, 3.0),
  'frost':     (w('petrified.ogg') + w('slowed.ogg') + w('water-blast.ogg'), -16, 2.0),
  'blink':     (w('magic-faeriefire.ogg') + w('magic-dark.ogg') + w('magic-dark-miss.ogg'), -18, 1.5),
  'arrow':     (a('attack/weapon/bow_attack*.ogg')[:6] + w('bow.ogg') + w('crossbow.ogg'), -17, 1.2),
  'multishot': (a('attack/weapon/arrowfly*.ogg') + w('bow.ogg') + w('crossbow-fire.ogg'), -16, 1.5),
  'dash':      (w('throw-*.ogg') + w('dagger-swish.ogg') + w('throwing-knife.ogg'), -18, 1.0),
  'trap':      (w('net.ogg') + w('fuse.ogg') + w('throw-*.ogg'), -17, 1.5),
  'rain':      (a('attack/weapon/arrowfly*.ogg') + a('attack/impact/arrow_dirt*.ogg')[:6], -17, 2.0),
  'poison':    (w('poison.ogg') + w('hiss.ogg') + w('ink.ogg') + w('squishy-strike.ogg'), -17, 2.0),
  'pestilence':(w('hiss-big.ogg') + w('poison.ogg') + w('magic-dark-big.ogg'), -15, 2.5),
  'warcry':    (w('horn-signals/*.ogg')[:6] or w('horn-*.ogg'), -14, 2.5),
  'shroud':    (w('magic-dark-big.ogg') + w('magic-dark.ogg'), -16, 2.5),
  'roar':      (w('drake-die.ogg') + w('ogre-die-*.ogg') + w('troll-die-*.ogg') + w('gryphon-shriek-*.ogg') + a('actor/fauna/*/lion_attack*.ogg') + a('actor/fauna/*/elephant_attack*.ogg'), -13, 3.0),
  'summon':    (w('magic-dark-big.ogg') + w('wail-long.ogg'), -15, 3.0),
  'bolt':      (w('lightning.ogg') + w('lightning-miss.ogg'), -14, 2.0),
  'mgrowl':    (w('wolf-growl-*.ogg') + w('hiss-big.ogg') + a('actor/fauna/*/lion_*.ogg')[:3], -18, 2.0),
  'bark':      (w('wolf-growl-*.ogg'), -18, 1.5),
  'rattle':    (w('skeleton-hit-*.ogg'), -18, 1.0),
  'mdie':      (w('orc-die-*.ogg') + w('troll-die-*.ogg') + w('wolf-die-*.ogg') + w('goblin-die-*.ogg'), -17, 2.0),
  'bonedie':   (w('skeleton-die-*.ogg') + w('skeleton-big-die.ogg'), -16, 2.0),
  'hurt':      (w('human-hit-*.ogg'), -18, 1.0),
  'death':     (a('actor/human/death/male_death_0*.ogg')[:6] + w('human-die-*.ogg'), -15, 3.0),
  'gold':      (w('gold.ogg'), -20, 1.5),
  'chest':     (w('open-chest.ogg'), -17, 2.0),
  'potion':    (w('potion.ogg') + w('heal.ogg'), -18, 2.0),
  'legend':    (w('magic-holy-*.ogg') + w('fanfare-short.ogg'), -15, 3.0),
  'rare':      (w('magic-holy-miss-*.ogg'), -18, 2.0),
  'levelup':   (w('fanfare-short.ogg') + w('magic-holy-1.ogg'), -14, 3.5),
  'portal':    (w('magic-faeriefire.ogg') + w('magic-dark-big-miss.ogg'), -17, 2.5),
  'crit':      (w('sword.ogg') + a('attack/weapon/swordhit_2*.ogg')[:4] + w('axe.ogg'), -14, 1.0),
  # ganimet / arayüz (sade, kısa, gerçek malzeme sesleri)
  'drop_weapon':(a('resource/mining/mine_metal*.ogg')[:8], -21, .7),
  'drop_armor': (a('attack/impact/shield_wood*.ogg')[:8], -22, .7),
  'drop_jewel': (a('resource/mining/mine_stone*.ogg')[:4] + w('magic-holy-miss-*.ogg')[:2], -21, 1.0),
  'drop':       (a('attack/impact/arrow_dirt*.ogg')[:6], -23, .5),
  'pickup':     (a('interface/select/resource/sel_metal*.ogg') + a('interface/select/resource/sel_stone*.ogg'), -22, .8),
  'equip':      (a('attack/impact/shield_metal*.ogg')[8:13], -22, .8),
  'nores':      (a('interface/alarm/alarmnoresource*.ogg'), -22, 1.0),
  'orb':        (w('heal.ogg'), -20, 1.5),
  'potpick':    (w('heal.ogg') + w('potion.ogg'), -21, 1.2),
  # canavar ses aileleri (saldırı / acı / ölüm)
  'v_beast_atk':  (w('wolf-growl-*.ogg') + a('actor/fauna/*/lion_attack*.ogg'), -17, 1.8),
  'v_beast_hurt': (w('wolf-hit-*.ogg'), -18, 1.2),
  'v_beast_die':  (w('wolf-die-*.ogg') + a('actor/fauna/*/Animal_death*.ogg'), -16, 2.0),
  'v_cat_atk':    (a('actor/fauna/attack/lion*.ogg') + a('actor/fauna/*/lion_attack*.ogg'), -16, 1.8),
  'v_cat_hurt':   (a('actor/fauna/*/lion_select*.ogg') + a('actor/fauna/attack/lion1.ogg'), -18, 1.2),
  'v_cat_die':    (a('actor/fauna/death/Animal_death*.ogg'), -16, 2.0),
  'v_boar_atk':   (a('actor/fauna/*/pig_1*.ogg') + a('actor/fauna/*/pig_squeal*.ogg'), -16, 1.5),
  'v_boar_hurt':  (a('actor/fauna/*/pig_squeal*.ogg') + a('actor/fauna/*/pig_11.ogg'), -18, 1.2),
  'v_boar_die':   (a('actor/fauna/*/pig_death*.ogg') + a('actor/fauna/death/Animal_death*.ogg')[:1], -16, 2.0),
  'v_brute_atk':  (w('ogre-hit-*.ogg') + w('tusker-charge.ogg') + w('ugg.ogg'), -16, 1.8),
  'v_brute_hurt': (w('troll-hit-*.ogg') + w('ogre-hit-*.ogg'), -17, 1.2),
  'v_brute_die':  (w('troll-die-*.ogg') + w('ogre-die-*.ogg') + w('yeti-die.ogg'), -15, 2.5),
  'v_bug_atk':    (w('pincers.ogg') + w('hiss.ogg') + w('bite.ogg'), -18, 1.2),
  'v_bug_hurt':   (w('hiss-hit.ogg') + w('bat-hit-*.ogg'), -18, 1.0),
  'v_bug_die':    (w('hiss-die.ogg') + w('naga-die.ogg'), -17, 1.8),
  'v_ghost_atk':  (w('wail-sml.ogg') + w('magic-dark.ogg'), -18, 2.0),
  'v_ghost_hurt': (w('wail-sml.ogg') + w('lich-hit-*.ogg'), -18, 1.5),
  'v_ghost_die':  (w('wail-long.ogg') + w('wail.ogg') + w('lich-die.ogg'), -16, 3.0),
  'v_human_atk':  (w('orc-hit-*.ogg') + w('human-hit-*.ogg'), -18, 1.2),
  'v_human_hurt': (w('human-hit-*.ogg') + w('orc-small-hit-*.ogg'), -18, 1.0),
  'v_human_die':  (a('actor/human/death/male_death_1*.ogg')[:8] + w('orc-die-*.ogg'), -16, 2.5),
  'v_imp_atk':    (w('gryphon-shriek-*.ogg') + w('goblin-hit-*.ogg'), -18, 1.5),
  'v_imp_hurt':   (w('goblin-hit-*.ogg'), -18, 1.0),
  'v_imp_die':    (w('goblin-die-*.ogg') + w('gryphon-die-*.ogg'), -17, 2.0),
  'v_slime_atk':  (w('squishy-strike.ogg') + w('mud-fist.ogg') + w('mud-glob.ogg'), -18, 1.2),
  'v_slime_hurt': (w('squishy-hit.ogg') + w('mud-glob-miss.ogg'), -18, 1.0),
  'v_slime_die':  (w('squishy-hit.ogg') + w('mud-glob.ogg') + w('ink.ogg'), -17, 1.8),
  'v_bone_atk':   (w('skeleton-hit-*.ogg') + w('skeleton-big-hit-*.ogg')[:1], -18, 1.0),
  'v_bone_hurt':  (w('skeleton-big-hit-*.ogg') + w('skeleton-hit-*.ogg')[:1], -18, 1.0),
  'v_bone_die':   (w('skeleton-die-*.ogg') + w('skeleton-big-die.ogg'), -16, 2.0),
  'v_demon_atk':  (w('hiss-big.ogg') + w('ogre-hit-*.ogg')[:2] + w('drake-hit-*.ogg')[:1], -16, 1.6),
  'v_demon_hurt': (w('drake-hit-*.ogg') + w('troll-hit-*.ogg')[:2], -17, 1.2),
  'v_demon_die':  (w('drake-die.ogg') + w('troll-die-*.ogg') + w('ogre-die-*.ogg')[:1], -15, 2.5),
  'v_undead_atk': (w('zombie-attack.ogg') + w('ghoul-hit.ogg'), -17, 1.5),
  'v_undead_hurt':(w('zombie-hit-*.ogg'), -18, 1.2),
  'v_undead_die': (w('skeleton-die-*.ogg') + w('lich-die.ogg') + w('zombie-hit-*.ogg')[:2], -16, 2.0),
}
os.makedirs(OUT, exist_ok=True)
for name, (src, lufs, dur) in G.items():
  src = [s for s in dict.fromkeys(src) if os.path.isfile(s)]
  if not src: print('KAYNAK YOK', name); continue
  for f in glob.glob(f'{OUT}/{name}_[0-9]*.*'): os.remove(f)  # eski (çizgi film) grup tamamen değişir
  for i, s in enumerate(src[:12], 1):
    out = f'{OUT}/{name}_{i}.ogg'
    af = f'silenceremove=start_periods=1:start_threshold=-50dB,atrim=0:{dur},afade=t=out:st={max(0.0, dur - 0.15):.2f}:d=0.15,loudnorm=I={lufs}:TP=-1.5:LRA=11'
    r = subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', s, '-ac', '1', '-ar', '44100', '-af', af, '-c:a', 'libvorbis', '-q:a', '4', out], capture_output=True, text=True)
    if r.returncode: print('HATA', name, s, r.stderr[:200])
  print(name, min(len(src), 12))
files = sorted(f for f in os.listdir(OUT) if f.endswith(('.ogg', '.mp3', '.wav')))
json.dump(files, open(f'{OUT}/manifest.json', 'w'), ensure_ascii=False)
open(f'{OUT}/CREDITS_v11_sfx.md', 'w').write('# v11 ses kütüphanesi\n\n- 0 A.D. (Wildfire Games) — audio/, CC-BY-SA 3.0: kılıç/kalkan/ok/ateş/yıkım/ölüm/hayvan sesleri.\n- Battle for Wesnoth — data/core/sounds, GPL-2.0: büyü, iskelet, hayalet, trol, ogre, kurt, böcek, cüce/insan/ork sesleri, fanfar.\nİşleme: tek kanal, sessizlik kırpma, LUFS eşitleme (tools/gt/sfx_v11.py).\n')
print('toplam dosya', len(files))
