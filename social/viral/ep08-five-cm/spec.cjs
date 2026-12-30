/* Clipul „5 cm” — două proiecte reale Ebanist ale aceluiași dulap de 2400 × 2150 × 600: dintr-un corp și din două.
 * Ușa camerei: lumina 800 × 2100. Dulapul întreg are cea mai mică secțiune 600 × 2150, deci nu trece asamblat, pentru 50 mm; un modul de 1200 trece culcat (600 × 1200).
 * Cote în mm, `verificat:false`. */
const OAK = "egger_h1180_st37_18", GR = "avocado_green_22458mn_19", P = 600;
const D = { type: "standard", matBody: OAK, matFront: OAK, matBack: GR, matZoccolo: OAK, tram: 0, drawers: 0, doors: 0, shelves: 0, back: 1, hang: 0, plinth: 0, support: "zoccolo", handles: "push", shelfType: "fisso", P };
const FL = { flute: 1, fluteW: 8, fluteP: 25 };
const room = (id, name, bodies) => ({ id, name, survey: { walls: [3600, 4300, 3600, 4300].map((len, i) => ({ id: "w" + (i + 1), len, angle: 90, bow: null })), heights: [2640, 2640, 2640, 2640], obstacles: [] },
  settings: { matBody: OAK, matFront: OAK, matBack: GR }, defaults: D, look: { floor: "herring", render: true }, bodies: bodies.map(([name, L, H, x, o]) => ({ cfg: Object.assign({ name, L, H }, o), at: { wall: "w1", from: x, lift: 0 } })) });
exports.intero = () => room("armadio-intero", "Armadio, un corpo", [["Armadio", 2400, 2150, 700, { tram: 3, doors: 4, shelves: 1, hang: 1, ...FL }]]);
exports.diviso = () => room("armadio-diviso", "Armadio, due moduli", [["M1 Appenderia", 1200, 2150, 700, { tram: 1, doors: 2, shelves: 1, hang: 1, ...FL }], ["M2 Ripiani", 1200, 2150, 1900, { tram: 1, doors: 2, shelves: 4, ...FL }]]);
