/* ebanist-wine.js — portsticlă / rastel de vin într-un corp `standard`, geometrie PURĂ (D-257).
   ---------------------------------------------------------------------
   Fără DOM, fără stare, fără coordonate absolute: primește lățimea utilă a secțiunii `W`, înălțimea liberă `H`, adâncimea utilă `D`
   (= `G.ripiano_D`, din `deriveCarcass`, nu o recalculează) și grosimea separatoarelor `t` (a materialului rolului, D-41), și întoarce
   grila de celule PE POZIȚII RELATIVE: x de la fața interioară stângă, y de la fața de sus a bazei.

   Sticlele stau culcate, cu gâtul spre față, câte una pe celulă. Celula liberă = diametrul sticlei + joc, pe lățime și pe înălțime.
   Rândurile se urcă de jos: fiecare rând are un separator orizontal DEASUPRA lui (ultimul e și raft pentru ce stă deasupra), iar între
   celulele unui rând stau (cols − 1) despărțitoare verticale. Ce nu are loc nu se mută: `fit` întoarce eroarea cu cotele.

     colsOf(cfg) / rowsOf(cfg)  → (`cfg.wineCols` / `cfg.wineRows`) întregi 0 | 1…COLS_MAX / 1…ROWS_MAX  (0 = fără portsticlă; câmp lipsă sau nevalid = 0)
     on(cfg)                    → true numai dacă ambele sunt > 0
     blocker(o)                 → motivul pentru care portsticla NU se aplică (sau null)
     geom(cols, rows, W, t)     → { cellW, cellH, rackH, hSep:[{y0,y1}], vSep:[{x0,x1,y0,y1}], nH, nV }   (precizie completă; `emit()` rotunjește la 0,1 mm)
     fit(cols, rows, W, H, D, t)→ null dacă încape, altfel { k:"width"|"height"|"depth", need, have } */
(function (root) {
"use strict";

var COLS_MAX = 12, ROWS_MAX = 8;
/* DATE, nu cod. Estimări (`est`) până se măsoară pe o sticlă și un raft reale. */
var BOTTLE_D = { mm: 80, est: true };          // diametrul unei sticle Bordeaux de 0,75 l (≈ 73–80 mm; se ia valoarea mare)
var JOC = { mm: 4, est: true };                // jocul total pe lățime și pe înălțime, pe celulă
var MIN_DEPTH = { mm: 250, est: true };        // adâncimea minimă: sub ea sticla (≈ 300 mm) iese prea mult din corp
var r1 = function (v) { return Math.round((+v) * 10) / 10; };

function num(v) { var n = typeof v === "string" ? parseFloat(v.replace(",", ".")) : +v; return isFinite(n) ? n : NaN; }
function clampInt(v, max) {
  var n = num(v);
  if (!(n >= 1)) return 0;
  n = Math.round(n);
  return n > max ? max : n;
}
function colsOf(cfg) { return clampInt(cfg && cfg.wineCols, COLS_MAX); }
function rowsOf(cfg) { return clampInt(cfg && cfg.wineRows, ROWS_MAX); }
function on(cfg) { return colsOf(cfg) > 0 && rowsOf(cfg) > 0; }

/* de ce nu se aplică: alt tip decât `standard`, pereți înclinați, bară de umerașe, cote absolute, pantă, mai multe secțiuni, sertare. Ordinea = prioritatea mesajului. */
function blocker(o) {
  o = o || {};
  if (o.type && o.type !== "standard") return "type";
  if (o.ang) return "ang";
  if (o.hang) return "hang";
  if (o.layout) return "layout";
  if (o.slope) return "slope";
  if (o.sections) return "sections";
  if (o.drawers) return "drawers";
  return null;
}

var cellH = function () { return BOTTLE_D.mm + JOC.mm; };
var minCellW = function () { return BOTTLE_D.mm + JOC.mm; };

function geom(cols, rows, W, t) {
  var cH = cellH();
  var cW = (W - (cols - 1) * t) / cols;
  var hSep = [], vSep = [], i, k;
  for (i = 1; i <= rows; i++) {
    var y0 = i * cH + (i - 1) * t;
    hSep.push({ y0: y0, y1: y0 + t });
  }
  for (i = 0; i < rows; i++) {
    var ya = i * (cH + t), yb = ya + cH;
    for (k = 1; k < cols; k++) {
      var xa = k * cW + (k - 1) * t;
      vSep.push({ x0: xa, x1: xa + t, y0: ya, y1: yb });
    }
  }
  return { cellW: cW, cellH: cH, rackH: rows * (cH + t), hSep: hSep, vSep: vSep, nH: hSep.length, nV: vSep.length };
}

function fit(cols, rows, W, H, D, t, rail) {
  if (D < MIN_DEPTH.mm - 0.05) return { k: "depth", need: MIN_DEPTH.mm, have: D };
  var needW = cols * minCellW() + (rail ? 0 : (cols - 1) * t);
  if (W < needW - 0.05) return { k: "width", need: needW, have: W };
  var needH = rows * (cellH() + t);
  if (H < needH - 0.05) return { k: "height", need: needH, have: H };
  return null;
}

/* D-274: lisa festonată = o bază (dreptunghi) + dinți convecși între `n` scobituri egale pe muchia de sus, în care stau sticlele. Întoarce poligoane CONVEXE în planul x-y
   (vizorul 3D face din fiecare o prismă): primul e baza. */
var RAIL_H = { mm: 34, est: true };
function scallop(x0, x1, y0, y1, n) {
  var w = (x1 - x0) / n, r = Math.min(w / 2 - 6, BOTTLE_D.mm / 2) * 0.82, dp = Math.min(y1 - y0 - 8, 20), mid = y1 - dp, out = [[[x0, y0], [x1, y0], [x1, mid], [x0, mid]]], i;
  for (i = 0; i <= n; i++) {
    var a = i === 0 ? x0 : x0 + (i - 0.5) * w + r, b = i === n ? x1 : x0 + (i + 0.5) * w - r;
    out.push([[a - (i === 0 ? 0 : 8), mid], [b + (i === n ? 0 : 8), mid], [b - (i === n ? 0 : 3), y1], [a + (i === 0 ? 0 : 3), y1]]);
  }
  return out;
}

root.EBWine = {
  RAIL_H: RAIL_H, scallop: scallop,
  COLS_MAX: COLS_MAX, ROWS_MAX: ROWS_MAX, BOTTLE_D: BOTTLE_D, JOC: JOC, MIN_DEPTH: MIN_DEPTH,
  colsOf: colsOf, rowsOf: rowsOf, on: on, blocker: blocker, geom: geom, fit: fit, emit: r1
};
})(typeof globalThis !== "undefined" ? globalThis : this);
