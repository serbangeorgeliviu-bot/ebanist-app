# Scena Cycles a clipului „Hide this room”: panourile vin 1:1 din modelul Ebanist (export.cjs), decorul din Poly Haven (CC0).
#   python scene.py <geo> <assets> <out> frames 0,60,120 [w h spp]   |   range a b   |   screen (imaginea monitorului, 16:9, cadrul 0)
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
    uv = n.new("ShaderNodeUVMap"); uv.uv_map = "UVMap"; mp = n.new("ShaderNodeMapping"); mp.inputs["Scale"].default_value = (scale, scale, 1); l.new(uv.outputs[0], mp.inputs[0])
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
NUT = wood("nuc", "walnut_veneer_02", 1.7, .92, (.86, .74, .64), .9, .38, True); NUTO = wood("nucB", "walnut_veneer_02", 1.7, .92, (.86, .74, .64), .9, .38)
FLOOR = wood("podea", "herringbone_parquet", 1.0, .75, (.95, .9, .85), .55, .3)
WALL = flat("perete", lin("c4c2bd"), .9); WALLX = flat("pereteX", lin("c4c2bd"), .9, xray=True); OWALL = flat("pereteBirou", lin("6d4a38"), .9); CEIL = flat("tavan", lin("d4d3d0"), .9)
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
OY = .1+2.1; OX = .5   # biroul: peretele lui din spate la y=2.2, centrat pe trecere
def conv(q, office):
    dx, dy = (OX, OY) if office else (0, 0); return (q["x0"]/1000+dx, dy-q["z1"]/1000, q["y0"]/1000), (q["x1"]/1000+dx, dy-q["z0"]/1000, q["y1"]/1000)
wallG, offG = (json.load(open(f"{GEO}/{k}.json")) for k in ("wall", "office"))
for i, q in enumerate(offG["boxes"]):
    lo, hi = conv(q, True); fl = q["rmRole"] == "cassetto_frontale"
    (fluted(f"o{i}", lo, hi, NUTO, .025, .0085) if fl else box(f"o{i}", lo, hi, NUTO))
# ---------- montajul peretelui: ordinea ține trecerea deschisă până la ultima ușă ----------
ORD = ["A2 Bookcase", "A4 Bookcase", "A1 Closet", "A5 Closet", "B2 Upper", "B4 Upper", "B1 Upper", "B5 Upper", "A3 Passage", "B3 Upper"]; RO = {"fianco": 0, "base": 1, "cielo": 2, "schienale": 3, "ripiano": 4, "frontale": 5}
P = [dict(q, i=i) for i, q in enumerate(wallG["boxes"])]
carc = sorted([q for q in P if q["rmRole"] != "frontale"], key=lambda q: (ORD.index(q["rmMod"]), RO[q["rmRole"]], q["y0"]))
DORD = ["B1 Upper", "B5 Upper", "B2 Upper", "B4 Upper", "B3 Upper", "A1 Closet", "A5 Closet", "A3 Passage"]
doors = sorted([q for q in P if q["rmRole"] == "frontale"], key=lambda q: (DORD.index(q["rmMod"]), q["x0"]))
EV = []; T0, T1 = 11, 188
def land(n):   # sosiri care accelerează, așezate pe șaisprezecimi (120 BPM = 15 cadre pe bătaie)
    return [round((T0+(T1-T0)*((k+1)/n)**.66)/3.75)*3.75 for k in range(n)]
XR = (268, 340)
DOORO = {}
for q, t in list(zip(carc, land(len(carc)))) + list(zip(doors, [195, 195, 199, 199, 202.5, 202.5, 210, 210, 225, 232.5])):
    lo, hi = conv(q, False); c = Vector([(a+b)/2 for a, b in zip(lo, hi)]); d = [b-a for a, b in zip(lo, hi)]; door = q["rmRole"] == "frontale"; nm = f"p{q['i']}"
    o = fluted(nm, lo, hi, NUT, .025, .0085) if door else box(nm, lo, hi, NUT); pas = door and q["rmMod"] == "A3 Passage"
    sx = -1 if c.x < 1.7 else 1; r = q["rmRole"]; dur = 13 if not pas else 11
    off = Vector((0, -2.6, .0)) if door else {"fianco": Vector((sx*.25, -1.8, .9)), "base": Vector((0, -2.0, -.05)), "cielo": Vector((0, -1.4, 1.3)), "schienale": Vector((sx*2.2, -1.2, .15)), "ripiano": Vector((0, -1.7, .25))}[r]
    rot = {"fianco": (0, 0, sx*.9), "base": (.6, 0, 0), "cielo": (-.8, 0, .2), "schienale": (0, 0, sx*.35), "ripiano": (.7, 0, .4*sx), "frontale": (0, 0, sx*.5)}[r]
    s = t-dur; show(o, int(s))
    if pas:   # ușa se închide pe balamale: vine deja la locul ei, deschisă, și se trântește
        left = c.x < 1.7; hx = lo[0] if left else hi[0]; e = bpy.data.objects.new("piv"+nm, None); e.location = (hx, hi[1], c.z); C.objects.link(e); o.parent = e; o.location = c-Vector(e.location); DOORO[left] = e; o.hide_render = False
        sg = -1 if left else 1
        for f in range(int(s)-8, int(t)+1): key(e, f, rotation_euler=(0, 0, sg*math.radians(105)*(1-ease((f-s)/dur)**1.6)))
        for f, a in ((t+2, 1.2), (t+4, 0)): key(e, f, rotation_euler=(0, 0, sg*math.radians(a)))
        show(o, int(s)-8)
        for f in range(361, 401, 1): key(e, f, rotation_euler=(0, 0, sg*math.radians(108)*ease((f-361)/38)))
    else:
        for f in range(int(s), int(math.ceil(t))+1): k = 1-out((f-s)/dur)**1.3; key(o, f, location=c+off*k, rotation_euler=[a*k for a in rot])
        key(o, math.ceil(t)+1, location=c, rotation_euler=(0, 0, 0))
    w = wire("w"+nm, d); w.location = c
    if pas: w.hide_render = True; w.keyframe_insert("hide_render", frame=-1)
    else:
        show(w, max(3, int(s)-10), int(t))
    # în radiografie muchiile revin
    x0 = XR[0]+4+int(abs(c.x-1.7)*8); 
    for f, h in ((x0, False), (XR[1]-8, True)): w.hide_render = h; w.keyframe_insert("hide_render", frame=f)
    EV.append((round(t/FPS, 3), q["rmMod"], r, round(d[0]*d[1]*d[2]*1e3, 2), round(c.x, 2)))
json.dump(EV, open(f"{OUT}/events.json", "w"))
# feroneria reală (Minifix și balamale, pozițiile din modelul de operații), văzută numai în radiografie
base = {}
for q in P: base.setdefault(q["rmMod"], []).append(q)
hwme = bpy.data.meshes.new("hw"); bpy_v, bpy_f = [], []
for mod, L in wallG["hw"].items():
    x0, y0 = min(q["x0"] for q in base[mod] if q["kind"] == "p"), min(q["y0"] for q in base[mod] if q["kind"] == "p")
    for h in L:
        if h["type"] not in ("minifix", "cerniera") or not h.get("w"): continue
        r = .009 if h["type"] == "minifix" else .02; cx, cy, cz = (x0+h["w"][0])/1000, -h["w"][2]/1000, (y0+h["w"][1])/1000; b0 = len(bpy_v)
        bpy_v += [(cx+a*r, cy+b*r, cz+c*r) for a in (-1, 1) for b in (-1, 1) for c in (-1, 1)]; bpy_f += [tuple(b0+i for i in t) for t in ((0, 1, 3, 2), (4, 6, 7, 5), (0, 4, 5, 1), (2, 3, 7, 6), (0, 2, 6, 4), (1, 5, 7, 3))]
hwme.from_pydata(bpy_v, [], bpy_f); hwme.update(); H = add("hw", hwme, BRASS); H.visible_diffuse = H.visible_glossy = H.visible_shadow = False; show(H, XR[0]+8, XR[1]-6)
for v in XRAY:
    for f, a in ((XR[0], 0), (XR[0]+14, 1), (XR[1]-14, 1), (XR[1], 0)): v.default_value = a; v.keyframe_insert("default_value", frame=f)
# ---------- camera: pereți, podea, tavan ----------
ZC, D = 2.64, 6.0
box("podea", (-.1, -D, -.05), (3.5, OY+.1, 0), FLOOR, 0, 0); box("stg", (-.1, -D, 0), (0, .1, ZC), WALL, 0); box("dr", (3.4, -D, 0), (3.5, .1, ZC), WALL, 0); box("spateCam", (-.1, -D-.1, 0), (3.5, -D, ZC), WALL, 0); box("tavan", (-.1, -D, ZC), (3.5, .1, ZC+.05), CEIL, 0)
box("zs", (0, .002, 0), (1.218, .1, ZC), WALLX, 0); box("zd", (2.182, .002, 0), (3.4, .1, ZC), WALLX, 0); box("zt", (1.218, .002, 2.082), (2.182, .1, ZC), WALLX, 0)
box("bs", (OX-.1, .1, 0), (OX, OY+.1, ZC), OWALL, 0); box("bd", (OX+2.4, .1, 0), (OX+2.5, OY+.1, ZC), OWALL, 0); box("bb", (OX-.1, OY, 0), (OX+2.5, OY+.1, ZC), OWALL, 0); box("bt", (OX-.1, .1, ZC-.05), (OX+2.5, OY+.1, ZC), OWALL, 0)
def area(name, loc, size, e, col, tgt=None, vis=False, spread=None):
    l = bpy.data.lights.new(name, "AREA"); l.shape = "RECTANGLE"; l.size, l.size_y = size; l.energy = e; l.color = col
    o = bpy.data.objects.new(name, l); o.location = loc; C.objects.link(o); o.visible_camera = vis
    if spread: l.spread = spread
    if tgt: o.rotation_euler = (Vector(tgt)-Vector(loc)).to_track_quat("-Z", "Y").to_euler()
    return o
KEY = area("cheie", (.35, -3.9, 2.3), (1.2, 1.2), 34, (1, .9, .78), (2.0, 0, 1.0)); area("umplere", (1.7, -3.2, 2.6), (2.8, 3.5), 13, (.62, .78, 1), (1.7, -3.2, 0)); area("razant", (1.7, -.95, 2.6), (3.2, .12), 26, (1, .8, .58), (1.7, -.38, .6))
area("birou", (OX+1.2, .9, 2.5), (1.4, .8), 70, (1, .76, .5), (OX+1.2, 1.2, 0))
def leds(G, office, mods, t=None):
    for m in mods:
        L = [q for q in G["boxes"] if q["rmMod"] == m and q["rmRole"] == "fianco"]
        for k, q in enumerate(sorted(L, key=lambda q: q["x0"])):
            lo, hi = conv(q, office); x = hi[0]+.003 if k == 0 else lo[0]-.003
            o = box("led", (x-.0025, lo[1]+.03, lo[2]+.02), (x+.0025, lo[1]+.038, hi[2]-.02), LED, 0)
            if t: show(o, t)
leds(offG, True, ["C1 Shelves", "C2 Shelves", "C3 Shelves"]); leds(wallG, False, ["A2 Bookcase", "A4 Bookcase"], 240)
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
def shelvesOf(G, office, m):
    L = [q for q in G["boxes"] if q["rmMod"] == m]; z = sorted(conv(q, office)[1][2] for q in L if q["rmRole"] in ("base", "ripiano")); f = [conv(q, office) for q in L if q["rmRole"] == "fianco"]; return z, min(a[1][0] for a in f), max(a[0][0] for a in f)
dt = 206
for m in ("A2 Bookcase", "A4 Bookcase"):
    z, xa, xb = shelvesOf(wallG, False, m); K = [("b", "ceramic_vase_01"), ("potted_plant_04", "b"), ("b", "brass_vase_01"), ("ceramic_vase_03", "b"), ("b", "mantel_clock_01"), ("antique_ceramic_vase_01", "b")]
    if m[1] == "4": K = [("ceramic_vase_02", "b"), ("b", "ceramic_vase_01"), ("mantel_clock_01", "b"), ("b", "ceramic_vase_04"), ("potted_plant_02", "b"), ("b", "brass_vase_03")]
    for i, zz in enumerate(z):
        for side, it in enumerate(K[i % 6]):
            t = dt+(i*2+side)*2+(1 if m[1] == "4" else 0)
            if it == "b": books(xa+.02 if side == 0 else xb-.02-.24, -.12, zz, .235, t)
            else: put(it, ((xa+.14) if side == 0 else (xb-.14), -.2, zz), random.uniform(-25, 25), h=.11 if it in ("Camera_01", "tea_set_01") else .21, drop=t)
for j, m in enumerate(("C1 Shelves", "C2 Shelves", "C3 Shelves")):
    z, xa, xb = shelvesOf(offG, True, m)
    for i, zz in enumerate(z):
        books(xa+.03, OY-.03, zz, .3 if (i+j) % 2 else .42, hmax=.25); it = ["ceramic_vase_03", "brass_vase_01", "potted_plant_02", "ceramic_vase_01", "antique_ceramic_vase_01", "ceramic_vase_04"][(i*2+j) % 6]; put(it, (xb-.15, OY-.14, zz), 20*i, h=.13 if it == "Camera_01" else .2)
DT = .74 if max(q["y1"] for q in offG["boxes"] if q["rmMod"] == "D3 Desk top") < 741 else max(q["y1"] for q in offG["boxes"] if q["rmMod"] == "D3 Desk top")/1000
MX, MY, MZ = 1.7, OY-.34, DT+.30; MW, MH = .64, .36
box("mon", (MX-MW/2-.008, MY, MZ-MH/2-.008), (MX+MW/2+.008, MY+.025, MZ+MH/2+.008), BLACK, .003); box("picior", (MX-.03, MY+.03, DT), (MX+.03, MY+.045, MZ), BLACK, .002); box("talpa", (MX-.13, MY-.05, DT), (MX+.13, MY+.12, DT+.01), BLACK, .003)
sm = bpy.data.materials.new("ecran"); sm.use_nodes = True; nn = sm.node_tree.nodes; em = nn.new("ShaderNodeEmission"); em.inputs[0].default_value = (.5, .3, .18, 1)
sm.node_tree.links.new(em.outputs[0], nn["Material Output"].inputs[0]); SCR = f"{OUT}/screen.exr"
if os.path.exists(SCR) and MODE != "screen":
    ti = nn.new("ShaderNodeTexImage"); ti.image = img(SCR, "Linear Rec.709"); sm.node_tree.links.new(ti.outputs[0], em.inputs[0])
me = bpy.data.meshes.new("ecran"); me.from_pydata([(-MW/2, 0, -MH/2), (MW/2, 0, -MH/2), (MW/2, 0, MH/2), (-MW/2, 0, MH/2)], [], [(0, 1, 2, 3)]); u = me.uv_layers.new(name="UVMap").data
for i, c in enumerate(((0, 0), (1, 0), (1, 1), (0, 1))): u[i].uv = c
add("ecran", me, sm, (MX, MY-.001, MZ))
box("tast", (MX-.21, MY-.27, DT), (MX+.21, MY-.14, DT+.014), BLACK, .004); put("desk_lamp_arm_01", (OX+.32, OY-.36, DT), 35, h=.5); put("potted_plant_01", (OX+2.12, OY-.33, DT), 0, h=.34); put("mid_century_lounge_chair", (OX+.62, .78, 0), 215, s=.9)
# ---------- camera ----------
cd = bpy.data.cameras.new("cam"); cam = bpy.data.objects.new("cam", cd); C.objects.link(cam); sc.camera = cam; cd.sensor_fit = "VERTICAL"; cd.sensor_height = 24; cd.clip_start = .01
FV = 52; FIN = (MH/2)/math.tan(math.radians(FV/2))
# (cadru, ochi, țintă) — interpolare Catmull-Rom; cadrul 480 = cadrul 0 văzut prin monitor
KF = [(0, (1.7, -4.0, 1.3), (1.7, 0, 1.2)), (34, (1.78, -3.72, 1.34), (1.7, 0, 1.2)), (88, (2.75, -4.1, 1.9), (1.62, 0, 1.12)), (150, (2.35, -4.2, 1.75), (1.68, 0, 1.15)), (200, (1.05, -4.35, 1.5), (1.72, 0, 1.2)), (236, (1.7, -4.5, 1.32), (1.7, 0, 1.25)), (264, (1.7, -4.42, 1.32), (1.7, 0, 1.25)), (305, (2.9, -3.7, 2.05), (1.72, .5, 1.0)), (342, (1.8, -3.5, 1.4), (1.7, 0, 1.15)), (366, (1.7, -3.3, 1.32), (1.7, 0, 1.12)), (400, (1.7, -2.3, 1.3), (1.7, 1.0, 1.1)), (440, (1.7, .15, 1.2), (1.7, MY, MZ+.03)), (466, (1.7, MY-FIN*1.35, MZ+.004), (1.7, MY, MZ)), (480, (1.7, MY-FIN, MZ), (1.7, MY, MZ))]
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
if MODE.startswith("screen"):
    R.image_settings.file_format = "OPEN_EXR"; R.image_settings.color_mode = "RGB"; rend(0, SCR, 1920, 1080, 40)
elif MODE == "frames":
    a = [int(x) for x in REST[1:]]; R.image_settings.file_format = "JPEG"
    for f in REST[0].split(","): t = time.time(); rend(int(f), f"{OUT}/t{int(f):04d}.jpg", *a); print("TIMP", f, round(time.time()-t, 1), flush=True)
else:
    a, b, st = int(REST[0]), int(REST[1]), int(REST[2]) if len(REST) > 2 else 1; ex = [int(x) for x in REST[3:]]; R.image_settings.file_format = "PNG"
    for f in range(a, b, st):
        p = f"{OUT}/f{f:04d}.png"
        if not os.path.exists(p): t = time.time(); rend(f, p, *ex); print("TIMP", f, round(time.time()-t, 1), flush=True)
