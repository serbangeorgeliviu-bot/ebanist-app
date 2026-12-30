# Scena Cycles a clipului „La casa del gatto”: cele 32 de panouri vin 1:1 din proiectul Ebanist (export.cjs), săriturile din hops.py; pisica și decorul sunt Poly Haven (CC0) sau desen.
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


sys.path.insert(0, os.path.dirname(os.path.abspath(sys.argv[0]))); import hops as K
G = json.load(open(f"{GEO}/gatto.json")); EV = []; GO = 454; BX, BY = K.BOX
def conv(q): return (q["x0"]/1000, -q["z1"]/1000, q["y0"]/1000), (q["x1"]/1000, -q["z0"]/1000, q["y1"]/1000)
def ev(f, m, r, v=0, x=1.7): EV.append((round(f/FPS, 3), m, r, v, round(x, 2)))
# ---------- camera ----------
FLOOR = wood("podea", "herringbone_parquet", 1.0, .75, (1, .96, .9), .55, .32); ZC, D = 2.64, 5.3
box("podea", (-.1, -D, -.05), (3.5, .1, 0), FLOOR, 0, 0); box("stg", (-.1, -D, 0), (0, .1, ZC), WALL, 0); box("dr", (3.4, -D, 0), (3.5, .1, ZC), WALL, 0); box("fund", (-.1, 0, 0), (3.5, .1, ZC), WALL, 0); box("spateCam", (-.1, -D-.1, 0), (3.5, -D, ZC), WALL, 0); box("tavan", (-.1, -D, ZC), (3.5, .1, ZC+.05), CEIL, 0)
for x0, x1, y0, y1 in ((0, .012, -D, 0), (3.388, 3.4, -D, 0), (0, 3.4, -.012, 0)): box("plinta", (x0, y0, 0), (x1, y1, .07), CEIL, 0)
def area(name, loc, size, en, col, tgt=None):
    l = bpy.data.lights.new(name, "AREA"); l.shape = "RECTANGLE"; l.size, l.size_y = size; l.energy = en; l.color = col
    o = bpy.data.objects.new(name, l); o.location = loc; C.objects.link(o); o.visible_camera = False
    if tgt: o.rotation_euler = (Vector(tgt)-Vector(loc)).to_track_quat("-Z", "Y").to_euler()
    return o
area("fereastra", (.05, -3.3, 1.55), (1.5, 1.7), 82, (1, .93, .84), (2.2, -1.0, .7)).visible_glossy = False; area("umplere", (1.7, -3.0, 2.6), (2.8, 3.2), 40, (.86, .90, 1), (1.7, -3.0, 0)); area("razant", (1.7, -1.0, 2.6), (3.2, .12), 24, (1, .84, .66), (1.7, -.45, .6))
def disc(name, r, z0, z1, mat, loc, par=None, n=72, r1=None):
    r1 = r1 or r; v = [(q*math.cos(2*math.pi*k/n), q*math.sin(2*math.pi*k/n), z) for q, z in ((r, z0), (r1, z1)) for k in range(n)]; me = bpy.data.meshes.new(name); me.from_pydata(v, [], [(k, (k+1) % n, (k+1) % n+n, k+n) for k in range(n)]+[tuple(range(n))[::-1], tuple(range(n, 2*n))]); o = add(name, me, mat, loc, .004); o.parent = par; return o
disc("covor", .92, 0, .012, CREAM, (1.72, -1.62, 0), n=128, r1=.91)
# ---------- cutia de carton ----------
CARD = flat("carton", lin("b98f62"), .95); CARD2 = flat("cartonInt", lin("9c7650"), .95); BOXR = empty("cutie", (BX, BY, .012)); BOXR.rotation_euler = (0, 0, math.radians(-14)); bw, bd, bh, th = .27, .22, .205, .006
hang(box("f", (-bw, -bd, 0), (bw, bd, th), CARD2, 0), BOXR)
for lo, hi in (((-bw, -bd, 0), (bw, -bd+th, bh)), ((-bw, bd-th, 0), (bw, bd, bh)), ((-bw, -bd, 0), (-bw+th, bd, bh)), ((bw-th, -bd, 0), (bw, bd, bh))): hang(box("p", lo, hi, CARD, .001), BOXR)
for ax, sg, w_, l_ in ((1, -1, 2*bw, .20), (1, 1, 2*bw, .20), (0, -1, 2*bd, .20), (0, 1, 2*bd, .20)):   # clapele, lăsate în afară
    h_ = empty("clapa", ((0, sg*bd, bh) if ax else (sg*bw, 0, bh)), BOXR); t_ = math.radians(118 if (ax, sg) != (1, 1) else 62); h_.rotation_euler = (sg*t_, 0, 0) if False else ((-sg*t_, 0, 0) if ax else (0, sg*t_, 0)); hang(box("cl", (-w_/2, -th/2, 0) if ax else (-th/2, -w_/2, 0), (w_/2, th/2, l_) if ax else (th/2, w_/2, l_), CARD, .001), h_)
hang(box("banda", (-.03, -bd-.001, 0), (.03, -bd, bh), CREAM, 0), BOXR)
pt_ = box("patura", (-.21, -.17, .006), (.21, .17, .062), CREAM, .02); hang(pt_, BOXR)
def shake(f, a, n=7):
    for i in range(n+1): s = math.exp(-i/2.2)*math.cos(i*1.9); key(BOXR, f+i, scale=(1+.05*a*s, 1+.05*a*s, 1-.10*a*s) if i < n else (1, 1, 1))
# ---------- piesele ies din cutie ----------
B = G["boxes"]; assert len(B) == 32 == G["info"]["panelPieces"]; MODS = sorted({q["rmMod"] for q in B}); ORG = {m: (min(q["x0"] for q in B if q["rmMod"] == m)/1000, min(q["y0"] for q in B if q["rmMod"] == m)/1000) for m in MODS}
ROOT = {m: empty(m, (ORG[m][0], 0, ORG[m][1])) for m in MODS}; RO = {"schienale": 0, "fianco": 1, "base": 2, "ripiano": 3, "cielo": 4, "frontale": 5}
P_ = sorted(B, key=lambda q: (q["rmMod"], RO[q["rmRole"]], q["y0"], q["x0"])); T0, T1 = 13, 92; DOOR = None; S0 = Vector((BX, BY, .16))
for j, q in enumerate(P_):
    m = q["rmMod"]; t = round((T0+(T1-T0)*(j/(len(P_)-1))**.92)/3.75)*3.75; o_ = Vector((ORG[m][0], 0, ORG[m][1])); lo, hi = conv(q); c = Vector([(a+b)/2 for a, b in zip(lo, hi)])-o_; d = [b-a for a, b in zip(lo, hi)]; nm = f"p{j}"; dur = 13; r = q["rmRole"]
    if r == "frontale":
        DOOR = empty("balama", (hi[0]-o_.x, lo[1]-o_.y+.018, c.z), ROOT[m]); b = fluted(nm, lo, hi, OAK, .025, .0085); b.parent = DOOR; c = c-Vector((hi[0]-o_.x, lo[1]+.018, c.z)); base = Vector(DOOR.location)+o_
    else: b = box(nm, lo, hi, SAGE if r == "schienale" else OAK, .0015); b.parent = ROOT[m]; base = o_
    s = t-dur; a0 = max(0, int(s)); show(b, a0, N-1); p0 = S0-base; rr = [random.uniform(-1, 1)*a for a in (1.6, 1.2, 2.2)]
    for f in range(a0, int(math.ceil(t))+1): u = max(0, min(1, (f-s)/dur)); e = out(u)**.9; k = 1-e; key(b, f, location=p0.lerp(c, e)+Vector((0, -.35*math.sin(math.pi*u), .55*math.sin(math.pi*u)*(1-.5*u))), rotation_euler=[a*k for a in rr], scale=(.10+.90*ease(u*1.35),)*3)
    key(b, math.ceil(t)+1, location=c, rotation_euler=(0, 0, 0), scale=(1, 1, 1)); w = wire("w"+nm, d); w.location = Vector([(a+b_)/2 for a, b_ in zip(lo, hi)]); show(w, max(0, int(s)-10), int(t))
    ev(t, m, r, round(d[0]*d[1]*d[2]*1e3, 2), (lo[0]+hi[0])/2)
for f in (3, 16, 30, 44, 58, 72): shake(f, .55, 7); ev(f, "misc", "cutie_mica", 0, BX)
for m, (dx, dz) in zip(MODS, ((-3.6, 0), (-4.4, 0), (3.2, 0), (2.6, 0), (-3.8, .3))):   # la final modulele pleacă din cadru
    key(ROOT[m], GO, location=ROOT[m].location)
    for f in range(GO, N): u = min(1, (f-GO)/28)**2; key(ROOT[m], f, location=(ORG[m][0]+dx*u, 0, ORG[m][1]+dz*u))
ev(GO+2, "misc", "pleaca")
# ușa litierei
DO = (208, 226, 270, 284)
for f in range(DO[0], DO[3]+1): key(DOOR, f, rotation_euler=(0, 0, math.radians(100*(ease((f-DO[0])/(DO[1]-DO[0]))-ease((f-DO[2])/(DO[3]-DO[2]))))))
key(DOOR, 0, rotation_euler=(0, 0, 0)); ev(DO[0], "misc", "usa", 0, .9); ev(DO[3]-1, "misc", "usa_inchisa", 0, .9)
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
def pop(o, a, z=GO-2, n=7, snd=None, x=1.7):   # crește din locul lui, dispare la fel
    s = Vector(o.scale); show(o, a, z)
    for q in o.children_recursive: show(q, a, z)
    for f in range(a, a+n+1): u = (f-a+1)/(n+1); key(o, f, scale=s*max(.02, 1+2.2*(u-1)**3+1.2*(u-1)**2))
    for f in range(z-5, z+1): key(o, f, scale=s*max(.02, 1-ease((f-z+5)/5)))
    if snd: ev(a+4, "decor", snd, 0, x)
random.seed(11); BKM = [flat(f"carte{i}", lin(c), .75) for i, c in enumerate(("e9e0d0", "b9a88f", "5b2f22", "30363a", "b5562f", "5f7352", "d8cbb5", "c99a4b"))]
def books(par, x, z, w, hmax=.24):
    root = empty("carti", (x, -.12, z), par); u = 0
    while u < w: t = random.uniform(.018, .04); b = box("c", (u, -random.uniform(.14, .19), 0), (u+t-.001, 0, random.uniform(.66, 1)*hmax), random.choice(BKM), .0015); b.parent = root; u += t
    return root

R1, R2, R3, R4, R5 = [ROOT[m] for m in MODS]
def soft(name, w_, d_, h_, mat, loc, par):   # pernă: cutie umflată
    o = box(name, (-w_/2, -d_/2, 0), (w_/2, d_/2, h_), mat, 0); o.location = loc; o.parent = par; b = o.modifiers.new("b", "BEVEL"); b.width = h_*.48; b.segments = 5
    for p in o.data.polygons: p.use_smooth = True
    return o
# originea fiecărui modul e colțul lui stânga-jos, la perete
pop(soft("pernaCuccia", .56, .34, K.CUSH+.012, PLUM, (.32, -.21, .018+K.CUSH/2), R5), 92, snd="perna", x=1.57)
TR = empty("litiera", (.60, -.21, .018), R1); WHITE = flat("alb", lin("d9dcdc"), .4); SAND = flat("nisip", lin("a79c8c"), 1)
hang(box("t0", (-.23, -.15, 0), (.23, .15, .06), SAND, 0), TR)
for lo, hi in (((-.24, -.16, 0), (.24, -.145, .11)), ((-.24, .145, 0), (.24, .16, .11)), ((-.24, -.16, 0), (-.225, .16, .11)), ((.225, -.16, 0), (.24, .16, .11))): hang(box("t", lo, hi, WHITE, .004), TR)
hang(box("lopatica", (.10, -.03, .06), (.20, .05, .068), PLUM, .003), TR); cz = box("coada", (.195, .002, .06), (.21, .018, .21), PLUM, .003); hang(cz, TR); pop(TR, 95)
def bk(par, x, z, w, a, hmax=.24): return pop(books(par, x, z, w, hmax), a, snd="carti", x=ORG_X(par)+x)
def ORG_X(par): return par.location.x
def pt(n, par, x, z, a, h, mx=.3, rz=0): pop(put(n, (x, -.21, z), rz, h=h, mx=mx, par=par), a, snd="obiect", x=ORG_X(par)+x)
pt("wicker_basket_01", R2, .25, .018, 93, .16, .38); bk(R2, .05, .429, .26, 95); pt("ceramic_vase_01", R2, .39, .429, 97, .20)
bk(R3, .04, .018, .34, 94, .27); pt("ceramic_vase_02", R3, .15, .415, 96, .24); bk(R3, .28, .415, .15, 98); pt("wicker_basket_02", R3, .25, .803, 97, .20, .36)
pt("wicker_basket_01", R4, .25, .018, 95, .16, .38, 180); bk(R4, .05, .408, .36, 96); pt("brass_vase_01", R4, .14, .789, 98, .24); bk(R4, .27, .789, .16, 99); pt("potted_plant_04", R4, .25, 1.170, 99, .26, .3)
pop(put("potted_plant_01", (3.03, -.42, 0), 30, h=1.2), 96, snd="obiect", x=3)
YARN = flat("ghem", lin("c8452c"), .9)
YB = empty("ghem", (.52, -1.12, .075)); bpy.ops.mesh.primitive_uv_sphere_add(segments=32, ring_count=16, radius=.066); o = bpy.context.object; o.data.materials.append(YARN); hang(o, YB)
for i in range(9): bpy.ops.mesh.primitive_torus_add(major_radius=.066, minor_radius=.0045, major_segments=40, minor_segments=6, rotation=(random.uniform(0, 3), random.uniform(0, 3), random.uniform(0, 3))); o = bpy.context.object; o.data.materials.append(YARN); hang(o, YB)
pop(YB, 98); pop(put("wooden_bowl_01", (.86, -.82, 0), 0, h=.07, mx=.2), 97)
# ---------- pisica ----------
from mathutils.bvhtree import BVHTree
col, dim = model("concrete_cat_statue"); FUR = flat("pisica", lin("1b1918"), .5); EYE = flat("ochi", lin("e8b52a"), .15, em=.55); PUP = flat("pupila", (.004, .004, .004), .1); IO = Vector(col.instance_offset); SC = K.H/dim.z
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
for f in (52, 194, 306, 359): lid(f, 1); lid(f+2, .08); lid(f+3, .08); lid(f+5, 1)
lid(388, 1); lid(400, .55); lid(412, .5); lid(420, .06); lid(468, .06); lid(472, 1)
REST_Z = {"floor": 22, "M1": -6, "M2": 14, "M3": 14, "M4": -18, "M5": 4, "box": 4}   # încotro stă, în grade
def spin(h): p, q = K.P[h[2]], K.P[h[3]]; return max(-68, min(68, math.degrees(math.atan2(q[0]-p[0], -(q[1]-p[1]-.25)))))
rz = REST_Z["floor"]; land = {h[1]: h for h in K.HOPS}; start = {h[0]: h for h in K.HOPS}
for f in range(0, N+1):
    p, h = K.at(f); sx = sz = 1; rx = 0; cur = rz
    if h:
        u = (f-h[0])/(h[1]-h[0]); a0, a1, am = REST_Z[h[2]], REST_Z[h[3]], spin(h); cur = a0+(am-a0)*ease(u*3) if u < .5 else am+(a1-am)*ease((u-.65)/.35); rx = -.34*math.cos(math.pi*u)*math.sin(math.pi*min(1, max(0, u)))**.5; sz = 1+.10*math.sin(math.pi*u); rz = a1
        if f == h[1]: cur, rx, sz = a1, 0, 1
    for z, hh in land.items():
        if 0 <= f-z <= 6 and not (h and f < h[1]): sz = 1-.15*math.sin(math.pi*min(1, (f-z)/5))
    for a, hh in start.items():
        if -4 <= f-a < 0: sz = 1-.13*math.sin(math.pi/2*(f-a+4)/4)
    if 60 < f < 92: cur += 10*math.sin((f-60)/32*math.pi*2)   # se uită după piese
    if 420 <= f <= 468: sz = 1+.012*math.sin((f-420)/48*2*math.pi*2)   # doarme
    if f >= 400 and f <= 474: rx = .10*ease((f-400)/20)*(1-ease((f-468)/6))
    key(CAT, f, location=p if not (h is None and p == K.P["box"]) else p, rotation_euler=(rx, 0, math.radians(cur)), scale=(1/math.sqrt(sz), 1/math.sqrt(sz), sz))
for h in K.HOPS: ev(h[0], "misc", "salt", 0, K.P[h[2]][0]); ev(h[1]-.5, "misc", "cutie" if h[3] == "box" else "pisica", 0, K.P[h[3]][0])
shake(379, 1.5, 9)
# ---------- camera de filmat ----------
cd = bpy.data.cameras.new("cam"); cam = bpy.data.objects.new("cam", cd); C.objects.link(cam); sc.camera = cam; cd.sensor_fit = "VERTICAL"; cd.sensor_height = 24; cd.clip_start = .01
FV = 62; HOME = ((2.0, -5.05, 1.45), (1.62, -.5, 1.10))
KF = [(0, *HOME), (50, (1.7, -4.95, 1.40), (1.55, -.35, 1.10)), (100, (1.3, -4.75, 1.40), (1.5, -.3, 1.05)), (150, (1.35, -4.0, 1.60), (1.6, -.2, 1.35)), (184, (1.45, -3.0, 1.95), (1.58, -.2, 1.90)), (206, (1.45, -2.95, 1.90), (1.50, -.2, 1.80)), (232, (.95, -2.75, .85), (.86, -.2, .42)), (266, (.92, -2.62, .80), (.86, -.2, .40)), (296, (1.45, -3.6, 1.75), (1.57, -.3, 1.72)), (314, (1.5, -3.7, 1.70), (1.57, -.4, 1.62)), (350, (1.75, -4.5, 1.15), (1.85, -1.1, .72)), (384, (2.05, -3.55, .95), (2.22, -1.5, .40)), (414, (2.12, -2.95, .78), (2.28, -1.5, .33)), (446, (2.15, -2.85, .76), (2.28, -1.5, .34)), (500, *HOME)]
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
