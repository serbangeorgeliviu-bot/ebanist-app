# Drumul celor șase module între case (metri; x pe perete, y spre cameră e negativ, z în sus). Caută traiectorii fără nicio atingere între module.
#   python moves.py            caută, verifică și scrie moves.json lângă fișier (scene.py îl citește)
import json, os, sys, numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); G, P = .36, .40   # 0,40 = 380 + ușa
SZ = {m: (G, P, 4*G) if m in ("M1", "M2") else (2*G, P, G) for m in ("M1", "M2", "M3", "M4", "M5", "M6")}
AT = {"libreria": dict(M1=(.98, 0), M5=(1.34, 0), M6=(1.34, .36), M3=(1.34, .72), M4=(1.34, 1.08), M2=(2.06, 0)), "tv": dict(M1=(.26, 0), M2=(.62, 0), M5=(.98, 0), M6=(1.70, 0), M3=(2.42, 0), M4=(2.42, .36)),
      "scrivania": dict(M1=(.17, 0), M5=(.53, 0), M3=(.53, .36), M6=(2.15, 0), M4=(2.15, .36), M2=(2.87, 0)), "ingresso": dict(M1=(.26, 0), M5=(.62, 0), M6=(1.34, 0), M2=(2.06, 0), M3=(2.42, 0), M4=(2.42, .36))}
AIR = dict(M1=(.56, .42), M2=(2.48, .42), M5=(1.34, .14), M6=(1.34, .70), M3=(1.34, 1.26), M4=(1.34, 1.82)); YA = -.75   # modulele plutesc, înainte să se desfacă în piese
ORDER = ["libreria", "tv", "scrivania", "ingresso", "aria"]; DUR = 30
def e(t): t = np.clip(t, 0, 1); return t*t*t*(t*(6*t-15)+10)
def path(p, f):   # p = [plecare, durată, cât iese în față, cât se ridică, x0, z0, y0, x1, z1, y1]
    a, d, L, h, x0, z0, y0, x1, z1, y1 = p; u = (np.asarray(f, float)-a)/d; m = e((u-.16)/.68); y = y0+(-L-y0)*e(u/.42); y = np.where(u > .58, -L+(y1+L)*e((u-.58)/.42), y)
    return np.stack([x0+(x1-x0)*m, y, z0+(z1-z0)*m+h*np.sin(np.pi*np.clip((u-.1)/.8, 0, 1))**2], -1)
def hits(ps, F):
    M = list(ps); X = {m: path(ps[m], F) for m in M}; bad = 0
    for i, a in enumerate(M):
        for b in M[i+1:]:
            o = np.ones(len(F), bool)
            for k in range(3): ka = X[a][:, k]-(SZ[a][k] if k == 1 else 0); kb = X[b][:, k]-(SZ[b][k] if k == 1 else 0); o &= np.minimum(ka+SZ[a][k], kb+SZ[b][k])-np.maximum(ka, kb) > .0008
            bad += int(o.sum())
    return bad
def ends(k): A, B = AT[ORDER[k]], AT.get(ORDER[k+1], AIR); y1 = 0 if ORDER[k+1] in AT else YA; return A, B, y1
if __name__ == "__main__":
    rng = np.random.default_rng(3); F = np.arange(0, DUR+.01, .5); FF = np.arange(0, DUR+.01, .1); out = []
    for k in range(4):
        A, B, y1 = ends(k); best = None
        def rnd(m): d = rng.uniform(17, 25); return [rng.uniform(0, DUR-d), d, rng.choice([.45, .87, 1.29, 1.7]), rng.choice([0, 0, .15, .4, .8]), *A[m], 0., *B[m], y1]
        for start in range(60):
            c = {m: rnd(m) for m in SZ}; h = hits(c, F)
            for it in range(500):
                if h == 0: break
                m = rng.choice(list(SZ)); n = dict(c); n[m] = rnd(m); q = hits(n, F)
                if q <= h: c, h = n, q
            if h == 0 and hits(c, FF) == 0:
                cost = sum(v[2]+.6*v[3] for v in c.values())
                if best is None or cost < best[0]: best = (cost, c)
                if start > 12: break
        assert best, ORDER[k]; out.append({m: [float(round(v, 4)) for v in best[1][m]] for m in SZ}); assert hits(out[-1], FF) == 0; print(ORDER[k], "->", ORDER[k+1], "atingeri: 0, cost", round(best[0], 2), flush=True)
    json.dump(out, open(f"{HERE}/moves.json", "w"))
