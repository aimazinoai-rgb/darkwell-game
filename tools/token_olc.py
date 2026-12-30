import json,glob,os,datetime as D
B='/root/.claude/projects/-home-user-darkwell-game/'
ts=lambda s:D.datetime.fromisoformat(s.replace('Z','+00:00'))
for f in glob.glob(B+'**/*.jsonl',recursive=True):
    s={};im=0
    for l in open(f,errors='replace'):
        try:d=json.loads(l)
        except: continue
        m=d.get('message') or {}
        if d.get('type')=='assistant' and m.get('usage'):
            s.setdefault(m['id'],(ts(d['timestamp']),m['usage']))
        if isinstance(m.get('content'),list):
            for b in m['content']:
                if b.get('type')=='tool_result' and isinstance(b.get('content'),list): im+=sum(y.get('type')=='image' for y in b['content'])
    v=sorted(s.values(),key=lambda x:x[0])
    if len(v)<5: continue
    try:n=json.load(open(f.replace('.jsonl','.meta.json'))).get('description','')[:30]
    except: n='MÜDÜR'
    w5=w1=mis=mn=0;gaps=[]
    for i,(t,u) in enumerate(v):
        c=u.get('cache_creation') or {}; w5+=c.get('ephemeral_5m_input_tokens',0); w1+=c.get('ephemeral_1h_input_tokens',0)
        w=u.get('cache_creation_input_tokens',0)
        if i and w>40000 and w>.4*(w+u.get('cache_read_input_tokens',0)):
            mis+=w;mn+=1;gaps.append(round((t-v[i-1][0]).total_seconds()/60))
    late=sum((u.get('cache_read_input_tokens')or 0) for t,u in v if (u.get('cache_read_input_tokens')or 0)>150000)
    allr=sum((u.get('cache_read_input_tokens')or 0) for t,u in v)
    print(f"{n:30} 5dk{w5/1e6:.2f} 1sa{w1/1e6:.2f} yenidenyazma {mn}x {mis/1e6:.2f}M ara(dk){gaps[:16]} resim{im} 150k+okuma%{100*late//max(allr,1)}")
