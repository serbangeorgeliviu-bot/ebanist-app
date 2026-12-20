/* ebanist-tilt.js — raftul înclinat (scarpieră, polițe de pantofi), geometrie PURĂ (D-256).
   ---------------------------------------------------------------------
   Fără DOM, fără stare, fără coordonate absolute: primește adâncimea utilă `d` (= `G.ripiano_D`, din `deriveCarcass`, nu o recalculează),
   grosimea raftului și unghiul θ și întoarce cotele raftului pe pantă. Marginea din FAȚĂ e mai joasă (încărcare cu pantoful, vârful în față);
   raftul se sprijină pe două liste (câte una pe fiecare lateral), iar în față are un opritor.

     degOf(cfg) / lipOf(cfg)   → grade întregi 0 | 5…30 ; opritor 0…60 mm (25 implicit când raftul e înclinat)
     blocker(o)                → motivul pentru care înclinarea NU se aplică (sau null)
     geom(d, th, deg, lip)     → { slope, rise, minPitch, railLen, zEnd, env:{lo,hi,h}, … }  (cote la precizie completă; `emit()` rotunjește la 0,1 mm)
     place(g, yMid, zBack)     → { tilt, … } poziția raftului: banda lui verticală e centrată pe `yMid`
     slab(t, x0, x1, zA, zB, yA, yB) → date pentru o cutie 3D rotită (aceeași rotație ca raftul): { box:{y0,y1,z0,z1}, tilt, vp }
     poly(t) / env(t) / vp(b)  → poligonul (z,y) rotit, cutia de gabarit, profilul `vp` al cutiei
     clearCheck(ys, g)         → perechile de rafturi cu pas sub pasul minim (avertisment, nu piesă mutată)

   Rotația e în jurul axei X, prin colțul din spate-jos (pivot). Convenția cutiei 3D: `b.tilt = {deg, pivotY, pivotZ, z0, z1, y0, y1}` unde
   z0…y1 sunt marginile plăcii ÎNAINTE de rotație; câmpurile x0…z1 ale cutiei rămân GABARITUL (învelișul) plăcii rotite, deci tot ce citește
   cutii aliniate pe axe (explodat, selecție, încadrarea camerei, căutarea găurilor) rămâne conservator corect. */
(function (root) {
"use strict";

var DEG_MIN = 5, DEG_MAX = 30;
var LIP_MAX = 60, LIP_DEF = 25;
/* DATE, nu cod. Toate estimări (`est`) până se măsoară pe un raft real de pantofi. */
var TILT_MIN_CLEAR = { mm: 60, est: true };      // luminile minime între vârful raftului de jos și fața de jos a celui de sus (după spec: ridicare + 60)
var LIP_T = { mm: 10, est: true };               // grosimea opritorului, numai pentru 3D (accesoriu, nu se taie din placă)
var RAIL = { mm: 20, est: true };                // lista de sprijin: 20 × 20

function num(v) { var n = typeof v === "string" ? parseFloat(v.replace(",", ".")) : +v; return isFinite(n) ? n : NaN; }
var r1 = function (v) { return Math.round((+v) * 10) / 10; };

/* unghiul: număr întreg; 0 / lipsă / nevalid = fără înclinare; între 0 și 5 urcă la 5, peste 30 coboară la 30 */
function degOf(cfg) {
  var n = num(cfg && cfg.shelfTilt);
  if (!(n > 0)) return 0;
  n = Math.round(n);
  return n < DEG_MIN ? DEG_MIN : n > DEG_MAX ? DEG_MAX : n;
}
function lipOf(cfg) {
  if (!degOf(cfg)) return 0;
  var raw = cfg && cfg.shelfLip;
  if (raw === undefined || raw === null || raw === "") return LIP_DEF;
  var n = num(raw);
  if (!isFinite(n)) return LIP_DEF;
  return Math.max(0, Math.min(LIP_MAX, Math.round(n)));
}

/* de ce nu se aplică: corp cu pereți înclinați, secțiune cu bară (hang), cote absolute, pantă, alt tip decât `standard`. Ordinea = prioritatea mesajului. */
function blocker(o) {
  o = o || {};
  if (o.type && o.type !== "standard") return "type";
  if (o.ang) return "ang";
  if (o.hang) return "hang";
  if (o.layout) return "layout";
  if (o.slope) return "slope";
  return null;
}

/* Geometria raftului în planul (z, y), ORIGINEA în colțul din spate-jos al plăcii înclinate; z merge spre față, y în sus.
   Placa neînclinată: z ∈ [0, slope], y ∈ [0, th]. Rotită cu θ (fața coboară): z' = z·cosθ + y·sinθ, y' = −z·sinθ + y·cosθ. */
function geom(d, th, deg, lip) {
  var a = deg * Math.PI / 180, s = Math.sin(a), c = Math.cos(a);
  d = +d; th = +th; lip = lip > 0 ? +lip : 0;
  var slope = d / c;                              // adâncimea de tăiat pe pantă
  var rise = d * Math.tan(a);                     // ridicarea pe verticală între muchia din față și cea din spate
  var g = { deg: deg, d: d, th: th, lip: lip, sin: s, cos: c, slope: slope, rise: rise,
            minPitch: rise + TILT_MIN_CLEAR.mm,    // pasul minim între două rafturi
            zExt: d + th * s };                    // cât se întinde placa în plan (colțul din față-sus iese cu th·sinθ față de `d`)
  /* lista de sprijin e tăiată drept în dreptul spatelui: colțul ei din spate-jos ar ieși cu RAIL·sinθ în spatele planului interior */
  g.railZ0 = RAIL.mm * Math.tan(a);
  g.railLen = slope - g.railZ0;
  /* banda verticală ocupată de un raft cu liste și opritor: din cel mai de jos colț (față-jos al listei) până la cel mai de sus;
     `zEnd` = cel mai înaintat punct față de planul interior (opritorul iese cel mai mult) */
  var parts = [[0, slope, 0, th], [g.railZ0, slope, -RAIL.mm, 0]];
  if (lip > 0) parts.push([slope - LIP_T.mm, slope, th, th + lip]);
  var lo = Infinity, hi = -Infinity, zEnd = -Infinity;
  parts.forEach(function (p) {
    [[p[0], p[2]], [p[1], p[2]], [p[1], p[3]], [p[0], p[3]]].forEach(function (q) {
      var y = -q[0] * s + q[1] * c, z = q[0] * c + q[1] * s;
      if (y < lo) lo = y; if (y > hi) hi = y; if (z > zEnd) zEnd = z; });
  });
  g.env = { lo: lo, hi: hi, h: hi - lo };
  g.zEnd = zEnd;
  /* două rafturi paralele nu se ating câtă vreme pasul vertical întrece grosimea măsurată pe verticală (placă + listă) */
  g.minSep = (th + RAIL.mm) / c + 5;
  return g;
}

/* Poziția: banda verticală a raftului (liste și opritor incluse) e centrată pe `yMid`, iar spatele plăcii stă pe planul interior `zBack`. */
function place(g, yMid, zBack) {
  var pivotY = yMid - (g.env.lo + g.env.hi) / 2;
  return { deg: g.deg, pivotY: pivotY, pivotZ: zBack, y0: pivotY, y1: pivotY + g.th, z0: zBack, z1: zBack + g.slope };
}

function rot(t, z, y) {
  var a = t.deg * Math.PI / 180, s = Math.sin(a), c = Math.cos(a), dz = z - t.pivotZ, dy = y - t.pivotY;
  return [t.pivotZ + dz * c + dy * s, t.pivotY - dz * s + dy * c];
}
/* poligonul (z,y) al plăcii rotite, în ordinea: jos-spate, jos-față, sus-față, sus-spate */
function poly(t) {
  return [[t.z0, t.y0], [t.z1, t.y0], [t.z1, t.y1], [t.z0, t.y1]].map(function (q) { return rot(t, q[0], q[1]); });
}
/* gabaritul plăcii rotite */
function env(t) {
  var p = poly(t), zs = p.map(function (q) { return q[0]; }), ys = p.map(function (q) { return q[1]; });
  return { z0: Math.min.apply(null, zs), z1: Math.max.apply(null, zs), y0: Math.min.apply(null, ys), y1: Math.max.apply(null, ys) };
}
/* profilul `vp` (aceeași formă ca la tavanul înclinat, D-86) al unei cutii care poartă `tilt` */
function vp(b) { return { ax: "z", pts: poly(b.tilt).map(function (q) { return [q[0], q[1]]; }) }; }

/* o placă secundară (listă, opritor) care se rotește odată cu raftul: z, y sunt față de pivot, ÎNAINTE de rotație */
function slab(t, x0, x1, zA, zB, yA, yB) {
  var T = { deg: t.deg, pivotY: t.pivotY, pivotZ: t.pivotZ, z0: t.pivotZ + zA, z1: t.pivotZ + zB, y0: t.pivotY + yA, y1: t.pivotY + yB };
  var E = env(T);
  return { x0: x0, x1: x1, y0: E.y0, y1: E.y1, z0: E.z0, z1: E.z1, tilt: T, vp: { ax: "z", pts: poly(T) } };
}

/* rafturile la cotele `ys` (centrele benzilor, crescător): pasul sub minim = avertisment, nu piesă mutată */
function clearCheck(ys, g) {
  var bad = 0, min = Infinity;
  for (var i = 1; i < ys.length; i++) {
    var p = ys[i] - ys[i - 1];
    if (p < min) min = p;
    if (p < g.minPitch - 0.05) bad++;
  }
  return { n: bad, need: g.minPitch, have: min === Infinity ? null : min };
}

root.EBTilt = {
  DEG_MIN: DEG_MIN, DEG_MAX: DEG_MAX, LIP_MAX: LIP_MAX, LIP_DEF: LIP_DEF, TILT_MIN_CLEAR: TILT_MIN_CLEAR, LIP_T: LIP_T, RAIL: RAIL,
  degOf: degOf, lipOf: lipOf, blocker: blocker, geom: geom, place: place, rot: rot, poly: poly, env: env, vp: vp, slab: slab,
  clearCheck: clearCheck, emit: r1
};
})(typeof globalThis !== "undefined" ? globalThis : this);
