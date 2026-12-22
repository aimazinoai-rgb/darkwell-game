# 1) aday klipleri indir, en güçlü olayı kes, öznitelik çıkar  2) ayrı betik seçer. python -I fsd2.py META OUT PARCA/TOPLAM
import sys,json,csv,io,os,random,hashlib,subprocess,numpy as np,urllib.request
from concurrent.futures import ThreadPoolExecutor
import soundfile as sf, librosa
from scipy.signal import resample_poly
META,OUT,part=sys.argv[1:4]; pi,pn=map(int,part.split('/'))
FAM=json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'fam.json')))
info={};lab={}
for s in ('dev','eval'):
    info.update({k:(v,s) for k,v in json.load(open(f'{META}/{s}_clips_info_FSD50K.json')).items()})
    for r in csv.DictReader(open(f'{META}/{s}.csv')): lab[r['fname']]=set(r['labels'].split(','))
ok=sorted(k for k,(v,_) in info.items() if '/by/' in v['license'] or '/zero/' in v['license'])
BAN={'Music','Speech','Singing','Vehicle','Child_speech_and_kid_speaking','Laughter','Fart','Telephone','Engine'}
jobs={}
rnd=random.Random(7)
for f,F in FAM.items():
    c=[k for k in ok if (lab[k]&set(F['l'])) and not (lab[k]&(BAN-set(F['l']))) and not (lab[k]&set(F.get('no',[])))]
    rnd.shuffle(c)
    for k in c[:F['c']]: jobs.setdefault(k,[]).append(f)
keys=sorted(jobs)[pi::pn]
SR=32000
def feat(y):
    m=librosa.feature.mfcc(y=y,sr=SR,n_mfcc=14,n_fft=1024,hop_length=256); c=librosa.feature.spectral_centroid(y=y,sr=SR,n_fft=1024,hop_length=256)[0]; e=np.abs(y); pk=np.argmax(e)/SR
    return np.concatenate([m[1:].mean(1),m[1:].std(1),[np.log2(c.mean()+50)*12,np.log2(len(y)/SR+.03)*10,min(pk,.5)*40]]).astype('f4')
def events(y,mx,n):
    h=320; r=np.sqrt(np.convolve(y**2,np.ones(h*2)/(h*2),'same')[::h]+1e-12); pk=r.max(); fl=np.percentile(r,10)
    if pk<.004 or 20*np.log10(pk/(fl+1e-7))<22: return []
    out=[]; used=np.zeros(len(r),bool)
    for _ in range(n):
        q=np.where(used,0,r); i=int(q.argmax())
        if q[i]<pk*.35: break
        a=i
        while a>0 and r[a-1]>r[i]*.06 and i-a<int(.25*SR/h) and not used[a-1]: a-=1
        b=i; L=int(mx*SR/h)
        while b<len(r)-1 and r[b+1]>max(r[i]*.03,fl*1.5) and b-a<L and not used[b+1]: b+=1
        used[max(0,a-3):b+4]=True
        s=y[max(0,(a-1)*h):(b+1)*h].copy()
        if len(s)<.06*SR: continue
        k=min(len(s)//3,int(.06*SR)); s[-k:]*=np.linspace(1,0,k)**1.5; s[:64]*=np.linspace(0,1,64); out.append(s)
    return out
def get(k):
    v,s=info[k]; u=f'https://huggingface.co/datasets/Fhrozen/FSD50k/resolve/main/clips/{s}/{k}.wav'
    for t in range(3):
        try: return k,urllib.request.urlopen(u,timeout=30).read()
        except Exception as e: err=e
    return k,None
res=[]; miss=0
with ThreadPoolExecutor(12) as ex:
    for k,b in ex.map(get,keys):
        if not b: miss+=1; continue
        try:
            y,sr=sf.read(io.BytesIO(b),dtype='float32',always_2d=True); y=y.mean(1)[:sr*20]
            y=resample_poly(y,320,441) if sr==44100 else librosa.resample(y,orig_sr=sr,target_sr=SR)
            for f in jobs[k]:
                F=FAM[f]; p=F.get('p',1); z=y if p==1 else resample_poly(y,100,int(100*p))
                for j,s in enumerate(events(z,F['mx'],F.get('n',1))): 
                    if np.mean(np.abs(s)>.985*np.abs(s).max())>.02: continue
                    res.append((f,k,j,feat(s),(s/np.abs(s).max()*30000).astype('i2')))
        except Exception as e: miss+=1
import pickle; pickle.dump(res,open(f'{OUT}/ev{pi}.pkl','wb')); print(pi,len(keys),len(res),'eksik',miss)
