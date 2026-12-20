/* Set de lux 1 — LIVING / MEDIA WALL „Calma Materica”. ATENȚIE: Set01_fisa.md nu există în Drive; setul e construit din imaginea hero (Shot A) și fișa de specificații lipită de Liviu
 * (6200 × 2700 × 480/360), nu dintr-un tabel de module. Descompunere proprie, de verificat când apare fișa:
 * perete 6200 = bibliotecă 850 + coloană 800 + zona TV 2900 (3 corpuri joase 967/967/966 + 3 corpuri superioare cu uși) + coloană 800 + bibliotecă 850.
 * Adâncime bază 520 (push-to-open, TIP-ON ≥ 520), biblioteci/coloane 360, superioare 360. Canelurile = flute (D-227). Blat travertin: cuarț 20 mm stand-in, în 3 bucăți.
 * Nu intră: televizorul, șemineul, nișa, LED-ul de soclu. Egger: Walnut → Noce Lincoln, Sand-Greige → Beige sabbia, Smoked Oak → Rovere Halifax tabacco. */
const NUC = "egger_h1714_st19_18", SAND = "egger_u156_st9_18", OAK = "egger_h1181_st37_18";
module.exports = function () {
  const D = { type: "standard", matBody: NUC, matFront: SAND, matBack: NUC, tram: 0, drawers: 0, doors: 0, shelves: 0, back: 1, hang: 0, plinth: 0, support: "zoccolo", handles: "push", shelfType: "mobile", edgeSeal: null };
  const dr = { drawerSys: "legrabox", drawerDist: "uguali", hwSel: { pushd: "blum_tipon_lbx_70" } };
  const tall = (n, L, extra, from) => ({ cfg: Object.assign({ name: n, L, H: 2700, P: 360, plinth: 100 }, extra), at: { wall: "w1", from } });
  const low = (n, L, from) => ({ cfg: Object.assign({ name: n, L, H: 540, P: 520, support: "sospeso", drawers: 2, flute: 1, matFront: OAK, top: "plin" }, dr), at: { wall: "w1", from, lift: 150 } });
  const up = (n, L, from) => ({ cfg: { name: n, L, H: 450, P: 360, support: "sospeso", doors: 2, shelves: 1, flute: 1, matFront: OAK }, at: { wall: "w1", from, lift: 2200 } });
  return {
    id: "living-calma", names: { ro: "Living — Calma Materica", it: "Soggiorno — Calma Materica", en: "Living room — Calma Materica" },
    name: "Living Calma Materica",
    survey: { walls: [{ id: "w1", len: 6200, angle: 90, bow: null }, { id: "w2", len: 5000, angle: 90, bow: null }, { id: "w3", len: 6200, angle: 90, bow: null }, { id: "w4", len: 5000, angle: 90, bow: null }], heights: [2800, 2800, 2800, 2800], obstacles: [] },
    settings: { matBody: NUC, matFront: SAND, matBack: NUC },
    floorTone: 12822137,
    defaults: D,
    bodies: [
      tall("L01 Bibliotecă stânga", 850, { shelves: 4, matFront: OAK }, 0),
      tall("L02 Coloană stânga", 800, { doors: 2, shelves: 4, matFront: SAND }, 850),
      low("L03 Bază 1", 967, 1650), low("L04 Bază 2", 967, 2617), low("L05 Bază 3", 966, 3584),
      up("L06 Superior 1", 967, 1650), up("L07 Superior 2", 967, 2617), up("L08 Superior 3", 966, 3584),
      tall("L09 Coloană dreapta", 800, { doors: 2, shelves: 4, matFront: SAND }, 4550),
      tall("L10 Bibliotecă dreapta", 850, { shelves: 4, matFront: OAK }, 5350)
    ],
    worktops: [
      { name: "Blat 1", mods: ["L03 Bază 1"], mat: "blat_quartz_20" },
      { name: "Blat 2", mods: ["L04 Bază 2"], mat: "blat_quartz_20" },
      { name: "Blat 3", mods: ["L05 Bază 3"], mat: "blat_quartz_20" }
    ]
  };
};
