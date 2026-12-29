# Montajul «Il letto nascosto, pezzo per pezzo»: cadre din clipul EP02 publicat + scene din aplicația reală + efecte din lemn. Fără voce, fără muzică.
#   python cut.py <ep02it.mp4> <dosar scene app/> <foley/> <out.mp4> [secunde de probă, cu virgulă]
import sys, os, subprocess, tempfile, wave, numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter
from scipy.signal import butter, sosfilt
SRC, APP, FOL, OUT = sys.argv[1:5]; W, H, FPS, SR = 1080, 1920, 30, 48000
# (sursă, început în sursă, durată pe ecran, viteză)
SEG = [("ep", 13.36, 1.25, .28), ("ep", 13.71, .5, 1), ("a_room", 0, 2.75, 1), ("b_book", 0, 3, 1), ("c_bed", 0, 3, 1), ("d_nest", 0, 2.5, 1), ("ep", 14.25, 2.5, .56)]
T0 = [sum(s[2] for s in SEG[:i]) for i in range(len(SEG)+1)]; DUR = T0[-1]; N = round(DUR*FPS)
# 76 + 7 = cele două proiecte (info.panelPieces din export); 8 pannelli = planul de tăiere al peretelui din aplicație
TXT = [(0, 1.7, "Il letto nascosto,\npezzo per pezzo.", 104, 250), (T0[2]+.1, T0[3]-.08, "La parete: 76 pezzi", 88, 1500), (T0[3]+.1, T0[4]-.08, "Una libreria: 11 pezzi", 88, 1500),
       (T0[4]+.1, T0[5]-.08, "Il letto: 6 pezzi", 88, 1500), (T0[5]+.1, T0[6]-.08, "76 pezzi in 8 pannelli", 80, 1440), (T0[6]+.1, DUR-.35, "Cosa nascondiamo\nla prossima volta?", 96, 250)]
def dec(p, ss, d, spd, scale):
    n = round(d*FPS); vf = [f"setpts=PTS/{spd}", "minterpolate=fps=30:mi_mode=mci:mc_mode=aobmc:vsbmc=1"] if spd != 1 else []
    r = subprocess.run(["ffmpeg", "-v", "error", "-ss", str(ss), "-t", str(d*spd+.2), "-i", p, "-vf", ",".join(vf+scale+["fps=30"]), "-frames:v", str(n), "-f", "rawvideo", "-pix_fmt", "rgb24", "-"], capture_output=True, check=True).stdout
    a = np.frombuffer(r, np.uint8).reshape(-1, H, W, 3); return a if len(a) >= n else np.concatenate([a, np.repeat(a[-1:], n-len(a), 0)])
def clip(k):
    s, ss, d, spd = SEG[k]
    if s == "ep": return dec(SRC, ss, d, spd, [])
    # 1080×1732 → 1920: benzi în culoarea marginii ecranului
    a = np.empty((round(d*FPS), H, W, 3), np.uint8); src = dec(f"{APP}/{s}_9x16.mp4", ss, d, 1, [f"pad={W}:{H}:0:120"]); a[:] = src[:len(a)]
    q = a[0]
    a[:, :120] = q[122, 520] if s != "d_nest" else (9, 27, 20); a[:, 1852:] = q[1845, 1060] if s != "d_nest" else (5, 14, 10); return a
def ease(t): t = max(0, min(1, t)); return t*t*(3-2*t)
def layer(s, size, y):
    la = Image.new("RGBA", (W, H)); sh = la.copy(); f = ImageFont.truetype("/usr/share/fonts/opentype/inter/InterDisplay-ExtraBold.otf", size); d, e = ImageDraw.Draw(la), ImageDraw.Draw(sh)
    if s.startswith("76 pezzi in"): x = d.textlength(s, font=f)/2+44; d.rounded_rectangle((W/2-x, y-22, W/2+x, y+size+30), 40, fill=(8, 26, 19, 245))
    for ln in s.split("\n"):
        x = (W-d.textlength(ln, font=f))/2; e.text((x, y+4), ln, font=f, fill=(0, 0, 0, 230), stroke_width=9, stroke_fill=(0, 0, 0, 190)); d.text((x, y), ln, font=f, fill="white"); y += int(size*1.14)
    return Image.alpha_composite(sh.filter(ImageFilter.GaussianBlur(12)), la)
L = [(a, b, layer(s, z, y)) for a, b, s, z, y in TXT]
def put(img, t):
    im = Image.fromarray(img).convert("RGBA")
    for a, b, la in L:
        v = (1 if a == 0 else ease((t-a)/.12))*ease((b-t)/.12)
        if v > 0: im = Image.alpha_composite(im, la if v >= 1 else Image.merge("RGBA", (*la.split()[:3], la.getchannel("A").point(lambda q: int(q*v)))))
    return im.convert("RGB")
if len(sys.argv) > 5:
    c = {}; ims = []
    for t in map(float, sys.argv[5].split(",")):
        k = max(i for i in range(len(SEG)) if T0[i] <= t+1e-6); c.setdefault(k, clip(k) if k not in c else None); ims.append(put(c[k][min(len(c[k])-1, round((t-T0[k])*FPS))], t).resize((324, 576)))
    m = Image.new("RGB", (324*len(ims), 576)); [m.paste(i, (324*n, 0)) for n, i in enumerate(ims)]; m.save(OUT); sys.exit()
def rd(n): return np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", f"{FOL}/{n}.wav", "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True, check=True).stdout, np.float32)
X = np.zeros(int((DUR+3)*SR)); S = {n: rd(n) for n in ("clack", "shelf", "thud", "door", "bed", "switch")}
def snd(n, a, hit, b, t, g):   # priza [a, b], lovitura la `hit` cade pe t
    x = S[n][int(a*SR):int(b*SR)].astype(float).copy(); x /= np.abs(x).max(); f = int(.04*SR); x[-f:] *= np.linspace(1, 0, f); x[:96] *= np.linspace(0, 1, 96); s = int((t-(hit-a))*SR); x = x[max(0, -s):]; s = max(0, s); X[s:s+len(x)] += g*x
CL, KN, TH = (.012, 1.59, 3.12, 4.58, 6.35), (3.77, 4.01, 5.89, 6.13), (.03, 1.15, 2.65, 4.25, 5.68)
snd("bed", .05, .05, 1.15, .02, .5)
for i, t in enumerate(T0[2:6]): snd("clack", CL[i], CL[i]+.012, CL[i]+.42, t, .75)
snd("thud", TH[1]-.012, TH[1], TH[1]+.5, T0[6], .9)
click = lambda t: snd("switch", .25, .3, .5, t, .45)
click(T0[2]+.7); snd("door", .0, .0, 1.6, T0[2]+.75, .55)
for k in (3, 4):
    click(T0[k]+.5); click(T0[k]+1.65)
    for i in range(7 if k == 3 else 5): h = KN[i % 4]; snd("shelf", h-.012, h, h+.23, T0[k]+.62+i*.125, .45)
for i, t in enumerate((.75, 1.65)): snd("shelf", (.12, 1.85)[i], (.45, 2.19)[i], (.8, 2.6)[i], T0[5]+t+.3, .4)
click(T0[6]+(15.38-14.25)/.56)
rng = np.random.default_rng(5); X += sosfilt(butter(2, [90, 500], "band", fs=SR, output="sos"), rng.normal(size=len(X)))*.003
X = np.tanh(X[:int(DUR*SR)]*1.1); X *= .9/np.abs(X).max()
wv = tempfile.mktemp(".wav"); w = wave.open(wv, "wb"); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((X*32767).astype("<i2").tobytes()); w.close()
p = subprocess.Popen(["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}", "-r", str(FPS), "-i", "-", "-i", wv, "-af", "aformat=channel_layouts=stereo,volume=16dB,alimiter=limit=0.72:attack=1:release=40:level=false,aresample=48000", "-ac", "2", "-c:v", "libx264", "-preset", "medium", "-crf", "17", "-pix_fmt", "yuv420p", "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709", "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart", "-t", str(DUR), OUT], stdin=subprocess.PIPE)
i = 0
for k in range(len(SEG)):
    for f in clip(k): p.stdin.write(put(f, i/FPS).tobytes()); i += 1
p.stdin.close(); os.unlink(wv); assert i == N, (i, N); sys.exit(p.wait())
