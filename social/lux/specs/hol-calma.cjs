/* Set de lux 8 — HOL DE INTRARE / MUDROOM „Calma Materica”, din Set08_fisa.md (Drive: Ebanist-Seturi-Lux-2027/Set-08-Hol).
 * Date, nu cod. Perete 4200 = H01 1200 + H02 600 + H03 1200 + H04 1200. Egger: Walnut → Noce Lincoln, Sand-Greige → Beige sabbia, Smoked Oak → Rovere Halifax tabacco.
 * Interpretări (fișa nu dă cote interne): H01 = ușile de sus + 2 sertare jos, nișa băncii nu e modelată (pernă bouclé non-carcasă);
 * H03 = consolă suspendată cu 2 sertare (la +800) + nișă chei deschisă deasupra; H02 = panou oglindă (ușă oglindă 600×2700×360).
 * Nu intră: blatul travertin mitrat, perna, oglinda 6 mm, cârligele, LED-ul de soclu. Canelurile = flute pe front (D-227). */
const NUC = "egger_h1714_st19_18", SAND = "egger_u156_st9_18", OAK = "egger_h1181_st37_18";
module.exports = function () {
  const D = { type: "standard", matBody: NUC, matFront: SAND, matBack: NUC, tram: 0, drawers: 0, doors: 0, shelves: 0, back: 1, hang: 0, plinth: 0, support: "zoccolo", handles: "push", shelfType: "fisso", edgeSeal: null };
  const at = (from, lift) => ({ wall: "w1", from, lift });
  return {
    id: "hol-calma", names: { ro: "Hol de intrare — Calma Materica", it: "Ingresso — Calma Materica", en: "Entrance hall — Calma Materica" },
    name: "Hol Calma Materica",
    survey: { walls: [{ id: "w1", len: 4200, angle: 90, bow: null }, { id: "w2", len: 3000, angle: 90, bow: null }, { id: "w3", len: 4200, angle: 90, bow: null }, { id: "w4", len: 3000, angle: 90, bow: null }], heights: [2800, 2800, 2800, 2800], obstacles: [] },
    settings: { matBody: NUC, matFront: SAND, matBack: NUC },
    floorTone: 12822137,
    defaults: D,
    bodies: [
      { cfg: { name: "H01 Bancă + dulap", L: 1200, H: 2700, P: 520, plinth: 100, doors: 2, shelves: 2, drawers: 2, drawerSys: "legrabox", drawerDist: "uguali", hwSel: { pushd: "blum_tipon_lbx_70" }, flute: 1, fluteW: 4, fluteP: 22, matFront: OAK, led: "top", ledSw: "hidden" }, at: at(0) },
      { cfg: { name: "H02 Panou oglindă", L: 600, H: 2700, P: 360, plinth: 100, doors: 1, shelves: 0, mirror: 1 }, at: at(1200) },
      { cfg: { name: "H03 Consolă", L: 1200, H: 450, P: 520, support: "sospeso", drawers: 2, drawerSys: "legrabox", drawerDist: "uguali", hwSel: { pushd: "blum_tipon_lbx_70" }, flute: 1, fluteW: 4, fluteP: 22, matFront: OAK, top: "plin", edgeSeal: null }, at: at(1800, 800) },
      { cfg: { name: "H03b Nișă chei", L: 1200, H: 1100, P: 360, support: "sospeso", shelves: 1, led: "top", ledSw: "hidden" }, at: at(1800, 1400) },
      { cfg: { name: "H04 Dulap haine + pantofi", L: 1200, H: 2700, P: 600, plinth: 100, doors: 2, shelves: 3, hang: 1, drawers: 2, drawerSys: "legrabox", drawerDist: "uguali", flute: 0, matFront: SAND }, at: at(3000) }
    ],
    worktops: []
  };
};
