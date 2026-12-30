# Scena Cycles a clipului „Un mobile che trasloca con te”: cele 44 de panouri și cele patru așezări vin 1:1 din proiectele Ebanist (export.cjs), drumurile din moves.py; decorul e Poly Haven (CC0) sau desenat aici.
#   python scene.py <geo> <assets> <out> frames 0,60,120 [w h spp]   |   range a b pas w h spp
import bpy, json, sys, os, math, random, glob
from mathutils import Vector, Matrix
GEO, AST, OUT, MODE = sys.argv[1:5]; REST = sys.argv[5:]
os.makedirs(OUT, exist_ok=True); FPS, N = 30, 516; random.seed(7)
bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene; C = sc.collection
ACC = (0.72, 0.17, 0.055)
def lin(h): return tuple(((c/255+.055)/1.055)**2.4 if c/255 > .04045 else c/255/12.92 for c in bytes.fromhex(h))
def ease(t): t = max(0, min(1, t)); return t*t*(3-2*t)
def out(t): t = max(0, min(1, t)); return 1-(1-t)**3
# ---------- materiale ----------
def img(p, cs="sRGB"):
    i = bpy.data.images.load(p, check_existing=True); i.colorspace_settings.name = cs; return i
def wood(name, tex, gamma=1.0, sat=1.0, tint=None, scale=1.0, rough=.42):
    m = bpy.data.materials.new(name); m.use_nodes = True; n, l = m.node_tree.nodes, m.node_tree.links; b = n["Principled BSDF"]
    uv = n.new("ShaderNodeUVMap"); uv.uv_map = "UVMap"; mp = n.new("ShaderNodeMapping"); mp.inputs["Scale"].default_value = (scale, scale, 1); mp.inputs["Rotation"].default_value = (0, 0, math.pi/2 if tex.startswith("oak") else 0); l.new(uv.outputs[0], mp.inputs[0])
    d = n.new("ShaderNodeTexImage"); d.image = img(f"{AST}/t/{tex}_Diffuse.jpg"); l.new(mp.outputs[0], d.inputs[0]); c = d.outputs[0]
    g = n.new("ShaderNodeGamma"); g.inputs[1].default_value = gamma; l.new(c, g.inputs[0]); h = n.new("ShaderNodeHueSaturation"); h.inputs["Saturation"].default_value = sat; l.new(g.outputs[0], h.inputs["Color"]); c = h.outputs[0]
    if tint:
        x = n.new("ShaderNodeMix"); x.data_type = "RGBA"; x.blend_type = "MULTIPLY"; x.inputs[0].default_value = 1; l.new(c, x.inputs[6]); x.inputs[7].default_value = (*tint, 1); c = x.outputs[2]
    l.new(c, b.inputs["Base Color"]); b.inputs["Roughness"].default_value = rough
    return m
def flat(name, col, rough=.6, metal=0, em=0):
    m = bpy.data.materials.new(name); m.use_nodes = True; b = m.node_tree.nodes["Principled BSDF"]; b.inputs["Base Color"].default_value = (*col, 1); b.inputs["Roughness"].default_value = rough; b.inputs["Metallic"].default_value = metal
    if em: b.inputs["Emission Color"].default_value = (*col, 1); b.inputs["Emission Strength"].default_value = em
    return m
OAK = wood("stejar", "oak_veneer_01", .82, .72, (1, .95, .87), .9, .45); TOPM = wood("blat", "oak_veneer_01", 1.0, .8, (.95, .86, .74), .8, .36); SAGE = flat("verde", lin("5f7352"), .5)
CEIL = flat("tavan", lin("d4d3d0"), .9); WIRE = flat("sarma", (.95, .16, .025), em=1.3); BRASS = flat("alama", (.62, .42, .2), .3, 1); BLACK = flat("negru", (.012, .012, .013), .35)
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
def empty(n, loc=(0, 0, 0), parent=None):
    e_ = bpy.data.objects.new(n, None); C.objects.link(e_); e_.location = loc
    if parent: e_.parent = parent
    return e_
def hang(o, p): o.parent = p; return o

sys.path.insert(0, os.path.dirname(os.path.abspath(sys.argv[0]))); import moves as K
G = {k: json.load(open(f"{GEO}/{k}.json")) for k in K.AT}; MV = json.load(open(K.HERE+"/moves.json"))
for k, a in K.AT.items():   # așezarea din moves.py = cea din proiect
    for m, (x, z) in a.items(): b = [q for q in G[k]["boxes"] if q["rmMod"] == m]; assert abs(min(q["x0"] for q in b)/1000-x) < 1e-6 and abs(min(q["y0"] for q in b)/1000-z) < 1e-6, (k, m)
# ---------- timpi ----------
T1 = 98; MOVE = (150, 232, 314, 396); EX = (418, 438); GO = 482; EV = []
WIPE = [(MOVE[k]+3, MOVE[k]+27) for k in range(3)]+[(486, 508)]
# ---------- camera: patru case, aceeași încăpere; o linie de lumină trece și schimbă pereții și podeaua ----------
def house_mat(name, make, rough):
    m = bpy.data.materials.new(name); m.use_nodes = True; n, l = m.node_tree.nodes, m.node_tree.links; b = n["Principled BSDF"]; b.inputs["Roughness"].default_value = rough
    g = n.new("ShaderNodeNewGeometry"); s = n.new("ShaderNodeSeparateXYZ"); l.new(g.outputs["Position"], s.inputs[0]); y = n.new("ShaderNodeMath"); y.operation = "MULTIPLY_ADD"; y.inputs[1].default_value = -.18; l.new(s.outputs[1], y.inputs[0]); l.new(s.outputs[0], y.inputs[2])
    cs = [make(n, l, i) for i in range(4)]; cs.append(cs[0]); c = cs[0]; glow = None
    for k, (a, z) in enumerate(WIPE):
        v = n.new("ShaderNodeValue"); v.outputs[0].default_value = -1; v.outputs[0].keyframe_insert("default_value", frame=a)
        for f in range(a, z+1): v.outputs[0].default_value = -.35+5.0*(f-a)/(z-a); v.outputs[0].keyframe_insert("default_value", frame=f)
        t = n.new("ShaderNodeMath"); t.operation = "LESS_THAN"; l.new(y.outputs[0], t.inputs[0]); l.new(v.outputs[0], t.inputs[1])
        x = n.new("ShaderNodeMix"); x.data_type = "RGBA"; l.new(t.outputs[0], x.inputs[0]); l.new(c, x.inputs[6]); l.new(cs[k+1], x.inputs[7]); c = x.outputs[2]
        d = n.new("ShaderNodeMath"); d.operation = "SUBTRACT"; l.new(y.outputs[0], d.inputs[0]); l.new(v.outputs[0], d.inputs[1]); q = n.new("ShaderNodeMath"); q.operation = "COMPARE"; q.inputs[1].default_value = 0; q.inputs[2].default_value = .012; l.new(d.outputs[0], q.inputs[0])
        if glow: w_ = n.new("ShaderNodeMath"); w_.operation = "MAXIMUM"; l.new(glow, w_.inputs[0]); l.new(q.outputs[0], w_.inputs[1]); glow = w_.outputs[0]
        else: glow = q.outputs[0]
    l.new(c, b.inputs["Base Color"]); b.inputs["Emission Color"].default_value = (1, .45, .16, 1); s2 = n.new("ShaderNodeMath"); s2.operation = "MULTIPLY"; s2.inputs[1].default_value = 5; l.new(glow, s2.inputs[0]); l.new(s2.outputs[0], b.inputs["Emission Strength"]); return m
def rgb(h):
    def f(n, l, i): r = n.new("ShaderNodeRGB"); r.outputs[0].default_value = (*lin(h[i]), 1); return r.outputs[0]
    return f
def floors(n, l, i):
    uv = n.new("ShaderNodeUVMap"); uv.uv_map = "UVMap"; mp = n.new("ShaderNodeMapping"); l.new(uv.outputs[0], mp.inputs[0])
    if i == 3:
        mp.inputs["Rotation"].default_value = (0, 0, math.pi/4); c = n.new("ShaderNodeTexChecker"); c.inputs["Scale"].default_value = 3.6; c.inputs[1].default_value = (*lin("d9d4c6"), 1); c.inputs[2].default_value = (*lin("4c6a80"), 1); l.new(mp.outputs[0], c.inputs[0]); return c.outputs[0]
    t, sc_, gm, sat, tint = (("herringbone_parquet", .55, 1, .75, (.95, .9, .85)), ("laminate_floor_02", .5, .8, .7, (1, .97, .92)), ("terrazzo_tiles", .6, .72, .6, (1, .93, .87)))[i]; mp.inputs["Scale"].default_value = (sc_, sc_, 1)
    d = n.new("ShaderNodeTexImage"); d.image = img(f"{AST}/t/{t}_Diffuse.jpg"); l.new(mp.outputs[0], d.inputs[0]); g = n.new("ShaderNodeGamma"); g.inputs[1].default_value = gm; l.new(d.outputs[0], g.inputs[0]); h = n.new("ShaderNodeHueSaturation"); h.inputs["Saturation"].default_value = sat; l.new(g.outputs[0], h.inputs["Color"])
    x = n.new("ShaderNodeMix"); x.data_type = "RGBA"; x.blend_type = "MULTIPLY"; x.inputs[0].default_value = 1; l.new(h.outputs[0], x.inputs[6]); x.inputs[7].default_value = (*tint, 1); return x.outputs[2]
WALL = house_mat("perete", rgb(("c6c0b4", "7f97a6", "c98f74", "dcc184")), .9); FLOOR = house_mat("podea", floors, .32); ZC, D = 2.64, 5.3
box("podea", (-.1, -D, -.05), (3.5, .1, 0), FLOOR, 0, 0); box("stg", (-.1, -D, 0), (0, .1, ZC), WALL, 0); box("dr", (3.4, -D, 0), (3.5, .1, ZC), WALL, 0); box("fund", (-.1, 0, 0), (3.5, .1, ZC), WALL, 0); box("spateCam", (-.1, -D-.1, 0), (3.5, -D, ZC), WALL, 0); box("tavan", (-.1, -D, ZC), (3.5, .1, ZC+.05), CEIL, 0)
for x0, x1, y0, y1 in ((0, .012, -D, 0), (3.388, 3.4, -D, 0), (0, 3.4, -.001, 0)): box("plinta", (x0, y0, 0), (x1, y1, .07), CEIL, 0)
def area(name, loc, size, en, col, tgt=None, spread=None):
    l = bpy.data.lights.new(name, "AREA"); l.shape = "RECTANGLE"; l.size, l.size_y = size; l.energy = en; l.color = col
    o = bpy.data.objects.new(name, l); o.location = loc; C.objects.link(o); o.visible_camera = False
    if spread: l.spread = spread
    if tgt: o.rotation_euler = (Vector(tgt)-Vector(loc)).to_track_quat("-Z", "Y").to_euler()
    return o
KEY = area("fereastra", (.05, -3.3, 1.55), (1.5, 1.7), 82, (1, .93, .84), (2.2, -1.0, .7)); area("umplere", (1.7, -3.0, 2.6), (2.8, 3.2), 38, (.80, .87, 1), (1.7, -3.0, 0)); area("razant", (1.7, -1.0, 2.6), (3.2, .12), 26, (1, .82, .62), (1.7, -.45, .6))
KC = [(1, .93, .84), (.86, .93, 1), (1, .82, .62), (1, .95, .82)]; KC.append(KC[0]); KEY.visible_glossy = False; KEY.data.keyframe_insert("color", frame=0)
for k, (a, z) in enumerate(WIPE):
    for f, c in ((a, KC[k]), (z, KC[k+1])): KEY.data.color = c; KEY.data.keyframe_insert("color", frame=f)
# ---------- modulele: panourile stau pe câte un „purtător”, care face drumurile din moves.py ----------
def conv(q): return (q["x0"]/1000, -q["z1"]/1000, q["y0"]/1000), (q["x1"]/1000, -q["z0"]/1000, q["y1"]/1000)
L0 = K.AT["libreria"]; ROOT = {m: empty(m, (x, 0, z)) for m, (x, z) in L0.items()}; SEQ = ["M1", "M5", "M6", "M3", "M4", "M2"]; RO = {"schienale": 0, "fianco": 1, "base": 2, "divisorio": 3, "ripiano": 4, "cielo": 5, "frontale": 6}
def go(m, k, f): return K.path(MV[k][m], f)
for m, R_ in ROOT.items():
    key(R_, 0, location=(L0[m][0], 0, L0[m][1]))
    for k, a in enumerate(MOVE):
        for f in range(0, K.DUR+1): key(R_, a+f, location=tuple(float(v) for v in go(m, k, f)))
        p = MV[k][m]; EV.append((round((a+p[0]+p[1]*.97)/FPS, 3), m, "modul_jos" if k < 3 else "modul_aer", 100 if m in ("M1", "M2") else 60, round(p[7]+.3, 2)))
    x, z = K.AIR[m]; sg = -1 if m in ("M1", "M6", "M4") else 1; i = SEQ.index(m)
    for f in range(GO+i % 3, N): u = ((f-GO-i % 3)/(N-1-GO-i % 3))**1.8; key(R_, f, location=(x+sg*4.6*u, K.YA-1.1*u, z+.2*u))
P = [q for q in G["libreria"]["boxes"]]; assert len(P) == 44 == G["libreria"]["info"]["panelPieces"]
P = sorted(P, key=lambda q: (SEQ.index(q["rmMod"]), RO[q["rmRole"]], q["y0"], q["x0"])); T0 = 10; land = [round((T0+(T1-T0)*(j/(len(P)-1))**.85)/3.75)*3.75 for j in range(len(P))]
for j, (q, t) in enumerate(zip(P, land)):
    m = q["rmMod"]; o_ = Vector((L0[m][0], 0, L0[m][1])); lo, hi = conv(q); c = Vector([(a+b)/2 for a, b in zip(lo, hi)])-o_; d = [b-a for a, b in zip(lo, hi)]; r = q["rmRole"]; nm = f"p{j}"; tall = m in ("M1", "M2"); wd = .36 if tall else .72; sx = -1 if c.x < wd/2-.01 else 1 if c.x > wd/2+.01 else 0; out_ = -1 if m == "M1" else 1 if m == "M2" else sx or 1; dur = 12
    b = box(nm, lo, hi, SAGE if r == "frontale" else OAK, .0015); b.parent = ROOT[m]
    off = Vector({"fianco": (out_*.4, -1.7, .6), "base": (0, -1.7, 0), "cielo": (0, -1.3, .5), "schienale": (out_*2.0, -.6, .15), "ripiano": (out_*.3, -1.6, .2), "divisorio": (0, -1.6, .3), "frontale": (sx*.4, -2.0, .1)}[r]); off = Vector((-2.3, -4.4, .2)) if j == 0 else off
    rot = {"fianco": (0, 0, out_*.8), "base": (.5, 0, 0), "cielo": (-.7, 0, .2), "schienale": (0, 0, out_*.3), "ripiano": (.6, 0, .4), "divisorio": (0, 0, .7), "frontale": (0, 0, sx*.6)}[r]; s = t-dur; show(b, max(0, int(s)), N-1)
    for f in range(max(0, int(s)), int(math.ceil(t))+1): k = 1-out((f-s)/dur)**1.3; key(b, f, location=c+off*k, rotation_euler=[a*k for a in rot])
    key(b, math.ceil(t)+1, location=c, rotation_euler=(0, 0, 0)); w = wire("w"+nm, d); w.location = c+o_; show(w, max(0, int(s)-10), int(t))
    # desfacerea: fiecare panou iese pe axa lui
    ex = Vector({"fianco": (sx*(.11 if tall else .16), 0, 0), "base": (0, 0, -.075), "cielo": (0, 0, .075), "schienale": (0, .22, 0), "ripiano": (0, -.24, 0), "divisorio": (0, -.22, 0), "frontale": (sx*.10, -.46, 0)}[r])
    for f in range(EX[0]-1, EX[1]+1): key(b, f, location=c+ex*ease((f-EX[0])/(EX[1]-EX[0])))
    for f in range(EX[1]+1, N): key(b, f, location=c+ex*(1+.22*(f-EX[1])/(GO-EX[1])) if f < GO else c+ex*(1.22+1.6*((f-GO)/(N-GO))**2))
    EV.append((round(t/FPS, 3), m, r, round(d[0]*d[1]*d[2]*1e3, 2), round((lo[0]+hi[0])/2, 2)))
EV += [(round((EX[0]+3)/FPS, 3), "misc", "desface", 0, 1.7), (round(GO/FPS, 3), "misc", "pleaca", 0, 1.7)]+[(round(a/FPS, 3), "misc", "pornesc", 0, 1.7) for a in MOVE]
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
def put(n, loc, rz=0, h=None, mx=9, par=None):   # înălțimea dorită, lățimea cel mult mx
    col, dim = model(n); e_ = bpy.data.objects.new(n, None); e_.instance_type = "COLLECTION"; e_.instance_collection = col; k = min(h/dim.z, mx/max(dim.x, dim.y)) if h else 1; e_.scale = (k,)*3; e_.rotation_euler = (0, 0, math.radians(rz)); e_.location = loc; C.objects.link(e_)
    if par: e_.parent = par
    return e_
def pop(o, a, z, n=7, snd=None, x=1.7):   # crește din locul lui, dispare la fel
    s = Vector(o.scale); show(o, a, z)
    for q in o.children_recursive: show(q, a, z)
    for f in range(a, a+n+1): u = (f-a+1)/(n+1); key(o, f, scale=s*max(.02, 1+2.2*(u-1)**3+1.2*(u-1)**2))
    for f in range(z-5, z+1): key(o, f, scale=s*max(.02, 1-ease((f-z+5)/5)))
    if snd: EV.append((round((a+4)/FPS, 3), "decor", snd, 0, x))
random.seed(11); BKM = [flat(f"carte{i}", lin(c), .75) for i, c in enumerate(("e9e0d0", "b9a88f", "5b2f22", "30363a", "b5562f", "5f7352", "d8cbb5", "c99a4b"))]
def books(par, x, z, w, hmax=.24):
    root = empty("carti", (x, -.12, z), par); u = 0
    while u < w: t = random.uniform(.018, .04); b = box("c", (u, -random.uniform(.14, .19), 0), (u+t-.001, 0, random.uniform(.66, 1)*hmax), random.choice(BKM), .0015); b.parent = root; u += t
    return root
def zs(m): return sorted(conv(q)[1][2]-L0[m][1] for q in P if q["rmMod"] == m and q["rmRole"] in ("base", "ripiano"))
# lucrurile din module merg cu ele din casă în casă
I0, I1 = 102, EX[0]-6
for m, kinds in (("M1", ("b", "ceramic_vase_01", "b", "potted_plant_04")), ("M2", ("wicker_basket_01", "b", "brass_vase_01", "b"))):
    for i, z in enumerate(zs(m)): o = books(ROOT[m], .035, z, .25 if i % 2 else .20) if kinds[i] == "b" else put(kinds[i], (.18, -.20, z), 12*i, h=.22, mx=.28, par=ROOT[m]); pop(o, I0+2*i+(m == "M2"), I1+i, snd="carti" if kinds[i] == "b" else "obiect", x=L0[m][0])
for m, a, b in (("M3", "b", "ceramic_vase_02"), ("M4", "wicker_basket_02", "b")):
    for i, n in enumerate((a, b)): z = zs(m)[0]; x = .03+.355*i; o = books(ROOT[m], x+.02, z, .24, .23) if n == "b" else put(n, (x+.15, -.20, z), 15, h=.21, mx=.28, par=ROOT[m]); pop(o, I0+3+3*i, I1+i, snd="carti" if n == "b" else "obiect", x=L0[m][0]+x)
H = [(108, MOVE[0]+3), (MOVE[0]+27, MOVE[1]+2), (MOVE[1]+27, MOVE[2]+2), (MOVE[2]+27, MOVE[3]+2)]   # cât ține fiecare casă
def dec(i, o, dt=0, snd=None): pop(o, H[i][0]+dt, H[i][1]+min(3, dt//2), snd=snd, x=o.location.x); return o
# planta crește de la o casă la alta
for i, (loc, h) in enumerate((((.62, -.42, 0), .55), ((2.93, -.66, 0), .80), ((2.86, -.72, 0), 1.05), ((2.90, -.74, 0), 1.35))): dec(i, put("potted_plant_01", loc, 40*i, h=h), 0, "obiect")
# Milano
dec(0, put("mid_century_lounge_chair", (2.62, -.98, 0), -38, h=1.02), 3, "scaun"); dec(0, put("mantel_clock_01", (1.55, -.19, 1.44), 0, h=.24, mx=.4), 5); dec(0, put("ceramic_vase_04", (2.24, -.19, 1.44), 0, h=.30), 6)
# Torino: televizorul stă pe module
TV = empty("tv", (1.70, -.20, .36)); SCR = bpy.data.materials.new("ecran"); SCR.use_nodes = True; n_ = SCR.node_tree.nodes; ti = n_.new("ShaderNodeTexImage"); ti.image = img(f"{GEO}/quadro.png"); b_ = n_["Principled BSDF"]; b_.inputs["Base Color"].default_value = (0, 0, 0, 1); SCR.node_tree.links.new(ti.outputs[0], b_.inputs["Emission Color"]); b_.inputs["Emission Strength"].default_value = .9
for a, b in (((-.615, -.02, .10), (.615, .02, .80)), ((-.36, -.11, 0), (-.33, .11, .11)), ((.33, -.11, 0), (.36, .11, .11))): hang(box("tvb", a, b, BLACK, .004), TV)
me = bpy.data.meshes.new("ecran"); me.from_pydata([(-.60, -.0206, .115), (.60, -.0206, .115), (.60, -.0206, .785), (-.60, -.0206, .785)], [], [(0, 1, 2, 3)]); u_ = me.uv_layers.new(name="UVMap").data
for i, c in enumerate(((0, .2), (1, .2), (1, .76), (0, .76))): u_[i].uv = c
hang(add("ecran", me, SCR), TV); dec(1, TV, 2, "tv"); dec(1, put("boombox", (2.78, -.20, .72), 0, h=.36, mx=.6), 5, "obiect"); dec(1, put("ceramic_vase_04", (.80, -.19, 1.44), 0, h=.30), 6)
# Roma: blatul vine 1:1 din proiectul casei
tq = [q for q in G["scrivania"]["boxes"] if q["rmMod"] == "B1 Piano"]; assert len(tq) == 1; lo, hi = conv(tq[0]); tp = box("piano", lo, hi, TOPM, .003, 0); c = tp.location.copy(); a = H[2][0]-6; z = H[2][1]
show(tp, a, z+13)
for f in range(a, a+13): k = 1-out((f-a)/12)**1.3; key(tp, f, location=c+Vector((-3.4*k, -.9*k, .35*k)))
for f in range(z-1, z+13): k = ease((f-z+1)/13); key(tp, f, location=c+Vector((-3.8*k, -.6*k, .9*k)))
EV.append((round((a+11)/FPS, 3), "B1 Piano", "blat", 56, 1.7)); zt = hi[2]
dec(2, put("dining_chair_02", (1.70, -.86, 0), 168, h=.95), 4, "scaun"); dec(2, put("classic_laptop", (1.70, -.30, zt), 0, h=.36, mx=.46), 8, "obiect"); dec(2, put("desk_lamp_arm_01", (.86, -.26, zt), -70, h=.62), 9, "obiect"); dec(2, put("mantel_clock_01", (2.55, -.24, zt), -8, h=.22, mx=.36), 10)
# Napoli
dec(3, put("throw_pillows_01", (1.72, -.22, .36), 0, h=.36, mx=.86), 3, "perna")
MIR = empty("oglinda", (1.42, -.02, 1.36)); ring = [(.30, 0), (.325, .004), (.325, .022), (.30, .026)]; n = 64
me = bpy.data.meshes.new("rama"); v = [(r*math.cos(2*math.pi*k/n), -y, r*math.sin(2*math.pi*k/n)) for r, y in ring for k in range(n)]; me.from_pydata(v, [], [(i*n+k, i*n+(k+1) % n, (i+1)*n+(k+1) % n, (i+1)*n+k) for i in range(3) for k in range(n)]); hang(add("rama", me, BRASS), MIR)
me = bpy.data.meshes.new("geam"); me.from_pydata([(.302*math.cos(2*math.pi*k/n), -.012, .302*math.sin(2*math.pi*k/n)) for k in range(n)], [], [tuple(range(n))]); hang(add("geam", me, flat("oglinda", (.9, .92, .93), .02, 1)), MIR); dec(3, MIR, 2)
dec(3, put("rubber_boots", (.80, -.62, 0), 20, h=.30), 5, "obiect"); dec(3, put("vintage_suitcase", (2.78, -.20, .72), 0, h=.34, mx=.6), 6, "obiect"); dec(3, put("fishermans_hat", (2.24, -.20, 1.44), 20, h=.15, mx=.32), 7)
# ---------- pisica: e în toate casele ----------
col, dim = model("concrete_cat_statue"); FUR = flat("pisica", lin("191716"), .55)
for o in col.objects:
    if o.type == "MESH": o.data.materials.clear(); o.data.materials.append(FUR)
CAT = put("concrete_cat_statue", (0, 0, 0), 0, h=.31); SPOT = [(2.45, -1.35, 0, 25), (1.52, -.20, 0, 0), (.44, -.19, 1.44, 20), (1.36, -.62, 0, 200), (.95, -.20, .36, 25), (2.45, -1.35, 0, 25)]
SPOT[1] = (1.90, -.19, 1.44, -20)
HOP = [(100, 114)]+[(a+8, a+26) for a in MOVE[:3]]+[(MOVE[3]+4, MOVE[3]+20)]
key(CAT, 0, location=SPOT[0][:3], rotation_euler=(0, 0, math.radians(SPOT[0][3])))
for (a, z), p, q in zip(HOP, SPOT, SPOT[1:]):
    for f in range(a, z+1): u = ease((f-a)/(z-a)); yy = -.95*math.sin(math.pi*u); key(CAT, f, location=(p[0]+(q[0]-p[0])*u, p[1]+(q[1]-p[1])*u+yy, p[2]+(q[2]-p[2])*u+.30*math.sin(math.pi*u)), rotation_euler=(0, 0, math.radians(p[3]+(q[3]-p[3])*u)))
    EV.append((round((z-1)/FPS, 3), "misc", "pisica", 0, q[0]))
# ---------- camera de filmat ----------
cd = bpy.data.cameras.new("cam"); cam = bpy.data.objects.new("cam", cd); C.objects.link(cam); sc.camera = cam; cd.sensor_fit = "VERTICAL"; cd.sensor_height = 24; cd.clip_start = .01
FV = 65; HOME = ((2.25, -4.95, 1.55), (1.70, -.5, 1.05))
KF = [(0, *HOME), (60, (1.95, -4.85, 1.45), (1.7, -.2, 1.02)), (112, (1.35, -4.8, 1.45), (1.7, 0, 1.0)), (150, (1.6, -4.7, 1.5), (1.7, 0, 1.02)), (190, (1.95, -4.95, 1.5), (1.7, 0, 1.0)), (232, (2.15, -4.9, 1.5), (1.7, 0, .98)), (272, (1.85, -5.0, 1.55), (1.7, -.1, .98)), (314, (1.55, -4.95, 1.55), (1.7, -.1, .98)), (354, (1.65, -4.95, 1.5), (1.7, 0, 1.0)), (396, (2.0, -4.85, 1.5), (1.7, 0, 1.02)), (438, (2.05, -4.98, 1.55), (1.7, -.4, 1.18)), (482, (2.3, -4.98, 1.6), (1.7, -.4, 1.16)), (516, *HOME)]
def cr(f):
    i = max(0, min(len(KF)-2, next((k for k in range(len(KF)-1) if KF[k+1][0] >= f), len(KF)-2))); a, b = KF[i], KF[i+1]; h = b[0]-a[0]; t = (f-a[0])/h; r = []
    for c in (1, 2):
        p, q = Vector(a[c]), Vector(b[c]); m0 = (q-Vector(KF[i-1][c]))/(b[0]-KF[i-1][0])*h if i > 0 else Vector((0, 0, 0)); m1 = (Vector(KF[i+2][c])-p)/(KF[i+2][0]-a[0])*h if i+2 < len(KF) else Vector((0, 0, 0))
        r.append((2*t**3-3*t*t+1)*p+(t**3-2*t*t+t)*m0+(-2*t**3+3*t*t)*q+(t**3-t*t)*m1)
    return r
for f in range(0, N+1):
    e, t = cr(f); key(cam, f, location=e, rotation_euler=(t-e).to_track_quat("-Z", "Y").to_euler())
cd.lens = 12/math.tan(math.radians(FV/2))
for o in list(bpy.data.objects)+list(bpy.data.lights)+[m.node_tree for m in bpy.data.materials if m.node_tree]:   # chei liniare (mișcarea e deja netezită în cadre)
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
