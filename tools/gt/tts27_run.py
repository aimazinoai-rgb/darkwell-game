"""Seslendirme döngüsü: üret → yazıya çevirip ölç → eşik altını başka tohum/ses ile yeniden üret, en iyisini sakla.
python3 tts27_run.py <model> <whisper> <işler.json> <çıktı> [tur=4] [eşik=.86]"""
import sys, json, os, subprocess, shutil
from tts27_tekrar import olc as ritim, bozuk
M, W, J, O = sys.argv[1:5]; N = int(sys.argv[5]) if len(sys.argv) > 5 else 4; T = float(sys.argv[6]) if len(sys.argv) > 6 else .86; H = os.path.dirname(os.path.abspath(__file__)); jobs = json.load(open(J)); sf = f'{O}/_skor.json'; sc = json.load(open(sf)) if os.path.exists(sf) else {}
def olc(d, L):
    if not L: return {}
    json.dump(L, open(f'{O}/_l.json', 'w')); r = {}
    for l in subprocess.run([sys.executable, '-I', f'{H}/tts27_chk.py', W, f'{O}/_l.json', d], capture_output=True, text=True).stdout.splitlines(): p = l.split(' ', 2); r[p[0]] = float(p[1])
    for j in L: # takılan ya da aşırı yavaş okunan kayıt, yazıya dökümü iyi çıksa da geçmez
        f = f'{d}/{j["id"]}.wav'
        if os.path.exists(f) and bozuk(*ritim(f, j['s'])): r[j['id']] = 0.
    return r
sc.update(olc(O, [j for j in jobs if j['id'] not in sc and os.path.exists(f'{O}/{j["id"]}.wav')])); json.dump(sc, open(sf, 'w'))
for t in range(N):
    for a in range(0, len(jobs), 24): # küçük öbekler: önemli olanlar önce biter
        L = [{**j, 'cfg': .5, 'seed': 11 + 17 * t, 'ref': [j['ref'], j['ref'] / 2, j['ref'], 0][t % 4], 't': [.7, .6, .8, .65][t % 4], 'e': min(j['e'], [.9, .6, .75, .5][t % 4])} for j in jobs[a:a + 24] if sc.get(j['id'], 0) < T]
        if not L: continue
        d = f'{O}/_t'; shutil.rmtree(d, 1); os.makedirs(d); json.dump(L, open(f'{O}/_j.json', 'w')); subprocess.run([sys.executable, f'{H}/tts27.py', M, f'{O}/_j.json', d], capture_output=True); r = olc(d, L)
        for j in L:
            if r.get(j['id'], 0) > sc.get(j['id'], 0): sc[j['id']] = r[j['id']]; shutil.move(f'{d}/{j["id"]}.wav', f'{O}/{j["id"]}.wav')
        json.dump(sc, open(sf, 'w')); print('tur', t, 'öbek', a, 'iyi', sum(sc.get(j['id'], 0) >= T for j in jobs), '/', len(jobs), flush=True)
