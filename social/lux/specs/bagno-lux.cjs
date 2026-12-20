/* Set de lux 1 — SUITE DE BAIE „Maison”. Date, nu cod: SC.build (tools/showcase/inpage.js) le trece prin generateInto / layout.
 * Aceeași cameră, aceleași corpuri, 5 palete (PALETTES) — pentru clipul „Care baie?” 1–5. Materialele sunt decoruri Egger din catalogul aplicației;
 * lambriul e din decorul-accent. Nicio piesă scrisă de mână, nicio cotă care nu trece de audit. Cotele sifonului nu intră (nu există lavoar în set). */
const PALETTES = [
  { key: "marble", name: "Levanto & Brass", body: "egger_f812_st9_18", acc: "egger_f527_st20_18", back: "egger_f812_st9_18", floor: 11645361 },
  { key: "noir",   name: "Noir & Bronze",   body: "egger_f206_st9_18", acc: "egger_f528_st20_18", back: "egger_f206_st9_18", floor: 3355443 },
  { key: "walnut", name: "Walnut & Travertine", body: "egger_h1714_st19_18", acc: "egger_f037_st76_18", back: "egger_h1714_st19_18", floor: 9078902 },
  { key: "candela", name: "Candela & Inox", body: "egger_f244_st76_18", acc: "egger_f500_st20_18", back: "egger_f244_st76_18", floor: 5921370 },
  { key: "linen",  name: "Linen & Oak",     body: "egger_f422_st10_18", acc: "egger_h3131_st12_18", back: "egger_f422_st10_18", floor: 12822137 }
];
module.exports = function (i) {
  const P = PALETTES[i || 0];
  const D = { type: "standard", matBody: P.body, matFront: P.body, matBack: P.back, tram: 0, drawers: 0, doors: 0, shelves: 0, back: 1, hang: 0, plinth: 0, support: "sospeso", handles: "push", shelfType: "fisso", edgeSeal: "wet" };
  const SUS = 150;
  return {
    id: "bagno-lux-" + P.key, palette: P,
    names: { ro: "Suită de baie — " + P.name, it: "Suite bagno — " + P.name, en: "Bathroom suite — " + P.name },
    name: "Baie Maison — " + P.name,
    survey: { walls: [{ id: "w1", len: 3800, angle: 90, bow: null }, { id: "w2", len: 2800, angle: 90, bow: null }, { id: "w3", len: 3800, angle: 90, bow: null }, { id: "w4", len: 2800, angle: 90, bow: null }], heights: [2700, 2700, 2700, 2700], obstacles: [] },
    settings: { matBody: P.body, matFront: P.body, matBack: P.back },
    floorTone: P.floor,
    defaults: D,
    bodies: [
      /* coloană înaltă, sertare jos + ușă sus, LED */
      { cfg: { name: "A1 Coloană", L: 400, H: 2200, P: 380, support: "zoccolo", plinth: 80, doors: 1, shelves: 4, drawers: 0, led: "top", ledSw: "hidden" }, at: { wall: "w1", from: 120 } },
      /* lambriu canelat în decorul-accent, în spatele consolei */
      { cfg: { name: "A2 Lambriu", type: "lambriu", L: 2300, H: 1500, P: 34, matBody: P.acc, matBack: P.body, lamW: 40, lamGap: 20, lamDir: "v", back: 1, support: "zoccolo" }, at: { wall: "w1", from: 780, lift: 950 } },
      /* consola dublă suspendată: 2 sertare Legrabox soft-close (TIP-ON), blat plin */
      { cfg: { name: "A3 Consolă dublă", L: 1800, H: 520, P: 500, drawers: 2, drawerSys: "legrabox", drawerDist: "uguali", hwSel: { pushd: "blum_tipon_lbx_70" }, top: "plin" }, at: { wall: "w1", off: 40, from: 650, lift: SUS } },
      /* două dulapuri cu oglindă și LED, suspendate deasupra */
      { cfg: { name: "A4 Oglindă stânga", L: 800, H: 800, P: 150, doors: 1, shelves: 1, mirror: 1, led: "top", ledSw: "door" }, at: { wall: "w1", off: 40, from: 780, lift: 1300 } },
      { cfg: { name: "A5 Oglindă dreapta", L: 800, H: 800, P: 150, doors: 1, shelves: 1, mirror: 1, led: "top", ledSw: "door" }, at: { wall: "w1", off: 40, from: 1660, lift: 1300 } },
      /* raft luminos deasupra oglinzilor */
      { cfg: { name: "A6 Raft luminos", L: 1700, H: 160, P: 200, shelves: 0, led: "top", ledSw: "hidden", matBody: P.acc, matFront: P.acc, matBack: P.acc }, at: { wall: "w1", off: 40, from: 780, lift: 2200 } },
      /* turn deschis cu LED pentru prosoape și parfumuri */
      { cfg: { name: "A7 Turn deschis", L: 350, H: 2200, P: 350, support: "zoccolo", plinth: 80, shelves: 6, led: "top", ledSw: "hidden", matBody: P.acc, matBack: P.acc }, at: { wall: "w1", from: 3300 } },
      /* peretele lateral: dulap jos cu 3 sertare, oglindă înaltă */
      { cfg: { name: "B1 Comodă", L: 1200, H: 650, P: 520, drawers: 3, drawerSys: "legrabox", drawerDist: "uguali", hwSel: { pushd: "blum_tipon_lbx_70" } }, at: { wall: "w2", from: 800, lift: SUS } },
      { cfg: { name: "B2 Oglindă înaltă", L: 600, H: 1000, P: 150, doors: 1, shelves: 2, mirror: 1, led: "top", ledSw: "door" }, at: { wall: "w2", from: 1100, lift: 1100 } }
    ],
    worktops: []
  };
};
module.exports.PALETTES = PALETTES;
