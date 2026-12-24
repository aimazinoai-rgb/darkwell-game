import sys; from PIL import Image,ImageDraw; import os
A=sys.argv[3:]; k=int(sys.argv[2]); s=300; im=Image.new('RGB',(k*s,-(-len(A)//k)*s))
for i,a in enumerate(A):
    f=f'/tmp/claude-0/x/b30/{a}/g.png'
    if os.path.exists(f): t=Image.open(f).convert('RGB').resize((s,s)); ImageDraw.Draw(t).text((5,5),a,fill=(255,220,120)); im.paste(t,(i%k*s,i//k*s))
im.save(sys.argv[1],quality=88)
