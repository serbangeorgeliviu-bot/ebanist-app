# Masa de 6 care devine de 12: două foi prinse la capăt, ca o carte. Metri; y = spre perete (0 = peretele, minus = în cameră), z = sus.
# Pasul 1: pachetul coboară pliat (a: 0 → 90°). Pasul 2: foaia B se întoarce peste capăt (p: 0 → 180°). Mecanismul e desen, nu funcție Ebanist.
#   python fold.py   → verifică la fiecare 0,25° că nimic nu se atinge
import math, os, sys
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "ep04-hidden-table"))
import importlib.util as _u
_s = _u.spec_from_file_location("fold04", os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "ep04-hidden-table", "fold.py")); K4 = _u.module_from_spec(_s); _s.loader.exec_module(K4)
PIV = (-.460, .720)                 # axul: muchia de jos a feței dinspre cameră, masa ridicată
L, W, T = 1.800, .780, .027         # o foaie, din proiectul Ebanist
NX0, NX1 = 1.270, 2.130; CX = (NX0+NX1)/2   # nișa
CEIL, ROOM_D, ROOM_W = 2.640, 5.300, 3.400
H_IN, P_NIS, P_FIX, FIXH = 2.602, .360, .378, .702
S_LEG, LEG = 1.740, .706            # piciorul foii A (rama tabloului), ca în EP04
S2, BAR = .060, .022; LEG2 = PIV[1]+T/2-.002   # picioarele foii B: pe canturi, axul la 60 mm de capătul liber, în grosimea foii
CH_W, PITCH, STORE = K4.CH_W, K4.PITCH, K4.STORE
CH_Y = [-.75, -1.34, -1.93, -2.55, -3.14, -3.73]; CH_X = {-1: CX-W/2-.18, 1: CX+W/2+.18}
def rot(n, s, a): c, k = math.cos(a), math.sin(a); return PIV[0]+n*c-s*k, PIV[1]+n*k+s*c
def leafB(n, s, p):                 # foaia B, în coordonatele foii A: axul balamalei = linia dintre foi, la capăt
    dn, ds = n-T, s-L; c, k = math.cos(p), math.sin(p); return T+dn*c-ds*k, L+dn*k+ds*c
def legang(p): return math.radians(90)*max(0, min(1, (math.degrees(p)-100)/70))
def legB(d, a, p):                  # punct pe piciorul foii B, la distanța d de ax; pliat, piciorul stă în grosimea foii, spre balama
    q = legang(p); return rot(*leafB(1.5*T+d*math.sin(q), S2+d*math.cos(q), p), a)
def check():
    m = {}
    def lo(k, v, a="-"): m[k] = min(m.get(k, (1e9, 0)), (round(v*1000, 1), a))
    N = 90
    for i in range(361):            # pasul 1
        a = math.radians(i*.25); t = f"{i*.25}° coborâre"
        for n in (-.022, 2*T):
            for j in range(N+1):
                y, z = rot(n, L*j/N, a); lo("pachet–tavan", CEIL-z, t); lo("pachet–podea", z, t)
                if n > 0: lo("pachet–corpul nișei", -P_NIS-y, t)
                if n > 0 and z < FIXH: lo("pachet–panoul fix", -P_FIX-y, t)
        y, z = rot(-.012, S_LEG, a); lo("piciorul A–podea", z-LEG, t)
        for d in (.05, LEG):
            zz = z-d; dy, dz = y-PIV[0], zz-PIV[1]; n_, s_ = dy*math.cos(a)+dz*math.sin(a), -dy*math.sin(a)+dz*math.cos(a)
            if 0 <= s_ <= L: lo("piciorul A–fața foii", -.001-(n_+.010*math.cos(a)), t)
    for i in range(721):            # pasul 2
        p = math.radians(i*.25); t = f"{i*.25}° întoarcere"; a = math.pi/2
        for n in (T, 2*T):
            for j in range(N+1):
                nA, sA = leafB(n, L*j/N, p); y, z = rot(nA, sA, a)
                lo("foaia B–tavan", CEIL-z, t); lo("foaia B–podea", z, t); lo("foaia B–peretele din fund", ROOM_D+y, t)
                if sA < L-1e-6: assert nA > T-1e-9, "foaia B intră în foaia A"
                if z > PIV[1]+2*T+.001: lo("foaia B–corpul nișei", -P_NIS-y, t)   # foaia e mai îngustă decât nișa: vecinii de 450 sunt în lateral
        for j in range(21):
            y, z = legB(LEG2*j/20, a, p); lo("picioarele B–podea", z, t); lo("picioarele B–tavan", CEIL-z-BAR/2, t)
    a, p = math.pi/2, math.pi; f = lambda n, s: rot(*leafB(n, s, p), a)
    assert abs(f(T, L)[1]-rot(T, L, a)[1]) < 1e-6 and abs(f(T, 0)[1]-rot(T, 0, a)[1]) < 1e-6, "treaptă la îmbinare"   # același nivel
    lo("trecere la capătul mesei", ROOM_D+f(T, 0)[0]); lo("lateral: foaia cu picioare în nișă", (NX1-NX0-W-2*(BAR+.002))/2); lo("pachet–tavanul nișei", H_IN-PIV[1]-L)
    lo("scaun–scaun, la masă", min(CH_Y[j]-CH_Y[j+1] for j in range(5))-CH_W); yA = PIV[0]-S_LEG+.012; yB = legB(0, a, p)[0]
    lo("scaunul 3–piciorul A", CH_Y[2]-CH_W/2-yA); lo("scaunul 4–piciorul A", (yA-.024)-(CH_Y[3]+CH_W/2)); lo("scaunul 6–piciorul B", CH_Y[5]-CH_W/2-(yB+BAR/2)); lo("primul scaun–mobilă", -.470-(CH_Y[0]+CH_W/2))
    z_ = K4.zp(1)+K4.B2*math.cos(K4.TB)+.03; lo("șezut–fața de jos a mesei", PIV[1]-.014-z_); lo("spătar–perete lateral", CH_X[-1]-K4.A2_*math.sin(K4.TA)-.02)
    lo("scaune pliate–raftul de sus", 1.100-STORE[2]-K4.B1-K4.A2_); lo("scaune pliate–lateral", (.614-CH_W)/2); lo("scaune pliate–ușa", .450+STORE[1]-.028); lo("scaune pliate–spatele", -(STORE[1]+5*PITCH+.011)-.018)
    return m
if __name__ == "__main__":
    r = check(); bad = [k for k, v in r.items() if v[0] < 1]
    for k, v in r.items(): print(f"{k:36s} minim {v[0]:7.1f} mm  la {v[1]}")
    print("ABATERI:", bad or "niciuna"); raise SystemExit(bool(bad))
