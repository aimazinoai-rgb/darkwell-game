"""v27 Türkçe seslendirme (yerelde, hesapsız): Chatterbox Multilingual ONNX (MIT, huggingface.co/onnx-community/chatterbox-multilingual-ONNX).
python3 -I tts27.py <model dizini> <işler.json> <çıktı dizini> [parça i/n]   iş: {id, s, e: duygu .3-1.2, ref: sesin hazır örnekten perde kayması, t: sıcaklık}
Referans ses yalnızca modelin kendi örnek sesi (perdesi kaydırılmış); gerçek bir kişinin sesi KULLANILMAZ."""
import sys, json, os, unicodedata, numpy as np, onnxruntime as ort, soundfile as sf, librosa
from tokenizers import Tokenizer
M, J, O = sys.argv[1:4]; i, n = map(int, sys.argv[4].split('/')) if len(sys.argv) > 4 else (0, 1)
jobs = json.load(open(J)); jobs = [j for k, j in enumerate(jobs) if k % n == i and not os.path.exists(f'{O}/{j["id"]}.wav')]
so = ort.SessionOptions(); so.intra_op_num_threads = int(os.environ.get("TH", max(1, 4 // n))); so.log_severity_level = 3; so.graph_optimization_level = ort.GraphOptimizationLevel.ORT_ENABLE_BASIC
S = lambda f: ort.InferenceSession(f'{M}/onnx/{f}.onnx', so, providers=['CPUExecutionProvider'])
tok = Tokenizer.from_file(f'{M}/tokenizer.json'); enc, emb, lm, dec = S('speech_encoder'), S('embed_tokens'), S('language_model_q4'), S('conditional_decoder')
base, _ = librosa.load(f'{M}/default_voice.wav', sr=24000); C = {}
TR = lambda s: unicodedata.normalize('NFKD', s.replace('I', 'ı').replace('İ', 'i').lower())
def cond(p):
    if p not in C:
        w = base if not p else librosa.resample(base, orig_sr=24000, target_sr=int(24000 / 2 ** (p / 12)))  # perde + gövde birlikte iner: iri gövdeli ses
        C[p] = enc.run(None, {'audio_values': w[None].astype(np.float32)})
    return C[p]
for j in jobs:
    rng = np.random.default_rng(j.get('seed', 7)); ids = np.array([tok.encode('[tr]' + TR(j['s'])).ids], np.int64); ce, pt, xv, pf = cond(j.get('ref', 0)); ex = np.array([j.get('e', .6)], np.float32)
    pos = np.where(ids >= 6561, 0, np.arange(ids.shape[1])[None] - 1).astype(np.int64); g = [6561]; past = {f'past_key_values.{l}.{k}': np.zeros([2 if j.get('cfg', .5) else 1, 16, 0, 64], np.float32) for l in range(30) for k in ('key', 'value')}; te = emb.run(None, {'input_ids': ids, 'position_ids': pos, 'exaggeration': ex})[0]; W = j.get('cfg', .5); B = 2 if W else 1; te0 = te.copy(); te0[:, 1:-2] = 0; x = np.concatenate((ce, te), 1); x = np.concatenate((x, np.concatenate((ce, te0), 1))) if W else x; L = x.shape[1]
    cap = int(60 + len(j['s']) * 3.2)
    for s in range(cap):
        lo, *pr = lm.run(None, dict(inputs_embeds=x, attention_mask=np.ones((B, L), np.int64), **past)); v = lo[0, -1].astype(np.float64); v = v + W * (v - lo[1, -1]) if W else v; u = np.unique(g); v[u] = np.where(v[u] < 0, v[u] * 1.3, v[u] / 1.3); T = j.get('t', .7); v = v / T; p = np.exp(v - v.max()); p /= p.sum(); p[p < .06 * p.max()] = 0; p /= p.sum(); a = int(rng.choice(len(p), p=p)); g.append(a)
        if a == 6562: break
        x = emb.run(None, {'input_ids': np.array([[a]], np.int64), 'position_ids': np.array([[s + 1]], np.int64), 'exaggeration': ex})[0]; x = np.concatenate((x, x)) if W else x; L += 1
        for k, q in zip(past, pr): past[k] = q
    t = [q for q in g[1:] if q < 6561]; w = dec.run(None, {'speech_tokens': np.concatenate([pt, np.array([t], np.int64)], 1), 'speaker_embeddings': xv, 'speaker_features': pf})[0][0]
    sf.write(f'{O}/{j["id"]}.wav', w, 24000); print(j['id'], round(len(w) / 24000, 2), 'sn', 'SINIR' if g[-1] != 6562 else '', flush=True)
