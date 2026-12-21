#!/usr/bin/env python3
"""EP01: muzică + sound design generate local, numai cu numpy (fără servicii, fără credite).
   python3 ep01-audio.py <out.wav> [app-taps.json]
   - muzică: pian minimal cald (sinteză aditivă) peste un pad moale, ~70 BPM, Cmaj7 – Am7 – Fmaj7 – G6; o notă joasă la primul cut (t=2);
     se rezolvă pe Do major la 74.5 și se stinge sub end card.
   - sunete: câte o semnal pe plan (tabelul din EP01.md), mai încet decât muzica; clicuri la momentele reale ale atingerilor din scenele de aplicație (JSON-ul scris de app-scenes.cjs).
   - muzica coboară 3 dB sub fiecare callout (aceleași ferestre ca în compose).
   Determinist (seed fix)."""
import sys, json, numpy as np, wave
SR = 44100; DUR = 79.5; N = int(SR * DUR)
rng = np.random.default_rng(1)
out = sys.argv[1]; taps = json.load(open(sys.argv[2])) if len(sys.argv) > 2 else {}

def t_(n): return np.arange(n) / SR
def env_ad(n, a, d, p=3.0):
    t = t_(n); e = np.minimum(1, t / max(a, 1e-4)) * np.exp(-t / d); return e
def place(buf, sig, at, gain=1.0, pan=0.0):
    i = int(at * SR); j = min(N, i + len(sig))
    if i >= N or i < 0: return
    s = sig[: j - i] * gain
    buf[0, i:j] += s * (1 - max(0, pan)); buf[1, i:j] += s * (1 + min(0, pan))
def _p2(n): return 1 << (int(n) - 1).bit_length()
def _filt(x, Hf):   # filtru în domeniul frecvență, pe lungime putere a lui 2 (rapid)
    n = len(x); L = _p2(n); X = np.fft.rfft(x, L); f = np.fft.rfftfreq(L, 1 / SR); return np.fft.irfft(X * Hf(f), L)[:n]
def lp_fast(x, fc): return _filt(x, lambda f: 1 / np.sqrt(1 + (f / fc) ** 4))
def bp(x, f0, q=2.0): return _filt(x, lambda f: np.exp(-0.5 * ((np.log(np.maximum(f, 1) / f0)) * q * 1.6) ** 2))
def hp(x, fc): return _filt(x, lambda f: 1 - 1 / np.sqrt(1 + (f / fc) ** 4))
def noise(n): return rng.standard_normal(n)

def midi(m): return 440.0 * 2 ** ((m - 69) / 12)
def piano(m, dur, vel=0.7):
    n = int(SR * dur); t = t_(n); f = midi(m); y = np.zeros(n)
    for h in range(1, 9):
        fh = f * h * (1 + 0.0004 * h * h)
        if fh > 9000: break
        amp = (1.0 / h ** 1.15) * (vel ** (0.6 + 0.25 * h))
        dec = (1.8 + 2.4 * (1 - m / 108)) / (1 + 0.55 * (h - 1))
        y += amp * np.sin(2 * np.pi * fh * t + rng.uniform(0, 6.28)) * np.exp(-t / dec)
    y *= np.minimum(1, t / 0.004)
    thump = lp_fast(noise(n), 900) * np.exp(-t / 0.012) * 0.08 * vel; y += thump
    y *= np.minimum(1, (dur - t) / 0.25)
    return y / 2.2
def pad(notes, dur, a=1.4, r=1.8):
    n = int(SR * (dur + r)); t = t_(n); y = np.zeros(n)
    for m in notes:
        for det in (-0.07, 0.0, 0.08):
            f = midi(m) * 2 ** (det / 12)
            y += np.sin(2 * np.pi * f * t + rng.uniform(0, 6.28)) + 0.35 * np.sin(2 * np.pi * 2 * f * t + rng.uniform(0, 6.28)) + 0.12 * np.sin(2 * np.pi * 3 * f * t + rng.uniform(0, 6.28))
    e = np.minimum(1, t / a) * np.where(t < dur, 1, np.exp(-(t - dur) / (r / 3)))
    return y * e * 0.018

BPM = 70.0; BEAT = 60 / BPM; BAR = 4 * BEAT
CH = [  # (rădăcina bas, tonuri arpegiu MIDI, pad)
    (36, [60, 64, 67, 71], [48, 55, 59, 64]),   # Cmaj7
    (33, [60, 64, 67, 72], [45, 52, 60, 64]),   # Am7 (Do-Mi-Sol-Do')
    (41, [60, 65, 69, 72], [41, 48, 57, 64]),   # Fmaj7
    (43, [59, 62, 67, 71], [43, 50, 59, 62]),   # G6
]
music = np.zeros((2, N)); t0 = 1.0   # prima bară începe la 1.0 s
bar = 0
while t0 + bar * BAR < 74.5 - 0.1:
    s = t0 + bar * BAR; root, arp, pd = CH[bar % 4]
    place(music, pad(pd, BAR * 1.02), s, 1.0)
    place(music, piano(root + 12, BAR * 0.95, 0.55), s, 0.9, -0.1)               # bas
    pat = [0, 1, 2, 3, 2, 1, 2, 3] if bar % 2 == 0 else [0, 2, 1, 3, 2, 3, 1, 2]
    for k, ix in enumerate(pat):
        if bar < 1 and k < 2: continue
        vel = 0.5 + 0.12 * ((k % 4) == 0) + rng.uniform(-0.04, 0.04)
        m = arp[ix] + (12 if (bar % 4 == 3 and k == 7) else 0)
        place(music, piano(m, BEAT * 3.2, vel), s + k * BEAT / 2 + rng.uniform(0, 0.012), 0.8, 0.12 * (ix - 1.5) / 1.5)
    bar += 1
# rezolvare pe Do major la 74.5, ținută și stinsă sub end card
fin = 74.5
place(music, pad([48, 55, 60, 64, 67], 5.2, 0.8, 2.2), fin - 0.3, 1.2)
for m, dl in [(36, 0), (48, 0.02), (60, 0.05), (64, 0.1), (67, 0.15), (72, 0.2)]:
    place(music, piano(m, 4.6, 0.6), fin + dl, 0.8)
place(music, piano(24 + 12, 6, 0.8), 2.0, 1.0, -0.2)     # nota joasă la primul cut (t=2)

# reverb sintetic (zgomot cu decădere), numai pentru muzică și câteva sunete
def reverb(x2, rt=2.2, mix=0.28):
    n = int(SR * rt); t = t_(n); ir = rng.standard_normal((2, n)) * np.exp(-t * 3.0 / rt)
    ir[:, :int(0.015 * SR)] *= np.linspace(0, 1, int(0.015 * SR))
    ir = np.stack([lp_fast(ir[0], 5500), lp_fast(ir[1], 5500)]) * 0.02
    L = _p2(len(x2[0]) + n); outw = np.zeros((2, len(x2[0])))
    for c in range(2):
        outw[c] = np.fft.irfft(np.fft.rfft(x2[c], L) * np.fft.rfft(ir[c], L), L)[: len(x2[0])]
    k = (np.sqrt((x2 ** 2).mean()) + 1e-12) / (np.sqrt((outw ** 2).mean()) + 1e-12)   # umedul are același nivel cu uscatul, apoi mix
    return x2 * (1 - mix) + outw * k * mix
music = reverb(music, 2.4, 0.30)
fade = np.minimum(1, t_(N) / 1.5) * np.where(t_(N) < 74.5, 1, np.exp(-(t_(N) - 74.5) / 1.9)) * np.minimum(1, (DUR - t_(N)) / 1.2)
music *= fade
# duck −3 dB pe fereastra fiecărui callout (aceleași ferestre ca în overlays)
CALL = [(0.3, 1.9), (2.4, 5.6), (6.4, 8.1), (11.4, 13.1), (13.9, 20.1), (20.9, 27.1), (27.9, 32.1), (32.9, 39.1), (39.9, 46.1), (46.9, 51.1), (51.9, 58.1), (58.9, 65.1), (65.9, 70.1), (70.9, 74.1)]
duck = np.ones(N)
for a, b in CALL:
    i, j = int(a * SR), int(b * SR); duck[i:j] = np.minimum(duck[i:j], 10 ** (-3 / 20))
w_ = int(0.25 * SR); cs = np.cumsum(np.pad(duck, (w_ // 2 + 1, w_ // 2)))   # medie mobilă rapidă (netezește trecerile)
duck = (cs[w_:w_ + N] - cs[:N]) / w_
music *= duck

# ---------------- sunete ----------------
fx = np.zeros((2, N))
# room tone: zgomot roz foarte încet, tot filmul
rt_ = lp_fast(noise(N), 420) * 0.012 + lp_fast(noise(N), 1500) * 0.004
rt_ *= np.minimum(1, t_(N) / 2.0) * np.minimum(1, (74.5 + 3 - t_(N)).clip(0) / 3)
fx[0] += rt_; fx[1] += np.roll(rt_, 700)
def tick(at, f=2600, d=0.05, g=0.5, pan=0.0):
    n = int(SR * 0.3); t = t_(n); y = (np.sin(2 * np.pi * f * t) * np.exp(-t / d) + 0.5 * np.sin(2 * np.pi * f * 2.4 * t) * np.exp(-t / (d * 0.6)))
    place(fx, y, at, g * 0.5, pan)
def thump(at, f=70, d=0.12, g=0.7, pan=0.0, n_=0.6):
    n = int(SR * 0.9); t = t_(n); y = np.sin(2 * np.pi * (f + 50 * np.exp(-t / 0.03)) * t) * np.exp(-t / d) + lp_fast(noise(n), 700) * np.exp(-t / 0.03) * n_
    place(fx, y, at, g, pan)
def swish(at, dur, f0, g=0.3, rise=True, q=1.3, pan=0.0):
    n = int(SR * dur); t = t_(n); x = noise(n)
    # bandpass care glisează: sumă de benzi cu fereastră
    y = np.zeros(n); K = 6
    for k in range(K):
        fc = f0 * (1.0 + (k / K) * (1.8 if rise else -0.5)); y += bp(x, fc, q) * np.exp(-0.5 * ((t / dur - (k + .5) / K) / (0.6 / K)) ** 2)
    e = np.sin(np.pi * np.clip(t / dur, 0, 1)) ** 2
    place(fx, y * e * 6, at, g, pan)
def chirp(at, f=3800, g=0.05, pan=0.3):
    n = int(SR * 0.12); t = t_(n); y = np.sin(2 * np.pi * (f + 900 * np.sin(2 * np.pi * 18 * t) + 1500 * t) * t) * np.sin(np.pi * t / 0.12) ** 2
    place(fx, y, at, g, pan)
# --- planuri din EP01.md ---
thump(2.15, 62, 0.22, 0.5, 0.0)                                        # prag / ușă
for k in range(8): thump(3.0 + k * 0.62, 90, 0.05, 0.12 + 0.02 * (k % 2), 0.1 * (-1) ** k, 0.9)   # pași pe piatră
for at in (2.6, 3.4, 4.9, 6.1, 8.2): chirp(at, rng.uniform(3200, 4600), 0.045, rng.uniform(-.5, .5))  # păsări prin ușă
swish(6.0, 2.2, 400, 0.10, True, 1.0)                                  # pad swell la pan (simulat prin zgomot ușor)
swish(13.6, 0.9, 3200, 0.22, True, 2.0); tick(14.6, 2200, 0.04, 0.5)  # perie lemn + click
tick(20.9, 1800, 0.05, 0.5); swish(21.9, 1.4, 420, 0.22, False, 1.2); thump(24.6, 120, 0.07, 0.35, 0.0, 0.3)  # push, glisare Legrabox, închidere de fetru
if taps.get("builder"):
    for at in taps["builder"]: tick(27.5 + at, 1900, 0.035, 0.55)
else:
    for at in (28.9, 30.0, 31.2): tick(at, 1900, 0.035, 0.55)
swish(32.5, 1.6, 700, 0.22, True, 0.9); tick(35.6, 3300, 0.18, 0.4); tick(35.65, 4400, 0.12, 0.25)   # whoosh aerian + cheia pusă jos
for k, f in enumerate([880, 1175, 1568, 2093, 2637]): tick(40.6 + k * 0.09, f, 0.45, 0.3, -0.2 + 0.1 * k)     # LED: shimmer
if taps.get("part"):
    for at in taps["part"]: tick(46.5 + at, 1900, 0.035, 0.55)
else:
    for at in (47.5, 48.4): tick(at, 1900, 0.035, 0.55)
tick(51.6, 2900, 0.35, 0.55)                                           # sticla
swish(59.4, 0.8, 4800, 0.12, True, 1.6); thump(63.2, 110, 0.07, 0.35, 0.0, 0.4)                       # umerașul, închidere lentă
if taps.get("cutlist"):
    for at in taps["cutlist"]: tick(65.5 + at, 1900, 0.035, 0.55)
else:
    for at in (66.3,): tick(at, 1900, 0.035, 0.55)
swish(71.8, 2.4, 160, 0.30, False, 0.8)                                # whoosh jos către camera următoare
tick(75.15, 2100, 0.03, 0.6)                                           # sting de end card: click moale
fx = reverb(fx, 1.2, 0.18)

rms = lambda x: 20 * np.log10(np.sqrt((x ** 2).mean()) + 1e-9)
print("rms muzică", round(rms(music), 1), "dB, sunete", round(rms(fx), 1), "dB")
mix = music * 0.55 + fx * 0.8
pk = np.abs(mix).max(); mix = mix / pk * 0.89
pcm = (np.clip(mix, -1, 1).T * 32767).astype("<i2")
with wave.open(out, "wb") as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes(pcm.tobytes())
print("ok", out, "peak raw", round(float(pk), 3))
