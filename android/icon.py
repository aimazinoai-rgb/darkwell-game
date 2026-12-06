from PIL import Image, ImageDraw, ImageFilter
import sys
def make(path, badge):
    S=192; im=Image.new('RGBA',(S,S),(0,0,0,0)); d=ImageDraw.Draw(im)
    d.rounded_rectangle([4,4,S-4,S-4],36,fill=(22,8,4,255),outline=(138,106,58,255),width=6)
    glow=Image.new('RGBA',(S,S),(0,0,0,0)); g=ImageDraw.Draw(glow); g.ellipse([40,50,152,170],fill=(255,80,10,160)); glow=glow.filter(ImageFilter.GaussianBlur(18)); im=Image.alpha_composite(im,glow); d=ImageDraw.Draw(im)
    d.polygon([(96,28),(124,96),(96,168),(68,96)],fill=(255,90,26,255)); d.polygon([(96,62),(110,100),(96,146),(82,100)],fill=(255,210,122,255))
    if badge: d.ellipse([122,122,184,184],fill=(40,120,40,255),outline=(255,230,160,255),width=4); d.rectangle([140,145,166,151],fill=(255,255,255,255)); d.rectangle([140,156,166,162],fill=(255,255,255,255))
    im.save(path)
make(sys.argv[1], sys.argv[2]=='1')
