# Stüdyo simgesini (tools/ico28) şeklini bozmadan boyalı dile çevirir. python ico28_boya.py <model> <girdi> <çıktı> <güç> [ad …]
import sys, os, json, numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from ico25 import P
import openvino_genai as g, openvino as ov
from PIL import Image
model, src, out, st = sys.argv[1:5]; os.makedirs(out, exist_ok=True); K = sys.argv[5:] or [f[:-4] for f in sorted(os.listdir(src))]
# konu metni insana kaçanlara yalnız nesneyi anlatan metin
N = {'k_b_rend': 'battle axe, notched steel axe head, wet blood on the blade, weapon still life', 'k_b_axe': 'a battle axe embedded in a cracked round wooden shield, splinters, no person', 'k_c_hammer': 'a massive steel and gold war hammer smashing the ground, sparks, no person', 'k_m_hundred': 'many clenched human fists punching forward, knuckles wrapped in cloth, blue wind', 'k_p_pop': 'a swollen infected skin boil bursting with yellow pus, diseased pale flesh, horror', 'k_h_roll': 'a tied leather gunpowder pouch with a burning sparkling fuse', 'k_n_spear': 'three sharp cracked bone spears made of splintered ribs'}
C = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'ico25_renk.json'))); p = g.Image2ImagePipeline(model, 'CPU')
for k in K:
    f = f'{out}/{k}.jpg'
    if os.path.exists(f): continue
    im = ov.Tensor(np.array(Image.open(f'{src}/{k}.jpg').convert('RGB'))[None])
    Image.fromarray(p.generate(f'{N.get(k) or P[k]}, {C[k]} rim light, dark fantasy oil painting, realistic, dramatic light, black background, sharp detail', im, strength=float(st), num_inference_steps=8, guidance_scale=7.0, rng_seed=77).data[0]).save(f, quality=94)
