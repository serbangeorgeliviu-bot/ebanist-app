# Montajul: cadrele Cycles → 1080×1920, text mare și puțin, sunet, H.264.   python cut.py <cadre/> <audio.wav> <dosarul fonturilor Inter> <out.mp4> [cadre de probă]
import sys, os, json, subprocess, numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter
FR, AU, FONT, OUT = sys.argv[1:5]; W, H, FPS, N, NR = 1080, 1920, 30, 540, 540; SS = 1
CH = sorted(e[0] for e in json.load(open(f"{FR}/events.json")) if e[2] == "scaun"); assert len(CH) == 12
F = {}
def font(s, w=800):
    if (s, w) not in F:
        f = ImageFont.truetype(f"{FONT}/InterDisplay-{'ExtraBold' if w >= 800 else 'SemiBold'}.otf", s)
        F[(s, w)] = f
    return F[(s, w)]
def ease(t): t = max(0, min(1, t)); return t*t*(3-2*t)
def vis(t, a, b, i=.12, o=.18): return ease((t-a)/i if i else 1)*ease((b-t)/o) if a <= t <= b else 0
def text(im, s, y, size, a, w=800, col=(255, 255, 255), dy=0):
    if a <= 0: return im
    la = Image.new("RGBA", im.size, (0, 0, 0, 0)); d = ImageDraw.Draw(la); f = font(size, w); lines = s.split("\n"); yy = y+dy
    sh = Image.new("RGBA", im.size, (0, 0, 0, 0)); ds = ImageDraw.Draw(sh)
    for ln in lines:
        x = (W-d.textlength(ln, font=f))/2; ds.text((x, yy+4), ln, font=f, fill=(0, 0, 0, 210), stroke_width=5, stroke_fill=(0, 0, 0, 120)); d.text((x, yy), ln, font=f, fill=col+(255,)); yy += int(size*1.14)
    b = (0, max(0, int(y+dy-60)), W, min(H, int(yy+60))); sh.paste(sh.crop(b).filter(ImageFilter.GaussianBlur(12)), b); la = Image.alpha_composite(sh, la)
    if a < 1: la.putalpha(la.getchannel("A").point(lambda v: int(v*a)))
    return Image.alpha_composite(im, la)
def card(im, a):   # comentariul, cuvânt cu cuvânt, fără numele autoarei
    if a <= 0: return im
    la = Image.new("RGBA", im.size, (0, 0, 0, 0)); d = ImageDraw.Draw(la); d.rounded_rectangle((90, 170, W-90, 520), 44, fill=(255, 255, 255, 246)); d.polygon([(190, 515), (270, 515), (190, 585)], fill=(255, 255, 255, 246))
    d.text((146, 206), "Dai commenti", font=font(38, 600), fill=(110, 110, 110, 255))
    for k, ln in enumerate(("Da me quando faccio", "pranzi famigliari", "siamo in 11")): d.text((146, 264+k*76), ln, font=font(68), fill=(24, 24, 24, 255) if k < 2 else (190, 62, 24, 255))
    if a < 1: la.putalpha(la.getchannel("A").point(lambda v: int(v*a)))
    return Image.alpha_composite(im, la)
def frame(i):
    t = i/FPS; im = Image.open(f"{FR}/f{min(i, NR-1):04d}.png").convert("RGB").resize((W, H), Image.LANCZOS).filter(ImageFilter.UnsharpMask(1.6, 55, 2)).convert("RGBA")
    im = card(im, vis(t, 0, 3.15, 0, .2))
    im = text(im, "Undici?!", 200, 128, vis(t, 3.3, 4.1, .08, .1)); im = text(im, "6 posti", 1440, 92, vis(t, 4.15, 5.9, .1, .12))
    im = text(im, "3,60 m", 200, 128, vis(t, 8.1, 9.65, .08, .12)); im = text(im, "E le sedie?", 200, 116, vis(t, 9.75, 10.6, .08, .1))
    n = sum(1 for e in CH if e <= t+1e-6); im = text(im, f"{n} / 12", 1440, 92, vis(t, 10.6, 12.95, .1, .12) if n else 0)
    im = text(im, "11 + un posto libero", 200, 92, vis(t, 13.35, 15.1, .1, .12))
    im = text(im, "Tu chi inviti?", 200, 116, vis(t, 15.25, 17.3, .08, .15)); im = text(im, "progettato da Claude in Ebanist\nmovimento del tavolo: concept", 1560, 44, vis(t, 15.25, 17.3, .2, .15), 600)
    return im.convert("RGB")
if __name__ == "__main__":
    if len(sys.argv) > 5:
        for i in map(int, sys.argv[5].split(",")): frame(i).save(f"{FR}/c{i:04d}.jpg", quality=90)
        sys.exit()
    p = subprocess.Popen(["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}", "-r", str(FPS), "-i", "-", "-i", AU, "-af", f"volume={os.environ.get('GAIN', '1.2')}dB,alimiter=limit=0.76:attack=2:release=60:level=false,aresample=48000", "-vf", "noise=alls=3:allf=t", "-c:v", "libx264", "-preset", "slow", "-crf", "17", "-pix_fmt", "yuv420p", "-color_primaries", "bt709", "-color_trc", "bt709", "-colorspace", "bt709", "-c:a", "aac", "-b:a", "256k", "-movflags", "+faststart", "-t", str(N/FPS), OUT], stdin=subprocess.PIPE)
    from concurrent.futures import ThreadPoolExecutor
    with ThreadPoolExecutor(4) as ex:
        for s in range(0, N, 16):
            for f in ex.map(frame, range(s, min(N, s+16))): p.stdin.write(f.tobytes())
    p.stdin.close(); sys.exit(p.wait())
