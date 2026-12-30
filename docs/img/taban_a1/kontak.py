# KES=x0,y0,x1,y1 (0-1 oran) kareyi kırpar. kontak sayfası: python3 -I kontak.py <çıktı.jpg> <sütun> <hücre genişliği> <kare.jpg[:etiket]>...
import sys, os
from PIL import Image, ImageDraw
out, c, w = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]); L = [a.split(':') for a in sys.argv[4:]]
k = [float(v) for v in os.environ.get('KES', '0,0,1,1').split(',')]; im = [Image.open(a[0]).convert('RGB') for a in L]; im = [g.crop((int(k[0] * g.width), int(k[1] * g.height), int(k[2] * g.width), int(k[3] * g.height))) for g in im]; h = round(w * im[0].height / im[0].width); r = -(-len(im) // c); S = Image.new('RGB', (c * w, r * h)); d = ImageDraw.Draw(S)
for i, (a, g) in enumerate(zip(L, im)):
    x, y = i % c * w, i // c * h; S.paste(g.resize((w, round(w * g.height / g.width)), Image.LANCZOS), (x, y)); t = a[1] if len(a) > 1 else os.path.basename(a[0])[:-4]; b = d.textbbox((x + 4, y + 3), t); d.rectangle((b[0] - 2, b[1] - 1, b[2] + 2, b[3] + 1), fill=(0, 0, 0)); d.text((x + 4, y + 3), t, fill=(255, 220, 150))
S.save(out, quality=78)
