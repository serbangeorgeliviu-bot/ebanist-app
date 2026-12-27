# Sunetul clipului: fiecare panou care se așază lovește ca lemnul, pe ritm (120 BPM). Interzis: apă, picături, clopoței, sticlă.
#   python audio.py <events.json> <sfx/> <out.wav>
import sys, json, subprocess, numpy as np
from scipy.signal import butter, sosfilt, resample_poly
EVF, SFX, OUT = sys.argv[1:4]; SR = 48000; DUR = 16.0; N = int(SR*DUR); L = np.zeros((N+SR*4, 2)); M = np.zeros((N+SR*4, 2)); rng = np.random.default_rng(3)
def lp(x, f, o=2): return sosfilt(butter(o, f, "low", fs=SR, output="sos"), x)
def hp(x, f, o=2): return sosfilt(butter(o, f, "high", fs=SR, output="sos"), x)
def load(n, a=0, b=None):
    x = np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", f"{SFX}/{n}.wav", "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True).stdout, np.float32).astype(float)
    x = x[int(a*SR):int(b*SR) if b else None].copy(); f = min(len(x)//4, 400); x[-f:] *= np.linspace(1, 0, f); return x/np.abs(x).max()
def pitch(x, r): return np.interp(np.arange(0, len(x)-1, r), np.arange(len(x)), x)
def put(bus, x, t, g=1, pan=0):
    i = max(0, int(t*SR)); p = (pan+1)*np.pi/4; bus[i:i+len(x), 0] += x[:len(bus)-i]*g*np.cos(p)*1.2; bus[i:i+len(x), 1] += x[:len(bus)-i]*g*np.sin(p)*1.2
hit1, hit2, hol, blk, kn = load("hit1"), load("hit2"), load("hollow"), load("block1"), load("knock3", .27, .5); slam = load("drawer", 1.5, 2.3); book = load("book", 0, .5); boom = load("boom"); wh = load("whoosh"); sw = load("switch", 0, .2)
def body(f, d, n=.5): t = np.arange(int(n*SR))/SR; return np.sin(2*np.pi*(f*t+f*.5*.02*(1-np.exp(-t/.02))))*np.exp(-t/d)   # corpul grav al plăcii
E = json.load(open(EVF)); last = {}
for t, mod, role, vol, x in E:
    pan = float(np.clip((x-1.7)/2.2, -.75, .75)); k = round(t, 2); last[k] = last.get(k, 0)+1; g = 1/last[k]**.6
    if role == "ripiano": put(L, lp(pitch([hol, blk, kn][len(last) % 3], rng.uniform(.72, .95)), 4200), t, .34*g, pan); put(L, body(190, .035), t, .18*g, pan)
    elif role in ("fianco", "schienale"): put(L, lp(pitch(hit2, rng.uniform(.72, .85) if vol > 9 else rng.uniform(.95, 1.1)), 3200), t, .8*g, pan); put(L, body(88 if vol > 9 else 120, .07), t, .5*g, pan)
    elif role in ("base", "cielo"): put(L, lp(pitch(hit1, rng.uniform(.62, .75)), 3400), t, .55*g, pan); put(L, body(120, .05), t, .3*g, pan)
    elif role == "frontale" and mod == "A3 Passage": put(L, lp(slam, 5000), t-.08, .95, pan*2); put(L, body(58, .16, .8), t, 1.0, pan)
    elif role == "frontale": put(L, lp(pitch(slam, 1.25), 4500), t-.065, .5*g, pan); put(L, body(80, .08), t, .5*g, pan)
    elif mod == "decor": put(L, lp(pitch(book if role == "carti" else hol, rng.uniform(1.0, 1.3) if role == "carti" else .8), 3800), t, .2, pan)
for t in (4.9, 6.3): put(L, lp(wh, 5000), t-.3, .16)
put(L, boom, 7.75, .75)
def air(d, f, up=True):   # aer: zgomot filtrat, fără ton (nimic care alunecă în frecvență)
    n = int(d*SR); e = np.linspace(0, 1, n)**2.2 if up else np.sin(np.linspace(0, np.pi, n))**1.5; x = lp(hp(rng.normal(size=n), 120), f, 3); return x/np.abs(x).max()*e
def rub(d):               # frecare joasă de lemn, ca o ușă grea pe balamale bune
    n = int(d*SR); x = hp(lp(rng.normal(size=n), 520, 3), 70); m = .55+.45*np.abs(lp(rng.normal(size=n), 14)); x *= m*np.sin(np.linspace(0, np.pi, n))**.8; return x/np.abs(x).max()
put(L, air(.75, 1800), 8.2, .30); put(L, body(46, .5, 1.6), 8.95, .8)      # radiografia: aer, apoi bas
put(L, air(.7, 1600), 10.65, .26); put(L, body(60, .12), 11.33, .5)
put(L, sw, 12.0, .5, -.05); put(L, body(95, .05), 12.0, .45); put(L, rub(1.3), 12.05, .34, -.25); put(L, rub(1.25), 12.1, .30, .3); put(L, body(50, .2, .8), 13.32, .6)
# muzica: clape calde, filtrate, bas și tobă moale; Am9 – Fmaj7 – Cmaj7 – G (o măsură = 2 s)
def note(f, d, a=.008, dec=.9, c=1100):
    t = np.arange(int(d*SR))/SR; x = np.sin(2*np.pi*f*t)+.35*np.sin(4*np.pi*f*t)*np.exp(-t/.25)+.12*np.sin(6*np.pi*f*t)*np.exp(-t/.1); return lp(x*np.minimum(1, t/a)*np.exp(-t/dec)*np.minimum(1, (d-t)/.05), c)
hz = lambda m: 440*2**((m-69)/12); CH = [(33, [57, 60, 64, 67, 71]), (29, [57, 60, 64, 65]), (36, [55, 59, 60, 64]), (31, [55, 59, 62, 67])]
kick = np.sin(2*np.pi*np.cumsum(np.concatenate([np.linspace(120, 46, 2400), np.full(9600, 46)]))/SR)*np.exp(-np.arange(12000)/SR/.09)
for bar in range(8):
    T = bar*2; b, ch = CH[bar % 4]; quiet = bar in (4, 5); full = not quiet
    for h, g in (((0, 1),) if quiet else ((0, 1), (.75, .6), (1.5, .7))):
        for i, m in enumerate(ch): put(M, note(hz(m), 1.9 if quiet else .9, a=.25 if bar in (4, 5) else .008, dec=1.4 if quiet else .5, c=700 if quiet else 1300), T+h+i*.004, .085*g, (i-2)*.18)
    if full:
        for h in (0, .5, 1, 1.5):
            if not (bar == 3 and h > 1) and not (bar == 0 and h < .5): put(M, kick, T+h, .42)
        for h in (0, .75, 1, 1.75):
            if not (bar == 3 and h > 1) and not (bar == 0 and h < .5): put(M, note(hz(b), .3, dec=.25, c=400), T+h, .5)
        if bar >= 6:
            for h in (.5, 1.5): put(M, lp(pitch(kn, 1.1), 5000), T+h, .26)
            for h in np.arange(0, 2, .25): put(M, hp(rng.normal(size=1400)*np.exp(-np.arange(1400)/260), 7000), T+h, .035 if h % .5 else .02)
    else: put(M, note(hz(b), 1.9, a=.1, dec=1.5, c=300), T, .4)
duck = np.ones(len(M)); 
for t, mod, role, *_ in E:
    if mod != "decor": i = int(t*SR); w = 5000; duck[i:i+w] = np.minimum(duck[i:i+w], .62+.38*np.linspace(0, 1, w))
ir = np.exp(-np.arange(int(.45*SR))/SR/.11)[:, None]*rng.normal(size=(int(.45*SR), 2)); ir = np.stack([lp(ir[:, c], 3000) for c in (0, 1)], 1); ir /= np.sqrt((ir**2).sum(0))
from scipy.signal import fftconvolve
wet = np.stack([fftconvolve(L[:, c], ir[:, c])[:len(L)] for c in (0, 1)], 1); boost = np.interp(np.arange(len(M))/SR, [0, 2, 7.5, 9, 11.8, 12.4, 16], [1.2, .95, .95, 1.5, 1.5, 1.7, 1.7])[:, None]; X = .74*(L+.16*wet)+M*duck[:, None]*boost
X[:SR*2] += X[N:N+SR*2]; X = X[:N]; X = np.tanh(X*1.15)/1.15   # coada revine la început: bucla e continuă
X *= .9/np.abs(X).max(); import wave; w = wave.open(OUT, "wb"); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((X*32767).astype("<i2").tobytes()); w.close()
