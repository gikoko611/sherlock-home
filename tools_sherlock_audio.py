"""tools_sherlock_audio.py: the sound of ရှားလော့ဟုမ်း — 100% procedural, no API, no samples.
Voices (sherlock/audio, at the timeline tempo), cartoon SFX synthesised with numpy from the cue
names the scenes declare, and one ambience bed per scene.
  node tools_sherlock.mjs --cues   first: out/sherlock/cues.json + sounds.json
  python3 tools_sherlock_audio.py  -> out/sherlock/mix.wav (48 kHz stereo, soft limiter)
"""
import json, subprocess
from pathlib import Path
import numpy as np

R = Path(__file__).parent; B = R / 'sherlock'; O = R / 'out/sherlock'; SR = 48000
TL = json.loads((B / 'timeline.json').read_text(encoding='utf-8'))
CUES = json.loads((O / 'cues.json').read_text(encoding='utf-8'))
SND = json.loads((O / 'sounds.json').read_text(encoding='utf-8'))
N = int((TL['total'] + 1.5) * SR); BUS = {k: np.zeros((N, 2)) for k in ('amb', 'sfx', 'vo')}

def read(p):
    r = subprocess.run(['ffmpeg', '-v', 'error', '-i', str(p), '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-'], capture_output=True, check=True)
    return np.frombuffer(r.stdout, dtype=np.float32).astype(np.float64)

def put(x, t, gain_db=0, pan=0., bus='sfx'):
    i = int(max(0, t) * SR); x = x[:N - i] * 10 ** (gain_db / 20); m = BUS[bus]
    m[i:i + len(x), 0] += x * np.sqrt(.5 * (1 - pan)) * 1.414; m[i:i + len(x), 1] += x * np.sqrt(.5 * (1 + pan)) * 1.414

def norm(x, peak): return x * (peak / (np.abs(x).max() + 1e-9))
def env(t, a=.004, d=.25): return np.minimum(1, t / a) * np.exp(-t / d)
T = lambda d: np.arange(int(d * SR)) / SR

# ---------- cartoon SFX synth, one function per cue name ----------
def sfx_doorburst(d=1.0):
    t = T(d); x = np.sin(2 * np.pi * 70 * t) * np.exp(-t / .12) * 2 + (np.random.default_rng(1).standard_normal(len(t))) * np.exp(-t / .06)
    x += np.sin(2 * np.pi * 44 * t) * np.exp(-t / .3); return norm(x, .5)
def sfx_boing(d=.8):
    t = T(d); f = 300 * np.exp(-t * 2.2) + 60; x = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / .3)
    return norm(x, .4)
def sfx_sting(d=1.4):
    t = T(d); x = np.zeros(len(t)); f0 = 220
    for k, a in ((1, 1), (2, .5), (3, .3)): x += np.sin(2 * np.pi * f0 * k * t * (1 + .02 * t)) * a * np.exp(-t / .5)
    x += np.sin(2 * np.pi * 55 * t) * np.exp(-t / .8); return norm(x, .38)
def sfx_sip(d=1.2):
    t = T(d); x = (np.random.default_rng(2).standard_normal(len(t))) * np.exp(-np.abs(t - .3) / .08) * np.sin(2 * np.pi * 8 * t) * .5
    x[int(.8 * SR):] += np.sin(2 * np.pi * 500 * T(d - .8)[:len(t) - int(.8 * SR)]) * np.exp(-T(d - .8) / .18) * .25
    return norm(x, .3)
def sfx_pop(d=.6):
    t = T(d); x = np.sin(2 * np.pi * (600 - 400 * t / d) * t) * env(t, .002, .09); return norm(x, .42)
def sfx_zoom(d=.9):
    t = T(d); f = 200 + 900 * t / d; x = np.sin(2 * np.pi * np.cumsum(f) / SR) * env(t, .02, .5); return norm(x, .32)
def sfx_tick(d=1.4):
    t = T(d); x = np.zeros(len(t))
    for k in range(int(d / .35)): i = int(k * .35 * SR); x[i:i + 900] += np.sin(2 * np.pi * 1100 * np.arange(900) / SR) * np.exp(-np.arange(900) / 2200) * .5
    return norm(x, .3)
def sfx_aha(d=1.5):
    t = T(d); x = np.zeros(len(t))
    for i, f in enumerate([523, 659, 784, 1047]): x[int(i * .12 * SR):] += np.sin(2 * np.pi * f * t[:len(t) - int(i * .12 * SR)]) * np.exp(-t[:len(t) - int(i * .12 * SR)] / .35) * .5
    return norm(x, .4)
def sfx_ring(d=.9):
    t = T(d); x = np.sin(2 * np.pi * 1000 * t) * (np.sin(2 * np.pi * 20 * t) > 0) * env(t, .01, .7); return norm(x, .32)
def sfx_ding(d=1.0):
    t = T(d); x = (np.sin(2 * np.pi * 880 * t) + .4 * np.sin(2 * np.pi * 1760 * t)) * np.exp(-t / .3); return norm(x, .34)
def sfx_bark(d=1.2):
    t = T(d); x = np.zeros(len(t))
    for k in range(2):
        i = int(k * .45 * SR); seg = np.exp(-T(.25) / .05) * np.sin(2 * np.pi * 350 * T(.25) * (1 - t[:int(.25 * SR)] * 2))
        x[i:i + len(seg)] += seg
    return norm(x, .45)
def sfx_whimper(d=1.4):
    t = T(d); f = 600 - 250 * t / d; x = np.sin(2 * np.pi * np.cumsum(f) / SR) * (.3 + .2 * np.sin(2 * np.pi * 6 * t)) * env(t, .05, .9); return norm(x, .3)
def sfx_walk(d=1.4):
    t = T(d); x = np.zeros(len(t))
    for k in range(4): i = int(k * .32 * SR); x[i:i + 1400] += np.random.default_rng(k).standard_normal(1400) * np.exp(-np.arange(1400) / 800)
    return norm(x, .25)
def sfx_fold(d=.8):
    t = T(d); x = np.random.default_rng(3).standard_normal(len(t)) * np.exp(-np.abs(t - .25) / .05); return norm(x, .22)
def sfx_whoosh(d=.8):
    t = T(d); x = np.random.default_rng(4).standard_normal(len(t)); x = np.convolve(x, np.ones(64) / 64, 'same') * env(t, .08, .5) * (1 + np.sin(2 * np.pi * 3 * t)); return norm(x, .3)
SYNTH = {k[4:]: v for k, v in list(globals().items()) if k.startswith('sfx_')}

# ---------- ambience beds per scene (noise shaped by filters, no samples) ----------
BEDS = {'title': ('room', 420, .5), 'case': ('room', 420, .5), 'evidence': ('street', 500, .4), 'calls': ('room', 420, .5), 'deduce': ('room', 420, .5), 'twist': ('yard', 700, .35), 'end': ('evening', 300, .3)}
def bed(kind, dur, seed=5):
    rng = np.random.default_rng(seed); x = rng.standard_normal(int((dur + 1) * SR))
    k = np.ones(180) / 180; x = np.convolve(x, k, 'same')   # low rumble base
    if kind in ('yard', 'street'): x += .5 * np.convolve(rng.standard_normal(len(x)), np.ones(24) / 24, 'same')
    if kind == 'evening': x += .3 * np.sin(2 * np.pi * 1800 * T(dur + 1)) * (.05 + .05 * np.sin(2 * np.pi * .7 * T(dur + 1)))   # crickets
    if kind == 'room': x += .2 * np.sin(2 * np.pi * 90 * T(dur + 1))   # fan hum
    return norm(x, .5)

# ---------- ambience per scene, looped, faded ----------
for a in SND['amb']:
    kind, _f, g = BEDS.get(a['scene'], ('room', 420, .4)); x = bed(kind, a['dur']); need = int((a['dur'] + 1) * SR)
    while len(x) < need: x = np.concatenate([x[:-int(.5 * SR)], x[-int(.5 * SR):] * np.linspace(1, 0, int(.5 * SR)), x[:int(.5 * SR)], x[int(.5 * SR):]])
    x = x[:need].copy(); k = int(.6 * SR); x[:k] *= np.linspace(0, 1, k); x[-k:] *= np.linspace(1, 0, k)
    put(x, a['t0'] - .25, g, bus='amb')

# ---------- effects ----------
for c in CUES:
    name = c['name']
    if name not in SYNTH: print('no synth for cue:', name); continue
    x = SYNTH[name](SND['sfx'].get(name, {}).get('dur', 1.2)); k = int(.03 * SR); x[-k:] *= np.linspace(1, 0, k)
    put(norm(x, .36), c['t'], c.get('gain', 0), pan=((hash(name) % 100) / 100 - .5) * .4)

# ---------- voices at the timeline tempo ----------
V = O / 'voice'; V.mkdir(exist_ok=True)
for sc in TL['scenes']:
    for l in sc['lines']:
        f = V / f"{l['id']}_{l['tempo']}.wav"
        if not f.exists(): subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', str(B / 'audio' / f"{l['id']}.wav"), '-af', f"atempo={l['tempo']}", '-ar', str(SR), str(f)], check=True)
        put(read(f), sc['t0'] + l['t0'], 0, bus='vo')

def lufs(v):
    r = np.sqrt(np.mean(v ** 2)) + 1e-9; return round(20 * np.log10(r), 1)
print('stems (dBFS rms):', {k: lufs(v) for k, v in BUS.items()})
mix = BUS['amb'] + BUS['sfx'] + BUS['vo']; peak = np.abs(mix).max()
mix = np.tanh(mix / .9) * .9 if peak > .9 else mix
out = mix[:int(TL['total'] * SR)]
subprocess.run(['ffmpeg', '-y', '-v', 'error', '-f', 'f32le', '-ac', '2', '-ar', str(SR), '-i', '-', '-c:a', 'pcm_s16le', str(O / 'mix.wav')],
               input=out.astype(np.float32).tobytes(), check=True)
print('mix.wav', round(TL['total'], 2), 's, peak', round(float(peak), 2), '|', len(CUES), 'cues,', len(SND['amb']), 'amb beds')
