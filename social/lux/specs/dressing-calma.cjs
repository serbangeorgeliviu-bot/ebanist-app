/* Set de lux 3 — WALK-IN CLOSET „Calma Materica” (Vila Riviera 2027), din Set03_fisa.md (Drive: Ebanist-Seturi-Lux-2027/Set-03-Walk-in-Closet).
 * Date, nu cod (SC.build din tools/showcase/inpage.js). Corespondențe de material (decoruri Egger din catalog):
 *   Deep American Walnut → Noce Lincoln (carcasă) · Sand-Greige → Beige sabbia (FLAT) · Smoked Oak → Rovere Halifax tabacco (FLUTED)
 *   Warm Black Bronze → Metallo spazzolato bronzo (rame vitrine). Canelurile = lamele aplicate: în aplicație front plin (nu intră în distinctă).
 * Nu intră: blatul de travertin de 45 mm al insulei (aici planul de sus al corpului), panoul oglindă 900×2400, sticla, LED-ul în soclu. */
const NUC = "egger_h1714_st19_18", SAND = "egger_u156_st9_18", OAK = "egger_h1181_st37_18", BRONZ = "egger_f528_st20_18";
module.exports = function () {
  const D = { type: "standard", matBody: NUC, matFront: SAND, matBack: NUC, tram: 0, drawers: 0, doors: 0, shelves: 0, back: 1, hang: 0, plinth: 0, support: "zoccolo", handles: "push", shelfType: "mobile", edgeSeal: null };
  const W = { H: 2600, P: 600, L: 800, plinth: 100 };
  const wall = (n, extra, from) => ({ cfg: Object.assign({ name: n }, W, extra), at: { wall: "w1", from } });
  return {
    id: "dressing-calma", names: { ro: "Walk-in closet — Calma Materica", it: "Cabina armadio — Calma Materica", en: "Walk-in closet — Calma Materica" },
    name: "Dressing Calma Materica",
    survey: { walls: [{ id: "w1", len: 4800, angle: 90, bow: null }, { id: "w2", len: 3800, angle: 90, bow: null }, { id: "w3", len: 4800, angle: 90, bow: null }, { id: "w4", len: 3800, angle: 90, bow: null }], heights: [2700, 2700, 2700, 2700], obstacles: [] },
    settings: { matBody: NUC, matFront: SAND, matBack: NUC },
    floorTone: 12822137,
    defaults: D,
    bodies: [
      /* peretele de 6 module × 800 (fișa: C01–C06) */
      wall("C01 Dulap flat", { doors: 2, shelves: 5, hang: 0, matFront: SAND }, 0),
      wall("C02 Dulap canelat", { doors: 2, shelves: 4, matFront: OAK }, 800),
      wall("C03 Vitrină", { doors: 2, front: "vetro", shelves: 3, led: "top", ledSw: "hidden", matFront: BRONZ }, 1600),
      wall("C04 Bijuterii", { doors: 2, shelves: 3, drawers: 3, drawerSys: "legrabox", drawerDist: "uguali", matFront: OAK }, 2400),
      wall("C05 Umerașe", { doors: 2, hang: 1, shelves: 2, matFront: OAK }, 3200),
      wall("C06 Pantaloni", { doors: 2, shelves: 4, drawers: 2, drawerSys: "legrabox", drawerDist: "uguali", matFront: OAK }, 4000),
      /* zona de pantofi 1200 × 2700 × 380: două module deschise de 600 (poliță înclinată nu există în aplicație → rafturi drepte) */
      { cfg: { name: "S1 Pantofi 1", L: 600, H: 2600, P: 380, plinth: 100, shelves: 9, shelfTilt: 15, matFront: OAK }, at: { wall: "w3", from: 0 } },
      { cfg: { name: "S2 Pantofi 2", L: 600, H: 2600, P: 380, plinth: 100, shelves: 9, shelfTilt: 15, matFront: OAK }, at: { wall: "w3", from: 600 } },
      /* insula: 2 × 900 × 650 (735 + soclu retras 120), push-to-open: adâncime ≥ 520 */
      { cfg: { name: "I01 Insulă sertare", L: 900, H: 855, P: 650, plinth: 120, drawers: 3, drawerSys: "legrabox", drawerDist: "uguali", hwSel: { pushd: "blum_tipon_lbx_70" }, top: "plin", matFront: OAK }, at: { wall: "w1", from: 1500, off: 1500 } },
      { cfg: { name: "I02 Insulă bijuterii", L: 900, H: 855, P: 650, plinth: 120, drawers: 3, drawerSys: "legrabox", drawerDist: "uguali", hwSel: { pushd: "blum_tipon_lbx_70" }, top: "plin", matFront: OAK }, at: { wall: "w1", from: 2400, off: 1500 } }
    ],
    worktops: []
  };
};
