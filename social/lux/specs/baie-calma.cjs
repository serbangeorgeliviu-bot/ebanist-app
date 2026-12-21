/* Set de lux 7 — BAIE MATRIMONIALĂ „Calma Materica”, din Set07_fisa.md (Drive: Ebanist-Seturi-Lux-2027/Set-07-Baie).
 * Date, nu cod. Corespondențe Egger: Walnut → Noce Lincoln (carcasă) · Sand-Greige → Beige sabbia (coloana FLAT) · Smoked Oak → Rovere Halifax tabacco (mască FLUTED).
 * Mască dublă = 3 × 800 suspendate la +280, adâncime 540 (≥ 520, TIP-ON), canelurile = flute pe ușă plină/sertar (D-227) + cant sigilat (D-201).
 * Dulap oglindă = 3 × 800 × 850 × 180 cu `mirror` (D-202), LED sus. Coloană = 600 × 2400 × 400, soclu 100.
 * Nu intră: blatul travertin 45 mm mitrat, lavoarele, bateriile, placarea de perete, nișa. Cotele sifonului nu intră (nu există lavoar în model). */
const NUC = "egger_h1714_st19_18", SAND = "egger_u156_st9_18", OAK = "egger_h1181_st37_18";
module.exports = function () {
  const D = { type: "standard", matBody: NUC, matFront: SAND, matBack: NUC, tram: 0, drawers: 0, doors: 0, shelves: 0, back: 1, hang: 0, plinth: 0, support: "sospeso", handles: "push", shelfType: "fisso", edgeSeal: "wet" };
  const vanity = (n, from) => ({ cfg: { name: n, L: 800, H: 540, P: 540, drawers: 2, drawerSys: "legrabox", drawerDist: "uguali", hwSel: { pushd: "blum_tipon_lbx_70" }, flute: 1, matFront: OAK, top: "plin" }, at: { wall: "w1", from, lift: 280 } });
  const mirror = (n, from) => ({ cfg: { name: n, L: 800, H: 850, P: 180, doors: 1, shelves: 2, mirror: 1, led: "top", ledSw: "door" }, at: { wall: "w1", from, lift: 1200 } });
  return {
    id: "baie-calma", names: { ro: "Baie matrimonială — Calma Materica", it: "Bagno padronale — Calma Materica", en: "Master bathroom — Calma Materica" },
    name: "Bathroom Calma Materica",
    survey: { walls: [{ id: "w1", len: 3400, angle: 90, bow: null }, { id: "w2", len: 3000, angle: 90, bow: null }, { id: "w3", len: 3400, angle: 90, bow: null }, { id: "w4", len: 3000, angle: 90, bow: null }], heights: [2700, 2700, 2700, 2700], obstacles: [] },
    settings: { matBody: NUC, matFront: SAND, matBack: NUC },
    floorTone: 12822137,
    defaults: D,
    bodies: [
      vanity("B01 Mască stânga", 0), vanity("B02 Mască centru", 800), vanity("B03 Mască dreapta", 1600),
      mirror("M01 Oglindă 1", 0), mirror("M02 Oglindă 2", 800), mirror("M03 Oglindă 3", 1600),
      { cfg: { name: "L01 Column lenjerie", L: 600, H: 2400, P: 400, support: "zoccolo", plinth: 100, doors: 2, shelves: 4, shelfType: "mobile", matFront: SAND }, at: { wall: "w1", from: 2700 } }
    ],
    worktops: []
  };
};
