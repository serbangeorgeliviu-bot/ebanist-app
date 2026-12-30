# Drumul pisicii: săriturile de pe o treaptă pe alta (metri, x / y / z în Blender, perete la y = 0). Verificarea: python hops.py <gatto.json> → pisica nu trece prin nicio piesă.
import math, sys, json
H = .34; HW, HD = .105, .165   # înălțimea, jumătate din lățime și din adâncime
BOX = (2.30, -1.50); FL = (1.62, -1.38, 0); CUSH = .055
P = {"floor": FL, "M1": (.72, -.21, .48), "M2": (1.40, -.21, .84), "M3": (1.90, -.21, 1.20), "M4": (2.40, -.21, 1.56), "M5": (1.57, -.24, 1.798+CUSH), "box": (*BOX, .072)}
# (început, sfârșit, de la, la, cât iese în față, cât urcă peste)
HOPS = [(102, 116, "floor", "M1", 0, .22), (120, 131, "M1", "M2", -.45, .16), (135, 146, "M2", "M3", -.45, .16), (150, 161, "M3", "M4", -.45, .16), (166, 184, "M4", "M5", -.80, .02),
        (318, 333, "M5", "M2", -.85, .05), (337, 350, "M2", "floor", -.60, .22), (366, 379, "floor", "box", 0, .34), (480, 493, "box", "floor", 0, .34)]
def ease(t): t = max(0, min(1, t)); return t*t*(3-2*t)
def pos(h, f):
    a, z, p, q, bow, up = h; u = (f-a)/(z-a); p, q = P[p], P[q]; s = ease(u); sx = ease(u/.72) if h[3] == "M5" else ease((u-.22)/.78) if h[2] == "M5" else s
    return p[0]+(q[0]-p[0])*sx, p[1]+(q[1]-p[1])*s+bow*math.sin(math.pi*u)**.8, p[2]+(q[2]-p[2])*sx+up*math.sin(math.pi*u)
def at(f):   # (poziția, săritura în curs sau None)
    c = P["floor"]
    for h in HOPS:
        if f < h[0]: return c, None
        if f <= h[1]: return pos(h, f), h
        c = P[h[3]]
    return c, None
if __name__ == "__main__":
    B = [((q["x0"]/1e3, -q["z1"]/1e3, q["y0"]/1e3), (q["x1"]/1e3, -q["z0"]/1e3, q["y1"]/1e3), q["rmMod"]+" "+q["rmRole"]) for q in json.load(open(sys.argv[1]))["boxes"]]; bad = {}
    for k in range(0, 5000):
        (x, y, z), h = at(k/10); lo, hi = (x-HW, y-HD, z), (x+HW, y+HD, z+H)
        for a, b, n in B:
            d = min(min(hi[i], b[i])-max(lo[i], a[i]) for i in range(3))
            if d > .002: bad.setdefault((h and h[2:4], n), []).append((k/10, round(d*1e3)))
    for k, v in bad.items(): print("ATINGE", k, v[0], v[-1], "max", max(d for _, d in v), "mm")
    print("atingeri:", len(bad)); sys.exit(bool(bad))
