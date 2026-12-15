/* Ebanist — Calculator de pante (D-224): unghi, diferență și înălțimi pe lungimea pantei. Pur, fără DOM.
   Nu are formulă proprie pentru piese: aplică valorile în Constructor, iar `deriveCarcass` (D-37, D-86) rămâne singurul care le calculează. */
(function (root) {
  "use strict";
  var DEF = { minDiff: 20, maxDeg: 60 };
  /* axis "x": înălțimi stânga→dreapta, alergarea = lățimea − 2 laterale; axis "z": față→spate, alergarea = adâncimea */
  function calc(o, lim) {
    lim = lim || DEF;
    var ax = o && o.axis === "z" ? "z" : "x", t = +o.t > 0 ? +o.t : 0;
    var L = +o.L, D = +o.D, h0 = +o.h0, h1 = +o.h1;
    var run = ax === "x" ? L - 2 * t : D;
    var r = { axis: ax, run: run, dh: 0, deg: 0, mmPerM: 0, hHi: 0, hLo: 0, error: null, heights: [] };
    if (!(run > 0) || !(h0 > 0) || !(h1 > 0)) { r.error = "input"; return r; }
    r.hHi = Math.max(h0, h1); r.hLo = Math.min(h0, h1); r.dh = r.hHi - r.hLo;
    r.deg = Math.atan(r.dh / run) * 180 / Math.PI;
    r.mmPerM = r.dh / run * 1000;
    if (r.dh < (lim.minDiff || DEF.minDiff)) r.error = "flat";
    else if (r.deg > (lim.maxDeg || DEF.maxDeg)) r.error = "steep";
    /* înălțimea sub pantă la 0, 25, 50, 75, 100 % din alergare (de la capătul h0) */
    for (var i = 0; i <= 4; i++) { var s = run * i / 4; r.heights.push({ at: Math.round(s), h: Math.round((h0 + (h1 - h0) * i / 4) * 10) / 10 }); }
    return r;
  }
  var PRESETS = {
    stair: { axis: "x", L: 1800, D: 600, h0: 2000, h1: 700 },
    attic: { axis: "z", L: 1200, D: 600, h0: 1000, h1: 1900 }
  };
  root.EBSlope = { calc: calc, PRESETS: PRESETS, DEF: DEF };
})(typeof globalThis !== "undefined" ? globalThis : this);
