# Stüdyo simgesini (tools/ico28) şeklini bozmadan boyalı dile çevirir. python ico28_boya.py <model> <girdi> <çıktı> <güç> [ad …]
import sys, os, json, numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from ico25 import P
import openvino_genai as g, openvino as ov
from PIL import Image
model, src, out, st = sys.argv[1:5]; os.makedirs(out, exist_ok=True); K = sys.argv[5:] or [f[:-4] for f in sorted(os.listdir(src))]
C = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'ico25_renk.json'))); p = g.Image2ImagePipeline(model, 'CPU')
for k in K:
    f = f'{out}/{k}.jpg'
    if os.path.exists(f): continue
    im = ov.Tensor(np.array(Image.open(f'{src}/{k}.jpg').convert('RGB'))[None])
    Image.fromarray(p.generate(f'{P[k]}, {C[k]} rim light, dark fantasy oil painting, realistic, dramatic light, black background, sharp detail', im, strength=float(st), num_inference_steps=8, guidance_scale=7.0, rng_seed=77).data[0]).save(f, quality=94)
