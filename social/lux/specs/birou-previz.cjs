/* D-292: camera veche a biroului (4,8 × 4,0 m), păstrată numai pentru planul casei și traseul vizitei (house-plan.json); camera din aplicație e birou-calma (identică cu clipul EP06).
 * Set de lux 6 — BIROU ȘI BIBLIOTECĂ „Calma Materica”, din Set06_fisa.md (Drive: Ebanist-Seturi-Lux-2027/Set-06-Birou-Biblioteca).
 * Date, nu cod. Perete 4800 = O01 900 + O02 1400 (zona biroului) + O03 900 + O04 800 + O05 800.
 * Aproximări (fișa nu e fezabilă literal): (1) module O01/O03 au zona de sus la 360 mm și baza la 520 — aici adâncime unică 520;
 * (2) biroul din fișă are 2200 mm, dar golul dintre O01 și O03 e 1400 mm → biroul e 1400 mm, cu piedestal; blatul de travertin + nuc și rozeta de cabluri
 * (în aplicație: trecere Ø60); (3) banca de lectură (O05) fără pernă. */
const NUC = "egger_h1714_st19_18", SAND = "egger_u156_st9_18", OAK = "egger_h1181_st37_18";
module.exports = function () {
  const D = { type: "standard", matBody: NUC, matFront: SAND, matBack: NUC, tram: 0, drawers: 0, doors: 0, shelves: 0, back: 1, hang: 0, plinth: 0, support: "zoccolo", handles: "push", shelfType: "mobile", edgeSeal: null };
  const col = (n, L, extra, from) => ({ cfg: Object.assign({ name: n, L, H: 2700, P: 520, plinth: 100 }, extra), at: { wall: "w1", from } });
  return {
    id: "birou-previz", names: { ro: "Birou și bibliotecă — Calma Materica", it: "Studio e libreria — Calma Materica", en: "Home office and library — Calma Materica" },
    name: "Desk Calma Materica",
    survey: { walls: [{ id: "w1", len: 4800, angle: 90, bow: null }, { id: "w2", len: 4000, angle: 90, bow: null }, { id: "w3", len: 4800, angle: 90, bow: null }, { id: "w4", len: 4000, angle: 90, bow: null }], heights: [2700, 2700, 2700, 2700], obstacles: [] },
    settings: { matBody: NUC, matFront: SAND, matBack: NUC },
    floorTone: 12822137,
    defaults: D,
    bodies: [
      col("O01 Bookcase 1", 900, { doors: 2, drawers: 2, drawerSys: "legrabox", drawerDist: "uguali", hwSel: { pushd: "blum_tipon_lbx_70" }, shelves: 4, led: "top", ledSw: "hidden", matFront: SAND }, 0),
      { cfg: { name: "O02 Desk upper unit", L: 1400, H: 700, P: 360, support: "sospeso", doors: 3, shelves: 1, led: "top", ledSw: "hidden", matFront: SAND }, at: { wall: "w1", from: 900, lift: 2000 } },
      { cfg: { name: "O02 Desk", type: "scrivania", L: 1400, L2: 800, H: 750, P: 800, plinth: 0, back: 0, matBody: NUC, matFront: OAK, deskPed: "dx", deskPedW: 520, deskPedDr: 3, deskCable: 1 }, at: { wall: "w1", from: 900 } },
      col("O03 Bookcase 2", 900, { doors: 2, drawers: 2, drawerSys: "legrabox", drawerDist: "uguali", hwSel: { pushd: "blum_tipon_lbx_70" }, shelves: 4, led: "top", ledSw: "hidden", matFront: SAND }, 2300),
      col("O04 Cabinet", 800, { doors: 2, drawers: 2, drawerSys: "legrabox", drawerDist: "uguali", shelves: 2, matFront: SAND }, 3200),
      col("O05 Reading bench", 800, { doors: 2, drawers: 1, drawerSys: "legrabox", shelves: 2, matFront: OAK }, 4000)
    ],
    worktops: []
  };
};
