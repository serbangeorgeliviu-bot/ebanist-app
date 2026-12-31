# Planșa mișcării, desenată din cotele din fold.py:  python plansa.py <ieșire.svg>
import math, sys, fold as K
S = 74; o = []; A = o.append
P = lambda y, z, ox, oy: (ox+(K.ROOM_D+y)*S, oy-z*S)
def poly(pts, ox, oy, fill, st="none"): A(f'<polygon points="{" ".join("%.1f,%.1f" % P(y, z, ox, oy) for y, z in pts)}" fill="{fill}" stroke="{st}"/>')
def rect(y0, z0, y1, z1, ox, oy, fill, st="none"): poly([(y0, z0), (y1, z0), (y1, z1), (y0, z1)], ox, oy, fill, st)
def leaf(q, ox, oy, col): poly([q(0), q(1), q(2), q(3)], ox, oy, col, "#3a2614")
def step(i, ad, pd, title, chairs):
    ox, oy = 50+(i % 2)*455, 330+(i//2)*285; a, p = math.radians(ad), math.radians(pd)
    A(f'<text x="{ox}" y="{oy-K.CEIL*S-14}" font-size="17" font-weight="700" fill="#1d1d1b">{title}</text>')
    rect(-K.ROOM_D, 0, 0, K.CEIL, ox, oy, "#f4f1ea", "#8a857a"); rect(-.45, 0, 0, 2.62, ox, oy, "#e2d3b8"); rect(-K.P_NIS, .72, 0, K.H_IN, ox, oy, "#cdb88f")
    for y in K.CH_Y[:chairs]:
        x, z0 = P(y, 0, ox, oy); w = K.CH_W*S/2; A(f'<path d="M{x-w:.1f} {z0} V{z0-.9*S:.1f} H{x+w:.1f} V{z0} M{x-w:.1f} {z0-.45*S:.1f} H{x+w:.1f}" fill="none" stroke="#b0693f" stroke-width="2"/>')
    if 0 < pd < 180 or pd == 90:
        pts = [K.rot(*K.leafB(2*K.T, 0, math.radians(k)), a) for k in range(0, 181, 5)]; A('<polyline fill="none" stroke="#1f6b4f" stroke-dasharray="5 5" stroke-width="1.6" points="'+" ".join("%.1f,%.1f" % P(y, z, ox, oy) for y, z in pts)+'"/>')
    leaf(lambda k: K.rot((0, 0, K.T, K.T)[k], (0, K.L, K.L, 0)[k], a), ox, oy, "#8a5a2b")
    leaf(lambda k: K.rot(*K.leafB((K.T, K.T, 2*K.T, 2*K.T)[k], (0, K.L, K.L, 0)[k], p), a), ox, oy, "#1f6b4f")
    y, z = K.rot(-.012, K.S_LEG, a); (x0, y0), (x1, y1) = P(y, z, ox, oy), P(y, z-K.LEG, ox, oy); A(f'<line x1="{x0:.1f}" y1="{y0:.1f}" x2="{x1:.1f}" y2="{y1:.1f}" stroke="#111" stroke-width="3"/>')
    (x0, y0), (x1, y1) = (P(*K.legB(d, a, p), ox, oy) for d in (0, K.LEG2)); A(f'<line x1="{x0:.1f}" y1="{y0:.1f}" x2="{x1:.1f}" y2="{y1:.1f}" stroke="#111" stroke-width="3"/>')
    return ox, oy
def note(x, y, t, an="middle"): A(f'<text x="{x:.0f}" y="{y:.0f}" font-size="14" text-anchor="{an}" fill="#444">{t}</text>')
A('<text x="50" y="44" font-size="25" font-weight="800" fill="#1d1d1b">Masa de 6 care devine de 12</text>'); note(50, 70, "Vedere din lateral, la scară. Camera: 3400 × 5300, tavan 2640 mm. Peretele cu mobila e în dreapta.", "start"); note(50, 90, "Maro = foaia de jos. Verde = foaia a doua.", "start")
r = K.check()
ox, oy = step(0, 0, 0, "1. În perete", 0); note(ox+2.2*S, oy-1.3*S, "2 foi × 27 mm")
ox, oy = step(1, 90, 0, "2. Coboară: 6 locuri", 3)
ox, oy = step(2, 90, 90, "3. Foaia se întoarce", 0); note(ox+3.85*S, oy-1.25*S, "rezervă la tavan"); note(ox+3.85*S, oy-1.02*S, f"{math.floor(r['foaia B–tavan'][0])} mm")
ox, oy = step(3, 90, 180, "4. Deschisă: 12 locuri", 6); x = P(-2.26, 0, ox, oy)[0]; note(x, oy-1.15*S, "3600 × 780"); note(ox+.62*S, oy-1.15*S, "1240 liber")
open(sys.argv[1], "w").write(f'<svg xmlns="http://www.w3.org/2000/svg" width="945" height="655" font-family="Inter, Arial, sans-serif"><rect width="100%" height="100%" fill="#fff"/>{"".join(o)}</svg>')
