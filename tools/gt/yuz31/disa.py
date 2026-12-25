# oyuna çıktı: ortak.bin (doku yeri, üçgen), m/f.bin (deri ağırlığı, mimik), <sınıf>_<cins>.bin (kemik yapısı) + göz ve kirpik dokusu
import sys; from kafa import *; from goz import *; from sac import sac,tutamdoku,SAC; from kimlik import DOKU
OUT='/home/user/darkwell-game/public/assets/yuz31/'; T='/tmp/claude-0/x/yuz/t/'; os.makedirs(OUT,exist_ok=True)
def yaz(ad,meta,**A):
    b=b''; h=dict(meta); h['d']={}
    for k,a in A.items(): a=np.ascontiguousarray(a); b+=b'\0'*(-len(b)%4); h['d'][k]=[a.dtype.str[1:],len(b),a.size]; b+=a.tobytes()
    j=json.dumps(h).encode(); j+=b' '*(-len(j)%4); open(OUT+ad+'.bin','wb').write(np.uint32(len(j)).tobytes()+j+b)
q16=lambda a,s: np.round(a/s*32767).clip(-32767,32767).astype('<i2')
Q=pickle.load(open(T+'../taban.pkl','rb'))['Q']; KK={g:Kafa(g) for g in 'mf'}
def kur3(K,d): # yüz+diş+dil | göz | kirpik
    P=[(Q[p]['S']@(K.V[:NV]+d))[Q[p]['vi']] for p in('Yuz','Dis','Dil')]; return np.concatenate(P)
if __name__=='__main__':
    K=KK['m']; o=0; T_=[];vi=[];uv=[];vo=0
    for p in('Yuz','Dis','Dil'): q=Q[p]; T_.append(q['tri']+o); vi.append(q['vi']+vo); uv.append(q['O']); o+=len(q['vi']); vo+=q['S'].shape[0]
    y=Q['Yuz']['tri']; lo=[]; az=y.reshape(-1,2,3); fs=[len(K.F[k]) for k in K.yuz]; i=0
    for m in fs: c=[az[i+j,0,0] for j in range(m)]; i+=m; lo+=[(c[0],c[j],c[j+1]) for j in range(1,m-1)]
    G=[goz(K,np.zeros((NV,3)),s) for s in(1,-1)]; gt=np.concatenate([G[0][3],G[1][3]+len(G[0][0])]); _,kq,ko=kirpik(K,np.zeros((NV,3)))
    yaz('ortak',{'n':o,'yuz':len(Q['Yuz']['vi'])},uv=(np.concatenate(uv)*[1,-1]+[0,1]).astype('<f4'),tri=np.concatenate(T_).astype('<u2'),lo=np.array(lo).astype('<u2'),vi=np.concatenate(vi).astype('<u2'),guv=(np.concatenate([g[2] for g in G])*[1,-1]+[0,1]).astype('<f4'),gn=np.round(np.concatenate([g[1] for g in G])*127).astype('i1'),gtri=gt.astype('<u2'),kuv=(ko*[1,-1]+[0,1]).astype('<f4'),ktri=kq['tri'].astype('<u2'))
    AD=list(IFADE); MS=.03
    def agir(K,S,vi): w=(S@K.ws[:NV])[vi]; i=np.argsort(-w,1)[:,:4]; v=np.take_along_axis(w,i,1); v/=v.sum(1,keepdims=True); v=np.round(v*255).astype(int); v[:,0]+=255-v.sum(1); return i.astype('u1'),v.astype('u1')
    for g,K in KK.items():
        a=[agir(K,Q[p]['S'],Q[p]['vi']) for p in('Yuz','Dis','Dil')]; z=np.zeros((NV,3)); b0=kur3(K,z); M=[];KM=[]; k0,kq,_=kirpik(K,z)
        for n in AD: d=K.ifade(IFADE[n]); M.append(q16(kur3(K,d)-b0,MS)); KM.append(q16((kq['S']@d)[kq['vi']],MS))
        yaz(g,{'ad':AD,'ms':MS,'names':K.names,'bas':K.names.index('Head')},si=np.concatenate([x[0] for x in a]),sw=np.concatenate([x[1] for x in a]),mor=np.stack(M),kmor=np.stack(KM),taban=q16(b0-[0,1.6,0],.3))
    tutamdoku(T+'sac.png'); kirpikdoku(T+'kirpik.png')
    assert {a.split(':')[0]+g for a in sys.argv[1:] for g in 'mf'}=={a.replace(':','') for a in sys.argv[1:]},'iki cins birlikte verilmeli'
    for a in sys.argv[1:]:
        c,g=a.split(':'); K=KK[g]; d=K.kimlik(KIM[c][g]); gz=np.concatenate([goz(K,d,s)[0] for s in(1,-1)]); hp,hn,hu,hk,hi,hl,ha,hb,hr=sac(K,c,g,d); hs=hp[:,1]; alt=ss(1.60,1.50,hs)*.0+ (1-ss(1.47,1.54,hs))*.55; print(c,g,'saç',len(hi),len(hl),len(ha),len(hb)); yaz(c+'_'+g,{'sac':SAC[c+'_'+g][1]},sp=q16(hp-[0,1.6,0],.6),sn=np.round(hn*127).astype('i1'),su=np.round(hu.clip(0,1)*65535).astype('<u2'),sk=np.round(hk.clip(0,1.5)*160).astype('u1'),sa=np.round(alt*255).astype('u1'),si_=hi.astype('<u2'),sl=hl.astype('<u2'),ska=ha.astype('<u2'),skk=hb.astype('<u2'),sr=hr.astype('<u2'),pos=q16(kur3(K,d)-[0,1.6,0],.3),goz=q16(gz-[0,1.6,0],.3),kir=q16(kirpik(K,d)[0]-[0,1.6,0],.3)); doku(T+c+'_'+g+'_g.png',DOKU[c][g]['goz'])
