# Masa, piciorul și scaunele pliante. Metri; y = spre perete (0 = peretele, minus = în cameră), z = sus. Mecanismul e desen, nu funcție Ebanist.
#   python fold.py   → verifică la fiecare 0,25° că nimic nu se atinge
import math
PIV = (-.460, .720)                 # axul: muchia de jos a feței dinspre cameră, masa ridicată
L, W, T = 1.800, .800, .040         # blatul din proiectul Ebanist (C1 Tavolo), prins la 720 mm
X0 = 1.300                          # nișa 1270–2130, masa 1300–2100
S_LEG, LEG = 1.740, .706            # piciorul: axul pe blat și lungimea; atârnă vertical pe toată cursa
H_IN, P_NIS, P_FIX, FIXH = 2.602, .400, .418, .702
CH_W, PITCH = .430, .060; CH_Y = [-.75, -1.34, -1.93]; CH_X = {-1: X0-.18, 1: X0+W+.18}   # axul scaunelor, stânga și dreapta
A1, A2_, B1, B2 = .300, .600, .339, .193; TA, TB = math.radians(24), math.radians(36)
STORE = (.325, -.415, .018)         # primul scaun din dulapul A1; următoarele la 60 mm în spate
def rot(n, s, a): c, k = math.cos(a), math.sin(a); return PIV[0]+n*c-s*k, PIV[1]+n*k+s*c
def zp(o): return max(A1*math.cos(TA*o), B1*math.cos(TB*o))
def check():
    m = {}
    def lo(k, v, a=0): m[k] = min(m.get(k, (1e9, 0)), (round(v*1000, 1), round(math.degrees(a), 1)))
    for i in range(361):
        a = math.radians(i*.25)
        for n in (-.022, T):
            for s in (0, L):
                y, z = rot(n, s, a); lo("masa–tavanul camerei", 2.640-z, a); lo("masa–podea", z, a)
                if n > 0: lo("masa–corpul nișei (400)", -P_NIS-y, a)
                if n > 0 and z < FIXH: lo("masa–panoul fix", -P_FIX-y, a)
        y, z = rot(-.012, S_LEG, a); lo("piciorul–podea", z-LEG, a)
        for d in (.05, LEG):        # piciorul atârnă: distanța lui față de fața blatului, pe normală
            zz = z-d; dy, dz = y-PIV[0], zz-PIV[1]; n_, s_ = dy*math.cos(a)+dz*math.sin(a), -dy*math.sin(a)+dz*math.cos(a)
            if 0 <= s_ <= L: lo("piciorul–fața blatului", -.001-(n_+.010*math.cos(a)), a)
    m["lateral: masa în nișă"] = (round((.860-W)*500, 1), "-"); m["masa–tavanul nișei"] = (round((H_IN-PIV[1]-L)*1000, 1), "-")
    lo("scaune pliate–raftul de sus", 1.100-STORE[2]-B1-A2_); lo("scaune pliate–lateral", (.614-CH_W)/2); lo("scaune pliate–ușa", -(-.450)-(-STORE[1]+.028)); lo("scaune pliate–spatele", -(STORE[1]+5*PITCH+.011)-.018); lo("scaun–scaun, pliate", PITCH-.039)
    lo("scaun–scaun, la masă", CH_Y[0]-CH_Y[1]-CH_W); lo("ultimul scaun–picior", CH_Y[2]-CH_W/2-(PIV[0]-S_LEG+.012)); lo("primul scaun–mobilă", -.470-(CH_Y[0]+CH_W/2))
    z_ = zp(1)+B2*math.cos(TB)+.03; lo("șezut–fața de jos a mesei", PIV[1]-.014-z_); lo("spătar–marginea mesei", .18+(PIV[1]-zp(1))*math.tan(TA)-.012); lo("spătar–perete", CH_X[-1]-A2_*math.sin(TA)-.02)
    return m
if __name__ == "__main__":
    r = check(); bad = [k for k, v in r.items() if v[0] < 1]
    for k, v in r.items(): print(f"{k:32s} minim {v[0]:7.1f} mm  la {v[1]}°")
    print("ABATERI:", bad or "niciuna"); raise SystemExit(bool(bad))
