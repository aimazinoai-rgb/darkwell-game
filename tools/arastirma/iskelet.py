import json,struct,sys,glob
def G(f):
    d=open(f,'rb').read(); n=struct.unpack('<I',d[12:16])[0]; return json.loads(d[20:20+n]),d[28+n:]
B,_=G('/tmp/claude-0/s/188944502606/scratchpad/paket31/public/assets/hero/m_lo.glb')
def is_(g):
    s=max(g['skins'],key=lambda s:len(s['joints'])); return {g['nodes'][j]['name']:g['nodes'][j] for j in s['joints']}
b=is_(B); print('bizim',len(b),B.get('extensionsUsed'))
for f in sys.argv[1:]:
    g,_=G(f); k=is_(g); 
    fark=0
    for n in b:
        if n in k:
            x=b[n].get('rotation',[0,0,0,1]); y=k[n].get('rotation',[0,0,0,1]); fark=max(fark,1-abs(sum(p*q for p,q in zip(x,y))))
    print(f,len(k),'ortak',len(set(b)&set(k)),'eksik',list(set(b)-set(k))[:5],'en büyük dinlenme farkı 1-|q.q|',round(fark,5),[a['name'] for a in g['animations']],len(g['animations'][0]['channels']),'pelvis',b['pelvis'].get('translation'),k['pelvis'].get('translation'),'uyluk',b['calf_l'].get('translation'),k['calf_l'].get('translation'))
