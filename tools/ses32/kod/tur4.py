import json,sys
S=sys.argv[1]; T={e['f']:e['text'] for e in json.load(open(S+'/eski.json'))}; o=[]
R=json.load(open(S+'/ref.json')); R+=[dict(v='elif',ad='elifC',ref='ham/1_elif_2_23.wav'),dict(v='elif',ad='elifD',ref='ham/2_elif_2_77.wav')]; json.dump(R,open(S+'/ref.json','w')); R={r['ad']:r for r in R}
G2="starving giant, slow heavy breathing, low and pained, a long pause after every sentence"; G3="low growling threat, slow and heavy, grinding every word, not shouting"
E1="tired but firm, calm, pauses between sentences"; E2="frightened and pleading, quiet urgent voice, pauses"; E3="defiant, firm steady voice, natural pitch, not shouting"
def a(ad,n,st,s,text=None):
    r=R[ad]; o.append(dict(f=f'4_{ad}_{n}_{s}',v=r['v'],n=str(n),ad=ad,text=text or T[f"{r['v']}_{n}"],tarif=st,tohum=s,ref=r['ref'],cfg=2.0,adim=10))
for s in (5,19,64):
    for g in ('gorvanA','gorvanB'): a(g,2,G2,s,"Açım... Hâlâ açım... Neden hâlâ açım?"); a(g,3,G3,s)
    for e in ('elifA','elifB'): a(e,3,E3,s)
    if s!=64:
        for e in ('elifC','elifD'): a(e,1,E1,s); a(e,2,E2,s); a(e,3,E3,s)
json.dump(o,open(S+'/tur4.json','w'),ensure_ascii=False,indent=1); print(len(o))
