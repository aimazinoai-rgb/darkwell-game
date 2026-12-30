# TABAN ölçümleri: python3 -I olc.py kalabalik|beceri|benzer|ses <klasör ya da dosyalar>
import sys, glob, json, os
import numpy as np
from PIL import Image
def L(f): a = np.asarray(Image.open(f).convert('RGB'), float); return a @ [.2126, .7152, .0722]
kip, A = sys.argv[1], sys.argv[2:]
if kip == 'kalabalik':  # maske: kahramanlı/kahramansız iki kare farkı > 10; çevre zemin: maskenin 60 px çevresi, kahramansız ve düşmansız kare
    R = []
    for i in range(10):
        t, y, b, k = (L(f'{A[0]}/k{i}_{x}.jpg') for x in ('tam', 'yok', 'bos', 'tek')); h, w = t.shape
        O = np.zeros_like(t, bool); O[int(h * .15):int(h * .85), int(w * .3):int(w * .7)] = 1
        tek = (abs(k - b) > 10) & O; ys, xs = np.nonzero(tek)
        if len(ys) < 50: print(i, 'maske yok'); continue
        y0, y1 = np.percentile(ys, [2, 98]); x0, x1 = np.percentile(xs, [2, 98]); K = np.zeros_like(tek); K[int(y0):int(y1) + 1, int(x0):int(x1) + 1] = 1
        tek &= K; gor = (abs(t - y) > 10) & tek; C = np.zeros_like(tek); q = 60; C[max(0, int(y0) - q):int(y1) + q, max(0, int(x0) - q):int(x1) + q] = 1; C &= ~K
        r1 = t[gor].mean() / b[C].mean() if gor.sum() > 20 else 0; r2 = t[gor].mean() / y[C].mean() if gor.sum() > 20 else 0
        R.append((gor.sum() / tek.sum(), r1, r2)); print(f'kare {i}: boy {int(y1 - y0)} px, görünen gövde %{100 * R[-1][0]:.0f}, kahraman/boş zemin {r1:.2f}, kahraman/çevre (düşmanlı) {r2:.2f}')
    R = np.array(R); print('ORT görünen %%%.0f, kahraman/zemin %.2f (en az %.2f, en çok %.2f), >=1,5 olan %d/%d, kahraman/çevre %.2f' % (100 * R[:, 0].mean(), R[:, 1].mean(), R[:, 1].min(), R[:, 1].max(), (R[:, 1] >= 1.5).sum(), len(R), R[:, 2].mean()))
if kip == 'beceri':  # ilk kareye göre parlayan ışık; doruktan sonra yarıya ve beşte bire inme süresi (30 kare/sn)
    for b in range(5):
        F = sorted(glob.glob(f'{A[0]}/b{b}_*.jpg')); I = [L(f) for f in F]; h, w = I[0].shape; s = np.s_[int(h * .15):int(h * .8), int(w * .12):int(w * .8)]
        D = np.array([np.clip(i[s] - I[0][s], 0, None).mean() for i in I]); P = np.array([(i[s] > 200).mean() * 100 for i in I]); d = int(D.argmax()); a = lambda k: next((round((j - d) / 30, 2) for j in range(d, len(D)) if D[j] <= D[d] * k), None)
        print(f'b{b}: doruk {d / 30:.2f} sn (+{D[d]:.1f} L), yarıya inme {a(.5)}, beşte bire {a(.2)}, {len(F) / 30:.1f}. sn kalan %{100 * D[-1] / max(D[d], .01):.0f}; L>200 alan en çok %{P.max():.2f}')
if kip == 'benzer':  # iki karenin renk örtüşmesi (8x8x8 histogram) ve ort. renk
    H = []
    for f in A: a = np.asarray(Image.open(f).convert('RGB')); h = np.histogramdd(a.reshape(-1, 3), bins=(8, 8, 8), range=((0, 256),) * 3)[0]; H.append(h / h.sum()); print(os.path.basename(f), 'RGB', a.reshape(-1, 3).mean(0).round().astype(int), 'L %.0f' % L(f).mean())
    for i in range(len(A)):
        for j in range(i): print(f'{os.path.basename(A[j])} ~ {os.path.basename(A[i])}: örtüşme %{100 * np.minimum(H[i], H[j]).sum():.0f}')
if kip == 'ses':
    from collections import Counter
    ad = lambda f: os.path.basename(f).rsplit('.', 1)[0].rsplit('_', 1)[0]; J = [json.load(open(f)) for f in A]; F = [Counter(j['cal']) for j in J]; N = [Counter(ad(f) for f in j['cal']) for j in J]
    for a, f, n, j in zip(A, F, N, J):
        t = sum(n.values()); print(f'== {os.path.basename(a)}: 60 sn çalan {t}, ayrı dosya {len(f)}, ayrı ad {len(n)}, istek {sum(j["ist"].values())}'); print('  ad:', ', '.join(f'{k} {v} (%{100 * v / t:.0f}, {sum(1 for x in f if ad(x) == k)} dosya)' for k, v in n.most_common(14))); print('  dosya:', ', '.join(f'{k} {v}' for k, v in f.most_common(12)))
    if len(A) == 2:
        for w, X in (('ad', N), ('dosya', F)): t = [sum(x.values()) for x in X]; print(f'karışım benzerliği ({w}): %{100 * sum(min(X[0][k] / t[0], X[1][k] / t[1]) for k in X[0]):.0f}')
