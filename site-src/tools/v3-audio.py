"""Sunet v3 (numpy, sintetizat): bază ritmică (thud la bătaie ≈ 122 BPM, aliniat cu tăieturile), Foley tactil sincronizat cu aterizarea fiecărei piese
(piesa k aterizează la k·stag + dur — viewer3d.js asmItems), «scan» + ping de sticlă la trecerea în modul transparent, whoosh + lovitură la fiecare tăietură,
apoi montajul bucătăriei: riser, puls care se accelerează, tăcere de 0,17 s, impact cu sub-bas, acord peste reveal, lovitură finală. Stereo 48 kHz.
Rulare: python v3-audio.py audio.json out.wav"""
import sys, json, wave
import numpy as np
SR = 48000
m = json.load(open(sys.argv[1])); out = sys.argv[2]
TOTAL, DROP, HERO, CUTB, ENDT, SPEED = m["total"], m["dropT"], m["heroT"], m["cutB"], m["endT"], m["speed"]
N = int(SR * (TOTAL + 2.0)); t = np.arange(N) / SR
rng = np.random.default_rng(23)
L = np.zeros(N); R = np.zeros(N)
def add(sig, start, pan=0.0, gain=1.0):
    i = int(start * SR)
    if i >= N or i < 0: return
    s = sig[: N - i] * gain
    L[i:i + len(s)] += s * (1 - max(0, pan)); R[i:i + len(s)] += s * (1 + min(0, pan))
def lp(x, fc):
    fc = np.full(len(x), fc) if np.isscalar(fc) else fc
    y = np.zeros_like(x); a = 0.0; k = 1 - np.exp(-2 * np.pi * fc / SR)
    for i in range(len(x)):
        a += k[i] * (x[i] - a); y[i] = a
    return y
def ir(sec, tau, seed):
    r = np.random.default_rng(seed); n = int(sec * SR)
    h = r.standard_normal(n) * np.exp(-np.arange(n) / SR / tau); h = lp(h, np.linspace(7000, 1200, n))
    h[: int(.012 * SR)] *= np.linspace(0, 1, int(.012 * SR)); return h / np.sqrt(np.sum(h ** 2))
def fftconv(x, h):
    n = len(x) + len(h) - 1; nf = 1 << (n - 1).bit_length()
    return np.fft.irfft(np.fft.rfft(x, nf) * np.fft.rfft(h, nf), nf)[: len(x)]
def click(ts, pan, g, up=1.0):
    n = int(.12 * SR); tt = np.arange(n) / SR
    c = np.sin(2 * np.pi * ((rng.uniform(700, 1600) * up) - 3000 * tt) * tt) * np.exp(-tt * 55) * .5 + rng.standard_normal(n) * np.exp(-tt * 120) * .25
    add(lp(c, rng.uniform(2500, 6000)), ts, pan, g)
def thunk(ts, g, f0=140):
    n = int(.22 * SR); tt = np.arange(n) / SR
    add(np.sin(2 * np.pi * (f0 - 220 * tt) * tt) * np.exp(-tt * 22) + .45 * lp(rng.standard_normal(n), 900) * np.exp(-tt * 60), ts, 0, g)
def whoosh(ts, g=.35, dur=.28):
    n = int(dur * SR); tt = np.arange(n) / SR; env = np.sin(np.pi * tt / dur) ** 2
    add(lp(rng.standard_normal(n), np.linspace(400, 7000, n)) * env, ts, 0, g)

FR = 1 / 24   # întârziere de un cadru între ceasul animației și imagine
# --- 1. bază ritmică: thud pe bătaie (aliniată cu lungimea cadrelor macro) + hat discret pe contratimp, până la montajul bucătăriei
beat = (m["shots"][1]["t0"] - m["shots"][0]["t0"]) / 8
tb = 0.0
while tb < HERO + .01:
    thunk(tb, .26, 95);
    if tb + beat / 2 < HERO: add(lp(rng.standard_normal(int(.05 * SR)), 9000) * np.exp(-np.arange(int(.05 * SR)) / SR * 80), tb + beat / 2, rng.uniform(-.4, .4), .05)
    tb += beat
# --- 2. tactil: câte un click + thunk pe fiecare piesă care aterizează în cele trei cadre macro; sunetul pornește din primul cadru
for sh in m["shots"]:
    n_it = max(1, sh["items"]); dur = max(500, sh["asm"] * .32); stag = (sh["asm"] - dur) / max(1, n_it - 1)
    for k in range(n_it):
        ts = sh["t0"] + (k * stag + dur) / 1000 + FR
        click(ts, rng.uniform(-.7, .7), .34, 1 + .6 * k / n_it); thunk(ts, .35, 150 + 20 * k)
    whoosh(sh["t0"] - .06 if sh["t0"] > 0 else 0.0, .32); thunk(sh["t0"], .7, 80)       # tăietura: whoosh + lovitură
    # --- 3. trecerea în modul transparent: «scan» ascendent + ping de sticlă
    ts = sh["switchT"]; n = int(.7 * SR); tt = np.arange(n) / SR
    add(lp(rng.standard_normal(n), np.linspace(300, 9000, n)) * np.sin(np.pi * tt / .7) ** 1.5 * .22, ts - .1, 0, 1)
    for f, g in [(2093, .22), (3136, .12), (4186, .07)]:
        n2 = int(1.2 * SR); t2 = np.arange(n2) / SR; add(np.sin(2 * np.pi * f * t2) * np.exp(-t2 * 3.2), ts + .12, 0, g)
click(.04, 0, .5)
# --- 4. montajul bucătăriei (accelerat ×SPEED): riser + puls accelerat + click-uri sincronizate, tăcere înainte de drop
span = DROP - HERO; pre = np.clip((t - HERO) / span, 0, 1)
drone = (np.sin(2 * np.pi * 41.2 * t) + .8 * np.sin(2 * np.pi * 41.9 * t) + .35 * np.sin(2 * np.pi * 82.4 * t + 1.1)) * (pre ** 1.6) * ((t > HERO - .3) & (t < DROP - .17)) * .20
ris = lp(rng.standard_normal(N), 200 + 8800 * pre ** 2.4) * (pre ** 2.0) * ((t > HERO) & (t < DROP - .17)) * (0.7 + 0.3 * np.sin(2 * np.pi * (2 + 9 * pre ** 2) * t)) * .27
L += drone + ris * .9; R += drone + ris
order = m.get("order"); MS = m.get("ms")
if order and MS:
    n_it = len(order); dur = max(500, MS * .32); stag = (MS - dur) / max(1, n_it - 1)
    for k in range(0, n_it, 5):
        ts = HERO + ((k * stag + dur) / 1000) / SPEED + FR
        if ts < DROP - .2: click(ts, rng.uniform(-.8, .8), .10 + .22 * ((ts - HERO) / span), 1 + 1.3 * k / n_it)
tk = HERO + .2; iv = .6
while tk < DROP - .35:
    n = int(.34 * SR); tt = np.arange(n) / SR
    add(np.sin(2 * np.pi * (62 - 70 * tt) * tt) * np.exp(-tt * 14), tk, 0, .5 * (.55 + .45 * (tk - HERO) / span)); tk += iv; iv = max(.18, iv * .86)
# --- 5. DROP
n = int(3.2 * SR); tt = np.arange(n) / SR
sub = np.sin(2 * np.pi * (28 + 70 * np.exp(-tt * 9)) * tt) * np.exp(-tt * 1.1)
imp = lp(rng.standard_normal(n), 1800) * np.exp(-tt * 7)
saw = lambda f: 2 * ((tt * f) % 1) - 1
braam = lp(saw(55) + saw(55.7) + .7 * saw(82.5), np.full(n, 900) * (1 + 2 * np.exp(-tt * 3))) * np.exp(-tt * .9) * .28
air = lp(rng.standard_normal(n), 9000) * np.exp(-tt * 18) * .35
hit = (sub * .95 + imp * .55 + braam + air) * 1.45
dry_hit = np.zeros(N); i = int(DROP * SR); dry_hit[i:i + n] = hit[: N - i]
# --- 6. acordul de peste reveal și lovitura de la card
pad = np.zeros(N)
for f, g in [(73.4, 1.0), (110, .8), (146.8, .7), (174.6, .55), (220, .5), (329.6, .22), (440, .16)]:
    pad += g * (np.sin(2 * np.pi * f * t) + .5 * np.sin(2 * np.pi * f * 1.003 * t + .7))
pad = lp(pad, 1400) * np.clip((t - DROP) / 2.2, 0, 1) ** 1.5 * np.clip((ENDT + 1.6 - t) / 1.6, 0, 1) * (1 + .06 * np.sin(2 * np.pi * 4.7 * t)) * .075
n2 = int(3.0 * SR); t2 = np.arange(n2) / SR
end = np.sin(2 * np.pi * (41 + 50 * np.exp(-t2 * 10)) * t2) * np.exp(-t2 * 1.6) * .8 + lp(rng.standard_normal(n2), 1200) * np.exp(-t2 * 9) * .25
dry_end = np.zeros(N); i = int(ENDT * SR); dry_end[i:i + n2] = end[: N - i]
wL = fftconv(dry_hit + dry_end, ir(3.2, .95, 3)); wR = fftconv(dry_hit + dry_end, ir(2.4, .6, 5)); pW = fftconv(pad, ir(2.0, .5, 9))
L += dry_hit * .85 + dry_end * .8 + pad + wL * .55 + pW * .35
R += dry_hit * .85 + dry_end * .8 + pad + wR * .55 + pW * .35
mx = max(np.abs(L).max(), np.abs(R).max()); L /= mx; R /= mx
L = np.tanh(L * 1.35) / np.tanh(1.35); R = np.tanh(R * 1.35) / np.tanh(1.35)
n_out = int(SR * TOTAL); fade = np.clip((TOTAL - t[:n_out]) / .9, 0, 1)
st = np.stack([L[:n_out] * fade, R[:n_out] * fade], 1) * .92
w = wave.open(out, "wb"); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((st * 32767).astype(np.int16).tobytes()); w.close()
print("audio", out, round(TOTAL, 1), "s | drop", round(DROP, 2), "| beat", round(beat, 4))
