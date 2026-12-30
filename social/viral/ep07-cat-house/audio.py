# Sunetul clipului: numai înregistrări de lemn, uși, cărți, pași + voce. Fără muzică, fără sinusuri, fără tonuri sintetice
# (un sinus care coboară sub fiecare lovitură se aude ca o picătură de apă: greșeala primei versiuni).
#   python audio.py <events.json> <foley/> <voce/> <it> <out.wav>
import sys, json, subprocess, wave, numpy as np
from scipy.signal import butter, sosfilt, fftconvolve
EVF, FOL, VO, LANG, OUT = sys.argv[1:6]; SR = 48000; N = int(SR*500/30); L = np.zeros((N+SR*3, 2)); V = np.zeros((N+SR*3, 2)); rng = np.random.default_rng(5)
def filt(x, f, k, o=2): return sosfilt(butter(o, f, k, fs=SR, output="sos"), x)
def read(p): return np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", p, *(["-af", "atempo=1.07"] if p.endswith("mp3") else []), "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True, check=True).stdout, np.float32).astype(float)
W = {n: read(f"{FOL}/{n}.wav") for n in ("clack", "shelf", "thud", "door", "switch", "roll", "plates", "chairs", "meow1", "meow2", "purr", "box1", "box2", "boxopen")}
def take(n, a, hit, b):   # (sunet, cât e de la început până la lovitură); fiecare priză la același nivel
    x = W[n][max(0, int(a*SR)):int(b*SR)].copy(); f = int(.03*SR); x[-f:] *= np.linspace(1, 0, f); g = min(96, len(x)); x[:g] *= np.linspace(0, 1, g)
    k = int((hit-a)*SR); return x/np.abs(x[max(0, k-480):k+4800]).max(), hit-a
T = {"clack": [take("clack", h-.012, h, h+.42) for h in (.012, 1.59, 3.12, 4.58, 6.35)], "slide": [take("shelf", .12, .45, .8), take("shelf", 1.85, 2.19, 2.6)],
     "knock": [take("shelf", h-.012, h, h+.23) for h in (3.77, 4.01, 5.89, 6.13)], "thud": [take("thud", h-.012, h, h+.5) for h in (.03, 1.15, 2.65, 4.25, 5.68)],
     "door": [take("door", .05, .34, 1.3)], "switch": [take("switch", .25, .3, .5)], "plate": [take("plates", h-.03, h, h+d) for h, d in ((3.415, .085), (3.51, .08), (3.6, .5), (1.9, .3), (1.59, .3))],
     "chair": [take("chairs", h-.02, h, h+d) for h, d in ((.205, .17), (.385, .4), (3.69, .15), (3.85, .5))]}
used = {}
def put(kind, t, g, pan=0, rate=1.0, i=None):
    k = used[kind] = (used.get(kind, -1)+1); x, pre = T[kind][(k if i is None else i) % len(T[kind])]
    if rate != 1: x = np.interp(np.arange(0, len(x)-1, rate), np.arange(len(x)), x); pre /= rate
    s = int((t-pre)*SR); 
    if s < 0: x = x[-s:]; s = 0
    p = (pan+1)*np.pi/4; L[s:s+len(x), 0] += x*g*np.cos(p)*1.3; L[s:s+len(x), 1] += x*g*np.sin(p)*1.3
def bed(n, t, d, g, pan):   # foșnet continuu, pe durata mișcării
    x = W[n]; x = x/np.sort(np.abs(x))[-400]; x = np.clip(x, -1, 1); k = int(d*SR); x = np.resize(x, k) if len(x) < k else x[:k].copy(); f = int(min(.12, d/4)*SR); x[:f] *= np.linspace(0, 1, f); x[-f:] *= np.linspace(1, 0, f)
    s = int(t*SR); p = (pan+1)*np.pi/4; L[s:s+k, 0] += g*.5*x*np.cos(p)*1.3; L[s:s+k, 1] += g*.5*x*np.sin(p)*1.3
def clip(n, t, g, pan=0, rate=1.0, d=None):   # sunet întreg, la nivelul cerut
    x = W[n]/np.abs(W[n]).max(); x = np.interp(np.arange(0, len(x)-1, rate), np.arange(len(x)), x)
    if d: x = x[:int(d*SR)].copy(); f = int(.35*SR); x[-f:] *= np.linspace(1, 0, f); x[:f] *= np.linspace(0, 1, f)
    s = int(t*SR); p = (pan+1)*np.pi/4; L[s:s+len(x), 0] += x*g*np.cos(p)*1.3; L[s:s+len(x), 1] += x*g*np.sin(p)*1.3
E = sorted(json.load(open(EVF))); prev = -1
for t, mod, role, vol, x in E:
    pan = float(np.clip((x-1.7)/2.2, -.7, .7)); gap = t-prev; g = 1 if gap > .1 else .72 if gap > .04 else .5; prev = t; r = rng.uniform(.93, 1.06)
    if role in ("fianco", "schienale", "frontale_mare"): put("thud", t, .8*g, pan, r*(.92 if vol > 9 else 1.1))
    elif role in ("base", "cielo", "zoccolo", "traversa_cielo", "cassetto_fondo"): put("clack", t, .55*g, pan, r*.92)
    elif role in ("ripiano", "cassetto_fianco"): put("slide" if gap > .11 else "knock", t, .5*g, pan, r)
    elif role in ("frontale", "cassetto_frontale"): put("clack", t, .62*g, pan, r*.82)
    elif role == "divisorio": put("knock", t, .5*g, pan, r)
    elif role == "blat": put("thud", t, .9, 0, .85); put("clack", t+.05, .5, 0, .8)
    elif role == "salt": bed("shelf", t+.02, .22, .10, pan)
    elif role == "pisica": put("knock", t, .42, pan, .8); put("thud", t, .16, pan, 1.5)
    elif role == "cutie_mica": clip("box1", t, .16, pan, 1.15)
    elif role == "cutie": clip("box2", t, .95, pan, .85); clip("boxopen", t+.05, .35, pan)
    elif role == "usa": bed("roll", t, .5, .22, pan); put("switch", t, .5, pan)
    elif role == "usa_inchisa": put("door", t, .55, pan, 1.05, 0)
    elif role in ("carti", "obiect", "perna"): put("knock", t, .24*g, pan, r*1.1)
    elif role == "pleaca":
        for k in range(5): bed("shelf", t+.05*k, .4, .20, (-.6, .6, -.3, .4, 0)[k])
        put("thud", t+.05, .5, 0, .8)
clip("meow1", 3.02, .30, -.1); clip("meow2", 11.42, .5, .1); clip("purr", 13.75, .62, .1, 1, 2.6)   # miau: „eu?”; apoi toarce în cutie
def room(x, ms, g): n = int(ms*SR); ir = np.exp(-np.arange(n)/SR/(ms/5))[:, None]*rng.normal(size=(n, 2)); ir /= np.sqrt((ir**2).sum(0)); return x+g*np.stack([fftconvolve(x[:, c], filt(ir[:, c], 4500, "low"))[:len(x)] for c in (0, 1)], 1)
# vocea: tăiată de liniști, așezată pe imagine
AT = {"it": (.12, 3.55, 5.95, 7.55, 9.75, 12.72, 14.15)}[LANG]; duck = np.zeros(len(L)); end = 0
for i, t in enumerate(AT):
    x = read(f"{VO}/{LANG}{i}.mp3"); e = np.sqrt(np.convolve(x**2, np.ones(480)/480, "same")); on = np.flatnonzero(e > .03*e.max()); x = x[max(0, on[0]-960):on[-1]+2400]
    x = filt(x, 75, "high"); x /= np.sqrt(np.mean(x[np.abs(x) > .05*np.abs(x).max()]**2)); s = int(t*SR); assert t >= end, (i, t, end); end = t+len(x)/SR; print(LANG, i, t, "->", round(end, 2)); V[s:s+len(x)] += .15*x[:, None]; duck[s:s+len(x)] = 1
duck = 1-.42*np.clip(filt(np.concatenate([duck[int(.05*SR):], np.zeros(int(.05*SR))]), 6, "low", 1), 0, 1)
tone = np.stack([filt(filt(rng.normal(size=len(L)), 90, "high"), 500, "low") for _ in (0, 1)], 1)*.0022   # liniștea camerei
X = .72*room(L, .28, .10)*duck[:, None]+room(V, .22, .035)*1.15+tone
X[:SR*2] += X[N:N+SR*2]; X = X[:N]; X = np.tanh(X*1.1)/1.1; X *= .9/np.abs(X).max()
w = wave.open(OUT, "wb"); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((X*32767).astype("<i2").tobytes()); w.close()
