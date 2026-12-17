/* ebanist-cncplan.js — planul de prelucrare CNC dintr-o piesă a Modelului de Operații (pur, fără DOM). D-213 / FAZA S.3.
   Modelul de Operații NU are scule, turații, avansuri sau ordine (Ebanist-Model-Operatii-v1, „regula de aur”): acestea aparțin
   PROFILULUI MAȘINII. Acest modul ia (piesă, profil) și produce programul pe care l-ar rula mașina, ca să-l poată arăta simulatorul:
     • scula pentru fiecare operație (burghiu vertical pe diametru, burghiu orizontal pentru canturi, freză pentru canale/decupaje/contur,
       disc pentru lamele, freză de profil pentru gola), cu avertisment când profilul nu are scula;
     • ordinea: setup 1 = fața 5 și canturile; setup 2 = fața 6, după ÎNTOARCEREA piesei; în fiecare setup, grupat pe sculă (cât mai
       puține schimburi) și, în cadrul sculei, cel mai apropiat vecin;
     • TIMPUL: fiecare mișcare are lungime și avans → durată (s). Avansul se scalează cu `feedPct`; rapidul nu.
   Valorile PROFILULUI IMPLICIT sunt ipoteze orientative (`est:true`), nu date ale unei mașini: se înlocuiesc cu ale mașinii reale.
   Nu simulează coliziuni, rampe, accelerații sau compensarea razei; traseul sculei e al axei, nu al conturului piesei.
   Scena: coordonate mm, origine în colțul (0,0) al feței de sus a setup-ului, Z = 0 pe față, Z negativ în piesă, Z pozitiv deasupra.
   Setup 2 e în cadrul ÎNTORS (y' = W − y), cu fața 6 sus — presupunere, de confirmat pe mașina reală.
   plan(piece, profile, opts) → scenă { ok, mode:"plan", panel, setups, tools, steps, segs, total, time, stats, warnings, notes }        */
(function (root) {
"use strict";
var TAU = Math.PI * 2;

var DEFAULT_PROFILE = {
  id: "rover-bft", name: "Biesse Rover B FT (2231)", est: true, machine: "rover-bft",
  table: { L: 3100, W: 2205, Z: 250 }, rpmMin: 1000, rpmMax: 24000, magSlots: 16,
  rapid: 85000, zRapid: 35000, safeZ: 20,
  spoil: 3, smallMin: 150, clamps: [],            /* ipoteze: adâncimea maximă în placa de sacrificiu (mm), latura sub care o piesă fără punți e riscantă (mm), cleme/ventuze {x,y,w,d,h} (mm; goală = nu se verifică) */
  changeSec: 8, flipSec: 30, blockSelectSec: 0.6,
  drillMode: "magazine",                       /* "magazine": schimb de sculă la fiecare diametru · "block": bloc de burghie, fără schimb */
  feedPct: 100,
  drill: { rpm: 6000, plunge: 2500 },
  route: { rpm: 18000, feed: 7000, plunge: 2500, stepDown: 10, stepOver: 0.7 },
  hdrill: { rpm: 4500, feed: 1800, standoff: 30 },
  disc: { rpm: 8000, feed: 3000, plunge: 1500 },
  magazine: { x: -250, pitch: 55 },
  tools: [
    { id: "T1", kind: "drill", dia: 3 }, { id: "T2", kind: "drill", dia: 4 }, { id: "T3", kind: "drill", dia: 5 }, { id: "T4", kind: "drill", dia: 6 },
    { id: "T5", kind: "drill", dia: 8 }, { id: "T6", kind: "drill", dia: 10 }, { id: "T7", kind: "drill", dia: 12 }, { id: "T8", kind: "drill", dia: 15 },
    { id: "T9", kind: "drill", dia: 20 }, { id: "T10", kind: "drill", dia: 26 }, { id: "T11", kind: "drill", dia: 35 },
    { id: "T12", kind: "router", dia: 6 }, { id: "T13", kind: "router", dia: 8 }, { id: "T14", kind: "router", dia: 12 },
    { id: "T15", kind: "router", dia: 16 }, { id: "T16", kind: "router", dia: 20 },
    { id: "T17", kind: "profile", dia: 20, profile: "gola" },
    { id: "T18", kind: "router", dia: 3 }, { id: "T19", kind: "router", dia: 4 },
    { id: "H1", kind: "hdrill", dia: 5 }, { id: "H2", kind: "hdrill", dia: 8 }, { id: "H3", kind: "hdrill", dia: 10 },
    { id: "D1", kind: "disc", dia: 100 }
  ]
};
DEFAULT_PROFILE.tools.forEach(function (t) { t.on = true; });

/* MAȘINA: Biesse Rover B FT (alegerea din D-211 / §4). Ce are sursă e în `SRC`; restul rămâne ipoteză (`est`).
   Surse (13.12.2026): [W17] Wood Tec Pedia, „BIESSE ROVER B FT”, date 2017: X/Y/Z 85/85/35 m/min, vector până la 120 m/min, magazie 8–29 poziții,
   câmpuri B FT 2231 = 3100/2205/200 mm, freză 13,2–19,2 kW; [W23] Wood Tec Pedia, „ROVER B FT HD”, 2023: X 128 m/min, vector 172 m/min,
   câmp 2231 = 3100/2205/250 mm (Y și Z nu sunt date); [KFT] broșura oficială Biesse Rover K FT: electrospindle 1.000–24.000 rpm (familia Rover, nu B FT HD);
   [RB] broșura oficială Biesse Rover B: magazie revolver 16 poziții, lanț 33, de la 9 la 42 de burghie. NU sunt date: timpul de schimb al sculei,
   avansurile de lucru, rotirea piesei, lista de scule a atelierului. */
var MACHINES = {
  "rover-bft": { name: "Biesse Rover B FT (2231)", patch: { rapid: 85000, zRapid: 35000, table: { L: 3100, W: 2205, Z: 200 }, magSlots: 16 },
    src: { rapid: "W17: X/Y 85 m/min", zRapid: "W17: Z 35 m/min", table: "W17: 3100×2205×200", magSlots: "RB: revolver 16 (B FT: 8–29, W17)", rpm: "KFT: 1.000–24.000 rpm" } },
  "rover-bft-hd": { name: "Biesse Rover B FT HD (2231)", patch: { rapid: 128000, zRapid: 35000, table: { L: 3100, W: 2205, Z: 250 }, magSlots: 16 },
    src: { rapid: "W23: X 128 m/min (Y neindicat, presupus la fel)", zRapid: "W17: Z 35 m/min (HD neindicat)", table: "W23: 3100×2205×250", magSlots: "RB: revolver 16 (B FT: 8–29, W17)", rpm: "KFT: 1.000–24.000 rpm" } },
  "generic": { name: "Profil generic (ipoteze)", patch: { rapid: 30000, zRapid: 15000, table: { L: 99999, W: 99999, Z: 250 }, magSlots: 99 }, src: {} }
};

function clone(o) { return JSON.parse(JSON.stringify(o)); }
function num(v, d, lo, hi) { v = parseFloat(v); if (!isFinite(v)) return d; if (lo !== undefined && v < lo) return lo; if (hi !== undefined && v > hi) return hi; return v; }

/* profil din ceva scris de om / din localStorage: ce nu e număr bun revine la implicit */
function normalizeProfile(p) {
  var d = clone(DEFAULT_PROFILE); if (!p || typeof p !== "object") return d;
  if (p.machine && MACHINES[p.machine]) { var mm = MACHINES[p.machine]; d.machine = p.machine; d.id = p.machine; d.name = mm.name; Object.keys(mm.patch).forEach(function (k) { d[k] = clone(mm.patch[k]); }); }
  d.src = (MACHINES[d.machine] || {}).src || {};
  if (p.table && typeof p.table === "object") d.table = { L: num(p.table.L, d.table.L, 100), W: num(p.table.W, d.table.W, 100), Z: num(p.table.Z, d.table.Z, 10) };
  d.magSlots = Math.round(num(p.magSlots, d.magSlots, 1, 200));
  ["rapid", "zRapid", "safeZ", "changeSec", "flipSec", "blockSelectSec"].forEach(function (k) { d[k] = num(p[k], d[k], k === "safeZ" ? 2 : 0, 1e6); });
  d.rapid = Math.max(100, d.rapid); d.zRapid = Math.max(100, d.zRapid);
  d.feedPct = num(p.feedPct, 100, 10, 200);
  d.spoil = num(p.spoil, d.spoil, 0, 50); d.smallMin = num(p.smallMin, d.smallMin, 0, 1000);
  d.clamps = Array.isArray(p.clamps) ? p.clamps.map(function (c) { return c && isFinite(c.x) && isFinite(c.y) && c.w > 0 && c.d > 0 ? { x: +c.x, y: +c.y, w: +c.w, d: +c.d, h: isFinite(c.h) && c.h > 0 ? +c.h : 50 } : null; }).filter(Boolean).slice(0, 60) : d.clamps.slice();
  d.drillMode = p.drillMode === "block" ? "block" : "magazine";
  [["drill", ["rpm", "plunge"]], ["route", ["rpm", "feed", "plunge", "stepDown", "stepOver"]], ["hdrill", ["rpm", "feed", "standoff"]], ["disc", ["rpm", "feed", "plunge"]], ["magazine", ["x", "pitch"]]].forEach(function (g) {
    g[1].forEach(function (k) { var v = p[g[0]] && p[g[0]][k]; d[g[0]][k] = num(v, d[g[0]][k], k === "x" ? -1e5 : (k === "stepOver" ? 0.1 : 1), k === "stepOver" ? 1 : 1e6); });
  });
  ["drill", "route", "hdrill", "disc"].forEach(function (g) { d[g].rpm = Math.min(d.rpmMax, Math.max(d.rpmMin, d[g].rpm)); });
  if (Array.isArray(p.tools)) d.tools.forEach(function (t) { var q = p.tools.filter(function (x) { return x && x.id === t.id; })[0]; if (q) { if (q.on === false) t.on = false; if (isFinite(q.dia) && q.dia > 0) t.dia = +q.dia; } });
  if (p.name) d.name = String(p.name).slice(0, 80);
  return d;
}

function dist(a, b) { return Math.hypot(b[0] - a[0], b[1] - a[1]); }
function tl(a, b) { return Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]); }

/* ---------- selecția sculei ---------- */
function enabled(P, kind) { return P.tools.filter(function (t) { return t.on !== false && t.kind === kind; }); }
function byDia(list, dia) { var e = list.filter(function (t) { return Math.abs(t.dia - dia) < 0.05; }); return e.length ? e[0] : null; }

/* ---------- geometrie 2D ---------- */
function rrLoop(cx, cy, hw, hh, rr, rc) {
  /* rc = razele celor 4 colțuri, în ordinea (+x,−y), (+x,+y), (−x,+y), (−x,−y); fără rc, aceeași rază peste tot (D-228: câmp rotunjit doar la un capăt) */
  if (rc) {
    var mm = Math.min(hw, hh), nn = 6, pp = [];
    [[1, -1, -Math.PI / 2], [1, 1, 0], [-1, 1, Math.PI / 2], [-1, -1, Math.PI]].forEach(function (c, i) {
      var r = Math.max(0, Math.min(rc[i], mm));
      if (r <= 0) { pp.push([cx + c[0] * hw, cy + c[1] * hh]); return; }
      var ox = cx + c[0] * (hw - r), oy = cy + c[1] * (hh - r);
      for (var j = 0; j <= nn; j++) { var a = c[2] + (Math.PI / 2) * j / nn; pp.push([ox + r * Math.cos(a), oy + r * Math.sin(a)]); }
    });
    pp.push(pp[0].slice()); return pp;
  }
  rr = Math.max(0, Math.min(rr, hw, hh)); var pts = [];
  if (rr <= 0) { pts = [[cx + hw, cy - hh], [cx + hw, cy + hh], [cx - hw, cy + hh], [cx - hw, cy - hh]]; }
  else {
    var n = 6, cs = [[cx + hw - rr, cy - hh + rr, -Math.PI / 2], [cx + hw - rr, cy + hh - rr, 0], [cx - hw + rr, cy + hh - rr, Math.PI / 2], [cx - hw + rr, cy - hh + rr, Math.PI]];
    cs.forEach(function (c) { for (var i = 0; i <= n; i++) { var a = c[2] + (Math.PI / 2) * i / n; pts.push([c[0] + rr * Math.cos(a), c[1] + rr * Math.sin(a)]); } });
  }
  pts.push(pts[0].slice()); return pts;
}
function polyArea(p) { var s = 0; for (var i = 0; i < p.length; i++) { var a = p[i], b = p[(i + 1) % p.length]; s += a[0] * b[1] - b[0] * a[1]; } return s / 2; }
/* decalare simplă a unei poligonale ÎNCHISE (d>0 = spre exterior), colțuri cu miter limitat */
function offsetPoly(pts, d) {
  var p = pts.slice(); if (p.length > 1 && Math.abs(p[0][0] - p[p.length - 1][0]) < 1e-9 && Math.abs(p[0][1] - p[p.length - 1][1]) < 1e-9) p.pop();
  var n = p.length, sg = polyArea(p) >= 0 ? 1 : -1, out = [];
  for (var i = 0; i < n; i++) {
    var a = p[(i + n - 1) % n], b = p[i], c = p[(i + 1) % n];
    var e1 = [b[0] - a[0], b[1] - a[1]], e2 = [c[0] - b[0], c[1] - b[1]], l1 = Math.hypot(e1[0], e1[1]) || 1, l2 = Math.hypot(e2[0], e2[1]) || 1;
    var n1 = [sg * e1[1] / l1, -sg * e1[0] / l1], n2 = [sg * e2[1] / l2, -sg * e2[0] / l2], k = Math.max(0.35, 1 + n1[0] * n2[0] + n1[1] * n2[1]);
    out.push([b[0] + d * (n1[0] + n2[0]) / k, b[1] + d * (n1[1] + n2[1]) / k]);
  }
  out.push(out[0].slice()); return out;
}

/* ---------- punți (tabs) pe contur: la mijlocul celor mai lungi laturi, fiecare cu o rampă de 3 mm ---------- */
function polyAreaAbs(p) { return Math.abs(polyArea(p)); }
function edgeKey(a, b) { var k1 = a[0].toFixed(3) + "," + a[1].toFixed(3), k2 = b[0].toFixed(3) + "," + b[1].toFixed(3); return k1 < k2 ? k1 + "|" + k2 : k2 + "|" + k1; }
function pickTabEdges(path, spec) {
  var w = +spec.w, n = Math.max(1, Math.round(spec.n || 2)), min = w + 2 * TAB_RAMP + 10, es = [];
  for (var i = 1; i < path.length; i++) { var l = Math.hypot(path[i][0] - path[i - 1][0], path[i][1] - path[i - 1][1]); if (l >= min) es.push({ k: edgeKey(path[i - 1], path[i]), l: l }); }
  es.sort(function (a, b) { return b.l - a.l || (a.k < b.k ? -1 : 1); });
  var out = {}; es.slice(0, n).forEach(function (e) { out[e.k] = true; });
  return Object.keys(out).length ? out : null;
}
var TAB_RAMP = 3;
/* o latură → bucăți [{a, b, z}] unde z = 0 (adâncime normală) sau 1 (la înălțimea punții, ramp = 2) */
function tabPieces(a, b, spec) {
  var l = Math.hypot(b[0] - a[0], b[1] - a[1]), w = spec.w, r = TAB_RAMP, ux = (b[0] - a[0]) / l, uy = (b[1] - a[1]) / l, m = l / 2;
  var pt = function (t) { return [a[0] + ux * t, a[1] + uy * t]; };
  return [{ a: pt(0), b: pt(m - w / 2 - r), up: 0 }, { a: pt(m - w / 2 - r), b: pt(m - w / 2), up: 1 }, { a: pt(m - w / 2), b: pt(m + w / 2), up: 2 }, { a: pt(m + w / 2), b: pt(m + w / 2 + r), up: 3 }, { a: pt(m + w / 2 + r), b: pt(l), up: 0 }];
}

/* ---------- constructorul de mișcări ---------- */
function Builder(P, panel) {
  var b = { segs: [], steps: [], t: 0, pos: null, tool: null, setup: 0, P: P, panel: panel, stepIdx: -1 };
  b.feedK = P.feedPct / 100;
  b.seg = function (k, a, c, v, extra) {
    var len = tl(a, c), dur;
    if (k === "swap" || k === "flip" || k === "dwell") dur = v;                    /* v = secunde */
    else if (k === "rapid" || (k === "retract" && !v)) dur = Math.max(dist(a, c) / P.rapid, Math.abs(c[2] - a[2]) / P.zRapid) * 60;
    else dur = len / (v * b.feedK) * 60;
    var s = { k: k, a: a.slice(), b: c.slice(), len: len, v: (k === "swap" || k === "flip") ? 0 : ((k === "rapid" || (k === "retract" && !v)) ? P.rapid : v * b.feedK), dur: dur, t0: b.t, t1: b.t + dur, step: b.stepIdx, tool: b.tool, setup: b.setup };
    if (extra) for (var q in extra) s[q] = extra[q];
    b.segs.push(s); b.t += dur; b.pos = c.slice(); return s;
  };
  return b;
}

/* ---------- planificatorul ---------- */
function plan(piece, profile, opts) {
  opts = opts || {};
  var P = normalizeProfile(profile); if (opts.feedPct !== undefined) P.feedPct = num(opts.feedPct, P.feedPct, 10, 200);
  var S = { ok: false, mode: "plan", panel: null, setups: [], tools: [], steps: [], jobs: [], segs: [], marks: [], total: 0, time: null, stats: null, warnings: [], notes: [], profile: P };
  if (!piece || !isFinite(piece.length) || !isFinite(piece.width) || !isFinite(piece.thickness) || piece.length <= 0 || piece.width <= 0 || piece.thickness <= 0) { S.notes.push({ code: "noDims", a: [] }); return S; }
  var L = +piece.length, W = +piece.width, T = +piece.thickness;
  S.ok = true; S.panel = { L: L, W: W, T: T };
  var ops = (piece.operations || []).slice();
  var warn = function (code, args) { var w = { code: code, a: args || [] }, k = JSON.stringify(w); if (!S._wk) S._wk = {}; if (!S._wk[k]) { S._wk[k] = 1; S.warnings.push(w); } };
  var vd = enabled(P, "drill"), rt = enabled(P, "router"), hd = enabled(P, "hdrill"), dc = enabled(P, "disc"), pf = enabled(P, "profile");
  var byId = {}; P.tools.forEach(function (t) { byId[t.id] = t; });
  var missing = {}, miss = function (kind, dia) { var k = kind + dia; if (!missing[k]) { missing[k] = { id: "?" + k, kind: kind, dia: dia, missing: true, virtual: true }; } return missing[k]; };

  /* ---- 1. operațiile → lucrări (job) cu sculă și geometrie, pe setup ---- */
  var jobs = [];
  var flipY = function (y) { return W - y; };
  ops.forEach(function (o, idx) {
    var face = o.face, setup = face === 6 ? 2 : 1, ty = o.type;
    var Y = function (y) { return setup === 2 ? flipY(y) : y; };
    if (ty === "drill" && isFinite(o.x) && isFinite(o.y) && isFinite(o.dia) && isFinite(o.depth)) {
      if (face === 5 || face === 6) {
        var tool = byDia(vd, o.dia), how = "burghiu";
        if (!tool) {
          var r = rt.filter(function (q) { return q.dia < o.dia - 0.05; }).sort(function (a, c) { return c.dia - a.dia; })[0];
          if (r) { tool = r; how = "interpolare"; warn("helix", [o.dia, r.dia]); }
          else { tool = miss("drill", o.dia); warn("noTool", [o.dia]); }
        }
        jobs.push({ op: idx, o: o, kind: "bore", setup: setup, tool: tool, x: o.x, y: Y(o.y), dia: o.dia, depth: o.through ? T : Math.min(o.depth, T), through: !!o.through, how: how, face: face });
      } else if (face >= 1 && face <= 4) {
        var th = byDia(hd, o.dia);
        if (!th) { th = miss("hdrill", o.dia); warn("noH", [face, o.dia]); }
        var mouth = face === 1 ? [o.x, 0] : face === 3 ? [o.x, W] : face === 4 ? [0, o.y] : [L, o.y];
        var dir = face === 1 ? [0, 1] : face === 3 ? [0, -1] : face === 4 ? [1, 0] : [-1, 0];
        jobs.push({ op: idx, o: o, kind: "ebore", setup: 1, tool: th, mouth: mouth, dir: dir, z: -T + (isFinite(o.z) ? o.z : T / 2), dia: o.dia, depth: o.depth, face: face });
      }
    } else if (ty === "slot" && isFinite(o.len) && isFinite(o.thk)) {
      var dsc = dc[0] || null, tool2 = dsc || (rt.filter(function (q) { return q.dia <= o.thk + 0.05; }).sort(function (a, c) { return c.dia - a.dia; })[0]) || miss("disc", o.thk);
      if (!dsc) warn("noDisc", [o.thk]);
      if (face === 5 || face === 6) {
        var ang = o.ori === "X" ? 0 : Math.PI / 2, hl = o.len / 2, cy = Y(o.y);
        jobs.push({ op: idx, o: o, kind: "route", setup: setup, tool: tool2, width: o.thk, depth: o.depth, strokes: [{ pts: [[o.x - Math.cos(ang) * hl, cy - Math.sin(ang) * hl], [o.x + Math.cos(ang) * hl, cy + Math.sin(ang) * hl]] }], label: "slot", face: face });
      } else if (face >= 1 && face <= 4) {
        var mo = face === 1 ? [o.x, 0] : face === 3 ? [o.x, W] : face === 4 ? [0, o.y] : [L, o.y], di = face === 1 ? [0, 1] : face === 3 ? [0, -1] : face === 4 ? [1, 0] : [-1, 0];
        jobs.push({ op: idx, o: o, kind: "eslot", setup: 1, tool: tool2, mouth: mo, dir: di, z: -T + (isFinite(o.z) ? o.z : T / 2), len: o.len, thk: o.thk, depth: o.depth, face: face });
      }
    } else if (ty === "groove" && o.from && o.to && isFinite(o.width) && isFinite(o.depth)) {
      var fr = [o.from.x, Y(o.from.y)], to = [o.to.x, Y(o.to.y)], gola = /gola/i.test(o.note || ""), wdt = o.width, tool3, passes;
      if (gola && pf.length) { tool3 = pf[0]; }
      else {
        tool3 = rt.filter(function (q) { return q.dia <= wdt + 0.05; }).sort(function (a, c) { return c.dia - a.dia; })[0];
        if (!tool3) { tool3 = miss("router", wdt); warn("noGroove", [wdt]); }
      }
      var dx = to[0] - fr[0], dy = to[1] - fr[1], ll = Math.hypot(dx, dy) || 1, ux = dx / ll, uy = dy / ll, nx = -uy, ny = ux;
      var open = function (p) { return p[0] <= 0.5 || p[0] >= L - 0.5 || p[1] <= 0.5 || p[1] >= W - 0.5; };
      var ext = tool3.dia / 2, e0 = open(fr) ? -(ext + 1) : ext, e1 = open(to) ? -(ext + 1) : ext;
      var A = [fr[0] + ux * e0, fr[1] + uy * e0], B = [to[0] - ux * e1, to[1] - uy * e1];
      var span = Math.max(0, wdt - tool3.dia), n = tool3.kind === "profile" ? 1 : (span < 0.05 ? 1 : Math.ceil(span / (tool3.dia * P.route.stepOver)) + 1);
      var strokes = [];
      for (var j = 0; j < n; j++) { var off = n === 1 ? 0 : -span / 2 + span * j / (n - 1); strokes.push({ pts: [[A[0] + nx * off, A[1] + ny * off], [B[0] + nx * off, B[1] + ny * off]] }); }
      jobs.push({ op: idx, o: o, kind: "route", setup: setup, tool: tool3, width: wdt, depth: o.depth, strokes: strokes, label: gola ? "gola" : "groove", face: face, levels: true });
    } else if (ty === "mill" && o.shape === "rect" && isFinite(o.w) && isFinite(o.d) && isFinite(o.depth)) {
      var rr = o.r || 0, rco = (o.rc && o.rc.length === 4) ? o.rc : null, rmn = rco ? Math.min.apply(null, rco) : rr, wantD = rmn > 0 ? 2 * rmn : 12;
      if (o.ring > 0) wantD = Math.min(wantD, o.ring);                  /* falț pe contur: scula nu depășește lățimea lui */
      var tool4 = rt.filter(function (q) { return q.dia <= wantD + 0.05; }).sort(function (a, c) { return c.dia - a.dia; })[0];
      if (!tool4) { tool4 = rt.slice().sort(function (a, c) { return a.dia - c.dia; })[0] || miss("router", wantD); warn("millBig", [rr]); }
      var cxx = o.x, cyy = Y(o.y), hw = o.w / 2, hh = o.d / 2, rd = tool4.dia / 2, loops = [], so = tool4.dia * P.route.stepOver, k = 0;
      if (o.ring > 0) {
        /* D-230: numai banda de lățime `ring` de la contur spre interior; ultima trecere ajunge exact la marginea interioară a benzii */
        var ins = [rd], lim = o.ring - rd;
        while (ins[ins.length - 1] + so < lim - 0.05) ins.push(ins[ins.length - 1] + so);
        if (lim > rd + 0.05) ins.push(lim);
        ins.forEach(function (sh) {
          var rcq = rco ? (setup === 2 ? [rco[0], rco[3], rco[2], rco[1]] : [rco[3], rco[0], rco[1], rco[2]]).map(function (v) { return Math.max(0, v - sh); }) : null;
          loops.push(rrLoop(cxx, cyy, hw - sh, hh - sh, Math.max(0, rr - sh), rcq));
        });
      } else
      for (;; k++) {
        var ihw = hw - rd - k * so, ihh = hh - rd - k * so; if (ihw < 0.05 || ihh < 0.05) { if (k === 0) { loops.push([[cxx - Math.max(0, ihw), cyy], [cxx + Math.max(0, ihw), cyy]]); } else if (ihw < 0.05 && ihh >= 0.05 || ihh < 0.05 && ihw >= 0.05) { loops.push([[cxx - Math.max(0, ihw), cyy - Math.max(0, ihh)], [cxx + Math.max(0, ihw), cyy + Math.max(0, ihh)]]); } break; }
        var shr = rd + k * so, rcp = rco ? (setup === 2 ? [rco[0], rco[3], rco[2], rco[1]] : [rco[3], rco[0], rco[1], rco[2]]).map(function (v) { return Math.max(0, v - shr); }) : null;
        loops.push(rrLoop(cxx, cyy, ihw, ihh, Math.max(0, rr - shr), rcp)); if (k > 60) break;
      }
      loops.reverse();                                                   /* interior → contur; conturul final la urmă */
      jobs.push({ op: idx, o: o, kind: "route", setup: setup, tool: tool4, width: tool4.dia, depth: o.through ? T + 0.8 : o.depth, strokes: loops.map(function (p) { return { pts: p }; }), label: "cutout", face: face, levels: true, alt: true, through: !!o.through });
    } else if (ty === "contour" && o.pts && o.pts.length >= 2) {
      var flat = o.pts.map(function (q) { return [q[0], Y(q[1])]; });
      if (root.EBContour && root.EBContour.flatten) { try { flat = root.EBContour.flatten(o.pts.map(function (q) { return [q[0], Y(q[1]), setup === 2 ? -(+q[2] || 0) : (+q[2] || 0)]; }), 0.2).map(function (q) { return [q[0], q[1]]; }); } catch (e) {} }
      var tool5 = (o.toolDia && byDia(rt, o.toolDia)) || rt.filter(function (q) { return q.dia >= 8; }).sort(function (a, c) { return a.dia - c.dia; })[0] || rt[0] || miss("router", 12);
      var path = offsetPoly(flat, (o.inner ? -1 : 1) * tool5.dia / 2);
      var tabSet = (o.tabs && !o.inner && o.tabs.w > 0 && o.tabs.h > 0) ? pickTabEdges(path, o.tabs) : null;
      jobs.push({ op: idx, o: o, kind: "route", setup: setup, tool: tool5, width: tool5.dia, depth: T + 0.8, strokes: [{ pts: path }], label: o.inner ? "inner" : "contour", face: face, levels: true, through: true, last: true, tabs: tabSet, tabSpec: tabSet ? { w: +o.tabs.w, h: Math.min(+o.tabs.h, T - 0.5) } : null, area: polyAreaAbs(path) });
      if (!o.rect) warn("contour");
    } else if (ty === "polyroute" && o.pts && o.pts.length >= 2) {
      var tool6 = rt.slice().sort(function (a, c) { return Math.abs(a.dia - 16) - Math.abs(c.dia - 16); })[0] || miss("router", 16);
      jobs.push({ op: idx, o: o, kind: "route", setup: 1, tool: tool6, width: tool6.dia, depth: o.depth, strokes: [{ pts: o.pts }], label: "file", face: 5, levels: true });
      warn("file", [tool6.dia]);
    } else {
      warn("unknown", [ty, face]);
    }
  });

  /* ---- 2. ordinea: setup → grupă de sculă → vecinul cel mai apropiat ---- */
  var rankKind = { bore: 1, ebore: 2, eslot: 3, route: 4 };
  jobs.forEach(function (j) { j.ord = j.last ? 9 : (rankKind[j.kind] || 5); });
  function jobPos(j) { return j.kind === "route" ? j.strokes[0].pts[0] : j.kind === "bore" ? [j.x, j.y] : j.mouth; }
  var toolOrder = function (a, c) {
    var ka = a.tool.kind, kc = c.tool.kind, ro = { drill: 1, hdrill: 2, disc: 3, router: 4, profile: 5 };
    return (ro[ka] || 6) - (ro[kc] || 6) || a.tool.dia - c.tool.dia;
  };
  var ordered = [];
  [1, 2].forEach(function (su) {
    var js = jobs.filter(function (j) { return j.setup === su; }); if (!js.length) return;
    var groups = {}; js.forEach(function (j) { var g = j.ord === 9 ? "z" + j.tool.id : j.tool.id; (groups[g] = groups[g] || { jobs: [], tool: j.tool, last: j.ord === 9 }).jobs.push(j); });
    var gl = Object.keys(groups).map(function (k) { return groups[k]; }).sort(function (a, c) { return (a.last ? 1 : 0) - (c.last ? 1 : 0) || toolOrder({ tool: a.tool }, { tool: c.tool }); });
    var cur = [0, 0];
    gl.forEach(function (g) {
      var rest = g.jobs.slice();
      if (g.last) { rest.sort(function (a, c) { return (a.area || 0) - (c.area || 0); }); rest.forEach(function (q) { ordered.push(q); }); cur = rest.length ? rest[rest.length - 1].strokes[0].pts[0] : cur; rest = []; }
      while (rest.length) {
        var bi = 0, bd = Infinity; rest.forEach(function (q, i) { var d = dist(cur, jobPos(q)); if (d < bd) { bd = d; bi = i; } });
        var j = rest.splice(bi, 1)[0]; ordered.push(j); var p = jobPos(j); cur = j.kind === "route" ? j.strokes[j.strokes.length - 1].pts.slice(-1)[0] : p;
      }
    });
  });

  /* ---- 3. programul: mișcări cronometrate ---- */
  var B = Builder(P, S.panel), safe = P.safeZ, mg = P.magazine, usedTools = [], toolStat = {}, curTool = null, changes = 0, holes = 0, eholes = 0, cutLen = 0;
  B.pos = [mg.x, W / 2, safe + 80]; B.setup = 1;
  S.setups.push({ id: 1, face: 5, label: "Fața 5 (sus)" });
  ordered.forEach(function (j) { if (usedTools.indexOf(j.tool.id) < 0) usedTools.push(j.tool.id); });         /* locașurile magaziei, compact, în ordinea primei folosiri */
  var slotOf = function (tool) { return Math.max(0, usedTools.indexOf(tool.id)); };
  var rackPos = function (tool) { var i = slotOf(tool); return [mg.x, W / 2 + (i - (usedTools.length - 1) / 2) * mg.pitch, 0]; };
  var statOf = function (tool) { return toolStat[tool.id] || (toolStat[tool.id] = { id: tool.id, kind: tool.kind, dia: tool.dia, missing: !!tool.missing, profile: tool.profile || null, uses: 0, time: 0, holes: 0, len: 0, first: -1 }); };

  var isDr = function (t) { return t && (t.kind === "drill" || t.kind === "hdrill"); }, selects = 0;
  function putBack(tool) {                                 /* pune scula în locașul ei din magazie */
    var ro = rackPos(tool); B.tool = tool.id;
    B.seg("rapid", B.pos, [ro[0], ro[1], 90], 0, { tc: "go" }); B.seg("rapid", B.pos, [ro[0], ro[1], 30], 0, { tc: "go" });
    B.seg("swap", B.pos, B.pos, P.changeSec / 2, { tc: "swap", toolFrom: tool.id, toolTo: null });
    B.seg("rapid", B.pos, [ro[0], ro[1], 90], 0, { tc: "go" }); B.tool = null;
  }
  function pick(tool) {
    var rp = rackPos(tool);
    B.seg("rapid", B.pos, [rp[0], rp[1], 90], 0, { tc: "go" }); B.seg("rapid", B.pos, [rp[0], rp[1], 30], 0, { tc: "go" });
    B.seg("swap", B.pos, B.pos, P.changeSec / 2, { tc: "swap", toolFrom: null, toolTo: tool.id });
    B.tool = tool.id; B.seg("rapid", B.pos, [rp[0], rp[1], 90], 0, { tc: "go" });
  }
  function ensureTool(tool, stepIdx) {
    if (curTool && curTool.id === tool.id) return;
    B.stepIdx = stepIdx;
    if (P.drillMode === "block" && isDr(tool)) {           /* bloc de burghie: arborii sunt montați; se alege arborele, fără mers la magazie */
      if (curTool && !isDr(curTool)) { S.marks.push({ t: B.t, type: "change", from: curTool.id, to: tool.id }); putBack(curTool); changes++; }
      else if (curTool) { B.tool = tool.id; B.seg("dwell", B.pos, B.pos, P.blockSelectSec, { tc: "select", toolFrom: curTool.id, toolTo: tool.id }); selects++; }
      B.tool = tool.id; curTool = tool; return;
    }
    S.marks.push({ t: B.t, type: "change", from: curTool ? curTool.id : null, to: tool.id });
    if (curTool && !(P.drillMode === "block" && isDr(curTool))) putBack(curTool);
    pick(tool); changes++; curTool = tool;
  }
  function travelTo(p) {                                   /* ridică la înălțime sigură, apoi rapid deasupra punctului */
    if (B.pos[2] < safe - 1e-6) B.seg("rapid", B.pos, [B.pos[0], B.pos[1], safe]);
    B.seg("rapid", B.pos, [p[0], p[1], safe]);
  }

  var stepNo = 0;
  var lastSetup = 1;
  ordered.forEach(function (j) {
    if (j.setup !== lastSetup) {                           /* întoarce piesa */
      B.stepIdx = S.steps.length; B.tool = curTool ? curTool.id : null; B.setup = lastSetup;
      var fc = [L / 2, W / 2, safe + 60]; B.seg("rapid", B.pos, fc);
      S.marks.push({ t: B.t, type: "flip" });
      S.steps.push({ i: S.steps.length, t: "flip", setup: lastSetup, to: j.setup, t0: B.t });
      B.stepIdx = S.steps.length - 1; B.seg("flip", fc, fc, P.flipSec, { from: lastSetup, to: j.setup });
      S.steps[S.steps.length - 1].t1 = B.t;
      lastSetup = j.setup; B.setup = j.setup; S.setups.push({ id: 2, face: 6, label: "Fața 6 (după întoarcere)" });
    }
    B.setup = j.setup;
    var stepIdx = S.steps.length;
    ensureTool(j.tool, stepIdx);
    B.stepIdx = stepIdx; B.tool = j.tool.id; B.setup = j.setup;
    var st = { i: stepIdx, t: j.kind, op: j.op, setup: j.setup, tool: j.tool.id, t0: B.t, face: j.face, label: j.label || null };
    S.jobs.push({ tabs: (j.tabs && j.tabSpec) ? Object.keys(j.tabs).length : 0, area: j.area || 0, kind: j.kind, op: j.op, setup: j.setup, tool: j.tool.id, toolDia: j.tool.dia, toolKind: j.tool.kind, label: j.label || null, face: j.face, depth: j.depth, through: !!j.through, mouth: j.mouth || null, z: j.z, x: j.x, y: j.y, dia: j.dia, strokes: j.strokes ? j.strokes.map(function (q) { return q.pts.map(function (r) { return [r[0], r[1]]; }); }) : null, missing: !!j.tool.missing });
    var stat = statOf(j.tool); stat.uses++; if (stat.first < 0) stat.first = S.steps.length;
    var t0 = B.t;
    if (j.kind === "bore") {
      var viaHelix = j.how === "interpolare", z1 = j.through ? -T - 1.5 : -j.depth;
      st.x = j.x; st.y = j.y; st.dia = j.dia; st.depth = j.depth; st.through = j.through;
      travelTo([j.x, j.y]);
      B.seg("rapid", B.pos, [j.x, j.y, 2]);
      var pl = B.seg("plunge", [j.x, j.y, 2], [j.x, j.y, z1], P.drill.plunge * (viaHelix ? 0.4 : 1), { bore: true });
      st.drill = { t0: pl.t0, t1: pl.t1, z0: 2, z1: z1 };
      B.seg("retract", [j.x, j.y, z1], [j.x, j.y, safe], 0);
      holes++; stat.holes++;
    } else if (j.kind === "ebore" || j.kind === "eslot") {
      var d = j.dir, so = P.hdrill.standoff, m = j.mouth, zz = j.z, dp = j.depth;
      var out = [m[0] - d[0] * so, m[1] - d[1] * so, zz], inn = [m[0] + d[0] * dp, m[1] + d[1] * dp, zz];
      st.mouth = m; st.dir = d; st.z = zz; st.dia = j.dia; st.depth = dp; st.edge = true;
      B.seg("rapid", B.pos, [out[0], out[1], Math.max(safe, zz)]);
      B.seg("rapid", B.pos, out);
      var ox = { orient: d.slice() };
      var feed = j.kind === "eslot" ? P.disc.plunge : P.hdrill.feed;
      var pl2 = B.seg("plunge", out, [m[0], m[1], zz], P.hdrill.feed * 4, ox);
      var pl3 = B.seg("plunge", [m[0], m[1], zz], inn, feed, Object.assign({ bore: true }, ox));
      st.drill = { t0: pl3.t0, t1: pl3.t1, p0: [m[0], m[1]], p1: [inn[0], inn[1]] };
      if (j.kind === "eslot") {
        st.slot = { len: j.len, thk: j.thk };
        var al = [-d[1], d[0]], h = j.len / 2, c1 = [inn[0] - al[0] * h, inn[1] - al[1] * h, zz], c2 = [inn[0] + al[0] * h, inn[1] + al[1] * h, zz];
        B.seg("cut", inn, c1, P.disc.feed, Object.assign({ w: j.thk, edgeSlot: true }, ox)); B.seg("cut", c1, c2, P.disc.feed, Object.assign({ w: j.thk, edgeSlot: true }, ox));
        B.seg("cut", c2, inn, P.disc.feed, Object.assign({ w: j.thk, edgeSlot: true }, ox));
        cutLen += 2 * j.len;
      }
      B.seg("retract", B.pos, out, P.hdrill.feed * 4, ox);
      eholes++; stat.holes++;
    } else if (j.kind === "route") {
      var feedR = j.tool.kind === "disc" ? P.disc.feed : P.route.feed, plR = j.tool.kind === "disc" ? P.disc.plunge : P.route.plunge;
      var dep = j.depth, nz = j.levels ? Math.max(1, Math.ceil(dep / P.route.stepDown - 1e-9)) : 1, first = j.strokes[0].pts[0];
      st.width = j.width; st.depth = dep; st.dia = j.tool.dia; st.cutLen = 0;
      travelTo(first); B.seg("rapid", B.pos, [first[0], first[1], 2]);
      var cur = [first[0], first[1], 2];
      for (var lv = 0; lv < nz; lv++) {
        var zl = -dep * (lv + 1) / nz, seq = j.strokes.slice();
        if (lv % 2 === 1) seq = seq.slice().reverse().map(function (sk) { return { pts: sk.pts.slice().reverse() }; });
        seq.forEach(function (sk) {
          var p0 = sk.pts[0];
          if (Math.abs(cur[0] - p0[0]) > 1e-6 || Math.abs(cur[1] - p0[1]) > 1e-6) {
            if (cur[2] < -0.01) B.seg("cut", cur, [p0[0], p0[1], cur[2]], feedR, { w: j.tool.dia, link: true });
            else B.seg("rapid", cur, [p0[0], p0[1], 2]);
            cur = [p0[0], p0[1], cur[2]];
          }
          if (Math.abs(cur[2] - zl) > 1e-6) { B.seg("plunge", cur, [p0[0], p0[1], zl], plR); cur = [p0[0], p0[1], zl]; }
          var zTab = j.tabSpec ? -(T - j.tabSpec.h) : null, useTabs = j.tabs && zTab !== null && zl < zTab - 1e-6;
          for (var q = 1; q < sk.pts.length; q++) {
            var pa = sk.pts[q - 1], pb = sk.pts[q];
            if (useTabs && j.tabs[edgeKey(pa, pb)]) {
              tabPieces(pa, pb, j.tabSpec).forEach(function (pc) {
                var za = pc.up >= 2 ? zTab : zl, zb = (pc.up === 1 || pc.up === 2) ? zTab : zl;
                if (Math.hypot(pc.b[0] - pc.a[0], pc.b[1] - pc.a[1]) < 1e-6) return;
                var sg3 = B.seg("cut", [pc.a[0], pc.a[1], za], [pc.b[0], pc.b[1], zb], feedR, { w: j.tool.dia, kerf: j.width, through: pc.up === 0 && dep >= T - 0.01, tab: pc.up === 2 });
                st.cutLen += sg3.len; cur = [pc.b[0], pc.b[1], zb];
              });
              continue;
            }
            var sg2 = B.seg("cut", [pa[0], pa[1], zl], [pb[0], pb[1], zl], feedR, { w: j.tool.dia, kerf: j.width, through: dep >= T - 0.01 });
            st.cutLen += sg2.len; cur = [pb[0], pb[1], zl];
          }
        });
      }
      B.seg("retract", cur, [cur[0], cur[1], safe], 0); cutLen += st.cutLen; stat.len += st.cutLen; if (j.tabs && j.tabSpec) { var nt = Object.keys(j.tabs).length; stat.tabs = (stat.tabs || 0) + nt; }
    }
    st.t1 = B.t; stat.time += st.t1 - t0; S.steps.push(st); stepNo++;
  });
  if (!ordered.length) S.notes.push({ code: "none", a: [] });
  if (usedTools.length > P.magSlots) warn("magFull", [usedTools.length, P.magSlots]);
  if (P.table && !((L <= P.table.L + 0.5 && W <= P.table.W + 0.5) || (L <= P.table.W + 0.5 && W <= P.table.L + 0.5))) warn("tableBig", [L, W, P.table.L, P.table.W]);

  /* ---- 4. rezultate ---- */
  S.segs = B.segs; S.total = B.t;
  var rows = Object.keys(toolStat).map(function (k) { return toolStat[k]; }).sort(function (a, c) { return a.first - c.first; });
  rows.forEach(function (r) { r.slot = usedTools.indexOf(r.id); });
  S.tools = rows;
  var tm = { cut: 0, rapid: 0, change: 0, flip: 0, dwell: 0 };
  B.segs.forEach(function (s) { if (s.k === "cut" || s.k === "plunge") tm.cut += s.dur; else if (s.k === "rapid" && s.tc) tm.change += s.dur; else if (s.k === "rapid" || s.k === "retract") tm.rapid += s.dur; else if (s.k === "swap") tm.change += s.dur; else if (s.k === "flip") tm.flip += s.dur; else tm.dwell += s.dur; });
  tm.total = S.total; S.time = tm;
  S.stats = { tools: rows.length, changes: changes, selects: selects, holes: holes, edgeHoles: eholes, cutLen: cutLen, setups: S.setups.length, steps: S.steps.length, tabs: ordered.reduce(function (t, q) { return t + (q.tabs && q.tabSpec ? Object.keys(q.tabs).length : 0); }, 0) };
  S.mag = { x: mg.x, pitch: mg.pitch, n: usedTools.length, slots: rows.map(function (r) { return { id: r.id, slot: Math.max(0, r.slot), kind: r.kind, dia: r.dia, profile: r.profile || null, y: W / 2 + (Math.max(0, r.slot) - (usedTools.length - 1) / 2) * mg.pitch }; }) };
  /* ---- verificări de coliziune de bază (D-218): cleme, placa de sacrificiu, masa, piese mici fără punți. NU e CSG: scula e un cilindru de rază dia/2, panoul un paralelipiped. ---- */
  (function () {
    var diaOf = {}; P.tools.forEach(function (q) { diaOf[q.id] = q.dia; });
    var tw = P.table ? ((L <= P.table.L + 0.5 && W <= P.table.W + 0.5) ? [P.table.L, P.table.W] : [P.table.W, P.table.L]) : null;
    var segRectDist = function (a, b, c) {
      var dx = b[0] - a[0], dy = b[1] - a[1], best = Infinity, n = Math.max(1, Math.ceil(Math.hypot(dx, dy) / 5));
      for (var i = 0; i <= n; i++) { var x = a[0] + dx * i / n, y = a[1] + dy * i / n, ex = Math.max(c.x - x, 0, x - (c.x + c.w)), ey = Math.max(c.y - y, 0, y - (c.y + c.d)); best = Math.min(best, Math.hypot(ex, ey)); }
      return best;
    };
    var hit = {}, outT = false;
    S.segs.forEach(function (sg) {
      if (sg.k !== "cut" && sg.k !== "plunge") return;
      var r = (diaOf[sg.tool] || 0) / 2, zmin = Math.min(sg.a[2], sg.b[2]);
      (P.clamps || []).forEach(function (c, ci) { if (zmin < -T + c.h && segRectDist(sg.a, sg.b, c) < r - 1e-6) { var hk = hit[ci] || (hit[ci] = { c: ci + 1, st: {} }); hk.st[sg.step] = 1; } });
      if (tw && !outT && sg.k === "cut" && !sg.link && (Math.min(sg.a[0], sg.b[0]) < -20 || Math.max(sg.a[0], sg.b[0]) > tw[0] + 20 || Math.min(sg.a[1], sg.b[1]) < -20 || Math.max(sg.a[1], sg.b[1]) > tw[1] + 20)) outT = true;   /* axa sculei față de masă, cu 20 mm toleranță (poziția panoului pe masă nu se știe; panoul prea mare e avertizat separat: tableBig) */
    });
    Object.keys(hit).forEach(function (k) { warn("clampHit", [hit[k].c, Object.keys(hit[k].st).length]); });
    if (outT) warn("outTable", [tw[0], tw[1]]);
    S.jobs.forEach(function (j) {
      if (j.through && j.depth - T > P.spoil + 1e-6) warn("spoilDeep", [+(j.depth - T).toFixed(1), P.spoil]);
      if (j.label === "contour" && !j.tabs && j.area > 0 && j.area < 2 * P.smallMin * P.smallMin) warn("smallNoTab", [Math.round(Math.sqrt(j.area)), P.smallMin]);
    });
  })();
  Object.keys(missing).forEach(function (k) { /* sculele lipsă rămân în tabel, marcate */ });
  delete S._wk;
  if (P.est) S.notes.push({ code: "est", a: [] });
  return S;
}

/* poziția și starea mașinii la momentul t (secunde) */
function toolAt(S, t) {
  var segs = S.segs; if (!S.ok || !segs.length) return { x: 0, y: 0, z: 20, phase: "idle", step: -1, tool: null, seg: -1, feed: 0, rpm: 0, setup: 1, orient: null, f: 0 };
  t = Math.max(0, Math.min(S.total, t));
  var lo = 0, hi = segs.length - 1;
  while (lo < hi) { var mid = (lo + hi + 1) >> 1; if (segs[mid].t0 <= t) lo = mid; else hi = mid - 1; }
  var s = segs[lo], f = s.dur > 0 ? Math.max(0, Math.min(1, (t - s.t0) / s.dur)) : 1, P = S.profile;
  var tool = s.tool, rpm = 0, ddx = s.b[0] - s.a[0], ddy = s.b[1] - s.a[1], dl = Math.hypot(ddx, ddy);
  if (s.k === "swap") tool = f >= 0.5 ? s.toolTo : s.toolFrom;
  if (s.k === "dwell" && s.tc === "select") tool = f >= 0.5 ? s.toolTo : s.toolFrom;
  var tl2 = null; S.tools.forEach(function (r) { if (r.id === tool) tl2 = r; });
  if (s.k === "cut" || s.k === "plunge" || s.k === "retract" && s.bore) { var kd = tl2 ? tl2.kind : "route"; rpm = kd === "drill" || kd === "hdrill" ? P.drill.rpm : kd === "disc" ? P.disc.rpm : P.route.rpm; if (kd === "hdrill") rpm = P.hdrill.rpm; }
  return { x: s.a[0] + (s.b[0] - s.a[0]) * f, y: s.a[1] + (s.b[1] - s.a[1]) * f, z: s.a[2] + (s.b[2] - s.a[2]) * f, phase: s.k, step: s.step, tool: tool, seg: lo, feed: s.k === "cut" || s.k === "plunge" ? s.v : (s.k === "rapid" ? s.v : 0), rpm: rpm, setup: s.setup, orient: s.orient || null, f: f, tc: s.tc || null, from: s.toolFrom || null, to: s.toolTo || null, w: s.w || 0, dir: dl > 1e-6 ? [ddx / dl, ddy / dl] : null };
}

/* un fișier `.cix`/`.tcn` citit (EBCncRead.parse) → piesă în forma Modelului de Operații, ca să treacă prin același planificator */
function fromCix(model) {
  var out = { length: 0, width: 0, thickness: 0, operations: [], notes: [], fromFile: true };
  if (!model || !model.ok || !model.piece) { out.notes.push({ code: "badModel", a: [] }); return out; }
  out.length = model.piece.L; out.width = model.piece.W; out.thickness = model.piece.T;
  var top = model.format === "tcn" ? 1 : 0, skipped = 0, depUnk = false, sim = root.EBCncSim;
  model.ops.forEach(function (op, i) {
    if (op.kind === "saw") { skipped++; return; }
    if ((op.kind === "bore" || op.kind === "route") && op.side !== null && op.side !== undefined && op.side !== top) { skipped++; return; }
    if (op.part > 0) { skipped++; return; }                                  /* .xxl cu mai multe părți: a doua e fața opusă, în alt cadru; se arată prima */
    if (op.kind === "bore") { var thru = op.depth === null || op.depth === undefined; out.operations.push({ id: "f" + i, type: "drill", face: 5, x: op.x, y: op.y, dia: op.dia, depth: thru ? model.piece.T : op.depth, through: thru || op.depth >= model.piece.T - 0.01 }); }
    else if (op.kind === "route" && sim) {
      var pp = sim.pathPoints(op); if (pp.pts.length < 2) return;
      var dep = op.depth !== null && op.depth !== undefined ? op.depth : (op.segs[0] && op.segs[0].zs !== undefined && op.segs[0].zs !== null ? Math.abs(op.segs[0].zs) : 0);
      if (!dep && (model.format === "mpr" || model.format === "xxl")) { dep = model.piece.T; depUnk = true; }   /* adâncimea traseului nu e interpretată din .mpr/.xxl: se desenează prin placă, cu notă */
      out.operations.push({ id: "f" + i, type: "polyroute", face: 5, pts: pp.pts, depth: dep, closed: !!op.closed });
    }
  });
  if (skipped) out.notes.push({ code: "skipped", a: [skipped] });
  if (depUnk) out.notes.push({ code: "depthUnk", a: [] });
  return out;
}

root.EBCncPlan = { MACHINES: MACHINES, DEFAULT_PROFILE: DEFAULT_PROFILE, normalizeProfile: normalizeProfile, plan: plan, toolAt: toolAt, fromCix: fromCix, offsetPoly: offsetPoly };
})(typeof globalThis !== "undefined" ? globalThis : this);
