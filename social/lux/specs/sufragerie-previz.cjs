/* Varianta veche a sufrageriei (4800 × 4200), păstrată NUMAI pentru planul și turul de previzualizare al vilei (social/house). Sufrageria reală a episodului 3 e sufragerie-calma.cjs (D-274). */
/* Set de lux 5 — SUFRAGERIE „Calma Materica”, din Set05_fisa.md (Drive: Ebanist-Seturi-Lux-2027/Set-05-Sufragerie).
 * Date, nu cod. Perete 4800 = vitrină 800 + 4 × bufet 800 (suspendat) + vitrină 800; masa 2600 × 1100 × 750.
 * Masa: blat stejar masiv 40 mm (blat_stejar_40), colțuri R150, picioare cilindrice riflate Ø90 (D-260, în model). Scaunele (8), lustra liniară și obiectele
 * din vitrine/pe bufet sunt DECOR (D-269/D-271): doar desen. Nu intră: blatul de travertin 45 mm (nu e în clip). */
const NUC = "egger_h1714_st19_18", SAND = "egger_u156_st9_18", OAK = "egger_h1181_st37_18", BRONZ = "egger_f528_st20_18";
module.exports = function () {
  const D = { type: "standard", matBody: NUC, matFront: OAK, matBack: NUC, tram: 0, drawers: 0, doors: 0, shelves: 0, back: 1, hang: 0, plinth: 0, support: "zoccolo", handles: "push", shelfType: "mobile", edgeSeal: null };
  const vit = (n, from) => ({ cfg: { name: n, L: 800, H: 2700, P: 420, plinth: 100, doors: 2, front: "vetro", shelves: 4, shelfMat: "vetro_chiaro_8", shelfType: "mobile", drawers: 1, drawerSys: "legrabox", led: "top", ledSw: "hidden", matFront: BRONZ, frameW: 45 }, at: { wall: "w1", from } });
  const buf = (n, extra, from) => ({ cfg: Object.assign({ name: n, L: 800, H: 650, P: 520, support: "sospeso", flute: 1, fluteW: 4, fluteP: 22, fluteDrawers: 1 }, extra), at: { wall: "w1", from, lift: 150 } });
  const dr = { drawers: 2, drawerSys: "legrabox", drawerDist: "uguali", hwSel: { pushd: "blum_tipon_lbx_70" }, top: "plin" };
  /* D-271: decorul din clipurile A–C (Metaprompt-Gemini-EP03-Dining): 8 scaune de in nisipiu, vază joasă și bol pe masă, lustră liniară deasupra, obiecte rare în vitrine și pe bufet. Doar desen. */
  const DC = (id, t, c, x, y, z, o) => Object.assign({ id, t, c, x, y, z, r: 0, s: 1, on: y === 0 ? "floor" : "shelf", sn: 1 }, o || {});
  const TT = 750, SB = 800, SV = [784.4, 1259.8, 1735.2, 2210.6];
  const decor = [
    /* scaune: 3 pe fiecare latură lungă, câte unul la capete (față spre masă; masa x 1100–3700, z 1800–2900) */
    DC("c1", "chair", "sand", 1700, 0, 1610), DC("c2", "chair", "sand", 2400, 0, 1610), DC("c3", "chair", "sand", 3100, 0, 1610),
    DC("c4", "chair", "sand", 1700, 0, 3090, { r: 180 }), DC("c5", "chair", "sand", 2400, 0, 3090, { r: 180 }), DC("c6", "chair", "sand", 3100, 0, 3090, { r: 180 }),
    DC("c7", "chair", "sand", 910, 0, 2350, { r: 90 }), DC("c8", "chair", "sand", 3890, 0, 2350, { r: 270 }),
    DC("p1", "pendant", "bronze", 2400, 0, 2350),
    DC("t1", "vase", "cream", 2150, TT, 2350, { on: "top", sn: 0, s: 0.8 }), DC("t2", "bowl", "sand", 2700, TT, 2350, { on: "top", sn: 0 }),
    /* vitrine: câteva obiecte ceramice și sticlărie, rar */
    DC("v1", "ceramic", "sand", 250, SV[0], 210), DC("v2", "vase", "stone", 560, SV[1], 210, { s: 0.8 }), DC("v3", "bowl", "cream", 300, SV[2], 210), DC("v4", "ceramic", "stone", 600, SV[3], 210),
    DC("v5", "vase", "sand", 4250, SV[0], 210, { s: 0.8 }), DC("v6", "ceramic", "cream", 4550, SV[1], 210), DC("v7", "ceramic", "stone", 4300, SV[2], 210), DC("v8", "bowl", "sand", 4600, SV[3], 210),
    /* pe bufet: două obiecte ceramice */
    DC("s1", "ceramic", "sand", 1250, SB, 260, { on: "top", sn: 0 }), DC("s2", "vase", "stone", 2000, SB, 260, { on: "top", sn: 0, s: 1.1 })
  ];
  return {
    decor, demoDecor: true,
    id: "sufragerie-calma", names: { ro: "Sufragerie — Calma Materica", it: "Sala da pranzo — Calma Materica", en: "Dining room — Calma Materica" },
    name: "Dining Calma Materica",
    survey: { walls: [{ id: "w1", len: 4800, angle: 90, bow: null }, { id: "w2", len: 4200, angle: 90, bow: null }, { id: "w3", len: 4800, angle: 90, bow: null }, { id: "w4", len: 4200, angle: 90, bow: null }], heights: [2700, 2700, 2700, 2700], obstacles: [] },
    settings: { matBody: NUC, matFront: OAK, matBack: NUC },
    floorTone: 12822137,
    defaults: D,
    bodies: [
      vit("V01 Vitrine left", 0),
      buf("B01 Sideboard 1", dr, 800), buf("B02 Sideboard 2", dr, 1600), buf("B03 Sideboard 3", dr, 2400),
      buf("B04 Wine sideboard", { doors: 1, shelves: 0, wineCols: 5, wineRows: 3, top: "plin" }, 3200),
      vit("V02 Vitrine right", 4000),
      { cfg: { name: "M1 Dining table", type: "tavolo", L: 2600, L2: 1100, H: 750, P: 1100, plinth: 0, back: 0, matBody: "blat_stejar_40", tableR: 150, legShape: "fluted", legD: 90 }, at: { wall: "w1", from: 1100, off: 1800 } }
    ],
    worktops: []
  };
};
