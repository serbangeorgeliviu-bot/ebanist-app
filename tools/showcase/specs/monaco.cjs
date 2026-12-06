/* Proiect de film (nu demo din aplicație): bucătărie „Monaco — Noce & Aqua”, pentru clipul cinematic.
 * Trenduri 2027: lemn cald închis (nuc), piatră (travertin), verde adânc, metal auriu periat, nișe luminate, aparate integrate. Pantone 2027 Aqua Splash (14-4812) nu există ca decor
 * Egger: intră ca lumină (accent LED) la randare, nu ca material în distinctă.
 * Construire: KEEP=<dir> node tools/showcase-build.cjs monaco --no-write  (nu scrie în app/demo și nici în goldenul demo-urilor). */
const NOCE = "egger_h1307_st19_18", TRAV = "egger_f037_st76_18", FIR = "egger_u665_st9_18", GOLD = "egger_f527_st20_18", CORP = "egger_u989_st9_18";
const wall = (cols) => ({ cols });
const spec = {
  id: "monaco",
  names: { ro: "Bucătărie Monaco — Noce & Aqua", it: "Cucina Monaco — Noce & Aqua", en: "Monaco kitchen — Walnut & Aqua", fr: "Cuisine Monaco — Noyer & Aqua", de: "Küche Monaco", pl: "Kuchnia Monaco", es: "Cocina Mónaco" },
  name: "Bucătărie Monaco — Noce & Aqua",
  survey: { walls: [{ id: "w1", len: 6750, angle: 90, bow: null }, { id: "w2", len: 4800, angle: 90, bow: null }, { id: "w3", len: 6750, angle: 90, bow: null }, { id: "w4", len: 4800, angle: 90, bow: null }], heights: [2800, 2800, 2800, 2800], obstacles: [] },
  settings: { matBody: CORP, matFront: NOCE, matBack: CORP },
  kitchen: {
    K: { tallH: 2500, wallBottom: 1450, wallH: 720, handles: "gola", depthBase: 600, depthTall: 600 },
    wtMat: "blat_ceram_20", wtJoint: "mitre",
    walls: {
      w1: wall([
        { type: "t_fridgefz", w: 600, opts: { freezer: "freezer88", fridge: "fridge122" }, up: null },
        { type: "t_oven", w: 600, opts: { oven: "oven45_steam", micro: "coffee45" }, up: null },
        { type: "t_pull", w: 450, opts: {}, up: null },
        { type: "n_cool", w: 600, opts: { cool: "wine_uc" }, up: { type: "w_open", opts: { h: 720 } } },
        { type: "b_drawers", w: 900, opts: { n: 3 }, up: { type: "w_door", opts: { h: 720 } } },
        { type: "b_sink", w: 1000, opts: { sink: "sink15" }, up: { type: "w_glass", opts: { h: 720 } } },
        { type: "b_drawers", w: 400, opts: { n: 3 }, up: { type: "w_open", opts: { h: 720 } } },
        { type: "b_hobdr", w: 900, opts: { hob: "hob_ind90", n: 3 }, up: { type: "w_hoodspace", opts: { hood: "hood_chim90" } } },
        { type: "b_drawers", w: 400, opts: { n: 3 }, up: { type: "w_open", opts: { h: 720 } } },
        { type: "c_l", w: 900, opts: { mech: "carousel" }, up: { type: "w_corner", opts: { h: 720 } } }
      ]),
      w2: wall([
        { type: "b_drawers", w: 900, opts: { n: 3 }, up: { type: "w_door", opts: { h: 720 } } },
        { type: "n_dw", w: 600, opts: { appl: "dw60_total" }, up: { type: "w_open", opts: { h: 720 } } },
        { type: "t_pantry", w: 600, opts: {}, up: null }
      ]),
      w3: wall([]), w4: wall([])
    },
    recolor: [["tall unit|Pull-out|Pantry", { matFront: TRAV }],
              ["^Wall unit with doors", { lift: "blum_hs_top", liftElec: "servo" }],
              ["^Glass-door wall unit", { led: "top", ledSw: "door" }],
              ["^Open wall unit", { led: "top", ledSw: "hidden" }]]
  },
  bodies: [
    { cfg: { name: "Island drawers", type: "standard", L: 900, H: 862, P: 600, support: "zoccolo", plinth: 142, drawers: 3, drawerSys: "legrabox", drawerDist: "cucina", doors: 0, shelves: 0, back: 1, hang: 0, top: "traverse", handles: "gola", matBody: CORP, matFront: FIR, matBack: CORP }, at: { wall: "w3", from: 1600, off: 2380, rot: 180 } },
    { cfg: { name: "Island drawers 2", type: "standard", L: 900, H: 862, P: 600, support: "zoccolo", plinth: 142, drawers: 3, drawerSys: "legrabox", drawerDist: "cucina", doors: 0, shelves: 0, back: 1, hang: 0, top: "traverse", handles: "gola", matBody: CORP, matFront: FIR, matBack: CORP }, at: { wall: "w3", from: 2500, off: 2380, rot: 180 } },
    { cfg: { name: "Island doors", type: "standard", L: 900, H: 862, P: 600, support: "zoccolo", plinth: 142, drawers: 0, doors: 2, shelves: 2, back: 1, hang: 0, top: "traverse", handles: "gola", matBody: CORP, matFront: FIR, matBack: CORP }, at: { wall: "w3", from: 3400, off: 2380, rot: 180 } },
    { cfg: { name: "Island open", type: "standard", L: 900, H: 862, P: 600, support: "zoccolo", plinth: 142, drawers: 0, doors: 0, shelves: 2, back: 1, hang: 0, top: "plin", handles: "gola", matBody: CORP, matFront: GOLD, matBack: GOLD, led: "top", ledSw: "hidden" }, at: { wall: "w3", from: 4300, off: 2380, rot: 180 } },
    { cfg: { name: "Island worktop", type: "blat", L: 3640, P: 1000, matBody: "blat_ceram_20", matFront: "blat_ceram_20", matBack: "blat_ceram_20", bordo: "2L+2C", cutouts: [], pockets: [], mitre: { start: false, end: false } }, at: { wall: "w3", from: 1580, off: 2000, lift: 862 } }
  ],
  floorTone: 14207163,
  worktops: []
};
module.exports = spec;
