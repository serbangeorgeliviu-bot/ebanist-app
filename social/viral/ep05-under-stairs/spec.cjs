/* Clipul „Sotto la scala” — proiect real Ebanist: 5 module extractibile sub o scară, fiecare cu tavanul pe pantă (D-86, axa z) și rotit la 90°,
 * adică laterala lui e fața dinspre hol, iar partea deschisă e spre capătul scund. Ieșirea pe role, clapeta, robotul, scara și obiectele sunt desen (scene.py).
 * Panta: treaptă 175 / 260 mm. Cote în mm, `verificat:false`. */
const OAK = "egger_h1180_st37_18", TAN = 175 / 260, W = 600, P = 596, L = 860, H0 = 330;
const h = x => Math.round(H0 + TAN * x);   // cote întregi: distinta poartă milimetri
exports.TAN = TAN; exports.H0 = H0; exports.W = W;
exports.stairs = () => {
  const D = { type: "standard", matBody: OAK, matFront: OAK, matBack: OAK, matZoccolo: OAK, tram: 0, drawers: 0, doors: 0, shelves: 0, back: 1, backMode: "incassato", hang: 0, plinth: 0, support: "zoccolo", handles: "push", shelfType: "fisso", L, P };
  const bodies = [["M1 Robot", 0], ["M2 Attrezzi", 2], ["M3 Scarpe", 4], ["M4 Dispensa", 4], ["M5 Cappotti", 0, 1]].map(([name, shelves, hang], i) => {
    const lo = h(W * i), hi = h(W * i + P);
    return { cfg: Object.assign({}, D, { name, shelves, hang: hang || 0, H: hi, topProfile: { axis: "z", h0: lo, h1: hi } }), at: { wall: "w1", from: W * i, off: 132, rot: +(process.env.ROT || 90) } };
  });
  return { id: "stairs", name: "Sotto la scala", survey: { walls: [3300, 5000, 3300, 5000].map((len, i) => ({ id: "w" + (i + 1), len, angle: 90, bow: null })), heights: [2700, 2700, 2700, 2700], obstacles: [] },
    settings: { matBody: OAK, matFront: OAK, matBack: OAK }, defaults: D, look: { floor: "herring", render: true }, bodies };
};
