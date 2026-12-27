/* Clipul „Hide my bed” — două proiecte reale Ebanist: peretele unei garsoniere de 18 m² (3400 × 5300) și partea care se rabatează (cutia patului + blatul biroului).
 * Rabatarea NU e în aplicație: aici sunt numai corpurile. Mecanismul, salteaua și decorul sunt desen, în scene.py (cotele balamalei: `PIV`). Cote în mm, `verificat:false`. */
const OAK = process.env.EP_MAT || "egger_h1180_st37_18", TOP = process.env.EP_TOP || "blat_stejar_40", PL = "egger_h1714_st19_18";
const D = { type: "standard", matBody: OAK, matFront: OAK, matBack: OAK, tram: 0, drawers: 0, doors: 0, shelves: 0, back: 1, hang: 0, plinth: 0, support: "zoccolo", handles: "push", shelfType: "fisso", matZoccolo: PL, drawerSys: "legrabox" };
const FL = { flute: 1, fluteW: 8, fluteP: 25 };
const sv = (W, Z, H) => ({ walls: [W, Z, W, Z].map((len, i) => ({ id: "w" + (i + 1), len, angle: 90, bow: null })), heights: [H, H, H, H], obstacles: [] });
const set = { matBody: OAK, matFront: OAK, matBack: OAK }, look = { floor: "herring", render: true };
exports.BED = { L: 1460, H: 1970, P: 160 }; exports.DESK = { L: 1300, P: 550 };
exports.studio = () => {
  const H1 = 2400, H2 = 220, P = 450, w = [450, 500, 1500, 500, 450], x = [0, 450, 950, 2450, 2950], led = { ledRuns: [{ on: "left" }, { on: "right" }] };
  const low = [
    Object.assign({ name: "A1 Wardrobe", doors: 1, shelves: 3 }, FL), Object.assign({ name: "A2 Bookcase", shelves: 6 }, led), { name: "A3 Bed niche" },
    Object.assign({ name: "A4 Bookcase", shelves: 6 }, led), Object.assign({ name: "A5 Wardrobe", doors: 1, shelves: 3 }, FL)
  ].map((c, i) => ({ cfg: Object.assign({ L: w[i], H: H1, P }, c), at: { wall: "w1", from: x[i] } }));
  const up = w.map((L, i) => ({ cfg: Object.assign({ name: "B" + (i + 1) + " Upper", L, H: H2, P, support: "sospeso", doors: L > 700 ? 2 : 1 }, FL), at: { wall: "w1", from: x[i], lift: H1 } }));
  return { id: "studio", name: "Hidden bed — studio", survey: sv(3400, 5300, 2640), settings: set, defaults: D, look, bodies: low.concat(up) };
};
exports.fold = () => {
  const B = exports.BED, K = exports.DESK, h = (B.L - 7) / 2;
  return { id: "fold", name: "Hidden bed — fold-down part", survey: sv(3400, 3000, 2640), settings: set, defaults: D, look, bodies: [
    { cfg: Object.assign({ name: "C1 Bed box", L: B.L, H: B.H, P: B.P, back: 0, fronts: [{ x: 2, y: 2, w: h, h: B.H - 4, fixed: true }, { x: 5 + h, y: 2, w: h, h: B.H - 4, fixed: true }] }, FL), at: { wall: "w1", from: 0 } },
    { cfg: { name: "C2 Desk top", type: "blat", L: K.L, P: K.P, matBody: TOP, matFront: TOP, matBack: TOP }, at: { wall: "w1", from: 1700, lift: 710 } }] };
};
