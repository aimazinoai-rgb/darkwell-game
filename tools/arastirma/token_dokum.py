# Oturumun ve alt ajanların token dökümü: python3 -I tools/arastirma/token_dokum.py
import json,glob,os,collections
P='/root/.claude/projects/-home-user-darkwell-game/'
import sys; S=sys.argv[1] if len(sys.argv)>1 else max(glob.glob(P+'*.jsonl'),key=os.path.getmtime)[:-6]  # oturum kaydı (uzantısız)
def cost(u): return (u['in']*1+u['cw']*2+u['cr']*.1+u['out']*5)/1e6  # girdi-esdeger milyon
def scan(f):
    U={}; tools=collections.Counter(); size=collections.Counter(); names={}; trig=collections.Counter(); per=[]; peak=0
    for l in open(f):
        try:j=json.loads(l)
        except:continue
        m=j.get('message') or {}
        if j.get('type')=='assistant' and m.get('usage'):
            u=m['usage']; U[m.get('id')]=dict(**{'in':u.get('input_tokens',0),'cw':u.get('cache_creation_input_tokens',0),'cr':u.get('cache_read_input_tokens',0),'out':u.get('output_tokens',0)},t=j.get('timestamp',''))
        c=m.get('content')
        if isinstance(c,list):
            for b in c:
                if b.get('type')=='tool_use': tools[b['name']]+=1; names[b['id']]=b['name']
                if b.get('type')=='tool_result':
                    x=b.get('content'); n=0
                    if isinstance(x,list):
                        for y in x: n+= len(y.get('text','')) if y.get('type')=='text' else 6000
                    else: n=len(str(x))
                    size[names.get(b.get('tool_use_id'),'?')]+=n
    T=collections.Counter()
    for u in U.values():
        for k in('in','cw','cr','out'):T[k]+=u[k]
    return U,T,tools,size
U,T,tools,size=scan(S+'.jsonl')
print('MUDUR istek',len(U),dict(T),'esdeger M %.1f'%cost(T)); ctx=[u['in']+u['cw']+u['cr'] for u in U.values()]; print('ort baglam',sum(ctx)//len(ctx),'en cok',max(ctx))
print('sik araclar',tools.most_common(14)); print('en iri sonuclar(kar)',size.most_common(12))
day=collections.defaultdict(collections.Counter)
for u in U.values():
    for k in('in','cw','cr','out'):day[u['t'][:10]][k]+=u[k]
for d in sorted(day): print(d,'istek',sum(1 for u in U.values() if u['t'][:10]==d),'%.1f'%cost(day[d]))
subs=[]
for f in glob.glob(S+'/subagents/**/*.jsonl',recursive=True)+[]:
    a=scan(f); subs.append((cost(a[1]),len(a[0]),os.path.basename(f),a[1]))
subs.sort(reverse=True); print('alt ajan',len(subs),'toplam %.1f'%sum(s[0] for s in subs))
for s in subs[:40]:
    f=[x for x in glob.glob(S+'/subagents/**/'+s[2],recursive=True)][0]; meta=f.replace('.jsonl','.meta.json'); d=''
    if os.path.exists(meta): m=json.load(open(meta)); d=m.get('description','')+' '+m.get('agentType','')
    print('%.2f'%s[0],s[1],d or s[2])
