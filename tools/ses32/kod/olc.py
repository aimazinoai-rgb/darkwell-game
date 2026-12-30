"""olc.py <S> <isler.json> <dizin> <uzanti> : satir basina olcum -> <isler>.olc.json"""
import sys,json,re,difflib,os,warnings; warnings.filterwarnings('ignore')
import numpy as np, librosa, torch
from faster_whisper import WhisperModel
S,J,D,X=sys.argv[1:5]
W=S+'/model/faster-whisper-large-v3-turbo-ct2'; W=W if os.path.exists(W+'/model.bin') else S+'/model/whisper-medium'
m=WhisperModel(W,device='cpu',compute_type='int8',cpu_threads=2); torch.set_num_threads(2)
from speechmos import dnsmos
N=lambda s:re.sub(r'[^a-zçğıöşü ]','',re.sub(r'\b9\b','dokuz',s).replace('â','a').replace('İ','i').replace('I','ı').lower())
try:
    from speechbrain.inference.speaker import EncoderClassifier
    E=EncoderClassifier.from_hparams(S+'/model/spkrec-ecapa-voxceleb',savedir=S+'/model/spkrec-ecapa-voxceleb')
except Exception as e: E=None; print('ecapa yok',repr(e)[:200])
def olc(f,text):
    y,_=librosa.load(f,sr=48000); y16=librosa.resample(y,orig_sr=48000,target_sr=16000)
    t=' '.join(s.text for s in m.transcribe(y16,language='tr',beam_size=5,condition_on_previous_text=False)[0]).strip()
    r=difflib.SequenceMatcher(None,N(text).replace(' ',''),N(t).replace(' ','')).ratio()
    h=480; e=librosa.feature.rms(y=y,frame_length=1440,hop_length=h)[0]; db=20*np.log10(e+1e-7); ref=np.percentile(db,95); on=db>ref-32
    ix=np.where(on)[0]; a,b=ix[0],ix[-1]; P=[];c=0
    for k in range(a,b+1):
        if on[k]:
            if c*.01>=.15:P.append(round(c*.01,2))
            c=0
        else:c+=1
    d=(b-a)*.01
    L=librosa.power_to_db((np.abs(librosa.stft(y,n_fft=4096))**2).mean(1)); fr=np.fft.rfftfreq(4096,1/48000); L=np.convolve(L,np.ones(20)/20,'same'); bw=fr[np.where(L>L.max()-50)[0][-1]]
    p=10**(L/10); r99=int(fr[np.searchsorted(np.cumsum(p)/p.sum(),.99)]); hi=10*np.log10(p[(fr>5000)&(fr<12000)].sum()/p.sum())
    f0,v,_=librosa.pyin(y16,fmin=50,fmax=500,sr=16000,frame_length=1024); f0=f0[v]; md=float(np.median(f0)) if len(f0) else 0; st=float(np.std(12*np.log2(f0/md))) if len(f0) else 0
    q=dnsmos.run(np.clip(y16,-1,1),16000)
    z=E.encode_batch(torch.tensor(y16[None])).squeeze().numpy().tolist() if E else None
    return dict(oran=round(r,2),yazi=t,sure=round(d,2),hks=round(len(re.sub(r'[^\w]','',text))/d,1),hks_konus=round(len(re.sub(r'[^\w]','',text))/(d-sum(P)),1),dur=P,isaret=len(re.findall(r'[.,;:!?…]+(?=\s)',text)),bant=int(bw),r99=r99,hi=round(float(hi),1),f0=round(md),f0st=round(st,1),mos=round(float(q['ovrl_mos']),2),sig=round(float(q['sig_mos']),2),tepe=round(float(abs(y).max()),2),bas=round(a*.01,2),son=round(len(y)/48000-b*.01,2),emb=z)
if __name__=='__main__':
    K=J.replace('.json','.olc.json'); out=json.load(open(K)) if os.path.exists(K) and '--ek' in sys.argv else []; var={x['f'] for x in out}
    for j in json.load(open(J)):
        f=f"{D}/{j['f']}.{X}"
        if j['f'] in var or not os.path.exists(f): continue
        o=olc(f,j['text']); out.append({**j,**o})
        print(j['f'],*(f'{k}={o[k]}' for k in('oran','sure','hks','dur','isaret','bant','r99','hi','f0','f0st','sig','mos','tepe','son')),'|',o['yazi'] if o['oran']<.97 else 'ok',flush=True)
        json.dump(out,open(J.replace('.json','.olc.json'),'w'),ensure_ascii=False)
