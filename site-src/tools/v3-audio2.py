"""Sunet v3, varianta cu MOSTRE REALE (fără sinteză pentru Foley). Aceeași hartă de sincronizare ca v3-audio.py (piesa k aterizează la k·stag + dur).
Mostre, toate CC0 (se pot folosi comercial, fără atribuire), puse în SFX_DIR (implicit /tmp/sfx/fsd, 48 kHz stereo .wav, convertite cu ffmpeg):
  Kenney «Impact Sounds» + «Sci-fi Sounds» (kenney.nl, CC0):  k_impactWood_light_000, k_impactWood_medium_000, k_impactPlank_medium_000, k_impactMetal_light_000,
      k_impactGlass_light_000, k_forceField_000, k_doorClose_000
  Freesound (licență «Creative Commons 0»):  boom = 816376 (harrisonlace, «DSGNStngr_basic trailer boom impact»), boom2 = 177242 («Cinematic Impact»: swell susținut),
      drone = 876624 (CAT-FOX_ALEX, «Drone_Cinematic Drone 2»), whoosh1 = 877978 (Qvantor), whoosh2 = 683101 (florianreichelt), drawer = 592190 (LightningMan711),
      subdrop = 856174 (brktkrgll), riser2 = 877974 (Qvantor, 6,4 s, urcă până la 3,7 s), swell = 334525 (soneproject, 8 s, urcă până la final)
Rulare: python v3-audio2.py audio.json out.wav"""
import sys, json, os, wave
import numpy as np
SR = 48000
D = os.environ.get("SFX_DIR", "/tmp/sfx/fsd")
m = json.load(open(sys.argv[1])); out = sys.argv[2]
TOTAL, DROP, HERO, CUTB, ENDT, SPEED = m["total"], m["dropT"], m["heroT"], m["cutB"], m["endT"], m["speed"]
N = int(SR * (TOTAL + 2.0)); rng = np.random.default_rng(5)
def load(name):
    w = wave.open(os.path.join(D, name + ".wav")); x = np.frombuffer(w.readframes(w.getnframes()), dtype=np.int16).reshape(-1, 2).astype(float) / 32768
    return x
def pitched(x, p):
    if abs(p - 1) < 1e-3: return x
    n = int(len(x) / p); idx = np.arange(n) * p
    return np.stack([np.interp(idx, np.arange(len(x)), x[:, c]) for c in (0, 1)], 1)
def place(bus, x, t, gain=1.0, pitch=1.0, pan=0.0, off=0.0, dur=None, fade=0.004):
    x = pitched(x, pitch); i0 = int(off * SR); x = x[i0:] if dur is None else x[i0:i0 + int(dur * SR)]
    if len(x) == 0: return
    f = min(int(fade * SR), len(x) // 2); x = x.copy()
    if f: x[:f] *= np.linspace(0, 1, f)[:, None]; x[-f:] *= np.linspace(1, 0, f)[:, None]
    s = int(t * SR)
    if s < 0: x = x[-s:]; s = 0
    if s >= N: return
    x = x[: N - s]; g = np.array([1 - max(0, pan), 1 + min(0, pan)]) * gain
    bus[s:s + len(x)] += x * g
def env_gain(t0, t1, a, b):   # rampă liniară de câștig (pentru fade-uri pe bus)
    g = np.ones(N); i0, i1 = int(t0 * SR), int(t1 * SR); g[i0:i1] = np.linspace(a, b, max(1, i1 - i0)); return g

S = {k: load(k) for k in ["boom", "boom2", "drone", "whoosh1", "whoosh2", "drawer", "subdrop", "riser2", "swell",
                           "k_impactWood_light_000", "k_impactWood_medium_000", "k_impactPlank_medium_000", "k_impactMetal_light_000",
                           "k_impactGlass_light_000", "k_forceField_000", "k_doorClose_000"]}
wood = [S["k_impactWood_light_000"], S["k_impactWood_medium_000"], S["k_impactPlank_medium_000"]]
FR = 1 / 24
foley = np.zeros((N, 2)); music = np.zeros((N, 2)); fx = np.zeros((N, 2))
# --- 1. fundal: drone continuu (segmentul stabil), intră lent, rămâne sub tot; mai tare spre montajul bucătăriei
dr = S["drone"][int(6 * SR): int(6 * SR) + int((TOTAL + 1) * SR)]
place(music, dr, 0, .30, fade=.5)
music *= (env_gain(0, 2.0, 0.0, 1.0) * env_gain(HERO, DROP - .17, 1.0, 1.6) * env_gain(ENDT, TOTAL, 1.0, 0.0))[:, None]
# --- 2. macro: câte o piesă lemn pe fiecare aterizare (pitch ±6 %, pan aleator) + tic de metal la feronerie; sincronizat cu codul de montaj
for sh in m["shots"]:
    n_it = max(1, sh["items"]); dur = max(500, sh["asm"] * .32); stag = (sh["asm"] - dur) / max(1, n_it - 1)
    for k in range(n_it):
        ts = sh["t0"] + (k * stag + dur) / 1000 + FR
        place(foley, wood[k % 3], ts, rng.uniform(.55, .85), pitch=rng.uniform(.94, 1.06), pan=rng.uniform(-.5, .5))
        if k % 3 == 2: place(foley, S["k_impactMetal_light_000"], ts + .01, .22, pitch=rng.uniform(.95, 1.1), pan=rng.uniform(-.6, .6))
    # tăietura: whoosh real, vârful lui (0,29 s) cade pe schimbarea de cadru
    place(fx, S["whoosh1"], sh["t0"] - .27, .55)
    # trecerea în modul transparent: «scan» + ping de sticlă + mișcarea sertarelor/ușii
    ts = sh["switchT"]
    place(fx, S["k_forceField_000"], ts - .12, .38); place(fx, S["k_impactGlass_light_000"], ts + .22, .25, pitch=.9)
    place(fx, S["drawer"], ts + .05, .35, dur=1.1)
place(foley, wood[1], .02, .7)                                  # sunet din primul cadru
# --- 3. bucătăria (accelerată): riser real cu vârful chiar înainte de drop + swell sub el + tic-uri rare
t_pre = DROP - .17
place(fx, S["riser2"], t_pre - 3.73, .75, dur=3.78)
place(fx, S["swell"], t_pre - 4.8, .42, off=3.2, dur=4.8)
order = m.get("order"); MS = m.get("ms")
if order and MS:
    n_it = len(order); dur = max(500, MS * .32); stag = (MS - dur) / max(1, n_it - 1)
    for k in range(0, n_it, 9):
        ts = HERO + ((k * stag + dur) / 1000) / SPEED + FR
        if HERO < ts < t_pre - .05: place(foley, wood[k % 3], ts, .22 + .2 * (ts - HERO) / (DROP - HERO), pitch=1 + .5 * k / n_it, pan=rng.uniform(-.7, .7))
place(fx, S["whoosh2"], HERO - .2, .5)
# --- 4. tăcere de 0,17 s înainte de drop: tot ce e dinainte se închide, apoi lovitura
mix = foley + music + fx
gate = np.ones(N); a, b2 = int((DROP - .17) * SR), int(DROP * SR); ramp = int(.012 * SR)
gate[a:b2] = 0; gate[a - ramp:a] = np.linspace(1, 0, ramp)
mix *= gate[:, None]
hit = np.zeros((N, 2))
place(hit, S["boom"], DROP, 1.0, fade=.0005)
place(hit, S["subdrop"], DROP + .02, .5)
# --- 5. reveal: swell susținut sub imaginea foto-realistă; la card, o a doua lovitură mai joasă
place(hit, S["boom2"], DROP + .3, .30, dur=max(1, ENDT - DROP))
place(hit, S["boom"], ENDT, .55, pitch=.85)
mix += hit
mx = np.abs(mix).max(); mix = mix / mx * .95
mix = np.tanh(mix * 1.25) / np.tanh(1.25)
n_out = int(SR * TOTAL); mix = mix[:n_out] * np.clip((TOTAL - np.arange(n_out) / SR) / .9, 0, 1)[:, None]
w = wave.open(out, "wb"); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((mix * 32767).astype(np.int16).tobytes()); w.close()
print("audio", out, round(TOTAL, 1), "s | drop", round(DROP, 2), "| mostre reale")
