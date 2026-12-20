/* ebanist-cushion.js — pernă tapițată pe o bancă (corp `standard` jos), logică PURĂ (D-261).
   ---------------------------------------------------------------------
   Fără DOM, fără stare. `cfg.cushion` = 1 adaugă, la un corp `standard` jos, un rând-accesoriu «Cuscino imbottito» (L × 70 × P, țesătură bouclé):
   perna NU se taie din placă, nu are cant, nu are preț în catalog (se comandă la tapițer) și nu schimbă piesele corpului, închiderea, găurirea sau
   devizul. În 3D e o cutie fără rând de piesă (`kind:"m"`, rol `cuscino`, ca aparatele din nișe), așezată PE corp: de la H la H + 70.

   Un corp care nu e potrivit (alt tip decât `standard`, suspendat, cu pantă, mai înalt de `MAX_H`) NU primește pernă: avertisment, nu cotă mutată.
   `T` (grosimea, 70 mm) și `MAX_H` (600 mm = «jos») sunt convenții de proiectare (`est`), nu din sursă; grosimea e cea cerută de Liviu pentru Setul 6. */
(function (root) {
"use strict";

var T = 70;          // mm, grosimea perinei (convenție, est)
var MAX_H = 600;     // mm, un corp mai înalt nu mai e «bancă»

function on(cfg) { var v = cfg && cfg.cushion; return v === 1 || v === true || v === "1"; }

/* null = se poate; altfel motivul pentru care perna nu se pune: "type" | "hang" | "slope" | "high" */
function check(cfg) {
  if (!on(cfg)) return null;
  if ((cfg.type || "standard") !== "standard") return "type";
  if (cfg.hang) return "hang";
  if (cfg.topProfile) return "slope";
  if (!(+cfg.H > 0) || +cfg.H > MAX_H) return "high";
  return null;
}

/* rândul de distinctă: L × T × P; `sp` e grosimea. Întoarce null dacă perna nu se pune sau cotele lipsesc. */
function row(cfg, mat) {
  if (!on(cfg) || check(cfg) || !(+cfg.L > 0) || !(+cfg.P > 0)) return null;
  return { elemento: "Cuscino imbottito", lung: Math.round(+cfg.L), larg: Math.round(+cfg.P), sp: T, pz: 1, bordo: "", mat: mat, role: "accessorio", est: 1 };
}

/* cutia 3D, în coordonatele locale ale corpului (x: lățime, y: înălțime de la pardoseală, z: adâncime) */
function box(cfg) {
  if (!on(cfg) || check(cfg) || !(+cfg.L > 0) || !(+cfg.P > 0)) return null;
  return { x0: 0, x1: +cfg.L, y0: +cfg.H, y1: +cfg.H + T, z0: 0, z1: +cfg.P, kind: "m", role: "cuscino", pk: 9100 };
}

root.EBCushion = { T: T, MAX_H: MAX_H, on: on, check: check, row: row, box: box };
})(typeof globalThis !== "undefined" ? globalThis : this);
