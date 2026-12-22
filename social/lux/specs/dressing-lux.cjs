/* Set de lux 2 — DRESSING „Maison”: perete cu uși de sticlă și LED, bloc de sertare pentru bijuterii, insulă centrală, lambriu și raft luminos.
 * Material: nuc Lincoln (structură), grafit (fronturi), accent metal auriu periat. Date, nu cod (SC.build din tools/showcase/inpage.js). */
const NUC = "egger_h1714_st19_18", GRAF = "egger_u961_st7_18", AUR = "egger_f527_st20_18", TRV = "egger_f037_st76_18";
module.exports = function () {
  const D = { type: "standard", matBody: NUC, matFront: NUC, matBack: NUC, tram: 0, drawers: 0, doors: 0, shelves: 0, back: 1, hang: 0, plinth: 0, support: "sospeso", handles: "push", shelfType: "fisso", edgeSeal: null };
  const SUS = 0;
  return {
    id: "dressing-lux", names: { ro: "Dressing de lux", it: "Cabina armadio di lusso", en: "Luxury walk-in wardrobe" },
    name: "Dressing Maison — Walnut & Gold",
    survey: { walls: [{ id: "w1", len: 4800, angle: 90, bow: null }, { id: "w2", len: 3800, angle: 90, bow: null }, { id: "w3", len: 4800, angle: 90, bow: null }, { id: "w4", len: 3800, angle: 90, bow: null }], heights: [2700, 2700, 2700, 2700], obstacles: [] },
    settings: { matBody: NUC, matFront: NUC, matBack: NUC },
    floorTone: 4866102,
    defaults: D,
    bodies: [
      /* peretele principal: 2 vitrine-dulap cu sticlă și LED (bară de haine), bloc de sertare, turn deschis */
      { cfg: { name: "W1 Glass cabinet 1", L: 900, H: 2400, P: 600, support: "zoccolo", plinth: 80, doors: 2, front: "vetro", hang: 1, shelves: 2, led: "top", ledSw: "hidden", matFront: GRAF }, at: { wall: "w1", from: 0 } },
      { cfg: { name: "W2 Glass cabinet 2", L: 900, H: 2400, P: 600, support: "zoccolo", plinth: 80, doors: 2, front: "vetro", hang: 1, shelves: 2, led: "top", ledSw: "hidden", matFront: GRAF }, at: { wall: "w1", from: 900 } },
      { cfg: { name: "W3 Drawer block", L: 900, H: 2400, P: 600, support: "zoccolo", plinth: 80, drawers: 8, drawerSys: "legrabox", drawerDist: "uguali", hwSel: { pushd: "blum_tipon_lbx_70" }, matFront: GRAF }, at: { wall: "w1", from: 1800 } },
      { cfg: { name: "W4 Glass cabinet 3", L: 900, H: 2400, P: 600, support: "zoccolo", plinth: 80, doors: 2, front: "vetro", hang: 1, shelves: 2, led: "top", ledSw: "hidden", matFront: GRAF }, at: { wall: "w1", from: 2700 } },
      { cfg: { name: "W5 Open tower", L: 600, H: 2400, P: 450, support: "zoccolo", plinth: 80, shelves: 7, led: "top", ledSw: "hidden", matBody: TRV, matBack: TRV }, at: { wall: "w1", from: 3600 } },
      { cfg: { name: "W6 Hat shelf", L: 600, H: 250, P: 450, shelves: 0, matBody: AUR, matFront: AUR, matBack: AUR, led: "top", ledSw: "hidden" }, at: { wall: "w1", from: 4200, lift: 2450 } },
      /* peretele opus: lambriu auriu în spatele unui banc, raft luminos */
      { cfg: { name: "L1 Panelling", type: "lambriu", L: 3000, H: 1800, P: 34, matBody: AUR, matBack: NUC, lamW: 40, lamGap: 20, lamDir: "v", back: 1, support: "zoccolo" }, at: { wall: "w3", from: 900, lift: 600 } },
      { cfg: { name: "L2 Lit shelf", L: 2700, H: 180, P: 220, shelves: 0, led: "top", ledSw: "hidden", matBody: AUR, matFront: AUR, matBack: AUR }, at: { wall: "w3", off: 40, from: 900, lift: 2450 } },
      { cfg: { name: "L3 Shoe sideboard", L: 2700, H: 520, P: 520, drawers: 3, drawerSys: "legrabox", drawerDist: "uguali", hwSel: { pushd: "blum_tipon_lbx_70" }, matFront: GRAF }, at: { wall: "w3", off: 40, from: 900, lift: 150 } },
      /* insula centrală: 6 sertare pentru bijuterii și ceasuri, blat plin */
      { cfg: { name: "I1 Island", L: 1400, H: 820, P: 650, support: "zoccolo", plinth: 80, drawers: 6, drawerSys: "legrabox", drawerDist: "uguali", hwSel: { pushd: "blum_tipon_lbx_70" }, top: "plin", matFront: GRAF }, at: { wall: "w1", from: 1700, off: 1500 } }
    ],
    worktops: []
  };
};
