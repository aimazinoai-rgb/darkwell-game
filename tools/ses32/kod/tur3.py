import json,sys
S=sys.argv[1]; E=json.load(open(S+'/eski.json')); R=json.load(open(S+'/ref.json'))
st=json.load(open(S+'/stil.json')); o=[]
for r in R:
    for t in r.get('tohum',[11,23,42]):
        for e in E:
            if e['v']!=r['v']: continue
            n=e['f'][-1]; o.append(dict(f=f"{r.get('tur','3')}_{r['ad']}_{n}_{t}",v=r['v'],n=n,ad=r['ad'],text=r.get('metin',{}).get(n,e['text']),tarif=st[r['v']][n],tohum=t,ref=r['ref'],cfg=2.0,adim=14))
json.dump(o,open(S+'/'+sys.argv[2],'w'),ensure_ascii=False,indent=1); print(len(o))
