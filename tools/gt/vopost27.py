"""Seslendirme son işlemi: sessizliği kırp, karaktere göre kalınlaştır/doyur/mekân kat, ses düzeyini eşitle → ogg + index.json
python3 vopost27.py <işler.json> <wav klasörü> <public/assets/vo> [eşik=.8]"""
import sys, json, os, subprocess
J, W, O = sys.argv[1:4]; T = float(sys.argv[4]) if len(sys.argv) > 4 else .8; os.makedirs(O, exist_ok=True); sc = json.load(open(f'{W}/_skor.json')); ok = []; bad = []
deep = lambda k, t, b, x='': f'asetrate=24000*{k},aresample=48000,atempo={t},bass=g={b}:f=105{x}'  # referans zaten kalın: burada az kaydır, gövde ve mekân ekle
sat = ',acompressor=threshold=-20dB:ratio=4:makeup=3,asoftclip=type=tanh:threshold=.75'
CH = {'baba': deep(.97, 1.0, 2, ',aecho=.8:.35:60:.08'), 'gorvan': deep(.84, 1.08, 6, sat + ',aecho=.8:.5:45|85:.2|.12'), 'kiz': deep(1.0, 1.0, 0), 'npc': deep(.98, 1.0, 1),
  'boss': deep(.88, 1.06, 5, sat + ',aecho=.8:.6:55|110|190:.26|.16|.1')}
NPC = {'Darius', 'Ozan Kerem', 'Elora', 'Elif', 'elif', 'Mira', 'Hagan'}
for j in json.load(open(J)):
    if sc.get(j['id'], 0) < T or not os.path.exists(f'{W}/{j["id"]}.wav'): bad.append((sc.get(j['id'], 0), j['s'])); continue
    c = CH.get(j['v'], CH['npc'] if j['v'] in NPC or j['p'] == 1 else CH['boss'])
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', f'{W}/{j["id"]}.wav', '-af', f'silenceremove=start_periods=1:start_threshold=-42dB:start_silence=0.04,areverse,silenceremove=start_periods=1:start_threshold=-42dB:start_silence=0.12,areverse,{c},loudnorm=I=-17:TP=-1.5:LRA=9', '-ar', '32000', '-ac', '1', '-c:a', 'libvorbis', '-q:a', '3', f'{O}/{j["id"]}.ogg'], check=True); ok.append(j['id'])
json.dump(sorted(ok), open(f'{O}/index.json', 'w')); print(len(ok), 'ses;', len(bad), 'eşik altı'); [print(f'{s:.2f}', t[:80]) for s, t in sorted(bad)]
