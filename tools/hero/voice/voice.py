"""The voice of the hero clips: words in, dry voiceover out, and the timing the pictures follow.
   python3 tools/hero/voice/voice.py [clip ...]          reads scripts.json with ElevenLabs (ELEVENLABS_API_KEY and ELEVENLABS_VOICE_ID from your own shell, never from a file here)
   python3 tools/hero/voice/voice.py --stand-in [clip ...]  an open-source voice from this machine, only for timing. Never publish it: manifest.json says ready:false
   python3 tools/hero/voice/voice.py --mux [clip ...]       lays the finished track under the filmed clips, picture untouched
   Writes voice/out/CLIP/NN.mp3 (one line each), voice/out/CLIP.wav (the whole track) and manifest.json (start and end of every beat, to the millisecond). No music, no effects."""
import sys, os, json, subprocess, urllib.request, urllib.error
from pathlib import Path
import numpy as np, soundfile as sf
H = Path(__file__).resolve().parent; OUT = H / 'out'; HERO = H.parent.parent.parent / 'site/media/film'; S = json.loads((H / 'scripts.json').read_text()); MF = H / 'manifest.json'; M = json.loads(MF.read_text()) if MF.exists() else {}; SR = 48000
A = sys.argv[1:]; names = [a for i, a in enumerate(A) if a[0] != '-' and A[i - 1] != '--from'] or list(S['clips']); LEAD, TAIL = .35, .9
def eleven(text, prev, nxt, to):
    key, v = os.environ.get('ELEVENLABS_API_KEY'), os.environ.get('ELEVENLABS_VOICE_ID') or S['voice']['voice_id']
    if not key or not v: sys.exit('Set ELEVENLABS_API_KEY and ELEVENLABS_VOICE_ID in your shell first.')
    body = {'text': text, 'model_id': S['voice']['model_id'], 'voice_settings': S['voice']['voice_settings'], 'previous_text': prev, 'next_text': nxt}
    r = urllib.request.Request(f"https://api.elevenlabs.io/v1/text-to-speech/{v}?output_format={S['voice']['output_format']}", json.dumps(body).encode(), {'xi-api-key': key, 'Content-Type': 'application/json'})
    try: to.write_bytes(urllib.request.urlopen(r, timeout=90).read())
    except urllib.error.HTTPError as e: sys.exit(f'ElevenLabs said {e.code}: {e.read()[:300]!r}')
def stand_in(text, prev, nxt, to):
    global K
    if 'K' not in globals(): from kokoro_onnx import Kokoro; K = Kokoro(os.environ.get('KOKORO', '/tmp/vo') + '/kokoro-v1.0.onnx', os.environ.get('KOKORO', '/tmp/vo') + '/voices-v1.0.bin')
    x, r = K.create(text, voice=os.environ.get('KOKORO_VOICE', 'am_michael'), speed=1.1, lang='en-us'); w = str(to) + '.wav'; sf.write(w, x, r); subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', w, '-b:a', '192k', str(to)], check=True); os.remove(w)
def given(text, prev, nxt, to): # files made on Sam's Mac with mac.sh: --from FOLDER
    import shutil; f = Path(A[A.index('--from') + 1]) / to.parent.name / to.name
    if not f.exists(): sys.exit(f'missing {f}')
    shutil.copy(f, to)
def load(f): # mono, 48k, silence at both ends cut to 15 ms
    x = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', str(f), '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout, np.float32); e = np.convolve(np.abs(x), np.ones(480) / 480, 'same'); on = np.where(e > .006)[0]; p = int(.015 * SR); return x[max(0, on[0] - p):on[-1] + p * 5]
for n in names:
    B = S['clips'][n]['beats']
    if '--silent' in A: # no voice: each beat lasts as long as its callout and its action need
        t, beats = LEAD, []
        for x, pill in B: d = min(4.5, max(3.5, 1.5 + .2 * len(x.split()))); beats.append({'start': round(t, 3), 'end': round(t + d, 3), 'say': x, 'pill': pill}); t += d + S['gap']
        M[n] = {'page': S['clips'][n]['page'], 'length': round(t - S['gap'] + TAIL, 2), 'ready': False, 'voice': 'silent', 'beats': beats}; MF.write_text(json.dumps(M, indent=1)); print(n, M[n]['length']); continue
    if '--mux' in A:
        m = M[n]
        for k in ('desktop',):
            v = HERO / f'{n}-{k}.mp4'; t = v.with_suffix('.tmp.mp4')
            if v.exists(): subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', str(v), '-i', str(OUT / f'{n}.wav'), '-map', '0:v', '-map', '1:a', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '128k', '-t', str(m['length']), '-movflags', '+faststart', str(t)], check=True); t.rename(v); print('muxed', v.name)
        continue
    d = OUT / n; d.mkdir(parents=True, exist_ok=True); say = stand_in if '--stand-in' in A else given if '--from' in A else eleven; t, tr, beats = LEAD, [], []
    for i, (x, pill) in enumerate(B):
        f = d / f'{i + 1:02}.mp3'; say(x, ' '.join(b[0] for b in B[:i])[-600:], ' '.join(b[0] for b in B[i + 1:])[:600], f); a = load(f); beats.append({'start': round(t, 3), 'end': round(t + len(a) / SR, 3), 'say': x, 'pill': pill}); tr.append((t, a)); t += len(a) / SR + S['gap']
    L = round(t - S['gap'] + TAIL, 2); y = np.zeros(int(L * SR), np.float32)
    for s, a in tr: i = int(s * SR); y[i:i + len(a)] += a[:len(y) - i]
    w = OUT / f'{n}.raw.wav'; sf.write(w, y, SR); subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', str(w), '-af', 'highpass=f=70,loudnorm=I=-16:TP=-1.5:LRA=7', '-ar', str(SR), '-ac', '1', str(OUT / f'{n}.wav')], check=True); w.unlink()
    M[n] = {'page': S['clips'][n]['page'], 'length': L, 'ready': say is not stand_in, 'voice': 'stand-in' if say is stand_in else 'elevenlabs', 'beats': beats}; MF.write_text(json.dumps(M, indent=1)); print(n, L, 's', [round(b['end'] - b['start'], 1) for b in beats], flush=True)
