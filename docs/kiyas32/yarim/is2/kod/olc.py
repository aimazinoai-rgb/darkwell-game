
import subprocess,glob,sys,numpy as np,os,re,collections
from PIL import Image,ImageDraw
W='/tmp/claude-0/s/287340615725/scratchpad/is2/'
def coz(f,ch=1): return np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f,'-ac',str(ch),'-ar','44100','-f','f32le','-'],capture_output=True).stdout,np.float32)
ed=np.geomspace(60,14000,25)
def bant(y,n=8192):
    if len(y)<n: y=np.pad(y,(0,n-len(y)))
    P=sum(np.abs(np.fft.rfft(y[i:i+n]*np.hanning(n)))**2 for i in range(0,len(y)-n+1,n//2)); f=np.fft.rfftfreq(n,1/44100)
    b=np.array([P[(f>=a)&(f<c)].sum() for a,c in zip(ed,ed[1:])]); return 10*np.log10(b/b.sum()+1e-9)
def fark(a,b): a=np.maximum(a,-45);b=np.maximum(b,-45); return np.mean(np.abs(a-b))
def spek(y,w,h=120):
    n=2048; hop=max(1,(len(y)-n)//w); S=np.array([np.abs(np.fft.rfft(y[i:i+n]*np.hanning(n))) for i in range(0,max(1,len(y)-n),hop)][:w]); f=np.fft.rfftfreq(n,1/44100); ix=np.searchsorted(f,np.geomspace(50,16000,h)); ix=np.clip(ix,1,len(f)-1)
    D=20*np.log10(S[:,ix]+1e-5); D=np.clip((D+45)/80,0,1); return Image.fromarray((D.T[::-1]*255).astype(np.uint8))
Y=sorted(glob.glob(W+'muz/*.ogg')); B={}
im=Image.new('L',(1300,130*len(Y)//2+130)); d=ImageDraw.Draw(im)
for i,f in enumerate(Y):
    y=coz(f); B[os.path.basename(f)[:-4]]=bant(y); s=spek(y,640); im.paste(s,((i%2)*650,(i//2)*130)); d.text(((i%2)*650+4,(i//2)*130+2),os.path.basename(f),fill=255)
im.save(W+'yatak.png')
K=list(B); m=np.array([[fark(B[a],B[b]) for b in K] for a in K]); print('ortalama fark dB',m[np.triu_indices(len(K),1)].mean().round(1)); L=sorted((m[i,j],K[i],K[j]) for i in range(len(K)) for j in range(i)); print('en yakin',[(round(a,1),b,c) for a,b,c in L[:12]])
G=collections.defaultdict(list)
for f in glob.glob(W+'snd4/*.ogg'): G[re.sub(r'_\d+$','',os.path.basename(f)[:-4])].append(f)
R={}
for k,v in G.items():
    ys=[coz(f) for f in sorted(v)]; bb=[bant(y) for y in ys]; ic=np.mean([fark(a,b) for i,a in enumerate(bb) for b in bb[:i]]); R[k]=np.mean(bb,0); c=np.exp((10**(R[k]/10)*np.log(np.sqrt(ed[1:]*ed[:-1]))).sum()/(10**(R[k]/10)).sum()); print(k,len(v),'sn',round(np.mean([len(y) for y in ys])/44100,2),'merkez',int(c),'ici',round(ic,1),'tepe',round(max(np.abs(y).max() for y in ys),2),end=' | ')
print()
A=[k for k in R if k[:3]=='ad_']; print('adim farklari',[(a[3:],b[3:],round(fark(R[a],R[b]),1)) for i,a in enumerate(A) for b in A[:i]])
A=[k for k in R if k[:2]=='m_']; print('vurus farklari',[(a[2:],b[2:],round(fark(R[a],R[b]),1)) for i,a in enumerate(A) for b in A[:i]])
