/* Set de lux 5 — SUFRAGERIE „Calma Materica”, din Set05_fisa.md (Drive: Ebanist-Seturi-Lux-2027/Set-05-Sufragerie).
 * Date, nu cod. Perete 4800 = vitrină 800 + 4 × bufet 800 (suspendat) + vitrină 800; masa 2600 × 1100 × 750.
 * Nu intră: picioarele cilindrice riflate ale mesei,
 * scaunele (8), blatul de travertin 45 mm. */
const NUC = "egger_h1714_st19_18", SAND = "egger_u156_st9_18", OAK = "egger_h1181_st37_18", BRONZ = "egger_f528_st20_18";
module.exports = function () {
  const D = { type: "standard", matBody: NUC, matFront: OAK, matBack: NUC, tram: 0, drawers: 0, doors: 0, shelves: 0, back: 1, hang: 0, plinth: 0, support: "zoccolo", handles: "push", shelfType: "mobile", edgeSeal: null };
  const vit = (n, from) => ({ cfg: { name: n, L: 800, H: 2700, P: 420, plinth: 100, doors: 2, front: "vetro", shelves: 4, shelfMat: "vetro_chiaro_8", shelfType: "mobile", drawers: 1, drawerSys: "legrabox", led: "top", ledSw: "hidden", matFront: BRONZ }, at: { wall: "w1", from } });
  const buf = (n, extra, from) => ({ cfg: Object.assign({ name: n, L: 800, H: 650, P: 520, support: "sospeso", flute: 1 }, extra), at: { wall: "w1", from, lift: 150 } });
  const dr = { drawers: 2, drawerSys: "legrabox", drawerDist: "uguali", hwSel: { pushd: "blum_tipon_lbx_70" }, top: "plin" };
  return {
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
      { cfg: { name: "M1 Dining table", type: "tavolo", L: 2600, L2: 1100, H: 750, P: 1100, plinth: 0, back: 0, matBody: OAK, tableR: 150, legShape: "fluted", legD: 90 }, at: { wall: "w1", from: 1100, off: 1800 } }
    ],
    worktops: []
  };
};
