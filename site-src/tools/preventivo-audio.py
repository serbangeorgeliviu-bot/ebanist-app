"""Sunetul clipului «preventivo»: vocea (Kokoro it) + mostre CC0 (Kenney impact/Freesound boom, whoosh, drone) puse pe cronologie, cu bed-ul coborât sub voce.
Rulare: python preventivo-audio.py voice.wav out.wav total   (mostre în SFX_DIR, implicit /tmp/sfx/fsd; vezi v3-audio2.py pentru surse și licențe)"""
import sys, os, wave, json
import numpy as np
SR = 48000; D = os.environ.get("SFX_DIR", "/tmp/sfx/fsd")
voice, out, total = sys.argv[1], sys.argv[2], float(sys.argv[3])
cues = json.load(open(sys.argv[4]))
N = int(SR * (total + 1.0)); rng = np.random.default_rng(3)
def load(n):
    w = wave.open(os.path.join(D, n + ".wav")); return np.frombuffer(w.readframes(w.getnframes()), dtype=np.int16).reshape(-1, 2).astype(float) / 32768
def pitched(x, p):
    if abs(p - 1) < 1e-3: return x
    n = int(len(x) / p); idx = np.arange(n) * p; return np.stack([np.interp(idx, np.arange(len(x)), x[:, c]) for c in (0, 1)], 1)
def place(bus, x, t, g=1.0, pitch=1.0, dur=None, off=0.0, fade=.004):
    x = pitched(x, pitch); i0 = int(off * SR); x = x[i0:] if dur is None else x[i0:i0 + int(dur * SR)]
    f = min(int(fade * SR), len(x) // 2); x = x.copy()
    if f: x[:f] *= np.linspace(0, 1, f)[:, None]; x[-f:] *= np.linspace(1, 0, f)[:, None]
    s = int(t * SR)
    if s >= N: return
    x = x[: N - s]; bus[s:s + len(x)] += x * g
S = {k: load(k) for k in ["boom", "whoosh1", "whoosh2", "drone", "subdrop", "k_impactGlass_light_000", "k_impactMetal_light_000", "k_impactWood_medium_000", "k_impactPlate_heavy_000" if os.path.exists(os.path.join(D, "k_impactPlate_heavy_000.wav")) else "k_impactWood_medium_000"]}
heavy = S[[k for k in S if k.startswith("k_impactPlate") or k == "k_impactWood_medium_000"][-1]]
fx = np.zeros((N, 2)); bed = np.zeros((N, 2))
dr = S["drone"][int(6 * SR): int(6 * SR) + N]; place(bed, dr, 0, .16, fade=.6)
bed *= np.clip(np.arange(N) / SR / 1.5, 0, 1)[:, None] * np.clip((total - np.arange(N) / SR) / 1.0, 0, 1)[:, None]
# lovituri pe cuvintele de pe ecran
place(fx, S["boom"], .10, .30, dur=1.6); place(fx, S["k_impactWood_medium_000"], .35, .5); place(fx, S["k_impactWood_medium_000"], .62, .55)
place(fx, S["boom"], .98, .75, dur=2.2); place(fx, S["subdrop"], 1.0, .35, dur=2.0); place(fx, S["k_impactMetal_light_000"], 1.5, .4)
place(fx, S["whoosh1"], 2.85, .35)
# chat: «ping» la fiecare mesaj
place(fx, S["k_impactGlass_light_000"], 3.35, .5, pitch=1.05); place(fx, S["k_impactWood_medium_000"], 4.35, .35, pitch=1.4)
place(fx, S["k_impactGlass_light_000"], 5.30, .55, pitch=.82); place(fx, S["k_impactWood_medium_000"], 5.32, .45, pitch=.7)
# «Ogni volta.» și «Il tuo tempo NON e gratis.»
place(fx, S["boom"], 6.00, .70, dur=1.6); place(fx, S["subdrop"], 6.01, .30, dur=1.4)
place(fx, S["boom"], 7.77, .45, pitch=.9, dur=1.5); place(fx, S["k_impactMetal_light_000"], 7.85, .4, pitch=.7)
# trecerea spre aplicație: whoosh + ping curat
place(fx, S["whoosh2"], 9.45, .5); place(fx, S["k_impactGlass_light_000"], 9.80, .4, pitch=1.2)
# întrebarea finală
place(fx, S["k_impactGlass_light_000"], 12.45, .35, pitch=.95); place(fx, S["whoosh1"], 12.20, .3)
# voce
w = wave.open(voice); sr = w.getframerate(); v = np.frombuffer(w.readframes(w.getnframes()), dtype=np.int16).astype(float) / 32768
v48 = np.interp(np.arange(int(len(v) * SR / sr)) / SR * sr, np.arange(len(v)), v)
vo = np.zeros((N, 2)); vo[: len(v48)] = np.stack([v48, v48], 1)[: N]
# ducking: bed + fx scad sub voce
duck = np.ones(N)
for c in cues:
    a, b2 = int(max(0, c["start"] - .05) * SR), int(min(total, c["start"] + c["dur"] + .1) * SR)
    duck[a:b2] = np.minimum(duck[a:b2], .35)
duck = np.convolve(duck, np.ones(int(.05 * SR)) / int(.05 * SR), "same")
mix = (bed + fx * 0.85) * duck[:, None] + vo * 1.15
mx = np.abs(mix).max(); mix = mix / mx * .95; mix = np.tanh(mix * 1.2) / np.tanh(1.2)
n_out = int(SR * total); mix = mix[:n_out] * np.clip((total - np.arange(n_out) / SR) / .5, 0, 1)[:, None]
o = wave.open(out, "wb"); o.setnchannels(2); o.setsampwidth(2); o.setframerate(SR); o.writeframes((mix * 32767).astype(np.int16).tobytes()); o.close()
print("audio", out, round(total, 1), "s")
