# Scena Cycles a clipului „Sotto la scala”: cele 35 de panouri vin 1:1 din modelul Ebanist (export.cjs); scara, ieșirea modulelor, robotul și obiectele (Poly Haven CC0 + forme desenate aici) sunt decor.
#   python scene.py <geo> <assets> <out> frames 0,60,120 [w h spp]   |   range a b pas w h spp   |   still <cadru> <fișier> w h spp
import bpy, json, sys, os, math, random, glob
from mathutils import Vector, Matrix
GEO, AST, OUT, MODE = sys.argv[1:5]; REST = sys.argv[5:]
os.makedirs(OUT, exist_ok=True); FPS, N = 30, 495; random.seed(7)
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
STEEL = flat("otel", (.32, .32, .33), .28, 1); DARK = flat("otelInchis", (.02, .02, .022), .4, .6)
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


G = json.load(open(f"{GEO}/stairs.json")); TAN, H0, DP = 175/260, .330, .860
MODS = ["M1 Robot", "M2 Attrezzi", "M3 Scarpe", "M4 Dispensa", "M5 Cappotti"]; WHITE = flat("alb", lin("d9d4ca"), .85); OAKT = NUTW
EV = []; COAT = [flat(f"stofa{i}", lin(c), .95) for i, c in enumerate(("2f3a45", "8a5a38", "b8ab93", "56624f", "6e2f28", "24262a"))]
# ---------- timpi ----------
T0, T1 = 16, 150; STEP = 36; OUTF = {4: 186, 3: 222, 2: 258, 1: 294}; FLAP = (346, 360, 462, 476); ROB = (360, 408, 424, 462); SL = .80
def slide(i, f): a = OUTF[i]; return SL*(ease((f-a)/16)-ease((f-a-34)/14))
E = []
for i, m in enumerate(MODS):
    e = bpy.data.objects.new(m, None); C.objects.link(e); E.append(e)
    if i in OUTF:
        for f in range(OUTF[i]-1, OUTF[i]+50): key(e, f, location=(0, -slide(i, f), 0))
        EV += [(round((OUTF[i]+2)/FPS, 3), "misc", "iese", i, .3+.6*i), (round((OUTF[i]+15)/FPS, 3), "misc", "afara", i, .3+.6*i), (round((OUTF[i]+47)/FPS, 3), "misc", "inchis", i, .3+.6*i)]
# ---------- panourile ----------
def P3(q): return (q[0]-132)/1000, -q[2]/1000, q[1]/1000
def panel(q, nm):
    if q.get("prism3"): pts = [[P3(p) for p in q["prism3"][s]] for s in "AB"]
    else:
        x0, x1, y0, y1, z0, z1 = ((q[k]-(132 if k[0] == "x" else 0))/1000 for k in ("x0", "x1", "y0", "y1", "z0", "z1")); pts = [[(x0, -z, y0), (x1, -z, y0), (x1, -z, y1), (x0, -z, y1)] for z in (z0, z1)]
    A = pts[0]+pts[1]; c = [(min(p[i] for p in A)+max(p[i] for p in A))/2 for i in range(3)]; v = [tuple(p[i]-c[i] for i in range(3)) for p in A]; n = len(pts[0])
    f = [tuple(range(n)), tuple(range(n, 2*n))[::-1]]+[(i, i+n, (i+1) % n+n, (i+1) % n) for i in range(n)]
    me = bpy.data.meshes.new(nm); me.from_pydata(v, [], f); me.update()
    import bmesh
    b = bmesh.new(); b.from_mesh(me); bmesh.ops.recalc_face_normals(b, faces=b.faces); b.to_mesh(me); b.free()
    uvbox(me, 2 if q["rmRole"] in ("fianco", "schienale") else 1); return add(nm, me, NUT, c, .0009), Vector(c)
RO = {"schienale": 0, "fianco": 1, "base": 2, "ripiano": 3, "cielo": 4}
pan = [dict(q, i=i, mi=MODS.index(q["rmMod"])) for i, q in enumerate(G["boxes"]) if q["rmRole"] in RO]; assert len(pan) == 35 == G["info"]["panelPieces"]
front = lambda q: q["rmRole"] == "fianco" and q["z1"] > 850
pan.sort(key=lambda q: (-q["mi"], 5 if front(q) else RO[q["rmRole"]], q["y0"])); FULL = {}; FLAPO = None
for k, q in enumerate(pan):
    t = round(T0+(T1-T0)*((k+1)/35)**.86); o, c = panel(q, f"p{k}"); o.parent = E[q["mi"]]; dur = 13; r = q["rmRole"]; FULL[q["mi"]] = t
    off = Vector((-1.5, -3.6, .5)) if not front(q) else Vector((-.5, -3.4, .1)); rot = (.5, .15, -.6) if r in ("fianco", "schienale") else (.2, .5, -.4); show(o, t-dur)
    for f in range(t-dur, t+1): u = (1-out((f-t+dur)/dur))**1.2; key(o, f, location=c+off*u, rotation_euler=[a*u for a in rot])
    EV.append((round(t/FPS, 3), q["rmMod"], r, round(q["y1"]/100, 1), round(c.x, 2)))
    if q["mi"] == 0 and front(q): FLAPO, FC, FT = o, c, t
pv = Vector((FC.x, -DP, 0)); r0 = FC-pv     # clapeta: laterala modulului mic, rabatată în față, pe muchia de jos
for f in range(FLAP[0]-1, FLAP[3]+2):
    a = math.pi/2*(ease((f-FLAP[0])/(FLAP[1]-FLAP[0])) if f < FLAP[2] else 1-ease((f-FLAP[2])/(FLAP[3]-FLAP[2]))); M = Matrix.Rotation(a, 3, "X"); key(FLAPO, f, location=pv+M @ r0, rotation_euler=(a, 0, 0))
EV += [(round(FLAP[0]/FPS, 3), "misc", "clapeta", 0, .3), (round((FLAP[1]-1)/FPS, 3), "misc", "clapeta_jos", 0, .3), (round((FLAP[3]-1)/FPS, 3), "misc", "clapeta_sus", 0, .3)]
# bara de haine
for q in G["boxes"]:
    if q["rmRole"] == "asta":
        cu = bpy.data.curves.new("bara", "CURVE"); cu.dimensions = "3D"; cu.bevel_depth = .0125; sp = cu.splines.new("POLY"); sp.points.add(1); xb, zb = ((q["x0"]+q["x1"])/2-132)/1000, (q["y0"]+q["y1"])/2000; sp.points[0].co = (xb, -.018, zb, 1); sp.points[1].co = (xb, -.842, zb, 1); cu.materials.append(BLACK); o = bpy.data.objects.new("bara", cu); C.objects.link(o); o.parent = E[4]; show(o, FULL[4])
# ---------- scara și holul ----------
def prism(name, pts, y0, y1, mat, bevel=0):
    n = len(pts); v = [(x, y0, z) for x, z in pts]+[(x, y1, z) for x, z in pts]; f = [tuple(range(n)), tuple(range(n, 2*n))[::-1]]+[(i, i+n, (i+1) % n+n, (i+1) % n) for i in range(n)]
    me = bpy.data.meshes.new(name); me.from_pydata(v, [], f); me.update(); import bmesh
    b = bmesh.new(); b.from_mesh(me); bmesh.ops.recalc_face_normals(b, faces=b.faces); b.to_mesh(me); b.free(); uvbox(me, 0); return add(name, me, mat, (0, 0, 0), bevel)
XS, NS, RU, RI = -.787, 16, .26, .175; XR_, YH, ZC = 3.4, -5.0, 2.62; und = lambda x: H0+TAN*x+.012
prof = [(XS, 0), (-.006, 0), (-.006, und(-.006)), (3.006, und(3.006)), (3.006, 0), (XR_, 0), (XR_, RI*NS)]
for k in range(NS-1, -1, -1): x = XS+RU*k; prof += [(x+RU, RI*(k+1)), (x, RI*(k+1))]
prof = [p for i, p in enumerate(prof) if i == 0 or p != prof[i-1]]; prism("scara", prof, -.872, 0, WHITE)
for k in range(NS):
    x = XS+RU*k; box("treapta", (x-.028, -.892, RI*(k+1)), (x+RU, 0, RI*(k+1)+.032), OAKT, .003, 1)
    if k < 15:
        cu = bpy.data.curves.new("bara", "CURVE"); cu.dimensions = "3D"; cu.bevel_depth = .007
        for dx in (.05, .18): sp = cu.splines.new("POLY"); sp.points.add(1); xx = x+dx; sp.points[0].co = (xx, -.835, RI*(k+1)+.03, 1); sp.points[1].co = (xx, -.835, RI+TAN*(xx-XS)+.93, 1)
        cu.materials.append(BLACK); C.objects.link(bpy.data.objects.new("bara", cu))
cu = bpy.data.curves.new("mana", "CURVE"); cu.dimensions = "3D"; cu.bevel_depth = .02; cu.bevel_resolution = 4; sp = cu.splines.new("POLY"); sp.points.add(1)
for p, x in zip(sp.points, (XS-.02, XR_-.05)): p.co = (x, -.835, RI+TAN*(x-XS)+.93, 1)
cu.materials.append(BLACK); C.objects.link(bpy.data.objects.new("mana", cu))
XL = -1.9; box("podea", (XL-.1, YH, -.05), (XR_+.1, .1, 0), FLOOR, 0, 0); box("fund", (XL-.1, 0, 0), (XR_+.1, .1, 4.2), WALL, 0); box("dr", (XR_, YH, 0), (XR_+.1, .1, 4.2), WALL, 0); box("stg", (XL-.1, YH, 0), (XL, .1, 4.2), WALL, 0); box("spateCam", (XL-.1, YH-.1, 0), (XR_+.1, YH, 4.2), WALL, 0)
box("tavan", (XL, YH, ZC), (XR_, -.96, ZC+.18), CEIL, 0); box("tavanSus", (XL, -.96, 4.1), (XR_, 0, 4.2), CEIL, 0); box("plinta", (XL, -.012, 0), (XS, 0, .09), CEIL, 0); box("plintaS", (XL, YH, 0), (XL+.012, 0, .09), CEIL, 0)
def area(name, loc, size, e, col, tgt=None, vis=False, spread=None):
    l = bpy.data.lights.new(name, "AREA"); l.shape = "RECTANGLE"; l.size, l.size_y = size; l.energy = e; l.color = col
    o = bpy.data.objects.new(name, l); o.location = loc; C.objects.link(o); o.visible_camera = vis
    if spread: l.spread = spread
    if tgt: o.rotation_euler = (Vector(tgt)-Vector(loc)).to_track_quat("-Z", "Y").to_euler()
    return o

area("josStanga", (-1.2, -3.4, .9), (1.2, 1.0), 14, (1, .95, .9), (.9, -1.1, .4)); area("fereastra", (XL+.05, -2.6, 1.6), (1.9, 1.9), 112, (1, .93, .84), (1.6, -.8, .9)); area("umplere", (.6, -3.2, 2.58), (3.2, 2.6), 42, (.78, .86, 1), (.8, -2.6, 0)); area("razant", (1.3, -1.5, 2.58), (3.4, .12), 24, (1, .82, .62), (1.3, -.87, .8)); area("casaScarii", (1.2, -.45, 4.05), (3.6, .7), 40, (1, .9, .78), (1.2, -.45, 0))
# ---------- obiecte ----------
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
def lathe(name, prof, mat, loc, n=48):
    v = [(r*math.cos(2*math.pi*k/n), r*math.sin(2*math.pi*k/n), z) for r, z in prof for k in range(n)]; f = [(i*n+k, i*n+(k+1) % n, (i+1)*n+(k+1) % n, (i+1)*n+k) for i in range(len(prof)-1) for k in range(n)]
    me = bpy.data.meshes.new(name); me.from_pydata(v, [], f+([] if name == "ochi" else [tuple(range(n))[::-1]]) + ([tuple(range((len(prof)-1)*n, len(prof)*n))] if name.startswith("cafea") else [])); me.update()
    for p in me.polygons: p.use_smooth = len(p.vertices) == 4
    return add(name, me, mat, loc)

def fit(n, loc, rz=0, mx=None, par=None, at=None, s=1.0):   # mărimea reală, micșorată numai dacă nu încape în cutia mx
    col, dim = model(n); a = math.radians(rz); bx_ = abs(dim.x*math.cos(a))+abs(dim.y*math.sin(a)), abs(dim.x*math.sin(a))+abs(dim.y*math.cos(a)), dim.z; k = min([s]+([m/d for m, d in zip(mx, bx_)] if mx else []))
    e = bpy.data.objects.new(n, None); e.instance_type = "COLLECTION"; e.instance_collection = col; e.scale = (k,)*3; e.rotation_euler = (0, 0, a); e.location = loc; C.objects.link(e)
    if par is not None: e.parent = E[par]; show(e, at or FULL[par]+1)
    return e
def own(o, m): o.parent = E[m]; show(o, FULL[m]+1); return o
# M5: haine pe umerașe, valiza jos
def coat(y, mat, L, w, seed):
    rnd = random.Random(seed); ph = rnd.random()*6; R_ = [(0, .05, .028), (-.02, .075, .035), (-.045, w*.62, .045), (-.08, w, .052), (-.2, w*.92, .058), (-.45, w*.88, .055), (-.75, w*1.0, .06), (-L, w*1.08, .066)]; n = 40; v = []
    for z, a, b in R_:
        for i in range(n):
            u = 2*math.pi*i/n; fo = 1+.16*min(1, -z/.5)*math.sin(7*u+ph); v.append((a*math.copysign(abs(math.cos(u))**.8, math.cos(u)), b*math.sin(u)*fo, z))
    f = [(j*n+i, j*n+(i+1) % n, (j+1)*n+(i+1) % n, (j+1)*n+i) for j in range(len(R_)-1) for i in range(n)]+[tuple(range(n))]
    me = bpy.data.meshes.new("haina"); me.from_pydata(v, [], f); me.update(); [setattr(p, "use_smooth", True) for p in me.polygons]; o = add("haina", me, mat, (xb, y, zb-.085)); m = o.modifiers.new("s", "SUBSURF"); m.levels = m.render_levels = 1; own(o, 4)
    for sx in (-1, 1):
        pts = [(sx*w*.86, 0, -.07, .05), (sx*w*1.08, .01, -.22, .052), (sx*w*1.12, .012, -.42, .045), (sx*w*1.06, -.01, -.62, .038)]; cu = bpy.data.curves.new("maneca", "CURVE"); cu.dimensions = "3D"; cu.bevel_depth = 1; cu.bevel_resolution = 5; cu.use_fill_caps = True; sp = cu.splines.new("NURBS"); sp.points.add(3); sp.use_endpoint_u = True; sp.order_u = 3
        for p, (x, yy, z, r) in zip(sp.points, pts): p.co = (x, yy, z, 1); p.radius = r
        cu.materials.append(mat); s_ = bpy.data.objects.new("maneca", cu); s_.location = (xb, y, zb-.085); C.objects.link(s_); own(s_, 4)
    cu = bpy.data.curves.new("carlig", "CURVE"); cu.dimensions = "3D"; cu.bevel_depth = .0022; sp = cu.splines.new("POLY"); sp.points.add(6)
    for p, (x, z) in zip(sp.points, ((0, -.09), (0, -.02), (.014, .0), (.017, .012), (.008, .0175), (-.006, .0175), (-.016, .008))): p.co = (x, 0, z, 1)
    cu.materials.append(STEEL); s_ = bpy.data.objects.new("carlig", cu); s_.location = (xb, y, zb); C.objects.link(s_); own(s_, 4)
for i, (L, w) in enumerate(((1.0, .205), (.80, .20), (1.08, .21), (.78, .2), (.95, .205), (.82, .2))): coat(-.76+.125*i, COAT[i], L, w, i)
fit("vintage_suitcase", (2.69, -.50, .018), 90, (.5, .62, .42), 4)
# M4: dispensa
def Z(m): return [.018]+sorted(q["y1"]/1000 for q in pan if q["mi"] == m and q["rmRole"] == "ripiano")
def jar(x, y, z, m, col, h=.17, r=.045):
    own(lathe("borcan", [(r*.9, 0), (r, .008), (r, h*.82), (r*.86, h*.88), (r*.86, h*.9)], flat("continut", col, .35), (x, y, z)), m); own(lathe("capac", [(r*.9, h*.88), (r*.93, h*.9), (r*.93, h), (r*.88, h+.004), (.001, h+.004)], BRASS2, (x, y, z)), m)
BRASS2 = flat("capac", (.62, .42, .2), .35, 1); JC = [lin(c) for c in ("c99a4b", "8c3b22", "d9c8a2", "5c6b3a", "b5642e", "3b2a20", "e3d9c4")]
z = Z(3); X = 1.8
fit("wooden_crate_01", (X+.29, -.61, z[0]), 90, (.5, .4, .27), 3); fit("wicker_basket_01", (X+.29, -.22, z[0]), 0, (.5, .36, .27), 3)
for i in range(6): jar(X+.14+.0*i, -.77+.125*i, z[1], 3, JC[i], .19); jar(X+.27, -.72+.125*i, z[1], 3, JC[(i+3) % 7], .22)
fit("wine_bottles_01", (X+.2, -.68, z[2]), 90, (.4, .3, .28), 3); fit("wooden_bowl_01", (X+.24, -.36, z[2]), 0, (.34, .34, .2), 3)
for i, (n, a, b) in enumerate((("food_apple_01", -.05, .03), ("food_pears_asian_01", .05, -.02), ("lemon", 0, .07), ("food_apple_01", .02, -.06))): fit(n, (X+.24+a, -.36+b, z[2]+.055), 50*i, None, 3)
for i in range(3): jar(X+.16, -.14+.0*i-.0, z[2], 3, JC[6], .2) if i == 0 else None
fit("wicker_basket_02", (X+.27, -.6, z[3]), 90, (.42, .38, .26), 3)
for i in range(3): jar(X+.15, -.33+.12*i, z[3], 3, JC[(i+1) % 7], .16, .05)
fit("wooden_crate_01", (X+.29, -.5, z[4]), 90, (.45, .5, .26), 3); jar(X+.15, -.14, z[4], 3, JC[4], .2)
# M3: pantofi desenați (talpă + căpută)
def shoe(x, y, z, m, mat, sole, L=.275, boot=0):
    n, K = 20, 14; v = []; hw = lambda t: .046*(.72+.45*math.sin(math.pi*min(1, t*1.05)**.8)) if t < .96 else .03
    hh = lambda t: (.105+boot if t < .28 else .105+boot-(boot+.052)*ease((t-.28)/.3) if t < .58 else .053-.02*ease((t-.58)/.42))
    for j in range(K+1):
        t = j/K; w_ = hw(t)*(.55 if j in (0, K) else 1); h_ = hh(t)*(.75 if j == 0 else .6 if j == K else 1)
        for i in range(n+1): u = math.pi*i/n; v.append((-L*t, w_*math.copysign(abs(math.cos(u))**.65, math.cos(u))*(1-.28*math.sin(u)*(t < .5)), .022+h_*math.sin(u)**.7 if 0 < i < n else .022))
    f = [(j*(n+1)+i, j*(n+1)+i+1, (j+1)*(n+1)+i+1, (j+1)*(n+1)+i) for j in range(K) for i in range(n)]+[tuple(range(n+1)), tuple(range(K*(n+1), (K+1)*(n+1)))[::-1]]
    me = bpy.data.meshes.new("pantof"); me.from_pydata(v, [], f); me.update(); [setattr(p, "use_smooth", True) for p in me.polygons]; own(add("pantof", me, mat, (x, y, z)), m)
    ring_ = [(-L*(t-.012 if t < .5 else t+.012), s*(hw(t)+.005)*(.7 if t in (0, 1) else 1)) for s, ts in ((1, [i/14 for i in range(15)]), (-1, [i/14 for i in range(14, -1, -1)])) for t in ts]; nn = len(ring_)
    me = bpy.data.meshes.new("talpa"); me.from_pydata([(a, b, 0) for a, b in ring_]+[(a, b, .026) for a, b in ring_], [], [tuple(range(nn))[::-1], tuple(range(nn, 2*nn))]+[(i, (i+1) % nn, (i+1) % nn+nn, i+nn) for i in range(nn)]); me.update(); own(add("talpa", me, sole, (x, y, z), .002), m)
    own(lathe("gura", [(.030, 0), (.001, .0005)], BLACK, (x-L*.17, y, z+.022+.106+boot)), m).scale = (1.35, .8, 1)
SOL = flat("talpaAlba", lin("e9e5dc"), .6); SOB = flat("talpaMaro", lin("4a3322"), .6); SM = [flat(f"piele{i}", lin(c), r) for i, (c, r) in enumerate((("e8e4da", .5), ("7a4a2a", .35), ("2a2d33", .4), ("8a3324", .5), ("4f6a5c", .6), ("c9a06a", .6), ("394a63", .6)))]
for r, zz in enumerate(Z(2)):
    for p in range(4):
        c_ = (r*3+p*2) % 7
        for d in (-.052, .052): shoe(1.2+.44, -.735+.205*p+d, zz, 2, SM[c_], SOB if c_ in (1, 5) else SOL, .275 if p % 3 else .25, .03 if c_ in (1, 2) else 0)
# M2: attrezzi
z = Z(1); X = .6
fit("metal_toolbox", (X+.27, -.58, z[0]), 90, (.45, .5, .2), 1); fit("plastic_crate_01", (X+.27, -.18, z[0]), 90, (.45, .3, .2), 1)
fit("Drill_01", (X+.16, -.66, z[1]), 90, (.4, .34, .2), 1); fit("vintage_hand_drill", (X+.38, -.36, z[1]), 90, (.4, .3, .2), 1); fit("lubricant_spray", (X+.14, -.13, z[1]), 0, (.2, .2, .205), 1)
fit("watering_can_metal_01", (X+.26, -.57, z[2]), 90, (.42, .46, .28), 1); fit("wooden_bucket_01", (X+.27, -.19, z[2]), 0, (.32, .3, .26), 1)
# robotul
RW, RB = flat("robot", lin("e6e4df"), .3), flat("robotNegru", (.02, .02, .022), .25); RL = flat("robotLed", (.25, .85, 1), em=9); rb = bpy.data.objects.new("robot", None); C.objects.link(rb)
for o in (lathe("r1", [(.150, .012), (.168, .018), (.170, .03), (.170, .068), (.165, .076), (.150, .080), (.001, .080)], RW, (0, 0, 0)), lathe("r2", [(.1705, .032), (.1722, .036), (.1722, .052), (.1705, .056)], RB, (0, 0, 0)), lathe("r3", [(.045, .080), (.045, .097), (.041, .101), (.001, .101)], RB, (0, .035, 0)), lathe("r4", [(.022, .0802), (.022, .0815), (.016, .0815), (.016, .0802)], RL, (0, -.075, 0)), box("r5", (-.06, -.1735, .058), (.06, -.166, .063), RL, .001)): o.parent = rb
RP = [(0, .29, -.42, 0), (.45, .27, -1.55, 0), (.78, .10, -2.15, -14), (1, .02, -2.42, 10)]
def rob(f):
    if f < ROB[2]: u = ease((f-ROB[0])/(ROB[1]-ROB[0])); spin = 24*math.sin(max(0, min(1, (f-ROB[1])/(ROB[2]-ROB[1])))*2*math.pi)
    else: u = 1-ease((f-ROB[2])/(ROB[3]-ROB[2]-3)); spin = 0
    k = next((i for i in range(3) if RP[i+1][0] >= u), 2); a, b = RP[k], RP[k+1]; t = (u-a[0])/(b[0]-a[0]); x, y, r = (a[i]+(b[i]-a[i])*t for i in (1, 2, 3)); z_ = .019*(1-ease((-y-1.50)/.16)); return (x, y, z_), (0, 0, math.radians(r+spin))
show(rb, 0)
for o in rb.children: show(o, FULL[0]+1)
for f in range(ROB[0]-1, ROB[3]+2): l, r = rob(f); key(rb, f, location=l, rotation_euler=r)
EV += [(round(ROB[0]/FPS, 3), "misc", "robot", 0, .2), (round(ROB[3]/FPS, 3), "misc", "robot_stop", 0, .3)]
# vraful de la început: pleacă din cadru înaintea primului panou
for i, (n, l, rz, mx) in enumerate((("cardboard_box_01", (1.95, -.45, 0), 12, (.6, .6, .5)), ("cardboard_box_01", (1.9, -.42, .40), -20, (.45, .45, .36)), ("cardboard_box_01", (1.15, -.5, 0), 40, (.5, .5, .4)), ("football", (.72, -.55, 0), 0, None), ("metal_jerrycan_green", (2.45, -.5, 0), 20, None), ("rubber_boots", (1.5, -.72, 0), 160, None), ("wooden_bucket_01", (2.62, -.68, 0), 0, None), ("vintage_suitcase", (2.35, -.3, .0), 80, None))):
    e = fit(n, l, rz, mx); a = 4+i
    for f in range(a, a+14): u = ((f-a)/13)**2; key(e, f, location=(l[0]-3.2*u, l[1]-4.6*u, l[2]+.35*u), rotation_euler=(.6*u, .3*u, math.radians(rz)+1.2*u))
    show(e, 0, a+13)
fit("potted_plant_04", (-1.45, -.35, 0), 30, None, s=3.0)
# ---------- camera ----------
cd = bpy.data.cameras.new("cam"); cam = bpy.data.objects.new("cam", cd); C.objects.link(cam); sc.camera = cam; cd.sensor_fit = "VERTICAL"; cd.sensor_height = 24; cd.clip_start = .01
FV = 63; HOME = ((-.55, -4.55, 1.45), (1.35, -.6, 1.12))
KF = [(0, *HOME), (60, (-.35, -4.45, 1.55), (1.4, -.6, 1.15)), (150, (-.75, -4.3, 1.45), (1.35, -.6, 1.1)), (186, (-.55, -4.1, 1.5), (1.45, -.7, 1.15)), (204, (-.10, -3.95, 1.55), (2.0, -1.1, 1.22)), (240, (-.45, -3.75, 1.5), (1.6, -1.1, 1.05)), (276, (-.85, -3.5, 1.4), (1.1, -1.1, .85)), (312, (-1.05, -3.2, 1.2), (.65, -1.05, .62)), (344, (-.75, -3.35, .85), (.35, -.95, .45)), (372, (-.45, -3.45, .62), (.28, -1.0, .36)), (410, (-.45, -3.75, .72), (.25, -1.3, .42)), (440, (-.55, -4.2, 1.1), (.8, -.8, .85)), (476, *HOME), (495, *HOME)]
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
sc.render.engine = "CYCLES"; cy = sc.cycles; cy.device = "CPU"; cy.use_denoising = True; cy.denoiser = "OPENIMAGEDENOISE"; cy.use_adaptive_sampling = False; cy.sampling_pattern = "TABULATED_SOBOL"; cy.max_bounces = 3; cy.diffuse_bounces = 2; cy.glossy_bounces = 2; cy.transmission_bounces = 2; cy.transparent_max_bounces = 40; cy.sample_clamp_indirect = 4; cy.caustics_reflective = cy.caustics_refractive = False; cy.use_light_tree = False; cy.denoising_quality = "BALANCED"; cy.denoising_prefilter = "FAST"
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