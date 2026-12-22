/* ebanist-media.js — perete media: televizor pe perete și șemineu pe bioetanol într-o nișă, logică PURĂ (D-265).
   ---------------------------------------------------------------------
   Fără DOM, fără stare. Se aplică după ce corpul e construit (`buildModule`), pe cutiile 3D și pe rândurile lui; nu mută nicio cotă și nu atinge piesele
   corpului, închiderea, găurirea sau devizul de panouri. Fără câmpurile de mai jos corpul e cel de dinainte (hash în test).

     cfg.tv (32…86, inch pe diagonală) + cfg.tvY (mm de la fața de jos a corpului, implicit 600)     televizor 16:9 prins pe fața corpului, centrat
     cfg.fireplace = 1 + cfg.fireW (600…2000, implicit 1300) + cfg.fireH (200…600, implicit 330)     nișă cu șemineu pe bioetanol, centrată, la baza corpului

   Panoul de travertin din jur NU e cod nou: e un corp `standard` cu fronturi la cote absolute (D-56), ca «H03a Travertine panel» din hol; nișa e golul lăsat
   între fronturi, iar aici se pune ce e ÎN nișă (căptușeala de bronz și arzătorul). Toate sunt rânduri-accesoriu (se cumpără, nu se taie din placă) + cutii
   3D fără rând de piesă. Cotele sunt convenții de proiectare luate din imaginea de referință a setului, NU dintr-o broșură: `est` + `verificat:false`.
   Televizorul e DECOR de proiectare (ecranul de pe perete), nu un articol de mobilier; arzătorul și rama de nișă se confruntă cu aparatul real înainte de
   comandă (distanțe de siguranță la căldură, ventilație, aviz: nu le calculează aplicația). Un corp care nu poate purta detaliul NU îl primește:
   avertisment cu motivul, nicio cotă mutată. */
(function (root) {
"use strict";

var D = {
  tv: { min: 32, max: 86, ar: [16, 9], thick: 45, gap: 15, y: 600, margin: 60, est: true, verificat: false },
  fire: { w: 1300, h: 330, minW: 600, maxW: 2000, minH: 200, maxH: 600, burnerH: 110, burnerD: 150, burnerMargin: 150, burnerMax: 1100, liner: 3, est: true, verificat: false }
};

function int(v) { var n = +v; return isFinite(n) ? Math.round(n) : 0; }
function r1(v) { return Math.round(v * 10) / 10; }
function flag(v) { return v === 1 || v === true || v === "1"; }

/* gabaritul corpului din cutiile lui: x0..x1 (lățime), y0..y1 (de la fața de jos), planul din față al fronturilor (sau al panourilor), fața dinăuntru a spatelui */
function extent(boxes) {
  var p = (boxes || []).filter(function (b) { return b.kind === "p" || b.kind === "f"; });
  if (!p.length) return null;
  var e = { x0: 1e9, x1: -1e9, y0: 1e9, y1: -1e9, zF: -1e9, zFr0: 1e9, zB: null, yFloor: null };
  p.forEach(function (b) {
    e.x0 = Math.min(e.x0, b.x0); e.x1 = Math.max(e.x1, b.x1); e.y0 = Math.min(e.y0, b.y0); e.y1 = Math.max(e.y1, b.y1); e.zF = Math.max(e.zF, b.z1);
    if (b.kind === "f") e.zFr0 = Math.min(e.zFr0, b.z0);
  });
  var back = (boxes || []).filter(function (b) { return b.kind === "p" && b.role === "schienale"; })[0];
  e.zB = back ? back.z1 : null;
  /* fața de sus a panoului de jos al corpului (fundul nișei); fără el, fața de jos a corpului */
  var base = (boxes || []).filter(function (b) { return b.kind === "p" && (b.role === "base" || b.role === "base_cielo"); }).sort(function (a, b) { return a.y0 - b.y0; })[0];
  e.yFloor = base ? base.y1 : e.y0;
  if (e.zFr0 === 1e9) e.zFr0 = null;
  return e;
}

/* ---------------------------- televizor ---------------------------- */
function tvOn(cfg) { return !!cfg && int(cfg.tv) > 0; }
function tvDims(inch) { var d = inch * 25.4, k = Math.sqrt(D.tv.ar[0] * D.tv.ar[0] + D.tv.ar[1] * D.tv.ar[1]); return { w: r1(d * D.tv.ar[0] / k), h: r1(d * D.tv.ar[1] / k) }; }
function tvY(cfg) { var v = +cfg.tvY; return v > 0 ? v : D.tv.y; }

/* { rows, boxes, warn } | null. warn: "range" (diagonală sau cotă în afara limitelor / ecranul nu încape) | "overlap" (peste nișa șemineului) | "nofront" */
function tv(cfg, boxes) {
  if (!tvOn(cfg)) return null;
  var n = int(cfg.tv);
  if (n < D.tv.min || n > D.tv.max) return { rows: [], boxes: [], warn: "range" };
  var E = extent(boxes);
  if (!E) return { rows: [], boxes: [], warn: "nofront" };
  var d = tvDims(n), cx = (E.x0 + E.x1) / 2, y0 = E.y0 + tvY(cfg), y1 = y0 + d.h, x0 = cx - d.w / 2, x1 = cx + d.w / 2;
  if (x0 < E.x0 + D.tv.margin || x1 > E.x1 - D.tv.margin || y1 > E.y1 - D.tv.margin) return { rows: [], boxes: [], warn: "range" };
  if (flag(cfg.fireplace) && y0 < E.y0 + fireH(cfg) + 50) return { rows: [], boxes: [], warn: "overlap" };
  var z0 = r1(E.zF + D.tv.gap), z1 = r1(z0 + D.tv.thick), out = [
    { x0: r1(x0), x1: r1(x1), y0: r1(y0), y1: r1(y1), z0: z0, z1: r1(z1 - 1), kind: "m", role: "tv", pk: 9400 },
    { x0: r1(x0 + 8), x1: r1(x1 - 8), y0: r1(y0 + 8), y1: r1(y1 - 8), z0: r1(z1 - 1), z1: z1, kind: "m", role: "tv", pk: 9401 }];
  return { rows: [{ elemento: "Televisore a muro", lung: d.w, larg: d.h, sp: D.tv.thick, pz: 1, bordo: "", role: "accessorio", est: 1 }], boxes: out, warn: null };
}

/* ---------------------------- șemineu pe bioetanol ---------------------------- */
function fireOn(cfg) { return !!cfg && flag(cfg.fireplace); }
function fireW(cfg) { var v = +cfg.fireW; return v > 0 ? v : D.fire.w; }
function fireH(cfg) { var v = +cfg.fireH; return v > 0 ? v : D.fire.h; }

/* { rows, boxes, warn } | null. warn: "range" | "noback" | "blocked" (un front acoperă nișa) | "shallow" (adâncimea liberă < arzător + 30) */
function fireplace(cfg, boxes) {
  if (!fireOn(cfg)) return null;
  var w = fireW(cfg), h = fireH(cfg);
  if (w < D.fire.minW || w > D.fire.maxW || h < D.fire.minH || h > D.fire.maxH) return { rows: [], boxes: [], warn: "range" };
  var E = extent(boxes);
  if (!E || E.zB == null) return { rows: [], boxes: [], warn: "noback" };
  var cx = (E.x0 + E.x1) / 2, x0 = cx - w / 2, x1 = cx + w / 2, y0 = E.y0, yf = E.yFloor, y1 = E.y0 + h, zB = E.zB, zF = E.zFr0 != null ? E.zFr0 : E.zF, dep = zF - zB;
  if (x0 < E.x0 || x1 > E.x1 || y1 > E.y1 || !(y1 - yf > 2 * D.fire.liner + D.fire.burnerH + 40)) return { rows: [], boxes: [], warn: "range" };
  /* niche = gol între fronturi: un front sau un panou care intră în ea nu se mută, nișa nu se desenează */
  var hit = (boxes || []).some(function (b) {
    if (b.kind !== "f" && !(b.kind === "p" && b.role !== "schienale" && b.role !== "fianco" && b.role !== "base" && b.role !== "cielo" && b.role !== "base_cielo")) return false;
    return b.x0 < x1 - 0.01 && b.x1 > x0 + 0.01 && b.y0 < y1 - 0.01 && b.y1 > y0 + 0.01;
  });
  if (hit) return { rows: [], boxes: [], warn: "blocked" };
  if (dep < D.fire.burnerD + 30) return { rows: [], boxes: [], warn: "shallow" };
  var t = D.fire.liner, bw = Math.min(D.fire.burnerMax, w - 2 * D.fire.burnerMargin), bx0 = cx - bw / 2, bx1 = cx + bw / 2, bz1 = zF - 20, bz0 = bz1 - D.fire.burnerD, by1 = yf + t + D.fire.burnerH;
  var out = [
    { x0: r1(x0), x1: r1(x1), y0: r1(yf), y1: r1(yf + t), z0: r1(zB), z1: r1(zF), kind: "m", role: "camino", pk: 9410 },             /* fund */
    { x0: r1(x0), x1: r1(x1), y0: r1(y1 - t), y1: r1(y1), z0: r1(zB), z1: r1(zF), kind: "m", role: "camino", pk: 9411 },             /* tavan */
    { x0: r1(x0), x1: r1(x1), y0: r1(yf + t), y1: r1(y1 - t), z0: r1(zB), z1: r1(zB + t), kind: "m", role: "camino", pk: 9412 },     /* spate */
    { x0: r1(bx0), x1: r1(bx1), y0: r1(yf + t), y1: r1(by1), z0: r1(bz0), z1: r1(bz1), kind: "m", role: "camino", pk: 9413 },       /* arzător */
    { x0: r1(bx0 + 40), x1: r1(bx1 - 40), y0: r1(by1), y1: r1(by1 + 60), z0: r1(bz0 + 40), z1: r1(bz1 - 40), kind: "m", role: "fiamma", pk: 9414 }];
  var rows = [
    { elemento: "Caminetto a bioetanolo", lung: r1(bw), larg: D.fire.burnerD, sp: D.fire.burnerH, pz: 1, bordo: "", role: "accessorio", est: 1 },
    { elemento: "Rivestimento nicchia camino", lung: r1(w), larg: r1(y1 - yf - 2 * t), sp: t, pz: 1, bordo: "", role: "accessorio", est: 1 },
    { elemento: "Rivestimento nicchia camino", lung: r1(w), larg: r1(dep), sp: t, pz: 2, bordo: "", role: "accessorio", est: 1 }];
  return { rows: rows, boxes: out, warn: null };
}

/* ---------------------------- rost întunecat sub blat ---------------------------- */
/* cfg.reveal (10…40 mm): bandă întunecată pe marginea de sus a fronturilor celei mai de sus rânduri, ca în clip (blatul de piatră pare ridicat peste corp). Fără rând, doar 3D. */
function reveal(cfg, boxes) {
  var h = cfg ? +cfg.reveal : 0;
  if (!(h > 0)) return null;
  if (h < 10 || h > 40) return { boxes: [], warn: "range" };
  var fr = (boxes || []).filter(function (b) { return b.kind === "f" && (b.role === "cassetto_frontale" || b.role === "frontale"); });
  if (!fr.length) return { boxes: [], warn: "nofront" };
  var top = Math.max.apply(null, fr.map(function (b) { return b.y1; })), out = [], pk = 9420;
  fr.filter(function (b) { return Math.abs(b.y1 - top) < 1; }).forEach(function (b) {
    out.push({ x0: r1(b.x0), x1: r1(b.x1), y0: r1(top - h), y1: r1(top), z0: r1(b.z1), z1: r1(b.z1 + 0.6), kind: "m", role: "reveal", pk: pk++ });
  });
  return { boxes: out, warn: null };
}

root.EBMedia = { reveal: reveal, D: D, extent: extent, tvOn: tvOn, tvDims: tvDims, tv: tv, fireOn: fireOn, fireplace: fireplace };
})(typeof globalThis !== "undefined" ? globalThis : this);
