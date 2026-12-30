# Scena Cycles a clipului „5 cm”: panourile vin 1:1 din cele două proiecte Ebanist (export.cjs), drumul din moves.py; ușa, hainele, pisica și decorul sunt Poly Haven (CC0) sau desen.
#   python scene.py <geo> <assets> <out> frames 0,60,120 [w h spp]   |   range a b pas w h spp
import bpy, json, sys, os, math, random, glob
from mathutils import Vector, Matrix
GEO, AST, OUT, MODE = sys.argv[1:5]; REST = sys.argv[5:]
os.makedirs(OUT, exist_ok=True); FPS, N = 30, 500; random.seed(7)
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
OAK = wood("stejar", "oak_veneer_01", .82, .72, (1, .95, .87), .9, .45); SAGE = flat("verde", lin("7d9070"), .5)
CEIL = flat("tavan", lin("d4d3d0"), .9); WIRE = flat("sarma", (.95, .16, .025), em=1.3); WALL = flat("perete", lin("d2b29c"), .9); CREAM = flat("crem", lin("e6dccb"), .95); PLUM = flat("perna", lin("b5562f"), .95)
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
GEO_ = {k: json.load(open(f"{GEO}/{k}.json")) for k in ("intero", "diviso")}; EV = []; SP = K.SPLIT; OPEN = 332; random.seed(7)
def conv(q): return (q["x0"]/1000, -q["z1"]/1000, q["y0"]/1000), (q["x1"]/1000, -q["z0"]/1000, q["y1"]/1000)
def ev(f, m, r, v=0, x=1.7): EV.append((round(f/FPS, 3), m, r, v, round(x, 2)))
# ---------- camera de zi (stânga) = hol, camera (dreapta) = dormitor, peretele cu ușa la mijloc, tăiat în față ----------
FLOOR = wood("podea", "herringbone_parquet", 1.0, .75, (1, .96, .9), .55, .32); ZC, D, XL, XR, WT = K.ZC, 6.0, -6.5, K.XR, K.WT; HALL = flat("hol", lin("8f9d88"), .9); TRIM = flat("toc", lin("ece6da"), .45); CUT = flat("sectiune", lin("e2d9cb"), .9)
box("podea", (XL, -D, -.05), (XR+.1, .1, 0), FLOOR, 0, 0); box("tavan", (XL, -D, ZC), (XR+.1, .1, ZC+.05), CEIL, 0); box("spate", (XL, -D-.1, 0), (XR+.1, -D, ZC), WALL, 0)
box("fundHol", (XL, -.42, 0), (0, .1, ZC), HALL, 0); box("fund", (WT, 0, 0), (XR, .1, ZC), WALL, 0); box("dr", (XR, -D, 0), (XR+.1, .1, ZC), WALL, 0); box("st", (XL-.1, -D, 0), (XL, .1, ZC), HALL, 0)
Y0, Y1 = K.DY, K.DY+K.DW; FR = Y0-.10
for a, b, m in ((0, WT/2, HALL), (WT/2, WT, WALL)):   # peretele: fiecare față cu culoarea ei
    box("lintou", (a, FR, K.DH), (b, 0, ZC), m, 0); box("jambS", (a, Y1, 0), (b, 0, K.DH), m, 0)
box("taieSus", (-.0005, FR-.002, K.DH), (WT+.0005, FR, ZC), CUT, 0)   # montantul din față lipsește: camera e o secțiune
for lo, hi in (((-.001, FR, K.DH-.001), (WT+.001, Y1, K.DH+.001)), ((-.001, Y1-.001, 0), (WT+.001, Y1+.001, K.DH))): box("glaf", lo, hi, TRIM, 0)
for xa, xb in ((WT, WT+.014),): box("pervaz", (xa, FR, K.DH), (xb, Y1+.07, K.DH+.07), TRIM, .002); box("pervaz", (xa, Y1, 0), (xb, Y1+.07, K.DH), TRIM, .002)
LEAF = box("foaie", (-.80, Y1+.012, .006), (-.004, Y1+.052, K.DH-.004), TRIM, .003); STEEL = flat("inox", (.55, .52, .47), .3, 1)
for z_ in ((.18, .95), (1.10, 1.92)): box("panou", (-.68, Y1+.006, z_[0]), (-.13, Y1+.013, z_[1]), flat("panou", lin("ddd5c6"), .5), .004)
box("maner", (-.75, Y1-.045, 1.02), (-.63, Y1-.030, 1.04), STEEL, .005); box("manerB", (-.75, Y1-.04, 1.022), (-.735, Y1+.014, 1.038), STEEL, .004)
for x0, x1, y in ((XL, -.0, -.42), (WT, XR, 0)): box("plinta", (x0, y-.012, 0), (x1, y, .07), CEIL, 0)
def area(name, loc, size, en, col, tgt=None):
    l = bpy.data.lights.new(name, "AREA"); l.shape = "RECTANGLE"; l.size, l.size_y = size; l.energy = en; l.color = col
    o = bpy.data.objects.new(name, l); o.location = loc; C.objects.link(o); o.visible_camera = False
    if tgt: o.rotation_euler = (Vector(tgt)-Vector(loc)).to_track_quat("-Z", "Y").to_euler()
    return o
area("fereastra", (XR-.05, -3.4, 1.6), (1.6, 1.8), 95, (1, .93, .84), (1.8, -.9, .7)).visible_glossy = False; area("umplere", (2.2, -3.6, 2.6), (3.6, 3.0), 48, (.88, .91, 1), (2.2, -3.2, 0)); area("razant", (2.4, -1.15, 2.6), (3.6, .12), 22, (1, .84, .66), (2.4, -.5, .6))
area("fata", (2.5, -5.2, 2.0), (1.6, 1.2), 42, (1, .95, .88), (2.0, -.3, 1.0)).visible_glossy = False; area("hol", (-2.4, -3.8, 2.6), (4.2, 2.6), 78, (1, .93, .84), (-2.2, -1.2, .5)); area("holRazant", (-2.4, -1.75, 2.6), (4.4, .12), 14, (1, .84, .66), (-2.4, -1.4, .6))
def disc(name, r, z0, z1, mat, loc, par=None, n=72, r1=None):
    r1 = r1 or r; v = [(q*math.cos(2*math.pi*k/n), q*math.sin(2*math.pi*k/n), z) for q, z in ((r, z0), (r1, z1)) for k in range(n)]; me = bpy.data.meshes.new(name); me.from_pydata(v, [], [(k, (k+1) % n, (k+1) % n+n, k+n) for k in range(n)]+[tuple(range(n))[::-1], tuple(range(n, 2*n))]); o = add(name, me, mat, loc, .004); o.parent = par; return o
disc("covor", 1.0, 0, .012, CREAM, (2.45, -2.75, 0), n=128, r1=.99)
# ---------- dulapul întreg și cele două module ----------
HANDLE = flat("maner", lin("2b2622"), .5)
def build(root, bx):   # originea = colțul din dreapta-jos-spate; ușile pe balamale
    x1, doors = max(q["x1"] for q in bx)/1000, []
    fr = sorted((q for q in bx if q["rmRole"] == "frontale"), key=lambda q: q["x0"])
    for j, q in enumerate(bx):
        lo, hi = conv(q); lo = (lo[0]-x1, lo[1], lo[2]); hi = (hi[0]-x1, hi[1], hi[2]); r = q["rmRole"]
        if r == "frontale":
            left = fr.index(q) % 2 == 0; hx = lo[0] if left else hi[0]; h = empty("balama", (hx, hi[1], 0), root); b = fluted("usa", lo, hi, OAK, .025, .0085); b.location = Vector(b.location)-Vector(h.location); b.parent = h; doors.append((h, 1 if left else -1, hx))
        elif r == "asta": o = box("bara", lo, hi, STEEL, .011, 0); o.parent = root
        else: o = box("p", lo, hi, SAGE if r == "schienale" else OAK, .0012); o.parent = root
    return doors
PANELS = len([q for q in GEO_["diviso"]["boxes"] if q["rmRole"] != "asta"]); assert PANELS == 26 == GEO_["diviso"]["info"]["panelPieces"]
RW = empty("intreg"); build(RW, GEO_["intero"]["boxes"]); RM = {}; DOORS = []
for n, k in (("M1", "M1 Appenderia"), ("M2", "M2 Ripiani")): RM[n] = empty(n); DOORS += [(n, *d) for d in build(RM[n], [q for q in GEO_["diviso"]["boxes"] if q["rmMod"] == k])]
def tree(r): return [r]+list(r.children_recursive)
for o in tree(RW): show(o, 0, SP)
for r in RM.values():
    for o in tree(r): show(o, SP)
for f in range(0, SP+1): x, y, _ = K.whole(f); key(RW, f, location=(x, y, 0))
for n, r in RM.items():
    for f in range(SP, 326): x, y, a = K.mod(n, f); key(r, f, location=(x, y, 0), rotation_euler=(0, math.radians(a), 0))
for i, (n, h, sg, hx) in enumerate(DOORS):   # ușile: M1 întâi, apoi M2
    a = OPEN+i*5
    for f in range(a, a+27): key(h, f, rotation_euler=(0, 0, -sg*math.radians(104)*ease((f-a)/26)))
    key(h, 0, rotation_euler=(0, 0, 0)); ev(a, "misc", "usa", 0, 1+i*.6)
# ---------- cei 5 cm: banda roșie dintre gol și marginea dulapului, linia de tăiere ----------
RED = flat("rosu", (.95, .06, .02), em=2.2); RED2 = bpy.data.materials.new("rosuT"); RED2.use_nodes = True; nt = RED2.node_tree; em_ = nt.nodes.new("ShaderNodeEmission"); em_.inputs[0].default_value = (1, .07, .02, 1); em_.inputs[1].default_value = 1.5; tr_ = nt.nodes.new("ShaderNodeBsdfTransparent"); mx_ = nt.nodes.new("ShaderNodeMixShader"); mx_.inputs[0].default_value = .62; nt.links.new(tr_.outputs[0], mx_.inputs[1]); nt.links.new(em_.outputs[0], mx_.inputs[2]); nt.links.new(mx_.outputs[0], nt.nodes["Material Output"].inputs[0])
def glow(o): o.visible_diffuse = o.visible_glossy = o.visible_shadow = False; return o
yf = FR-.012; DIM = [glow(box("banda", (-.42, yf, K.DH), (.36, yf+.002, K.H), RED2, 0)), glow(box("l1", (-.42, yf-.002, K.DH-.0035), (.36, yf, K.DH+.0035), RED, 0)), glow(box("l2", (-.42, yf-.002, K.H-.0035), (.36, yf, K.H+.0035), RED, 0))]
for o in DIM:
    show(o, 62, 112); L0 = o.location.x
    for f in range(62, 73): u = K.ease((f-62)/9); key(o, f, scale=(max(.01, u), 1, 1))
bx_, by_, _ = K.whole(SP); CUTL = glow(box("taietura", (-.004, -.002, -.0), (.004, .002, K.H+.02), RED, 0)); CUTL.location = (bx_-1.2, by_-K.P-.02, 0); show(CUTL, 148, SP+3)
for v in CUTL.data.vertices: v.co.z += (K.H+.02)/2
for f in range(148, SP+1): key(CUTL, f, scale=(1, 1, -max(.01, K.ease((f-148)/11))))
CUTL.location.z = K.H+.01
# praf și bucățele de tencuială la lovitură
DUST = flat("tencuiala", lin("e6ddd0"), .95)
for t0, n in ((24, 26), (48, 18)):
    for k in range(n):
        r_ = random.uniform(.003, .011); o = box("praf", (-r_, -r_*.8, -r_*.5), (r_, r_*.8, r_*.5), DUST, 0); show(o, t0, t0+34); p = Vector((random.uniform(-.05, .02), random.uniform(FR-.05, FR+.35), K.DH+random.uniform(-.0, .12))); v = Vector((random.uniform(-1.1, .1), random.uniform(-.7, .1), random.uniform(-.2, .9)))
        for f in range(t0, t0+35, 2): s = (f-t0)/FPS; z = p.z+v.z*s-4.9*s*s; key(o, f, location=(p.x+v.x*s, p.y+v.y*s, max(.004, z)), rotation_euler=(s*9*v.x, s*7, s*8*v.y))
ev(24, "misc", "izbitura", 1, 0); ev(48, "misc", "izbitura", .75, 0); ev(6, "misc", "tarat", .6, -.5); ev(112, "misc", "tarat", 1.0, -1); ev(150, "misc", "taiere", .4, -2); ev(SP+1, "misc", "separa", 0, -2)
for a, x in ((194, 0), (244, 0)): ev(a, "misc", "culcat", 0, x)
for a, b in ((196, 40), (254, 40)): ev(a, "misc", "tarat", b/30, .5)
for a in (256, 310): ev(a, "misc", "ridicat", 0, 1.5)
ev(258, "misc", "tarat", .4, 2.5); ev(312, "misc", "tarat", .3, 1.2); ev(322, "misc", "gata", 0, 1.8)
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
def static(n, loc, rz=0, h=None, mx=9): return put(n, loc, rz, h=h, mx=mx)
static("potted_plant_01", (4.25, -.55, 0), 30, 1.25); static("mid_century_lounge_chair", (4.02, -2.35, 0), -62, .82); static("potted_plant_02", (-5.3, -.8, 0), 0, 1.0)
for x_, w_, h_, c_ in ((-1.75, .50, .68, "b5562f"), (-2.65, .62, .46, "5b2f22"), (-3.5, .44, .60, "c99a4b")):   # tablouri pe hol
    box("rama", (x_-w_/2, -.445, 1.55-h_/2), (x_+w_/2, -.42, 1.55+h_/2), HANDLE, .002); box("pp", (x_-w_/2+.02, -.449, 1.57-h_/2), (x_+w_/2-.02, -.444, 1.53+h_/2), CREAM, 0); box("pata", (x_-w_*.22, -.452, 1.55-h_*.2), (x_+w_*.22, -.448, 1.55+h_*.16), flat("t"+c_, lin(c_), .8), 0)
# ---------- ce e în dulap (apare cât ușile sunt închise) ----------
def inside(o):
    for q in tree(o): show(q, OPEN-3)
    return o
CL = [flat(f"haina{i}", lin(c), .95) for i, c in enumerate(("b5562f", "e9e0d0", "33434a", "8a9a7c", "c99a4b", "6b3527", "d9cbb8", "4a4f52"))]
def garment(par, x, w, h, mat):   # haină pe umeraș: profil cu umeri căzuți, grosime mică, ușor ondulată
    pts = [(-.05, 0), (-w/2, -.075), (-w/2-.015, -.30), (-w/2+.01, -h), (w/2-.01, -h), (w/2+.015, -.30), (w/2, -.075), (.05, 0)]; t = .019; q = len(pts)
    v = [(s*t*(1.25 if i in (3, 4) else .8), y, z) for s in (-1, 1) for i, (y, z) in enumerate(pts)]; f = [tuple(range(q)), tuple(range(q, 2*q))[::-1]]+[(i, i+q, (i+1) % q+q, (i+1) % q) for i in range(q)]
    me = bpy.data.meshes.new("haina"); me.from_pydata(v, [], f); me.update(); o = add("haina", me, mat, (x, -.30, 1.965), .008); o.rotation_euler = (0, 0, random.uniform(-.09, .09)); o.parent = par; inside(o)
    k = box("umeras", (x-.003, -.303, 1.955), (x+.003, -.297, 2.045), STEEL, 0); k.parent = par; inside(k)
def pile(par, x, z, n, w=.36):
    for i in range(n): h_ = random.uniform(.032, .045); o = box("teanc", (x-w/2+random.uniform(0, .012), -.47, z), (x+w/2-random.uniform(0, .012), -.10, z+h_), random.choice(CL), .012); o.parent = par; inside(o); z += h_+.001
def pin(n, par, x, z, h, mx=.4, rz=0): return inside(put(n, (x, -.30, z), rz, h=h, mx=mx, par=par))
A, B2 = RM["M1"], RM["M2"]
u = -1.13
while u < -.66: garment(A, u, random.uniform(.38, .44), random.uniform(.72, 1.02), random.choice(CL)); u += random.uniform(.048, .064)
u = -.54
while u < -.10: garment(A, u, random.uniform(.38, .46), random.uniform(1.0, 1.32), random.choice(CL)); u += random.uniform(.052, .070)
pin("vintage_suitcase", A, -.895, .018, .34, .5); pin("wicker_basket_01", A, -.30, .018, .24, .42); pin("rubber_boots", A, -.30, .524, .28, .34)
pile(B2, -.99, .018, 5); pile(B2, -.60-.12, .018, 3, .14); pin("wicker_basket_02", B2, -.895, .450, .24, .44); pile(B2, -.90, .873, 6, .40); pin("fishermans_hat", B2, -.90, 1.295, .15, .36); pin("vintage_suitcase", B2, -.895, 1.718, .30, .5)
pin("wicker_basket_01", B2, -.305, .018, .24, .42); pile(B2, -.42, .450, 6, .24); pile(B2, -.15, .450, 4, .22); pile(B2, -.31, 1.295, 5, .42); pin("wicker_basket_02", B2, -.305, 1.718, .22, .44)
cu_ = box("pernaP", (-.53, -.50, .873), (-.08, -.12, .915), PLUM, .02); cu_.parent = B2; inside(cu_)
# ---------- pisica: se uită la izbitură, apoi o găsim în dulap ----------
from mathutils.bvhtree import BVHTree
col, dim = model("concrete_cat_statue"); FUR = flat("pisica", lin("1b1918"), .5); EYE = flat("ochi", lin("e8b52a"), .15, em=.55); PUP = flat("pupila", (.004, .004, .004), .1); IO = Vector(col.instance_offset); SC = .34/dim.z
ms = [o for o in col.objects if o.type == "MESH"]
for o in ms:
    o.data.materials.clear(); o.data.materials.append(FUR)
    for p in o.data.polygons: p.use_smooth = True
o = ms[0]; T_ = BVHTree.FromPolygons([o.matrix_world @ v.co for v in o.data.vertices], [tuple(p.vertices) for p in o.data.polygons])
CAT = empty("pisica"); ins = bpy.data.objects.new("corp", None); ins.instance_type = "COLLECTION"; ins.instance_collection = col; C.objects.link(ins); ins.parent = CAT; ins.scale = (SC,)*3
EYES = []
for x, z in ((-.0250, .2187), (.0092, .2180)):
    hit, nrm, _, _ = T_.ray_cast(Vector((x, -1, z)), Vector((0, 1, 0))); r_ = empty("ochi", (hit-IO)*SC, CAT); r_.rotation_mode = "QUATERNION"; nn = Vector((nrm.x*.5, nrm.y, nrm.z*.3)).normalized(); r_.rotation_quaternion = nn.to_track_quat("-Y", "Z")
    for mat, s_, off in ((EYE, (.0098, .0035, .0078), 0), (PUP, (.0033, .0030, .0070), -.0013)):
        bpy.ops.mesh.primitive_uv_sphere_add(segments=24, ring_count=12, radius=SC); e = bpy.context.object; e.scale = s_; e.location = (0, off*SC, 0); e.data.materials.append(mat); e.parent = r_
        for p in e.data.polygons: p.use_smooth = True
    EYES.append(r_)
def lid(f, v):
    for e in EYES: key(e, f, scale=(1, 1, v))
lid(0, 1)
for f in (24, 48): lid(f, 1); lid(f+2, .10); lid(f+5, .10); lid(f+9, 1)
for f in (392, 436, 470): lid(f, 1); lid(f+2, .08); lid(f+3, .08); lid(f+5, 1)
CATS = tree(CAT); INS = (1.82+1.2-.305, -.33, .915)
for f in range(0, 119):   # în cameră, lângă ușă: tresare la lovituri
    j = max([math.sin(math.pi*min(1, (f-t)/7))*a if 0 <= f-t <= 7 else 0 for t, a in ((25, .10), (49, .06))]); s_ = 1-.10*math.sin(math.pi*min(1, max(0, (f-32)/8))) if f < 41 else 1
    key(CAT, f, location=(.95, -1.75, j), rotation_euler=(0, 0, math.radians(-58)), scale=(1, 1, s_))
key(CAT, 119, location=(.95, -1.75, 0)); key(CAT, 120, location=INS, rotation_euler=(0, 0, math.radians(-8)), scale=(1, 1, 1))
for f in range(OPEN, N+1): key(CAT, f, location=INS, rotation_euler=(0, 0, math.radians(-8+16*K.ease((f-384)/14))), scale=(1, 1, 1+.008*math.sin((f-OPEN)/22*math.pi)))
for o in CATS: show(o, 0, 118); o.hide_render = False; o.keyframe_insert("hide_render", frame=OPEN-3)
# ---------- camera de filmat ----------
cd = bpy.data.cameras.new("cam"); cam = bpy.data.objects.new("cam", cd); C.objects.link(cam); sc.camera = cam; cd.sensor_fit = "VERTICAL"; cd.sensor_height = 24; cd.clip_start = .01
FV = 58
KF = [(0, (2.05, -4.75, 1.50), (-.42, -1.2, 1.22)), (44, (1.85, -4.60, 1.52), (-.36, -1.2, 1.28)), (76, (.12, -3.15, 2.00), (-.02, -1.5, 2.07)), (108, (.10, -3.02, 2.01), (-.01, -1.5, 2.08)), (142, (-2.3, -5.7, 1.45), (-3.25, -1.2, 1.22)), (176, (-2.0, -5.75, 1.45), (-2.70, -1.2, 1.20)), (206, (.15, -5.7, 1.40), (-.10, -1.2, 1.12)), (236, (2.45, -5.85, 1.40), (2.85, -1.0, 1.15)), (256, (1.7, -5.85, 1.40), (1.75, -.9, 1.18)), (272, (1.4, -5.85, 1.40), (1.25, -.8, 1.15)), (296, (1.95, -5.85, 1.40), (2.25, -.8, 1.15)), (326, (1.80, -5.8, 1.40), (1.85, -.5, 1.15)), (352, (1.85, -5.3, 1.40), (1.88, -.4, 1.12)), (388, (2.42, -3.15, 1.28), (2.52, -.4, 1.14)), (412, (2.48, -2.95, 1.26), (2.56, -.4, 1.13)), (446, (1.85, -5.6, 1.38), (1.84, -.4, 1.13)), (500, (1.82, -5.85, 1.38), (1.82, -.4, 1.13))]
def cr(f):
    i = max(0, min(len(KF)-2, next((k for k in range(len(KF)-1) if KF[k+1][0] >= f), len(KF)-2))); a, b = KF[i], KF[i+1]; h = b[0]-a[0]; t = (f-a[0])/h; r = []
    for c in (1, 2):
        p, q = Vector(a[c]), Vector(b[c]); m0 = (q-Vector(KF[i-1][c]))/(b[0]-KF[i-1][0])*h if i > 0 else Vector((0, 0, 0)); m1 = (Vector(KF[i+2][c])-p)/(KF[i+2][0]-a[0])*h if i+2 < len(KF) else Vector((0, 0, 0))
        r.append((2*t**3-3*t*t+1)*p+(t**3-2*t*t+t)*m0+(-2*t**3+3*t*t)*q+(t**3-t*t)*m1)
    return r
for f in range(0, N+1):
    e, t = cr(f); k_ = sum(a*math.exp(-(f-z)/3.0)*math.cos((f-z)*2.3) for z, a in ((24, .022), (48, .014)) if 0 <= f-z < 16); e = e+Vector((k_*.4, 0, k_)); t = t+Vector((0, 0, k_*1.4)); key(cam, f, location=e, rotation_euler=(t-e).to_track_quat("-Z", "Y").to_euler())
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
sc.render.engine = "CYCLES"; cy = sc.cycles; cy.device = "CPU"; cy.use_denoising = True; cy.denoiser = "OPENIMAGEDENOISE"; cy.use_adaptive_sampling = False; cy.sampling_pattern = "TABULATED_SOBOL"; cy.max_bounces = 3; cy.diffuse_bounces = 2; cy.glossy_bounces = 2; cy.transmission_bounces = 2; cy.transparent_max_bounces = 40; cy.sample_clamp_indirect = 4; cy.caustics_reflective = cy.caustics_refractive = False; cy.use_light_tree = False; cy.denoising_quality = "BALANCED"; cy.denoising_prefilter = "FAST"
for m in bpy.data.materials: m.cycles.emission_sampling = "NONE"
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
