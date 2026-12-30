"""birlestir.py <S> : secim.json {baba:{A:[f1,f2,f3],B:[...]},...} -> son/*.mp3 + cizelge. Yalniz kirpma, cumle arasi boslugu en az esige tamamlama, duzey esitleme."""
import sys,json,re,subprocess,numpy as np,soundfile as sf,pyloudnorm as pl
from faster_whisper import WhisperModel
import librosa
S=sys.argv[1]; SR=48000; Q=json.load(open(S+'/secim.json')); ESK={x['f']:x for x in json.load(open(S+'/eski.json'))}
W=WhisperModel(S+'/model/faster-whisper-large-v3-turbo-ct2',device='cpu',compute_type='int8',cpu_threads=3)
def kirp(y,bas=.05,son=.22):
    h=480; e=np.array([np.sqrt((y[i:i+960]**2).mean()+1e-12) for i in range(0,len(y),h)]); db=20*np.log10(e); on=np.where(db>np.percentile(db,95)-38)[0]
    a=max(0,int(on[0]*h-bas*SR)); b=min(len(y),int(on[-1]*h+960+son*SR)); y=y[a:b].copy()
    n=int(.02*SR); y[:n]*=np.linspace(0,1,n); n=min(int(.12*SR),len(y)); y[-n:]*=np.linspace(1,0,n)**.7; return y
def duraklat(y,text,ad):
    """her noktalamada: en yakin sessizligi bul, esigin altindaysa ortasina sessizlik ekle"""
    y16=librosa.resample(y,orig_sr=SR,target_sr=16000); w=[x for s in W.transcribe(y16,language='tr',beam_size=5,word_timestamps=True)[0] for x in s.words]
    tw=text.split(); ek=[]; h=240; db=20*np.log10(np.array([np.sqrt((y[i:i+480]**2).mean()+1e-12) for i in range(0,len(y),h)])); th=np.percentile(db,95)-28
    if len(tw)!=len(w): print('  kelime sayisi farkli',ad,len(tw),len(w)); 
    for i,t in enumerate(tw[:-1]):
        m=re.search(r'[.,;:!?…]+$',t)
        if not m: continue
        hed=.7 if '..' in m[0] else .22 if m[0] in ',:' else .38 if m[0]==';' else .5
        if ESK_N==3 or text.startswith(('Kasap','Vur')): hed=min(hed,.35)
        k=min(range(len(w)),key=lambda q:(abs(q-i*len(w)/len(tw)) + (0 if w[q].word.strip().lower()[:3]==t.lower()[:3] else 5)))
        c=int((w[k].end+(w[k+1].start if k+1<len(w) else w[k].end))/2*SR/h); a=int((w[k].start+w[k].end)/2*SR/h); b=int((w[k+1].start+w[k+1].end)/2*SR/h) if k+1<len(w) else c+40; seg=np.where(db[a:b]<th)[0]+a
        if not len(seg): ek.append((None,t)); continue
        runs=np.split(seg,np.where(np.diff(seg)>1)[0]+1); r=max(runs,key=len); g=len(r)*h/SR
        if g<.04: ek.append((None,t)); continue
        ek.append((int((r[0]+len(r)/2)*h),t,round(g,2),max(0,hed-g)))
    print('  ',ad,[(e[1],e[2],'+%.2f'%e[3]) if e[0] else (e[1],'BOSLUK YOK') for e in ek])
    for e in sorted([e for e in ek if e[0]],key=lambda e:-e[0]):
        n=int(e[3]*SR)
        if n<480: continue
        y=np.concatenate([y[:e[0]]*1,np.zeros(n),y[e[0]:]]); f=96
        y[e[0]-f:e[0]]*=np.linspace(1,0,f); y[e[0]+n:e[0]+n+f]*=np.linspace(0,1,f)
    return y
M=pl.Meter(SR,block_size=.4)
def duzey(y,h=-18):
    y=y*10**((h-M.integrated_loudness(np.pad(y,SR//2)))/20); p=abs(y).max()
    return y*(.891/p) if p>.891 else y   # -1 dB tepe; sikistirma yok
z=lambda s:np.zeros(int(s*SR)); C={}; I=[]
for k,q in Q.items():
    P=[];t=0;C[k]=[]
    def ekle(y,ad=None):
        global t
        if ad: C[k].append((ad,round(t,2),round(t+len(y)/SR,2)))
        P.append(y); t+=len(y)/SR
    t=0
    for n in (1,2,3):
        ESK_N=n; y=duzey(librosa.load(f'{S}/eski/{k}_{n}.wav',sr=SR)[0]); ekle(y,f'eski {n}'); ekle(z(.45 if n<3 else 1))
    for a in 'AB':
        for n in (1,2,3):
            ESK_N=n; tx=ESK[f'{k}_{n}']['text']; y,_=sf.read(f"{S}/ham/{q[a][n-1]}.wav"); y=duzey(duraklat(kirp(y),tx,q[a][n-1])); f=f'{k}_{a}_{n}'; sf.write(f'{S}/son/{f}.wav',y,SR); I.append(dict(f=f,v=k,text=tx,kaynak=q[a][n-1]))
            ekle(y,f'{a} {n}'); ekle(z(.45 if n<3 else 1 if a=='A' else .2))
    sf.write(f'{S}/son/{k}.wav',np.concatenate(P),SR); subprocess.run(['ffmpeg','-v','error','-y','-i',f'{S}/son/{k}.wav','-ar','48000','-ac','2','-b:a','192k',f'{S}/son/{k}.mp3'],check=True)
json.dump(I,open(S+'/sonuc.json','w'),ensure_ascii=False); json.dump(C,open(S+'/cizelge.json','w')); [print(k,v) for k,v in C.items()]
