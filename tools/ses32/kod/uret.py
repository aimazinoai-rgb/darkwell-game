"""uret.py <S> <isler.json>: [{f,text,tarif,tohum,ref?,ref_metin?,cfg,adim}] -> ham/f.wav; var olani atlar"""
import sys,json,time,os,torch,soundfile as sf
import torch.jit; torch.jit.script=getattr(torch.jit,'script',lambda f:f)
import voxcpm.model.voxcpm2 as M
DT=os.environ.get('DT','bfloat16'); M.pick_runtime_dtype=lambda d,t:DT
from voxcpm import VoxCPM
S,J=sys.argv[1:3]
# yuklemede 9 GB tepe yapmasin: dogrusal katmanlar bastan bf16 kurulur
import functools
def yama(C):
    o=C.__init__
    @functools.wraps(o)
    def f(self,*a,**k): k.setdefault('dtype',torch.bfloat16); o(self,*a,**k)
    C.__init__=f; return o
_l,_e=yama(torch.nn.Linear),yama(torch.nn.Embedding)
m=VoxCPM(S+'/model/voxcpm2',enable_denoiser=False,optimize=False,device='cpu'); torch.nn.Linear.__init__,torch.nn.Embedding.__init__=_l,_e; import resource; print('TEPE_MB',resource.getrusage(resource.RUSAGE_SELF).ru_maxrss//1024,flush=True); torch.set_num_threads(int(os.environ.get('IP','4')))
for j in json.load(open(J)):
    o=f"{S}/ham/{j['f']}.wav"
    if os.path.exists(o): continue
    torch.manual_seed(j['tohum']); t=time.time(); k={}
    if j.get('ref'): k['reference_wav_path']=f"{S}/{j['ref']}"
    if j.get('ref_metin'): k.update(prompt_wav_path=f"{S}/{j['ref']}",prompt_text=j['ref_metin'])
    w=m.generate(text=(f"({j['tarif']})" if j.get('tarif') else '')+j['text'],cfg_value=j.get('cfg',2.0),inference_timesteps=j.get('adim',10),normalize=False,denoise=False,**k)
    d=len(w)/48000; sf.write(o,w,48000); e=time.time()-t
    print('URETIM',j['f'],round(d,2),round(e,1),round(e/d,1),flush=True)
