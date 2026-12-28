# kullanım: python3 -I hls.py <json> <appid> <film id> <çıktı>
import json,sys,subprocess,re,concurrent.futures as F
j,a,i,o=sys.argv[1:];m=[x for x in json.load(open(j))[a]['data']['movies'] if str(x['id'])==i][0]['hls_h264'];B=m.split('?')[0].rsplit('/',1)[0]+'/'
get=lambda u:subprocess.run(['curl','-sf','-m','40',u],capture_output=True,check=True).stdout
def al(p,o):
  t=get(B+p).decode();L=[l for l in t.splitlines() if l and l[0]!='#'];h=re.search(r'MAP:URI="([^"]+)"',t)
  if h:L=[h[1]]+L
  assert all('..' not in x and '://' not in x for x in L)
  with F.ThreadPoolExecutor(8) as e: d=list(e.map(lambda x:get(B+x),L))
  open(o,'wb').write(b''.join(d))
M=get(m).decode().splitlines();v=[M[k+1] for k,l in enumerate(M) if 'RESOLUTION=1280x720' in l] or [M[k+1] for k,l in enumerate(M) if 'RESOLUTION=' in l][:1]
al(v[0],o+'.v.mp4');u=re.search(r'TYPE=AUDIO.*?URI="([^"]+)"','\n'.join(M));u and al(u[1],o+'.a.mp4')
