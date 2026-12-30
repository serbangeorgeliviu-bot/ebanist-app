/* Clipul „La casa del gatto” — un proiect real Ebanist: patru corpuri în trepte (scara pisicii) și un culcuș suspendat, pe un perete de 3400.
 * M1 ține litiera: ușa acoperă numai 600 din cei 900 mm, golul din stânga e intrarea pisicii (nicio gaură în panouri).
 * Fixarea culcușului de perete și rezistența la săritură NU sunt proiectate. Cote în mm, `verificat:false`. */
const OAK = "egger_h1180_st37_18", GR = "avocado_green_22458mn_19", P = 420;
const D = { type: "standard", matBody: OAK, matFront: OAK, matBack: GR, matZoccolo: OAK, tram: 0, drawers: 0, doors: 0, shelves: 0, back: 1, hang: 0, plinth: 0, support: "zoccolo", handles: "push", shelfType: "fisso", P };
const B = [["M1 Lettiera", 900, 480, 250, 0, { fronts: [{ x: 300, y: 2, w: 598, h: 476, hinge: "right" }], flute: 1, fluteW: 8, fluteP: 25 }], ["M2 Gradino", 500, 840, 1150, 0, { shelves: 1 }], ["M3 Gradino", 500, 1200, 1650, 0, { shelves: 2 }],
  ["M4 Gradino", 500, 1560, 2150, 0, { shelves: 3 }], ["M5 Cuccia", 640, 460, 1250, 1780, { support: "sospeso" }]];
exports.gatto = () => ({ id: "gatto", name: "La casa del gatto", survey: { walls: [3400, 5300, 3400, 5300].map((len, i) => ({ id: "w" + (i + 1), len, angle: 90, bow: null })), heights: [2640, 2640, 2640, 2640], obstacles: [] },
  settings: { matBody: OAK, matFront: OAK, matBack: GR }, defaults: D, look: { floor: "herring", render: true }, bodies: B.map(([name, L, H, x, y, o]) => ({ cfg: Object.assign({ name, L, H }, o), at: { wall: "w1", from: x, lift: y } })) });
