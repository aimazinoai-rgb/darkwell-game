# türü belli malzemeler: başlıkta/etikette geçen + yasaklı kelimesiz -> olaylara kes, ölç, .npz
import json,re,sys,csv,glob,io,urllib.request,numpy as np,soundfile as sf,pickle,random
from concurrent.futures import ThreadPoolExecutor
from scipy.signal import resample_poly
M,OUT=sys.argv[1:3]; SR=44100; info={}; lab={}
for s in ('dev','eval'):
    for k,v in json.load(open(glob.glob(f'{M}/**/{s}_clips_info_FSD50K.json',recursive=True)[0])).items(): info[k]=(v,s)
    for r in csv.DictReader(open(glob.glob(f'{M}/**/{s}.csv',recursive=True)[0])): lab[r['fname']]=set(r['labels'].split(','))
BAN=re.compile(r'synth|cartoon|8.?bit|chip|\bui\b|beep|arcade|loop|music|melod|chord|snare|kick|drum|percuss|hat\b|cymbal|bass|laser|sci|robot|toy|comic|funny|beatbox|guitar|piano|retro|zipper|keyboard|camera|phone|\bcar\b|bell|toilet|\bcat|\bdog|baby|laugh|snack|apple|chew|eat|chip|electronic|processed|effect.?rack|gutter|rain|traffic|horn|chainsaw|pull|footstep|walk|beach|cigar|lighter|toothbrush|razor|static|radio|crowd cheer|applause|clap|firework|paper|plastic|switch|button|door|window|drawer|microwave|kitchen',re.I)
# ad: (başlık deseni, en çok klip, olay süresi, olay sayısı, yasağı atla)
R={
'et':(r'flesh|gore|squish|splat|stab|meat|butcher|squelch|wet.?(hit|impact|smack)|watermelon|slime|goo\b|mud',60,.7,3,0),
'govde':(r'punch|body.?(fall|hit|impact|slam)|thud|thump|heavy|impact|drop.*(bag|sack)|bang',90,.6,2,0),
'kemik':(r'bone|neck|celery|crack|snap|break.*(stick|branch|wood)|twig|branch',80,.5,3,0),
'celik':(r'sword|blade|armou?r|shield|clang|clank|knife|dagger|metal.?(hit|impact|clash|bang)|anvil|steel|iron',110,1.1,3,0),
'zincir':(r'\bchains?\b|chain ?mail|shackle',30,1.2,2,0),
'ahsap':(r'wood|crate|barrel|plank|timber',80,.8,2,0),
'tas':(r'rock|stone|rubble|debris|gravel|boulder|brick|slide|concrete',90,1.6,2,0),
'patlama':(r'explo|blast|detonat|cannon|mortar|artillery|howitzer',90,3.2,1,0),
'gok':(r'thunder',40,4.5,1,0),
'alev':(r'fire.?ball|flame|ignit|whoosh.*fire|fire.*(whoosh|burst|start)|torch|bonfire|match|flare|burner|fuego',70,1.6,2,0),
'cam':(r'\bice\b|icicle|glass.*(break|smash|shatter|crash)|(break|smash|shatter).*(glass|bottle|ice)|shatter',90,1.0,2,0),
'kivil':(r'electric|spark|zap|\barc|tesla|taser|short.?circuit|welding',60,.9,2,0),
'savur':(r'whoosh|swoosh|swish|swing|swipe|whip|swosh',150,.7,3,0),
'kukre':(r'growl|roar|monster|beast|creature|snarl|\blion|\bbear\b|tiger|demon|zombie|dragon|jaguar|ogre|troll',110,2.2,2,0),
'ciglik':(r'(male|man|men|warrior|battle|war|angry|pain).*(scream|yell|shout|cry|grunt)|(scream|yell|shout|grunt|agony).*(male|man|men|pain|death|war)|battle.?cry|death',90,1.8,2,0),
'kalaba':(r'battle|riot|army|mob\b|horde|war\b|fight|angry crowd|protest|medieval',40,18,1,1),
'davul':(r'taiko|frame.?drum|war.?drum|floor.?tom|bass.?drum|timpani|big.?drum|daf\b|bodhran|surdo|low.?tom',50,2.2,3,1),
'can':(r'church.?bell|big.?bell|gong|bell.?(toll|tower)|temple.?bell|tam.?tam',40,6,1,1),
'para':(r'coin|money|treasure',50,.8,3,0),
'kumas':(r'cloth|cape|fabric|leather|flag|cloak|jacket',50,.8,3,0),
'nefes':(r'breath|exhale|inhale|gasp',40,1.4,2,0),
'ruzgar':(r'\bwind|gust',40,4,1,0),
'su':(r'splash|bubbl|boil|squirt|slosh',50,1,2,0)}
rnd=random.Random(30); jobs={}
for n,(rx,c,mx,ne,ba) in R.items():
    r=re.compile(rx,re.I); L=[]
    for k,(v,s) in info.items():
        if not('/by/' in v['license'] or '/zero/' in v['license']): continue
        t=v['title']
        if not r.search(t) or ('sampling' in v['license']): continue
        if not ba and (BAN.search(t) or lab[k]&{'Music','Musical_instrument'}): continue
        if n not in('ciglik','kalaba','kukre','nefes') and lab[k]&{'Speech','Human_voice'}: continue
        L.append(k)
    rnd.shuffle(L); jobs.update({(n,k):(mx,ne) for k in L[:c]})
def events(y,mx,n):
    h=441; r=np.sqrt(np.convolve(y**2,np.ones(h*2)/(h*2),'same')[::h]+1e-12); pk=r.max(); fl=np.percentile(r,10)
    if pk<.004 or 20*np.log10(pk/(fl+1e-7))<(8 if mx>3 else 20): return []
    out=[]; used=np.zeros(len(r),bool); L=int(mx*SR/h)
    for _ in range(n):
        q=np.where(used,0,r); i=int(q.argmax())
        if q[i]<pk*.3: break
        a=i
        while a>0 and r[a-1]>r[i]*.05 and i-a<int(.6*SR/h) and not used[a-1]: a-=1
        b=i
        while b<len(r)-1 and (r[b+1]>max(r[i]*.02,fl*1.4) or mx>=18) and b-a<L and not used[b+1]: b+=1
        used[max(0,a-3):b+4]=True; s=y[max(0,(a-1)*h):(b+1)*h].copy()
        if len(s)<.05*SR: continue
        k=min(len(s)//3,int(.08*SR)); s[-k:]*=np.linspace(1,0,k)**1.5; s[:48]*=np.linspace(0,1,48); out.append(s)
    return out
def get(j):
    (n,k),(mx,ne)=j; v,s=info[k]; u=f'https://huggingface.co/datasets/Fhrozen/FSD50k/resolve/main/clips/{s}/{k}.wav'
    for t in range(3):
        try:
            y,sr=sf.read(io.BytesIO(urllib.request.urlopen(u,timeout=30).read()),dtype='float32',always_2d=True); y=y.mean(1)[:sr*30]
            if sr!=SR: y=resample_poly(y,SR,sr)
            return [(n,k,info[k][0]['title'],info[k][0]['uploader'],info[k][0]['license'],e) for e in events(y,mx,ne)]
        except Exception as ex: err=ex
    return []
D={}
with ThreadPoolExecutor(14) as ex:
    for i,L in enumerate(ex.map(get,jobs.items())):
        for q in L: D.setdefault(q[0],[]).append(q[1:])
        if i%100==0: print(i,len(jobs),flush=True)
pickle.dump(D,open(OUT,'wb')); print({k:len(v) for k,v in D.items()})
