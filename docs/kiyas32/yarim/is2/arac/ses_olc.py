# Kayıtları ölçer: gürlük, tepe, tayf farkı, 30 sn'de ayrı dosya, en sık dosya, adım–ayak basışı farkı, sessizlik
# python3 -I tools/ses/ses_olc.py <kayıt klasörü>
import sys,glob,json,re,subprocess,os,collections,numpy as np
from scipy.signal import resample_poly
D=sys.argv[1]; ed=np.geomspace(60,14000,25); B={}; O={}
def oku(f): p=subprocess.run(['ffmpeg','-v','error','-i',f,'-ac','2','-ar','44100','-f','f32le','-'],capture_output=True).stdout; return np.frombuffer(p,np.float32).reshape(-1,2)
def bant(y,n=8192):
    P=sum(np.abs(np.fft.rfft(y[i:i+n]*np.hanning(n)))**2 for i in range(0,len(y)-n,n//2)); f=np.fft.rfftfreq(n,1/44100); b=np.array([P[(f>=a)&(f<c)].sum() for a,c in zip(ed,ed[1:])]); return 10*np.log10(b/b.sum()+1e-9)
for f in sorted(glob.glob(D+'/*.wav')):
    ad=os.path.basename(f)[:-4]; j=json.load(open(f[:-4]+'.json')); e=subprocess.run(['ffmpeg','-hide_banner','-i',f,'-af','ebur128=peak=true','-f','null','-'],capture_output=True,text=True).stderr
    I=float(re.findall(r'I:\s+(-?[\d.]+|-inf) LUFS',e)[-1]); P=re.findall(r'Peak:\s+(-?[\d.]+|-inf) dBFS',e)[-1]; y=oku(f); m=y.mean(1); B[ad]=np.maximum(bant(m),-45)
    S=[s for s in j['ses']]; c=collections.Counter(s[1] for s in S); tur=collections.Counter(re.sub(r'_\d+\.\w+$','',s[1]).split('/')[-1] for s in S); art=0; son={}
    for s in S:
        k=re.sub(r'_\d+\.\w+$','',s[1]); art+=son.get(k)==s[1]; son[k]=s[1]
    A=[s[0]+s[2]*1000 for s in S if re.search(r'/(step|ad_)',s[1]) and not 'ad_su' in s[1]] or [s[0] for s in S if '/ad_' in s[1]]; fk=[min((abs(t-a) for a in A),default=999) for t in j['ayak']]
    kir=int((np.abs(y)>.999).sum()); print(f"{ad:14s} yer={j.get('yer')} LUFS {I:6.1f} tepe {P} kırpık {kir} | çalınan {len(S)} ayrı dosya {len(c)} ayrı ses {len(tur)} arka arkaya {art} | en sık {c.most_common(3)} | ayak {len(j['ayak'])} adım {len(A)} fark ort/%90 {np.median(fk) if fk else 0:.0f}/{np.percentile(fk,90) if fk else 0:.0f} ms fps {j['fps']}")
    print('    ',dict(tur.most_common(14))); O[ad]=set(tur)
    if j.get('not'): print('    ',j['not'])
    if ad=='gorvan':
        h=4410*2; r=[10*np.log10(np.mean(m[i:i+h]**2)+1e-10) for i in range(0,len(m)-h,h)]; print('     0,2 sn düzey:',' '.join(f'{int(np.mean(r[i:i+5]))}' for i in range(0,len(r)-4,5)))
K=[k for k in B if k[:3] in('gez','ova')]
if len(K)>1:
    m=np.array([[np.mean(np.abs(B[a]-B[b])) for b in K] for a in K]); u=np.triu_indices(len(K),1); print('yerler arası tayf farkı ort',m[u].mean().round(1),'en az',m[u].min().round(1)); print([(K[a],K[b],round(m[a,b],1)) for a,b in zip(*u)])
K=[k for k in B if k[:4]=='suru']
for i,a in enumerate(K):
    for b in K[:i]: print('ortak ses oranı',a,b,round(len(O[a]&O[b])/len(O[a]|O[b]),2))
