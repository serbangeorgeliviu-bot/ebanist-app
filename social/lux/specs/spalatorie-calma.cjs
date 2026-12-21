/* Set de lux 11 — SPĂLĂTORIE „Calma Materica”, din Set11_fisa.md (Drive: Ebanist-Seturi-Lux-2027/Set-11-Spalatorie).
 * Date, nu cod. Perete 4200 = L01 800 + L02 800 + L03 800 + B01 900 + B02 900; U01 1800 suspendat deasupra zonei de blat.
 * Egger: Walnut → Noce Lincoln, Sand-Greige → Beige sabbia (FLAT), Smoked Oak → Rovere Halifax tabacco (FLUTED).
 * Nu intră: mașina de spălat și uscătorul (aparate), chiuveta, travertinul (blat: cuarț 20 mm stand-in), bara de uscare, LED-ul de soclu. */
const NUC = "egger_h1714_st19_18", SAND = "egger_u156_st9_18", OAK = "egger_h1181_st37_18";
module.exports = function () {
  const D = { type: "standard", matBody: NUC, matFront: SAND, matBack: NUC, tram: 0, drawers: 0, doors: 0, shelves: 0, back: 1, hang: 0, plinth: 0, support: "zoccolo", handles: "push", shelfType: "mobile", edgeSeal: "wet" };
  const col = (n, extra, from) => ({ cfg: Object.assign({ name: n, L: 800, H: 2600, P: 600, plinth: 100, matFront: SAND }, extra), at: { wall: "w1", from } });
  const dr = { drawerSys: "legrabox", drawerDist: "uguali", hwSel: { pushd: "blum_tipon_lbx_70" } };
  return {
    id: "spalatorie-calma", names: { ro: "Spălătorie — Calma Materica", it: "Lavanderia — Calma Materica", en: "Laundry room — Calma Materica" },
    name: "Laundry Calma Materica",
    survey: { walls: [{ id: "w1", len: 4200, angle: 90, bow: null }, { id: "w2", len: 3200, angle: 90, bow: null }, { id: "w3", len: 4200, angle: 90, bow: null }, { id: "w4", len: 3200, angle: 90, bow: null }], heights: [2800, 2800, 2800, 2800], obstacles: [] },
    settings: { matBody: NUC, matFront: SAND, matBack: NUC },
    floorTone: 12822137,
    defaults: D,
    bodies: [
      col("L01 Broom cabinet", { doors: 2, shelves: 3 }, 0),
      col("L02 Appliance niche", { doors: 1, shelves: 2 }, 800),
      col("L03 Laundry baskets", Object.assign({ doors: 2, shelves: 2, hang: 1, drawers: 2 }, dr), 1600),
      { cfg: Object.assign({ name: "B01 Basket folding", L: 900, H: 750, P: 600, plinth: 100, drawers: 2, flute: 1, matFront: OAK }, dr), at: { wall: "w1", from: 2400 } },
      { cfg: { name: "B02 Under sink", L: 900, H: 750, P: 600, plinth: 100, doors: 2, shelves: 1, flute: 1, matFront: OAK }, at: { wall: "w1", from: 3300 } },
      { cfg: { name: "U01 Upper", L: 1800, H: 700, P: 360, support: "sospeso", doors: 4, shelves: 2, led: "top", ledSw: "hidden" }, at: { wall: "w1", from: 2400, lift: 1500 } }
    ],
    worktops: [{ name: "Folding worktop", mods: ["B01 Basket folding", "B02 Under sink"], mat: "blat_quartz_20" }]
  };
};
