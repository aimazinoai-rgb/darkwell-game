/tmp/claude-0/s/287340615725/scratchpad/ses/ortam/bin/python - <<'P'
from huggingface_hub import snapshot_download as d
for r in ('deepdml/faster-whisper-large-v3-turbo-ct2','speechbrain/spkrec-ecapa-voxceleb'):
    try: print(d(r,local_dir='/tmp/claude-0/s/287340615725/scratchpad/ses/model/'+r.split('/')[1]))
    except Exception as e: print(r,repr(e)[:300])
P
