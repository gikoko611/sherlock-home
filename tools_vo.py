"""tools_vo.py: records every line of ရှားလော့ဟုမ်း with edge-tts (Microsoft, free, no API key)
and builds the timeline. Burmese voices: my-MM-ThihaNeural (male), my-MM-NilarNeural (female).
  python3 tools_vo.py            -> sherlock/audio/<scene>_<n>.wav (48 kHz mono, trimmed, levelled), sherlock/lines.json, sherlock/timeline.js + .json
  python3 tools_vo.py --timeline -> only rebuilds the timeline from the recorded lines
Word timings come from edge-tts WordBoundary events; if a voice gives none, words are spread evenly.
"""
import os, json, sys, subprocess, asyncio, wave, struct
from pathlib import Path
import numpy as np
import edge_tts

R = Path(__file__).parent; B = R / 'sherlock'; A = B / 'audio'; A.mkdir(parents=True, exist_ok=True)
SR = 48000
S = json.loads((B / 'script.json').read_text(encoding='utf-8'))
LF = B / 'lines.json'; L = json.loads(LF.read_text(encoding='utf-8')) if LF.exists() else {}

def role_settings(role):
    v = S['voices'][role]
    voice = 'my-MM-ThihaNeural' if 'Thiha' in v else 'my-MM-NilarNeural'
    rate = next((x.split('=')[1] for x in v.split() if x.startswith('rate=')), '+0%')
    pitch = next((x.split('=')[1] for x in v.split() if x.startswith('pitch=')), '+0Hz')
    return voice, rate, pitch

def read_wav(p):
    r = subprocess.run(['ffmpeg', '-v', 'error', '-i', str(p), '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-'], capture_output=True, check=True)
    return np.frombuffer(r.stdout, dtype=np.float32).astype(np.float64)

def write_wav(p, x):
    x = np.clip(x, -1, 1).astype(np.float32).tobytes()
    subprocess.run(['ffmpeg', '-y', '-v', 'error', '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-i', '-', '-c:a', 'pcm_s16le', str(p)], input=x, check=True)

async def synth(role, text, mp3):
    voice, rate, pitch = role_settings(role)
    buf = b''; words = []
    async for chunk in edge_tts.Communicate(text, voice, rate=rate, pitch=pitch, boundary='WordBoundary').stream():
        if chunk['type'] == 'audio': buf += chunk['data']
        elif chunk['type'] == 'WordBoundary':
            words.append([chunk['text'], chunk['offset'] / 1e7, (chunk['offset'] + chunk['duration']) / 1e7])
    return buf, words

def take(role, text, out):
    mp3 = out.with_suffix('.mp3')
    for attempt in range(5):
        try:
            buf, words = asyncio.run(synth(role, text, mp3))
            mp3.write_bytes(buf)
            if len(buf) > 1000 and words: break
        except Exception as e:
            print('retry', attempt, type(e).__name__, str(e)[:80])
    else: raise RuntimeError('edge-tts kept failing for: ' + text[:30])
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', str(mp3),
        '-af', 'silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.03,areverse,silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.12,areverse',
        '-ac', '1', '-ar', str(SR), str(out)], check=True); mp3.unlink()
    x = read_wav(out)
    rms = np.sqrt(np.mean(x ** 2)) + 1e-9
    x = x * min(3.0, 0.112 / rms)   # level to about -19 dBFS RMS
    x = np.clip(x, -.97, .97); write_wav(out, x)
    dur = len(x) / SR
    if not words:   # no boundary events: spread evenly over the speech
        toks = [t for t in text.split(' ') if t]; n = len(toks) or 1
        words = [[toks[i], i / n, (i + 1) / n] for i in range(n)]
    else:   # shift boundary times by the trimmed lead-in silence
        lead = 0.0
        for i in range(1, len(x)):
            if abs(x[i]) > 1e-4: lead = i / SR; break
        words = [[w[0], max(0.0, w[1] - lead + 0.03), max(0.0, w[2] - lead + 0.03)] for w in words if w[2] - w[1] > 0.01]
    return dur, [[w[0], round(w[1], 3), round(w[2], 3)] for w in words]

def record(job):
    lid, role, tag, text = job
    if lid in L and (A / f'{lid}.wav').exists() and L[lid]['dur'] > 0.3 and L[lid]['text'] == text and L[lid]['tag'] == tag: return lid, L[lid]
    dur, words = take(role, text, A / f'{lid}.wav')
    return lid, {'who': role, 'tag': tag, 'text': text, 'dur': round(dur, 3), 'words': words}

jobs = []
for sc in S['scenes']:
    n = 0
    for it in sc['plan']:
        if it[0] == 'line': n += 1; jobs.append((f"{sc['id']}_{n}", it[1], it[2], it[3]))

if '--timeline' not in sys.argv:
    for job in jobs:
        lid, rec = record(job); L[lid] = rec
        print(lid, rec['who'], rec['dur'], '|', rec['text'][:40])
        LF.write_text(json.dumps(L, indent=1, ensure_ascii=False), encoding='utf-8')

# ---------- the timeline: every scene is its plan laid end to end; times are rounded to whole frames ----------
FPS = S['fps']; fr = lambda t: round(t * FPS) / FPS; T = 0; scenes = []
TEMPO = {'narr': 0.95, 'sherlock': 0.95, 'watson': 0.95, 'mama': 0.95, '*': 0.95}
for sc in S['scenes']:
    u = 0; n = 0; lines = []; marks = {}
    for it in sc['plan']:
        if it[0] == 'gap':
            if it[1]: marks[it[1]] = fr(u)
            u += it[2]
        else:
            n += 1; rec = L[f"{sc['id']}_{n}"]; tp = TEMPO.get(rec['who'], TEMPO['*']); d = round(rec['dur'] / tp, 3)
            lines.append({'id': rec and f"{sc['id']}_{n}", 'who': rec['who'], 'vo': rec['who'] == 'narr', 'text': rec['text'], 't0': fr(u), 'dur': d, 'tempo': tp, 'words': [[w[0], round(fr(w[1] / tp), 3), round(fr(w[2] / tp), 3)] for w in rec['words']]})
            u += d + .12
    u = max(u - .12, .1); scenes.append({'id': sc['id'], 't0': T, 'dur': fr(u), 'lines': lines, 'marks': marks}); T += fr(u) + S['tr']
T -= S['tr']; tl = {'fps': FPS, 'tr': S['tr'], 'total': round(T, 6), 'scenes': scenes}
(B / 'timeline.json').write_text(json.dumps(tl, indent=1, ensure_ascii=False), encoding='utf-8')
(B / 'timeline.js').write_text('const TL = ' + json.dumps(tl, ensure_ascii=False) + ';', encoding='utf-8')
print('total', round(T, 1), 's,', len(scenes), 'scenes,', len(L), 'lines')
