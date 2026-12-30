# snd/snd3 kayıt süreleri -> JSON: python3 -I ses_sure.py <depo> <çıktı.json>
import sys, os, json, subprocess
from concurrent.futures import ThreadPoolExecutor
R, out = sys.argv[1:3]; L = [f'{d}/{f}' for d in ('snd3', 'snd') for f in sorted(os.listdir(f'{R}/public/assets/{d}')) if f.endswith(('.ogg', '.mp3', '.wav', '.m4a'))]
def s(f):
    try: return f, float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f'{R}/public/assets/{f}'], capture_output=True, text=True).stdout)
    except ValueError: return f, .7
with ThreadPoolExecutor(2) as e: json.dump(dict(e.map(s, L)), open(out, 'w'))
print(len(L))
