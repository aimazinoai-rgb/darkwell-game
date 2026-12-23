# gaz29.py kareleri → oyun şeridi (6×6 kare, sol renk • sağ saydamlık): python3 gaz29_serit.py <tür> <klasör> [hücre]
import sys,os,numpy as np,glob
k,out=sys.argv[1:3]; C=int(sys.argv[3]) if len(sys.argv)>3 else 256; LOOP=k in('alev','duman'); N=36; FR=sorted(glob.glob(f'{out}/{k}_??.npy'))
from PIL import Image
def al(f):
    x=np.maximum(np.load(f),0); c=x[:,:,:3]; m=c.max(2,keepdims=True); c=c/np.maximum(m,1e-6)*(m/(1+m*.28)*1.28); c=np.clip(c,0,1); c=np.where(c<.0031308,c*12.92,1.055*c**(1/2.4)-.055); a=np.clip(np.maximum(x[:,:,3:],np.clip(m,0,1)**.6*.8),0,1); return np.concatenate([c,a],2)   # ışıyan alev de biraz örter (açık zeminde kaybolmasın)
X=[al(f) for f in FR]
if LOOP: X=[X[i]*(i/12)+X[i+N]*(1-i/12) if i<12 else X[i] for i in range(N)]   # döngü: son 12 kare başa erir
s=np.zeros((C*6,C*12,3),np.float32)
for i,x in enumerate(X): r,c=divmod(i,6); s[r*C:(r+1)*C,c*C:(c+1)*C]=x[:,:,:3]; s[r*C:(r+1)*C,(c+6)*C:(c+7)*C]=x[:,:,3:]
Image.fromarray((np.clip(s,0,1)*255).astype(np.uint8)).save(f'{out}/{k}.webp',quality=90,method=6); print('bitti',k,flush=True)
