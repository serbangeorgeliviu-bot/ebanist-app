# Scena Cycles a clipului „E le sedie?”: cele 52 de panouri vin 1:1 din modelul Ebanist (export.cjs), cursa mesei și scaunele din fold.py, decorul din Poly Haven (CC0) și forme desenate aici.
#   python scene.py <geo> <assets> <out> frames 0,60,120 [w h spp]   |   range a b pas w h spp   |   still <cadru> <fișier> w h spp
import bpy, json, sys, os, math, random, glob
from mathutils import Vector, Matrix
GEO, AST, OUT, MODE = sys.argv[1:5]; REST = sys.argv[5:]
os.makedirs(OUT, exist_ok=True); FPS, N = 30, 528; random.seed(7)
bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene; C = sc.collection
ACC = (0.72, 0.17, 0.055)
def lin(h): return tuple(((c/255+.055)/1.055)**2.4 if c/255 > .04045 else c/255/12.92 for c in bytes.fromhex(h))
def ease(t): t = max(0, min(1, t)); return t*t*(3-2*t)
def out(t): t = max(0, min(1, t)); return 1-(1-t)**3
# ---------- materiale ----------
def img(p, cs="sRGB"):
    i = bpy.data.images.load(p, check_existing=True); i.colorspace_settings.name = cs; return i
XRAY = []   # noduri Value animate
def wood(name, tex, gamma=1.0, sat=1.0, tint=None, scale=1.0, rough=.42, xray=False):
    m = bpy.data.materials.new(name); m.use_nodes = True; n, l = m.node_tree.nodes, m.node_tree.links; b = n["Principled BSDF"]
    uv = n.new("ShaderNodeUVMap"); uv.uv_map = "UVMap"; mp = n.new("ShaderNodeMapping"); mp.inputs["Scale"].default_value = (scale, scale, 1); mp.inputs["Rotation"].default_value = (0, 0, math.pi/2 if tex.startswith("oak") else 0); l.new(uv.outputs[0], mp.inputs[0])
    d = n.new("ShaderNodeTexImage"); d.image = img(f"{AST}/t/{tex}_Diffuse.jpg"); l.new(mp.outputs[0], d.inputs[0]); c = d.outputs[0]
    g = n.new("ShaderNodeGamma"); g.inputs[1].default_value = gamma; l.new(c, g.inputs[0]); h = n.new("ShaderNodeHueSaturation"); h.inputs["Saturation"].default_value = sat; l.new(g.outputs[0], h.inputs["Color"]); c = h.outputs[0]
    if tint:
        x = n.new("ShaderNodeMix"); x.data_type = "RGBA"; x.blend_type = "MULTIPLY"; x.inputs[0].default_value = 1; l.new(c, x.inputs[6]); x.inputs[7].default_value = (*tint, 1); c = x.outputs[2]
    l.new(c, b.inputs["Base Color"]); b.inputs["Roughness"].default_value = rough
    if xray: add_xray(m, b)
    return m
def add_xray(m, b, edge=.35):
    n, l = m.node_tree.nodes, m.node_tree.links; o = n["Material Output"]; v = n.new("ShaderNodeValue"); v.outputs[0].default_value = 0; XRAY.append(v.outputs[0])
    tr = n.new("ShaderNodeBsdfTransparent"); tr.inputs[0].default_value = (.985, .99, 1, 1); em = n.new("ShaderNodeEmission"); em.inputs[0].default_value = (.55, .75, 1, 1); em.inputs[1].default_value = .5
    lw = n.new("ShaderNodeLayerWeight"); lw.inputs[0].default_value = edge; mu = n.new("ShaderNodeMath"); mu.operation = "MULTIPLY"; mu.inputs[1].default_value = .13; l.new(lw.outputs[1], mu.inputs[0])
    gl = n.new("ShaderNodeMixShader"); l.new(mu.outputs[0], gl.inputs[0]); l.new(tr.outputs[0], gl.inputs[1]); l.new(em.outputs[0], gl.inputs[2])
    mx = n.new("ShaderNodeMixShader"); l.new(v.outputs[0], mx.inputs[0]); l.new(b.outputs[0], mx.inputs[1]); l.new(gl.outputs[0], mx.inputs[2]); l.new(mx.outputs[0], o.inputs[0])
def flat(name, col, rough=.6, metal=0, em=0, xray=False):
    m = bpy.data.materials.new(name); m.use_nodes = True; b = m.node_tree.nodes["Principled BSDF"]; b.inputs["Base Color"].default_value = (*col, 1); b.inputs["Roughness"].default_value = rough; b.inputs["Metallic"].default_value = metal
    if em: b.inputs["Emission Color"].default_value = (*col, 1); b.inputs["Emission Strength"].default_value = em
    if xray: add_xray(m, b)
    return m
NUTW = wood("stejarPlin", "oak_veneer_01", .82, .72, (1, .95, .87), .9, .45)   # corpurile din margini nu intră în radiografie
NUT = wood("stejar", "oak_veneer_01", .82, .72, (1, .95, .87), .9, .45, True); TOPM = wood("blat", "oak_veneer_01", 1.0, .8, (.95, .86, .74), .8, .36)
FLOOR = wood("podea", "herringbone_parquet", 1.0, .75, (.95, .9, .85), .55, .3)
WALL = flat("perete", lin("bfb9ae"), .9); CEIL = flat("tavan", lin("d4d3d0"), .9)
LED = flat("led", (1, .56, .24), em=14); WIRE = flat("sarma", (.95, .16, .025), em=1.3); BRASS = flat("alama", (.95, .5, .15), .25, 1, 1.2); BLACK = flat("negru", (.012, .012, .013), .35)
# ---------- geometrie ----------
def uvbox(me, axis, k=1.0):
    uv = me.uv_layers.new(name="UVMap").data; ox, oy = random.random()*3, random.random()*3; V = me.vertices
    for p in me.polygons:
        nx = max(range(3), key=lambda i: abs(p.normal[i])); ax = [i for i in range(3) if i != nx]; u = axis if axis in ax else ax[0]; v = [i for i in ax if i != u][0]
        for li in p.loop_indices: co = V[me.loops[li].vertex_index].co; uv[li].uv = (co[u]*k+ox, co[v]*k+oy)
def add(name, me, mat, loc=(0, 0, 0), bevel=0):
    me.materials.append(mat); o = bpy.data.objects.new(name, me); o.location = loc; C.objects.link(o)
    if bevel: b = o.modifiers.new("b", "BEVEL"); b.width = bevel; b.segments = 2; b.limit_method = "ANGLE"
    return o
def box(name, lo, hi, mat, bevel=.0008, grain=None):
    c = [(a+b)/2 for a, b in zip(lo, hi)]; s = [(b-a)/2 for a, b in zip(lo, hi)]
    v = [(x*s[0], y*s[1], z*s[2]) for x in (-1, 1) for y in (-1, 1) for z in (-1, 1)]
    f = [(0, 1, 3, 2), (4, 6, 7, 5), (0, 4, 5, 1), (2, 3, 7, 6), (0, 2, 6, 4), (1, 5, 7, 3)]
    me = bpy.data.meshes.new(name); me.from_pydata(v, [], f); me.update(); uvbox(me, grain if grain is not None else max(range(3), key=lambda i: s[i])); return add(name, me, mat, c, bevel)
def fluted(name, lo, hi, mat, pitch, r):
    # ușa rigată: profilul semicilindrilor din aplicație (pas, rază), extrudat pe înălțime; fața e spre -y
    w, zc = hi[0]-lo[0], (hi[2]-lo[2])/2; n = max(1, int(w/pitch)); pad = (w-n*pitch)/2; yf, yb = -(hi[1]-lo[1])/2, (hi[1]-lo[1])/2
    pts = [(-w/2, yf)]
    for i in range(n):
        cx = -w/2+pad+(i+.5)*pitch
        for k in range(9): a = math.pi*k/8; pts.append((cx-r*math.cos(a), yf-(.9*r*math.sin(a))))
    pts += [(w/2, yf), (w/2, yb), (-w/2, yb)]; q = len(pts)
    v = [(x, y, -zc) for x, y in pts]+[(x, y, zc) for x, y in pts]; f = [(i, (i+1) % q, (i+1) % q+q, i+q) for i in range(q)]+[tuple(range(q))[::-1], tuple(range(q, 2*q))]
    me = bpy.data.meshes.new(name); me.from_pydata(v, [], f); me.update(); uvbox(me, 2)
    return add(name, me, mat, [(a+b)/2 for a, b in zip(lo, hi)])
def wire(name, dims, r=.0022):
    cu = bpy.data.curves.new(name, "CURVE"); cu.dimensions = "3D"; cu.bevel_depth = r; cu.bevel_resolution = 0; s = [d/2 for d in dims]
    for ax in range(3):
        a, b = [i for i in range(3) if i != ax]
        for p in (-1, 1):
            for q in (-1, 1):
                sp = cu.splines.new("POLY"); sp.points.add(1)
                for j, e in enumerate((-1, 1)): c = [0, 0, 0]; c[ax] = e*s[ax]; c[a] = p*s[a]; c[b] = q*s[b]; sp.points[j].co = (*c, 1)
    cu.materials.append(WIRE); o = bpy.data.objects.new(name, cu); C.objects.link(o); o.visible_diffuse = o.visible_glossy = o.visible_shadow = False; return o
def key(o, f, **k):
    for a, v in k.items(): setattr(o, a, v); o.keyframe_insert(a, frame=f)
def show(o, a, b=None):
    for f, h in ((-1, True), (a, False)) + (((b, True),) if b else ()): o.hide_render = h; o.keyframe_insert("hide_render", frame=f)

sys.path.insert(0, os.path.dirname(os.path.abspath(sys.argv[0]))); import fold as K
wallG, tableG = (json.load(open(f"{GEO}/{k}.json")) for k in ("wall", "table"))
# ---------- timpi ----------
XR = (228, 268); TT = 177; DOWN = (300, 337); UP = (484, 507); PLT = 344; PLB = 470; DOOR = (392, 412, 496, 509); CHO, CHB = 408, 468; EX = 509; CX = K.X0+K.W/2
def ang(f): return 90*(ease((f-DOWN[0])/(DOWN[1]-DOWN[0]))**1.25 if f < 420 else 1-ease((f-UP[0])/(UP[1]-UP[0])))
def empty(n, loc=(0, 0, 0), parent=None):
    e = bpy.data.objects.new(n, None); C.objects.link(e); e.location = loc
    if parent: e.parent = parent
    return e
def hang(o, p): o.parent = p; return o
EV = []; ROOTS = []   # ROOTS: decorul care pleacă la sfârșit odată cu panourile
def leave(o, c, off, i=0, rot=(0, 0, 0), r0=(0, 0, 0)):   # la sfârșit totul pleacă în lateral, pe lângă cameră, și garsoniera rămâne goală, ca în cadrul 0
    sg = (1 if i % 2 else -1) if abs(c[0]-CX) < .06 else 1 if c[0] > CX else -1; off = (sg*(4.4 if sg > 0 else 4.0), -1.5-.5*(i % 3), off[2]*.3); a = EX+i % 4
    for f in range(a, N): u = ((f-a)/(N-1-a))**1.9; key(o, f, location=c+Vector(off)*u, rotation_euler=[p+q*u for p, q in zip(r0, rot)])
HG = empty("balamale", (.002, -.468, 0))   # ușa dulapului cu scaune
for f in range(DOOR[0]-1, DOOR[3]+2):
    if DOOR[1]+1 < f < DOOR[2]-1: continue
    u = ease((f-DOOR[0])/(DOOR[1]-DOOR[0])) if f < 450 else 1-ease((f-DOOR[2])/(DOOR[3]-DOOR[2])); key(HG, f, rotation_euler=(0, 0, -math.radians(87)*u), location=(.002+.012*u, -.468, 0))
# ---------- montajul ----------
def conv(q): return (q["x0"]/1000, -q["z1"]/1000, q["y0"]/1000), (q["x1"]/1000, -q["z0"]/1000, q["y1"]/1000)
ORD = ["A3 Nicchia tavolo", "A2 Libreria", "A4 Dispensa", "A1 Sedie", "A5 Armadio"]; RO = {"schienale": 0, "fianco": 1, "base": 2, "cielo": 3, "ripiano": 4, "frontale": 5}
P = [dict(q, i=i) for i, q in enumerate(wallG["boxes"])]; assert len(P) == 51 == wallG["info"]["panelPieces"] and tableG["info"]["panelPieces"] == 1
carc = sorted([q for q in P if q["rmRole"] != "frontale"], key=lambda q: (ORD.index(q["rmMod"]), RO[q["rmRole"]], q["y0"])); doors = sorted([q for q in P if q["rmRole"] == "frontale"], key=lambda q: (abs((q["x0"]+q["x1"])/2000-CX), q["x0"]))
T0, T1 = 11, 112; land = [round((T0+(T1-T0)*(k/(len(carc)-1))**.8)/3.75)*3.75 for k in range(len(carc))]
for j, (q, t) in enumerate(list(zip(carc, land))+list(zip(doors, [120, 150, 157.5]))):
    lo, hi = conv(q); c = Vector([(a+b)/2 for a, b in zip(lo, hi)]); d = [b-a for a, b in zip(lo, hi)]; r = q["rmRole"]; nm = f"p{q['i']}"; sx = -1 if c.x < CX else 1; dur = 12; nis = q["rmMod"] == ORD[0]; mt = NUT if q["rmMod"] in ORD[:3] else NUTW
    o = fluted(nm, lo, hi, mt, .025, .0085) if r == "frontale" and not nis else box(nm, lo, hi, mt)
    if r == "frontale" and q["rmMod"] == "A1 Sedie": o.parent = HG; c = c-Vector((.002, -.468, 0))
    off = {"fianco": (sx*.3, -1.7, .7), "base": (0, -1.7, 0), "cielo": (0, -1.3, .5), "schienale": (0, -2.4, .4) if nis else (sx*2.0, -.6, .15), "ripiano": (sx*.3, -1.6, .2), "frontale": (sx*.2, -2.2, .1)}[r]; off = Vector((-2.3, -4.4, .2) if j == 0 else off)
    rot = {"fianco": (0, 0, sx*.8), "base": (.5, 0, 0), "cielo": (-.7, 0, .2), "schienale": (.5, 0, 0) if nis else (0, 0, sx*.3), "ripiano": (.6, 0, .4*sx), "frontale": (0, 0, sx*.5)}[r]
    s = t-dur; show(o, max(0, int(s)), N-1)
    for f in range(max(0, int(s)), int(math.ceil(t))+1): k = 1-out((f-s)/dur)**1.3; key(o, f, location=c+off*k, rotation_euler=[a*k for a in rot])
    key(o, math.ceil(t)+1, location=c, rotation_euler=(0, 0, 0)); leave(o, c, (off.x*2.2, -5.6, off.z*1.5), j, [a*1.5 for a in rot])
    w = wire("w"+nm, d); w.location = conv(q)[0]; w.location = [(a+b)/2 for a, b in zip(lo, hi)]; show(w, max(0, int(s)-10), int(t))
    if q["rmMod"] in ORD[:3]:
        for f, h in ((XR[0]+4+int(abs(c.x-CX)*8) if q["rmMod"] != "A1 Sedie" else XR[0]+4, False), (XR[1]-6, True)): w.hide_render = h; w.keyframe_insert("hide_render", frame=f)
    EV.append((round(t/FPS, 3), q["rmMod"], r, round(d[0]*d[1]*d[2]*1e3, 2), round((lo[0]+hi[0])/2, 2)))
for v in XRAY:
    for f, a in ((XR[0], 0), (XR[0]+10, 1), (XR[1]-10, 1), (XR[1], 0)): v.default_value = a; v.keyframe_insert("default_value", frame=f)
# ---------- masa: blatul vine 1:1 din al doilea proiect; tabloul e pe dosul ei, iar piciorul îi e ramă ----------
tq = tableG["boxes"][0]; dm = sorted(((tq["x1"]-tq["x0"])/1000, (tq["y1"]-tq["y0"])/1000, (tq["z1"]-tq["z0"])/1000)); assert all(abs(a-b) < 1e-6 for a, b in zip(dm, (K.T, K.W, K.L)))
PV = empty("ax", (CX, K.PIV[0], K.PIV[1])); w2 = K.W/2; hang(box("blat", (-w2, 0, 0), (w2, K.T, K.L), TOPM, .003, 2), PV)
for f in list(range(DOWN[0]-1, DOWN[1]+2))+list(range(UP[0]-1, UP[1]+2)): key(PV, f, rotation_euler=(math.radians(ang(f)), 0, 0))
for f in range(TT-14, TT+1): k = 1-out((f-TT+14)/14)**1.3; key(PV, f, location=(CX-2.7*k, K.PIV[0]-.9*k, K.PIV[1]))   # intră din lateral, din afara cadrului (din față acoperea tot ecranul un cadru)
key(PV, TT+1, location=(CX, K.PIV[0], K.PIV[1])); leave(PV, Vector((CX, K.PIV[0], K.PIV[1])), (.3, -5.4, .3), 0); EV.append((round(TT/FPS, 3), "C1 Tavolo", "blat", 57.6, CX))
STB = flat("otelNegru", (.02, .02, .022), .4, .6); sL = K.S_LEG; le_ = K.LEG
PIC = bpy.data.materials.new("tablou"); PIC.use_nodes = True; nn = PIC.node_tree.nodes; ti = nn.new("ShaderNodeTexImage"); ti.image = img(f"{GEO}/quadro.png"); PIC.node_tree.links.new(ti.outputs[0], nn["Principled BSDF"].inputs["Base Color"]); nn["Principled BSDF"].inputs["Roughness"].default_value = .7
me = bpy.data.meshes.new("tablou"); x_, s0, s1 = .345, sL-le_+.028, sL-.018; me.from_pydata([(-x_, -.0006, s0), (x_, -.0006, s0), (x_, -.0006, s1), (-x_, -.0006, s1)], [], [(0, 1, 2, 3)]); u_ = me.uv_layers.new(name="UVMap").data
for i, c in enumerate(((0, 0), (1, 0), (1, 1), (0, 1))): u_[i].uv = c
hang(add("tablou", me, PIC), PV)
LG = empty("picior", (0, -.012, sL), PV)
for x in (-1, 1): hang(box("pic", (x*.36-.011, -.010, -le_), (x*.36+.011, .010, .011), STB, .002), LG)
hang(box("talpa", (-.371, -.010, -le_), (.371, .010, -le_+.022), STB, .002), LG); hang(box("traversa", (-.371, -.010, -.011), (.371, .010, .011), STB, .002), LG)
for f in list(range(DOWN[0]-1, DOWN[1]+2))+list(range(UP[0]-1, UP[1]+2)): key(LG, f, rotation_euler=(-math.radians(ang(f)), 0, 0))
for o in PV.children_recursive: show(o, TT-14, N-1)
cons = box("consola", (K.X0+.04, -.460, .704), (K.X0+K.W-.04, -.402, .7185), STB, .002); show(cons, 121, N-1); leave(cons, cons.location.copy(), (0, -5.5, 0))
w = wire("wm", (K.W, K.T, K.L), .005); w.location = (CX, K.PIV[0]+K.T/2, K.PIV[1]+K.L/2); show(w, XR[0]+4, XR[1]-6)
EV += [(round((DOWN[0]+4)/FPS, 3), "misc", "masa_pleaca", 0, CX), (round((DOWN[1]-1)/FPS, 3), "misc", "masa_jos", 0, CX), (round((UP[1]-1)/FPS, 3), "misc", "masa_sus", 0, CX), (round(DOOR[0]/FPS, 3), "misc", "usa", 0, .3), (round((DOOR[3]-1)/FPS, 3), "misc", "usa_inchisa", 0, .3), (round(XR[0]/FPS, 3), "misc", "raze", 0, CX), (round(EX/FPS, 3), "misc", "pleaca", 0, CX)]
# ---------- scaunele pliante (desen) ----------
CHM = flat("scaun", lin("7c3520"), .5); PARTS = {"A": [((-.215, -.011, -K.A1), (-.190, .011, K.A2_)), ((.190, -.011, -K.A1), (.215, .011, K.A2_)), ((-.19, -.008, .49), (.19, .008, .585)), ((-.19, -.008, .385), (.19, .008, .43)), ((-.19, -.008, -.24), (.19, .008, -.215))],
    "B": [((-.189, -.011, -K.B1), (-.167, .011, K.B2)), ((.167, -.011, -K.B1), (.189, .011, K.B2)), ((-.167, -.008, -.28), (.167, .008, -.255))], "S": [((-.165, -.213, .012), (.165, .167, .028))]}; MESH = {}
def chair(i):
    R_ = empty(f"sc{i}"); g = {k: empty(f"sc{i}{k}", (0, 0, 0), R_) for k in "ABS"}
    for k, bs in PARTS.items():
        for j, (a, b) in enumerate(bs):
            if (k, j) not in MESH: o = MESH[(k, j)] = box(f"s{k}{j}", a, b, CHM, .003)
            else: o0 = MESH[(k, j)]; o = o0.copy(); o.animation_data_clear(); C.objects.link(o)
            o.parent = g[k]; show(o, 151, EX+2)
    return R_, g
def pose(ch, f, loc, rz, o):
    R_, g = ch; key(R_, f, location=loc, rotation_euler=(0, 0, math.radians(rz))); z = K.zp(o); key(g["A"], f, location=(0, 0, z), rotation_euler=(K.TA*o, 0, 0)); key(g["B"], f, location=(0, 0, z), rotation_euler=(-K.TB*o, 0, 0))
    key(g["S"], f, location=(0, K.B2*math.sin(K.TB*o), z+K.B2*math.cos(K.TB*o)), rotation_euler=(math.pi/2*(1-o), 0, 0))
def path(pts, u):   # Catmull–Rom prin puncte (moment, x, y, z)
    k = next((i for i in range(len(pts)-1) if pts[i+1][0] >= u), len(pts)-2); a, b = pts[k], pts[k+1]; h = b[0]-a[0]; t = max(0, min(1, (u-a[0])/h)); r = []
    for c in (1, 2, 3):
        m0 = (b[c]-pts[k-1][c])/(b[0]-pts[k-1][0])*h if k else 0; m1 = (pts[k+2][c]-a[c])/(pts[k+2][0]-a[0])*h if k+2 < len(pts) else 0; r.append((2*t**3-3*t*t+1)*a[c]+(t**3-2*t*t+t)*m0+(-2*t**3+3*t*t)*b[c]+(t**3-t*t)*m1)
    return r
SEAT = [(-1, 2), (1, 2), (-1, 1), (1, 1), (-1, 0), (1, 0)]
for i, (sd, j) in enumerate(SEAT):
    ch = chair(i); st = (K.STORE[0], K.STORE[1]+K.PITCH*i, K.STORE[2]); tx, ty = K.CH_X[sd], K.CH_Y[j]; out_ = tx+sd*.42; rz = -90 if sd < 0 else 90
    pts = [(0, *st), (.22, .36, -.98, .10)]+([(.55, out_-.1, ty-.1, .22)] if sd < 0 else [(.42, .95, -1.35, 1.0), (.62, 2.0, ty-.1, 1.0)])+[(.82, out_, ty, .03), (1, tx, ty, 0)]
    du = 17 if sd < 0 else 21; a = CHO+4*i; pose(ch, 0, st, 0, 0); pose(ch, a, st, 0, 0)
    for f in range(a, a+du+1): u = (f-a)/du; pose(ch, f, path(pts, u), rz*ease((u-.15)/.55), ease((u-.3)/.5))
    EV.append((round((a+du*.80)/FPS, 3), "misc", "scaun", i, round(tx, 2))); b = CHB+3*(5-i); d2 = 15; pose(ch, b, (tx, ty, 0), rz, 1)
    for f in range(b, b+d2+1): u = 1-(f-b)/d2; pose(ch, f, path(pts, u), rz*ease((u-.15)/.55), ease((u-.3)/.5))
    EV.append((round((b+d2)/FPS, 3), "misc", "scaun_inapoi", i, .3))
# ---------- camera de 18 m²: 3,4 × 5,3 ----------
ZC, D = 2.64, 5.3
box("podea", (-.1, -D, -.05), (3.5, .1, 0), FLOOR, 0, 0); box("stg", (-.1, -D, 0), (0, .1, ZC), WALL, 0); box("dr", (3.4, -D, 0), (3.5, .1, ZC), WALL, 0); box("fund", (-.1, 0, 0), (3.5, .1, ZC), WALL, 0); box("spateCam", (-.1, -D-.1, 0), (3.5, -D, ZC), WALL, 0); box("tavan", (-.1, -D, ZC), (3.5, .1, ZC+.05), CEIL, 0)
for x0, x1, y0, y1 in ((0, .012, -D, 0), (3.388, 3.4, -D, 0), (0, 3.4, -.012, 0)): box("plinta", (x0, y0, 0), (x1, y1, .09), CEIL, 0)
def area(name, loc, size, e, col, tgt=None, vis=False, spread=None):
    l = bpy.data.lights.new(name, "AREA"); l.shape = "RECTANGLE"; l.size, l.size_y = size; l.energy = e; l.color = col
    o = bpy.data.objects.new(name, l); o.location = loc; C.objects.link(o); o.visible_camera = vis
    if spread: l.spread = spread
    if tgt: o.rotation_euler = (Vector(tgt)-Vector(loc)).to_track_quat("-Z", "Y").to_euler()
    return o
LT = [area("fereastra", (.05, -3.3, 1.55), (1.5, 1.7), 78, (1, .93, .84), (2.2, -1.0, .7)), area("umplere", (1.7, -3.0, 2.6), (2.8, 3.2), 34, (.74, .84, 1), (1.7, -3.0, 0)), area("razant", (1.7, -1.0, 2.6), (3.2, .12), 24, (1, .82, .62), (1.7, -.45, .6))]
for m in ("A2 Libreria", "A4 Dispensa"):
    for k, q in enumerate(sorted([q for q in P if q["rmMod"] == m and q["rmRole"] == "fianco"], key=lambda q: q["x0"])):
        lo, hi = conv(q); x = hi[0]+.003 if k == 0 else lo[0]-.003; o = box("led", (x-.0025, lo[1]+.03, lo[2]+.02), (x+.0025, lo[1]+.038, hi[2]-.02), LED, 0); show(o, 162, EX)
# ---------- decor ----------
LIB = {}
def model(n):
    if n not in LIB:
        b4 = set(bpy.data.objects); bpy.ops.import_scene.gltf(filepath=f"{AST}/m/{n}/{n}.gltf"); new = [o for o in bpy.data.objects if o not in b4]; col = bpy.data.collections.new(n); bpy.context.view_layer.update()
        ms = [o for o in new if o.type == "MESH"]; pts = [o.matrix_world @ Vector(c) for o in ms for c in o.bound_box]; lo = Vector([min(p[i] for p in pts) for i in range(3)]); hi = Vector([max(p[i] for p in pts) for i in range(3)])
        for o in new:
            for cc in list(o.users_collection): cc.objects.unlink(o)
            col.objects.link(o)
        col.instance_offset = ((lo.x+hi.x)/2, (lo.y+hi.y)/2, lo.z); LIB[n] = (col, hi-lo)
    return LIB[n]
def put(n, loc, rz=0, h=None, s=1, drop=None, mx=.23):
    col, dim = model(n); e = bpy.data.objects.new(n, None); e.instance_type = "COLLECTION"; e.instance_collection = col; k = min(h/dim.z, mx/max(dim.x, dim.y)) if h and h < .3 else h/dim.z if h else s; e.scale = (k,)*3; e.rotation_euler = (0, 0, math.radians(rz)); e.location = loc; C.objects.link(e)
    if drop:
        show(e, drop-7, N-1)
        for f in range(drop-7, drop+1): key(e, f, location=(loc[0], loc[1]-.9*(1-ease((f-drop+7)/7)), loc[2]+.12*(1-ease((f-drop+7)/7))))
        key(e, drop+1, location=loc); leave(e, Vector(loc), (0, -5.6, .2), len(EV), (0, 0, 0), tuple(e.rotation_euler)); EV.append((round(drop/FPS, 3), "decor", n, 0, round(loc[0], 2)))
    return e
BK = [lin(c) for c in ("e9e0d0", "b9a88f", "5b2f22", "30363a", "a8663f", "7c7f6b", "d8cbb5", "3d2a20")]; BKM = [flat(f"carte{i}", c, .75) for i, c in enumerate(BK)]; PAGE = flat("pagini", lin("efe6d2"), .9)
def books(x, y, z, w, drop=None, hmax=.24):
    root = bpy.data.objects.new("carti", None); C.objects.link(root); u = 0
    while u < w:
        t = random.uniform(.018, .042); h = random.uniform(.62, 1)*hmax; d = random.uniform(.14, .19); b = box("c", (u, -d, 0), (u+t-.001, 0, h), random.choice(BKM), .0015); b.parent = root; u += t
    root.location = (x, y, z)
    if drop:
        for c in root.children: show(c, drop-7, N-1)
        for f in range(drop-7, drop+1): key(root, f, location=(x, y-.9*(1-ease((f-drop+7)/7)), z+.1*(1-ease((f-drop+7)/7))))
        key(root, drop+1, location=(x, y, z)); leave(root, Vector((x, y, z)), (0, -5.6, .2), len(EV)); EV.append((round(drop/FPS, 3), "decor", "carti", 0, round(x, 2)))
def lathe(name, prof, mat, loc, n=48):
    v = [(r*math.cos(2*math.pi*k/n), r*math.sin(2*math.pi*k/n), z) for r, z in prof for k in range(n)]; f = [(i*n+k, i*n+(k+1) % n, (i+1)*n+(k+1) % n, (i+1)*n+k) for i in range(len(prof)-1) for k in range(n)]
    me = bpy.data.meshes.new(name); me.from_pydata(v, [], f+([tuple(range(n))[::-1]]) + ([tuple(range((len(prof)-1)*n, len(prof)*n))] if name.startswith("cafea") else [])); me.update()
    for p in me.polygons: p.use_smooth = len(p.vertices) == 4
    return add(name, me, mat, loc)

CER = flat("ceramica", lin("e8e0d2"), .35); BRS = flat("capac", (.62, .42, .2), .35, 1); GRN = flat("sticlaVerde", lin("2c4030"), .12); RED = flat("vin", (.12, .008, .012), .08); JC = [flat(f"borcan{i}", lin(c), .35) for i, c in enumerate(("c99a4b", "8c3b22", "d9c8a2", "5c6b3a", "b5642e", "3b2a20", "e3d9c4"))]
def go(o, c, r0=(0, 0, 0)): leave(o, Vector(c), (0, -5.6, .2), int(c[0]*37) % 4, (0, 0, 0), r0)
def drop_(o, c, t):   # apare pe raft, cu un pas din față
    for q in [o]+list(o.children): show(q, t-7, N-1)
    for f in range(t-7, t+1): k = 1-ease((f-t+7)/7); key(o, f, location=(c[0], c[1]-.9*k, c[2]+.12*k))
    key(o, t+1, location=c); go(o, c, tuple(o.rotation_euler))
def jar(x, y, z, t, m, h=.17, r=.045):
    e = empty("borcan"); hang(lathe("borcan", [(r*.9, 0), (r, .008), (r, h*.82), (r*.86, h*.88), (r*.86, h*.9)], JC[m % 7], (0, 0, 0)), e); hang(lathe("capac", [(r*.9, h*.88), (r*.93, h*.9), (r*.93, h), (r*.88, h+.004), (.001, h+.004)], BRS, (0, 0, 0)), e); drop_(e, (x, y, z), t)
def bottle(par, loc=(0, 0, 0)): return hang(lathe("sticla", [(.034, 0), (.037, .006), (.037, .19), (.030, .215), (.014, .245), (.013, .295), (.015, .297), (.015, .31), (.001, .311)], GRN, loc), par)
def zs(m): return sorted(conv(q)[1][2] for q in P if q["rmMod"] == m and q["rmRole"] in ("base", "ripiano"))
xa, xb = .668, 1.252; Kd = ["b", "ceramic_vase_01", "b", "potted_plant_04", "b", "brass_vase_01", "b"]
for i, zz in enumerate(zs("A2 Libreria")[:7]):
    t = 116+i*3; T_ = t/FPS
    if Kd[i] == "b": books(xa+.02, -.14, zz, .53 if i % 4 else .38, t)
    else: put(Kd[i], (xa+.40, -.22, zz), random.uniform(-25, 25), h=.22, drop=t); books(xa+.02, -.14, zz, .20, t)
xa = 2.148
for i, zz in enumerate(zs("A4 Dispensa")[:7]):
    t = 141+i*3
    if i == 0: put("wooden_crate_01", (xa+.29, -.23, zz), 0, h=.25, drop=t, mx=.5)
    elif i == 3: put("wicker_basket_01", (xa+.29, -.23, zz), 0, h=.24, drop=t, mx=.46)
    elif i == 6: put("wicker_basket_02", (xa+.29, -.23, zz), 0, h=.24, drop=t, mx=.46)
    elif i == 4:
        for k in range(5): e = empty("vin"); bottle(e); drop_(e, (xa+.10+.095*k, -.20, zz), t)
    else:
        for k in range(5): jar(xa+.08+.105*k, -.17, zz, t, k+i, (.20, .17, .23)[i % 3])
Zn = zs("A3 Nicchia tavolo")   # nișa din spatele mesei: farfuriile și paharele stau aici până coboară masa
for i, zz in enumerate(Zn[4:6]): (books(1.32, -.16, zz, .46, 130+3*i) if i else put("ceramic_vase_02", (1.50, -.2, zz), 10, h=.24, drop=130)); put(("potted_plant_02", "ceramic_vase_04")[i], (1.93, -.2, zz), 20, h=.23, drop=132+3*i)
# ---------- masa pusă ----------
ZT = K.PIV[1]+K.T
def serve(e, st, tg, i, n=11, back=10):
    for q in e.children_recursive or [e]: show(q, 131, N-1)
    a = PLT+i; b = PLB+(i % 6)
    for f, l in [(0, st), (a, st)]: key(e, f, location=l)
    for f in range(a, a+n+1): u = ease((f-a)/n); key(e, f, location=[p+(q-p)*u for p, q in zip(st, tg)][:2]+[st[2]+(tg[2]-st[2])*u+.12*math.sin(math.pi*u)])
    key(e, a+n+1, location=tg); key(e, b, location=tg)
    for f in range(b, b+back+1): u = 1-ease((f-b)/back); key(e, f, location=[p+(q-p)*u for p, q in zip(st, tg)][:2]+[st[2]+(tg[2]-st[2])*u+.12*math.sin(math.pi*u)])
    leave(e, Vector(st), (0, -5.6, .2), i); return a+n
PLP = [(.055, 0), (.075, .003), (.128, .018), (.130, .021), (.075, .007), (.001, .006)]; GL = [(.030, 0), (.033, .003), (.037, .095), (.0355, .095), (.031, .006), (.001, .006)]; GLM = flat("pahar", lin("8c9a80"), .3)
for i, (sd, j) in enumerate([(-1, 2), (1, 2), (-1, 1), (1, 1), (-1, 0), (1, 0)]):
    y = K.CH_Y[j]; e = empty("farf"); hang(lathe("farfurie", PLP, CER, (0, 0, 0)), e); t = serve(e, (1.43+.27*(i % 3), -.21, Zn[2]+.03*(i//3)), (CX+sd*.25, y, ZT), 2*i); EV.append((round(t/FPS, 3), "misc", "farfurie", i, CX+sd*.25))
    e = empty("pah"); hang(lathe("pahar", GL, GLM, (0, 0, 0)), e); serve(e, (1.36+.13*i, -.22, Zn[3]), (CX+sd*.10, y-.12, ZT), 2*i+1)
e = empty("bol"); q = put("wooden_bowl_01", (0, 0, 0), 0, h=.10, mx=.28); q.parent = e
for x, y in ((-.05, .02), (.05, .03), (0, -.05)): l_ = put("lemon", (x, y, .045), 40, s=1); l_.parent = e
serve(e, (1.96, -.21, Zn[2]+.0), (CX, -1.04, ZT), 6); e = empty("vinM"); bottle(e); serve(e, (2.05, -.21, Zn[3]), (CX, -1.64, ZT), 8)
# ---------- camera ----------
cd = bpy.data.cameras.new("cam"); cam = bpy.data.objects.new("cam", cd); C.objects.link(cam); sc.camera = cam; cd.sensor_fit = "VERTICAL"; cd.sensor_height = 24; cd.clip_start = .01
FV = 65; HOME = ((2.35, -4.95, 1.72), (1.66, -.7, 1.08))
KF = [(0, *HOME), (50, (2.15, -4.95, 1.62), (1.68, -.3, 1.16)), (112, (1.35, -4.95, 1.7), (1.7, 0, 1.22)), (178, (1.75, -4.8, 1.5), (1.7, 0, 1.30)), (208, (1.7, -4.55, 1.45), (1.7, 0, 1.32)), (250, (2.45, -4.45, 1.62), (1.7, -.2, 1.28)), (286, (2.05, -4.75, 1.5), (1.7, -.3, 1.2)), (337, (2.75, -4.8, 1.55), (1.6, -1.0, .95)), (372, (2.6, -4.55, 1.8), (1.62, -1.2, .85)), (392, (2.5, -4.6, 1.7), (1.42, -1.1, .9)), (412, (2.45, -4.7, 1.65), (1.25, -1.0, .9)), (450, (2.5, -4.95, 2.0), (1.62, -1.2, .82)), (474, (2.35, -4.95, 2.0), (1.66, -1.2, .85)), (508, (2.3, -4.95, 1.75), (1.68, -.5, 1.12)), (528, *HOME)]
def cr(f):
    i = max(0, min(len(KF)-2, next((k for k in range(len(KF)-1) if KF[k+1][0] >= f), len(KF)-2))); a, b = KF[i], KF[i+1]; h = b[0]-a[0]; t = (f-a[0])/h; r = []
    for c in (1, 2):
        p, q = Vector(a[c]), Vector(b[c]); m0 = (q-Vector(KF[i-1][c]))/(b[0]-KF[i-1][0])*h if i > 0 else Vector((0, 0, 0)); m1 = (Vector(KF[i+2][c])-p)/(KF[i+2][0]-a[0])*h if i+2 < len(KF) else Vector((0, 0, 0))
        r.append((2*t**3-3*t*t+1)*p+(t**3-2*t*t+t)*m0+(-2*t**3+3*t*t)*q+(t**3-t*t)*m1)
    return r
for f in range(0, N+1):
    e, t = cr(f); key(cam, f, location=e, rotation_euler=(t-e).to_track_quat("-Z", "Y").to_euler())
cd.lens = 12/math.tan(math.radians(FV/2))
for o in bpy.data.objects:   # chei liniare (mișcarea e deja netezită în cadre)
    a = o.animation_data and o.animation_data.action
    if not a: continue
    for lay in a.layers:
        for st in lay.strips:
            for bag in st.channelbags:
                for fc in bag.fcurves:
                    for k in fc.keyframe_points: k.interpolation = "LINEAR" if "hide" not in fc.data_path else "CONSTANT"
json.dump(EV, open(f"{OUT}/events.json", "w"))
# ---------- randare ----------
w = bpy.data.worlds.new("w"); sc.world = w; w.use_nodes = True; w.node_tree.nodes["Background"].inputs[0].default_value = (.05, .055, .065, 1)
sc.render.engine = "CYCLES"; cy = sc.cycles; cy.device = "CPU"; cy.use_denoising = True; cy.denoiser = "OPENIMAGEDENOISE"; cy.use_adaptive_sampling = False; cy.sampling_pattern = "TABULATED_SOBOL"; cy.max_bounces = 3; cy.diffuse_bounces = 2; cy.glossy_bounces = 2; cy.transmission_bounces = 2; cy.transparent_max_bounces = 40; cy.sample_clamp_indirect = 4; cy.caustics_reflective = cy.caustics_refractive = False; cy.use_light_tree = False; cy.denoising_quality = "HIGH"; cy.denoising_prefilter = "ACCURATE"
sc.render.use_persistent_data = True; sc.render.use_motion_blur = True; sc.render.motion_blur_shutter = .35; sc.view_settings.view_transform = "AgX"; sc.view_settings.look = "AgX - High Contrast"; sc.view_settings.exposure = .62
sc.render.fps = FPS; R = sc.render; R.resolution_percentage = 100
def rend(f, p, W=720, HH=1280, spp=48): R.resolution_x, R.resolution_y = W, HH; cy.samples = spp; sc.frame_set(f); R.filepath = p; bpy.ops.render.render(write_still=True)
import time
if MODE == "still":
    R.image_settings.file_format = "PNG"; rend(int(REST[0]), REST[1], *[int(x) for x in REST[2:]])
elif MODE == "frames":
    a = [int(x) for x in REST[1:]]; R.image_settings.file_format = "JPEG"
    for f in REST[0].split(","): t = time.time(); rend(int(f), f"{OUT}/t{int(f):04d}.jpg", *a); print("TIMP", f, round(time.time()-t, 1), flush=True)
else:
    a, b, st = int(REST[0]), int(REST[1]), int(REST[2]) if len(REST) > 2 else 1; ex = [int(x) for x in REST[3:]]; R.image_settings.file_format = "PNG"
    for f in range(a, b, st):
        p = f"{OUT}/f{f:04d}.png"
        if not os.path.exists(p): t = time.time(); rend(f, p, *ex); print("TIMP", f, round(time.time()-t, 1), flush=True)
