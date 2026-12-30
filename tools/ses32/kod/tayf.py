"""tayf.py <cikti.png> wav... : tayf kontak sayfasi"""
import sys,librosa,numpy as np,matplotlib; matplotlib.use('Agg'); import matplotlib.pyplot as p,os
F=sys.argv[2:]; c=3; r=-(-len(F)//c); f,a=p.subplots(r,c,figsize=(15,2.3*r),squeeze=False)
for x,q in zip(F,a.flat):
    y,_=librosa.load(x,sr=48000); D=librosa.amplitude_to_db(np.abs(librosa.stft(y,n_fft=2048)),ref=np.max); q.imshow(D[:680],origin='lower',aspect='auto',vmin=-80,vmax=0,extent=[0,len(y)/48000,0,16]); q.set_title(os.path.basename(x),fontsize=8)
p.tight_layout(); p.savefig(sys.argv[1],dpi=70)
