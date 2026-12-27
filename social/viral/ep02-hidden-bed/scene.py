# Scena Cycles a clipului „Hide my bed”: panourile vin 1:1 din modelul Ebanist (export.cjs), rabatarea din fold.py, decorul din Poly Haven (CC0).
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
wallG, foldG = (json.load(open(f"{GEO}/{k}.json")) for k in ("studio", "fold")); CX = 1.7
def tex(name, t, tint=(1, 1, 1), scale=1.0, rough=.9, bump=.4, sheen=.3, sat=0):
    m = wood(name, t, .55, sat, tint, scale, rough); n, l = m.node_tree.nodes, m.node_tree.links; b = n["Principled BSDF"]; p = f"{AST}/t/{t}_nor_gl.jpg"
    if os.path.exists(p):
        x = n.new("ShaderNodeTexImage"); x.image = img(p, "Non-Color"); nm = n.new("ShaderNodeNormalMap"); nm.uv_map = "UVMap"; nm.inputs[0].default_value = bump; l.new(n["Mapping"].outputs[0], x.inputs[0]); l.new(x.outputs[0], nm.inputs[1]); l.new(nm.outputs[0], b.inputs["Normal"])
    b.inputs["Sheen Weight"].default_value = sheen; return m
LINEN = tex("in", "rough_linen", (.92, .87, .78), 1.6); DUV = tex("pilota", "cotton_jersey", (.075, .16, .105), 1.5); THR = tex("patura", "knitted_fleece", (.62, .15, .04), 1.4); STEEL = flat("otel", (.02, .02, .022), .4, .6)
# ---------- timpi ----------
UP = (8, 46); DOWN = (338, 420); XR = (258, 318); DESKT, MUGT = 184, 236; OFF = 462
def ang(f):   # 90° = patul jos
    if f <= UP[1]: return 90*(1-ease((f-UP[0])/(UP[1]-UP[0])))
    return 90*ease((f-DOWN[0])/(DOWN[1]-DOWN[0]))
def empty(n, loc=(0, 0, 0), parent=None):
    e = bpy.data.objects.new(n, None); C.objects.link(e); e.location = loc
    if parent: e.parent = parent
    return e
PV = empty("ax", (CX, K.PIV[0], K.PIV[1])); DE = empty("birou")
for f in range(0, N+1):
    if f < UP[0]-1 or UP[1]+1 < f < DOWN[0]-1 or f > DOWN[1]+1: continue
    a = math.radians(ang(f)); key(PV, f, rotation_euler=(a, 0, 0)); y, z = K.desk(a); key(DE, f, location=(CX, y, z))
def onbed(lo, hi): return (lo[0], lo[1], lo[2]), (hi[0], hi[1], hi[2])   # coordonate locale (x față de mijloc, n, s)
def hang(o, p): o.parent = p; return o
EV = []; BEDW = []
bx = [q for q in foldG["boxes"] if q["rmMod"] == "C1 Bed box"]; zf = max(q["z1"] for q in bx); wx = max(q["x1"] for q in bx)
for i, q in enumerate(bx):
    lo = (q["x0"]/1000-wx/2000, K.NF+(zf-q["z1"])/1000, K.S0+q["y0"]/1000); hi = (q["x1"]/1000-wx/2000, K.NF+(zf-q["z0"])/1000, K.S0+q["y1"]/1000)
    o = fluted(f"b{i}", lo, hi, NUT, .025, .0085) if q["rmRole"] == "frontale" else box(f"b{i}", lo, hi, NUT); hang(o, PV); BEDW.append((lo, hi))
def soft(name, lo, hi, mat, r=.05, amp=.0, seed=0, puff=0, cuts=28):
    # corp moale: cutie subdivizată, muchii rotunjite, cute din zgomot
    from mathutils import noise
    import bmesh
    bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1); bmesh.ops.subdivide_edges(bm, edges=bm.edges[:], cuts=cuts, use_grid_fill=True); c = [(a+b)/2 for a, b in zip(lo, hi)]; d = [b-a for a, b in zip(lo, hi)]
    for v in bm.verts:
        p = [v.co[i]*d[i] for i in range(3)]; q = [max(-(d[i]/2-r), min(d[i]/2-r, p[i])) for i in range(3)]; w = Vector([p[i]-q[i] for i in range(3)])
        if w.length > 1e-6: w = w.normalized()*r
        P_ = Vector(q)+w
        if puff: u, t = 2*v.co.x, 2*v.co.z; P_.y *= 1-puff*max(abs(u), abs(t))**2.5
        if amp: s_ = Vector((P_.x*4+seed, P_.y*3, P_.z*2.6)); P_.y += amp*(noise.noise(s_)+.55*noise.noise(s_*2.3)); P_.x += amp*.4*noise.noise(s_+Vector((9, 0, 0)))
        v.co = P_
    me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free(); uvbox(me, 2)
    for p in me.polygons: p.use_smooth = True
    return add(name, me, mat, c)
hw_ = wx/2000-.022
hang(soft("saltea", (-hw_, -.058, K.S0+.022), (hw_, .135, K.S0+K.LEN-.022), LINEN, .035, .002), PV)
hang(soft("pilota", (-hw_-.005, .10, .48), (hw_+.005, .185, K.S0+K.LEN-.03), DUV, .04, .016, 3, cuts=60), PV)
hang(soft("rever", (-hw_-.003, .115, .40), (hw_+.003, .195, .58), LINEN, .035, .010, 5, cuts=40), PV)
hang(soft("patura", (-hw_-.012, .12, 1.30), (hw_+.012, .205, 1.66), THR, .035, .012, 8, cuts=50), PV)
for k in (-1, 1): hang(soft("perna", (k*.35-.30, .125, -.06), (k*.35+.30, .238, .36), LINEN, .05, .006, 11+k, .72, cuts=30), PV)
for s_ in (.16, 1.10): hang(box("chinga", (-hw_, .19 if s_ > 1 else .236, s_-.02), (hw_, .194 if s_ > 1 else .24, s_+.02), STEEL, 0), PV).hide_render = True
# picioarele patului: se pliază pe față; suporții axului stau pe podea
LG = empty("picioare", (0, K.NF-.012, 1.70), PV)
for x in (-.55, .55): hang(box("pic", (x-.014, -.012, -.408), (x+.014, .004, 0), STEEL, .002), LG)
hang(box("talpa", (-.564, -.012, -.408), (.564, .004, -.384), STEEL, .002), LG)
for f in range(0, N+1):
    if f in (0, N) or UP[0] <= f <= UP[1]+1 or DOWN[0] <= f <= DOWN[1]+1: key(LG, f, rotation_euler=(-math.radians(90)*ease((ang(f)-25)/60), 0, 0))
for x in (-1, 1): box("suport", (CX+x*.70-.022, K.PIV[0]-.03, .0), (CX+x*.70+.022, K.PIV[0]+.03, .355), STEEL, .002); hang(box("placa", (x*.70-.022, -.03, -.113), (x*.70+.022, .03, .0), STEEL, .002), PV); hang(box("brat", (x*.60-.012, K.A[0]-.012, K.A[1]-.03), (x*.60+.012, K.NF, K.A[1]+.004), STEEL, .002), PV)
ARMS = [o for o in bpy.data.objects if o.name.startswith("brat")]
# ---------- montajul ----------
def conv(q): return (q["x0"]/1000, -q["z1"]/1000, q["y0"]/1000), (q["x1"]/1000, -q["z0"]/1000, q["y1"]/1000)
ORD = ["A3 Bed niche", "A2 Bookcase", "A4 Bookcase", "A1 Wardrobe", "A5 Wardrobe", "B3 Upper", "B2 Upper", "B4 Upper", "B1 Upper", "B5 Upper"]; RO = {"schienale": 0, "fianco": 1, "base": 2, "cielo": 3, "ripiano": 4, "frontale": 5}
P = [dict(q, i=i) for i, q in enumerate(wallG["boxes"])]
carc = sorted([q for q in P if q["rmRole"] != "frontale"], key=lambda q: (ORD.index(q["rmMod"]), RO[q["rmRole"]], q["y0"])); doors = sorted([q for q in P if q["rmRole"] == "frontale"], key=lambda q: (-abs((q["x0"]+q["x1"])/2000-CX) if q["y0"] > 2000 else 9, q["x0"]))
T0, T1 = 34, 176; land = [round((T0+(T1-T0)*((k+1)/len(carc))**.72)/3.75)*3.75 for k in range(len(carc))]
WV = []
for q, t in list(zip(carc, land))+list(zip(doors, [191.25, 191.25, 195, 195, 198.75, 198.75, 206.25, 210])):
    lo, hi = conv(q); c = Vector([(a+b)/2 for a, b in zip(lo, hi)]); d = [b-a for a, b in zip(lo, hi)]; r = q["rmRole"]; nm = f"p{q['i']}"; sx = -1 if c.x < CX else 1; dur = 12; nis = q["rmMod"] == "A3 Bed niche"
    o = fluted(nm, lo, hi, NUT, .025, .0085) if r == "frontale" else box(nm, lo, hi, NUT)
    off = {"fianco": (sx*.3, -1.7, .7), "base": (0, -1.7, 0), "cielo": (0, -1.3, .5), "schienale": (0, 0, 2.5) if nis else (sx*2.0, -.6, .15), "ripiano": (sx*.3, -1.6, .2), "frontale": (sx*.2, -2.2, .1)}[r]; off = Vector(off)
    rot = (0, 0, 0) if nis else {"fianco": (0, 0, sx*.8), "base": (.5, 0, 0), "cielo": (-.7, 0, .2), "schienale": (0, 0, sx*.3), "ripiano": (.6, 0, .4*sx), "frontale": (0, 0, sx*.5)}[r]
    s = t-dur; show(o, int(s))
    for f in range(int(s), int(math.ceil(t))+1): k = 1-out((f-s)/dur)**1.3; key(o, f, location=c+off*k, rotation_euler=[a*k for a in rot])
    key(o, math.ceil(t)+1, location=c, rotation_euler=(0, 0, 0))
    w = wire("w"+nm, d); w.location = c; show(w, max(3, int(s)-10), int(t))
    for f, h in ((XR[0]+4+int(abs(c.x-CX)*8), False), (XR[1]-8, True)): w.hide_render = h; w.keyframe_insert("hide_render", frame=f)
    EV.append((round(t/FPS, 3), q["rmMod"], r, round(d[0]*d[1]*d[2]*1e3, 2), round(c.x, 2)))
for lo, hi in BEDW:   # conturul cutiei patului, în radiografie
    w = wire("wb", [b-a for a, b in zip(lo, hi)]); w.parent = PV; w.location = [(a+b)/2 for a, b in zip(lo, hi)]; show(w, XR[0]+4, XR[1]-8)
# blatul: vine pe brațe
dq = next(q for q in foldG["boxes"] if q["rmMod"] == "C2 Desk top"); dw = (dq["x1"]-dq["x0"])/2000; dd = (dq["z1"]-dq["z0"])/1000; assert abs(dd-.55) < 1e-6
DT = empty("blatul", (0, 0, 0), DE); hang(box("blat", (-dw, K.DESK_Y[1]-dd, K.DESK_Z[0]), (dw, K.DESK_Y[1], K.DESK_Z[1]), TOPM, .003, 0), DT); show(bpy.data.objects["blat"], DESKT-13)
for f in range(DESKT-13, DESKT+1): k = 1-out((f-DESKT+13)/13)**1.3; key(DT, f, location=(0, -1.5*k, .35*k), rotation_euler=(.35*k, 0, 0))
key(DT, DESKT+1, location=(0, 0, 0), rotation_euler=(0, 0, 0)); EV.append((round(DESKT/FPS, 3), "C2 Desk top", "blat", 28.6, CX))
for o in ARMS: show(o, DESKT-13)
for v in XRAY:
    for f, a in ((XR[0], 0), (XR[0]+14, 1), (XR[1]-14, 1), (XR[1], 0)): v.default_value = a; v.keyframe_insert("default_value", frame=f)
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
for m in ("A2 Bookcase", "A4 Bookcase"):
    for k, q in enumerate(sorted([q for q in P if q["rmMod"] == m and q["rmRole"] == "fianco"], key=lambda q: q["x0"])):
        lo, hi = conv(q); x = hi[0]+.003 if k == 0 else lo[0]-.003; show(box("led", (x-.0025, lo[1]+.03, lo[2]+.02), (x+.0025, lo[1]+.038, hi[2]-.02), LED, 0), 214)
# banda LED de sub pat: se aprinde când coboară, ca să se vadă cafeaua
UL = area("subpat", (CX, -.30, .33), (1.2, .06), 0, (1, .62, .32), (CX, -1.4, .05))
for f, k in ((DOWN[0]+10, 0), (DOWN[0]+45, 16), (OFF+3, 16), (OFF+13, 0)): UL.data.energy = k; UL.data.keyframe_insert("energy", frame=f)
for l in LT:   # „Good night.”: lumina se stinge, rămâne banda LED, apoi și ea
    E = l.data.energy
    for f, k in ((0, 1), (OFF, 1), (OFF+1, .03), (OFF+9, .02), (OFF+13, .0)): l.data.energy = E*k; l.data.keyframe_insert("energy", frame=f)
le = LED.node_tree.nodes["Principled BSDF"].inputs["Emission Strength"]
for f, k in ((0, 14), (OFF+3, 14), (OFF+13, 0)): le.default_value = k; le.keyframe_insert("default_value", frame=f)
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
        key(e, drop+1, location=loc); EV.append((round(drop/FPS, 3), "decor", n, 0, round(loc[0], 2)))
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
for m in ("A2 Bookcase", "A4 Bookcase"):
    L = [conv(q) for q in P if q["rmMod"] == m and q["rmRole"] in ("base", "ripiano")]; z = sorted(a[1][2] for a in L); F_ = [conv(q) for q in P if q["rmMod"] == m and q["rmRole"] == "fianco"]; xa, xb = min(a[1][0] for a in F_), max(a[0][0] for a in F_); r4 = m[1] == "4"
    Kd = ["b", "ceramic_vase_01", "b", "potted_plant_04", "b", "brass_vase_01", "b"] if not r4 else ["ceramic_vase_02", "b", "mantel_clock_01", "b", "ceramic_vase_04", "b", "potted_plant_02"]
    for i, zz in enumerate(z[:7]):
        t = 200+i*4+(2 if r4 else 0)
        if Kd[i] == "b": books(xa+.03, -.14, zz, .37 if i % 4 else .27, t)
        else: put(Kd[i], ((xa+xb)/2, -.22, zz), random.uniform(-25, 25), h=.21, drop=t)
def ondesk(objs, t, frm=(0, -.5, .12), n=8):
    e = empty("pe", (0, 0, 0), DE)
    for o in objs: hang(o, e); show(o, t-n)
    for f in range(t-n, t+1): k = 1-ease((f-t+n)/n); key(e, f, location=[a*k for a in frm])
    key(e, t+1, location=(0, 0, 0)); return e
zt = K.DESK_Z[1]; GREY = flat("alu", (.32, .33, .35), .35, .9); SCRN = bpy.data.materials.new("ecran"); SCRN.use_nodes = True; nn = SCRN.node_tree.nodes; em = nn.new("ShaderNodeEmission"); em.inputs[0].default_value = (.8, .75, .68, 1); em.inputs[1].default_value = .9; SCRN.node_tree.links.new(em.outputs[0], nn["Material Output"].inputs[0])
if os.path.exists(f"{GEO}/ecran.png"): ti = nn.new("ShaderNodeTexImage"); ti.image = img(f"{GEO}/ecran.png"); SCRN.node_tree.links.new(ti.outputs[0], em.inputs[0])
def laptop(pfx, xc):
    b1 = box(pfx+"lb", (xc-.16, -.10, zt), (xc+.16, .115, zt+.013), GREY, .004); b2 = box(pfx+"lk", (xc-.145, -.01, zt+.013), (xc+.145, .095, zt+.0135), BLACK, 0); a = math.radians(14); hy, hz = .115, zt+.012; w2, h2 = .16, .208
    def qd(n, off, mr, mat):
        me = bpy.data.meshes.new(n); dy, dz = math.sin(a), math.cos(a); y0, z0 = hy-off*dz, hz+off*dy
        me.from_pydata([(xc-w2+mr, y0+dy*mr, z0+dz*mr), (xc+w2-mr, y0+dy*mr, z0+dz*mr), (xc+w2-mr, y0+dy*(h2-mr), z0+dz*(h2-mr)), (xc-w2+mr, y0+dy*(h2-mr), z0+dz*(h2-mr))], [], [(0, 1, 2, 3)]); u = me.uv_layers.new(name="UVMap").data
        for i, c in enumerate(((0, 0), (1, 0), (1, 1), (0, 1))): u[i].uv = c
        return add(n, me, mat)
    p1 = qd(pfx+"le", 0, 0, GREY); so = p1.modifiers.new("s", "SOLIDIFY"); so.thickness = .006; so.offset = 0; p2 = qd(pfx+"ln", .0036, .003, BLACK); p3 = qd(pfx+"ls", .0042, .009, SCRN); return [b1, b2, p1, p2, p3]
ondesk(laptop("", -.10), 226)
def lathe(name, prof, mat, loc, n=48):
    v = [(r*math.cos(2*math.pi*k/n), r*math.sin(2*math.pi*k/n), z) for r, z in prof for k in range(n)]; f = [(i*n+k, i*n+(k+1) % n, (i+1)*n+(k+1) % n, (i+1)*n+k) for i in range(len(prof)-1) for k in range(n)]
    me = bpy.data.meshes.new(name); me.from_pydata(v, [], f+[tuple(range(n))[::-1]] + ([tuple(range((len(prof)-1)*n, len(prof)*n))] if name.startswith("cafea") else [])); me.update()
    for p in me.polygons: p.use_smooth = len(p.vertices) == 4
    return add(name, me, mat, loc)
CER = flat("ceramica", lin("e8e0d2"), .35); COF = flat("cafeaM", (.035, .012, .004), .06); MX, MY = .26, -.08
mug = lathe("cana", [(.026, 0), (.036, .004), (.041, .03), (.042, .09), (.0405, .093), (.0385, .09), (.0375, .03), (.033, .008), (.001, .007)], CER, (MX, MY, zt)); cof = lathe("cafea", [(.0384, .0755), (.0386, .0765)], COF, (MX, MY, zt))
cu = bpy.data.curves.new("toarta", "CURVE"); cu.dimensions = "3D"; cu.bevel_depth = .0055; sp = cu.splines.new("BEZIER"); sp.bezier_points.add(2)
for p, c, h in zip(sp.bezier_points, ((.040, 0, .075), (.070, 0, .050), (.039, 0, .022)), (.018, .018, .018)): p.co = c; p.handle_left_type = p.handle_right_type = "AUTO"
cu.materials.append(CER); th = bpy.data.objects.new("toarta", cu); C.objects.link(th); th.location = (MX, MY, zt); th.rotation_euler = (0, 0, -.5)
sau = lathe("farf", [(.03, 0), (.065, .008), (.066, .010), (.03, .004), (.001, .004)], CER, (MX, MY, zt)); 
for o in (mug, cof, th): o.location.z += .004
ondesk([mug, cof, th, sau], MUGT, (0, -.35, .16), 10)
ondesk([box("caiet", (-.50, -.10, zt), (-.35, .08, zt+.014), flat("caietM", lin("8a3b22"), .7), .002), box("pix", (-.33, -.08, zt), (-.322, .06, zt+.008), BLACK, .002)], 230)
for n, t, a in (("laptop", 226, .02), ("caiet", 230, -.42), ("cana", MUGT, MX)): EV.append((round(t/FPS, 3), "decor", n, 0, round(CX+a, 2)))
CH = put("dining_chair_02", (CX-.15, -1.12, 0), 180, s=.92); show(CH, 206)
for f in range(206, 221): k = 1-out((f-206)/14); key(CH, f, location=(CX-.15, -1.12-1.6*k, 0))
for f in range(320, 337): k = ease((f-320)/16); key(CH, f, location=(CX-.15-1.22*k, -1.12-.25*k, 0), rotation_euler=(0, 0, math.radians(180-70*k)))
EV += [(7.333, "decor", "scaun", 0, 1.55), (10.7, "misc", "scaun_out", 0, 1.0), (round(UP[1]/FPS, 3), "misc", "pat_sus", 0, CX), (round(DOWN[0]/FPS, 3), "misc", "pat_pleaca", 0, CX), (round(DOWN[1]/FPS, 3), "misc", "pat_jos", 0, CX), (round(OFF/FPS, 3), "misc", "lumina", 0, .3)]
# cadrul 0: laptopul de azi, pe pat
L0 = laptop("z", 0); z0 = empty("pepat", (CX+.18, -1.45, K.PIV[1]+.19-zt)); z0.rotation_euler = (0, 0, .35)
for o in L0: hang(o, z0); o.hide_render = False; o.keyframe_insert("hide_render", frame=0); o.hide_render = True; o.keyframe_insert("hide_render", frame=16)
key(z0, 3, location=tuple(z0.location))
for f in range(4, 17): k = ((f-3)/13)**1.7; key(z0, f, location=(CX+.18+2.0*k, -1.45-1.3*k, K.PIV[1]+.19-zt+.9*k), rotation_euler=(0, 0, .35-1.2*k))
# ---------- camera ----------
cd = bpy.data.cameras.new("cam"); cam = bpy.data.objects.new("cam", cd); C.objects.link(cam); sc.camera = cam; cd.sensor_fit = "VERTICAL"; cd.sensor_height = 24; cd.clip_start = .01
FV = 65; HOME = ((2.35, -4.95, 1.72), (1.66, -.9, .92)); mx = CX+MX
KF = [(0, *HOME), (10, *HOME), (50, (2.15, -4.95, 1.62), (1.68, -.3, 1.16)), (110, (1.2, -4.95, 1.75), (1.7, 0, 1.22)), (176, (2.3, -4.9, 1.55), (1.7, 0, 1.24)), (214, (1.7, -5.0, 1.42), (1.7, 0, 1.24)), (240, (1.75, -4.75, 1.4), (1.7, 0, 1.2)), (288, (2.75, -4.45, 1.85), (1.66, -.2, 1.12)), (318, (2.35, -3.2, 1.35), (1.85, -.5, .9)),
      (338, (mx+.22, -1.72, 1.14), (mx-.05, -.62, .82)), (372, (mx+.30, -1.75, .92), (mx-.05, -.66, .62)), (400, (mx+.62, -2.15, .42), (mx-.1, -.75, .26)), (424, (2.9, -3.1, .55), (1.75, -.9, .36)), (456, (2.42, -4.85, 1.62), (1.66, -.9, .9)), (480, *HOME)]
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
