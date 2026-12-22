# mevcut aile seslerine tını olarak en yakın adayları seçer, yüksekliği aileyle eşitler, ogg yazar
import sys,json,os,re,glob,pickle,subprocess,collections,numpy as np,soundfile as sf,librosa
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
SND,EV,META,OUT=sys.argv[1:5]; SR=32000
src=open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'fsd2.py')).read(); ns={'np':np,'librosa':librosa,'SR':SR}; a=src.index('def feat'); exec(src[a:src.index('def events')],ns); feat=ns['feat']
FAM=json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'fam.json')))
base=collections.defaultdict(list); vol=collections.defaultdict(list)
pr=lambda y:np.sqrt(np.convolve(y**2,np.ones(1600)/1600,'same').max()+1e-9)
for f in json.load(open(SND+'/manifest.json')):
    fam=re.sub(r'_\d+$','',f[:-4])
    if fam not in FAM: continue
    y,_=librosa.load(SND+'/'+f,sr=SR); base[fam].append(feat(y)); vol[fam].append(pr(y))
ev=collections.defaultdict(list)
for p in glob.glob(EV+'/ev*.pkl'):
    for r in pickle.load(open(p,'rb')): ev[r[0]].append(r)
allf=np.stack([r[3] for l in ev.values() for r in l]); mu,sd=allf.mean(0),allf.std(0)+1e-3
info={}
for s in ('dev','eval'): info.update(json.load(open(f'{META}/{s}_clips_info_FSD50K.json')))
import csv
lab={}
for q in ('dev','eval'):
    for r in csv.DictReader(open(f'{META}/{q}.csv')): lab[r['fname']]=set(r['labels'].split(','))
NO={'Meow','Purr','Cat','Burping_and_eructation','Giggle','Chuckle_and_chortle','Cheering','Crowd','Chatter','Applause','Clapping','Conversation','Human_group_actions','Toilet_flush','Computer_keyboard','Typing','Camera','Doorbell','Bicycle','Bicycle_bell','Skateboard','Chicken_and_rooster','Fowl','Bird','Crow','Gull_and_seagull','Clock','Tick-tock','Microwave_oven','Printer','Sneeze','Chewing_and_mastication','Musical_instrument','Sink_(filling_or_washing)','Bathtub_(filling_or_washing)','Alarm','Livestock_and_farm_animals_and_working_animals','Computer','Finger_snapping'}
IMPX={'v_imp_atk','v_imp_die','v_imp_hurt'}
for f in list(ev): ev[f]=[r for r in ev[f] if not (lab[r[1]]&(NO-({'Musical_instrument'} if f=='i_holy' else set()))) and not (f in IMPX and not lab[r[1]]&{'Screech','Screaming'})]
for f,w in {'step':210,'hit':220,'urnbreak':170,'drop_armor':130,'drop_weapon':130,'swing':110,'whirl':90,'dash':90,'metal':130,'bash':130,'hitbone':110,'boom':100,'smallboom':110,'i_fire':90,'c_fire':70,'i_blood':70,'c_blood':50,'firebolt':110,'trap':80,'equip':80,'fireball':60,'gold':50,'i_lightning':60,'quake':60,'meteor':60,'i_cold':70,'c_cold':50,'frost':50,'drop':90,'mdie':100,'mgrowl':110,'roar':80,'rain':110}.items(): FAM[f]['want']=w
os.makedirs(OUT,exist_ok=True); pool={}; cred={}; rep=[]; used=collections.Counter()
order=sorted(FAM,key=lambda f:len(ev[f])/max(1,FAM[f]['want']))
for fam in order:
    B=(np.stack(base[fam])-mu)/sd; L=ev[fam]
    if not L: rep.append((fam,0,0)); continue
    X=(np.stack([r[3] for r in L])-mu)/sd; W=np.ones(X.shape[1]); W[-3:]=2.2; W[:4]=1.6
    D=np.sqrt((((X[:,None]-B[None])*W)**2).mean(2)).min(1)
    if len(B)>1: d=np.sqrt((((B[:,None]-B[None])*W)**2).mean(2)); np.fill_diagonal(d,9); spread=float(np.median(d.min(1)))
    else: spread=.9
    lim=max(1.15,min(1.7,spread*1.6)); o=np.argsort(D); g=float(np.median(vol[fam])); k=0
    for i in o:
        if D[i]>lim or k>=FAM[fam]['want']: break
        r=L[i]
        if used[r[1]]>=2 and fam!='step': continue
        y=r[4].astype('f4')/32768; y=y*min(g/pr(y),.97/np.abs(y).max()); k+=1; used[r[1]]+=1
        w=f'{OUT}/{fam}_{k}.wav'; sf.write(w,y,SR); cred.setdefault(r[1],[]).append(f'{fam}_{k}')
    pool[fam]=k; rep.append((fam,k,FAM[fam]['want'],round(lim,2)))
json.dump(pool,open(OUT+'/pool.json','w'),separators=(',',':'))
def L(u): return 'CC0' if '/zero/' in u else 'CC BY '+u.rstrip('/').split('/')[-1]
with open(OUT+'/CREDITS.md','w') as f:
    f.write('# Ses havuzu kaynakları\n\nFSD50K (Fonseca ve ark., Zenodo 4060432; Hugging Face Fhrozen/FSD50k) içinden yalnız CC0 ve CC BY lisanslı Freesound kayıtları. Kesildi, yüksekliği eşitlendi, bir kısmının perdesi değiştirildi.\n\n| Freesound | Kaydeden | Lisans | Dosyalar |\n|---|---|---|---|\n')
    for k,v in sorted(cred.items(),key=lambda x:int(x[0])): f.write(f"| [{k}](https://freesound.org/s/{k}/) | {info[k].get('uploader','')} | {L(info[k]['license'])} | {' '.join(v)} |\n")
print(sum(pool.values()),len(cred)); print(' '.join(f'{r[0]}:{r[1]}/{r[2]}' for r in rep))
