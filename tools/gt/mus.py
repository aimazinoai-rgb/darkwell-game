import sys,subprocess,numpy as np,os
MA=np.array([6.35,2.23,3.48,2.33,4.38,4.09,2.52,5.19,2.39,3.66,2.29,2.88]);MI=np.array([6.33,2.68,3.52,5.38,2.6,3.53,2.54,4.75,3.98,2.69,3.34,3.17])
def f(p):
    r=subprocess.run(['ffmpeg','-v','quiet','-ss','8','-t','60','-i',p,'-ac','1','-ar','22050','-f','f32le','-'],capture_output=True).stdout
    y=np.frombuffer(r,np.float32)
    if len(y)<22050*5: return None
    N=4096;H=1024;w=np.hanning(N);n=(len(y)-N)//H
    S=np.abs(np.array([np.fft.rfft(y[i*H:i*H+N]*w) for i in range(n)]));fr=np.fft.rfftfreq(N,1/22050)
    k=(fr>60)&(fr<2000);pc=np.round(69+12*np.log2(fr[k]/440)).astype(int)%12;c=np.array([ (S[:,k]**.7).sum(0)[pc==i].sum() for i in range(12)])
    M=max(np.corrcoef(np.roll(MA,i),c)[0,1] for i in range(12));m=max(np.corrcoef(np.roll(MI,i),c)[0,1] for i in range(12))
    cen=(S*fr).sum()/S.sum();low=S[:,fr<250].sum()/S.sum()
    fl=np.maximum(np.diff(np.log1p(S*20),axis=0),0).mean(1);th=np.median(fl)*1.6+1e-9;on=sum(1 for i in range(2,len(fl)-2) if fl[i]>th and fl[i]==fl[i-2:i+3].max())/(len(y)/22050)
    d=float(subprocess.run(['ffprobe','-v','quiet','-show_entries','format=duration','-of','csv=p=0',p],capture_output=True).stdout or 0)
    return ((m-M)*3+(2-on)*.45+(1400-cen)/900+low*1.5,m-M,on,cen,low,d)
o=[]
for p in sys.argv[1:]:
    try:
        r=f(p)
        if r:o.append((r,os.path.basename(p)))
    except Exception as e: print(p,'hata',str(e)[:50])
for r,b in sorted(o,reverse=True): print(f"{b[:42]:42} {r[0]:5.2f} min{r[1]:+.2f} vur{r[2]:.1f} tin{r[3]:.0f} bas{r[4]:.2f} {r[5]:.0f}s")
