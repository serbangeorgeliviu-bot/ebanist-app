/* ebanist-classic.js — detalii de front clasic, logică PURĂ (D-294).
   ---------------------------------------------------------------------
   Fără DOM, fără stare. Se aplică după ce corpul e construit (`buildModule`); nu mută nicio cotă și nu atinge piesele, închiderea sau găurirea.
   Fără câmpurile de mai jos corpul e cel de dinainte (hash în test).

     cfg.panelRaise = 1          câmp bombat pe panoul ușii cu ramă (`front:"shaker"`): placă aplicată, cu marginea teșită, la nivelul ramei
     cfg.drwFrame (25…90 mm)     ramă frezată pe frontul sertarelor la vedere: șanț la `w` mm de margine, câmpul din mijloc rămâne la nivel

   Câmpul bombat e rând-accesoriu cu cote (se face separat și se lipește pe panou); rama sertarului e rând de lucrare. Distanța până la ramă, teșirea,
   adâncimea și lățimea șanțului sunt convenții de proiectare (`est`), de confirmat pe o mostră. Ce nu are loc = avertisment, nu piesă schimbată. */
(function (root) {
"use strict";

var D = {
  raise: { gap: 14, bevel: 16, min: 40, est: true },
  drawer: { min: 25, max: 90, groove: 14, depth: 6, field: 50, est: true }
};
function r1(v) { return Math.round(v * 10) / 10; }
function on(v) { return v === 1 || v === true || v === "1"; }

/* { rows, boxes, warn } | null. Panoul e cutia `pannello_anta` îngropată în ușă; câmpul umple exact retragerea panoului față de ramă. */
function raise(cfg, boxes) {
  if (!cfg || !on(cfg.panelRaise)) return null;
  var doors = (boxes || []).filter(function (b) { return b.kind === "f" && b.role === "frontale"; });
  var pans = (boxes || []).filter(function (b) { return b.role === "pannello_anta"; });
  if (!pans.length) return { rows: [], boxes: [], warn: "noframe" };
  var out = [], rows = [], pk = 9500, warn = null;
  pans.forEach(function (p) {
    var d = doors.filter(function (q) { return p.x0 >= q.x0 - 1 && p.x1 <= q.x1 + 1 && p.y0 >= q.y0 - 1 && p.y1 <= q.y1 + 1; })[0];
    var x0 = p.x0 + D.raise.gap, x1 = p.x1 - D.raise.gap, y0 = p.y0 + D.raise.gap, y1 = p.y1 - D.raise.gap, th = d ? r1(d.z1 - p.z1) : 0, k = D.raise.bevel;
    if (!d || !(th >= 2) || !(x1 - x0 - 2 * k >= D.raise.min) || !(y1 - y0 - 2 * k >= D.raise.min)) { warn = "small"; return; }
    var L = r1(y1 - y0), W = r1(x1 - x0), same = rows.filter(function (r) { return r.lung === L && r.larg === W && r.sp === th; })[0];
    if (same) same.pz++; else rows.push({ elemento: "Bugna riportata anta", lung: L, larg: W, sp: th, pz: 1, bordo: "", role: "accessorio", est: 1 });
    /* teșirea se desenează în trei trepte; toate stau în grosimea ușii */
    [0, 1, 2].forEach(function (i) {
      var m = k * i / 2;
      out.push({ x0: r1(x0 + m), x1: r1(x1 - m), y0: r1(y0 + m), y1: r1(y1 - m), z0: r1(p.z1 + th * i / 3), z1: r1(p.z1 + th * (i + 1) / 3), kind: "m", role: "bugna", pk: pk });
    });
    pk++;
  });
  return { rows: rows, boxes: out, warn: warn };
}

/* { rows, marks, warn } | null. `marks` = [cutia frontului, {w,g,d}]: vizorul desenează șanțul; cutia rămâne cea din distinctă. */
function drawerFrame(cfg, boxes, pieces) {
  var w = cfg ? +cfg.drwFrame : 0;
  if (!(w > 0)) return null;
  if (w < D.drawer.min || w > D.drawer.max) return { rows: [], marks: [], warn: "range" };
  var need = 2 * (w + D.drawer.groove) + D.drawer.field;
  var fits = function (a, b) { return a >= need && b >= need; };
  var fr = (boxes || []).filter(function (b) { return b.role === "cassetto_frontale" && b.sub === "drawer"; });
  if (!fr.length) return { rows: [], marks: [], warn: "nodrawer" };
  var rows = (pieces || []).filter(function (x) { return x.role === "cassetto_frontale" && !/interno/.test(x.elemento) && fits(x.lung, x.larg); }).map(function (x) {
    return { elemento: "Fresatura telaio cassetto (" + r1(w) + "/" + D.drawer.depth + ")", lung: x.lung, larg: x.larg, pz: x.pz, bordo: "", role: "accessorio" };
  });
  var ok = fr.filter(function (b) { return fits(b.x1 - b.x0, b.y1 - b.y0); });
  return { rows: rows, marks: ok.map(function (b) { return [b, { w: w, g: D.drawer.groove, d: D.drawer.depth }]; }), warn: ok.length < fr.length ? "small" : null };
}

var API = { DEFAULTS: D, raise: raise, drawerFrame: drawerFrame };
root.EBClassic = API;
if (typeof module === "object" && module.exports) module.exports = API;
})(typeof window === "object" ? window : (typeof globalThis === "object" ? globalThis : this));
