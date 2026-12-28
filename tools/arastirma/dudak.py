# denetim: metin + ses gücü ile ağız çizelgesi (modelsiz), kapsama ve boyut ölçümü
import json,subprocess,numpy as np
J={j['id']:j for j in json.load(open('../kar_arac/isler.json'))}; X=set(json.load(open('public/assets/vo/index.json'))); print('metni bulunan kayıt',len(X&set(J)),'/',len(X)); from collections import Counter; print(Counter(J[k]['v'] for k in X if k in J))
AG={**dict.fromkeys('bpm','kapali'),**dict.fromkeys('fv','disdudak'),**dict.fromkeys('ouöü','yuvarlak'),**dict.fromkeys('ae','acik'),**dict.fromkeys('ıi','gergin')}
top=0; iz={}; R=[]
for k in sorted(X&set(J)):
    w=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f'public/assets/vo/{k}.ogg','-ac','1','-ar','16000','-f','f32le','-'],capture_output=True).stdout,np.float32); n=len(w)//533; r=np.sqrt((w[:n*533].reshape(n,533)**2).mean(1)); ses=r>r.max()*.06; s=J[k]['s'].lower(); unl=sum(c in 'aeıioöuü' for c in s); R.append(unl/(ses.sum()/30)); top+=n
print('kare toplamı (30/sn)',top,'| hece/sn ort',np.mean(R).round(2),'min',min(R).__round__(2),'max',max(R).__round__(2)); print('1 bayt ağız + 1 bayt açıklık ham boyut KB',top*2//1024)
