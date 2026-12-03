"""Sunetul clipului ASMR: (1) scena din Veo, curățată (vezi asmr-clip.cjs), (2) segmentul cu aplicația: lovituri de lemn sincronizate cu aterizarea reală a pieselor
(k·stag + dur, ca în v3-audio2.py), «scan» și ping de sticlă la modul transparent, sertar, (3) un singur ping la card. Fără muzică, fără bed: ASMR curat.
Rulare: python asmr-audio.py veo_clean.wav timeline.json out.wav   (mostre CC0 în SFX_DIR; surse în v3-audio2.py)"""
import sys, os, json, wave
import numpy as np
SR = 48000; D = os.environ.get("SFX_DIR", "/tmp/sfx/fsd")
veo, tlp, out = sys.argv[1], sys.argv[2], sys.argv[3]
tl = json.load(open(tlp)); T = tl["T_END"]; N = int(SR * (T + 1.0)); rng = np.random.default_rng(9)
def loadw(path):
    w = wave.open(path); x = np.frombuffer(w.readframes(w.getnframes()), dtype=np.int16).astype(float) / 32768
    return x.reshape(-1, w.getnchannels()) if w.getnchannels() > 1 else np.stack([x, x], 1)
def load(n): return loadw(os.path.join(D, n + ".wav"))
def pitched(x, p):
    if abs(p - 1) < 1e-3: return x
    n = int(len(x) / p); idx = np.arange(n) * p; return np.stack([np.interp(idx, np.arange(len(x)), x[:, c]) for c in (0, 1)], 1)
def place(bus, x, t, g=1.0, pitch=1.0, pan=0.0, dur=None, off=0.0, fade=.004):
    x = pitched(x, pitch); i0 = int(off * SR); x = x[i0:] if dur is None else x[i0:i0 + int(dur * SR)]
    f = min(int(fade * SR), len(x) // 2); x = x.copy()
    if f: x[:f] *= np.linspace(0, 1, f)[:, None]; x[-f:] *= np.linspace(1, 0, f)[:, None]
    s = int(t * SR)
    if s >= N or s < 0: return
    x = x[: N - s]; gg = np.array([1 - max(0, pan), 1 + min(0, pan)]) * g; bus[s:s + len(x)] += x * gg
S = {k: load(k) for k in ["whoosh1", "drawer", "k_impactGlass_light_000", "k_impactMetal_light_000", "k_impactWood_light_000", "k_impactWood_medium_000", "k_impactPlank_medium_000", "k_forceField_000"]}
wood = [S["k_impactWood_light_000"], S["k_impactWood_medium_000"], S["k_impactPlank_medium_000"]]
mix = np.zeros((N, 2)); fx = np.zeros((N, 2)); FR = 1 / 24
v = loadw(veo); mix[: min(len(v), N)] += v[: N]
for sh in tl["shots"]:
    n_it = max(1, sh["items"]); dur = max(500, sh["asm"] * .32); stag = (sh["asm"] - dur) / max(1, n_it - 1)
    for k in range(n_it):
        ts = sh["t0"] + (k * stag + dur) / 1000 + FR
        place(fx, wood[k % 3], ts, rng.uniform(.7, 1.0), pitch=rng.uniform(.94, 1.06), pan=rng.uniform(-.55, .55))
        if k % 3 == 2: place(fx, S["k_impactMetal_light_000"], ts + .01, .28, pitch=rng.uniform(.95, 1.1), pan=rng.uniform(-.6, .6))
    ts = sh["switchT"]
    place(fx, S["k_forceField_000"], ts - .12, .30); place(fx, S["k_impactGlass_light_000"], ts + .22, .30, pitch=.92); place(fx, S["drawer"], ts + .05, .42, dur=1.1, pan=-.15)
place(fx, S["whoosh1"], tl["shots"][0]["t0"] - .22, .30)
place(fx, S["k_impactGlass_light_000"], tl["endT"] + .35, .30, pitch=1.0)
mix += fx
mx = np.abs(mix).max(); mix = mix / max(mx, 1e-9) * .93
n_out = int(SR * T); mix = mix[:n_out] * np.clip((T - np.arange(n_out) / SR) / .6, 0, 1)[:, None]
o = wave.open(out, "wb"); o.setnchannels(2); o.setsampwidth(2); o.setframerate(SR); o.writeframes((mix * 32767).astype(np.int16).tobytes()); o.close()
print("audio", out, round(T, 1), "s")
