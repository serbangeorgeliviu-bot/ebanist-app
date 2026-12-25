/* Set de lux 6 — BIROU ȘI BIBLIOTECĂ „Calma Materica”, identic cu clipul EP06 (D-292). Date, nu cod.
 * Cadru master ShotA + clipul de 30 s: bibliotecă de nuc 5 × 830 pe 3 niveluri cu benzi LED verticale, 10 uși sand-greige sus cu scobituri de bronz, blat de travertin
 * pe corpuri joase rigate; în stânga, retur de corpuri joase cu blat de travertin, pe care stă blatul biroului (travertin + nuc), cu piedestal rigat cu colțuri rotunde
 * (sertarul de sus cu caiete și penar); în dreapta, pat de zi cu spătar și tăblie de nuc, saltea bouclé și două sertare.
 * Scaunul, lampa, tava, cărțile, vasele, perna, perdeaua, vitrajul și șina de lumină sunt DECOR (doar desen). Cotele sunt estimate de pe cadre (`verificat:false`).
 * Camera: perete din spate 4420, adâncime 6000; x de la peretele stâng, z de la peretele din spate. */
const NUC = "gen_noce_scuro_18", SAND = "gen_sand_greige_18", TRAV = "blat_travertin_45", NUC40 = "blat_noce_40", PLINTH = "egger_h1714_st19_18";
module.exports = function () {
  const D = { type: "standard", matBody: NUC, matFront: NUC, matBack: NUC, tram: 0, drawers: 0, doors: 0, shelves: 0, back: 1, hang: 0, plinth: 0, support: "zoccolo", handles: "push", shelfType: "fisso", matZoccolo: PLINTH, drawerSys: "legrabox", golaC: 30, golaH: 30 };
  const W = 4420, ZW = 6000, LW = 830;
  const FL = { flute: 1, fluteW: 8, fluteP: 24 };
  const five = fn => [0, 1, 2, 3, 4].map(fn);
  /* biblioteca de pe peretele din spate: jos corpuri rigate, deasupra blatului nișele de nuc, sus ușile sand */
  /* colțurile: B01 are o singură ușă, în dreapta returului (stânga e oarbă, acoperită de retur); B05 stă în spatele patului de zi, fără uși (orb) */
  const base = five(i => ({ cfg: Object.assign({ name: "B0" + (i + 1) + " Library base", L: LW, H: 705, P: 460, plinth: 55, doors: i === 0 || i === 4 ? 0 : 2, shelves: 1, top: "traverse" }, i === 0 ? { fronts: [{ x: 545, y: 58, w: 283, h: 626, hinge: "right" }] } : {}, FL), at: { wall: "w1", from: LW * i } }));
  const open = five(i => ({ cfg: { name: "N0" + (i + 1) + " Bookcase", L: LW, H: 1310, P: 320, support: "sospeso", shelves: 2, ledRuns: [{ on: "left" }, { on: "right" }] }, at: { wall: "w1", from: LW * i, lift: 750 } }));
  const upper = five(i => ({ cfg: { name: "U0" + (i + 1) + " Upper", L: LW, H: 620, P: 310, support: "sospeso", doors: 2, shelves: 1, matBody: SAND, matFront: SAND, matBack: SAND, handles: "maniglia", pullLow: 1, hwSel: { man: "gen_edgerec200_bronze" } }, at: { wall: "w1", from: LW * i, lift: 2060 } }));
  /* returul din stânga (peretele w4: `from` crește spre peretele din spate) */
  const ret = (n, L, z0, extra) => ({ cfg: Object.assign({ name: n, L, H: 635, P: 500, plinth: 55, top: "traverse" }, extra), at: { wall: "w4", from: ZW - z0 - L } });
  const left = [
    ret("R01 Return doors", 1205, 490, Object.assign({ doors: 2, shelves: 1 }, FL)),
    ret("R02 Return doors", 1205, 1695, Object.assign({ doors: 2, shelves: 1 }, FL)),
    ret("R03 Under desk", 1250, 2900, { doors: 2, shelves: 1 }),
    ret("R04 Return drawers", 1200, 4150, Object.assign({ drawers: 2, drawerDist: "uguali", handles: "gola", fluteDrawers: 1 }, FL))
  ];
  /* biroul: blat de nuc 40 + travertin 45, cu piedestalul din dreapta */
  const desk = [
    { cfg: { name: "S01 Desk walnut", type: "blat", L: 2100, P: 850, matBody: NUC40, matFront: NUC40, matBack: NUC40 }, at: { wall: "w1", from: 0, off: 2520, lift: 680 } },
    { cfg: { name: "S02 Desk travertine", type: "blat", L: 2100, P: 850, matBody: TRAV, matFront: TRAV, matBack: TRAV }, at: { wall: "w1", from: 0, off: 2520, lift: 720 } },
    { cfg: Object.assign({ name: "P01 Desk pedestal", L: 460, H: 680, P: 600, plinth: 40, top: "plin", postR: 30, drawerSys: "legno", woodSlide: "haf_ball", drwInsert: "desk", fluteDrawers: 1,
      drawerBlocks: [{ col: 1, yStart: 58, yEnd: 662, heights: [150, 450] }] }, FL), at: { wall: "w1", from: 1610, off: 2720 } }
  ];
  /* patul de zi (peretele w2 = dreapta: `from` = distanța de la peretele din spate) */
  const bed = [
    { cfg: { name: "D01 Daybed drawers", L: 2750, H: 420, P: 760, plinth: 60, shelves: 0, top: "plin", cushion: 1, cushionH: 140, ledRuns: [{ on: "plinth" }],
      partitions: [{ type: "setto", x: 1366, yStart: 78, yEnd: 402 }], drawerBlocks: [{ col: 1, yStart: 78, yEnd: 402, n: 1 }, { col: 2, yStart: 78, yEnd: 402, n: 1 }] }, at: { wall: "w2", from: 532, off: 230 } },
    { cfg: { name: "D02 Daybed back", type: "blat", L: 2786, P: 36, matBody: "gen_noce_scuro_36", matFront: "gen_noce_scuro_36", matBack: "gen_noce_scuro_36", splash: { H: 760 } }, at: { wall: "w2", from: 496, off: 194 } },
    { cfg: { name: "D03 Daybed head", type: "blat", L: 766, P: 36, matBody: "gen_noce_scuro_36", matFront: "gen_noce_scuro_36", matBack: "gen_noce_scuro_36", splash: { H: 780 } }, at: { wall: "w1", from: 3420, off: 495 } }
  ];
  /* ---------------- decor (doar desen) ---------------- */
  const DC = (id, t, x, y, z, o) => Object.assign({ id, t, c: "white", x, y, z, r: 0, s: 1, on: y === 0 ? "floor" : "shelf", sn: 0 }, o || {});
  const Y1 = 768, Y2 = 1199, Y3 = 1630, BX = i => LW * i;
  const decor = [];
  let k = 0;
  const put = (t, x, y, z, o) => decor.push(DC("d" + (++k), t, x, y, z, o));
  const row = (x, y, s) => put("bookrow", x, y, 170, { c: "cream", s: s || 0.95 });
  const stack = (x, y, s) => put("books", x, y, 175, { c: "cream", s: s || 0.9 });
  /* sus */
  row(BX(0) + 200, Y3); stack(BX(0) + 590, Y3); put("vase", BX(0) + 590, Y3 + 90, 175, { c: "walnut", s: 0.55 });
  row(BX(1) + 200, Y3); stack(BX(1) + 580, Y3); put("bowl", BX(1) + 580, Y3 + 90, 175, { c: "sand", s: 0.9 });
  row(BX(2) + 200, Y3); stack(BX(2) + 590, Y3);
  row(BX(3) + 200, Y3); row(BX(3) + 610, Y3, 0.9); put("ceramic", BX(3) + 450, Y3, 175, { c: "stone", s: 0.55 });
  stack(BX(4) + 250, Y3); row(BX(4) + 610, Y3, 0.9);
  /* mijloc */
  row(BX(0) + 200, Y2); stack(BX(0) + 580, Y2); put("vase", BX(0) + 580, Y2 + 90, 175, { c: "cream", s: 0.6 });
  stack(BX(1) + 250, Y2); put("bowl", BX(1) + 260, Y2 + 90, 175, { c: "bronze", s: 0.6 }); row(BX(1) + 640, Y2, 0.9);
  row(BX(2) + 180, Y2, 0.9); put("bowl", BX(2) + 440, Y2, 175, { c: "sand", s: 0.85 }); row(BX(2) + 640, Y2, 0.9);
  row(BX(3) + 180, Y2, 0.9); put("vase", BX(3) + 400, Y2, 175, { c: "cream", s: 0.55 }); row(BX(3) + 610, Y2);
  row(BX(4) + 170, Y2, 0.9); stack(BX(4) + 580, Y2); put("vase", BX(4) + 580, Y2 + 90, 175, { c: "charcoal", s: 0.55 });
  /* jos (pe fundul nișei) */
  stack(BX(0) + 420, Y1, 1.1);
  row(BX(1) + 200, Y1); stack(BX(1) + 580, Y1); put("bowl", BX(1) + 580, Y1 + 90, 175, { c: "stone", s: 0.7 });
  row(BX(2) + 200, Y1); stack(BX(2) + 590, Y1); put("ceramic", BX(2) + 590, Y1 + 90, 175, { c: "walnut", s: 0.45 });
  put("olive", BX(3) + 440, Y1, 180, { c: "cream", s: 0.8 });
  stack(BX(4) + 300, Y1, 1.1);
  /* biroul */
  put("tasklamp", 420, 765, 3000, { c: "bronze", on: "top" });
  put("desktray", 760, 765, 3200, { c: "stone", on: "top" });
  put("books", 1830, 765, 3170, { c: "cream", s: 1.05, on: "top" });
  put("swivelchair", 1080, 0, 2300, { c: "cream", r: 8 });
  /* patul de zi, perdeaua, vitrajul, șina de lumină */
  put("cushion", 3760, 560, 640, { c: "olive", s: 1.12, on: "top" });
  put("curtain", 4320, 0, 200, { c: "cream" });
  put("glazing", 4395, 0, 1750, { c: "ink", r: 270 });
  put("glazing", 4395, 0, 4180, { c: "ink", r: 270 });
  put("lighttrack", 2200, 0, 2200, { c: "ink" });
  return {
    decor, demoDecor: true,
    id: "birou-calma", names: { ro: "Birou și bibliotecă — Calma Materica", it: "Studio e libreria — Calma Materica", en: "Home office and library — Calma Materica" },
    name: "Office Calma Materica",
    survey: { walls: [{ id: "w1", len: W, angle: 90, bow: null }, { id: "w2", len: ZW, angle: 90, bow: null }, { id: "w3", len: W, angle: 90, bow: null }, { id: "w4", len: ZW, angle: 90, bow: null }], heights: [2700, 2700, 2700, 2700], obstacles: [] },
    settings: { matBody: NUC, matFront: NUC, matBack: NUC },
    floorTone: 12822137,
    look: { floor: "herring", floorTone: "#d8bd95", wall: "#e3ded4", ceil: "#ece8df", light: "day", led: 0.7, win: "right", vein: 0.8, flame: "still", render: true, grade: "cine" },
    defaults: D,
    bodies: [].concat(base, open, upper, left, desk, bed),
    worktops: [
      { name: "Library ledge", mods: base.map(b => b.cfg.name), mat: TRAV, ovF: 15 },
      { name: "Return top", mods: left.map(b => b.cfg.name), mat: TRAV, ovF: 20 }
    ]
  };
};
