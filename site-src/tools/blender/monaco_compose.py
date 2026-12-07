"""Montaj clip bucatarie: cadre Blender (12 fps, pas 2) -> text IT/FR/EN, audio ASMR, card final, MP4 1080x1920 24 fps.
Folosire: python3 monaco_compose.py geo.json film.json frames_dir out_dir"""
import json, sys, os, subprocess, wave
import numpy as np
from PIL import Image, ImageDraw, ImageFont
G = json.load(open(sys.argv[1])); F = json.load(open(sys.argv[2])); FD = sys.argv[3]; OUT = sys.argv[4]; os.makedirs(OUT, exist_ok=True)
BOLD = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"; REG = "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"
T = {
 "it": {"hero": "La cucina del 2027", "hook": "Ogni anta. Ogni cassetto. Si apre tutto.", "island": "Cassetti silenziosi. Dettagli che si vedono.", "flaps": "Ante che si sollevano con grazia.", "hob": "Induzione, lavello, cassetti: tutto a portata di mano.", "tall": "Colonne tecnologiche: frigo, forno, dispensa.", "corner": "Ogni angolo lavora per te.", "finale": "Progettala in Ebanist.", "cta": "Provalo gratis", "rilievo": "Parti dal rilievo in cantiere.", "distinta": "292 pezzi, distinta automatica.", "taglio": "Piano di taglio ottimizzato.", "documenti": "Costi e materiali, subito chiari."},
 "fr": {"hero": "La cuisine de 2027", "hook": "Chaque porte. Chaque tiroir. Tout s'ouvre.", "island": "Tiroirs silencieux. Des détails qui se voient.", "flaps": "Des portes qui se relèvent en douceur.", "hob": "Induction, évier, tiroirs : tout sous la main.", "tall": "Colonnes high-tech : frigo, four, garde-manger.", "corner": "Chaque angle travaille pour vous.", "finale": "Concevez-la dans Ebanist.", "cta": "Essayez gratuitement", "rilievo": "Partez du relevé sur chantier.", "distinta": "292 pièces, nomenclature automatique.", "taglio": "Plan de coupe optimisé.", "documenti": "Coûts et matériaux, tout de suite clairs."},
 "en": {"hero": "The 2027 kitchen", "hook": "Every door. Every drawer. It all opens.", "island": "Whisper-soft drawers. Details you can see.", "flaps": "Doors that lift with grace.", "hob": "Induction, sink, drawers: all within reach.", "tall": "Smart tall units: fridge, oven, pantry.", "corner": "Every corner works for you.", "finale": "Design it in Ebanist.", "cta": "Try it free", "rilievo": "Start from the site survey.", "distinta": "292 parts, automatic cut list.", "taglio": "Optimized cutting plan.", "documenti": "Costs and materials, instantly clear."},
}
W, H = 1080, 1920; FPS = 24; CARD = 2.0
APPD = os.environ.get("APP_DIR")  # contine cap_it / cap_fr / cap_en (capturi reale din aplicatie)
APPSEC = 2.6
def txt(im, s, y, size=44, fill=(255, 255, 255), font=BOLD, alpha=1.0):
    d = ImageDraw.Draw(im, "RGBA"); f = ImageFont.truetype(font, size)
    while d.textlength(s, font=f) > W - 70 and size > 20:
        size -= 2; f = ImageFont.truetype(font, size)
    w = d.textlength(s, font=f); x = (W - w) / 2; a = int(255 * alpha)
    d.text((x + 2, y + 2), s, font=f, fill=(0, 0, 0, int(170 * alpha))); d.text((x, y), s, font=f, fill=fill + (a,))
def card(lang):
    im = Image.new("RGB", (W, H), (12, 26, 32)); txt(im, "Ebanist", 750, 126); txt(im, T[lang]["cta"], 945, 66, (127, 196, 197)); txt(im, "ebanist.com", 1065, 57, (255, 255, 255), REG); return im
# ---- audio: SFX vidIQ (foley real) + muzica vidIQ, mixate aici ----
SR = 44100; SFX = os.environ.get("SFX_DIR"); MUS = os.environ.get("MUSIC")
ORDER = ["hero", "island", "A:rilievo", "flaps", "hob", "A:distinta", "tall", "corner", "A:taglio", "A:documenti", "finale"]
SECOF = {sc["name"]: sc["sec"] for sc in F["scenes"]}
DUR = {k: (APPSEC if k.startswith("A:") else SECOF[k]) for k in ORDER}
if APPD: DUR["A:distinta"] = 3.0
if not APPD: ORDER = [k for k in ORDER if not k.startswith("A:")]
SEGST = {}; acc = 0.0
for k in ORDER: SEGST[k] = acc; acc += DUR[k]
SC_BY = {sc["name"]: sc for sc in F["scenes"]}
dur = acc + CARD; au = np.zeros(int(SR * dur) + SR)
def load(path):
    r = subprocess.run(["ffmpeg", "-v", "error", "-i", path, "-f", "s16le", "-ac", "1", "-ar", str(SR), "-"], capture_output=True, check=True)
    return np.frombuffer(r.stdout, "<i2").astype(float) / 32768
def add(t, sig, g=1.0):
    i = int(t * SR); sig = sig[:max(0, len(au) - i)]; au[i:i + len(sig)] += sig * g
SND = {k: load(os.path.join(SFX, k + ".wav")) for k in ["drawer_open", "drawer_close", "door", "lift", "carousel", "fridge", "whoosh", "riser"]}
MAP = {"Island drawers 2": "drawer", "Island drawers": "drawer", "Island doors": "door", "Wall unit with doors 1.5 ↑": "lift", "Glass-door wall unit 1.6 ↑": "lift",
       "Sink base unit 1.6": "door", "Base unit with drawers 1.7": "drawer", "Hob base unit (drawers) 1.8": "drawer", "Fridge + freezer tall unit 1.1": "fridge",
       "Oven tall unit (+ microwave) 1.2": "door", "Pull-out pantry 1.3": "drawer", "L-shaped corner (carousel) 1.10": "carousel", "Base unit with drawers 2.1": "drawer"}
def tap(t0):
    n = int(0.06 * SR); tt_ = np.arange(n) / SR; return np.sin(2 * np.pi * 1300 * tt_) * np.exp(-tt_ * 120) * 0.5 + np.random.default_rng(1).standard_normal(n) * np.exp(-tt_ * 200) * 0.15
for si, k in enumerate(ORDER):
    t0 = SEGST[k]
    if si > 0: add(t0 - 0.15, SND["whoosh"], 0.5)
    if k.startswith("A:"): add(t0 + 0.45, tap(0), 0.8); continue
    sc = SC_BY[k]
    for ev in sc.get("open", []):
        k = MAP.get(ev["mods"][0], "door"); a_, b_, c_, d_ = ev["t"]
        o = SND["drawer_open"] if k == "drawer" else SND[k]; c = SND["drawer_close"] if k == "drawer" else (SND["door"] if k in ("door", "fridge") else SND[k])
        add(t0 + a_, o, 0.9); add(t0 + c_, c, 0.7)
add(acc - 0.9 - len(SND["riser"]) / SR + 1.0, SND["riser"], 0.8)
if MUS:
    m = load(MUS); m = np.tile(m, int(np.ceil(dur * SR / len(m)))); m = m[:int(dur * SR)]; tt = np.arange(len(m)) / SR
    m = m * np.minimum(1, tt / 1.2) * np.clip((dur - tt) / 1.5, 0, 1) * 0.42; au[:len(m)] += m
au /= max(1e-6, np.abs(au).max()) * 1.15
wav = os.path.join(OUT, "audio.wav")
with wave.open(wav, "wb") as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((au * 32767).astype("<i2").tobytes())
# ---- video ----
from PIL import ImageFilter
frames = G["frames"]; have = sorted(int(f[2:7]) for f in os.listdir(FD) if f.startswith("f_") and f.endswith(".jpg") and "clay" not in f)
def rounded(im, r):
    m = Image.new("L", im.size, 0); ImageDraw.Draw(m).rounded_rectangle((0, 0) + im.size, r, fill=255); o = im.convert("RGBA"); o.putalpha(m); return o
def app_frame(lang, k, i, nfr):
    name = k[2:]; d = os.path.join(APPD, "cap_" + lang)
    src = os.path.join(d, "scroll", "%03d.png" % min(i, 35)) if name == "distinta" else os.path.join(d, name + ".png")
    ui = Image.open(src).convert("RGB"); t = i / max(1, nfr - 1)
    ph = int(1540 * (1 + 0.05 * t)); pw = int(ph * ui.width / ui.height); ui = ui.resize((pw, ph), Image.LANCZOS)
    bg = Image.new("RGB", (W, H), (9, 22, 27)); gd = ImageDraw.Draw(bg)
    for y in range(0, H, 4): c = int(10 + 18 * y / H); gd.rectangle((0, y, W, y + 4), fill=(c - 2, c + 10, c + 12))
    ap = min(1, i / 5); ap = ap * ap * (3 - 2 * ap); oy = int((1 - ap) * 160)
    x = (W - pw) // 2; y = 80 + oy
    sh = Image.new("RGBA", (W, H), (0, 0, 0, 0)); ImageDraw.Draw(sh).rounded_rectangle((x, y + 24, x + pw, y + ph + 24), 56, fill=(0, 0, 0, 150)); sh = sh.filter(ImageFilter.GaussianBlur(28))
    bg = Image.alpha_composite(bg.convert("RGBA"), sh); card_ = rounded(ui, 48); bg.alpha_composite(card_, (x, y))
    im = bg.convert("RGB"); txt(im, T[lang][name], 1740, 52, alpha=min(1, i / 4)); return im
for lang in T:
    od = os.path.join(OUT, lang); os.makedirs(od, exist_ok=True)
    for f in os.listdir(od): os.remove(os.path.join(od, f))
    n = 0
    for k in ORDER:
        if k.startswith("A:"):
            nfr = int(round(DUR[k] * 12))
            for i in range(nfr): app_frame(lang, k, i, nfr).save(os.path.join(od, "%05d.png" % n)); n += 1
            continue
        for fi in have:
            fr = frames[fi]
            if fr["scene"] != k: continue
            im = Image.open(os.path.join(FD, "f_%05d.jpg" % fi)).convert("RGB")
            if im.size != (W, H): im = im.resize((W, H), Image.LANCZOS)
            al = min(1, fr["t"] / 0.4)
            if k == "hero":
                if fr["t"] < 1.9: txt(im, T[lang]["hook"], 220, 74, alpha=min(1, fr["t"] / 0.3))
                else: txt(im, T[lang]["hero"], 220, 90, alpha=min(1, (fr["t"] - 1.9) / 0.4))
            else: txt(im, T[lang][k], 1560, 64, alpha=al)
            im.save(os.path.join(od, "%05d.png" % n), optimize=False); n += 1
    for j in range(int(CARD * 12)): card(lang).save(os.path.join(od, "%05d.png" % (n + j)))
    out = os.path.join(OUT, "cucina_%s.mp4" % lang)
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-framerate", "12", "-i", os.path.join(od, "%05d.png"), "-i", wav,
        "-vf", "minterpolate=fps=24:mi_mode=blend,unsharp=5:5:0.5,format=yuv420p", "-c:v", "libx264", "-crf", "17", "-c:a", "aac", "-b:a", "160k", "-shortest", "-movflags", "+faststart", out], check=True)
    print(out, n)
