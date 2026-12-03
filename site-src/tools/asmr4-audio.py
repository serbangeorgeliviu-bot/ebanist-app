"""Sunetul clipului ASMR v4 (scene din aplicație intercalate cu atelierul) (ordine reală de atelier + aplicație live; fără «sertar» și «sticlă», înlocuite cu un «bloom» moale și un soft-close curat): fragmentele de sunet NATIV din Veo, curățate, tăiate exact ca imaginea; peste ele, straturi de sound design:
«thump» de bas scurt și o fâșie de aer la fiecare tăietură, corp de impact sub loviturile de îmbinare, riser care urcă sub dezvăluirea corpului, boom la intrarea aplicației,
lovituri tactile sincronizate cu aterizarea reală a pieselor, «scan» + ping la modul transparent, ping final. Fără muzică și fără voce.
Rulare: python asmr2-audio.py veo_clean.wav timeline.json out.wav   (mostre CC0 în SFX_DIR; surse în v3-audio2.py)"""
import sys, os, json, wave
import numpy as np
SR = 48000; D = os.environ.get("SFX_DIR", "/tmp/sfx/fsd")
vp, tp, out = sys.argv[1], sys.argv[2], sys.argv[3]
tl = json.load(open(tp)); T = tl["T_END"]; N = int(SR * (T + 1.0)); rng = np.random.default_rng(21)
def loadw(path):
    w = wave.open(path); x = np.frombuffer(w.readframes(w.getnframes()), dtype=np.int16).astype(float) / 32768
    return x.reshape(-1, w.getnchannels()) if w.getnchannels() > 1 else np.stack([x, x], 1)
def load(n): return loadw(os.path.join(D, n + ".wav"))
def pitched(x, p):
    if abs(p - 1) < 1e-3: return x
    n = int(len(x) / p); idx = np.arange(n) * p; return np.stack([np.interp(idx, np.arange(len(x)), x[:, c]) for c in (0, 1)], 1)
def place(bus, x, t, g=1.0, pitch=1.0, pan=0.0, dur=None, off=0.0, fade=.004):
    x = pitched(x, pitch); i0 = int(off * SR); x = x[i0:] if dur is None else x[i0:i0 + int(dur * SR)]
    if len(x) == 0: return
    f = min(int(fade * SR), len(x) // 2); x = x.copy()
    if f: x[:f] *= np.linspace(0, 1, f)[:, None]; x[-f:] *= np.linspace(1, 0, f)[:, None]
    s = int(t * SR)
    if s >= N or s < 0: return
    x = x[: N - s]; gg = np.array([1 - max(0, pan), 1 + min(0, pan)]) * g; bus[s:s + len(x)] += x * gg
def thump(t, g=.3, f0=95, f1=46, d=.16):
    n = int(d * SR); tt = np.arange(n) / SR; fr = f1 + (f0 - f1) * np.exp(-tt * 28)
    s = np.sin(2 * np.pi * np.cumsum(fr) / SR) * np.exp(-tt * 20); place(bus_fx, np.stack([s, s], 1), t, g, fade=.002)
S = {k: load(k) for k in ["whoosh1", "whoosh2", "boom", "riser2", "drawer", "k_impactGlass_light_000", "k_impactMetal_light_000", "k_impactWood_light_000", "k_impactWood_medium_000", "k_impactPlank_medium_000", "k_forceField_000"]}
wood = [S["k_impactWood_light_000"], S["k_impactWood_medium_000"], S["k_impactPlank_medium_000"]]
veo = loadw(vp); bus_veo = np.zeros((N, 2)); bus_fx = np.zeros((N, 2)); FR = 1 / 24
# 1) sunetul din Veo, tăiat pe aceleași fragmente ca imaginea (fade de 8 ms ca să nu clicăie)
for p in tl["pieces"]:
    place(bus_veo, veo, p["out"], p.get("gain", 1.0), off=p["src"], dur=p["dur"], fade=.008)
# 1b) cant: scena din Veo are sunet slab și mai ales zumzet; adaug un șuier de adeziv (E1) și ticuri de așchii (E2), sincronizate cu imaginea
def band_noise(d, lo, hi):
    n = int(d * SR); sp = np.fft.rfft(rng.standard_normal(n)); f = np.fft.rfftfreq(n, 1 / SR); sp[(f < lo) | (f > hi)] = 0
    y = np.fft.irfft(sp, n); return y / (np.abs(y).max() + 1e-9)
for ex in tl.get("extras", []):
    t0, d = ex["t"], ex["dur"]
    if ex["type"] == "hiss":
        nz = band_noise(d, 3000, 9000) * np.hanning(int(d * SR)) ** 0.6 * .10; place(bus_fx, np.stack([nz, nz * .9], 1), t0, 1.0, fade=.01)
    elif ex["type"] == "chips":
        for _ in range(int(d * 34)):
            tt = t0 + rng.uniform(0, d); n = int(.012 * SR); nz = band_noise(.012, 2500, 10000)[:n] * np.exp(-np.arange(n) / SR * 260)
            place(bus_fx, np.stack([nz, nz], 1), tt, rng.uniform(.10, .30), pan=rng.uniform(-.6, .6), fade=.0005)
# 2) la fiecare tăietură: bas scurt + aer; sub loviturile mari: corp de impact
for c in tl["cuts"]:
    thump(c, .30); place(bus_fx, S["whoosh1"], c - .06, .16, dur=.35)
for t in tl["punches"]:
    place(bus_fx, S["boom"], t - .005, .34, dur=.45, fade=.001); thump(t, .38, 80, 40, .22)
# 3) riser sub dezvăluire (vârful chiar la intrarea aplicației), apoi boom
rs = tl.get("riserEnd")
if rs is not None: place(bus_fx, S["riser2"], rs - 1.7, .38, off=2.03, dur=1.7, fade=.01)
if rs is not None: place(bus_fx, S["boom"], rs, .50, dur=.7, fade=.001); thump(rs, .45, 70, 36, .3)
# 4) aplicația: lovituri tactile sincronizate cu aterizarea reală a pieselor (k·stag + dur)
sh = tl.get("app") or {"items": 0, "asm": 1000, "t0": 0}; sh["items"] = sh["items"] if tl.get("app") else 0; n_it = sh["items"]; dur = max(500, sh["asm"] * .32); stag = (sh["asm"] - dur) / max(1, n_it - 1)
for k in range(n_it):
    ts = sh["t0"] + (k * stag + dur) / 1000 / sh.get("sp", 1) + FR
    place(bus_fx, wood[k % 3], ts, rng.uniform(.75, 1.0), pitch=rng.uniform(.94, 1.06), pan=rng.uniform(-.55, .55))
    if k % 3 == 2: place(bus_fx, S["k_impactMetal_light_000"], ts + .01, .28, pitch=rng.uniform(.95, 1.1), pan=rng.uniform(-.6, .6))
    if k % 5 == 4: thump(ts, .18, 70, 44, .12)
def lowpass(x, fc):
    sp = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR); sp *= 1 / (1 + (f / fc) ** 4); return np.fft.irfft(sp, len(x))
def bloom(t, g=.5):
    """trecerea în modul transparent: un «val» de aer care se deschide (zgomot filtrat, atac lent) + un acord moale, fără ciocnire metalică/sticlă"""
    d = .9; n = int(d * SR); tt = np.arange(n) / SR
    nz = band_noise(d, 1800, 9000) * (np.sin(np.pi * np.clip(tt / d, 0, 1)) ** 2.2) * .13
    ch = sum(np.sin(2 * np.pi * f * tt + p) * a for f, a, p in [(392, .5, 0), (587.3, .35, 1), (784, .25, 2)]) * np.exp(-tt * 3.2) * (1 - np.exp(-tt * 55)) * .07
    ch = lowpass(ch, 1800); y = nz + ch; place(bus_fx, np.stack([y, y * .95], 1), t - .25, g, fade=.01)
def softclose(t, g=.5):
    """«tk» moale: palpitație joasă + clic scurt filtrat"""
    thump(t, .22, 120, 60, .1); n = int(.02 * SR); c = lowpass(band_noise(.02, 300, 4000)[:n], 2500) * np.exp(-np.arange(n) / SR * 160); place(bus_fx, np.stack([c, c], 1), t, .25 * g, fade=.0005)
for ts in tl["switches"]:
    bloom(ts, .55); softclose(ts + .55, .4)
# aplicația live: bucătăria care se montează = ticuri de lemn rare, constante; planul de tăiere = pulsuri de bas la fiecare clipire a avertismentului
for i, ts in enumerate(tl.get("ticks", [])):
    place(bus_fx, wood[i % 3], ts, rng.uniform(.30, .55), pitch=rng.uniform(.95, 1.1), pan=rng.uniform(-.5, .5), dur=.12)
    if i % 6 == 5: thump(ts, .14, 70, 44, .1)
for ts in tl.get("whooshes", []): place(bus_fx, S["whoosh2"], ts - .1, .22, dur=.5)
for ts in tl.get("pulses", []): thump(ts, .26, 66, 38, .3)
thump(tl["endT"] + .02, .3); bloom(tl["endT"] + .5, .35)
# 5) compresie ușoară pe întreg, ca să rămână clar și dinamic; limitare
mix = bus_veo + bus_fx
mx = np.abs(mix).max(); mix = mix / max(mx, 1e-9) * .93
n_out = int(SR * T); mix = mix[:n_out] * np.clip((T - np.arange(n_out) / SR) / .3, 0, 1)[:, None]
o = wave.open(out, "wb"); o.setnchannels(2); o.setsampwidth(2); o.setframerate(SR); o.writeframes((mix * 32767).astype(np.int16).tobytes()); o.close()
print("audio", out, round(T, 1), "s")
