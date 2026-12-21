#!/usr/bin/env python3
"""Muzică ORIGINALĂ pentru clipurile de episod (seria «Calma Materica»), sintetizată numai cu numpy + ffmpeg: fără servicii, fără credite, fără eșantioane.
   python3 ep-music.py <cfg.json> <out.wav|out.m4a>
   Gen: electro-house/«tech» cald, ~120 BPM, La minor (Am–F–C–G), 1 acord pe măsură.
   Elemente: kick (sinus cu glisare), clap, hi-hat închis/deschis, bas (offbeat, sidechain), arpegiu cu delay ping-pong, pad detunat, riser (zgomot filtrat care urcă + ton),
             snare-roll înainte de «drop», impact la fiecare tăietură importantă și la logo, final cu boom + reverb și fade-out.
   Structura vine din cfg (secunde): { "bpm":120, "dur":30.4, "rise":2.0, "drop":4.0, "hits":[7.5,9.0,...], "fills":[12.0,20.0], "end":26.5, "seed":7 }
     rise  = începe build-up-ul (kick moale + hat + riser) ; drop = prima scenă din aplicație (kick, clap, bas, arpegiu la plin)
     hits  = momente de tăietură (un «thump» + zgomot scurt, discret, sub muzică) ; fills = fill de clap/snare în ultima bătaie dinaintea momentului
     end   = începutul end card-ului: impact mare, ritmul se oprește, pad + arpegiu rar, fade-out până la `dur`
   Nivel final: ffmpeg loudnorm în două treceri → −14 LUFS integrat, vârf adevărat ≤ −1.5 dBTP. Determinist (seed fix). Folosește același script pentru EP03–EP12 (alt cfg, aceeași piesă ajustată la montaj)."""
import sys, json, subprocess, tempfile, os, numpy as np, wave

SR = 48000
cfg = json.load(open(sys.argv[1])); out = sys.argv[2]
BPM = float(cfg.get("bpm", 120)); BEAT = 60 / BPM; BAR = 4 * BEAT
DUR = float(cfg.get("dur", 30.4)); N = int(SR * DUR)
RISE = float(cfg.get("rise", 2.0)); DROP = float(cfg.get("drop", 4.0)); END = float(cfg.get("end", DUR - 4.0))
HITS = [float(x) for x in cfg.get("hits", [])]; TAPS = [float(x) for x in cfg.get("taps", [])]; FILLS = [float(x) for x in cfg.get("fills", [])]
rng = np.random.default_rng(int(cfg.get("seed", 7)))

def T(n): return np.arange(n) / SR
def midi(m): return 440.0 * 2 ** ((m - 69) / 12)
def _p2(n): return 1 << (int(n) - 1).bit_length()
def _filt(x, Hf):
    n = len(x); L = _p2(n); X = np.fft.rfft(x, L); f = np.fft.rfftfreq(L, 1 / SR); return np.fft.irfft(X * Hf(f), L)[:n]
def hp(x, fc): return _filt(x, lambda f: 1 - 1 / np.sqrt(1 + (f / fc) ** 4))
def lp(x, fc): return _filt(x, lambda f: 1 / np.sqrt(1 + (f / fc) ** 4))
def bp(x, f0, q=1.5): return _filt(x, lambda f: np.exp(-0.5 * (np.log(np.maximum(f, 1) / f0) * q * 1.6) ** 2))
def noise(n): return rng.standard_normal(n)

L = np.zeros((2, N)); BUS = {"dry": np.zeros((2, N)), "verb": np.zeros((2, N)), "arp": np.zeros((2, N)), "side": np.zeros((2, N))}
def put(bus, sig, at, g=1.0, pan=0.0, send=0.0):
    i = int(round(at * SR))
    if i >= N or i + len(sig) <= 0: return
    a = max(0, -i); i = max(0, i); j = min(N, i + len(sig) - a); s = sig[a:a + j - i] * g
    BUS[bus][0, i:j] += s * (1 - max(0, pan)); BUS[bus][1, i:j] += s * (1 + min(0, pan))
    if send: BUS["verb"][0, i:j] += s * send * (1 - max(0, pan)); BUS["verb"][1, i:j] += s * send * (1 + min(0, pan))

# ---------- instrumente ----------
def kick(g=1.0):
    n = int(SR * 0.5); t = T(n); f = 46 + 130 * np.exp(-t / 0.028); ph = 2 * np.pi * np.cumsum(f) / SR
    y = np.sin(ph) * np.exp(-t / 0.20) + 0.22 * np.sin(2 * ph) * np.exp(-t / 0.05); y += 0.35 * hp(noise(n), 2500) * np.exp(-t / 0.004)
    return np.tanh(y * 1.5 * g) / 1.15
def clap():
    n = int(SR * 0.32); t = T(n); y = np.zeros(n)
    for d, a in ((0, 1), (0.011, .8), (0.022, .9)):
        i = int(d * SR); k = n - i; y[i:] += a * np.exp(-T(k) / 0.011) * noise(k)
    y = bp(y, 1500, 0.9) + 0.35 * bp(noise(n), 2400, 1.1) * np.exp(-t / 0.09)
    return y * 0.55
def hat(open_=False, g=1.0):
    n = int(SR * (0.22 if open_ else 0.05)); t = T(n); y = hp(noise(n), 7000) * np.exp(-t / (0.09 if open_ else 0.014)); return y * 0.30 * g
def snare():
    n = int(SR * 0.22); t = T(n); y = bp(noise(n), 2200, 0.7) * np.exp(-t / 0.05) + 0.5 * np.sin(2 * np.pi * 190 * t) * np.exp(-t / 0.045); return y * 0.5
def bass(m, dur):
    n = int(SR * dur); t = T(n); f = midi(m); y = np.sin(2 * np.pi * f * t) + 0.45 * np.sin(2 * np.pi * 2 * f * t + 0.4) * np.exp(-t / 0.18) + 0.18 * np.sin(2 * np.pi * 3 * f * t) * np.exp(-t / 0.1)
    e = np.minimum(1, t / 0.006) * np.minimum(1, (dur - t) / 0.03) * np.exp(-t / (dur * 0.9)); return y * e * 0.55
def saw_pluck(m, dur, bright=1.0, det=0.0):
    n = int(SR * dur); t = T(n); f = midi(m) * 2 ** (det / 12); y = np.zeros(n); ph = rng.uniform(0, 6.28)
    cut = (900 + 5200 * bright * np.exp(-t / 0.09))
    for h in range(1, 28):
        fh = f * h
        if fh > 12000: break
        y += (1.0 / h) * np.sin(2 * np.pi * fh * t + ph * h) / (1 + (fh / cut) ** 2)
    e = np.minimum(1, t / 0.003) * np.exp(-t / 0.20) * np.minimum(1, (dur - t) / 0.02); return y * e * 0.28
def pad_chord(notes, dur, cutoff=(700, 2600)):
    n = int(SR * dur); t = T(n); y = np.zeros(n); k = np.linspace(0, 1, n); cut = cutoff[0] + (cutoff[1] - cutoff[0]) * k
    for m in notes:
        for det in (-0.12, 0.0, 0.13):
            f = midi(m) * 2 ** (det / 12); ph = rng.uniform(0, 6.28)
            for h in range(1, 18):
                fh = f * h
                if fh > 9000: break
                y += (1.0 / h) * np.sin(2 * np.pi * fh * t + ph * h) / (1 + (fh / cut) ** 2)
    e = np.minimum(1, t / 0.5) * np.minimum(1, (dur - t) / 0.4); return y * e * 0.035
def sweep_noise(dur, f0, f1, q=1.2):
    n = int(SR * dur); x = noise(n); y = np.zeros(n); blk = 2048; hop = blk // 2; w = np.hanning(blk); f = np.fft.rfftfreq(blk, 1 / SR)
    for s in range(0, n - blk, hop):
        k = (s + blk / 2) / n; fc = f0 * (f1 / f0) ** (k ** 1.4)
        H = np.exp(-0.5 * (np.log(np.maximum(f, 1) / fc) * q * 1.6) ** 2); y[s:s + blk] += np.fft.irfft(np.fft.rfft(x[s:s + blk] * w) * H, blk) * w
    return y / (np.max(np.abs(y)) + 1e-9)
def riser(dur):
    n = int(SR * dur); t = T(n); k = t / dur; s = sweep_noise(dur, 300, 7500) * (k ** 2.2)
    tone = np.sin(2 * np.pi * np.cumsum(180 * (6 ** k)) / SR) * (k ** 3) * 0.3
    return (s * 0.6 + tone) * np.minimum(1, (dur - t) / 0.01)
def impact(dur=1.8, g=1.0):
    n = int(SR * dur); t = T(n); f = 34 + 70 * np.exp(-t / 0.09); ph = 2 * np.pi * np.cumsum(f) / SR
    y = np.sin(ph) * np.exp(-t / 0.55) + 0.5 * lp(noise(n), 400) * np.exp(-t / 0.35) + 0.25 * hp(noise(n), 3000) * np.exp(-t / 0.12)
    return np.tanh(y * 1.2) * g
def reverse_swell(dur, g=1.0):
    n = int(SR * dur); t = T(n); y = hp(noise(n), 1800) * (t / dur) ** 3; return y * 0.5 * g
def thump(g=1.0):
    n = int(SR * 0.28); t = T(n); y = np.sin(2 * np.pi * np.cumsum(58 + 40 * np.exp(-t / 0.03)) / SR) * np.exp(-t / 0.12) + 0.3 * hp(noise(n), 4000) * np.exp(-t / 0.02); return y * 0.7 * g
def reverb_ir(sec=1.9):
    n = int(SR * sec); t = T(n); ir = np.zeros((2, n))
    for c in range(2): ir[c] = lp(noise(n), 5500) * np.exp(-t / (sec / 5.5)) * np.minimum(1, t / 0.012)
    return ir / np.sqrt(np.sum(ir ** 2, axis=1, keepdims=True)) * 0.9
def conv(x, ir):
    n = len(x) + ir.shape[1]; Lp = _p2(n); X = np.fft.rfft(x, Lp); return np.stack([np.fft.irfft(X * np.fft.rfft(ir[c], Lp), Lp)[:len(x)] for c in range(2)])

# ---------- partitura ----------
CH = [([45, 52, 57, 60, 64], 33, [57, 60, 64, 69]),   # Am : pad, rădăcina basului (A1), arpegiu
      ([41, 48, 53, 57, 60], 29, [53, 57, 60, 65]),   # F
      ([48, 55, 60, 64, 67], 36, [55, 60, 64, 67]),   # C
      ([43, 50, 55, 59, 62], 31, [55, 59, 62, 67])]   # G
def chord_at(t): return CH[int(max(0, t) // BAR) % 4]
STOPS = [(f - BEAT, f) for f in FILLS]
def stopped(t): return any(a - 1e-6 <= t < b - 1e-6 for a, b in STOPS)
kicks = []   # momentele kick-ului (pentru sidechain)
def beats(a, b, step=1.0):
    k = int(np.ceil(a / (BEAT * step) - 1e-6)); out = []
    while k * BEAT * step < b - 1e-6: out.append(k * BEAT * step); k += 1
    return out

# pad: continuu, un acord pe măsură; cutoff urcă în build-up
t = 0.0
while t < END + BAR:
    ch = chord_at(t); d = min(BAR, DUR - t + 0.4)
    if d > 0.3:
        lo, hi = (500, 1400) if t < RISE else ((900, 3200) if t < DROP else (1100, 2800))
        put("side", pad_chord(ch[0], d + 0.15, (lo, hi)), t, 0.9 if t >= RISE else 0.75, send=0.18)
    t += BAR

# intro: puls de arpegiu pe optimi, cu filtru care se deschide
for tt in beats(0.0, DROP, 0.5):
    ch = chord_at(tt); idx = int(round(tt / (BEAT * 0.5)))
    m = ch[2][idx % 4] + (12 if idx % 8 >= 4 else 0); k = tt / DROP
    put("arp", saw_pluck(m, 0.3, bright=0.35 + 0.65 * k), tt, 0.55 + 0.4 * k, pan=(-0.35 if idx % 2 else 0.35), send=0.25)
# puls de kick foarte moale de la 0 (hook-ul nu începe în tăcere) + impact discret la t=0
put('dry', impact(1.4, 0.5), 0.0, 0.55, send=0.2)
for tt in beats(0.0, RISE): put('dry', kick(0.7), tt, 0.40); kicks.append(tt)
# kick moale + hat în build-up
for tt in beats(RISE, DROP - 0.2): put("dry", kick(0.8), tt, 0.55 + 0.25 * (tt - RISE) / (DROP - RISE)); kicks.append(tt)
for tt in beats(1.0, DROP, 1.0): put("dry", hat(False, 0.8), tt + BEAT * 0.5, 0.55)
for tt in beats(RISE, DROP, 0.5): put("dry", hat(False, 1.0), tt + 0.25 * BEAT, 0.45 + 0.4 * (tt - RISE) / (DROP - RISE))
# riser + snare-roll în ultimele 2 secunde înainte de drop
rd = DROP - RISE; put("dry", riser(rd - 0.06), RISE, 0.55, send=0.1)
put("dry", reverse_swell(0.9), DROP - 0.9, 0.5)
roll_start = DROP - BAR / 2; step = BEAT / 2; k = 0; tt = roll_start
while tt < DROP - 0.11:
    put("dry", snare(), tt, 0.25 + 0.55 * (tt - roll_start) / (DROP - roll_start), send=0.05); tt += step; step = max(BEAT / 8, step * 0.78); k += 1

# drop → end : groove complet
for tt in beats(DROP, END):
    if not stopped(tt): put("dry", kick(1.0), tt, 0.95); kicks.append(tt)
    if tt + BEAT * 0.5 < END: put("dry", hat(True, 1.0), tt + BEAT * 0.5, 0.65)
for tt in beats(DROP + BEAT, END, 2.0): put("dry", clap(), tt, 0.72, send=0.16)
for tt in beats(DROP, END, 0.25):
    idx = int(round((tt - DROP) / (BEAT * 0.25))); acc = 1.0 if idx % 4 == 2 else (0.6 if idx % 2 == 0 else 0.4)
    if idx % 4 != 2: put("dry", hat(False, acc), tt, 0.5, pan=0.2 if idx % 2 else -0.2)
# bas (offbeat, sidechain îl scoate din calea kick-ului) – al doilea 8-lea al fiecărei bătăi
for tt in beats(DROP, END, 1.0):
    if stopped(tt): continue
    ch = chord_at(tt - 1e-3); root = ch[1]
    put("side", bass(root + (12 if int(round((tt - DROP) / BEAT)) % 4 == 3 else 0), BEAT * 0.46), tt + BEAT * 0.5, 0.95)
    put("side", bass(root, BEAT * 0.22), tt, 0.55)
# arpegiu pe șaisprezecimi, cu delay ping-pong
pat = [0, 2, 1, 3, 2, 1, 3, 2, 0, 3, 1, 2, 3, 2, 1, 0]
for tt in beats(DROP, END, 0.25):
    ch = chord_at(tt - 1e-3); idx = int(round((tt - DROP) / (BEAT * 0.25))); m = ch[2][pat[idx % 16] % 4] + (12 if (idx // 16) % 2 else 0)
    put("arp", saw_pluck(m, 0.2, bright=0.8), tt, 0.5 if idx % 4 == 0 else 0.34, pan=(-0.4 if idx % 2 else 0.4), send=0.12)
    if FILLS and tt >= FILLS[0] and idx % 2 == 0: put("arp", saw_pluck(m + 12, 0.16, bright=1.0), tt, 0.2, pan=(0.5 if idx % 4 else -0.5), send=0.2)   # după primul fill: strat de octavă sus
# impact + crash pe drop
put("dry", impact(2.2, 0.9), DROP, 0.9, send=0.3)
put("dry", hp(noise(int(SR * 1.6)), 5200) * np.exp(-T(int(SR * 1.6)) / 0.55) * 0.35, DROP, 0.6, send=0.2)

# fills și tăieturi
for ft in FILLS:
    for k in range(4): put("dry", snare(), ft - BEAT + k * BEAT / 4, 0.22 + 0.12 * k, send=0.05)
    put("dry", reverse_swell(BEAT * 1.0, 0.8), ft - BEAT, 0.5)
for ht in HITS:
    if ht >= END - 0.05 or ht < DROP - 0.01: continue
    put("dry", reverse_swell(0.32, 0.8), ht - 0.32, 0.55); put("dry", thump(1.0), ht, 0.65, send=0.08)

# clicuri discrete la atingerile cursorului din scenele de aplicație (feedback sonor de UI)
def click():
    n = int(SR * 0.05); t = T(n); return (np.sin(2 * np.pi * 2300 * t) * np.exp(-t / 0.006) + 0.5 * hp(noise(n), 5000) * np.exp(-t / 0.004)) * 0.5
for tp in TAPS: put("dry", click(), tp, 0.45, send=0.05)

# final: impact mare + reverb, ritmul se oprește; pad + arpegiu rar, fade-out
put("dry", impact(3.2, 1.0), END, 1.0, send=0.5)
put("dry", reverse_swell(0.7, 1.0), END - 0.7, 0.6)
put("dry", hp(noise(int(SR * 2.2)), 4200) * np.exp(-T(int(SR * 2.2)) / 0.8) * 0.35, END, 0.5, send=0.4)
for k, m in enumerate([69, 76, 72, 81, 76, 72, 69, 76]):
    tt = END + 0.25 + k * BEAT
    if tt < DUR - 0.2: put("arp", saw_pluck(m, 0.4, bright=0.5), tt, 0.4 * (0.9 ** k), pan=(-0.3 if k % 2 else 0.3), send=0.35)
put("side", pad_chord([45, 52, 57, 61, 64], DUR - END + 0.3, (600, 2400)), END, 1.1, send=0.3)

# ---------- sidechain + reverb + ping-pong ----------
g = np.ones(N)
for kt in kicks:
    i = int(kt * SR); n = min(N - i, int(SR * 0.28)); g[i:i + n] = np.minimum(g[i:i + n], 1 - 0.6 * np.exp(-T(n) / 0.075))
side = BUS["side"] * g
# delay ping-pong 3/16 pe bus-ul arpegiului
dl = int(BEAT * 0.75 * SR); a = BUS["arp"].copy(); fb = a.copy()
for rep in range(1, 5):
    sh = rep * dl
    if sh >= N: break
    fb2 = np.zeros_like(a); fb2[0, sh:] = a[1, :N - sh] * (0.38 ** rep); fb2[1, sh:] = a[0, :N - sh] * (0.38 ** rep); fb += fb2
arp = fb * np.minimum(1, g * 1.0 + 0.3)
verb_in = BUS["verb"] + 0.25 * arp
rv = conv(verb_in[0] + verb_in[1], reverb_ir())
mix = BUS["dry"] + side * 1.0 + arp * 0.9 + rv * 0.55
# fade-in scurt și fade-out lung (început/sfârșit curate)
fi = np.minimum(1, T(N) / 0.12); fo = np.minimum(1, np.maximum(0, (DUR - T(N)) / 1.8)) ** 1.5
mix *= fi * fo
mix = np.tanh(mix * 0.9) / 0.9   # limitare moale
mix /= max(1e-9, np.max(np.abs(mix))) / 0.89

# ---------- loudness −14 LUFS (ffmpeg loudnorm, 2 treceri) ----------
tmp = tempfile.mkdtemp(); w0 = os.path.join(tmp, "raw.wav")
with wave.open(w0, "wb") as wf:
    wf.setnchannels(2); wf.setsampwidth(2); wf.setframerate(SR); wf.writeframes((np.clip(mix.T, -1, 1) * 32767).astype("<i2").tobytes())
m = subprocess.run(["ffmpeg", "-hide_banner", "-nostats", "-i", w0, "-af", "loudnorm=I=-14:TP=-1.5:LRA=7:print_format=json", "-f", "null", "-"], capture_output=True, text=True).stderr
j = json.loads(m[m.rindex("{"):m.rindex("}") + 1])
af = f"loudnorm=I=-14:TP=-1.5:LRA=7:measured_I={j['input_i']}:measured_TP={j['input_tp']}:measured_LRA={j['input_lra']}:measured_thresh={j['input_thresh']}:offset={j['target_offset']}:linear=true,afade=t=out:st={DUR - 1.8:.2f}:d=1.8"
codec = ["-c:a", "aac", "-b:a", "256k"] if out.endswith(".m4a") else ["-c:a", "pcm_s16le"]
subprocess.run(["ffmpeg", "-y", "-v", "error", "-i", w0, "-af", af, "-ar", str(SR)] + codec + [out], check=True)
print("ok", out, "BPM", BPM, "dur", DUR, "loudnorm in:", j["input_i"], "LUFS, tp", j["input_tp"])
