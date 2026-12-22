# Boyalı beceri simgeleri: OpenVINO/LCM_Dreamshaper_v7 (MIT) ile yerelde, hesapsız üretim. Kullanım: python ico25_gen.py <model> <çıktı> [ad=tohum ...]
import sys, os, json, zlib
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from ico25 import P
import openvino_genai as g
from PIL import Image
model, out = sys.argv[1:3]; os.makedirs(out, exist_ok=True); J = [a.split('=') for a in sys.argv[3:]] or [(k, zlib.crc32(k.encode()) % 9999) for k in P]
C = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'ico25_renk.json')))  # beceri → ışık rengi (element ya da sınıf)
p = g.Text2ImagePipeline(model, 'CPU')
for k, seed in J:
    f = f'{out}/{k}.jpg'
    if os.path.exists(f): continue
    q = f'{P[k]}, {C[k]} glow, medieval dark fantasy, realistic, cinematic macro photo, black background, sharp detail'
    Image.fromarray(p.generate(q, width=512, height=512, num_inference_steps=5, guidance_scale=8.0, rng_seed=int(seed)).data[0]).save(f, quality=94)
