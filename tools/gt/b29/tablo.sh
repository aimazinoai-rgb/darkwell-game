#!/bin/bash
# görüntüler yan yana: tablo.sh <boss>
python3 -c "
from PIL import Image; import glob
L=[Image.open(f).convert('RGB') for f in sorted(glob.glob('/tmp/claude-0/x/b29/$1/g_*.png'))]
W=sum(i.width for i in L); im=Image.new('RGB',(W,L[0].height)); x=0
for i in L: im.paste(i,(x,0)); x+=i.width
im.save('/tmp/claude-0/x/b29/$1/k.jpg',quality=88)"
