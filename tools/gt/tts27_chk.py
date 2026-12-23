"""Seslendirme denetimi: her wav'ı yazıya çevirir, metne benzerliğini yazar. python3 -I tts27_chk.py <whisper dizini> <işler.json> <ses dizini> [eşik]"""
import sys, json, os, re, difflib, librosa
from faster_whisper import WhisperModel
W, J, O = sys.argv[1:4]; T = float(sys.argv[4]) if len(sys.argv) > 4 else 0
m = WhisperModel(W, device='cpu', compute_type='int8', cpu_threads=4); N = lambda s: re.sub(r'[^a-zçğıöşü ]', '', s.replace('İ', 'i').replace('I', 'ı').lower()); bad = []
for j in json.load(open(J)):
    f = f'{O}/{j["id"]}.wav'
    if not os.path.exists(f): continue
    t = ' '.join(s.text for s in m.transcribe(librosa.load(f, sr=16000)[0], language='tr', beam_size=3)[0]); r = difflib.SequenceMatcher(None, N(j['s']).replace(' ', ''), N(t).replace(' ', '')).ratio()
    if r >= T and T: continue
    bad.append(j['id']); print(j['id'], round(r, 2), '|', j['s'][:60], '|', t[:80], flush=True)
json.dump(bad, open(f'{O}/_kotu.json', 'w'))
