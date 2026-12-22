/* Set de lux 5 — SUFRAGERIE „Calma Materica”, identică cu clipul EP03 (D-274). Date, nu cod.
 * Perete 6100: margine 490 + vitrină 1000 + nișă 3120 (4 × bufet 780 suspendat) + vitrină 1000 + margine 490.
 * Vitrine: carcasă de nuc de 36 mm (ramele late din clip; piesa e groasă și în distinctă), 2 uși din profil de aluminiu cu sticlă între laterale, rafturi de sticlă, LED, sertar de nuc jos; în dreapta, jumătatea stângă jos: portsticlă festonată 5 × 5.
 * Bufet: stejar riflat, 3 coloane × 2 sertare cu gola + coloana a patra cu două uși inegale (1/3 + 2/3), blat și placă de perete din travertin, poliță lungă de nuc.
 * Masa: stejar 2300 × 1100, colțuri ușor rotunjite, picioare riflate Ø110. Scaunele, lustra și obiectele sunt DECOR (doar desen). */
const NUC = "egger_h1714_st19_18", NUC36 = "gen_noce_scuro_36", SAND = "egger_u156_st9_18", OAK = "egger_h1181_st37_18", TRAV = "blat_travertin_45";
module.exports = function () {
  const D = { type: "standard", matBody: NUC, matFront: OAK, matBack: NUC, tram: 0, drawers: 0, doors: 0, shelves: 0, back: 1, hang: 0, plinth: 0, support: "zoccolo", handles: "push", shelfType: "mobile", edgeSeal: null };
  const M = 490, VW = 1000, BW = 780, NX = M + VW;
  const VIT = { matBody: NUC36, matRipiano: NUC, L: VW, H: 2650, P: 500, plinth: 80, doors: 2, front: "vetro", aluFrame: 1, shelfMat: "vetro_chiaro_8", drawers: 1, drawerSys: "legrabox", drawerFH: 318, led: "top", ledSw: "hidden", matFront: NUC };
  const vit = (n, extra, from) => ({ cfg: Object.assign({ name: n }, VIT, extra), at: { wall: "w1", from } });
  const buf = (n, extra, from, w) => ({ cfg: Object.assign({ name: n, L: w || BW, H: 600, P: 500, support: "sospeso", flute: 1, fluteW: 4, fluteP: 22, top: "plin", ledRuns: [{ on: "under" }] }, extra), at: { wall: "w1", from, lift: 340 } });
  const dr = { drawers: 2, drawerSys: "legrabox", drawerDist: "uguali", handles: "gola", fluteDrawers: 1 };
  const DC = (id, t, c, x, y, z, o) => Object.assign({ id, t, c, x, y, z, r: 0, s: 1, on: y === 0 ? "floor" : "shelf", sn: 0 }, o || {});
  const CX = NX + 2 * BW;              /* axa nișei */
  const TT = 750, SB = 985, LS = 1740, TZ = 2240 + 550;
  const R0 = NX + 4 * BW;              /* stânga vitrinei din dreapta */
  const decor = [
    DC("c1", "chairwood", "stone", CX - 633, 0, 3450, { r: 180 }), DC("c2", "chairwood", "stone", CX, 0, 3450, { r: 180 }), DC("c3", "chairwood", "stone", CX + 626, 0, 3450, { r: 180 }),
    DC("c4", "chairwood", "stone", CX - 620, 0, 2130), DC("c5", "chairwood", "stone", CX + 53, 0, 2130), DC("c6", "chairwood", "stone", CX + 616, 0, 2130),
    DC("c7", "chairwood", "stone", CX - 1330, 0, TZ, { r: 90 }), DC("c8", "chairwood", "stone", CX + 1330, 0, TZ, { r: 270 }),
    DC("p1", "pendantshort", "ink", CX, 0, TZ),
    DC("t1", "branch", "cream", CX - 158, TT, TZ, { on: "top" }), DC("t2", "bowl", "sand", CX + 158, TT, TZ, { on: "top" }),
    /* perdele și pereți vitrați în lateral, ca în clip */
    DC("k1", "curtain", "cream", 245, 0, 330), DC("k2", "curtain", "cream", R0 + VW + 245, 0, 330),
    DC("g1", "glazing", "ink", 40, 0, 2200, { r: 90 }), DC("g2", "glazing", "ink", 6060, 0, 2200, { r: 270 }),
    /* polița lungă */
    DC("s1", "vase", "cream", CX - 1093, LS, 130), DC("s2", "books", "cream", CX - 835, LS, 130, { s: 0.7 }), DC("s3", "bowl", "sand", CX - 835, LS + 70, 130, { s: 0.55 }),
    DC("s4", "bowl", "cream", CX + 823, LS, 130, { s: 0.6 }), DC("s5", "ceramic", "cream", CX + 955, LS, 130, { s: 0.45 }), DC("s6", "vase", "stone", CX + 1105, LS, 130),
    /* pe blat */
    DC("b1", "ceramic", "sand", CX - 1190, SB, 200, { s: 1.4, on: "top" }), DC("b2", "vase", "cream", CX - 975, SB, 240, { s: 0.6, on: "top" }),
    DC("b3", "plates", "sand", CX + 830, SB, 260, { s: 0.6, on: "top" }), DC("b4", "branch", "cream", CX + 1125, SB, 220, { on: "top", s: 0.8 }),
    /* vitrina din dreapta: portsticlă în stânga jos (sticle pe cele 5 lise), sticlărie și ceramică */
    ...[0, 1, 2, 3, 4].map(i => DC("w" + i, "bottles", "ink", R0 + 262, 419 + i * 102 + 14, 325)),
    DC("r1", "books", "cream", R0 + 250, 1000, 300, { s: 0.75 }), DC("r2", "bowl", "stone", R0 + 250, 1075, 300, { s: 0.75 }),
    DC("r3", "wineglasses", "white", R0 + 180, 1249, 300), DC("r4", "bowl", "cream", R0 + 320, 1249, 270), DC("r5", "tumblers", "white", R0 + 750, 1249, 300),
    DC("r6", "wineglasses", "white", R0 + 750, 979, 300), DC("r7", "tumblers", "white", R0 + 640, 694, 320, { s: 0.9 }), DC("r8", "decanter", "white", R0 + 850, 694, 320),
    DC("r9", "decanter", "white", R0 + 650, 419, 320), DC("r10", "ceramic", "cream", R0 + 860, 419, 320), DC("r11", "wineglasses", "white", R0 + 750, 1524, 300), DC("r12", "ceramic", "stone", R0 + 300, 1524, 300),
    DC("r13", "plates", "white", R0 + 750, 1804, 300), DC("r14", "bowl", "cream", R0 + 300, 1804, 300),
    DC("r15", "bowl", "cream", R0 + 200, 2084, 300), DC("r16", "ceramic", "stone", R0 + 370, 2084, 270, { s: 0.8 }), DC("r17", "wineglasses", "white", R0 + 750, 2084, 300),
    DC("r18", "bowl", "cream", R0 + 260, 2364, 300), DC("r19", "wineglasses", "white", R0 + 760, 2364, 300),
    /* vitrina din stânga */
    DC("l1", "wineglasses", "white", M + 620, 1249, 300), DC("l2", "bowl", "cream", M + 750, 1524, 300), DC("l3", "plates", "white", M + 700, 979, 300),
    DC("l4", "books", "cream", M + 760, 1249, 300, { s: 0.75 }), DC("l5", "bowl", "cream", M + 700, 694, 300), DC("l6", "ceramic", "sand", M + 300, 694, 300),
    DC("l7", "decanter", "white", M + 280, 979, 300), DC("l8", "ceramic", "cream", M + 280, 419, 300), DC("l9", "bowl", "stone", M + 720, 419, 300),
    DC("l10", "ceramic", "sand", M + 280, 2084, 300), DC("l11", "wineglasses", "white", M + 700, 2084, 300), DC("l12", "bowl", "cream", M + 300, 1804, 300), DC("l13", "vase", "cream", M + 720, 1804, 300, { s: 0.8 })
  ];
  const SH = [690, 975, 1245, 1520, 1800, 2080, 2360];
  return {
    decor, demoDecor: true,
    id: "sufragerie-calma", names: { ro: "Sufragerie — Calma Materica", it: "Sala da pranzo — Calma Materica", en: "Dining room — Calma Materica" },
    name: "Dining Calma Materica",
    survey: { walls: [{ id: "w1", len: 6100, angle: 90, bow: null }, { id: "w2", len: 4200, angle: 90, bow: null }, { id: "w3", len: 6100, angle: 90, bow: null }, { id: "w4", len: 4200, angle: 90, bow: null }], heights: [2700, 2700, 2700, 2700], obstacles: [] },
    settings: { matBody: NUC, matFront: OAK, matBack: NUC },
    floorTone: 12822137,
    look: { floor: "herring", floorTone: "#b79f7c", wall: "#c9c0ae", ceil: "#e8e2d4", light: "day", led: 1.8, win: "left", vein: 2, flame: "anim", render: true, grade: "cine" },
    defaults: D,
    bodies: [
      vit("V01 Vitrine left", { shelves: SH.length, shelfAt: SH }, M),
      buf("B01 Sideboard 1", dr, NX), buf("B02 Sideboard 2", dr, NX + BW), buf("B03 Sideboard 3", dr, NX + 2 * BW),
      buf("B04 Sideboard door narrow", { doors: 1 }, NX + 3 * BW, 260), buf("B05 Sideboard door wide", { doors: 1 }, NX + 3 * BW + 260, BW - 260),
      vit("V02 Vitrine right", { shelves: 5, shelfAt: [1245, 1520, 1800, 2080, 2360], wineCols: 5, wineRows: 5, wineZone: "left", wineStyle: "scallop", wineShelfAt: [690, 975] }, R0),
      { cfg: { name: "S1 Walnut shelf", type: "blat", L: 4 * BW, P: 230, matBody: "blat_noce_40", matFront: "blat_noce_40", matBack: "blat_noce_40", bordo: "1L" }, at: { wall: "w1", from: NX, lift: 1700 } },
      { cfg: { name: "T1 Travertine top", type: "blat", L: 4 * BW, P: 460, matBody: TRAV, matFront: TRAV, matBack: TRAV }, at: { wall: "w1", from: NX, lift: 940 } },
      { cfg: { name: "T2 Travertine backsplash", type: "blat", L: 4 * BW, P: 45, matBody: TRAV, matFront: TRAV, matBack: TRAV, splash: { H: 385 } }, at: { wall: "w1", from: NX, lift: 985 } },
      { cfg: { name: "M1 Dining table", type: "tavolo", L: 2300, L2: 1100, H: 750, P: 1100, plinth: 0, back: 0, matBody: "blat_stejar_40", tableR: 60, legShape: "fluted", legD: 110 }, at: { wall: "w1", from: CX - 1150, off: 2240 } }
    ],
    worktops: []
  };
};
