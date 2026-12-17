/* ebanist-cncnest.js — nesting pe panou întreg pentru CNC (Enterprise, D-214). Pur, fără DOM.
   Ce face: așază piesele (dreptunghiuri) pe panouri întregi cu MaxRects (cel mai bun fit pe latura scurtă), cu rost între piese
   egal cu diametrul frezei de tăiere + 2 mm, margine, rotire de 90° numai unde fibra o permite; apoi construiește, pentru fiecare
   panou, o „piesă-panou” cu operațiile pieselor mutate la poziția lor (găuri, canale, lamele, buzunare pe fața 5) + conturul
   fiecărei piese, ca să treacă prin același planificator `EBCncPlan` (scule, schimbări, timp).
   Punți (tabs): opțional (`tabs`, `tabW`, `tabH`, `tabN`): conturul rămâne netăiat pe o înălțime `tabH` la mijlocul celor `tabN` laturi cele mai lungi, planificatorul le sare cu rampe; contururile se taie de la piesa mică la cea mare.
   Limite asumate: numai piese dreptunghiulare; operațiile pe alte fețe decât 5
   (cant, fața 6) NU se pun pe panou — se numără în `skippedOps` și piesa rămâne de făcut separat pentru acele operații.
   Dimensiunea panoului e o intrare a omului (implicit 2800 × 2070, ipoteză). */
(function (root) {
"use strict";

var DEFAULTS = { sheetL: 2800, sheetW: 2070, cutDia: 8, margin: 10, extra: 2, tabs: false, tabW: 10, tabH: 3, tabN: 2 };

function num(v, d, lo) { v = parseFloat(v); if (!isFinite(v)) return d; return lo !== undefined && v < lo ? lo : v; }

/* ---- MaxRects, BSSF, un panou ---- */
function Bin(W, H) { this.W = W; this.H = H; this.free = [{ x: 0, y: 0, w: W, h: H }]; this.placed = []; }
Bin.prototype.fit = function (w, h, canRot) {
  var best = null, bs = Infinity, bl = Infinity;
  for (var i = 0; i < this.free.length; i++) {
    var f = this.free[i];
    [[w, h, false], [h, w, true]].forEach(function (c) {
      if (c[2] && !canRot) return;
      if (c[0] > f.w + 1e-9 || c[1] > f.h + 1e-9) return;
      var sh = Math.min(f.w - c[0], f.h - c[1]), lo = Math.max(f.w - c[0], f.h - c[1]);
      if (sh < bs - 1e-9 || (Math.abs(sh - bs) < 1e-9 && lo < bl)) { bs = sh; bl = lo; best = { x: f.x, y: f.y, w: c[0], h: c[1], rot: c[2], fw: f.w, fh: f.h }; }
    });
  }
  return best;
};
Bin.prototype.place = function (r) {
  var out = [], R = { x: r.x, y: r.y, w: r.w, h: r.h };
  this.free.forEach(function (f) {
    if (R.x >= f.x + f.w - 1e-9 || R.x + R.w <= f.x + 1e-9 || R.y >= f.y + f.h - 1e-9 || R.y + R.h <= f.y + 1e-9) { out.push(f); return; }
    if (R.x > f.x + 1e-9) out.push({ x: f.x, y: f.y, w: R.x - f.x, h: f.h });
    if (R.x + R.w < f.x + f.w - 1e-9) out.push({ x: R.x + R.w, y: f.y, w: f.x + f.w - R.x - R.w, h: f.h });
    if (R.y > f.y + 1e-9) out.push({ x: f.x, y: f.y, w: f.w, h: R.y - f.y });
    if (R.y + R.h < f.y + f.h - 1e-9) out.push({ x: f.x, y: R.y + R.h, w: f.w, h: f.y + f.h - R.y - R.h });
  });
  /* elimină dreptunghiurile conținute în altele */
  this.free = out.filter(function (a, i) { return !out.some(function (b, j) { return i !== j && a.x >= b.x - 1e-9 && a.y >= b.y - 1e-9 && a.x + a.w <= b.x + b.w + 1e-9 && a.y + a.h <= b.y + b.h + 1e-9 && (i > j || a.w * a.h < b.w * b.h - 1e-9); }); });
  this.placed.push(r);
};

/* parts: [{ id, name, L, W, T, mat, grain, ops }]  →  { sheets, unplaced, opts } */
function nest(parts, o) {
  o = o || {};
  var P = { sheetL: num(o.sheetL, DEFAULTS.sheetL, 100), sheetW: num(o.sheetW, DEFAULTS.sheetW, 100), cutDia: num(o.cutDia, DEFAULTS.cutDia, 1), margin: num(o.margin, DEFAULTS.margin, 0), extra: num(o.extra, DEFAULTS.extra, 0), tabs: !!o.tabs, tabW: num(o.tabW, DEFAULTS.tabW, 1), tabH: num(o.tabH, DEFAULTS.tabH, 0.5), tabN: Math.round(num(o.tabN, DEFAULTS.tabN, 1)) };
  P.gap = P.cutDia + P.extra;
  var groups = {}, order = [];
  parts.forEach(function (p) { var k = (p.mat || "") + "|" + p.T; if (!groups[k]) { groups[k] = { mat: p.mat || "", T: p.T, parts: [] }; order.push(k); } groups[k].parts.push(p); });
  var sheets = [], unplaced = [], n = 0;
  order.forEach(function (k) {
    var g = groups[k], base = g.parts.slice().sort(function (a, b) { return String(a.id).localeCompare(String(b.id)); });
    /* spațiul util = panoul minus marginea; o piesă ocupă (L+gap)×(W+gap), iar panoul util e mărit cu gap ca ultimul rost să nu se numere */
    var UW = P.sheetL - 2 * P.margin + P.gap, UH = P.sheetW - 2 * P.margin + P.gap;
    var bad = [], ok = [];
    base.forEach(function (p) {
      var w = p.L + P.gap, h = p.W + P.gap;
      var fitU = w <= UW + 1e-9 && h <= UH + 1e-9, fitR = h <= UW + 1e-9 && w <= UH + 1e-9;
      if (!fitU && !fitR) bad.push({ id: p.id, name: p.name, why: "toobig" });
      else if (!fitU && p.grain) bad.push({ id: p.id, name: p.name, why: "grain" });
      else ok.push(p);
    });
    bad.forEach(function (u) { unplaced.push(u); });
    /* mai multe ordini × două reguli de alegere a panoului; câștigă cele mai puține panouri, apoi cel mai mult loc liber într-unul singur
       (resturile mari se refolosesc). Determinist: ordinea încercărilor e fixă, egalitatea se rezolvă în favoarea primei. */
    var ORD = [function (a, b) { return b.L * b.W - a.L * a.W; }, function (a, b) { return Math.max(b.L, b.W) - Math.max(a.L, a.W) || b.L * b.W - a.L * a.W; },
      function (a, b) { return Math.min(b.L, b.W) - Math.min(a.L, a.W) || b.L * b.W - a.L * a.W; }, function (a, b) { return (b.L + b.W) - (a.L + a.W); },
      function (a, b) { return b.W - a.W || b.L - a.L; }, function (a, b) { return b.L - a.L || b.W - a.W; }];
    var bestBins = null, bestKey = null;
    ORD.forEach(function (cmp) { ["first", "best"].forEach(function (rule) {
      var list = ok.slice().sort(function (a, b) { return cmp(a, b) || String(a.id).localeCompare(String(b.id)); }), bins = [];
      list.forEach(function (p) {
        var w = p.L + P.gap, h = p.W + P.gap, put = null, bin = null, bi;
        if (rule === "first") { for (bi = 0; bi < bins.length && !put; bi++) { put = bins[bi].fit(w, h, !p.grain); if (put) bin = bins[bi]; } }
        else { var bs = Infinity; for (bi = 0; bi < bins.length; bi++) { var q = bins[bi].fit(w, h, !p.grain); if (q) { var sc = Math.min(q.fw - q.w, q.fh - q.h); if (sc < bs - 1e-9) { bs = sc; put = q; bin = bins[bi]; } } } }
        if (!put) { bin = new Bin(UW, UH); bins.push(bin); put = bin.fit(w, h, !p.grain); }
        bin.place(put); put.part = p;
      });
      var usedAreas = bins.map(function (b) { return b.placed.reduce(function (t, r) { return t + r.w * r.h; }, 0); });
      var key = [bins.length, -Math.min.apply(null, usedAreas.concat([Infinity]))];            /* mai puține panouri; apoi cel mai gol panou cât mai gol */
      if (!bestKey || key[0] < bestKey[0] || (key[0] === bestKey[0] && key[1] < bestKey[1])) { bestKey = key; bestBins = bins; }
    }); });
    var bins = bestBins || [];
    bins.forEach(function (b) {
      n++;
      var pl = b.placed.map(function (r) { return { part: r.part, x: P.margin + r.x, y: P.margin + r.y, w: r.rot ? r.part.W : r.part.L, h: r.rot ? r.part.L : r.part.W, rot: !!r.rot }; });
      var used = pl.reduce(function (s, q) { return s + q.w * q.h; }, 0);
      sheets.push({ n: n, mat: g.mat, T: g.T, L: P.sheetL, W: P.sheetW, placements: pl, used: used, util: used / (P.sheetL * P.sheetW) });
    });
  });
  return { sheets: sheets, unplaced: unplaced, opts: P };
}

/* ---- mutarea operațiilor unei piese pe panou ---- */
function xf(pl, x, y) {                                      /* punct local → panou; rotire de 90° antiorară: (x,y) → (W−y, x) */
  return pl.rot ? [pl.x + (pl.part.W - y), pl.y + x] : [pl.x + x, pl.y + y];
}
/* piesa-panou: operațiile tuturor pieselor + conturul fiecăreia */
function sheetPiece(sheet, o) {
  o = o || {}; var cut = num(o.cutDia, DEFAULTS.cutDia, 1), ops = [], skipped = 0, nOps = 0;
  sheet.placements.forEach(function (pl, ix) {
    var p = pl.part, id = "s" + sheet.n + "p" + ix;
    (p.ops || []).forEach(function (q, k) {
      var r = null, ty = q.type;
      if (q.face !== 5) { skipped++; return; }
      if (ty === "drill") { var c = xf(pl, q.x, q.y); r = Object.assign({}, q, { x: c[0], y: c[1] }); }
      else if (ty === "slot") { var c2 = xf(pl, q.x, q.y); r = Object.assign({}, q, { x: c2[0], y: c2[1], ori: pl.rot ? (q.ori === "X" ? "Y" : "X") : q.ori }); }
      else if (ty === "mill" && q.shape === "rect") { var c3 = xf(pl, q.x, q.y); r = Object.assign({}, q, { x: c3[0], y: c3[1], w: pl.rot ? q.d : q.w, d: pl.rot ? q.w : q.d, rc: (pl.rot && q.rc) ? [q.rc[3], q.rc[0], q.rc[1], q.rc[2]] : q.rc }); }
      else if (ty === "groove" && q.from && q.to) {
        var a = xf(pl, q.from.x, q.from.y), b = xf(pl, q.to.x, q.to.y), L2 = pl.w, W2 = pl.h, ext = 12;
        /* capăt deschis spre marginea piesei: se prelungește în rostul dintre piese, ca freza să iasă prin cant (planificatorul ar scurta capătul) */
        var op = function (pt) { return pt[0] <= pl.x + 0.5 || pt[0] >= pl.x + L2 - 0.5 || pt[1] <= pl.y + 0.5 || pt[1] >= pl.y + W2 - 0.5; };
        var dx = b[0] - a[0], dy = b[1] - a[1], ll = Math.hypot(dx, dy) || 1, ux = dx / ll, uy = dy / ll;
        if (op(a)) a = [a[0] - ux * ext, a[1] - uy * ext];
        if (op(b)) b = [b[0] + ux * ext, b[1] + uy * ext];
        r = Object.assign({}, q, { from: { x: a[0], y: a[1] }, to: { x: b[0], y: b[1] } });
      }
      else { skipped++; return; }
      r.id = id + "o" + k; r.pk = p.id; ops.push(r); nOps++;
    });
  });
  sheet.placements.forEach(function (pl) {                   /* conturul fiecărei piese, la urmă (planificatorul pune `contour` ultimul) */
    var x0 = pl.x, y0 = pl.y, x1 = pl.x + pl.w, y1 = pl.y + pl.h;
    var ct = { id: "c" + pl.part.id, type: "contour", face: 5, pts: [[x0, y0], [x1, y0], [x1, y1], [x0, y1], [x0, y0]], rect: true, toolDia: cut, pk: pl.part.id };
    if (o.tabs) ct.tabs = { w: num(o.tabW, DEFAULTS.tabW, 1), h: num(o.tabH, DEFAULTS.tabH, 0.5), n: Math.round(num(o.tabN, DEFAULTS.tabN, 1)) };
    ops.push(ct);
  });
  return { pk: "sheet" + sheet.n, length: sheet.L, width: sheet.W, thickness: sheet.T, operations: ops, skippedOps: skipped, movedOps: nOps };
}

root.EBCncNest = { DEFAULTS: DEFAULTS, nest: nest, sheetPiece: sheetPiece, xf: xf };
})(typeof globalThis !== "undefined" ? globalThis : this);
