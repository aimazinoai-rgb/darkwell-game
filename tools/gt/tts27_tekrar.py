"""Takılan seslendirme denetimi: uzun satırda okuma hızı (harf/sn) ve hece tekrarı. python3 tts27_tekrar.py <işler.json> <klasör> [wav|ogg] → şüphelileri yazar
Tekrar: 3 sn'lik pencerede mel izinin 0,25-0,9 sn sonraki hâline benzerliği (konuşmada düşük, takılmada yüksek)."""
import sys, json, os, librosa, numpy as np
def tekrar(y, sr=16000):
    H = 160; m = librosa.power_to_db(librosa.feature.melspectrogram(y=y, sr=sr, n_mels=40, hop_length=H, n_fft=512), top_db=60).T; best = 0.; n = 300
    for a in range(0, max(1, len(m) - n + 1), 50):
        w = m[a:a + n]; w = w - w.mean(0)
        if len(w) < 200: break
        for L in range(25, 91): p, q = w[:-L], w[L:]; best = max(best, float((p * q).sum() / (np.sqrt((p * p).sum() * (q * q).sum()) + 1e-6)))
    return best
def olc(f, s): y, sr = librosa.load(f, sr=16000); n = sum(c.isalpha() for c in s); return n / (len(y) / sr), tekrar(y), n
bozuk = lambda hiz, tk, n: n > 25 and hiz < 6 or tk > .5 # 6: ağır konuşan bosslar 6,1-7,8 harf/sn, takılan kayıt 5,8
if __name__ == '__main__':
    J, O = sys.argv[1:3]; X = sys.argv[3] if len(sys.argv) > 3 else 'ogg'; R = []
    for j in json.load(open(J)):
        f = f'{O}/{j["id"]}.{X}'
        if os.path.exists(f): h, t, n = olc(f, j['s']); R.append((t, h, n, j['id'], j['s']))
    print(len(R), 'kayıt'); [print(f'{t:.2f} {h:.1f}h/sn {n}', i, s[:60]) for t, h, n, i, s in sorted(R, reverse=True) if bozuk(h, t, n)]
    print('en yüksek temizler', [f'{r[0]:.2f}' for r in sorted(R, reverse=True) if not bozuk(r[1], r[0], r[2])][:6])
