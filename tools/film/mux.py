"""Film kareleri + oyunda çalınan sesler -> mp4. python3 mux.py <çıktı.mp4> <klasör...>  (20 kare/sn)"""
import re, sys, json, glob, subprocess, random, os, numpy as np
A = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../public/assets/snd'); SR = 44100; random.seed(3)
def dec(n):
    L = sorted(glob.glob(f'{A}/{n}_*.ogg')) or glob.glob(f'{A}/{n}.ogg')
    return np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', random.choice(L), '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True).stdout, np.float32) if L else None
DOC = dict(re.findall(r'\*\*([^*]+)\*\*: ([^|]+?) *\|', open(os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../docs/TAKIMLAR_V28.md')).read())); FT = '/usr/share/fonts/truetype/dejavu/DejaVuSerif-Bold.ttf'
def yazi(d, N, o):  # senaryonun ad.json'u varsa: sınıf adı + her beceri anında adı ve ne yaptığı
    if not os.path.exists(d + '/ad.json'): return []
    J = json.load(open(d + '/ad.json')); L = J['L']; F = ['scale=1280:720:flags=lanczos']
    def T(i, t, x, y, z, c, a, b): f = f'{o}.{i}.txt'; open(f, 'w').write(t); P2.append(f); F.append(f"drawtext=fontfile={FT}:textfile={f}:expansion=none:x={x}:y={y}:fontsize={z}:fontcolor={c}:box=1:boxcolor=black@0.55:boxborderw=12:enable='between(t,{a:.2f},{b:.2f})'")
    T('b', J['sinif'], '40', '34', 30, '0xe0b060', 0, N / 20)
    for i, (k, n) in enumerate(L): T(i, n + (' — ' + DOC[n] if n in DOC else ''), '(w-tw)/2', 'h-70', 25, '0xf0d8a0', k / 20, (L[i + 1][0] if i + 1 < len(L) else N) / 20 - .02)
    return ['-vf', ','.join(F)]
P2 = []
P = []
for i, d in enumerate(sys.argv[2:]):
    N = len(glob.glob(d + '/*.jpg')); B = np.zeros(int(N / 20 * SR)); miss = set()
    for f, n, v in json.load(open(d + '/ses.json')):
        x = dec(n); k = int(f / 20 * SR)
        if x is None: miss.add(n); continue
        x = x[:max(0, len(B) - k)]; B[k:k + len(x)] += x * min(1, v) * .6
    B = np.tanh(B); B[-4000:] *= np.linspace(1, 0, 4000); o = f'{sys.argv[1]}.{i}.mp4'; print(d.split('/')[-1], N, 'kare; dosyasız ses:', sorted(miss))
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-framerate', '20', '-i', d + '/%03d.jpg', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', *yazi(d, N, o), '-c:v', 'libx264', '-crf', '19', '-preset', 'medium', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '160k', '-shortest', o], input=B.astype(np.float32).tobytes(), check=True); P.append(o)
open(sys.argv[1] + '.txt', 'w').write(''.join(f"file '{os.path.abspath(p)}'\n" for p in P))
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', sys.argv[1] + '.txt', '-c', 'copy', sys.argv[1]], check=True)
for p in P + P2 + [sys.argv[1] + '.txt']: os.remove(p)
