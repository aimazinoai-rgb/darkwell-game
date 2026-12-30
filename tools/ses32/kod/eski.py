import json,sys,subprocess
S=sys.argv[1]; J={j['id']:j for j in json.load(open(S+'/isler.json'))}
SEC=dict(baba=['12uhjmq','ix2wke','zn1y4x'],gorvan=['2nemzn','b1d94s','1qrcfbe'],elif_=['7l5lhw','5i1lny','1nz5pud'])
o=[]
for k,v in SEC.items():
    for n,i in enumerate(v):
        o.append(dict(f=f'{k.strip("_")}_{n+1}',id=i,v=k.strip('_'),text=J[i]['s'])); subprocess.run(['ffmpeg','-v','error','-y','-i',f'/home/user/darkwell-game/public/assets/vo/{i}.ogg','-ar','48000','-ac','1',f"{S}/eski/{o[-1]['f']}.wav"],check=True)
json.dump(o,open(S+'/eski.json','w'),ensure_ascii=False,indent=1); print(*[(x['f'],x['text']) for x in o],sep='\n')
