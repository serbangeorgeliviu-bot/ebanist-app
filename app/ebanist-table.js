/* ebanist-table.js — masă cu colțuri rotunjite și picioare cilindrice, geometrie PURĂ (D-260).
   ---------------------------------------------------------------------
   Fără DOM, fără stare. Se aplică numai tipului `tavolo` (D-52, D-119): blatul rămâne în distinctă o piesă DREPTUNGHIULARĂ L×P (planul de tăiere
   folosește dreptunghiul circumscris; rotunjirea se face după tăiere), iar raza și picioarele sunt cote în cfg:

     cfg.tableR    raza colțurilor blatului, mm (0 = colțuri drepte; cel mult jumătate din latura mică)
     cfg.legShape  "round" | "fluted" (picior cilindric, neted sau riflat); lipsă = piciorul pătrat de 70×70 de dinainte
     cfg.legD      diametrul piciorului, mm (implicit 70 = cât piciorul pătrat; 40–120). Piciorul stă în pătratul legD × legD, în aceleași poziții.

   Funcțiile dau poligoane în planul orizontal (x, z) pentru 3D (`pc`): blatul cu arce, piciorul cu 24 de laturi (neted) sau cu `FLUTES.n` caneluri.
   NIMIC din ce e aici nu atinge distinta de dinainte: fără câmpuri, `rOf` = 0 și `shapeOf` = "". Cotele marcate `est` sunt ESTIMĂRI de vizualizare
   (numărul și adâncimea canelurilor), nu cote de execuție. */
(function (root) {
"use strict";

var LEG_D = { def: 70, min: 40, max: 120 };      // mm; 70 = piciorul pătrat de dinainte
var FLUTES = { n: 16, depth: 0.07, est: true };  // caneluri pe circumferință (16); adâncimea = 7 % din diametru, ca să se vadă în Render (vizualizare)
var ARC_SEG = 10;                                 // segmente pe sfert de cerc, în poligonul 3D
var r1 = function (v) { return Math.round((+v) * 10) / 10; };

function num(v) { var n = typeof v === "string" ? parseFloat(v.replace(",", ".")) : +v; return isFinite(n) ? n : NaN; }

/* raza cerută, mm (0 = fără; câmp lipsă / nevalid / negativ = 0). Valoarea nu se rotunjește aici. */
function rOf(cfg) { var n = num(cfg && cfg.tableR); return n > 0 ? n : 0; }
/* "round" | "fluted" | "" (orice altceva = piciorul pătrat) */
function shapeOf(cfg) { var s = cfg && cfg.legShape; return s === "round" || s === "fluted" ? s : ""; }
/* diametrul, în limite; lipsă = 70. Fără formă nu contează. */
function legDOf(cfg) {
  var n = num(cfg && cfg.legD);
  if (!(n > 0)) return LEG_D.def;
  return Math.min(LEG_D.max, Math.max(LEG_D.min, n));
}
/* jumătate din latura mică: cel mai mare raza care mai lasă un blat (la maxim, capete semicirculare) */
function maxR(L, P) { return Math.min(L, P) / 2; }
/* cea mai mare rază la care piciorul rămâne SUB blat. Piciorul stă într-un pătrat g × g la `ins` de margini. Centrul colțului rotunjit e la (R, R).
   Pătrat: colțul lui exterior (ins, ins) trebuie să fie în arc; cilindru: cercul piciorului trebuie să încapă în cercul colțului. Peste `ins + g/2`
   (centrul piciorului dincolo de arc) nu mai există limită. */
function legMaxR(ins, g, round) {
  var k = Math.SQRT2 - 1;
  if (round) { var c = ins + g / 2; return (Math.SQRT2 * c - g / 2) / k; }
  return Math.SQRT2 * ins / k;
}
/* null dacă totul încape, altfel { k:"radius"|"legs", need/max, have } */
function fit(L, P, R, ins, g, round) {
  if (!(R > 0)) return null;
  var mx = maxR(L, P);
  if (R > mx + 1e-9) return { k: "radius", max: mx, have: R };
  var lm = legMaxR(ins, g, round);
  /* peste centrul piciorului arcul nu-l mai atinge */
  var c = round ? ins + g / 2 : ins;
  if (R > c && R > lm + 1e-9) return { k: "legs", max: lm, have: R };
  return null;
}

/* blatul cu colțuri rotunjite, în (x, z) de la colțul din stânga-spate; aceeași orientare ca dreptunghiul `[[x0,z0],[x1,z0],[x1,z1],[x0,z1]]` */
function topPoly(L, P, R) {
  var pts = [], i, a;
  var corners = [[L - R, R, -90], [L - R, P - R, 0], [R, P - R, 90], [R, R, 180]];
  corners.forEach(function (c) {
    for (i = 0; i <= ARC_SEG; i++) {
      a = (c[2] + 90 * i / ARC_SEG) * Math.PI / 180;
      pts.push([r1(c[0] + R * Math.cos(a)), r1(c[1] + R * Math.sin(a))]);
    }
  });
  return pts;
}
/* piciorul cilindric în (x, z): cerc de 24 de laturi, sau cerc cu `FLUTES.n` caneluri (adâncime `FLUTES.depth · d`) */
function legPoly(cx, cz, d, fluted) {
  var pts = [], n = fluted ? FLUTES.n * 8 : 24, i, th, rr;
  for (i = 0; i < n; i++) {
    th = 2 * Math.PI * i / n;
    rr = d / 2;
    if (fluted) rr -= FLUTES.depth * d * (0.5 + 0.5 * Math.cos(FLUTES.n * th));
    pts.push([r1(cx + rr * Math.cos(th)), r1(cz + rr * Math.sin(th))]);
  }
  return pts;
}

root.EBTable = {
  LEG_D: LEG_D, FLUTES: FLUTES, ARC_SEG: ARC_SEG,
  rOf: rOf, shapeOf: shapeOf, legDOf: legDOf, maxR: maxR, legMaxR: legMaxR, fit: fit, topPoly: topPoly, legPoly: legPoly
};
})(typeof globalThis !== "undefined" ? globalThis : this);
