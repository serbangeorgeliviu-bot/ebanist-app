"""Sunetul clipului «piano»: vocea MarcoTrox (replici l1..l5.wav, 48 kHz mono) + mostre CC0 (SFX_DIR; surse în v3-audio2.py) pe cronologia din timeline.json,
bed-ul și efectele coborâte sub voce. Rulare: python piano-audio.py timeline.json vo_dir out.wav"""
import sys, os, json, wave
import numpy as np
SR = 48000; D = os.environ.get("SFX_DIR", "/tmp/sfx/fsd")
tl = json.load(open(sys.argv[1])); vodir = sys.argv[2]; out = sys.argv[3]
T = tl["T_END"]; VO = tl["VO"]; ev = {l["id"]: l for l in tl["L"]}
N = int(SR * (T + 1.0)); rng = np.random.default_rng(11)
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
S = {k: load(k) for k in ["boom", "whoosh1", "whoosh2", "drone", "subdrop", "k_impactGlass_light_000", "k_impactMetal_light_000", "k_impactWood_medium_000"]}
fx = np.zeros((N, 2)); bed = np.zeros((N, 2))
place(bed, S["drone"][int(6 * SR): int(6 * SR) + N], 0, .15, fade=.6)
bed *= np.clip(np.arange(N) / SR / 1.5, 0, 1)[:, None] * np.clip((T - np.arange(N) / SR) / 1.0, 0, 1)[:, None]
a = lambda i: ev[i]["a"]
place(fx, S["boom"], .10, .32, dur=1.4); place(fx, S["k_impactWood_medium_000"], .14, .5)
place(fx, S["whoosh1"], a("a_dim") - .15, .3); place(fx, S["k_impactMetal_light_000"], a("a_dim") + .35, .35)
place(fx, S["whoosh2"], a("b_panel") - .12, .35); place(fx, S["k_impactWood_medium_000"], a("b_panel") + .05, .55, pitch=.9)
place(fx, S["k_impactGlass_light_000"], a("b_panel") + .55, .4, pitch=.8)
place(fx, S["k_impactWood_medium_000"], a("c_txt"), .4, pitch=.85)
place(fx, S["boom"], a("c_stamp"), .75, dur=1.6); place(fx, S["subdrop"], a("c_stamp") + .01, .35, dur=1.6); place(fx, S["k_impactMetal_light_000"], a("c_stamp") + .02, .5, pitch=.6)
place(fx, S["whoosh2"], a("d_top") - .15, .45)
place(fx, S["k_impactGlass_light_000"], a("d_phone") + .5, .35, pitch=1.1)
place(fx, S["k_impactGlass_light_000"], a("d_warn"), .5, pitch=.85); place(fx, S["k_impactMetal_light_000"], a("d_warn"), .5, pitch=.75); place(fx, S["k_impactWood_medium_000"], a("d_warn") + .05, .4, pitch=.7)
place(fx, S["boom"], a("e_txt"), .38, pitch=.9, dur=1.4); place(fx, S["k_impactGlass_light_000"], a("e_web"), .4, pitch=1.0)
if "f_cta" in ev:   # întrebarea finală: whoosh + «ping» de notificare, apoi încă unul la nota «rispondo ai migliori»
    place(fx, S["whoosh1"], a("f_cta") - .1, .35); place(fx, S["k_impactGlass_light_000"], a("f_cta") + .3, .45, pitch=1.15)
    if "f_note" in ev: place(fx, S["k_impactGlass_light_000"], a("f_note"), .3, pitch=1.4)
vo = np.zeros((N, 2))
for i, v in enumerate(VO):
    w = wave.open(os.path.join(vodir, f"l{i+1}.wav")); x = np.frombuffer(w.readframes(w.getnframes()), dtype=np.int16).astype(float) / 32768
    s = int(v["start"] * SR); vo[s:s + len(x), 0] += x; vo[s:s + len(x), 1] += x
duck = np.ones(N)
for v in VO:
    lo, hi = int(max(0, v["start"] - .05) * SR), int(min(T, v["start"] + v["dur"] + .1) * SR); duck[lo:hi] = np.minimum(duck[lo:hi], .38)
duck = np.convolve(duck, np.ones(int(.05 * SR)) / int(.05 * SR), "same")
mix = (bed + fx * .85) * duck[:, None] + vo * 1.25
mx = np.abs(mix).max(); mix = mix / mx * .95; mix = np.tanh(mix * 1.15) / np.tanh(1.15)
n_out = int(SR * T); mix = mix[:n_out] * np.clip((T - np.arange(n_out) / SR) / .5, 0, 1)[:, None]
o = wave.open(out, "wb"); o.setnchannels(2); o.setsampwidth(2); o.setframerate(SR); o.writeframes((mix * 32767).astype(np.int16).tobytes()); o.close()
print("audio", out, round(T, 1), "s")
