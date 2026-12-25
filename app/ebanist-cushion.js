/* ebanist-cushion.js — pernă tapițată pe o bancă (corp `standard` jos), logică PURĂ (D-261).
   ---------------------------------------------------------------------
   Fără DOM, fără stare. `cfg.cushion` = 1 adaugă, la un corp `standard` jos, un rând-accesoriu «Cuscino imbottito» (L × 70 × P, țesătură bouclé):
   perna NU se taie din placă, nu are cant, nu are preț în catalog (se comandă la tapițer) și nu schimbă piesele corpului, închiderea, găurirea sau
   devizul. `cfg.cushionH` (40–200 mm, D-292) schimbă numai grosimea pernei; fără el e 70. În 3D e o cutie fără rând de piesă (`kind:"m"`, rol `cuscino`, ca aparatele din nișe), așezată PE corp: de la H la H + 70.

   PE UN RAFT DE ȘEZUT (D-264): `cfg.cushionY` = cota de sus a raftului pe care stă perna, în mm de la pardoseală, pentru o bancă ce face parte dintr-un corp ÎNALT
   (nișă cu bancă, rafturi la cote absolute). Perna ia lățimea și adâncimea raftului (`seat`), așezat între laterale; fără raft la acea cotă = avertisment `noshelf`.
   Fără `cushionY` totul e ca înainte (corp jos, L × P).

   Un corp care nu e potrivit (alt tip decât `standard`, suspendat, cu pantă, mai înalt de `MAX_H`) NU primește pernă: avertisment, nu cotă mutată.
   `T` (grosimea, 70 mm) și `MAX_H` (600 mm = «jos») sunt convenții de proiectare (`est`), nu din sursă; grosimea e cea cerută de Liviu pentru Setul 6. */
(function (root) {
"use strict";

var T = 70;          // mm, grosimea perinei (convenție, est)
var T_MIN = 40, T_MAX = 200;   // mm, limitele pentru `cfg.cushionH` (D-292: salteaua patului de zi din clipul EP06, est)
function thick(cfg) { var v = +(cfg && cfg.cushionH); return v >= T_MIN && v <= T_MAX ? Math.round(v) : T; }
var MAX_H = 600;     // mm, un corp mai înalt nu mai e «bancă»

function on(cfg) { var v = cfg && cfg.cushion; return v === 1 || v === true || v === "1"; }

/* null = se poate; altfel motivul pentru care perna nu se pune: "type" | "hang" | "slope" | "high" */
function seatOn(cfg) { return on(cfg) && +cfg.cushionY > 0; }

function check(cfg) {
  if (!on(cfg)) return null;
  if (seatOn(cfg)) {   /* pe raft de șezut: corpul poate fi înalt; contează doar tipul, suspendarea și panta */
    if ((cfg.type || "standard") !== "standard") return "type";
    if (cfg.hang) return "hang";
    if (cfg.topProfile) return "slope";
    return null;
  }
  if ((cfg.type || "standard") !== "standard") return "type";
  if (cfg.hang) return "hang";
  if (cfg.topProfile) return "slope";
  if (!(+cfg.H > 0) || +cfg.H > MAX_H) return "high";
  return null;
}

/* rândul de distinctă: L × T × P; `sp` e grosimea. Întoarce null dacă perna nu se pune sau cotele lipsesc. */
function row(cfg, mat) {
  if (!on(cfg) || check(cfg) || !(+cfg.L > 0) || !(+cfg.P > 0)) return null;
  return { elemento: "Cuscino imbottito", lung: Math.round(+cfg.L), larg: Math.round(+cfg.P), sp: thick(cfg), pz: 1, bordo: "", mat: mat, role: "accessorio", est: 1 };
}

/* cutia 3D, în coordonatele locale ale corpului (x: lățime, y: înălțime de la pardoseală, z: adâncime) */
function box(cfg) {
  if (!on(cfg) || check(cfg) || !(+cfg.L > 0) || !(+cfg.P > 0)) return null;
  return { x0: 0, x1: +cfg.L, y0: +cfg.H, y1: +cfg.H + thick(cfg), z0: 0, z1: +cfg.P, kind: "m", role: "cuscino", pk: 9100 };
}

/* raftul de șezut: cutia `ripiano` a cărei față de sus e la `cushionY` (±1,5 mm), cea mai lată dacă sunt mai multe; null dacă nu există */
function seat(cfg, boxes) {
  if (!seatOn(cfg)) return null;
  var y = +cfg.cushionY, best = null;
  (boxes || []).forEach(function (b) {
    if (b.kind !== "p" || b.role !== "ripiano") return;
    if (Math.abs(b.y1 - y) > 1.5) return;
    if (!best || (b.x1 - b.x0) > (best.x1 - best.x0)) best = b;
  });
  return best;
}
/* { row, box } pe raftul de șezut; null dacă nu se pune (verifică `check` și `seat` înainte) */
function onSeat(cfg, mat, boxes) {
  var s = seat(cfg, boxes); if (!s) return null;
  var L = s.x1 - s.x0, P = s.z1 - s.z0;
  return { row: { elemento: "Cuscino imbottito", lung: Math.round(L), larg: Math.round(P), sp: thick(cfg), pz: 1, bordo: "", mat: mat, role: "accessorio", est: 1 },
           box: { x0: s.x0, x1: s.x1, y0: s.y1, y1: s.y1 + thick(cfg), z0: s.z0, z1: s.z1, kind: "m", role: "cuscino", pk: 9100 } };
}

root.EBCushion = { T: T, T_MIN: T_MIN, T_MAX: T_MAX, thick: thick, MAX_H: MAX_H, on: on, seatOn: seatOn, check: check, row: row, box: box, seat: seat, onSeat: onSeat };
})(typeof globalThis !== "undefined" ? globalThis : this);
