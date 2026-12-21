/* Set de lux 12 — LOUNGE TERASĂ „Calma Materica”, din Set12_fisa.md (Drive: Ebanist-Seturi-Lux-2027/Set-12-Lounge-Terasa).
 * Date, nu cod. Perete 4800 = T01 1100 + T02 1100 + S01 1000 + S02 1000 + P01 600; R01 raft flotant 2200 deasupra bufetului.
 * Egger: Walnut → Noce Lincoln, Sand-Greige → Beige sabbia, Smoked Oak → Rovere Halifax tabacco (FLUTED).
 * Aproximări: capacele rabatabile S01/S02 = ușă plină (stand-in); perna = `cushion` (D-261); jardiniera P01 = corp deschis (travertin/drenaj nu intră);
 * blatul bufetului: cuarț 20 mm stand-in. Nu intră: ușile glisante de sticlă (arhitectură), tapițeria, LED-ul de soclu. */
const NUC = "egger_h1714_st19_18", SAND = "egger_u156_st9_18", OAK = "egger_h1181_st37_18";
module.exports = function () {
  const D = { type: "standard", matBody: NUC, matFront: OAK, matBack: NUC, tram: 0, drawers: 0, doors: 0, shelves: 0, back: 1, hang: 0, plinth: 0, support: "zoccolo", handles: "push", shelfType: "mobile", edgeSeal: "wet" };
  const dr = { drawerSys: "legrabox", drawerDist: "uguali", hwSel: { pushd: "blum_tipon_lbx_70" } };
  const at = (from, lift) => ({ wall: "w1", from, lift });
  return {
    id: "terasa-calma", names: { ro: "Lounge terasă — Calma Materica", it: "Lounge terrazza — Calma Materica", en: "Terrace lounge — Calma Materica" },
    name: "Terrace Calma Materica",
    survey: { walls: [{ id: "w1", len: 4800, angle: 90, bow: null }, { id: "w2", len: 3500, angle: 90, bow: null }, { id: "w3", len: 4800, angle: 90, bow: null }, { id: "w4", len: 3500, angle: 90, bow: null }], heights: [2800, 2800, 2800, 2800], obstacles: [] },
    settings: { matBody: NUC, matFront: OAK, matBack: NUC },
    floorTone: 12822137,
    defaults: D,
    bodies: [
      { cfg: Object.assign({ name: "T01 Sideboard 1", L: 1100, H: 650, P: 600, plinth: 100, doors: 2, drawers: 2, led: "top", ledSw: "hidden" }, dr), at: at(0) },
      { cfg: Object.assign({ name: "T02 Sideboard 2", L: 1100, H: 650, P: 600, plinth: 100, doors: 2, drawers: 1 }, dr), at: at(1100) },
      { cfg: { name: "S01 Bench 1", L: 1000, H: 450, P: 650, plinth: 100, doors: 1, shelves: 0, cushion: 1 }, at: at(2200) },
      { cfg: { name: "S02 Bench 2", L: 1000, H: 450, P: 650, plinth: 100, doors: 1, shelves: 0, cushion: 1 }, at: at(3200) },
      { cfg: { name: "P01 Planter", L: 600, H: 900, P: 600, plinth: 100, shelves: 0, matFront: SAND }, at: at(4200) },
      { cfg: { name: "R01 Floating shelf", L: 2200, H: 60, P: 320, support: "sospeso", matBody: NUC, matFront: NUC, led: "top", ledSw: "hidden" }, at: at(0, 1500) }
    ],
    worktops: [{ name: "Sideboard worktop", mods: ["T01 Sideboard 1", "T02 Sideboard 2"], mat: "blat_quartz_20" }]
  };
};
