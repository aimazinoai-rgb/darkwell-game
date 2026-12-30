import sys,time,torch,soundfile as sf
S,dt=sys.argv[1:3]
import torch.jit; torch.jit.script=getattr(torch.jit,"script",lambda f:f)
import voxcpm.model.voxcpm2 as M
if dt=='bf': M.pick_runtime_dtype=lambda d,t:'bfloat16'
from voxcpm import VoxCPM
torch.set_num_threads(4)
t=time.time(); m=VoxCPM(S+'/model/voxcpm2',enable_denoiser=False,optimize=False,device='cpu'); print('yukle',time.time()-t,flush=True)
for th in (4,2):
    torch.set_num_threads(th); i=0
    A=m.tts_model.audio_vae; o=getattr(A,'_o',None) or A.decode; A._o=o; T=[0]
    def dec(*a,**k):
        q=time.time(); r=o(*a,**k); T[0]+=time.time()-q; return r
    A.decode=dec
    torch.manual_seed(1); t=time.time()
    w=m.generate(text="(An elderly man, warm tired storyteller voice, slow and gentle)İki kişi, bir çember. Kervanda kavga yasaktır; o yüzden kavgalar burada biter.",cfg_value=2.0,inference_timesteps=10,normalize=False,denoise=False)
    d=len(w)/m.tts_model.sample_rate; e=time.time()-t; print(dt,th,d,e,e/d,'vae',T,flush=True)
sf.write(f'{S}/ham/hiz_{dt}.wav',w,m.tts_model.sample_rate)
