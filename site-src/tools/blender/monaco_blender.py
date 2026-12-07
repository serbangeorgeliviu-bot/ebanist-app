"""Randare Blender (Cycles) a bucătăriei Monaco, din geometria EXACTĂ exportată din Ebanist.

  <python cu bpy> site-src/tools/blender/monaco_blender.py -- geo.json out_dir WxH samples frames [materials-egger.json]
    frames: "0,120,500"  sau  "0-1007:24"  (de la-până:pas)  sau  "all"

geo.json vine din `node site-src/tools/monaco-export.cjs <proj.json> export geo.json tools/showcase/film/monaco-scenes.json`:
cutiile camerei („Camera în 3D” a aplicației, aceleași poziții) + deschiderea progresivă a fiecărui sertar/ușă/clapă pe cadre + LED-uri + decupajele blatului.
Coordonate: Ebanist (x, y sus, z spre cameră) în mm → Blender (X = x, Y = -z, Z = y) în metri; peretele din spate la Y = 0, fața dulapurilor spre -Y.
Nimic din geometria bucătăriei nu e scris aici de mână; aici sunt doar materialele, luminile, camera și decorul camerei (gresie, tavan, pendule, placă de ceramică).
"""
import bpy, bmesh, json, math, sys, os, random
from mathutils import Vector, Matrix

argv = sys.argv[sys.argv.index("--") + 1:]
GEO, OUT, RES, SAMPLES, FRAMES = argv[0], argv[1], argv[2], int(argv[3]), argv[4]
MATS_JSON = argv[5] if len(argv) > 5 else None
W, H = [int(v) for v in RES.split("x")]
os.makedirs(OUT, exist_ok=True)
G = json.load(open(GEO))
MATDB = {}
if MATS_JSON:
    for m in json.load(open(MATS_JSON)).get("materiali", []):
        MATDB[m["id"]] = m
random.seed(5)

# ---------------------------------------------------------------- scenă curată
bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene
sc.unit_settings.system = "METRIC"
P = lambda x, y, z: (x / 1000.0, -z / 1000.0, y / 1000.0)
CEIL = max(G["heights"]) / 1000.0 if G.get("heights") else 2.8
RW = max(p[0] for p in G["floor"]) / 1000.0
RD = max(p[1] for p in G["floor"]) / 1000.0

# ---------------------------------------------------------------- materiale (noduri)
def nt(m):
    m.use_nodes = True
    t = m.node_tree
    for n in list(t.nodes):
        t.nodes.remove(n)
    return t, t.nodes, t.links

def principled(m, base=(0.5, 0.5, 0.5, 1), rough=0.5, metal=0.0, **kw):
    t, n, l = nt(m)
    out = n.new("ShaderNodeOutputMaterial")
    b = n.new("ShaderNodeBsdfPrincipled")
    b.inputs["Base Color"].default_value = base
    b.inputs["Roughness"].default_value = rough
    b.inputs["Metallic"].default_value = metal
    for k, v in kw.items():
        b.inputs[k.replace("_", " ")].default_value = v
    l.new(b.outputs["BSDF"], out.inputs["Surface"])
    return t, n, l, b

def hex_rgb(h, default=(0.5, 0.5, 0.5)):
    if not h:
        return default + (1,)
    h = h.lstrip("#")
    c = [int(h[i:i + 2], 16) / 255.0 for i in (0, 2, 4)]
    c = [((v + 0.055) / 1.055) ** 2.4 if v > 0.04045 else v / 12.92 for v in c]
    return (c[0], c[1], c[2], 1)

def tex_chain(n, l, scale, rot=0.0, uvscale=(1, 1, 1)):
    uv = n.new("ShaderNodeTexCoord")
    mp = n.new("ShaderNodeMapping")
    mp.inputs["Scale"].default_value = (scale * uvscale[0], scale * uvscale[1], scale * uvscale[2])
    mp.inputs["Rotation"].default_value = (0, 0, rot)
    l.new(uv.outputs["UV"], mp.inputs["Vector"])
    return mp

def ramp(n, stops):
    r = n.new("ShaderNodeValToRGB")
    r.color_ramp.elements[0].position = stops[0][0]
    r.color_ramp.elements[0].color = stops[0][1]
    r.color_ramp.elements[1].position = stops[-1][0]
    r.color_ramp.elements[1].color = stops[-1][1]
    for pos, col in stops[1:-1]:
        e = r.color_ramp.elements.new(pos)
        e.color = col
    return r

def mat_walnut(name, horizontal=False):
    """Furnir de nuc: benzi fine distorsionate de zgomot (fibră pe verticală; pe sertare, pe orizontală)."""
    m = bpy.data.materials.new(name)
    t, n, l, b = principled(m, rough=0.36, Coat_Weight=0.25, Coat_Roughness=0.2)
    mp = tex_chain(n, l, 1.0, rot=(math.pi / 2 if horizontal else 0.0))
    wv = n.new("ShaderNodeTexWave"); wv.wave_type = "BANDS"; wv.bands_direction = "X"
    wv.inputs["Scale"].default_value = 38; wv.inputs["Distortion"].default_value = 5.5
    wv.inputs["Detail"].default_value = 4; wv.inputs["Detail Scale"].default_value = 1.4; wv.inputs["Detail Roughness"].default_value = 0.7
    l.new(mp.outputs["Vector"], wv.inputs["Vector"])
    nz = n.new("ShaderNodeTexNoise"); nz.inputs["Scale"].default_value = 9; nz.inputs["Detail"].default_value = 6
    l.new(mp.outputs["Vector"], nz.inputs["Vector"])
    mix = n.new("ShaderNodeMix"); mix.data_type = "FLOAT"; mix.inputs["Factor"].default_value = 0.35
    l.new(wv.outputs["Fac"], mix.inputs[2]); l.new(nz.outputs["Fac"], mix.inputs[3])
    rp = ramp(n, [(0.0, hex_rgb("#1c0e07")), (0.45, hex_rgb("#3b2214")), (1.0, hex_rgb("#5f402b"))])
    l.new(mix.outputs[0], rp.inputs["Fac"])
    l.new(rp.outputs["Color"], b.inputs["Base Color"])
    bm = n.new("ShaderNodeBump"); bm.inputs["Strength"].default_value = 0.08; bm.inputs["Distance"].default_value = 0.002
    l.new(mix.outputs[0], bm.inputs["Height"]); l.new(bm.outputs["Normal"], b.inputs["Normal"])
    return m

def mat_travertine(name):
    m = bpy.data.materials.new(name)
    t, n, l, b = principled(m, rough=0.42)
    mp = tex_chain(n, l, 1.0)
    wv = n.new("ShaderNodeTexWave"); wv.wave_type = "BANDS"; wv.bands_direction = "Y"
    wv.inputs["Scale"].default_value = 7; wv.inputs["Distortion"].default_value = 7; wv.inputs["Detail"].default_value = 5; wv.inputs["Detail Scale"].default_value = 2.2
    l.new(mp.outputs["Vector"], wv.inputs["Vector"])
    vo = n.new("ShaderNodeTexVoronoi"); vo.inputs["Scale"].default_value = 90; l.new(mp.outputs["Vector"], vo.inputs["Vector"])
    rp = ramp(n, [(0.0, hex_rgb("#b9a58e")), (0.5, hex_rgb("#dccab8")), (1.0, hex_rgb("#efe4d3"))])
    l.new(wv.outputs["Fac"], rp.inputs["Fac"]); l.new(rp.outputs["Color"], b.inputs["Base Color"])
    bm = n.new("ShaderNodeBump"); bm.inputs["Strength"].default_value = 0.25; bm.inputs["Distance"].default_value = 0.0015
    cr = ramp(n, [(0.0, (0, 0, 0, 1)), (0.18, (0, 0, 0, 1)), (0.3, (1, 1, 1, 1))])
    l.new(vo.outputs["Distance"], cr.inputs["Fac"]); l.new(cr.outputs["Color"], bm.inputs["Height"]); l.new(bm.outputs["Normal"], b.inputs["Normal"])
    return m

def mat_marble(name, rough=0.14, floor=False):
    """Ceramică sinterizată / gresie cu vene (alb cald, vene gri și aurii)."""
    m = bpy.data.materials.new(name)
    t, n, l, b = principled(m, rough=rough, Coat_Weight=0.5, Coat_Roughness=0.08)
    if floor:
        tc = n.new("ShaderNodeTexCoord"); mp = n.new("ShaderNodeMapping")
        oi = n.new("ShaderNodeObjectInfo")
        l.new(tc.outputs["Object"], mp.inputs["Vector"])
        # fiecare placă primește altă porțiune din textură (Random din Object Info)
        mul = n.new("ShaderNodeVectorMath"); mul.operation = "SCALE"; mul.inputs["Scale"].default_value = 3.7
        rv = n.new("ShaderNodeCombineXYZ"); l.new(oi.outputs["Random"], rv.inputs["X"]); l.new(oi.outputs["Random"], rv.inputs["Y"])
        l.new(rv.outputs["Vector"], mul.inputs[0])
        ad = n.new("ShaderNodeVectorMath"); ad.operation = "ADD"
        l.new(mp.outputs["Vector"], ad.inputs[0]); l.new(mul.outputs["Vector"], ad.inputs[1])
        mp.inputs["Scale"].default_value = (1.2, 1.2, 1.2)
        vec = ad.outputs["Vector"]
    else:
        mp = tex_chain(n, l, 1.0); vec = mp.outputs["Vector"]
    wv = n.new("ShaderNodeTexWave"); wv.wave_type = "BANDS"; wv.bands_direction = "DIAGONAL"
    wv.inputs["Scale"].default_value = 2.2 if floor else 3.0; wv.inputs["Distortion"].default_value = 11; wv.inputs["Detail"].default_value = 6
    wv.inputs["Detail Scale"].default_value = 1.8; wv.inputs["Detail Roughness"].default_value = 0.62
    l.new(vec, wv.inputs["Vector"])
    nz = n.new("ShaderNodeTexNoise"); nz.inputs["Scale"].default_value = 1.6; nz.inputs["Detail"].default_value = 8; l.new(vec, nz.inputs["Vector"])
    base = hex_rgb("#c9bfae") if floor else hex_rgb("#efe9df")
    dark = hex_rgb("#8b7f6e") if floor else hex_rgb("#9a9082")
    rp = ramp(n, [(0.0, base), (0.62, base), (0.78, dark), (0.86, hex_rgb("#c7a566") if not floor else dark), (1.0, dark)])
    mx = n.new("ShaderNodeMix"); mx.data_type = "FLOAT"; mx.inputs["Factor"].default_value = 0.5
    l.new(wv.outputs["Fac"], mx.inputs[2]); l.new(nz.outputs["Fac"], mx.inputs[3])
    # vene subțiri: strălucire pe maximul benzii
    sh = n.new("ShaderNodeMath"); sh.operation = "POWER"; sh.inputs[1].default_value = 6.0
    l.new(mx.outputs[0], sh.inputs[0])
    l.new(sh.outputs[0], rp.inputs["Fac"]); l.new(rp.outputs["Color"], b.inputs["Base Color"])
    return m

def mat_plain(name, hexc, rough=0.5, metal=0.0, **kw):
    m = bpy.data.materials.new(name)
    principled(m, base=hex_rgb(hexc), rough=rough, metal=metal, **kw)
    return m

def mat_gold(name):
    m = bpy.data.materials.new(name)
    t, n, l, b = principled(m, base=hex_rgb("#c9a15c"), rough=0.3, metal=1.0)
    mp = tex_chain(n, l, 1.0, uvscale=(1, 60, 1))   # periat: zgomot foarte întins
    nz = n.new("ShaderNodeTexNoise"); nz.inputs["Scale"].default_value = 40; nz.inputs["Detail"].default_value = 3
    l.new(mp.outputs["Vector"], nz.inputs["Vector"])
    bm = n.new("ShaderNodeBump"); bm.inputs["Strength"].default_value = 0.1; bm.inputs["Distance"].default_value = 0.0004
    l.new(nz.outputs["Fac"], bm.inputs["Height"]); l.new(bm.outputs["Normal"], b.inputs["Normal"])
    return m

def mat_emit(name, rgb, strength):
    m = bpy.data.materials.new(name)
    t, n, l = nt(m)
    out = n.new("ShaderNodeOutputMaterial"); em = n.new("ShaderNodeEmission")
    em.inputs["Color"].default_value = rgb + (1,); em.inputs["Strength"].default_value = strength
    l.new(em.outputs["Emission"], out.inputs["Surface"])
    return m

def mat_glass(name):
    m = bpy.data.materials.new(name)
    principled(m, base=(0.9, 0.97, 0.97, 1), rough=0.02, Transmission_Weight=1.0, IOR=1.45)
    return m

MAT = {}
MAT["walnut_v"] = mat_walnut("Nuc vertical")
MAT["walnut_h"] = mat_walnut("Nuc orizontal", horizontal=True)
MAT["travertine"] = mat_travertine("Travertin Taormina")
MAT["gold"] = mat_gold("Metal periat auriu")
MAT["teal"] = mat_plain("Verde Stone", "#50605F", rough=0.46, Coat_Weight=0.1)
MAT["carcass"] = mat_plain("Corp U989", "#2a211c", rough=0.6)
MAT["ceramic"] = mat_marble("Ceramica sinterizata", rough=0.12)
MAT["floor"] = mat_marble("Gresie 120x120", rough=0.1, floor=True)
MAT["blackmetal"] = mat_plain("Maner negru", "#101012", rough=0.28, metal=0.9)
MAT["steel"] = mat_plain("Inox periat", "#b7bbbe", rough=0.35, metal=1.0)
MAT["appliance"] = mat_plain("Aparat grafit", "#1a1c1f", rough=0.22, metal=0.6)
MAT["glass"] = mat_glass("Sticla")
MAT["wall_warm"] = mat_plain("Tencuiala caldă", "#b9ad9b", rough=0.9)
MAT["wall_aqua"] = mat_plain("Tencuiala Aqua Splash", "#4fb0b2", rough=0.9)
MAT["ceiling"] = mat_plain("Tavan", "#cfc7ba", rough=0.95)
MAT["brass"] = mat_plain("Alama", "#c9a25f", rough=0.28, metal=1.0)
MAT["glass_black"] = mat_plain("Sticla neagra plita", "#08090b", rough=0.05, metal=0.2, Coat_Weight=1.0)
MAT["led_warm"] = mat_emit("LED cald", (1.0, 0.72, 0.42), 14.0)
MAT["led_aqua"] = mat_emit("LED aqua", (0.35, 0.95, 0.92), 10.0)
MAT["bulb"] = mat_emit("Bec", (1.0, 0.85, 0.6), 30.0)

def pick_material(b):
    """Materialul unei cutii din Ebanist → material Blender. Id-urile vin din catalogul aplicației, nu sunt scrise aici pe poziții."""
    k, role, mid = b["kind"], b.get("role"), b.get("mat") or b.get("matId")
    if k == "w":
        return None
    if k == "g" or role == "vetro":
        return MAT["glass"]
    if k == "m":
        return MAT["steel"] if role == "cassetto_metallo" else MAT["appliance"]
    if mid == "__blackmetal":
        return MAT["blackmetal"]
    if mid == "blat_ceram_20":
        return MAT["ceramic"]
    db = MATDB.get(mid, {})
    fam, grana = db.get("famiglia"), db.get("grana")
    if grana == "walnut" or (fam == "legno"):
        return MAT["walnut_h"] if role == "cassetto_frontale" else MAT["walnut_v"]
    if grana == "stone" or fam == "pietra":
        return MAT["travertine"]
    if grana == "metal" or fam == "metallo":
        return MAT["gold"]
    if mid == "egger_u665_st9_18":
        return MAT["teal"]
    if db.get("colore_hex") and fam == "tinta_unita" and role in ("frontale", "cassetto_frontale"):
        return mat_plain("Front " + mid, db["colore_hex"], rough=0.46)
    return MAT["carcass"]

# ---------------------------------------------------------------- geometrie din cutii
def box_verts(g):
    """g = [x0,x1,y0,y1,z0,z1,pc,prism3] → (vertici în mm Ebanist, fețe)."""
    x0, x1, y0, y1, z0, z1, pc, pr = g
    if pr:
        A, B = (pr["A"], pr["B"]) if isinstance(pr, dict) else pr
        v = [tuple(p) for p in A] + [tuple(p) for p in B]
        n = len(A)
        f = [tuple(reversed(range(n))), tuple(range(n, 2 * n))]
        for i in range(n):
            j = (i + 1) % n
            f.append((i, j, n + j, n + i))
        return v, f
    if pc and len(pc) >= 3:
        n = len(pc)
        v = [(q[0], y0, q[1]) for q in pc] + [(q[0], y1, q[1]) for q in pc]
        f = [tuple(range(n)), tuple(reversed(range(n, 2 * n)))]
        for i in range(n):
            j = (i + 1) % n
            f.append((i, j, n + j, n + i))
        return v, f
    v = [(x0, y0, z0), (x1, y0, z0), (x1, y0, z1), (x0, y0, z1), (x0, y1, z0), (x1, y1, z0), (x1, y1, z1), (x0, y1, z1)]
    f = [(0, 3, 2, 1), (4, 5, 6, 7), (0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)]
    return v, f

def make_obj(name, verts_mm, faces, mat, collection=None, uv=True, bevel=0.0007):
    me = bpy.data.meshes.new(name)
    me.from_pydata([P(*v) for v in verts_mm], [], faces)
    me.update()
    bm = bmesh.new(); bm.from_mesh(me)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    if uv:
        lay = bm.loops.layers.uv.new("UV")
        for fc in bm.faces:
            nrm = fc.normal
            ax = max(range(3), key=lambda a: abs(nrm[a]))
            for lp in fc.loops:
                c = lp.vert.co
                lp[lay].uv = ((c.y, c.z), (c.x, c.z), (c.x, c.y))[ax]   # proiecție planară pe axa dominantă (în metri)
    bm.to_mesh(me); bm.free()
    ob = bpy.data.objects.new(name, me)
    (collection or sc.collection).objects.link(ob)
    if mat:
        ob.data.materials.append(mat)
    for p in me.polygons:
        p.use_smooth = False
    if bevel:
        bv = ob.modifiers.new("bv", "BEVEL"); bv.width = bevel; bv.segments = 2; bv.limit_method = "ANGLE"; bv.angle_limit = math.radians(30)
    return ob

MOVE = {}
WALLS = []
BASE_G = []
for i, b in enumerate(G["boxes"]):
    g = [b["x0"], b["x1"], b["y0"], b["y1"], b["z0"], b["z1"], b["pc"], b["prism3"]]
    BASE_G.append(g)
    v, f = box_verts(g)
    if b["kind"] == "w":
        ob = make_obj("wall%d" % i, v, f, None, uv=False, bevel=0)
        cx = (b["x0"] + b["x1"]) / 2.0
        ob.data.materials.append(MAT["wall_aqua"] if cx > RW * 1000 - 500 else MAT["wall_warm"])
        WALLS.append((ob, b))
        continue
    mt = pick_material(b)
    ob = make_obj("%s_%d" % (b.get("mod") or "box", i), v, f, mt, bevel=(0.0006 if b["kind"] in ("f", "p") else 0))
    MOVE[i] = (ob, len(v))

# ---------------------------------------------------------------- blat: decupaje pentru plită și chiuvetă (din blatul aplicației)
cuts = []
for wt in G["worktops"]:
    for c in wt.get("cutouts", []):
        cuts.append(c)
for ob_i, b in enumerate(G["boxes"]):
    if b.get("role") != "blat":
        continue
    ob, _ = MOVE[ob_i]
    for c in cuts:
        cx, zc = c["x"], c["y"] + c["d"] / 2.0
        if b["x0"] <= cx <= b["x1"] and b["z0"] - 5 <= zc <= b["z1"] + 5 and b["y1"] > 800:
            hole = bpy.data.objects.new("hole", bpy.data.meshes.new("hole"))
            hv, hf = box_verts([cx - c["w"] / 2, cx + c["w"] / 2, b["y0"] - 5, b["y1"] + 5, zc - c["d"] / 2, zc + c["d"] / 2, None, None])
            hole.data.from_pydata([P(*v) for v in hv], [], hf); hole.data.update()
            sc.collection.objects.link(hole)
            md = ob.modifiers.new("cut", "BOOLEAN"); md.operation = "DIFFERENCE"; md.object = hole; md.solver = "EXACT"
            hole.hide_render = True; hole.hide_viewport = True

# ---------------------------------------------------------------- decorul camerei
def add_box(name, x0, x1, y0, y1, z0, z1, mat, bevel=0.0):
    v, f = box_verts([x0, x1, y0, y1, z0, z1, None, None])
    return make_obj(name, v, f, mat, bevel=bevel)

# podea: plăci 1200 × 1200 mm, rost 4 mm, pe un strat de rost închis
add_box("rost", -80, RW * 1000 + 80, -30, -1, -80, RD * 1000 + 80, mat_plain("Rost", "#5d5547", 0.9))
TS, GAP = 1200.0, 4.0
tx = 0
nx = int(math.ceil(RW * 1000 / TS)); nz = int(math.ceil(RD * 1000 / TS))
for ix in range(nx):
    for iz in range(nz):
        x0, z0 = ix * TS, iz * TS
        x1, z1 = min(x0 + TS, RW * 1000) - GAP / 2, min(z0 + TS, RD * 1000) - GAP / 2
        add_box("placa_%d_%d" % (ix, iz), x0 + GAP / 2, x1, -12, 0, z0 + GAP / 2, z1, MAT["floor"], bevel=0.0008)

# tavan fals cu LED aqua ascuns și spoturi îngropate
CH = CEIL * 1000
cm = add_box("tavan", 0, RW * 1000, CH, CH + 40, 0, RD * 1000, MAT["ceiling"])
BW, BH = 220, 90
for nm, (a, b2, c2, d2) in {"s1": (0, RW * 1000, 0, BW), "s2": (0, RW * 1000, RD * 1000 - BW, RD * 1000), "s3": (0, BW, 0, RD * 1000), "s4": (RW * 1000 - BW, RW * 1000, 0, RD * 1000)}.items():
    add_box("fals_" + nm, a, b2, CH - BH, CH, c2, d2, MAT["ceiling"])
for nm, (a, b2, c2, d2) in {"l1": (BW, RW * 1000 - BW, BW, BW + 14), "l2": (BW, RW * 1000 - BW, RD * 1000 - BW - 14, RD * 1000 - BW), "l3": (BW, BW + 14, BW, RD * 1000 - BW), "l4": (RW * 1000 - BW - 14, RW * 1000 - BW, BW, RD * 1000 - BW)}.items():
    add_box("cove_" + nm, a, b2, CH - BH - 8, CH - BH, c2, d2, MAT["led_aqua"])

# placa de ceramică de la blat la pensile (fundul blatului)
add_box("backsplash", 1651, RW * 1000, 884, 1450, 0, 12, MAT["ceramic"], bevel=0.0005)

# LED-urile din proiect (benzi sub/în pensile)
for q in G["leds"]:
    ax, az = q["a"] if "a" in q else (0, 0)
    bx, bz = q["b"] if "b" in q else (ax, az)
    y = q.get("y", 2000)
    if q.get("v"):
        continue
    cx, cz = (ax + bx) / 2.0, (az + bz) / 2.0
    ln = math.hypot(bx - ax, bz - az)
    horiz_x = abs(bx - ax) >= abs(bz - az)
    add_box("led_" + q.get("name", "x"), cx - (ln / 2 if horiz_x else 3), cx + (ln / 2 if horiz_x else 3), y - 3, y, cz - (3 if horiz_x else ln / 2), cz + (3 if horiz_x else ln / 2), MAT["led_warm"])

# plită cu inducție + chiuvetă + baterie (în golurile blatului)
TOP = 882
for c in cuts:
    cx, z0 = c["x"], c["y"]
    zc = z0 + c["d"] / 2.0
    if c["kind"] == "hob":
        add_box("plita", cx - c["w"] / 2 - 8, cx + c["w"] / 2 + 8, TOP - 1, TOP + 5, zc - c["d"] / 2 - 8, zc + c["d"] / 2 + 8, MAT["glass_black"], bevel=0.002)
        for dx, dz in [(-.25, -.22), (.25, -.22), (-.25, .22), (.25, .22)]:
            bpy.ops.mesh.primitive_torus_add(major_radius=0.105, minor_radius=0.0016, major_segments=48, minor_segments=6, location=P(cx + dx * c["w"], TOP + 5.3, zc + dz * c["d"]))
            tr = bpy.context.active_object; tr.data.materials.append(MAT["steel"])
    elif c["kind"] == "sink":
        add_box("chiuveta_fund", cx - c["w"] / 2 + 20, cx + c["w"] / 2 - 20, TOP - 200, TOP - 196, zc - c["d"] / 2 + 20, zc + c["d"] / 2 - 20, MAT["steel"])
        for nm, (a, b2, c2, d2) in {"p1": (-c["w"] / 2 + 20, -c["w"] / 2 + 24, -c["d"] / 2 + 20, c["d"] / 2 - 20), "p2": (c["w"] / 2 - 24, c["w"] / 2 - 20, -c["d"] / 2 + 20, c["d"] / 2 - 20), "p3": (-c["w"] / 2 + 20, c["w"] / 2 - 20, -c["d"] / 2 + 20, -c["d"] / 2 + 24), "p4": (-c["w"] / 2 + 20, c["w"] / 2 - 20, c["d"] / 2 - 24, c["d"] / 2 - 20)}.items():
            add_box("chiuveta_" + nm, cx + a, cx + b2, TOP - 200, TOP + 1, zc + c2, zc + d2, MAT["steel"])
        bpy.ops.mesh.primitive_cylinder_add(radius=0.013, depth=0.30, location=P(cx + c["w"] * .22, TOP + 150, z0 + 50))
        bpy.context.active_object.data.materials.append(MAT["blackmetal"])
        bpy.ops.mesh.primitive_cylinder_add(radius=0.011, depth=0.21, rotation=(math.pi / 2, 0, 0), location=P(cx + c["w"] * .22, TOP + 300, z0 + 150))
        bpy.context.active_object.data.materials.append(MAT["blackmetal"])

# pendule din alamă peste insulă
for px in (2350, 3350, 4350):
    pz, yB = 2300, 1720
    bpy.ops.mesh.primitive_cone_add(vertices=64, radius1=0.21, radius2=0.11, depth=0.24, end_fill_type="NOTHING", location=P(px, yB + 120, pz))
    sh = bpy.context.active_object; sh.data.materials.append(MAT["brass"])
    sol = sh.modifiers.new("s", "SOLIDIFY"); sol.thickness = 0.002
    bpy.ops.mesh.primitive_uv_sphere_add(radius=0.05, location=P(px, yB + 45, pz)); bpy.context.active_object.data.materials.append(MAT["bulb"])
    bpy.ops.mesh.primitive_cylinder_add(radius=0.0025, depth=(CH - yB - 240) / 1000.0, location=P(px, yB + 240 + (CH - yB - 240) / 2, pz)); bpy.context.active_object.data.materials.append(MAT["blackmetal"])
    L = bpy.data.lights.new("pend", "POINT"); L.energy = 90; L.color = (1, 0.78, 0.5); L.shadow_soft_size = 0.05
    lo = bpy.data.objects.new("pend", L); lo.location = P(px, yB + 20, pz); sc.collection.objects.link(lo)

# spoturi îngropate (lumină caldă, 3000 K) + discuri vizibile
def spot(x, z, tx_, tz_, power=420, cone=60):
    L = bpy.data.lights.new("spot", "SPOT"); L.energy = power; L.color = (1.0, 0.82, 0.58); L.spot_size = math.radians(cone); L.spot_blend = 0.6; L.shadow_soft_size = 0.04
    lo = bpy.data.objects.new("spot", L); lo.location = P(x, CH - 20, z); sc.collection.objects.link(lo)
    d = (Vector(P(tx_, 0, tz_)) - Vector(lo.location)); lo.rotation_euler = d.to_track_quat("-Z", "Y").to_euler()
    bpy.ops.mesh.primitive_circle_add(vertices=32, radius=0.045, fill_type="NGON", rotation=(math.pi, 0, 0), location=P(x, CH - 1, z))
    bpy.context.active_object.data.materials.append(MAT["bulb"])
for x in range(1900, 6500, 700):
    spot(x, 800, x, 330)
for x in range(2000, 5000, 725):
    spot(x, 2300, x, 2300)

# aqua: lumini zonale din banda din tavan (accent Pantone 2027 Aqua Splash)
for (x, z, p_) in [(RW * 250, 520, 90), (RW * 750, 520, 90), (520, RD * 500, 55), (RW * 1000 - 520, RD * 500, 80)]:
    A = bpy.data.lights.new("aqua", "POINT"); A.energy = p_; A.color = (0.35, 0.95, 0.92); A.shadow_soft_size = 0.2
    ao = bpy.data.objects.new("aqua", A); ao.location = P(x if x > 100 else x, CH - BH - 60, z); sc.collection.objects.link(ao)
# LED aqua în soclul insulei
add_box("led_soclu_insula", 1550, 5150, 74, 82, 2442, 2450, MAT["led_aqua"])

# fill larg, rece, dinspre deschiderea (peretele din față tăiat) — nu se vede în cadru
fl = bpy.data.lights.new("fill", "AREA"); fl.shape = "RECTANGLE"; fl.size = RW * 0.8; fl.size_y = 1.2; fl.energy = 220; fl.color = (0.75, 0.92, 1.0)
fo = bpy.data.objects.new("fill", fl); fo.location = P(RW * 500, 2500, RD * 1000 + 1800); fo.rotation_euler = (math.radians(70), 0, math.pi); sc.collection.objects.link(fo)
fo.visible_camera = False
fo.rotation_euler = Vector((0, 0, 0)).to_track_quat("-Z", "Y").to_euler()
fo.rotation_euler = (Vector(P(RW * 500, 1200, RD * 500)) - Vector(fo.location)).to_track_quat("-Z", "Y").to_euler()

# lumea: degrade aqua-noapte
w = bpy.data.worlds.new("W"); sc.world = w; w.use_nodes = True
wn, wl = w.node_tree.nodes, w.node_tree.links
for n_ in list(wn):
    wn.remove(n_)
wo = wn.new("ShaderNodeOutputWorld"); bg = wn.new("ShaderNodeBackground")
tcw = wn.new("ShaderNodeTexCoord"); sp = wn.new("ShaderNodeSeparateXYZ"); wl.new(tcw.outputs["Generated"], sp.inputs["Vector"])
gr = ramp(wn, [(0.35, hex_rgb("#050f14")), (0.6, hex_rgb("#0b2a35")), (1.0, hex_rgb("#164a58"))])
wl.new(sp.outputs["Z"], gr.inputs["Fac"]); wl.new(gr.outputs["Color"], bg.inputs["Color"]); bg.inputs["Strength"].default_value = 0.9
wl.new(bg.outputs["Background"], wo.inputs["Surface"])

# ---------------------------------------------------------------- cameră
cam_d = bpy.data.cameras.new("cam"); cam_d.sensor_fit = "VERTICAL"; cam_d.sensor_height = 24.0
fov = math.radians(G["cam"]["fov"]); cam_d.lens = (24.0 / 2) / math.tan(fov / 2)
cam_d.dof.use_dof = True; cam_d.dof.aperture_fstop = 5.6
cam = bpy.data.objects.new("cam", cam_d); sc.collection.objects.link(cam); sc.camera = cam

LENSK = 0.78
def place_camera(c, frame):
    """Cameră liberă: poziție + țintă (mm Ebanist), focală (mm, senzor vertical 24), f-stop pentru DOF."""
    pos = c["pos"]; tgt = c["tgt"]
    cam.location = P(*pos)
    look = Vector(P(*tgt)) - Vector(cam.location)
    cam.rotation_euler = look.to_track_quat("-Z", "Y").to_euler()
    cam_d.lens = c["lens"] * LENSK
    cam_d.dof.focus_distance = look.length
    cam_d.dof.aperture_fstop = c["fs"]
    return pos

CLAY = bpy.data.materials.new("clay"); CLAY.use_nodes = True
_bs = CLAY.node_tree.nodes["Principled BSDF"]; _bs.inputs["Base Color"].default_value = (0.78, 0.78, 0.76, 1); _bs.inputs["Roughness"].default_value = 0.85
ORIG_MATS = {}
def set_look(clay):
    for ob in bpy.data.objects:
        if ob.type != "MESH" or not ob.data.materials:
            continue
        if clay:
            if ob.name not in ORIG_MATS:
                ORIG_MATS[ob.name] = [m for m in ob.data.materials]
            if any(m is not None and m.name.startswith(("emit", "led")) for m in ORIG_MATS[ob.name]):
                continue
            for i in range(len(ob.data.materials)):
                ob.data.materials[i] = CLAY
        elif ob.name in ORIG_MATS:
            for i, m in enumerate(ORIG_MATS[ob.name]):
                ob.data.materials[i] = m

def hide_walls_for(pos):
    """Ca „fadeWalls” din aplicație: peretele dinspre aparat dispare ca să se vadă înăuntru."""
    for ob, b in WALLS:
        cx = (b["x0"] + b["x1"]) / 2.0; cz = (b["z0"] + b["z1"]) / 2.0
        horiz = (b["x1"] - b["x0"]) > (b["z1"] - b["z0"])
        if horiz:
            hide = (pos[2] > RD * 1000 and cz > RD * 500) or (pos[2] < 0 and cz < RD * 500)
        else:
            hide = (pos[0] < 0 and cx < RW * 500) or (pos[0] > RW * 1000 and cx > RW * 500)
        ob.hide_render = hide
    cm.hide_render = pos[1] > CH

# ---------------------------------------------------------------- randare
sc.render.engine = "CYCLES"
cy = sc.cycles
cy.device = "CPU"; cy.samples = SAMPLES; cy.use_adaptive_sampling = True; cy.adaptive_threshold = 0.03
cy.use_denoising = True
try:
    cy.denoiser = "OPENIMAGEDENOISE"
except Exception:
    pass
cy.max_bounces = 6; cy.diffuse_bounces = 4; cy.glossy_bounces = 4; cy.transmission_bounces = 4; cy.sample_clamp_indirect = 4.0
cy.caustics_reflective = False; cy.caustics_refractive = False; cy.blur_glossy = 0.5
sc.render.resolution_x = W; sc.render.resolution_y = H; sc.render.resolution_percentage = 100
sc.render.image_settings.file_format = "JPEG"; sc.render.image_settings.quality = 93
sc.render.threads_mode = "AUTO"
sc.view_settings.view_transform = "AgX"
try:
    sc.view_settings.look = "AgX - Medium High Contrast"
except Exception:
    pass
sc.view_settings.exposure = -0.35

nf = len(G["frames"])
if FRAMES == "all":
    idx = list(range(nf))
elif "-" in FRAMES and ":" in FRAMES:
    ab, st = FRAMES.split(":"); a, b_ = ab.split("-"); idx = list(range(int(a), min(int(b_), nf - 1) + 1, int(st)))
else:
    idx = [int(v) for v in FRAMES.split(",")]

shown = set()
for fi in idx:
    if os.path.exists(os.path.join(OUT, "f_%05d.jpg" % fi)):
        continue
    fr = G["frames"][fi]
    # întoarce la poziția de bază ce s-a mișcat în cadrul anterior, apoi aplică mișcarea acestui cadru
    new = {m[0]: m for m in fr["mv"]}
    for k in list(shown):
        if k not in new:
            ob, nv = MOVE[k]; v, f = box_verts(BASE_G[k])
            for vt, p in zip(ob.data.vertices, v):
                vt.co = Vector(P(*p))
            ob.data.update(); shown.discard(k)
    for k, m in new.items():
        ob, nv = MOVE[k]
        v, f = box_verts(list(m[1:]))
        if len(v) != nv:
            continue
        for vt, p in zip(ob.data.vertices, v):
            vt.co = Vector(P(*p))
        ob.data.update(); shown.add(k)
    pos = place_camera(fr["cam"], fi)
    hide_walls_for(pos)
    look = fr.get("look", "final")
    jobs = [("clay", True)] if look == "clay" else ([("clay", True), ("", False)] if look == "both" else [("", False)])
    for suf, cl in jobs:
        set_look(cl)
        sc.render.filepath = os.path.join(OUT, "f_%05d%s.jpg" % (fi, ("_clay" if cl else "")))
        bpy.ops.render.render(write_still=True)
    set_look(False)
    print("cadru", fi, fr["scene"], look, flush=True)
