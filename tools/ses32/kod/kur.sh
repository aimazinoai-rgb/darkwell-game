cd /tmp/claude-0/s/287340615725/scratchpad/ses/kod
VIRTUAL_ENV=/tmp/claude-0/s/287340615725/scratchpad/ses/ortam uv pip install torch torchaudio --index-url https://download.pytorch.org/whl/cpu > /tmp/claude-0/s/287340615725/scratchpad/ses/kur.log 2>&1 || VIRTUAL_ENV=/tmp/claude-0/s/287340615725/scratchpad/ses/ortam uv pip install torch torchaudio >> /tmp/claude-0/s/287340615725/scratchpad/ses/kur.log 2>&1
VIRTUAL_ENV=/tmp/claude-0/s/287340615725/scratchpad/ses/ortam uv pip install voxcpm soundfile librosa faster-whisper huggingface_hub >> /tmp/claude-0/s/287340615725/scratchpad/ses/kur.log 2>&1
echo KUR $? >> /tmp/claude-0/s/287340615725/scratchpad/ses/kur.log
/tmp/claude-0/s/287340615725/scratchpad/ses/ortam/bin/python -c "
from huggingface_hub import snapshot_download as d
d('openbmb/VoxCPM2',local_dir='/tmp/claude-0/s/287340615725/scratchpad/ses/model/voxcpm2'); d('Systran/faster-whisper-medium',local_dir='/tmp/claude-0/s/287340615725/scratchpad/ses/model/whisper-medium')" > /tmp/claude-0/s/287340615725/scratchpad/ses/indir.log 2>&1
echo INDIR $? >> /tmp/claude-0/s/287340615725/scratchpad/ses/indir.log
