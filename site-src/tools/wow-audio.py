"""Sunet cinematic sintetizat (numpy), fără muzică licențiată: drone + riser + puls care se accelerează + tăcere înainte de «drop» + impact cu sub-bas,
reverb de sală (IR sintetic, convoluție FFT), acord care înflorește peste reveal, lovitură finală. Stereo, 48 kHz.
Rulare: python wow-audio.py meta.json out.wav     meta: {"drop":7.2,"total":16.0,"cutB":8.9,"endT":13.0}"""
import sys, json, wave
import numpy as np
SR = 48000
m = json.load(open(sys.argv[1])); out = sys.argv[2]
DROP, TOTAL, CUTB, ENDT = m["drop"], m["total"], m["cutB"], m["endT"]
N = int(SR * (TOTAL + 2.0)); t = np.arange(N) / SR
rng = np.random.default_rng(11)
L = np.zeros(N); R = np.zeros(N)
def add(sig, start, pan=0.0, gain=1.0):
    i = int(start * SR)
    if i >= N: return
    s = sig[: N - i] * gain
    L[i:i + len(s)] += s * (1 - max(0, pan)); R[i:i + len(s)] += s * (1 + min(0, pan))
def onepole_lp(x, fc_arr):
    y = np.zeros_like(x); a = 0.0
    k = 1 - np.exp(-2 * np.pi * fc_arr / SR)
    for i in range(len(x)):
        a += k[i] * (x[i] - a); y[i] = a
    return y
def env_exp(n, tau): return np.exp(-np.arange(n) / SR / tau)
def ir(sec, tau, seed):
    r = np.random.default_rng(seed); n = int(sec * SR)
    h = r.standard_normal(n) * np.exp(-np.arange(n) / SR / tau)
    h = onepole_lp(h, np.linspace(7000, 1200, n))            # coada se întunecă
    h[: int(.012 * SR)] *= np.linspace(0, 1, int(.012 * SR))  # pre-delay mic
    return h / np.sqrt(np.sum(h ** 2))
def fftconv(x, h):
    n = len(x) + len(h) - 1; nf = 1 << (n - 1).bit_length()
    return np.fft.irfft(np.fft.rfft(x, nf) * np.fft.rfft(h, nf), nf)[: len(x)]

# --- 1. drone care crește (0 → drop): 2 sub-oscilatoare ușor dezacordate + armonice
pre = np.clip(t / DROP, 0, 1)
drone = (np.sin(2 * np.pi * 41.2 * t) + .8 * np.sin(2 * np.pi * 41.9 * t) + .35 * np.sin(2 * np.pi * 82.4 * t + 1.1)) * (pre ** 1.6) * (t < DROP - .17)
drone *= .20
L += drone; R += drone
# --- 2. riser: zgomot cu trecere-jos care se deschide + modulație de amplitudine care se accelerează
nz = rng.standard_normal(N)
fc = 200 + (9000 - 200) * (pre ** 2.4)
ris = onepole_lp(nz, fc) * (pre ** 2.0) * (t < DROP - .17)
ris *= (0.7 + 0.3 * np.sin(2 * np.pi * (2 + 9 * pre ** 2) * t))
ris *= .27
L += ris * .9; R += ris * 1.0
# --- 3. puls: bătăi joase cu interval din ce în ce mai scurt
tk = .5; iv = 1.05
while tk < DROP - .35:
    n = int(.34 * SR); tt = np.arange(n) / SR
    th = np.sin(2 * np.pi * (62 - 70 * tt) * tt) * np.exp(-tt * 14)
    add(th, tk, 0, .55 * (.55 + .45 * min(1, tk / DROP)))
    tk += iv; iv = max(.20, iv * .86)
# --- 4. impacte sincronizate cu montajul REAL: piesa k aterizează la k*stag + dur (viewer3d.js asmItems); accent la fiecare schimbare de categorie
order = m.get("order"); MS = m.get("ms")
def click(ts_, pan, g, up=1.0):
    n = int(.12 * SR); tt = np.arange(n) / SR
    clk = (np.sin(2 * np.pi * ((rng.uniform(700, 1600) * up) - 3000 * tt) * tt) * np.exp(-tt * 55) * .5 + rng.standard_normal(n) * np.exp(-tt * 120) * .25)
    add(onepole_lp(clk, np.full(n, rng.uniform(2500, 6000))), ts_, pan, g)
def thunk(ts_, g):
    n = int(.22 * SR); tt = np.arange(n) / SR
    th = np.sin(2 * np.pi * (140 - 220 * tt) * tt) * np.exp(-tt * 22) + .45 * onepole_lp(rng.standard_normal(n), np.full(n, 900)) * np.exp(-tt * 60)
    add(th, ts_, 0, g)
if order and MS:
    n_it = len(order); total_ms = MS; dur = max(500, total_ms * .32); stag = (total_ms - dur) / max(1, n_it - 1)
    land = [(k * stag + dur) / 1000 for k in range(n_it)]
    for k in range(0, n_it, 4):                       # ~25 click-uri pe secundă, mai tari spre final
        click(land[k], rng.uniform(-.8, .8), .10 + .22 * (land[k] / DROP), 1 + 1.3 * k / n_it)   # înălțimea crește pe măsură ce montajul urcă
    for tb in np.arange(land[0], land[-1], .5):       # puls regulat (thud) sub ritmul de click-uri
        thunk(tb, .30 + .30 * min(1, tb / DROP))
    thunk(land[0], .6)
click(.05, 0, .5); thunk(.04, .7)                      # clipul începe cu sunet din primul cadru
# --- 5. tăcere scurtă înainte de drop (taie tot ce e aprins) — fereastra e deja goală între DROP-.17 și DROP
# --- 6. DROP: sub-bas, impact zgomot, «braam» (două dinți de fierăstrău filtrați), flash de înalte
n = int(3.2 * SR); tt = np.arange(n) / SR
sub = np.sin(2 * np.pi * (28 + 70 * np.exp(-tt * 9)) * tt) * np.exp(-tt * 1.1)
imp = onepole_lp(rng.standard_normal(n), np.full(n, 1800)) * np.exp(-tt * 7)
saw = lambda f: 2 * ((tt * f) % 1) - 1
braam = onepole_lp(saw(55) + saw(55.7) + .7 * saw(82.5), np.full(n, 900) * (1 + 2 * np.exp(-tt * 3))) * np.exp(-tt * .9) * .28
air = onepole_lp(rng.standard_normal(n), np.full(n, 9000)) * np.exp(-tt * 18) * .35
hit = (sub * .95 + imp * .55 + braam + air) * 1.45
dry_hit = np.zeros(N); dry_hit[int(DROP * SR): int(DROP * SR) + n] = hit[: N - int(DROP * SR)]
# --- 7. acordul care înflorește după drop, peste reveal (Re minor add9, atac lent), cu tremolo fin
pad = np.zeros(N)
for f, g in [(73.4, 1.0), (110, .8), (146.8, .7), (174.6, .55), (220, .5), (329.6, .22), (440, .16)]:
    pad += g * (np.sin(2 * np.pi * f * t) + .5 * np.sin(2 * np.pi * f * 1.003 * t + .7))
a = np.clip((t - DROP) / 2.2, 0, 1) ** 1.5
rel = np.clip((ENDT + 1.6 - t) / 1.6, 0, 1)
pad = onepole_lp(pad, np.full(N, 1400)) * a * rel * (1 + .06 * np.sin(2 * np.pi * 4.7 * t)) * .075
# --- 8. lovitura de la cardul final: o bătaie joasă + coadă lungă
n2 = int(3.0 * SR); t2 = np.arange(n2) / SR
end = (np.sin(2 * np.pi * (41 + 50 * np.exp(-t2 * 10)) * t2) * np.exp(-t2 * 1.6) * .8 + onepole_lp(rng.standard_normal(n2), np.full(n2, 1200)) * np.exp(-t2 * 9) * .25)
dry_end = np.zeros(N); i = int(ENDT * SR); dry_end[i:i + n2] = end[: N - i]
# --- reverb: impactul și cardul final intră în sală mare; acordul puțin
H1 = ir(3.2, .95, 3); H2 = ir(2.4, .6, 5)
wetL = fftconv(dry_hit + dry_end, H1); wetR = fftconv(dry_hit + dry_end, H2)
padW = fftconv(pad, ir(2.0, .5, 9))
L += dry_hit * .85 + dry_end * .8 + pad + wetL * .55 + padW * .35
R += dry_hit * .85 + dry_end * .8 + pad + wetR * .55 + padW * .35
# --- finisaj: limitare moale + fade, taie la durata clipului
mx = max(np.abs(L).max(), np.abs(R).max()); L /= mx; R /= mx
L = np.tanh(L * 1.35) / np.tanh(1.35); R = np.tanh(R * 1.35) / np.tanh(1.35)
n_out = int(SR * TOTAL); fade = np.clip((TOTAL - t[:n_out]) / .9, 0, 1)
st = np.stack([L[:n_out] * fade, R[:n_out] * fade], 1) * .92
w = wave.open(out, "wb"); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
w.writeframes((st * 32767).astype(np.int16).tobytes()); w.close()
print("audio", out, round(TOTAL, 1), "s, drop", DROP)
