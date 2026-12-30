/* Clipul „E le sedie?” — două proiecte reale Ebanist: peretele unei garsoniere de 18 m² (3400 × 5300) și masa de 1800 × 800 care stă în picioare în nișă.
 * Rabatarea NU e în aplicație: balamaua, piciorul, scaunele pliante, tabloul și decorul sunt desen (scene.py, cotele în fold.py). Cote în mm, `verificat:false`. */
const OAK = "egger_h1180_st37_18", TOP = "blat_stejar_40", PL = "egger_h1714_st19_18", H = 2620, P = 450;
const D = { type: "standard", matBody: OAK, matFront: OAK, matBack: OAK, tram: 0, drawers: 0, doors: 0, shelves: 0, back: 1, hang: 0, plinth: 0, support: "zoccolo", handles: "push", shelfType: "fisso", matZoccolo: PL };
const FL = { flute: 1, fluteW: 8, fluteP: 25 }, LED = { ledRuns: [{ on: "left" }, { on: "right" }] };
const sv = (W, Z, h) => ({ walls: [W, Z, W, Z].map((len, i) => ({ id: "w" + (i + 1), len, angle: 90, bow: null })), heights: [h, h, h, h], obstacles: [] });
const set = { matBody: OAK, matFront: OAK, matBack: OAK }, look = { floor: "herring", render: true }, rip = y => ({ type: "ripiano", y, span: "full" });
exports.TABLE = { L: 1800, P: 800 };
exports.wall = () => {
  const w = [650, 620, 860, 620, 650], x = [0, 650, 1270, 2130, 2750];
  const b = [
    Object.assign({ name: "A1 Sedie", doors: 1, partitions: [rip(1100), rip(1850)] }, FL), Object.assign({ name: "A2 Libreria", shelves: 6 }, LED),
    { name: "A3 Nicchia tavolo", P: 400, partitions: [rip(690), rip(1150), rip(1520), rip(1890), rip(2260)], fronts: [{ x: 2, y: 2, w: 856, h: 700, fixed: true }] },
    Object.assign({ name: "A4 Dispensa", shelves: 6 }, LED), Object.assign({ name: "A5 Armadio", doors: 1, shelves: 4 }, FL)];
  return { id: "wall", name: "Tavolo nascosto, 18 m²", survey: sv(3400, 5300, 2640), settings: set, defaults: D, look, bodies: b.map((c, i) => ({ cfg: Object.assign({ L: w[i], H, P }, c), at: { wall: "w1", from: x[i] } })) };
};
exports.table = () => ({ id: "table", name: "Tavolo nascosto, il piano", survey: sv(3400, 3000, 2640), settings: set, defaults: D, look, bodies: [{ cfg: { name: "C1 Tavolo", type: "blat", L: 1800, P: 800, matBody: TOP, matFront: TOP, matBack: TOP }, at: { wall: "w1", from: 800, lift: 720 } }] });
