# Rabatarea: patul se rotește în jurul lui PIV, biroul e prins la A și rămâne orizontal (paralelogram). Metri; y = spre perete, z = sus.
#   python fold.py   → verifică la fiecare 0,25° că nimic nu se atinge
import math
PIV = (-.388, .50)                 # axul: la 388 mm de perete, 500 mm de la podea
S0, LEN = -.115, 1.970             # cutia patului: de unde începe față de ax și lungimea ei
NF, NB, NM = -.080, .098, .240     # fața exterioară, dosul cutiei, vârful pernelor
A = (-.42, .19)                    # prinderea biroului pe brațe (n, s), patul închis
DK = (-.62, -.10, .02, .06)        # blatul: n spate/față și grosimea față de A (y−A, z−A calculate mai jos)
DESK_Y = (DK[0]-A[0], DK[1]-A[0]); DESK_Z = (.02, .06)
ITEMS = {"laptop": (-.10, .15, .225), "cana": (-.13, -.03, .10), "caiet": (-.12, .10, .02)}   # y min, y max față de A, înălțimea peste blat
W_NICHE, W_BOX, W_DESK = 1.464, 1.460, 1.300; H_IN, P_CAB = 2.382, .450
def rot(n, s, a): c, k = math.cos(a), math.sin(a); return PIV[0]+n*c-s*k, PIV[1]+n*k+s*c
def desk(a): return rot(A[0], A[1], a)
def nface(y, z, a): c, k = math.cos(a), math.sin(a); dy, dz = y-PIV[0], z-PIV[1]; return dy*c+dz*k   # distanța semnată față de ax, pe normala patului
def check():
    m = {}
    def lo(k, v, a): m[k] = min(m.get(k, (1e9, 0)), (round(v*1000, 1), round(math.degrees(a), 1)))
    for i in range(361):
        a = math.radians(i*.25)
        for n in (NF, NB):
            for s in (S0, S0+LEN):
                y, z = rot(n, s, a); lo("pat–podea", z, a); lo("pat–perete (spate 8 mm)", -.008-y, a)
                if y > -P_CAB: lo("pat–tavanul nișei", H_IN-z, a); lo("pat–fundul nișei", z-.018, a)
        for s in (.05, .50): y, z = rot(NM, s, a); lo("perne–perete", -.008-y, a)
        for s in (.0, 1.80): y, z = rot(.20, s, a); lo("saltea–tavanul nișei", H_IN-z if y > -P_CAB else 1e6, a); lo("saltea–perete", -.008-y, a)
        dy, dz = desk(a); lo("birou–podea", dz-.02, a); lo("birou–perete", -.008-(dy+DESK_Y[1]), a)
        for y in DESK_Y:
            for z in DESK_Z: lo("birou–fața patului", NF-nface(dy+y, dz+z, a), a)
        for k, (y0, y1, h) in ITEMS.items():
            for y in (y0, y1): lo(k+"–fața patului", NF-nface(dy+y, dz+.06+h, a), a)
    m["lateral: pat în nișă"] = (round((W_NICHE-W_BOX)*500, 1), "-"); m["lateral: birou în nișă"] = (round((W_NICHE-W_DESK)*500, 1), "-"); return m
if __name__ == "__main__":
    r = check(); bad = [k for k, v in r.items() if v[0] < 1]
    for k, v in r.items(): print(f"{k:32s} minim {v[0]:7.1f} mm  la {v[1]}°")
    print("ABATERI:", bad or "niciuna"); raise SystemExit(bool(bad))
