/* Set de lux 4 — BUCĂTĂRIE CU INSULĂ „Calma Materica”, identică cu clipurile EP04 A/B/C (D-290). Date, nu cod.
 * Perete 6180: margine 900 + coloană sand 800 (integrată) + coloană de stejar riflat 800 + nișă 1800 + coloană de aparate 800 + coloană sand 800 + margine 280.
 * Referința peretelui e clipul B (baza nișei: 3 fronturi 450/900/450; A arată 4). Insula: 3 corpuri × 2 sertare riflate (clip C), blat de travertin 60 cu cascadă la ambele capete.
 * Sertarele insulei sunt aproape în planul blatului (clip C; blatul iese 40 mm în față și 467 mm spre perete), cu scaunele în fața lor (clip A): în practică scaunele ar sta în calea sertarelor.
 * Aparatele, chiuveta, plita, hota, scaunele, lustra și obiectele sunt DECOR (doar desen). Cotele sunt estimate de pe cadre (`verificat:false`). */
const OAK = "egger_h1181_st37_18", SAND = "egger_u702_st9_18", TRAV = "blat_travertin_taupe_20", TRAV60 = "blat_travertin_60";
module.exports = function () {
  const D = { type: "standard", matBody: OAK, matFront: OAK, matBack: OAK, tram: 0, drawers: 0, doors: 0, shelves: 0, back: 1, hang: 0, plinth: 0, support: "zoccolo", handles: "push", shelfType: "fisso", edgeSeal: "wet", matZoccolo: "egger_u961_st7_18", drawerSys: "legrabox", golaC: 30, golaH: 30 };
  const M = 900, W = 800, H = 2295, PL = 90;
  const XS = M, XW = M + 800, XN = M + 1600, XA = M + 3400, XR = M + 4200;
  const FL = { flute: 1, fluteW: 5, fluteP: 17 };
  const SANDM = { matBody: SAND, matFront: SAND, matBack: SAND };
  const col = (n, extra, from) => ({ cfg: Object.assign({ name: n, L: W, H, P: 600, plinth: PL }, extra), at: { wall: "w1", from } });
  const pair = (y, h, w) => [{ x: 1.5, y, w: (w - 6) / 2, h, hinge: "left" }, { x: w / 2 + 1.5, y, w: (w - 6) / 2, h, hinge: "right" }];
  const rip = y => ({ type: "ripiano", y, span: "full" });
  const isl = (n, from) => ({ cfg: Object.assign({ name: n, L: 960, H: 840, P: 600, plinth: PL, drawers: 2, drawerSys: "legrabox", drawerDist: "uguali", handles: "gola", fluteDrawers: 1, top: "plin" }, FL), at: { wall: "w1", from, off: 2487 } });
  const withOrg = b => { b.cfg.drwInsert = "organizer"; return b; };
  const up = [0, 1, 2, 3].map(i => ({ x: 1.5 + 450 * i, y: 2, w: 447, h: 701, hinge: i % 2 ? "right" : "left" }));
  const DC = (id, t, c, x, y, z, o) => Object.assign({ id, t, c, x, y, z, r: 0, s: 1, on: y === 0 ? "floor" : "shelf", sn: 0 }, o || {});
  const CT = 900, NC = M + 2500;
  const decor = [
    /* aparate în coloană */
    DC("ov", "oven", "ink", XA + 400, 596, 590, { s: 1.27 }), DC("cm", "coffeemachine", "ink", XA + 400, 1133, 590, { s: 1.27 }),
    /* nișă */
    DC("hd", "hood", "stone", NC, 1578, 250, { s: 1.2 }), DC("hb", "hob", "ink", NC - 10, CT, 330, { s: 1.33 }),
    DC("c1", "cups", "stone", M + 1810, CT, 250), DC("c2", "saucers", "cream", M + 1960, CT, 290),
    DC("c3", "smallbowls", "stone", M + 2990, CT, 260), DC("c4", "utensils", "cream", M + 3130, CT, 190),
    /* insulă */
    DC("sk", "sink", "walnut", M + 1590, CT, 2767), DC("fc", "faucet", "bronze", M + 1640, CT, 2500),
    DC("bw", "bowl", "sand", M + 2990, CT, 2470), DC("bd", "board", "walnut", M + 3420, CT, 2440),
    DC("br", "branch", "stone", M + 3370, CT + 22, 2440, { s: 1 }),
    DC("s1", "barstool", "cream", M + 1600, 0, 3200, { r: 180 }), DC("s2", "barstool", "cream", M + 2475, 0, 3200, { r: 180 }), DC("s3", "barstool", "cream", M + 3350, 0, 3200, { r: 180 }),
    DC("pd", "pendantbar", "bronze", M + 2475, 0, 2570),
    /* fereastra și perdeaua din stânga */
    DC("k1", "curtain", "cream", 490, 0, 260),
    DC("g1", "glazing", "ink", -760, 0, 150),
    DC("g2", "glazing", "ink", 40, 0, 1500, { r: 90, s: 0.75 }), DC("k3", "curtain", "cream", 200, 0, 560, { r: 90 }), DC("k4", "curtain", "cream", 200, 0, 2620, { r: 90 })
  ];
  return {
    decor, demoDecor: true,
    id: "bucatarie-calma", names: { ro: "Bucătărie cu insulă — Calma Materica", it: "Cucina con isola — Calma Materica", en: "Kitchen with island — Calma Materica" },
    name: "Kitchen Calma Materica",
    survey: { walls: [{ id: "w1", len: 6180, angle: 90, bow: null }, { id: "w2", len: 4200, angle: 90, bow: null }, { id: "w3", len: 6180, angle: 90, bow: null }, { id: "w4", len: 4200, angle: 90, bow: null }], heights: [2700, 2700, 2700, 2700], obstacles: [] },
    settings: { matBody: OAK, matFront: OAK, matBack: OAK },
    floorTone: 12822137,
    look: { floor: "herring", floorTone: "#b79f7c", wall: "#d2cbbd", ceil: "#e8e2d4", light: "day", led: 1.2, win: "left", vein: 0.8, flame: "still", render: true, grade: "cine" },
    defaults: D,
    bodies: [
      col("K01 Integrated fridge", Object.assign({ fronts: [].concat(pair(680, 1147, W), pair(1830, 463, W)), partitions: [rip(664), rip(1820)], drawerBlocks: [{ col: 1, yStart: 108, yEnd: 664, n: 1 }] }, SANDM), XS),
      col("K02 Pantry 1", Object.assign({ handles: "gola", fluteDrawers: 1, fronts: pair(1345, 948, W), partitions: [rip(1326), rip(792), { type: "setto", x: "center", yStart: 108, yEnd: 792 }],
        drawerBlocks: [{ col: 1, yStart: 810, yEnd: 1326, n: 3 }, { col: 1, yStart: 108, yEnd: 792, n: 3, heights: [150, 150, 324] }, { col: 2, yStart: 108, yEnd: 792, n: 3, heights: [150, 150, 324] }] }, FL), XW),
      col("K05 Oven and espresso", Object.assign({ handles: "gola", fluteDrawers: 1, fronts: pair(1610, 683, W), partitions: [rip(1592), rip(1115), rip(575)],
        drawerBlocks: [{ col: 1, yStart: 108, yEnd: 575, n: 2, heights: [135, 300] }] }, FL), XA),
      col("K06 Pantry 2", Object.assign({ handles: "gola", fronts: pair(1345, 948, W), partitions: [rip(1326)],
        drawerBlocks: [{ col: 1, yStart: 108, yEnd: 1326, n: 6, heights: [150, 150, 150, 150, 234, 234] }] }, SANDM), XR),
      { cfg: Object.assign({ name: "K03 Hood niche", L: 1800, H: 840, P: 600, plinth: PL, handles: "gola", fluteDrawers: 1, partitions: [{ type: "setto", x: 441, yStart: 108, yEnd: 822 }, { type: "setto", x: 1341, yStart: 108, yEnd: 822 }],
        drawerBlocks: [1, 2, 3].map(c => ({ col: c, yStart: 108, yEnd: 822, n: 3 })) }, FL), at: { wall: "w1", from: XN } },
      { cfg: Object.assign({ name: "K04 Hob niche", L: 1800, H: 705, P: 400, support: "sospeso", top: "plin", fronts: up, partitions: [441, 891, 1341].map(x => ({ type: "setto", x, yStart: 18, yEnd: 687 })), ledRuns: [{ on: "under" }] }, SANDM), at: { wall: "w1", from: XN, lift: 1590 } },
      { cfg: { name: "T1 Niche worktop", type: "blat", L: 1800, P: 600, matBody: TRAV60, matFront: TRAV60, matBack: TRAV60, bordo: "1L" }, at: { wall: "w1", from: XN, lift: 840 } },
      { cfg: { name: "T2 Niche backsplash", type: "blat", L: 1800, P: 20, matBody: TRAV, matFront: TRAV, matBack: TRAV, splash: { H: 690 } }, at: { wall: "w1", from: XN, lift: 900 } },
      isl("I01 Sink island", M + 1060), isl("I02 Centre island", M + 2020), withOrg(isl("I03 Island end", M + 2980))
    ],
    worktops: [{ name: "Island worktop", mods: ["I01 Sink island", "I02 Centre island", "I03 Island end"], mat: TRAV60, waterfall: "both", ovF: 40, overhang: 467, overhangSide: "back",
      cutouts: [{ kind: "sink", seg: 0, x: M + 1590, w: 600, d: 420, y: 150 }], wfLbl: { sx: "waterfall L", dx: "waterfall R" } }]
  };
};
