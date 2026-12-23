"""Film kareleri + oyunda çalınan sesler -> mp4. python3 mux.py <çıktı.mp4> <klasör...>  (20 kare/sn)"""
import sys, json, glob, subprocess, random, os, numpy as np
A = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../public/assets/snd'); SR = 44100; random.seed(3)
def dec(n):
    L = sorted(glob.glob(f'{A}/{n}_*.ogg')) or glob.glob(f'{A}/{n}.ogg')
    return np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', random.choice(L), '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True).stdout, np.float32) if L else None
P = []
for i, d in enumerate(sys.argv[2:]):
    N = len(glob.glob(d + '/*.jpg')); B = np.zeros(int(N / 20 * SR)); miss = set()
    for f, n, v in json.load(open(d + '/ses.json')):
        x = dec(n); k = int(f / 20 * SR)
        if x is None: miss.add(n); continue
        x = x[:max(0, len(B) - k)]; B[k:k + len(x)] += x * min(1, v) * .6
    B = np.tanh(B); B[-4000:] *= np.linspace(1, 0, 4000); o = f'{sys.argv[1]}.{i}.mp4'; print(d.split('/')[-1], N, 'kare; dosyasız ses:', sorted(miss))
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-framerate', '20', '-i', d + '/%03d.jpg', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', '-c:v', 'libx264', '-crf', '19', '-preset', 'medium', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '160k', '-shortest', o], input=B.astype(np.float32).tobytes(), check=True); P.append(o)
open(sys.argv[1] + '.txt', 'w').write(''.join(f"file '{os.path.abspath(p)}'\n" for p in P))
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', sys.argv[1] + '.txt', '-c', 'copy', sys.argv[1]], check=True)
for p in P + [sys.argv[1] + '.txt']: os.remove(p)
