import json,sys,numpy as np
S,N,k=sys.argv[1:4]; n=lambda a,b:a@b/np.linalg.norm(a)/np.linalg.norm(b); J=json.load(open(f'{S}/{N}.olc.json')); R={r['ad']:r['ref'][4:-4] for r in json.load(open(S+'/ref.json'))}; E={}
for q in ('tur1','tur2'):
    for x in json.load(open(f'{S}/{q}.olc.json')): E[x['f']]=np.array(x['emb'])
for x in sorted(J,key=lambda x:x['f']):
    if x['v']!=k: continue
    print(x['f'],x['oran'],f"{x['sure']}s",x['hks'],[p for p in x['dur']],'r99',x['r99'],'f0',x['f0'],x['f0st'],'sig',x['sig'],x['mos'],'ben %.2f'%n(np.array(x['emb']),E[R[x['ad']]]),'' if x['oran']>.985 else x['yazi'])
