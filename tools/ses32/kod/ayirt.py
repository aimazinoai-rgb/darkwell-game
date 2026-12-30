import json,sys,numpy as np
S=sys.argv[1]; X={}
for q in ('tur1','tur2','tur3','tur4','eski'):
    for x in json.load(open(f'{S}/{q}.olc.json')): X[x['f']]=np.array(x['emb'])/np.linalg.norm(x['emb'])
G={}
for k,v in json.load(open(S+'/secim.json')).items():
    G[k+'_eski']=[X[f'{k}_{n}'] for n in(1,2,3)]
    for a in 'AB': G[k+a]=[X[f] for f in v[a]]
K=list(G); print(' '*12,*(k[:9].rjust(9) for k in K))
for a in K: print(a.ljust(12),*('%9.2f'%np.mean([p@q for i,p in enumerate(G[a]) for j,q in enumerate(G[b]) if a!=b or i<j]) for b in K))
