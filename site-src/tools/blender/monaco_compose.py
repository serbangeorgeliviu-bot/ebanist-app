"""Montaj: cadre Blender (12 fps) -> wipe macheta->final, texte IT/FR/EN, card final. Folosire: python3 monaco_compose.py geo.json frames_dir out_dir"""
import json, sys, os, subprocess
from PIL import Image, ImageDraw, ImageFont
G = json.load(open(sys.argv[1])); FD = sys.argv[2]; OUT = sys.argv[3]; os.makedirs(OUT, exist_ok=True)
BOLD = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"; REG = "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"
T = {
 "it": {"hook": "Realismo in 3D?", "hook2": "Progettata in Ebanist.", "pend": "Luce calda. Dettagli in ottone.", "island": "Ogni cassetto. Ogni anta.", "flaps": "Ante che si sollevano.", "hob": "Piano a induzione, lavello, cassetti.", "tall": "Colonne: frigo, forno, dispensa.", "corner": "Il carosello d'angolo.", "finale": "Una cucina per Monaco.", "cta": "Provalo gratis"},
 "fr": {"hook": "Le réalisme en 3D ?", "hook2": "Conçue dans Ebanist.", "pend": "Lumière chaude. Détails en laiton.", "island": "Chaque tiroir. Chaque porte.", "flaps": "Des portes qui se relèvent.", "hob": "Plaque à induction, évier, tiroirs.", "tall": "Colonnes : frigo, four, garde-manger.", "corner": "Le carrousel d'angle.", "finale": "Une cuisine pour Monaco.", "cta": "Essaie gratuitement"},
 "en": {"hook": "Realism in 3D?", "hook2": "Designed in Ebanist.", "pend": "Warm light. Brass details.", "island": "Every drawer. Every door.", "flaps": "Doors that lift up.", "hob": "Induction hob, sink, drawers.", "tall": "Tall units: fridge, oven, pantry.", "corner": "The corner carousel.", "finale": "A kitchen for Monaco.", "cta": "Try it free"},
}
W, H = 540, 960
def txt(im, s, y, size=40, fill=(255, 255, 255), font=BOLD):
    d = ImageDraw.Draw(im, "RGBA"); f = ImageFont.truetype(font, size)
    while d.textlength(s, font=f) > W - 50 and size > 18:
        size -= 2; f = ImageFont.truetype(font, size)
    w = d.textlength(s, font=f); x = (W - w) / 2
    d.text((x + 2, y + 2), s, font=f, fill=(0, 0, 0, 170)); d.text((x, y), s, font=f, fill=fill)
def card(lang):
    im = Image.new("RGB", (W, H), (12, 26, 32)); txt(im, "Ebanist", 380, 64); txt(im, T[lang]["cta"], 480, 34, (127, 196, 197)); txt(im, "ebanist.com", 540, 30, (255, 255, 255), REG); return im
frames = G["frames"]; have = sorted(set(int(f[2:7]) for f in os.listdir(FD) if f.startswith("f_") and f.endswith(".jpg")))
for lang in T:
    od = os.path.join(OUT, lang); os.makedirs(od, exist_ok=True); n = 0
    for fi in have:
        fr = frames[fi]; look = fr["look"]; sc = fr["scene"]
        fin = os.path.join(FD, "f_%05d.jpg" % fi); cl = os.path.join(FD, "f_%05d_clay.jpg" % fi)
        if look == "clay" and os.path.exists(cl): im = Image.open(cl).convert("RGB")
        elif look == "both" and os.path.exists(cl):
            a = Image.open(cl).convert("RGB"); b = Image.open(fin).convert("RGB")
            k = (fr["t"] - 2.6) / 1.1; x = int(W * max(0, min(1, k))); im = a.copy(); im.paste(b.crop((0, 0, x, H)), (0, 0))
            d = ImageDraw.Draw(im); d.rectangle((x - 1, 0, x + 1, H), fill=(255, 255, 255))
        elif os.path.exists(fin): im = Image.open(fin).convert("RGB")
        else: continue
        if sc == "hero": txt(im, T[lang]["hook"] if look != "final" else T[lang]["hook2"], 70 if look != "final" else 80, 40)
        else: txt(im, T[lang][sc], 780, 36)
        im.save(os.path.join(od, "%05d.png" % n)); n += 1
    for k in range(24): card(lang).save(os.path.join(od, "%05d.png" % (n + k)))
    out = os.path.join(OUT, "monaco_%s.mp4" % lang)
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-framerate", "12", "-i", os.path.join(od, "%05d.png"), "-vf", "minterpolate=fps=24:mi_mode=mci,scale=1080:1920:flags=lanczos,format=yuv420p", "-c:v", "libx264", "-crf", "18", out], check=True)
    print(out, n)
