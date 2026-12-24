import pickle,sys,numpy as np
from concurrent.futures import ProcessPoolExecutor
D=pickle.load(open(sys.argv[1],'rb')); SR=44100
def oz(e):
    e=e/np.abs(e).max(); h=220; r=np.sqrt(np.array([np.mean(e[i:i+h]**2) for i in range(0,max(1,len(e)-h),h)])+1e-12); im=int(r.argmax()); on=int(np.argmax(r>r.max()*.1))
    s=e[max(0,im*h-512):][:8192]; s=np.pad(s,(0,8192-len(s)))*np.hanning(8192); S=np.abs(np.fft.rfft(s))**2+1e-12; f=np.fft.rfftfreq(8192,1/SR)
    return dict(sn=len(e)/SR,atak=(im-on)*h/SR,ton=float(np.sort(S)[-14:].sum()/S.sum()),mer=float((np.sqrt(S)*f).sum()/np.sqrt(S).sum()),low=float(S[f<200].sum()/S.sum()),mid=float(S[(f>=200)&(f<2000)].sum()/S.sum()),clip=float(np.mean(np.abs(e)>.985)),yog=float(np.mean(r)/r.max()))
if __name__=='__main__':
    T=[(k,i,q[4]) for k,L in D.items() for i,q in enumerate(L)]
    with ProcessPoolExecutor(3) as p: O=list(p.map(oz,[t[2] for t in T],chunksize=40))
    Z={}
    for (k,i,_),o in zip(T,O): Z.setdefault(k,[]).append((o,)+D[k][i])
    pickle.dump(Z,open(sys.argv[2],'wb'))
    for k,L in Z.items(): print(k,len(L),*[f"{a}={np.median([x[0][a] for x in L]):.2f}" for a in('sn','atak','ton','low','clip')],f"mer={np.median([x[0]['mer'] for x in L]):.0f}")
