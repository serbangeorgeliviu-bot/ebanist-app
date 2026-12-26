/* Set de lux 10 — BAR ȘI CAMERĂ DE VINURI „Calma Materica”, din Set10_fisa.md (Drive: Ebanist-Seturi-Lux-2027/Set-10-Bar-Vinuri).
 * Date, nu cod. Perete 4200 = W01 800 + B01 866 + B02 867 + B03 867 + W02 800; insulă bar 2600 × 1050 × 700 cu blat cu waterfall (D-259) și surplus.
 * Vitrinele W01/W02: front vetro + portsticlă (D-257). Egger: Walnut → Noce Lincoln, Sand-Greige → Beige sabbia, Smoked Oak → Rovere Halifax tabacco, bronz → F528.
 * Nu intră: răcitoarele de vin și frigiderul (aparate), sticla fumurie riflată a ușilor, travertinul de 50 mm (blat: cuarț 20 mm ca stand-in), scaunele, LED-ul de soclu. */
const NUC = "egger_h1714_st19_18", SAND = "egger_u156_st9_18", OAK = "egger_h1181_st37_18", BRONZ = "egger_f528_st20_18";
module.exports = function () {
  const D = { type: "standard", matBody: NUC, matFront: SAND, matBack: NUC, tram: 0, drawers: 0, doors: 0, shelves: 0, back: 1, hang: 0, plinth: 0, support: "zoccolo", handles: "push", shelfType: "mobile", edgeSeal: null };
  const base = { H: 2700, P: 600, plinth: 100 };
  const w = (n, L, extra, from) => ({ cfg: Object.assign({ name: n, L }, base, extra), at: { wall: "w1", from } });
  const wine = { doors: 1, front: "vetro", matFront: BRONZ, wineCols: 7, wineRows: 10, shelves: 0, led: "top", ledSw: "hidden" };
  const dr = { drawerSys: "legrabox", drawerDist: "uguali", hwSel: { pushd: "blum_tipon_lbx_70" } };
  return {
    id: "bar-previz", names: { ro: "Bar și cameră de vinuri — Calma Materica", it: "Bar e cantina — Calma Materica", en: "Home bar and wine room — Calma Materica" },
    name: "Bar Calma Materica",
    survey: { walls: [{ id: "w1", len: 4200, angle: 90, bow: null }, { id: "w2", len: 4200, angle: 90, bow: null }, { id: "w3", len: 4200, angle: 90, bow: null }, { id: "w4", len: 4200, angle: 90, bow: null }], heights: [2800, 2800, 2800, 2800], obstacles: [] },
    settings: { matBody: NUC, matFront: SAND, matBack: NUC },
    floorTone: 12822137,
    defaults: D,
    bodies: [
      w("W01 Wine vitrine 1", 800, wine, 0),
      w("B01 Bar 1", 866, Object.assign({ doors: 2, shelves: 2, drawers: 2 }, dr), 800),
      w("B02 Bar fridge", 867, Object.assign({ doors: 2, shelves: 2, drawers: 1 }, dr), 1666),
      w("B03 Bar accessories", 867, Object.assign({ doors: 2, shelves: 2, drawers: 2, matFront: OAK }, dr), 2533),
      w("W02 Wine vitrine 2", 800, wine, 3400),
      { cfg: { name: "I01 Bar counter", L: 2600, H: 1050, P: 700, plinth: 120, drawers: 3, drawerSys: "legrabox", drawerDist: "uguali", hwSel: { pushd: "blum_tipon_lbx_70" }, top: "plin", matFront: OAK }, at: { wall: "w1", from: 800, off: 1800 } }
    ],
    worktops: [{ name: "Counter worktop", mods: ["I01 Bar counter"], mat: "blat_quartz_20", waterfall: "both", overhang: 300, wfLbl: { sx: "waterfall L", dx: "waterfall R" } }]
  };
};
