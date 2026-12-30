/* Clipul „Un mobile che trasloca con te” — ACELEAȘI șase module în patru case, patru proiecte reale Ebanist (nu un desen rearanjat).
 * Grila e de 360 mm: M1–M2 sunt 360 × 1440, M3–M6 sunt 720 × 360, toate cu adâncimea 380. Niciun modul nu se rotește și nu se modifică;
 * export.cjs verifică la 0,1 mm că lista de tăiere a modulelor e identică în toate patru casele. Scrivania cere o piesă în plus: blatul (B1).
 * Prinderea dintre module și de perete NU e proiectată. Cote în mm, `verificat:false`. */
const OAK = "egger_h1180_st37_18", GR = "avocado_green_22458mn_19", TOP = "blat_stejar_40", G = 360, P = 380;
const D = { type: "standard", matBody: OAK, matFront: GR, matBack: OAK, matZoccolo: OAK, tram: 0, drawers: 0, doors: 0, shelves: 0, back: 1, hang: 0, plinth: 0, support: "zoccolo", handles: "push", shelfType: "fisso", P };
const T = { L: G, H: 4 * G, shelves: 3 }, B = { L: 2 * G, H: G, shelves: 0, tram: 1 }, BD = Object.assign({}, B, { doors: 2 });
const MOD = { "M1": T, "M2": T, "M3": B, "M4": B, "M5": BD, "M6": BD };
/* locul fiecărui modul: [x de la colțul stâng al peretelui, înălțimea] */
exports.HOUSES = {
  libreria: { at: { M1: [980, 0], M5: [1340, 0], M6: [1340, 360], M3: [1340, 720], M4: [1340, 1080], M2: [2060, 0] } },
  tv: { at: { M1: [260, 0], M2: [620, 0], M5: [980, 0], M6: [1700, 0], M3: [2420, 0], M4: [2420, 360] } },
  scrivania: { at: { M1: [170, 0], M5: [530, 0], M3: [530, 360], M6: [2150, 0], M4: [2150, 360], M2: [2870, 0] }, top: { L: 2340, P: 600, x: 530, y: 720 } },
  ingresso: { at: { M1: [260, 0], M5: [620, 0], M6: [1340, 0], M2: [2060, 0], M3: [2420, 0], M4: [2420, 360] } }
};
exports.G = G; exports.P = P; exports.WALL = 3400;
exports.house = k => {
  const h = exports.HOUSES[k], bodies = Object.keys(MOD).map(n => ({ cfg: Object.assign({ name: n }, MOD[n]), at: { wall: "w1", from: h.at[n][0], lift: h.at[n][1] } }));
  if (h.top) bodies.push({ cfg: { name: "B1 Piano", type: "blat", L: h.top.L, P: h.top.P, matBody: TOP, matFront: TOP, matBack: TOP }, at: { wall: "w1", from: h.top.x, lift: h.top.y } });
  return { id: k, name: "Sei moduli: " + k, survey: { walls: [3400, 5300, 3400, 5300].map((len, i) => ({ id: "w" + (i + 1), len, angle: 90, bow: null })), heights: [2640, 2640, 2640, 2640], obstacles: [] },
    settings: { matBody: OAK, matFront: GR, matBack: OAK }, defaults: D, look: { floor: "herring", render: true }, bodies };
};
