/* ebanist-bar.js — detalii de bar și cramă, logică PURĂ (D-301, identice cu clipul EP07).
   `cfg.slatAt` = [y,...]: niveluri de rastel din doage într-un corp `standard` (y = fața de sus a doagelor, de la pardoseală); `cfg.slatPitch` = pasul doagelor.
   `cfg.ledInner` = 1: câte o bandă LED verticală pe fața interioară a fiecărui lateral.
   Toate sunt rânduri-accesoriu (`est`) + cutii 3D fără rând de piesă; nu mută nicio cotă. Ce nu încape = nivel omis CU avertisment, nu mutat.
   Fără câmpuri = distinta de dinainte. Secțiunile sunt estimări de pe cadre (`verificat:false`). */
(function (root) {
"use strict";
var S = { slat: { w: 18, h: 18 }, rail: { w: 20, h: 24 }, pitch: { def: 100, min: 60, max: 250 }, front: 90, led: { w: 12, d: 8, inset: 45, end: 20, off: 20 }, est: true };
var r1 = function (v) { return Math.round(v * 10) / 10; };

function levels(cfg) {
  return (cfg && Array.isArray(cfg.slatAt) ? cfg.slatAt : []).map(Number).filter(function (v) { return v > 0 && isFinite(v); }).sort(function (a, b) { return a - b; });
}
function inside(boxes) {
  var H = root.EBHall, I = H && H.interior ? H.interior(boxes) : null;
  if (!I || I.yTop == null) return null;
  var side = (boxes || []).filter(function (b) { return b.kind === "p" && b.role === "fianco"; })[0];
  return { x0: I.xi0, x1: I.xi1, z0: I.zb == null ? 0 : I.zb, z1: side.z1, y0: I.yBase, y1: I.yTop };
}
/* { rows, boxes, warn } | null; warn: "nobox" | "range" (nivel în afara golului) | "clash" (peste un raft) | "narrow" */
function slats(cfg, boxes) {
  var lv = levels(cfg);
  if (!lv.length) return null;
  var I = inside(boxes);
  if (!I) return { rows: [], boxes: [], warn: "nobox" };
  var w = I.x1 - I.x0, z1 = I.z1 - S.front, depth = z1 - I.z0;
  var pt = +cfg.slatPitch > 0 ? Math.min(S.pitch.max, Math.max(S.pitch.min, +cfg.slatPitch)) : S.pitch.def;
  var n = Math.floor((w - S.slat.w) / pt) + 1;
  if (!(n >= 2 && depth >= 120)) return { rows: [], boxes: [], warn: "narrow" };
  var shelves = (boxes || []).filter(function (b) { return b.kind === "p" && b.role === "ripiano"; });
  var warn = null, ok = [];
  lv.forEach(function (y) {
    if (y - S.rail.h < I.y0 - 1e-6 || y + 1e-6 > I.y1) { warn = "range"; return; }
    if (shelves.some(function (b) { return b.y0 < y + 20 && b.y1 > y - S.rail.h - 20; })) { warn = warn || "clash"; return; }
    ok.push(y);
  });
  if (!ok.length) return { rows: [], boxes: [], warn: warn };
  var out = [], k = 0, free = (w - S.slat.w - (n - 1) * pt) / 2;
  var put = function (a, b, c, d, e, f) { out.push({ x0: r1(a), x1: r1(b), y0: r1(c), y1: r1(d), z0: r1(e), z1: r1(f), kind: "m", role: "doga_bar", pk: 9500 + k++ }); };
  ok.forEach(function (y) {
    for (var i = 0; i < n; i++) { var x = I.x0 + free + i * pt; put(x, x + S.slat.w, y - S.slat.h, y, I.z0, z1 - S.rail.w); }
    put(I.x0, I.x1, y - S.rail.h, y, z1 - S.rail.w, z1);
  });
  return { rows: [
    { elemento: "Doga portabottiglie", lung: r1(depth - S.rail.w), larg: S.slat.w, sp: S.slat.h, pz: n * ok.length, bordo: "", role: "accessorio", est: 1 },
    { elemento: "Listello frontale portabottiglie", lung: r1(w), larg: S.rail.h, sp: S.rail.w, pz: ok.length, bordo: "", role: "accessorio", est: 1 }
  ], boxes: out, warn: warn };
}
/* { rows, boxes, warn } | null; rândul «Striscia LED» e același ca la celelalte benzi */
function innerLed(cfg, boxes) {
  if (!cfg || !cfg.ledInner) return null;
  var I = inside(boxes);
  if (!I) return { rows: [], boxes: [], warn: "nobox" };
  var L = S.led, y0 = I.y0 + L.end, y1 = I.y1 - L.end, z1 = I.z1 - L.inset;
  if (!(y1 - y0 > 100 && I.x1 - I.x0 > 4 * L.w)) return { rows: [], boxes: [], warn: "narrow" };
  var out = [I.x0 + L.off, I.x1 - L.off - L.w].map(function (x, i) { return { x0: r1(x), x1: r1(x + L.w), y0: r1(y0), y1: r1(y1), z0: r1(z1 - L.d), z1: r1(z1), kind: "m", role: "ledstrip", pk: 9480 + i }; });
  return { rows: [{ elemento: "Striscia LED", lung: r1(y1 - y0), larg: L.w, sp: L.d, pz: 2, bordo: "", role: "accessorio", est: 1 }], boxes: out, warn: null };
}

var API = { S: S, levels: levels, slats: slats, innerLed: innerLed };
root.EBBar = API;
if (typeof module === "object" && module.exports) module.exports = API;
})(typeof globalThis !== "undefined" ? globalThis : this);
