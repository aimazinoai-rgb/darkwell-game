import sys
from PIL import Image, ImageFilter
import numpy as np
from collections import deque
for d in sys.argv[1:]:
    a,b=[np.asarray(Image.open(f'{d}/00{i}.jpg').convert('L').filter(ImageFilter.GaussianBlur(3)).resize((320,180)),float) for i in(0,1)]
    r=1-(b+1)/(a+1); r[a<12]=0; m=r>.15
    print(d,'ort',a.mean().round(1),b.mean().round(1)); seen=np.zeros_like(m)
    for y0,x0 in zip(*np.nonzero(m)):
        if seen[y0,x0]: continue
        q=deque([(y0,x0)]); seen[y0,x0]=1; P=[]
        while q:
            y,x=q.popleft(); P.append((y,x))
            for v,u in((y+1,x),(y-1,x),(y,x+1),(y,x-1)):
                if 0<=v<180 and 0<=u<320 and m[v,u] and not seen[v,u]: seen[v,u]=1; q.append((v,u))
        if len(P)<30: continue
        P=np.array(P); s=r[P[:,0],P[:,1]]
        print('  x%d y%d alan %d orta %%%d p90 %%%d'%(P[:,1].mean()*4,P[:,0].mean()*4,len(P)*16,100*np.median(s),100*np.percentile(s,90)))
