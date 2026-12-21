/* Set de lux 4 — BUCĂTĂRIE CU INSULĂ „Calma Materica”, din Set04_fisa.md (Drive: Ebanist-Seturi-Lux-2027/Set-04-Bucatarie).
 * Date, nu cod. Perete 6 × 800 (K01–K06) + insulă 3 corpuri (1066 + 1067 + 1067). Corespondențe Egger: ca în dressing-calma.cjs.
 * Nu intră: blatul de travertin 50 mm cu laterale waterfall și consola de ședere, electrocasnice (frigider, cuptor, espressor, plită, hotă), chiuveta, scaunele. */
const NUC = "egger_h1714_st19_18", SAND = "egger_u156_st9_18", OAK = "egger_h1181_st37_18";
module.exports = function () {
  const D = { type: "standard", matBody: NUC, matFront: SAND, matBack: NUC, tram: 0, drawers: 0, doors: 0, shelves: 0, back: 1, hang: 0, plinth: 0, support: "zoccolo", handles: "push", shelfType: "mobile", edgeSeal: "wet" };
  const W = { H: 2600, P: 600, L: 800, plinth: 100 };
  const wall = (n, extra, from) => ({ cfg: Object.assign({ name: n }, W, extra), at: { wall: "w1", from } });
  const isl = (n, L, from) => ({ cfg: { name: n, L, H: 850, P: 600, plinth: 120, drawers: 2, drawerSys: "legrabox", drawerDist: "uguali", hwSel: { pushd: "blum_tipon_lbx_70" }, top: "plin", matFront: OAK }, at: { wall: "w1", from, off: 1500 } });
  return {
    id: "bucatarie-calma", names: { ro: "Bucătărie cu insulă — Calma Materica", it: "Cucina con isola — Calma Materica", en: "Kitchen with island — Calma Materica" },
    name: "Kitchen Calma Materica",
    survey: { walls: [{ id: "w1", len: 4800, angle: 90, bow: null }, { id: "w2", len: 4200, angle: 90, bow: null }, { id: "w3", len: 4800, angle: 90, bow: null }, { id: "w4", len: 4200, angle: 90, bow: null }], heights: [2700, 2700, 2700, 2700], obstacles: [] },
    settings: { matBody: NUC, matFront: SAND, matBack: NUC },
    floorTone: 12822137,
    defaults: D,
    bodies: [
      wall("K01 Integrated fridge", { doors: 2, shelves: 2, matFront: SAND }, 0),
      wall("K02 Pantry 1", { doors: 2, drawers: 5, drawerSys: "legrabox", drawerDist: "uguali", shelves: 2, matFront: OAK }, 800),
      wall("K03 Hood niche", { doors: 2, drawers: 2, drawerSys: "legrabox", drawerDist: "uguali", shelves: 2, led: "top", ledSw: "hidden", matFront: SAND }, 1600),
      wall("K04 Hob niche", { doors: 2, drawers: 2, drawerSys: "legrabox", drawerDist: "uguali", shelves: 2, matFront: SAND }, 2400),
      wall("K05 Oven and espresso", { doors: 2, drawers: 2, drawerSys: "legrabox", drawerDist: "uguali", shelves: 2, matFront: OAK }, 3200),
      wall("K06 Pantry 2", { doors: 2, drawers: 5, drawerSys: "legrabox", drawerDist: "uguali", shelves: 2, led: "top", ledSw: "hidden", matFront: SAND }, 4000),
      isl("I01 Sink island", 1066, 1000),
      isl("I02 Centre island", 1067, 2066),
      isl("I03 Island end", 1067, 3133)
    ],
    /* blat insulă: travertinul de 50 mm nu e în catalogul de blaturi (nu există piatră) → cuarț 20 mm ca stand-in; waterfall pe ambele capete + surplus 300 pentru scaune */
    worktops: [{ name: "Island worktop", mods: ["I01 Sink island", "I02 Centre island", "I03 Island end"], mat: "blat_quartz_20", waterfall: "both", overhang: 300, wfLbl: { sx: "waterfall L", dx: "waterfall R" } }]
  };
};
