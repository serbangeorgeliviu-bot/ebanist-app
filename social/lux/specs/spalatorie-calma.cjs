/* Set de lux 11 — SPĂLĂTORIE „Calma Materica”, identică cu clipurile EP05 A/B/C (D-291). Date, nu cod.
 * Perete 4750: liber 560 (mătura) + coloană sand 660 + nișă de nuc 760 (mașină + uscător suprapuse) + coloană cu 2 sertare 660 + blat 2100 (2 sertare 1050 + 2 uși sub chiuvetă 1050) + 10.
 * Sus: 4 uși pe 2100, LED dedesubt, bară de uscare cu umerașe; placă de travertin între blat și corpurile de sus.
 * Referința coloanelor sunt clipurile A și C (stânga: trei uși suprapuse; în dreapta nișei o singură coloană); clipul B arată o ușă întreagă în stânga și două coloane în dreapta.
 * Mătura apare numai în clipul B. Aparatele, chiuveta, bateria, obiectele, coșul, mătura și perdeaua sunt DECOR (doar desen). Cotele sunt estimate de pe cadre (`verificat:false`). */
const PLINTH = "egger_h1714_st19_18", NUC = "egger_h3700_st10_18", SAND = "egger_u702_st9_18", TRAV = "blat_travertin_20", TOP = "blat_travertin_45";
module.exports = function () {
  const D = { type: "standard", matBody: SAND, matFront: SAND, matBack: SAND, tram: 0, drawers: 0, doors: 0, shelves: 0, back: 1, hang: 0, plinth: 0, support: "zoccolo", handles: "push", shelfType: "fisso", edgeSeal: "wet", matZoccolo: PLINTH, drawerSys: "legrabox", golaC: 30, golaH: 30 };
  const PL = 100, H = 2680, HB = 900, Y2 = 945, Y3 = 2127;
  const X1 = 560, W1 = 660, XN = X1 + W1, WN = 760, X2 = XN + WN, XC = X2 + W1, WB = 1050, XS = XC + WB, XE = XC + 2 * WB;
  const FL = { flute: 1, fluteW: 8, fluteP: 24 };
  const WD = { matBody: NUC, matFront: NUC, matBack: NUC };
  const col = (n, extra, from) => ({ cfg: Object.assign({ name: n, L: W1, H, P: 600, plinth: PL }, extra), at: { wall: "w1", from } });
  const rip = y => ({ type: "ripiano", y, span: "full" });
  const fr = (y, h, hinge, x, w) => ({ x: x == null ? 1.5 : x, y, w: w || W1 - 3, h, hinge: hinge || "left" });
  const DC = (id, t, x, y, z, o) => Object.assign({ id, t, c: "white", x, y, z, r: 0, s: 1, on: y === 0 ? "floor" : "shelf", sn: 0 }, o || {});
  const CT = HB + 45, NC = XN + WN / 2, SX = XC + 1420;
  const decor = [
    /* mașina de spălat și uscătorul suprapuse, în nișă (fundul nișei la 118) */
    DC("wm", "washer", NC, 118, 300), DC("td", "dryer", NC, 978, 300),
    /* chiuveta albă, bateria și obiectele de pe blat */
    DC("sk", "basin", SX + 40, CT, 340), DC("fc", "faucet", SX, CT, 100, { c: "bronze" }),
    DC("tw", "towels", XC + 400, CT, 330, { c: "stone" }), DC("jr", "jars", XC + 780, CT, 200, { c: "cream", s: 0.92 }),
    DC("br", "olive", XC + 1000, CT, 220, { c: "cream", s: 0.86 }),
    DC("dr", "dryrail", XC + 560, 1470, 270, { c: "ink" }),
    /* coșul în fața sertarelor, mătura pe peretele liber din stânga */
    DC("bk", "basket", XC + 1060, 0, 900, { c: "sand", on: "floor", s: 0.94 }),
    DC("bm", "broom", 270, 0, 45, { c: "sand", on: "floor" }),
    /* fereastra și perdeaua de pe peretele din stânga */
    DC("g1", "glazing", 20, 0, 1900, { c: "ink", r: 90 }), DC("k1", "curtain", 130, 0, 700, { c: "cream", r: 90 }), DC("k2", "curtain", 130, 0, 1120, { c: "cream", r: 90 })
  ];
  return {
    decor, demoDecor: true,
    id: "spalatorie-calma", names: { ro: "Spălătorie — Calma Materica", it: "Lavanderia — Calma Materica", en: "Laundry room — Calma Materica" },
    name: "Laundry Calma Materica",
    survey: { walls: [{ id: "w1", len: 4750, angle: 90, bow: null }, { id: "w2", len: 3200, angle: 90, bow: null }, { id: "w3", len: 4750, angle: 90, bow: null }, { id: "w4", len: 3200, angle: 90, bow: null }], heights: [2700, 2700, 2700, 2700], obstacles: [] },
    settings: { matBody: SAND, matFront: SAND, matBack: SAND },
    floorTone: 12822137,
    look: { floor: "herring", floorTone: "#c4a87e", wall: "#ded8cc", ceil: "#e9e4da", light: "day", led: 1.2, win: "left", vein: 0.8, flame: "still", render: true, grade: "cine" },
    defaults: D,
    bodies: [
      col("L01 Linen column", { fronts: [fr(103, Y2 - 106), fr(Y2, Y3 - Y2 - 3), fr(Y3, H - Y3 - 2)], partitions: [rip(Y2 - 21), rip(Y3 - 21)] }, X1),
      { cfg: Object.assign({ name: "L02 Appliance niche", L: WN, H, P: 600, plinth: PL, fronts: [fr(Y3, H - Y3 - 2, "left", 13, WN - 26)],
        partitions: [rip(Y3 - 21), { type: "setto", x: 36, yStart: 118, yEnd: Y3 - 21 }, { type: "setto", x: WN - 54, yStart: 118, yEnd: Y3 - 21 }] }, WD, { matFront: SAND }), at: { wall: "w1", from: XN } },
      col("L03 Basket drawers", { handles: "gola", fronts: [fr(Y2, Y3 - Y2 - 3, "right"), fr(Y3, H - Y3 - 2, "right")], partitions: [rip(Y2 - 21), rip(Y3 - 21)],
        drawerBlocks: [{ col: 1, yStart: 118, yEnd: Y2 - 21, n: 2 }] }, X2),
      { cfg: Object.assign({ name: "B01 Linen drawers", L: WB, H: HB, P: 600, plinth: PL, drawers: 2, drawerDist: "uguali", handles: "gola", fluteDrawers: 1, top: "plin", drwInsert: "linen" }, FL, WD), at: { wall: "w1", from: XC } },
      { cfg: Object.assign({ name: "B02 Under sink", L: WB, H: HB, P: 600, plinth: PL, doors: 2, shelves: 1, handles: "gola", top: "traverse" }, FL, WD), at: { wall: "w1", from: XS } },
      { cfg: { name: "U01 Upper", L: 2 * WB, H: 980, P: 360, support: "sospeso", fronts: [0, 1, 2, 3].map(i => ({ x: 1.5 + 525 * i, y: 2, w: 522, h: 976, hinge: i % 2 ? "right" : "left" })), partitions: [{ type: "setto", x: 1041, yStart: 18, yEnd: 962 }], ledRuns: [{ on: "under" }] }, at: { wall: "w1", from: XC, lift: 1700 } },
      { cfg: { name: "T1 Splashback", type: "blat", L: 2 * WB, P: 20, matBody: TRAV, matFront: TRAV, matBack: TRAV, splash: { H: 1700 - CT } }, at: { wall: "w1", from: XC, lift: CT } }
    ],
    worktops: [{ name: "Folding worktop", mods: ["B01 Linen drawers", "B02 Under sink"], mat: TOP, ovF: 30,
      cutouts: [{ kind: "sink", seg: 0, x: SX + 40, w: 520, d: 400, y: 100 }] }]
  };
};
