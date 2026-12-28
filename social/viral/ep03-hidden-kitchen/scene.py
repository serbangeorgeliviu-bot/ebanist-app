# Scena Cycles a clipului „Ascunde bucătăria”: panourile vin 1:1 din modelul Ebanist (export.cjs); mișcarea ușilor, aparatele și decorul (Poly Haven, CC0) sunt desen.
#   python scene.py <geo> <assets> <out> frames 0,60,120 [w h spp]   |   range a b pas w h spp   |   still <cadru> <fișier> w h spp
import bpy, json, sys, os, math, random, glob
from mathutils import Vector, Matrix
GEO, AST, OUT, MODE = sys.argv[1:5]; REST = sys.argv[5:]
os.makedirs(OUT, exist_ok=True); FPS, N = 30, 480; random.seed(7)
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
NUT = wood("stejar", "oak_veneer_01", .82, .72, (1, .95, .87), .9, .45, True)
NUTW = wood("stejarPerete", "oak_veneer_01", .82, .72, (1, .95, .87), .9, .45)   # peretele nu intră în radiografie
GRN = flat("verde", lin("56624f"), .5, xray=True); TRAV = wood("travertin", "marble_01", .8, .45, (.93, .84, .71), .7, .35, xray=True); STEEL = flat("otel", (.32, .32, .33), .28, 1); DARK = flat("otelInchis", (.02, .02, .022), .4, .6)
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

wallG, kitG = (json.load(open(f"{GEO}/{k}.json")) for k in ("wall", "kitchen")); CX = 1.7; X0, Y0 = .521, .018   # bucătăria stă pe baza nișei
FACE = .680; W1 = .596
# ---------- timpi ----------
OPEN = (4, 44); CLOSE = (318, 396); XR = (222, 268); LEDON = 212
def deg(f): return 86*ease((f-OPEN[0])/(OPEN[1]-OPEN[0])) if f < CLOSE[0] else 86*(1-ease((f-CLOSE[0])/(CLOSE[1]-CLOSE[0])))
def conv(q, dx=0, dz=0): return (q["x0"]/1000+dx, -q["z1"]/1000, q["y0"]/1000+dz), (q["x1"]/1000+dx, -q["z0"]/1000, q["y1"]/1000+dz)
EV = []
# ---------- peretele: stă, cele 4 foi se pliază ----------
folds = sorted([q for q in wallG["boxes"] if q["rmMod"] == "A2 Kitchen niche" and q["rmRole"] == "frontale"], key=lambda q: q["x0"])
for i, q in enumerate(wallG["boxes"]):
    lo, hi = conv(q)
    if q in folds: continue
    fluted(f"w{i}", lo, hi, NUTW, .025, .0085) if q["rmRole"] == "frontale" else box(f"w{i}", lo, hi, NUTW)
def leaf(q, side, inner):   # inner = foaia al cărei capăt merge pe șină
    lo, hi = conv(q); o = fluted("foaie", lo, hi, NUTW, .025, .0085); e = bpy.data.objects.new("pf", None); C.objects.link(e); o.parent = e
    o.location = (side*(-1 if inner else 1)*W1/2, -(hi[1]-lo[1])/2, (lo[2]+hi[2])/2); x0 = .502 if side > 0 else 2.895
    for f in range(0, N+1):
        if OPEN[1]+1 < f < CLOSE[0]-1 or f > CLOSE[1]+1: continue
        a = math.radians(deg(f)); s = side*.030*math.sin(a); x = x0+s+(side*(2*W1*math.cos(a)+.003) if inner else 0); key(e, f, location=(x, -FACE, 0), rotation_euler=(0, 0, side*(a if inner else -a)))
leaf(folds[0], 1, False); leaf(folds[1], 1, True); leaf(folds[2], -1, True); leaf(folds[3], -1, False)
# ---------- bucătăria: panourile intră pe rând ----------
ORD = ["C1 Drawers", "C2 Hob", "C3 Sink", "C4 Worktop", "C5 Splashback", "D1 Shelves", "D2 Shelves", "D3 Shelves"]; RO = {"schienale": 0, "fianco": 1, "base": 2, "zoccolo": 2.5, "cielo": 3, "traversa_cielo": 3, "ripiano": 4, "cassetto_metallo": 5, "cassetto_fondo": 5, "cassetto_fianco": 5.5, "blat": 6}
P = [dict(q, i=i) for i, q in enumerate(kitG["boxes"])]; FR = ("frontale", "cassetto_frontale")
pan = [q for q in P if q["kind"] != "m"]; assert len(pan) == kitG["info"]["panelPieces"]
carc = sorted([q for q in pan if q["rmRole"] not in FR], key=lambda q: (ORD.index(q["rmMod"]), RO[q["rmRole"]], q["y0"])); fr = sorted([q for q in pan if q["rmRole"] in FR], key=lambda q: (q["x0"], q["y0"]))
T0, T1 = 44, 170; land = [round((T0+(T1-T0)*((k+1)/len(carc))**.8)*2)/2 for k in range(len(carc))]; TF = [174, 177, 180, 184, 187, 191, 194]
assert len(fr) == len(TF); LAND = {}; CUT = None
def fly(q, t):
    global CUT
    lo, hi = conv(q, X0, Y0); c = Vector([(a+b)/2 for a, b in zip(lo, hi)]); d = [b-a for a, b in zip(lo, hi)]; r = q["rmRole"]; m = q["rmMod"]; nm = f"p{q['i']}"; sx = -1 if c.x < CX else 1; dur = 12
    mat = STEEL if q["kind"] == "m" else TRAV if r == "blat" else NUT if m[0] == "D" else GRN if r in FR or r in ("zoccolo", "fianco") else NUT
    o = box(nm, lo, hi, mat, .0015 if r in FR else .0008)
    off = Vector({"C4 Worktop": (0, -2.9, 1.45), "C5 Splashback": (0, -3.2, 1.1)}.get(m, (-2.6 if c.x > 1.95 and m[0] == "C" else sx*.25, -4.3, .5 if m[0] == "D" else .15))); rot = (.15, 0, 0) if r == "blat" else (.5, 0, sx*.5); s = t-dur; show(o, int(s), CLOSE[1]+2)
    for f in range(int(s), int(math.ceil(t))+1): k = 1-out((f-s)/dur)**1.3; key(o, f, location=c+off*k, rotation_euler=[a*k for a in rot])
    key(o, math.ceil(t)+1, location=c, rotation_euler=(0, 0, 0))
    if m == "C4 Worktop":   # decupajul chiuvetei (desen)
        CUT = box("cutter", (-.27, -.20, -.1), (.27, .20, .1), DARK, 0); CUT.parent = o; CUT.location = (SX-c.x, SY-c.y, 0); CUT.hide_render = True; b = o.modifiers.new("dec", "BOOLEAN"); b.object = CUT; b.operation = "DIFFERENCE"; b.solver = "EXACT"
    w = wire("w"+nm, d); w.location = c; show(w, XR[0]+4+int(abs(c.x-CX)*8), XR[1]-8)
    if q["kind"] != "m": EV.append((round(t/FPS, 3), m, r, round(d[0]*d[1]*d[2]*1e3, 2), round(c.x, 2)))
SX, SY = X0+1.965, -.30
for q, t in list(zip(carc, land))+list(zip(fr, TF)):
    LAND[q["i"]] = t; fly(q, t)
for q in P:   # lateralele metalice ale sertarului vin odată cu fundul lui; nu intră în contor
    if q["kind"] == "m": f_ = min((p for p in carc if p["rmRole"] == "cassetto_fondo" and p["rmMod"] == q["rmMod"]), key=lambda p: abs(p["y0"]-q["y0"])); fly(q, LAND[f_["i"]])
for v in XRAY:
    for f, a in ((XR[0], 0), (XR[0]+12, 1), (XR[1]-12, 1), (XR[1], 0)): v.default_value = a; v.keyframe_insert("default_value", frame=f)
# ---------- camera 3,4 × 5,3 ----------
ZC, D = 2.64, 5.3
box("podea", (-.1, -D, -.05), (3.5, .1, 0), FLOOR, 0, 0); box("stg", (-.1, -D, 0), (0, .1, ZC), WALL, 0); box("dr", (3.4, -D, 0), (3.5, .1, ZC), WALL, 0); box("fund", (-.1, 0, 0), (3.5, .1, ZC), WALL, 0); box("spateCam", (-.1, -D-.1, 0), (3.5, -D, ZC), WALL, 0); box("tavan", (-.1, -D, ZC), (3.5, .1, ZC+.05), CEIL, 0)
for x0, x1 in ((0, .012), (3.388, 3.4)): box("plinta", (x0, -D, 0), (x1, -.70, .09), CEIL, 0)
def area(name, loc, size, e, col, tgt=None, vis=False, spread=None):
    l = bpy.data.lights.new(name, "AREA"); l.shape = "RECTANGLE"; l.size, l.size_y = size; l.energy = e; l.color = col
    o = bpy.data.objects.new(name, l); o.location = loc; C.objects.link(o); o.visible_camera = vis
    if spread: l.spread = spread
    if tgt: o.rotation_euler = (Vector(tgt)-Vector(loc)).to_track_quat("-Z", "Y").to_euler()
    return o
area("fereastra", (.05, -3.3, 1.55), (1.5, 1.7), 80, (1, .93, .84), (2.2, -1.0, .8)); area("umplere", (1.7, -3.0, 2.6), (2.8, 3.2), 36, (.74, .84, 1), (1.7, -3.0, 0)); area("razant", (1.7, -1.5, 2.6), (3.2, .12), 20, (1, .82, .62), (1.7, -.8, .6))
for i in range(3):   # benzile LED de sub rafturi
    x = X0+.393+.786*i; o = box("led", (x-.36, -.27, Y0+1.497), (x+.36, -.262, Y0+1.504), LED, 0); show(o, LEDON, CLOSE[1]+2)
    l = area("ledL", (x, -.25, Y0+1.49), (.72, .05), 0, (1, .72, .45), (x, -.22, .9))
    for f, k in ((LEDON-1, 0), (LEDON+3, 7), (CLOSE[1], 7), (CLOSE[1]+2, 0)): l.data.energy = k; l.data.keyframe_insert("energy", frame=f)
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
def put(n, loc, rz=0, h=None, s=1, drop=None):
    col, dim = model(n); e = bpy.data.objects.new(n, None); e.instance_type = "COLLECTION"; e.instance_collection = col; k = min(h/dim.z, .23/max(dim.x, dim.y)) if h and h < .3 else h/dim.z if h else s; e.scale = (k,)*3; e.rotation_euler = (0, 0, math.radians(rz)); e.location = loc; C.objects.link(e)
    if drop:
        show(e, drop-7)
        for f in range(drop-7, drop+1): key(e, f, location=(loc[0], loc[1]-.9*(1-ease((f-drop+7)/7)), loc[2]+.12*(1-ease((f-drop+7)/7))))
        key(e, drop+1, location=loc); EV.append((round(drop/FPS, 3), "decor", n, 0, round(loc[0], 2))); e.hide_render = True; e.keyframe_insert("hide_render", frame=CLOSE[1]+2)
    return e
BK = [lin(c) for c in ("e9e0d0", "b9a88f", "5b2f22", "30363a", "a8663f", "7c7f6b", "d8cbb5", "3d2a20")]; BKM = [flat(f"carte{i}", c, .75) for i, c in enumerate(BK)]; PAGE = flat("pagini", lin("efe6d2"), .9)
def books(x, y, z, w, drop=None, hmax=.24):
    root = bpy.data.objects.new("carti", None); C.objects.link(root); u = 0
    while u < w:
        t = random.uniform(.018, .042); h = random.uniform(.62, 1)*hmax; d = random.uniform(.14, .19); b = box("c", (u, -d, 0), (u+t-.001, 0, h), random.choice(BKM), .0015); b.parent = root; u += t
    root.location = (x, y, z)
    if drop:
        for c in root.children: show(c, drop-7)
        for f in range(drop-7, drop+1): key(root, f, location=(x, y-.9*(1-ease((f-drop+7)/7)), z+.1*(1-ease((f-drop+7)/7))))
        key(root, drop+1, location=(x, y, z)); EV.append((round(drop/FPS, 3), "decor", "carti", 0, round(x, 2)))
        for c in root.children: c.hide_render = True; c.keyframe_insert("hide_render", frame=CLOSE[1]+2)
def lathe(name, prof, mat, loc, n=48):
    v = [(r*math.cos(2*math.pi*k/n), r*math.sin(2*math.pi*k/n), z) for r, z in prof for k in range(n)]; f = [(i*n+k, i*n+(k+1) % n, (i+1)*n+(k+1) % n, (i+1)*n+k) for i in range(len(prof)-1) for k in range(n)]
    me = bpy.data.meshes.new(name); me.from_pydata(v, [], f+([] if name == "ochi" else [tuple(range(n))[::-1]]) + ([tuple(range((len(prof)-1)*n, len(prof)*n))] if name.startswith("cafea") else [])); me.update()
    for p in me.polygons: p.use_smooth = len(p.vertices) == 4
    return add(name, me, mat, loc)
def drop(objs, t, name, x, n=8, frm=(0, -.9, .14)):
    e = bpy.data.objects.new("gr", None); C.objects.link(e)
    for o in objs: o.parent = e; show(o, t-n, CLOSE[1]+2)
    for f in range(t-n, t+1): k = 1-ease((f-t+n)/n); key(e, f, location=[a*k for a in frm])
    key(e, t+1, location=(0, 0, 0)); EV.append((round(t/FPS, 3), "decor", name, 0, round(x, 2)))
ZT = Y0+.900; CER = flat("ceramica", lin("e8e0d2"), .35)
# plita, cu ochiul aprins sub tigaie
HX, HY = CX, -.31; hob = [box("plita", (HX-.29, HY-.225, ZT), (HX+.29, HY+.225, ZT+.006), flat("sticla", (.006, .006, .007), .08), .002)]
RING = flat("ochi", (1, .10, .02), em=0); rs = RING.node_tree.nodes["Principled BSDF"].inputs["Emission Strength"]; RING.node_tree.nodes["Principled BSDF"].inputs["Base Color"].default_value = (.05, .05, .055, 1)
def ring(x, y, r):
    return lathe("ochi", [(r-.004, 0), (r-.004, .0006), (r, .0006), (r, 0)], RING, (x, y, ZT+.006))
hob += [ring(HX-.14, HY-.02, .105), ring(HX+.15, HY+.09, .08), ring(HX+.15, HY-.10, .07)]; drop(hob, 198, "plita", HX)
for f, k in ((206, 0), (214, 1.1), (308, 1.1), (311, 0)):   # se stinge înainte să se închidă ușile
    rs.default_value = k; rs.keyframe_insert("default_value", frame=f)
# chiuveta și bateria
b0, b1 = ZT-.20, ZT-.012; sk = [box("cuva", a, b, STEEL, 0) for a, b in (((SX-.27, SY-.2, b0), (SX+.27, SY+.2, b0+.004)), ((SX-.274, SY-.2, b0), (SX-.27, SY+.2, b1)), ((SX+.27, SY-.2, b0), (SX+.274, SY+.2, b1)), ((SX-.274, SY-.204, b0), (SX+.274, SY-.2, b1)), ((SX-.274, SY+.2, b0), (SX+.274, SY+.204, b1)))]
cu = bpy.data.curves.new("baterie", "CURVE"); cu.dimensions = "3D"; cu.bevel_depth = .011; cu.bevel_resolution = 4; sp = cu.splines.new("NURBS"); pts = [(0, 0, 0), (0, 0, .15), (0, 0, .30), (0, -.02, .38), (0, -.11, .40), (0, -.18, .36), (0, -.18, .27)]; sp.points.add(len(pts)-1); sp.use_endpoint_u = True; sp.order_u = 4
for p_, c_ in zip(sp.points, pts): p_.co = (*c_, 1)
BRS = flat("alamaB", (.62, .40, .17), .24, 1); cu.materials.append(BRS); tap = bpy.data.objects.new("baterie", cu); C.objects.link(tap); tap.location = (SX, -.065, ZT)
drop(sk, 200, "chiuveta", SX, frm=(-2.6, -4.2, .3), n=11); drop([tap, lathe("rozeta", [(.027, 0), (.027, .006), (.012, .006)], BRS, (SX, -.065, ZT)), box("maneta", (SX+.010, -.071, ZT+.09), (SX+.075, -.059, ZT+.099), BRS, .003)], 203, "baterie", SX)
def putx(n, loc, rz, s, t):   # ca put(), cu scara dată
    e = put(n, loc, rz, None, s, t); return e
# tigaia: coada iese peste marginea blatului, dar rămâne la 2 cm în spatele ușilor
PS = 1.12; col, dim = model("brass_pan_01"); PY = -.655+dim.y*PS/2; pn = putx("brass_pan_01", (HX-.14, PY, ZT+.008), 180, PS, 209)
putx("pot_enamel_01", (HX+.15, HY+.09, ZT+.008), 20, .95, 211)
putx("wooden_cutting_board", (X0+.40, -.30, ZT), 8, 1, 206); 
for i, (a, b) in enumerate(((-.05, .02), (.03, .04), (.0, -.05))): putx("lemon", (X0+.40+a, -.30+b, ZT+.034), 70*i, 1, 210+i)
putx("wine_bottles_01", (X0+.36, -.095, ZT), 0, .92, 208); putx("wooden_bowl_01", (X0+1.44, -.17, ZT), 0, .8, 212)
SH = [Y0+1.523, Y0+1.7867, Y0+2.0413]
def plates(x, z, t, n=6, r=.105): drop([lathe("farf", [(.05, 0), (r, .014), (r+.001, .016), (.05, .004), (.001, .004)], CER, (x, -.15, z+.009*i)) for i in range(n)], t, "farfurii", x)
def cups(x, z, t, n=3): drop([lathe("cana", [(.026, 0), (.036, .004), (.041, .03), (.042, .085), (.0405, .088), (.0385, .085), (.0375, .03), (.033, .008), (.001, .007)], CER, (x+.105*i, -.15, z)) for i in range(n)], t, "cana", x)
def bx(i): return X0+.018+.786*i
plates(bx(0)+.17, SH[0], 196); cups(bx(0)+.38, SH[0], 199); put("ceramic_vase_01", (bx(0)+.2, -.15, SH[1]), 0, h=.2, drop=197); books(bx(0)+.42, -.05, SH[1], .26, 201, .2); put("potted_plant_04", (bx(0)+.55, -.15, SH[2]), 30, h=.21, drop=204)
cups(bx(1)+.12, SH[0], 197); plates(bx(1)+.60, SH[0], 202, 8, .09); put("ceramic_vase_02", (bx(1)+.55, -.15, SH[1]), 0, h=.2, drop=200); plates(bx(1)+.2, SH[1], 205, 5, .11); books(bx(1)+.06, -.05, SH[2], .3, 199, .2)
put("brass_vase_01", (bx(2)+.16, -.15, SH[0]), 0, h=.21, drop=198); plates(bx(2)+.52, SH[0], 203, 7); books(bx(2)+.08, -.05, SH[1], .28, 204, .19); put("ceramic_vase_04", (bx(2)+.56, -.15, SH[1]), 0, h=.2, drop=207); put("potted_plant_04", (bx(2)+.25, -.15, SH[2]), 200, h=.2, drop=201)
# livingul: rămâne pe loc tot clipul
put("mid_century_lounge_chair", (2.55, -2.12, 0), -28, s=.8)
EV += [(8.9, "misc", "bate", 0, 1.0), (9.08, "misc", "bate", 0, 1.0), (9.26, "misc", "bate", 0, 1.0), (round(OPEN[0]/FPS, 3), "misc", "usi_deschid", 0, CX), (round(OPEN[1]/FPS, 3), "misc", "usi_deschise", 0, CX), (round(CLOSE[0]/FPS, 3), "misc", "usi_inchid", 0, CX), (round((CLOSE[1]-6)/FPS, 3), "misc", "usi_inchise", 0, CX), (round(LEDON/FPS, 3), "misc", "led", 0, CX), (10.27, "misc", "plita_off", 0, CX)]
# ---------- camera ----------
cd = bpy.data.cameras.new("cam"); cam = bpy.data.objects.new("cam", cd); C.objects.link(cam); sc.camera = cam; cd.sensor_fit = "VERTICAL"; cd.sensor_height = 24; cd.clip_start = .01
FV = 65; HOME = ((1.15, -5.15, 1.5), (2.0, -.7, 1.1)); hx = HX-.14
KF = [(0, *HOME), (8, *HOME), (46, (1.7, -4.85, 1.5), (1.7, -.5, 1.2)), (110, (1.35, -4.2, 1.7), (1.7, -.4, 1.18)), (170, (2.05, -4.1, 1.55), (1.7, -.4, 1.18)), (212, (1.75, -3.75, 1.48), (1.7, -.4, 1.2)), (240, (1.5, -3.9, 1.6), (1.7, -.4, 1.15)), (268, (1.6, -3.7, 1.5), (1.7, -.4, 1.12)),
      (302, (2.02, -1.24, 1.12), (1.60, -.58, .95)), (345, (1.98, -1.27, 1.09), (1.60, -.60, .95)), (386, (1.88, -1.42, 1.10), (1.64, -.66, .98)), (446, (1.24, -4.95, 1.48), (1.95, -.7, 1.1)), (468, *HOME), (480, *HOME)]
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
if MODE == "masoara":   # vârful cozii față de spatele ușilor închise și fața blatului
    sc.frame_set(260); dg = bpy.context.evaluated_depsgraph_get(); Y = [((i.matrix_world @ v.co).y, (i.matrix_world @ v.co).x, (i.matrix_world @ v.co).z) for i in dg.object_instances if i.is_instance and "pan" in i.object.name for v in i.object.data.vertices]
    print("COADA", min(Y), max(Y), "usi", -FACE); sys.exit()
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