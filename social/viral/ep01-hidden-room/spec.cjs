/* Clipul „Hide this room” — două proiecte reale Ebanist: peretele de nuc care ascunde trecerea și biroul din spatele lui.
 * Date, nu cod: corpurile trec prin generateInto și prin toate controalele aplicației (SC.check). Cote în mm, `verificat:false`. */
const NUC = "gen_noce_scuro_18", NUC40 = "blat_noce_40", PL = "egger_h1714_st19_18";
const D = { type: "standard", matBody: NUC, matFront: NUC, matBack: NUC, tram: 0, drawers: 0, doors: 0, shelves: 0, back: 1, hang: 0, plinth: 0, support: "zoccolo", handles: "push", shelfType: "fisso", matZoccolo: PL, drawerSys: "legrabox" };
const FL = { flute: 1, fluteW: 8, fluteP: 25 };
const sv = (W, Z, H) => ({ walls: [W, Z, W, Z].map((len, i) => ({ id: "w" + (i + 1), len, angle: 90, bow: null })), heights: [H, H, H, H], obstacles: [] });
const set = { matBody: NUC, matFront: NUC, matBack: NUC }, look = { floor: "herring", render: true };
exports.wall = () => {
  const H1 = 2100, H2 = 520, P = 400;
  /* de la stânga: dulap cu uși, nișă deschisă, TRECEREA (uși, fără spate), nișă deschisă, dulap cu uși; sus, un rând de uși */
  const w = [600, 600, 1000, 600, 600], x = [0, 600, 1200, 2200, 2800];
  const led = { ledRuns: [{ on: "left" }, { on: "right" }] };
  const low = [
    { cfg: Object.assign({ name: "A1 Closet", L: w[0], H: H1, P, doors: 1, shelves: 4 }, FL) },
    { cfg: Object.assign({ name: "A2 Bookcase", L: w[1], H: H1, P, shelves: 5 }, led) },
    { cfg: Object.assign({ name: "A3 Passage", L: w[2], H: H1, P, doors: 2, back: 0 }, FL) },
    { cfg: Object.assign({ name: "A4 Bookcase", L: w[3], H: H1, P, shelves: 5 }, led) },
    { cfg: Object.assign({ name: "A5 Closet", L: w[4], H: H1, P, doors: 1, shelves: 4 }, FL) }
  ].map((b, i) => (b.at = { wall: "w1", from: x[i] }, b));
  const up = w.map((L, i) => ({ cfg: Object.assign({ name: "B" + (i + 1) + " Upper", L, H: H2, P, support: "sospeso", doors: L > 700 ? 2 : 1, shelves: 1 }, FL), at: { wall: "w1", from: x[i], lift: H1 } }));
  return { id: "wall", name: "Hidden room — wall", survey: sv(3400, 6000, 2640), settings: set, defaults: D, look, bodies: low.concat(up) };
};
exports.office = () => {
  const W = 2400, led = { ledRuns: [{ on: "left" }, { on: "right" }] };
  const top = [0, 1, 2].map(i => ({ cfg: Object.assign({ name: "C" + (i + 1) + " Shelves", L: 800, H: 1250, P: 280, support: "sospeso", shelves: 3 }, led), at: { wall: "w1", from: 800 * i, lift: 1250 } }));
  const ped = (n, from) => ({ cfg: Object.assign({ name: n, L: 480, H: 700, P: 600, top: "plin", drawerDist: "uguali", drawers: 3, drawerSys: "legno", woodSlide: "haf_ball", fluteDrawers: 1 }, FL), at: { wall: "w1", from } });
  return { id: "office", name: "Hidden room — office", survey: sv(W, 2100, 2640), settings: set, defaults: D, look,
    bodies: [...top, ped("D1 Pedestal", 0), ped("D2 Pedestal", W - 480), { cfg: { name: "D3 Desk top", type: "blat", L: W, P: 680, matBody: NUC40, matFront: NUC40, matBack: NUC40 }, at: { wall: "w1", from: 0, lift: 700 } }] };
};
