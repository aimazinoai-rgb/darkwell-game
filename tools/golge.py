# tools/golge.sh çıktıları (klasör/<etiket>.json) → public/assets/golge.json : kaynaklar tekil, tarifler etiketli ('*': 4+ etikette görülen)
import json,sys,glob,os
src=[];si={};rec=[];ri={};tg={}
def S(x):
    if x not in si: si[x]=len(src); src.append(x)
    return si[x]
for f in sorted(glob.glob(sys.argv[1]+'/*.json')):
    t=os.path.basename(f)[:-5].split('__')[0]
    for q in json.load(open(f)):
        q['v']=S(q['v']);q['f']=S(q['f']); k=json.dumps(q,sort_keys=True)
        if k not in ri: ri[k]=len(rec); rec.append(q)
        tg.setdefault(ri[k],set()).add(t)
out={}
for i,ts in tg.items():
    for t in(['*'] if len(ts)>3 else sorted(ts)): out.setdefault(t,[]).append(i)
json.dump(dict(src=src,r=rec,tag=out),open('public/assets/golge.json','w'),separators=(',',':'),ensure_ascii=False); print('kaynak',len(src),'tarif',len(rec),'boyut KB',os.path.getsize('public/assets/golge.json')//1024,{k:len(v) for k,v in out.items()})
