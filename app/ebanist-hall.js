/* ebanist-hall.js — accesorii și detalii de hol/mudroom, logică PURĂ (D-264).
   ---------------------------------------------------------------------
   Fără DOM, fără stare. Se aplică după ce corpul e construit (`buildModule`), pe cutiile 3D și pe rândurile lui; nu mută nicio cotă și nu atinge
   piesele corpului, închiderea, găurirea sau devizul. Fără câmpurile de mai jos corpul e cel de dinainte (hash în test).

     cfg.hooks (1…12) + cfg.hookY (mm de la pardoseală, implicit 1500)   cârlige de haine, bronz, la distanțe egale pe lățimea interioară, pe spate
     cfg.fluteBack = 1                                                    spatele rigat (lamele pe fața dinăuntru, ca fluteW/fluteP ale ușilor)
     cfg.mirrorFrame (6…60 mm)                                            ramă de bronz pe fiecare ușă-oglindă (profil la metru, perimetrul ușii)

   Toate sunt rânduri-accesoriu (se comandă sau se aplică, nu se taie din placă) + cutii 3D fără rând de piesă. Cotele marcate `est` (cârlig 16×70, ieșit
   50 mm, rama 12 mm adâncime, înălțimea implicită 1500) sunt convenții de proiectare luate din imaginea de referință a setului, nu dintr-o broșură:
   se confruntă cu articolul real înainte de comandă. Un corp care nu poate purta detaliul NU îl primește: avertisment cu motivul, nicio cotă mutată. */
(function (root) {
"use strict";

var D = {
  hook: { w: 16, h: 70, proj: 50, y: 1500, max: 12, est: true },
  frame: { min: 6, max: 60, depth: 12, est: true },
  flute: { w: 12, p: 30 }
};

function int(v) { var n = +v; return isFinite(n) ? Math.round(n) : 0; }
function r1(v) { return Math.round(v * 10) / 10; }

/* interiorul corpului din cutiile lui 3D: lățimea dintre laterale și fața dinăuntru a spatelui; null dacă nu se poate citi */
function interior(boxes) {
  var sides = (boxes || []).filter(function (b) { return b.kind === "p" && b.role === "fianco"; }).sort(function (a, b) { return a.x0 - b.x0; });
  if (sides.length < 2) return null;
  var xi0 = sides[0].x1, xi1 = sides[sides.length - 1].x0;
  var back = (boxes || []).filter(function (b) { return b.kind === "p" && b.role === "schienale"; })[0] || null;
  var base = (boxes || []).filter(function (b) { return b.kind === "p" && (b.role === "base" || b.role === "base_cielo"); }).sort(function (a, b) { return a.y0 - b.y0; })[0] || null;
  var top = (boxes || []).filter(function (b) { return b.kind === "p" && (b.role === "cielo" || b.role === "base_cielo"); }).sort(function (a, b) { return b.y1 - a.y1; })[0] || null;
  if (!(xi1 > xi0)) return null;
  return { xi0: xi0, xi1: xi1, back: back, zb: back ? back.z1 : null, yBase: base ? base.y1 : 0, yTop: top ? top.y0 : null };
}

/* ---------------------------- cârlige ---------------------------- */
function hooksOn(cfg) { return !!cfg && int(cfg.hooks) >= 1; }
function hookY(cfg) { var v = +cfg.hookY; return v > 0 ? v : D.hook.y; }

/* { rows, boxes, warn } | null. warn: "nohooks" motiv ("noback" | "range" | "blocked" | "count") */
function hooks(cfg, boxes) {
  if (!hooksOn(cfg)) return null;
  var n = int(cfg.hooks);
  if (n > D.hook.max) return { rows: [], boxes: [], warn: "count" };
  var I = interior(boxes);
  if (!I || I.zb == null) return { rows: [], boxes: [], warn: "noback" };
  var y = hookY(cfg), y0 = y, y1 = y + D.hook.h;
  if (!(y0 >= I.yBase + 50) || (I.yTop != null && !(y1 <= I.yTop - 20))) return { rows: [], boxes: [], warn: "range" };
  var step = (I.xi1 - I.xi0) / n, out = [];
  for (var i = 0; i < n; i++) {
    var cx = I.xi0 + (i + 0.5) * step;
    out.push({ x0: r1(cx - D.hook.w / 2), x1: r1(cx + D.hook.w / 2), y0: y0, y1: y1, z0: I.zb, z1: r1(I.zb + D.hook.proj), kind: "m", role: "gancio", pk: 9200 + i });
  }
  /* un cârlig care ar intra într-un raft sau într-un sertar: nu se desenează pe jumătate, corpul rămâne fără cârlige și avertizează */
  var hit = (boxes || []).some(function (b) {
    if (b.kind !== "p" && b.kind !== "f") return false;
    if (b.role === "schienale" || b.role === "fianco" || b.role === "zoccolo") return false;
    return out.some(function (h) { return b.x0 < h.x1 && b.x1 > h.x0 && b.y0 < h.y1 && b.y1 > h.y0 && b.z0 < h.z1 && b.z1 > h.z0; });
  });
  if (hit) return { rows: [], boxes: [], warn: "blocked" };
  return { rows: [{ elemento: "Gancio appendiabiti", lung: D.hook.h, larg: D.hook.w, sp: D.hook.proj, pz: n, bordo: "", role: "accessorio", est: 1 }], boxes: out, warn: null };
}

/* ---------------------------- spate rigat ---------------------------- */
function fluteBackOn(cfg) { var v = cfg && cfg.fluteBack; return v === 1 || v === true || v === "1"; }
function fluteParams(cfg) {
  var w = Math.max(3, Math.min(40, +cfg.fluteW || D.flute.w)), p = Math.max(w + 4, Math.min(200, +cfg.fluteP || D.flute.p));
  return { w: w, p: p };
}
/* { row, back, params } | { warn } | null. `back` = cutia spatelui, căreia i se pune `flb` (pas și rază, pentru viewer) */
function fluteBack(cfg, boxes) {
  if (!fluteBackOn(cfg)) return null;
  var back = (boxes || []).filter(function (b) { return b.kind === "p" && b.role === "schienale"; })[0];
  if (!back) return { warn: "noback" };
  var q = fluteParams(cfg), wd = back.x1 - back.x0, n = Math.max(1, Math.floor((wd - q.p) / q.p) + 1);
  return { row: { elemento: "Rigatura schienale (" + n + "×" + q.w + "/" + q.p + ")", lung: r1(back.y1 - back.y0), larg: r1(wd), pz: 1, bordo: "", role: "accessorio" },
           back: back, params: { pitch: q.p, r: (q.p - q.w) / 2 } };
}

/* ---------------------------- ramă oglindă ---------------------------- */
/* { rows, boxes, warn } | null. Ramă pe fiecare ușă plină (kind f, sub door): patru bare pe marginea ușii, cu adâncimea convenției (est) */
function mirrorFrame(cfg, boxes, doorRows) {
  var w = cfg ? +cfg.mirrorFrame : 0;
  if (!(w > 0)) return null;
  if (w < D.frame.min || w > D.frame.max) return { rows: [], boxes: [], warn: "range" };
  var doors = (boxes || []).filter(function (b) { return b.kind === "f" && b.role === "frontale" && (b.sub === "door" || !b.sub); });
  if (!doors.length) return { rows: [], boxes: [], warn: "nodoor" };
  var out = [], pk = 9300;
  doors.forEach(function (d) {
    var z0 = d.z1, z1 = d.z1 + D.frame.depth / 3;
    [[d.x0, d.x1, d.y1 - w, d.y1], [d.x0, d.x1, d.y0, d.y0 + w], [d.x0, d.x0 + w, d.y0 + w, d.y1 - w], [d.x1 - w, d.x1, d.y0 + w, d.y1 - w]].forEach(function (q) {
      out.push({ x0: r1(q[0]), x1: r1(q[1]), y0: r1(q[2]), y1: r1(q[3]), z0: z0, z1: r1(z1), kind: "m", role: "cornice", pk: pk++ });
    });
  });
  /* două rânduri pe ușă: 2 bare orizontale (lățimea ușii) + 2 verticale (înălțimea − 2 × lățimea ramei). Rânduri de bare, nu perimetrul: bara nu depășește gabaritul corpului */
  var rows = [];
  doors.forEach(function (d) {
    rows.push({ elemento: "Cornice specchio", lung: r1(d.x1 - d.x0), larg: w, sp: D.frame.depth, pz: 2, bordo: "", role: "accessorio", est: 1 });
    rows.push({ elemento: "Cornice specchio", lung: r1(d.y1 - d.y0 - 2 * w), larg: w, sp: D.frame.depth, pz: 2, bordo: "", role: "accessorio", est: 1 });
  });
  return { rows: rows, boxes: out, warn: null };
}

/* ---------------------------- organizator în sertar (D-290) ----------------------------
   cfg.drwInsert="organizer": în sertarul de sus (cel din dreapta, dacă sunt două) stau despărțitoare antracit și două râșnițe, cum se vede în clip.
   Cutiile primesc grupul sertarului, deci ies odată cu el; rândul e accesoriu (se cumpără), cu cotele interiorului. Cote `est`. */
var ORG = { h: 140, th: 4, mill: { d: 52, h: 130 }, est: true };
function drawerInsert(cfg, boxes) {
  if (!cfg || (cfg.drwInsert !== "organizer" && cfg.drwInsert !== "linen" && cfg.drwInsert !== "desk" && cfg.drwInsert !== "bar")) return null;
  var fr = (boxes || []).filter(function (b) { return b.role === "cassetto_frontale" && b.grp; });
  if (!fr.length) return { row: null, boxes: [], warn: "nodrawer" };
  fr.sort(function (a, b) { return (b.y0 - a.y0) || (b.x0 - a.x0); });
  var grp = fr[0].grp;
  var bot = boxes.filter(function (b) { return b.grp === grp && b.role === "cassetto_fondo"; })[0];
  var sides = boxes.filter(function (b) { return b.grp === grp && b.role === "cassetto_metallo"; }).sort(function (a, b) { return a.x0 - b.x0; });
  if (!bot) return { row: null, boxes: [], warn: "nobox" };
  var x0 = sides.length > 1 ? sides[0].x1 : bot.x0 + 18, x1 = sides.length > 1 ? sides[sides.length - 1].x0 : bot.x1 - 18;
  var z0 = bot.z0 + 18, z1 = bot.z1 - 4, y0 = bot.y1, y1 = y0 + Math.min(ORG.h, sides.length ? Math.max(60, sides[0].y1 - y0 - 20) : ORG.h), W = x1 - x0, D0 = z1 - z0, T = ORG.th;
  if (!(W >= 250 && D0 >= 250)) return { row: null, boxes: [], warn: "small" };
  var out = [], n = 0;
  var put = function (a, b, c, d, e, f, role) { out.push({ x0: r1(a), x1: r1(b), y0: r1(c), y1: r1(d), z0: r1(e), z1: r1(f), kind: "m", role: role || "organizator", grp: grp, sub: "dbox", pk: 9300 + n++ }); };
  /* D-291: rufe împăturite în sertar (spălătoria din clip): trei teancuri de câte trei straturi, ușor decalate. Nu se cumpără și nu se taie: fără rând de distinctă. */
  if (cfg.drwInsert === "linen") {
    var gap = 22, sw = (W - 4 * gap) / 3, sd = Math.min(D0 - 40, 360), lh = Math.min(42, Math.max(24, (y1 - y0) / 3.2));
    [0, 1, 2].forEach(function (c) {
      var cx = x0 + gap + c * (sw + gap), back = z0 + 30 + (c === 1 ? 20 : 0);
      [0, 1, 2].forEach(function (k) {
        if (c === 0 && k === 2) return;
        var dx = k === 1 ? 9 : k === 2 ? -6 : 0, dz = k === 1 ? -8 : k === 2 ? 6 : 0;
        put(cx + dx + k * 3, cx + sw + dx - k * 5, y0 + k * lh + 1, y0 + (k + 1) * lh, back + dz + (c === 2 ? 40 : 0) + k * 6, back + sd + dz + (c === 2 ? 40 : 0) - k * 8, "lino");
      });
    });
    return { row: null, boxes: out, grp: grp, warn: null };
  }
  /* D-301: sertarul de bar din clipul EP07 — grilă de despărțitoare din lemn (rând-accesoriu) cu unelte de bar (numai desen: nu se cumpără odată cu mobila). Cote `est`. */
  if (cfg.drwInsert === "bar") {
    var e2 = 8, hh = Math.min(45, y1 - y0), xs = [0, 0.3, 0.55, 0.77, 1].map(function (k) { return x0 + k * (W - e2); }), zm = z0 + D0 * 0.45;
    var f1 = out.length;
    xs.forEach(function (x) { put(x, x + e2, y0, y0 + hh, z0, z1, "penar"); });
    [z0, zm, z1 - e2].forEach(function (z) { put(x0, x1, y0, y0 + hh - 1, z, z + e2, "penar"); });
    for (var q2 = f1; q2 < out.length; q2++) out[q2].matId = cfg.matFront || null;
    var at = function (i, a) { return xs[i] + e2 + a * (xs[i + 1] - xs[i] - e2); }, zf = function (a) { return z0 + e2 + a * (D0 - 2 * e2); };
    var bar = function (i, a, b, c, d, h, role) { put(at(i, a), at(i, b), y0 + 1, y0 + 1 + h, zf(c), zf(d), role); };
    bar(0, 0.3, 0.7, 0.55, 0.92, 22, "utensile"); bar(0, 0.2, 0.8, 0.68, 0.74, 30, "utensile"); bar(0, 0.42, 0.58, 0.45, 0.6, 14, "utensile");   /* tirbușon */
    bar(1, 0.2, 0.34, 0.5, 0.94, 18, "penna"); bar(1, 0.55, 0.69, 0.5, 0.94, 18, "penna"); bar(1, 0.2, 0.69, 0.5, 0.56, 20, "penna");   /* clește de gheață */
    bar(2, 0.3, 0.7, 0.55, 0.68, 36, "penna_oro"); bar(2, 0.4, 0.6, 0.68, 0.76, 24, "penna_oro"); bar(2, 0.3, 0.7, 0.76, 0.9, 36, "penna_oro");   /* jigger */
    [[0.2, 0.8, 0.1, 0.16], [0.2, 0.8, 0.32, 0.38], [0.14, 0.24, 0.14, 0.34], [0.76, 0.86, 0.14, 0.34]].forEach(function (r) { bar(2, r[0], r[1], r[2], r[3], 14, "utensile"); });   /* sită */
    bar(3, 0.2, 0.28, 0.45, 0.95, 8, "utensile"); bar(3, 0.14, 0.34, 0.4, 0.48, 8, "utensile"); bar(3, 0.45, 0.68, 0.48, 0.95, 30, "penar"); out[out.length - 1].matId = cfg.matFront || null;   /* lingură, pistil */
    bar(3, 0.82, 0.88, 0.45, 0.95, 8, "penna_oro"); bar(3, 0.78, 0.92, 0.38, 0.47, 8, "penna_oro");
    bar(0, 0.2, 0.8, 0.12, 0.2, 14, "penna"); bar(1, 0.3, 0.7, 0.14, 0.3, 14, "penna_oro"); bar(3, 0.2, 0.8, 0.14, 0.24, 26, "penar"); out[out.length - 1].matId = cfg.matFront || null;
    return { row: { elemento: "Divisorio utensili bar", lung: r1(W), larg: r1(D0), sp: r1(hh), pz: 1, bordo: "", role: "accessorio", est: 1 }, boxes: out, grp: grp, warn: null };
  }
  /* D-292: sertarul de birou din clipul EP06 — două caiete gri în stânga și un penar de lemn cu trei stilouri în dreapta. Caietele și stilourile sunt numai desen;
     penarul are rând-accesoriu (se face din lemn). Cotele sunt estimări de pe cadre. */
  if (cfg.drwInsert === "desk") {
    var nw = Math.min(210, W * 0.46), nd = Math.min(280, D0 - 50), nx = x0 + 24, nz = z0 + D0 - nd - 30;
    put(nx, nx + nw, y0 + 1, y0 + 17, nz, nz + nd, "quaderno");
    put(nx + 8, nx + nw - 4, y0 + 17, y0 + 30, nz + 6, nz + nd - 8, "quaderno");
    put(nx + nw - 34, nx + nw - 27, y0 + 30, y0 + 31, nz + 6, nz + nd - 8, "penna");
    var tw = Math.min(150, W - nw - 70), td = Math.min(240, D0 - 60), tx = x1 - tw - 22, tz = z0 + D0 - td - 30, th = 28, e = 9;
    if (tw < 90) return { row: null, boxes: out, grp: grp, warn: "small" };
    var f0 = out.length;
    put(tx, tx + tw, y0, y0 + 6, tz, tz + td, "penar");
    put(tx, tx + e, y0 + 6, y0 + th, tz, tz + td, "penar"); put(tx + tw - e, tx + tw, y0 + 6, y0 + th, tz, tz + td, "penar");
    put(tx + e, tx + tw - e, y0 + 6, y0 + th, tz, tz + e, "penar"); put(tx + e, tx + tw - e, y0 + 6, y0 + th, tz + td - e, tz + td, "penar");
    for (var q = f0; q < out.length; q++) out[q].matId = cfg.matFront || null;
    [0.24, 0.5, 0.74].forEach(function (k, j) {
      var cx = tx + tw * k, a = tz + 26 + j * 8, b = a + Math.min(150, td - 60);
      put(cx - 6, cx + 6, y0 + 6, y0 + 18, a, b, "penna");
      put(cx - 6.5, cx + 6.5, y0 + 6, y0 + 18.5, b - 34, b - 28, "penna_oro");
    });
    return { row: { elemento: "Vaschetta portapenne", lung: r1(tw), larg: r1(td), pz: 1, bordo: "", role: "accessorio", est: 1 }, boxes: out, grp: grp, warn: null };
  }
  var cols = [0, 0.28, 0.62, 1], i;
  for (i = 0; i < cols.length; i++) { var x = x0 + (W - T) * cols[i]; put(x, x + T, y0, y1, z0, z1); }
  put(x0, x1, y0, y1, z0, z0 + T); put(x0, x1, y0, y1, z1 - T, z1);
  [[0, 0.38], [0, 0.7], [1, 0.45], [2, 0.3], [2, 0.64]].forEach(function (q) {
    var a = x0 + (W - T) * cols[q[0]], b = x0 + (W - T) * cols[q[0] + 1], z = z0 + D0 * q[1];
    put(a, b + T, y0, y1 - 8, z, z + T);
  });
  if (sides.length > 1) {   /* șinele de galerie de deasupra lateralelor */
    var yr = sides[0].y1 + 36;
    [x0 - 12, x1].forEach(function (x) { put(x, x + 12, yr, yr + 12, z0 - 18, z1 + 4); put(x, x + 12, sides[0].y1, yr, z0 - 18, z0 - 6); });
  }
  [0.34, 0.43].forEach(function (fx) {   /* râșnițele, în spate în coloana din mijloc */
    var cx = x0 + W * fx, cz = z0 + 80, d = ORG.mill.d;
    put(cx - d / 2, cx + d / 2, y0, y0 + ORG.mill.h, cz - d / 2, cz + d / 2);
    put(cx - 10, cx + 10, y0 + ORG.mill.h, y0 + ORG.mill.h + 30, cz - 10, cz + 10);
  });
  return { row: { elemento: "Organizzatore cassetto", lung: r1(W), larg: r1(D0), pz: 1, bordo: "", role: "accessorio" }, boxes: out, grp: grp, warn: null };
}

/* MONTANȚI RAGGIAȚI (D-292, piedestalul biroului din clipul EP06): doi montanți de lemn masiv cu colțul din față rotunjit cu raza `cfg.postR` (20–60 mm), lipiți
   în afara lateralelor, de la soclu până sus. Sunt rânduri-accesoriu (lemn masiv profilat, nu se taie din placă), nu schimbă nicio piesă; gabaritul crește cu 2 × R. */
function posts(cfg, boxes) {
  if (!cfg || !(+cfg.postR > 0)) return null;
  var R = +cfg.postR;
  if ((cfg.type && cfg.type !== "standard") || cfg.hang || cfg.topProfile) return { rows: [], boxes: [], warn: "type" };
  if (!(R >= 20 && R <= 60)) return { rows: [], boxes: [], warn: "range" };
  var L = +cfg.L, H = +cfg.H, y0 = Math.max(0, +cfg.plinth || 0);
  if (!(L > 0 && H - y0 >= 100)) return { rows: [], boxes: [], warn: "range" };
  var zf = 0; (boxes || []).forEach(function (b) { if ((b.kind === "p" || b.kind === "f") && b.z1 > zf) zf = b.z1; });
  if (!(zf > R)) return { rows: [], boxes: [], warn: "range" };
  var out = [];
  [[0, -1], [L, 1]].forEach(function (s, i) {
    var x = s[0], d = s[1], pc = [[x, zf - R - 40]], k, a;
    pc.push([x + d * R, zf - R - 40]);
    for (k = 0; k <= 6; k++) { a = k / 6 * Math.PI / 2; pc.push([x + d * R * Math.cos(a), zf - R + R * Math.sin(a)]); }
    var xs = pc.map(function (p) { return p[0]; }), zs = pc.map(function (p) { return p[1]; });
    out.push({ x0: r1(Math.min.apply(null, xs)), x1: r1(Math.max.apply(null, xs)), y0: y0, y1: H, z0: r1(Math.min.apply(null, zs)), z1: r1(Math.max.apply(null, zs)),
      pc: pc.map(function (p) { return [r1(p[0]), r1(p[1])]; }), kind: "m", role: "montante", matId: cfg.matFront || null, pk: 9400 + i });
  });
  return { rows: [{ elemento: "Montante raggiato", lung: r1(H - y0), larg: r1(R + 40), sp: r1(R), pz: 2, bordo: "", role: "accessorio", est: 1 }], boxes: out, warn: null };
}

root.EBHall = { posts: posts, drawerInsert: drawerInsert, D: D, interior: interior, hooksOn: hooksOn, hooks: hooks, fluteBackOn: fluteBackOn, fluteBack: fluteBack, fluteParams: fluteParams, mirrorFrame: mirrorFrame };
})(typeof globalThis !== "undefined" ? globalThis : this);
