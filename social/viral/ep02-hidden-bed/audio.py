# Sunetul clipului: numai înregistrări de lemn, uși, cărți, pași + voce. Fără muzică, fără sinusuri, fără tonuri sintetice
# (un sinus care coboară sub fiecare lovitură se aude ca o picătură de apă: greșeala primei versiuni).
#   python audio.py <events.json> <foley/> <voce/> <en|it> <out.wav>
import sys, json, subprocess, wave, numpy as np
from scipy.signal import butter, sosfilt, fftconvolve
EVF, FOL, VO, LANG, OUT = sys.argv[1:6]; SR = 48000; N = SR*16; L = np.zeros((N+SR*3, 2)); V = np.zeros((N+SR*3, 2)); rng = np.random.default_rng(5)
def filt(x, f, k, o=2): return sosfilt(butter(o, f, k, fs=SR, output="sos"), x)
def read(p): return np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", p, "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True, check=True).stdout, np.float32).astype(float)
W = {n: read(f"{FOL}/{n}.wav") for n in ("clack", "shelf", "thud", "door", "book", "open", "steps", "bed", "cup", "switch")}
def take(n, a, hit, b):   # (sunet, cât e de la început până la lovitură); fiecare priză la același nivel
    x = W[n][max(0, int(a*SR)):int(b*SR)].copy(); f = int(.03*SR); x[-f:] *= np.linspace(1, 0, f); g = min(96, len(x)); x[:g] *= np.linspace(0, 1, g)
    k = int((hit-a)*SR); return x/np.abs(x[max(0, k-480):k+4800]).max(), hit-a
T = {"clack": [take("clack", h-.012, h, h+.42) for h in (.012, 1.59, 3.12, 4.58, 6.35)], "slide": [take("shelf", .12, .45, .8), take("shelf", 1.85, 2.19, 2.6)],
     "knock": [take("shelf", h-.012, h, h+.23) for h in (3.77, 4.01, 5.89, 6.13)], "thud": [take("thud", h-.012, h, h+.5) for h in (.03, 1.15, 2.65, 4.25, 5.68)],
     "door": [take("door", .05, .34, 1.3), take("door", 3.1, 3.56, 4.6)], "book": [take("book", h-.012, h, h+.22) for h in (.07, 1.29, 2.77, 4.03, 5.45)],
     "cup": [take("cup", .53, .55, .95)], "switch": [take("switch", .25, .3, .5)], "steps": [take("steps", h-.02, h, h+.4) for h in (.41, .93, 1.47, 1.99, 2.57)]}
used = {}
def put(kind, t, g, pan=0, rate=1.0, i=None):
    k = used[kind] = (used.get(kind, -1)+1); x, pre = T[kind][(k if i is None else i) % len(T[kind])]
    if rate != 1: x = np.interp(np.arange(0, len(x)-1, rate), np.arange(len(x)), x); pre /= rate
    s = int((t-pre)*SR); 
    if s < 0: x = x[-s:]; s = 0
    p = (pan+1)*np.pi/4; L[s:s+len(x), 0] += x*g*np.cos(p)*1.3; L[s:s+len(x), 1] += x*g*np.sin(p)*1.3
E = sorted(json.load(open(EVF))); prev = -1
for t, mod, role, vol, x in E:
    pan = float(np.clip((x-1.7)/2.2, -.7, .7)); gap = t-prev; g = 1 if gap > .1 else .72 if gap > .04 else .5; prev = t; r = rng.uniform(.93, 1.06)
    if role in ("fianco", "schienale"): put("thud", t, .8*g, pan, r*(.92 if vol > 9 else 1.1))
    elif role in ("base", "cielo"): put("clack", t, .55*g, pan, r*.92)
    elif role == "ripiano": put("slide" if gap > .11 else "knock", t, .5*g, pan, r)
    elif role == "frontale": put("clack", t, .62*g, pan, r*.82)
    elif role == "carti": put("book", t, .4*g, pan, r)
    elif role == "blat": put("thud", t, .9, pan, .9)
    elif role == "cana": put("cup", t, .8, pan)
    elif role == "scaun": put("slide", t-.3, .4, pan, .8)
    elif role == "scaun_out": put("slide", t+.15, .45, pan, .75)
    elif role in ("pat_sus", "pat_jos"): put("thud", t, 1.0 if role == "pat_jos" else .85, pan, .72)
    elif role == "lumina": put("switch", t, .5, .2)
    elif mod == "misc": pass
    elif mod == "decor": put("knock", t, .22*g, pan, r*1.1)
def bed(t0, t1, g):   # patul care se mișcă: foșnet și lemn, așezate pe toată cursa
    a, b = W["bed"][int(.05*SR):int(1.15*SR)], W["bed"][int(1.85*SR):int(4.05*SR)]; x = np.concatenate([a, b]) if t1-t0 > 2 else b[int(.5*SR):int(2.0*SR)]; x = x/np.sort(np.abs(x))[-200]; x = np.clip(x, -1, 1); k = int((t1-t0)*SR); x = x[:k]; f = int(.12*SR); x[:f] *= np.linspace(0, 1, f); x[-f:] *= np.linspace(1, 0, f); s = int(t0*SR); L[s:s+len(x)] += g*x[:, None]
bed(.22, 1.55, .42); bed(11.27, 14.0, .55)
def room(x, ms, g): n = int(ms*SR); ir = np.exp(-np.arange(n)/SR/(ms/5))[:, None]*rng.normal(size=(n, 2)); ir /= np.sqrt((ir**2).sum(0)); return x+g*np.stack([fftconvolve(x[:, c], filt(ir[:, c], 4500, "low"))[:len(x)] for c in (0, 1)], 1)
# vocea: tăiată de liniști, așezată pe imagine
AT = {"en": (.12, 4.3, 8.1, 10.5, 14.08, 15.2), "it": (.12, 4.1, 8.1, 10.45, 13.72, 15.1)}[LANG]; duck = np.zeros(len(L)); end = 0
for i, t in enumerate(AT):
    x = read(f"{VO}/{LANG}{i}.mp3"); e = np.sqrt(np.convolve(x**2, np.ones(480)/480, "same")); on = np.flatnonzero(e > .03*e.max()); x = x[max(0, on[0]-960):on[-1]+2400]
    x = filt(x, 75, "high"); x /= np.sqrt(np.mean(x[np.abs(x) > .05*np.abs(x).max()]**2)); s = int(t*SR); assert t >= end, (i, t, end); end = t+len(x)/SR; print(LANG, i, t, "->", round(end, 2)); V[s:s+len(x)] += .15*x[:, None]; duck[s:s+len(x)] = 1
duck = 1-.42*np.clip(filt(np.concatenate([duck[int(.05*SR):], np.zeros(int(.05*SR))]), 6, "low", 1), 0, 1)
tone = np.stack([filt(filt(rng.normal(size=len(L)), 90, "high"), 500, "low") for _ in (0, 1)], 1)*.0022   # liniștea camerei
X = .72*room(L, .28, .10)*duck[:, None]+room(V, .22, .035)*1.15+tone
X[:SR*2] += X[N:N+SR*2]; X = X[:N]; X = np.tanh(X*1.1)/1.1; X *= .9/np.abs(X).max()
w = wave.open(OUT, "wb"); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((X*32767).astype("<i2").tobytes()); w.close()
