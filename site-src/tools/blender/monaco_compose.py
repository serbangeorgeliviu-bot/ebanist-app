"""Montaj clip bucatarie: cadre Blender (12 fps, pas 2) -> text IT/FR/EN, audio ASMR, card final, MP4 1080x1920 24 fps.
Folosire: python3 monaco_compose.py geo.json film.json frames_dir out_dir"""
import json, sys, os, subprocess, wave
import numpy as np
from PIL import Image, ImageDraw, ImageFont
G = json.load(open(sys.argv[1])); F = json.load(open(sys.argv[2])); FD = sys.argv[3]; OUT = sys.argv[4]; os.makedirs(OUT, exist_ok=True)
BOLD = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"; REG = "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"
T = {
 "it": {"hero": "La cucina del 2027", "island": "Cassetti silenziosi. Dettagli che si vedono.", "flaps": "Ante che si sollevano con grazia.", "hob": "Induzione, lavello, cassetti: tutto a portata di mano.", "tall": "Colonne tecnologiche: frigo, forno, dispensa.", "corner": "Ogni angolo lavora per te.", "finale": "Progettala in Ebanist.", "cta": "Provalo gratis"},
 "fr": {"hero": "La cuisine de 2027", "island": "Tiroirs silencieux. Des détails qui se voient.", "flaps": "Des portes qui se relèvent en douceur.", "hob": "Induction, évier, tiroirs : tout sous la main.", "tall": "Colonnes high-tech : frigo, four, garde-manger.", "corner": "Chaque angle travaille pour vous.", "finale": "Concevez-la dans Ebanist.", "cta": "Essayez gratuitement"},
 "en": {"hero": "The 2027 kitchen", "island": "Whisper-soft drawers. Details you can see.", "flaps": "Doors that lift with grace.", "hob": "Induction, sink, drawers: all within reach.", "tall": "Smart tall units: fridge, oven, pantry.", "corner": "Every corner works for you.", "finale": "Design it in Ebanist.", "cta": "Try it free"},
}
W, H = 720, 1280; FPS = 24; CARD = 2.0
def txt(im, s, y, size=44, fill=(255, 255, 255), font=BOLD, alpha=1.0):
    d = ImageDraw.Draw(im, "RGBA"); f = ImageFont.truetype(font, size)
    while d.textlength(s, font=f) > W - 70 and size > 20:
        size -= 2; f = ImageFont.truetype(font, size)
    w = d.textlength(s, font=f); x = (W - w) / 2; a = int(255 * alpha)
    d.text((x + 2, y + 2), s, font=f, fill=(0, 0, 0, int(170 * alpha))); d.text((x, y), s, font=f, fill=fill + (a,))
def card(lang):
    im = Image.new("RGB", (W, H), (12, 26, 32)); txt(im, "Ebanist", 500, 84); txt(im, T[lang]["cta"], 630, 44, (127, 196, 197)); txt(im, "ebanist.com", 710, 38, (255, 255, 255), REG); return im
# ---- audio ----
SR = 44100; rng = np.random.default_rng(7)
total = G["frames"][-1]["t"] + 0.0
starts = []; acc = 0.0
for s in F["scenes"]: starts.append(acc); acc += s["sec"]
dur = acc + CARD; au = np.zeros(int(SR * dur) + SR)
def add(t, sig, g=1.0):
    i = int(t * SR); au[i:i + len(sig)] += sig[:len(au) - i] * g
def slide(n, lo=0.6):
    x = rng.standard_normal(int(n * SR)); k = int(SR / 900); x = np.convolve(x, np.ones(k) / k, "same")
    e = np.sin(np.linspace(0, np.pi, len(x))) ** 1.5; return x * e * 0.5
def click(f=180):
    n = int(0.09 * SR); t = np.arange(n) / SR; return np.sin(2 * np.pi * f * t) * np.exp(-t * 55) * 0.8 + rng.standard_normal(n) * np.exp(-t * 90) * 0.15
for sc, t0 in zip(F["scenes"], starts):
    for ev in sc.get("open", []):
        a, b, c, d = ev["t"]
        add(t0 + a, slide(b - a), 0.5); add(t0 + b, click(170), 0.7)
        add(t0 + c, slide(d - c), 0.35); add(t0 + d, click(210), 0.8)
tt = np.arange(len(au)) / SR
pad = sum(np.sin(2 * np.pi * f * tt + p) * g for f, p, g in [(110, 0, .5), (164.8, 1, .35), (220, 2, .3), (277.2, 3, .2)]) * 0.035
pad *= (0.6 + 0.4 * np.sin(2 * np.pi * tt / 7)) * np.minimum(1, tt / 1.5) * np.minimum(1, (dur - tt) / 1.5).clip(0)
au = au + pad; au /= max(1e-6, np.abs(au).max()) * 1.25
wav = os.path.join(OUT, "audio.wav")
with wave.open(wav, "wb") as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((au * 32767).astype("<i2").tobytes())
# ---- video ----
frames = G["frames"]; have = sorted(int(f[2:7]) for f in os.listdir(FD) if f.startswith("f_") and f.endswith(".jpg") and "clay" not in f)
for lang in T:
    od = os.path.join(OUT, lang); os.makedirs(od, exist_ok=True)
    for f in os.listdir(od): os.remove(os.path.join(od, f))
    n = 0
    for fi in have:
        fr = frames[fi]; sc = fr["scene"]; im = Image.open(os.path.join(FD, "f_%05d.jpg" % fi)).convert("RGB")
        if im.size != (W, H): im = im.resize((W, H))
        al = min(1, fr["t"] / 0.4)
        txt(im, T[lang][sc], 1040 if sc != "hero" else 150, 44 if sc != "hero" else 56, alpha=al)
        im.save(os.path.join(od, "%05d.png" % n), optimize=False); n += 1
    for k in range(int(CARD * 12)): card(lang).save(os.path.join(od, "%05d.png" % (n + k)))
    out = os.path.join(OUT, "cucina_%s.mp4" % lang)
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-framerate", "12", "-i", os.path.join(od, "%05d.png"), "-i", wav,
        "-vf", "minterpolate=fps=24:mi_mode=mci,unsharp=5:5:0.6,scale=1080:1920:flags=lanczos,format=yuv420p", "-c:v", "libx264", "-crf", "17", "-c:a", "aac", "-b:a", "160k", "-shortest", "-movflags", "+faststart", out], check=True)
    print(out, n)
