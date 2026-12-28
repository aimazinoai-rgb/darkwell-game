# deneme dokusu: 3 kat inceltilmiş tel, küme + tek tel; kapsama korumalı mip zinciri (PNG dizisi)
import numpy as np
from PIL import Image,ImageDraw
def uret(W=1024,H=1024,S=8,ss=4,seed=3):
    r=np.random.default_rng(seed); A=np.zeros((H,W),'f4'); C=np.full((H,W),.45,'f4'); w=W*ss//S
    for s in range(S):
        a=Image.new('L',(w,H)); c=Image.new('L',(w,H),115); da=ImageDraw.Draw(a); dc=ImageDraw.Draw(c); n=int(230-16*s)
        km=[(r.random(),r.uniform(-.10,.10),r.uniform(.8,1.2)) for _ in range(9)]
        for i in range(n):
            k=km[r.integers(9)]; u=np.clip(k[0]+r.normal(0,.10),0,1) if i%7 else r.random(); x0=(.05+.9*u)*w; bir=np.clip(.5+(k[0]-.5)*.75+k[1]+r.normal(0,.03),.04,.96); L=H*(.99-.5*r.random()**1.5); top=H*r.random()**2*.06; g=int(np.clip(120*k[2]+r.normal(0,26),45,235)); f=r.uniform(.5,2); fz=r.random()*6; P=[]
            for t in np.linspace(0,1,30): x=x0*(1-t**1.6)+bir*w*t**1.6+w*.010*np.sin(fz+f*6*t); P.append((np.clip(x,4,w-5),top+(L-top)*t))
            for j in range(29): q=max(1,int(round(2.1*ss*(1-(j/29)**2.2)))); da.line([P[j],P[j+1]],fill=255,width=q); dc.line([P[j],P[j+1]],fill=g,width=q)
        x=s*W//S; A[:,x:x+W//S]=np.asarray(a.resize((W//S,H),Image.BOX))/255.; C[:,x:x+W//S]=np.asarray(c.resize((W//S,H),Image.BOX))/255.
    return A,C
A,C=uret(); print('alfa ort',A.mean())
def z(A,C,ad,koru):
    a,c=A,C; ref=A
    for l in range(11):
        o=a
        if koru and l and a.shape[0]>=32:
            H,W=a.shape; o=a.copy()
            for s in range(8):
                for b in range(8):
                    y=slice(b*H//8,(b+1)*H//8); x=slice(s*W//8,(s+1)*W//8); R=ref[b*128:(b+1)*128,s*128:(s+1)*128]; h=(R>.3).mean(); lo,hi=.05,12
                    for _ in range(20): m=(lo*hi)**.5; lo,hi=(m,hi) if (a[y,x]*m>.3).mean()<h else (lo,m)
                    o[y,x]=np.clip(a[y,x]*lo,0,1)
        Image.fromarray((np.dstack([c,c,c,o])*255).astype('u1')).save(f'{ad}_{l}.png')
        if a.shape[0]>1: f=lambda q:q.reshape(q.shape[0]//2,2,-1,2).mean((1,3)); a,c=f(a),f(c)
z(A,C,'yeni',False)
im=np.asarray(Image.open('../../paket31/public/assets/yuz31/sac.webp')).astype('f4')/255; z(im[...,3],im[...,0],'eski',False); z(im[...,3],im[...,0],'eskik',True)
