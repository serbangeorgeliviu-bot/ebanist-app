/* Clipul „Ascunde bucătăria” — două proiecte reale Ebanist: peretele de stejar cu uși pliante (2 pachete × 2 foi) și bucătăria care încape în nișa lui.
 * Plita, chiuveta, bateria, obiectele și mișcarea ușilor sunt desen, în scene.py. Cote în mm, `verificat:false`. */
const OAK = "egger_h1180_st37_18", GRN = "egger_u699_st9_18", TRAV = "blat_travertin_20", TOP = "blat_travertin_45", PL = "egger_h1714_st19_18";
const D = { type: "standard", matBody: OAK, matFront: OAK, matBack: OAK, tram: 0, drawers: 0, doors: 0, shelves: 0, back: 1, hang: 0, plinth: 0, support: "zoccolo", handles: "push", shelfType: "fisso", matZoccolo: PL, drawerSys: "legrabox" };
const FL = { flute: 1, fluteW: 8, fluteP: 25 };
const sv = (W, Z, H) => ({ walls: [W, Z, W, Z].map((len, i) => ({ id: "w" + (i + 1), len, angle: 90, bow: null })), heights: [H, H, H, H], obstacles: [] });
const set = { matBody: OAK, matFront: OAK, matBack: OAK }, look = { floor: "herring", render: true };
exports.X0 = 521;   // fața stângă a bucătăriei în perete (nișa liberă: 518–2882)
exports.wall = () => {
  const H1 = 2400, H2 = 220, P = 680, w = [500, 2400, 500], x = [0, 500, 2900];
  const low = [Object.assign({ name: "A1 Pantry", doors: 1, shelves: 4 }, FL), Object.assign({ name: "A2 Kitchen niche", doors: 2, fold: 2, back: 0 }, FL), Object.assign({ name: "A3 Pantry", doors: 1, shelves: 4 }, FL)]
    .map((c, i) => ({ cfg: Object.assign({ L: w[i], H: H1, P }, c), at: { wall: "w1", from: x[i] } }));
  const U = (n, L, from, f) => ({ cfg: Object.assign({ name: n, L, H: H2, P, support: "sospeso", fronts: f.map(([x, w]) => ({ x, y: 2, w, h: H2 - 4 })) }, FL), at: { wall: "w1", from, lift: H1 } });
  const up = [U("B1 Upper", 1100, 0, [[2, 495], [502, 596]]), U("B2 Upper", 1200, 1100, [[2, 595], [600, 597]]), U("B3 Upper", 1100, 2300, [[2, 596], [602, 495]])];
  return { id: "wall", name: "Hidden kitchen — wall", survey: sv(3400, 5300, 2640), settings: set, defaults: D, look, bodies: low.concat(up) };
};
exports.kitchen = () => {
  const W = 786, G = { matBody: GRN, matFront: GRN, matBack: GRN, P: 560, L: W, H: 855, plinth: 80 }, at = (i, lift) => ({ wall: "w1", from: W * i, lift: lift || 0 });
  const led = { ledRuns: [{ on: "under" }] };
  return { id: "kitchen", name: "Hidden kitchen — kitchen", survey: sv(2360, 3000, 2640), settings: set, defaults: D, look, bodies: [
    { cfg: Object.assign({ name: "C1 Drawers", drawers: 3, drawerDist: "uguali", top: "plin" }, G), at: at(0) },
    { cfg: Object.assign({ name: "C2 Hob", drawers: 2, drawerDist: "uguali", top: "plin" }, G), at: at(1) },
    { cfg: Object.assign({ name: "C3 Sink", doors: 2, top: "traverse" }, G), at: at(2) },
    { cfg: { name: "C4 Worktop", type: "blat", L: 3 * W, P: 580, matBody: TOP, matFront: TOP, matBack: TOP }, at: at(0, 855) },
    { cfg: { name: "C5 Splashback", type: "blat", L: 3 * W, P: 20, matBody: TRAV, matFront: TRAV, matBack: TRAV, splash: { H: 600 } }, at: at(0, 900) },
    ...[0, 1, 2].map(i => ({ cfg: Object.assign({ name: "D" + (i + 1) + " Shelves", L: W, H: 800, P: 300, support: "sospeso", shelves: 2 }, led), at: at(i, 1505) }))] };
};
