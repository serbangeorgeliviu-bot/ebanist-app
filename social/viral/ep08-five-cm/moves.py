# Drumul dulapului: întreg (se lovește de toc), apoi cele două module (culcate prin ușă, ridicate în cameră). Metri, x / y / z în Blender, peretele cu ușa la x = 0…WT.
# Verificarea: python moves.py <geo/>  →  numai loviturile voite ale corpului întreg ating tocul; modulele nu ating nimic, nici tavanul.
import math, sys, json
WT = .12; DW, DH = .80, 2.10; DY = -1.55; ZC = 2.64; XR = 4.72   # peretele, lumina ușii, marginea din față a golului, tavanul, peretele din dreapta
LANE = -.85; H, P = 2.15, .622; HIT = -.002                      # spatele dulapului pe drum; înălțimea, adâncimea cu tot cu uși
def ease(t): t = max(0, min(1, t)); return t*t*(3-2*t)
def track(K, f):
    for (a, p), (b, q) in zip(K, K[1:]):
        if f <= b: return p+(q-p)*ease((f-a)/(b-a)) if f >= a else p
    return K[-1][1]
# x = colțul din dreapta-jos (axa de basculare), r = grade, y = spatele
def whole(f):   # două încercări: lovitură la 24 și la 48, apoi stă lipit și se retrage
    if f <= 24: x = -.62+(.62+HIT)*(f/24)**1.7
    elif f <= 32: x = HIT-.11*ease((f-24)/8)
    elif f <= 40: x = HIT-.11
    elif f <= 48: x = HIT-.11+.11*((f-40)/8)**1.7
    elif f <= 54: x = HIT-.05*math.sin(math.pi*(f-48)/6)
    else: x = track([(110, HIT), (140, -2.20)], f)
    return x, LANE, 0
SPLIT = 160
M = {"M2": {"x": [(SPLIT, -2.20), (196, -2.20), (236, 1.90), (256, 1.90), (270, 3.02)], "r": [(176, 0), (194, 90), (238, 90), (256, 0)], "y": [(256, LANE), (270, 0)]},
     "M1": {"x": [(SPLIT, -3.40), (168, -3.62), (210, -3.62), (226, -2.20), (254, -2.20), (294, 1.82)], "r": [(226, 0), (244, 90), (294, 90), (310, 0)], "y": [(310, LANE), (322, 0)]}}
def mod(n, f): k = M[n]; return track(k["x"], f), track(k["y"], f), track(k["r"], f)
def poly(p, L):   # conturul în planul x–z; axa = colțul din dreapta-jos
    x, _, r = p; a = math.radians(r); c, s = math.cos(a), math.sin(a)
    return [(x+u*c+v*s, -u*s+v*c) for u, v in ((0, 0), (0, H), (-L, H), (-L, 0))]
def hit(A, B):   # suprapunerea a două contururi convexe (0 = separate)
    best = 9
    for Q in (A, B):
        for (x0, z0), (x1, z1) in zip(Q, Q[1:]+Q[:1]):
            n = (z1-z0, x0-x1); l = math.hypot(*n) or 1; a = [(x*n[0]+z*n[1])/l for x, z in A]; b = [(x*n[0]+z*n[1])/l for x, z in B]; best = min(best, min(max(a), max(b))-max(min(a), min(b)))
    return max(0, best)
def rect(x0, z0, x1, z1): return [(x0, z0), (x0, z1), (x1, z1), (x1, z0)]
if __name__ == "__main__":
    for k, L in (("intero", 2.4), ("diviso", 2.4)):
        B = json.load(open(f"{sys.argv[1]}/{k}.json"))["boxes"]; d = [(max(q[a+"1"] for q in B)-min(q[a+"0"] for q in B))/1e3 for a in "xyz"]; assert abs(d[0]-L) < 1e-6 and abs(d[1]-H) < 1e-6 and d[2] <= P, d
    bad = {}
    def chk(n, f, A, y, solids):
        for s, R, y0, y1 in solids:
            o = min(hit(A, R), min(y, y1)-max(y-P, y0))
            if o > .001: k = bad.setdefault((n, s), [f, f, 0]); k[1] = f; k[2] = max(k[2], round(o*1e3))
    W = [("tocul de sus", rect(0, DH, WT, ZC), -9, 9), ("peretele din spate", rect(0, 0, WT, DH), DY+DW, 9), ("montantul din față", rect(0, 0, WT, DH), -9, DY), ("tavan", rect(-9, ZC, 9, 9), -9, 9), ("podea", rect(-9, -1, 9, 0), -9, 9), ("dreapta", rect(XR, 0, 9, 9), -9, 9)]
    top = 0
    for i in range(0, 5000):
        f = i/10
        if f < SPLIT: p = whole(f); chk("întreg", f, poly(p, 2.4), p[1], W); assert p[0] <= 0
        else:
            q = {n: mod(n, f) for n in M}
            for n, p in q.items(): A = poly(p, 1.2); top = max(top, max(z for _, z in A)); chk(n, f, A, p[1], W)
            chk("M1", f, poly(q["M1"], 1.2), q["M1"][1], [("M2", poly(q["M2"], 1.2), q["M2"][1]-P, q["M2"][1])])
    for k, v in bad.items(): print("ATINGE", *k, "cadre", v[0], "–", v[1], v[2], "mm")
    print("dulapul e mai înalt decât golul cu", round((H-DH)*1e3), "mm; modulul la ridicare urcă la", round(top*1e3), "mm, tavanul e la", round(ZC*1e3)); sys.exit(bool(bad))
