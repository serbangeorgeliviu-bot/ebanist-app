/* Set de lux 1 — LIVING / MEDIA WALL „Calma Materica”. Construit din cele 3 imagini hero primite de la Liviu (pereți media cu nișă de travertin, TV, șemineu),
 * NU dintr-un tabel de module: Set01_fisa.md nu există în Drive. Cotele sunt citite din proporțiile imaginii (calibrate pe 6200 × 2700) și sunt de verificat.
 * Perete 6200 = dulap 1000 + bibliotecă 700 + zona TV 2800 + bibliotecă 700 + dulap 1000.
 * Baza: 6 corpuri suspendate 1033/1033/1034 × 2, H 500, P 520, fronturi canelate nuc (flute), pe toată lungimea, deasupra blat travertin în 3 bucăți (cuarț 20 mm stand-in).
 * Pe blat: dulapuri înalte (jos H 1650 ușă plată sand-greige + sus H 420, 2 uși), biblioteci deschise nuc cu LED și 5 compartimente (4 rafturi), adâncime 360.
 * Nu intră: televizorul, șemineul pe bioetanol, rama și placarea de travertin, LED-ul de soclu. Egger: nuc → Noce Lincoln, Sand-Greige → Beige sabbia. */
const NUC = "egger_h1714_st19_18", SAND = "egger_u156_st9_18";
module.exports = function () {
  const D = { type: "standard", matBody: NUC, matFront: SAND, matBack: NUC, tram: 0, drawers: 0, doors: 0, shelves: 0, back: 1, hang: 0, plinth: 0, support: "zoccolo", handles: "push", shelfType: "mobile", edgeSeal: null };
  const dr = { drawerSys: "legrabox", drawerDist: "uguali", hwSel: { pushd: "blum_tipon_lbx_70" } };
  const TOP = 625; /* baza 100 + 500 + blat 25 */
  const low = (n, L, from) => ({ cfg: Object.assign({ name: n, L, H: 500, P: 520, support: "sospeso", drawers: 2, flute: 1, matFront: NUC, top: "plin" }, dr), at: { wall: "w1", from, lift: 100 } });
  const lowD = (n, L, from) => ({ cfg: { name: n, L, H: 1650, P: 360, support: "sospeso", doors: 2, shelves: 3, matFront: SAND }, at: { wall: "w1", from, lift: TOP } });
  const upD = (n, L, from) => ({ cfg: { name: n, L, H: 420, P: 360, support: "sospeso", doors: 2, shelves: 0, matFront: SAND }, at: { wall: "w1", from, lift: TOP + 1650 } });
  const lib = (n, from) => ({ cfg: { name: n, L: 700, H: 2070, P: 360, support: "sospeso", shelves: 4, led: "top", ledSw: "hidden", matFront: NUC }, at: { wall: "w1", from, lift: TOP } });
  return {
    id: "living-calma", names: { ro: "Living — Calma Materica", it: "Soggiorno — Calma Materica", en: "Living room — Calma Materica" },
    name: "Living Calma Materica",
    survey: { walls: [{ id: "w1", len: 6200, angle: 90, bow: null }, { id: "w2", len: 5000, angle: 90, bow: null }, { id: "w3", len: 6200, angle: 90, bow: null }, { id: "w4", len: 5000, angle: 90, bow: null }], heights: [2800, 2800, 2800, 2800], obstacles: [] },
    settings: { matBody: NUC, matFront: SAND, matBack: NUC },
    floorTone: 12822137,
    defaults: D,
    bodies: [
      low("B01 Bază 1", 1033, 0), low("B02 Bază 2", 1033, 1033), low("B03 Bază 3", 1034, 2066),
      low("B04 Bază 4", 1033, 3100), low("B05 Bază 5", 1033, 4133), low("B06 Bază 6", 1034, 5166),
      lowD("D01 Dulap stânga", 1000, 0), upD("D02 Dulap stânga sus", 1000, 0),
      lib("L01 Bibliotecă stânga", 1000),
      lib("L02 Bibliotecă dreapta", 4500),
      lowD("D03 Dulap dreapta", 1000, 5200), upD("D04 Dulap dreapta sus", 1000, 5200)
    ],
    worktops: [
      { name: "Worktop 1", mods: ["B01 Bază 1", "B02 Bază 2"], mat: "blat_quartz_20" },
      { name: "Worktop 2", mods: ["B03 Bază 3", "B04 Bază 4"], mat: "blat_quartz_20" },
      { name: "Worktop 3", mods: ["B05 Bază 5", "B06 Bază 6"], mat: "blat_quartz_20" }
    ]
  };
};
