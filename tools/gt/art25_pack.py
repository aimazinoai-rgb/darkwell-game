# Üretilen resimleri oyuna koyar: python3 art25_pack.py <tablolar> <simgeler>. Köşe yazılarını kırpar; simgeye ince metal çerçeve, pasife yuvarlak çerçeve çizer.
import sys, os, glob, subprocess, json
from PIL import Image, ImageDraw, ImageFilter, ImageEnhance, ImageChops
art, ico = sys.argv[1:3]; A, K = 'public/assets/art', 'public/assets/skillicons'; os.makedirs(A, exist_ok=True)
D = json.loads(subprocess.check_output(['node', '-e', "import('./shared/data.js').then(D=>console.log(JSON.stringify({s:Object.keys(D.SCENES),p:Object.keys(D.SKILLS).filter(k=>D.SKILLS[k].type==='passive'),k:Object.keys(D.SKILLS).filter(k=>D.SKILLS[k].key)})))"]))
for f in glob.glob(art + '/*.jpg'):
    n = os.path.basename(f)[:-4]; im = Image.open(f).convert('RGB'); w, h = im.size
    im = im.crop((int(w * .02), int(h * .02), int(w * .98), int(h * (.95 if n[:2] != 'c_' else .955))))
    if n[:2] == 's_': n = f"s_{D['s'].index(n[2:])}"
    im.save(f'{A}/{n}.webp', quality=86, method=6)
S = 160; B = 4
def ring(shape, col):
    m = Image.new('L', (S * 4, S * 4)); d = ImageDraw.Draw(m); a = 4 * 2
    getattr(d, shape[0])((a, a, S * 4 - a, S * 4 - a), fill=255, **shape[1]); b = a + B * 4
    d2 = Image.new('L', m.size); getattr(ImageDraw.Draw(d2), shape[0])((b, b, S * 4 - b, S * 4 - b), fill=255, **shape[1])
    outer, inner = m.resize((S, S), Image.LANCZOS), d2.resize((S, S), Image.LANCZOS)
    g = Image.linear_gradient('L').resize((S, S))
    met = Image.merge('RGB', [g.point(lambda v, c=c: int(c * (1.15 - v / 255 * .8)) if c * (1.15 - v / 255 * .8) < 255 else 255) for c in col])
    return outer, inner, met
SQ = ring(('rounded_rectangle', {'radius': 44}), (128, 92, 54)); CI = ring(('ellipse', {}), (112, 104, 94)); KY = ring(('ellipse', {}), (190, 132, 52))
for f in glob.glob(ico + '/*.jpg'):
    n = os.path.basename(f)[:-4]; im = Image.open(f).convert('RGB'); w = im.width; c = int(w * .07); im = im.crop((c, c, w - c, w - c)).resize((S, S), Image.LANCZOS)
    im = ImageEnhance.Contrast(ImageEnhance.Color(im).enhance(1.12)).enhance(1.12)
    lum = im.convert('L').resize((1, 1)).getpixel((0, 0)); im = ImageEnhance.Brightness(im).enhance(min(1.7, max(1, 70 / max(lum, 1))))  # küçük yuvada kaybolan koyu resimler
    im = im.filter(ImageFilter.UnsharpMask(1.2, 70, 2)); outer, inner, met = KY if n in D['k'] else CI if n in D['p'] else SQ
    sh = ImageChops.multiply(inner, Image.new('L', (S, S), 255)); base = Image.new('RGB', (S, S), (8, 6, 5)); base.paste(met, (0, 0), outer); base.paste((10, 7, 5), (0, 0), sh)
    core = inner.filter(ImageFilter.MinFilter(3)); base.paste(im, (0, 0), core); out = base.convert('RGBA'); out.putalpha(outer); out.save(f'{K}/{n}.webp', quality=88, method=6)
print(len(glob.glob(A + '/*.webp')), len(glob.glob(K + '/*.webp')))
