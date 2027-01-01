/* =====================================================================
   Ebanist — Decor și ambient (D-269), modul PUR
   ---------------------------------------------------------------------
   Două lucruri pe care proiectul le păstrează pentru ca randarea să arate
   ca în clipurile «Calma Materica», dar sub controlul omului:

     p.decor : lista obiectelor de decor (vază, cărți, canapea, covor…),
               puse pe un raft, pe un blat sau pe podea;
     p.look  : ambientul camerei (podea, culoare perete/tavan, lumina de
               zi sau de seară, intensitatea LED-urilor, fereastra) +
               alegerea stilului Render pentru proiect.

   Nimic de aici nu intră în piese, distinctă, deviz sau geometrie: obiectele
   sunt doar desen și rânduri informative (`est:1`). Un proiect fără `decor`
   și fără `look` se comportă exact ca înainte.

   Totul e date + funcții pure (fără DOM, fără Math.random, fără eval):
     catalogul (`CATALOG`, `prims`), paleta, igienizarea la graniță (D-252),
     ancorarea pe suprafețe (`surfacesFromBoxes`, `snap`), operațiile de
     editare (`add`, `move`, `rotate`, `scale`, `duplicate`, `remove`,
     `group`, `ungroup`), istoricul pentru «Anulează» și presetările de ambient.
   ===================================================================== */
(function (root, factory) {
  if (typeof module === "object" && module.exports) module.exports = factory();
  else root.EBDecor = factory();
})(typeof self !== "undefined" ? self : this, function () {
  "use strict";

  var MAX_ITEMS = 200;
  var SCALE_MIN = 0.5, SCALE_MAX = 1.5, SCALE_LOW = 0.4;   /* butoanele merg până la SCALE_MIN; obiectele puse mai mici în demo-uri (0,45) se păstrează (D-336) */
  var STEPS = [10, 50, 100, 250];
  var ON = ["floor", "shelf", "top"];

  /* ------------------------------------------------------------------ paleta (alegerea culorii/materialului) */
  var PALETTE = [
    { id: "cream",      hex: "#e9e1d2" },
    { id: "white",      hex: "#f3f0ea" },
    { id: "sand",       hex: "#cdbba0" },
    { id: "stone",      hex: "#b9ab94" },
    { id: "terracotta", hex: "#b9714f" },
    { id: "sage",       hex: "#8c9a7c" },
    { id: "olive",      hex: "#6d6b45" },
    { id: "bronze",     hex: "#8a6a45" },
    { id: "walnut",     hex: "#5d4a3f" },
    { id: "charcoal",   hex: "#46433f" },
    { id: "blue",       hex: "#7b8a96" },
    { id: "ink",        hex: "#2f3135" }
  ];
  function palHex(id) { for (var i = 0; i < PALETTE.length; i++) if (PALETTE[i].id === id) return PALETTE[i].hex; return null; }

  /* ------------------------------------------------------------------ catalogul
     w × d × h = amprenta și înălțimea la scara 1 (mm). `on` = suprafața implicită.
     `m` = felul materialului (cer, fab, wood, leaf, metal, paper, stone): îl alege vizorul. */
  var CATALOG = {
    vase:     { w: 130, d: 130, h: 270, on: "shelf", c: "cream" },
    branch:   { w: 300, d: 300, h: 600, on: "shelf", c: "cream" },
    books:    { w: 260, d: 190, h: 100, on: "shelf", c: "terracotta" },
    bookrow:  { w: 300, d: 200, h: 270, on: "shelf", c: "terracotta" },
    bowl:     { w: 240, d: 240, h: 70,  on: "shelf", c: "sand" },
    ceramic:  { w: 150, d: 130, h: 200, on: "shelf", c: "stone" },
    sofa:     { w: 2200, d: 950, h: 780, on: "floor", c: "cream" },
    coffee:   { w: 1100, d: 600, h: 350, on: "floor", c: "stone" },
    rug:      { w: 2400, d: 1700, h: 15, on: "floor", c: "sand" },
    plant:    { w: 380, d: 380, h: 980, on: "floor", c: "terracotta" },
    lamp:     { w: 350, d: 350, h: 1500, on: "floor", c: "cream" },
    tlamp:    { w: 250, d: 250, h: 450, on: "top", c: "cream" },
    mattress: { w: 1600, d: 1900, h: 200, on: "floor", c: "white" },
    cushion:  { w: 400, d: 130, h: 400, on: "top", c: "sage" },
    blanket:  { w: 1300, d: 500, h: 110, on: "top", c: "sand" },
    chair:    { w: 480, d: 540, h: 880, on: "floor", c: "sand" },
    pendant:  { w: 1800, d: 80, h: 2700, on: "floor", c: "bronze" },
    wineglasses: { w: 260, d: 90, h: 230, on: "shelf", c: "white" },
    tumblers: { w: 250, d: 90, h: 100, on: "shelf", c: "white" },
    decanter: { w: 170, d: 170, h: 290, on: "shelf", c: "white" },
    bottles:  { w: 500, d: 300, h: 82, on: "shelf", c: "ink" },
    winerow:  { w: 300, d: 80, h: 302, on: "shelf", c: "ink" },
    spirits:  { w: 300, d: 100, h: 265, on: "shelf", c: "bronze" },
    plates:   { w: 250, d: 250, h: 70, on: "shelf", c: "white" },
    chairwood: { w: 520, d: 560, h: 830, on: "floor", c: "cream" },
    pendantshort: { w: 1500, d: 60, h: 2700, on: "floor", c: "ink" },
    curtain:  { w: 420, d: 130, h: 2650, on: "floor", c: "cream" },
    glazing:  { w: 2400, d: 60, h: 2450, on: "floor", c: "ink" },
    /* D-290: bucătăria din clipuri. Aparatele, chiuveta și bateria sunt numai desen; cotele lor nu sunt de catalog de producător și nu intră în nicio piesă. */
    oven:     { w: 600, d: 30, h: 410, on: "shelf", c: "ink" },
    coffeemachine: { w: 600, d: 30, h: 360, on: "shelf", c: "ink" },
    hob:      { w: 600, d: 400, h: 8, on: "top", c: "ink" },
    hood:     { w: 600, d: 260, h: 12, on: "shelf", c: "stone" },
    sink:     { w: 600, d: 420, h: 6, on: "top", c: "walnut" },
    faucet:   { w: 70, d: 250, h: 420, on: "top", c: "bronze" },
    board:    { w: 560, d: 230, h: 22, on: "top", c: "walnut" },
    cups:     { w: 130, d: 100, h: 170, on: "top", c: "stone" },
    saucers:  { w: 240, d: 240, h: 120, on: "top", c: "cream" },
    smallbowls: { w: 220, d: 110, h: 110, on: "top", c: "stone" },
    utensils: { w: 130, d: 130, h: 330, on: "top", c: "cream" },
    barstool: { w: 480, d: 500, h: 885, on: "floor", c: "cream" },
    barstoolw: { w: 480, d: 500, h: 885, on: "floor", c: "cream" },
    pendantbar: { w: 1800, d: 50, h: 2700, on: "floor", c: "bronze" },
    /* D-291: spălătoria din clipuri. Aparatele, chiuveta albă, bara de uscare, coșul și mătura sunt numai desen; cotele sunt estimări de pe cadre, nu de catalog. */
    washer:   { w: 600, d: 600, h: 850, on: "floor", c: "white" },
    dryer:    { w: 600, d: 600, h: 850, on: "floor", c: "white" },
    basin:    { w: 520, d: 400, h: 8, on: "top", c: "white" },
    towels:   { w: 360, d: 230, h: 112, on: "top", c: "stone" },
    jars:     { w: 210, d: 90, h: 215, on: "top", c: "cream" },
    basket:   { w: 460, d: 460, h: 420, on: "floor", c: "sand" },
    broom:    { w: 480, d: 110, h: 1800, on: "floor", c: "sand" },
    dryrail:  { w: 860, d: 40, h: 260, on: "floor", c: "bronze" },
    olive:    { w: 420, d: 260, h: 560, on: "top", c: "cream" },
    /* D-292: biroul din clip. Scaunul pivotant, lampa de birou, tava cu stilou și șina de lumină de pe tavan sunt numai desen; cotele sunt estimări de pe cadre. */
    swivelchair: { w: 640, d: 620, h: 940, on: "floor", c: "cream" },
    tasklamp: { w: 420, d: 180, h: 470, on: "top", c: "bronze" },
    desktray: { w: 340, d: 130, h: 30, on: "top", c: "stone" },
    lighttrack: { w: 3400, d: 2400, h: 2700, on: "floor", c: "ink" },
    /* D-294: decor clasic, după imaginea unei cliente; numai desen, cote estimate */
    sconce:   { w: 180, d: 200, h: 1850, on: "floor", c: "stone" },
    hydrangea: { w: 380, d: 380, h: 430, on: "top", c: "cream" },
    photoframe: { w: 170, d: 110, h: 230, on: "shelf", c: "cream" },
    lantern:  { w: 200, d: 200, h: 590, on: "top", c: "stone" },
    candlesticks: { w: 230, d: 130, h: 370, on: "top", c: "cream" },
    wreath:   { w: 260, d: 60, h: 260, on: "shelf", c: "olive" },
    trailplant: { w: 260, d: 260, h: 230, on: "shelf", c: "cream" },
    lavender: { w: 190, d: 190, h: 290, on: "shelf", c: "stone" },
    wallart:  { w: 1100, d: 40, h: 2010, on: "floor", c: "cream" },
    farmtable: { w: 1760, d: 900, h: 760, on: "floor", c: "walnut" },
    crosschair: { w: 460, d: 540, h: 905, on: "floor", c: "walnut" },
    lightbooks: { w: 300, d: 200, h: 255, on: "shelf", c: "white" }
  };
  var TYPES = Object.keys(CATALOG);

  /* profile de strungit (D-272): [raza, înălțimea] în mm, la scara 1; conturul continuu (exterior de jos în sus, buza, interiorul în jos) — vizorul îl face cu LatheGeometry.
     Valorile sunt de desen (forme de ceramică din clipuri), nu cote de produs. */
  var PROFILES = {
    vase:   [[0, 0], [38, 0], [53, 10], [62, 55], [61, 112], [49, 165], [31, 204], [24, 228], [26, 252], [35, 266], [31, 270], [23, 262], [20, 240], [0, 236]],
    ceramic:[[0, 0], [32, 0], [48, 12], [65, 64], [63, 116], [44, 166], [27, 192], [24, 204], [31, 211], [27, 214], [19, 206], [0, 200]],
    bowl:   [[0, 0], [30, 0], [38, 5], [66, 20], [100, 44], [117, 64], [120, 70], [114, 70], [110, 62], [92, 42], [60, 22], [0, 14]],
    pot:    [[0, 0], [60, 0], [68, 8], [76, 70], [84, 190], [90, 252], [92, 262], [84, 262], [78, 246], [0, 232]],
    wineglass: [[0, 0], [33, 0], [33, 3], [5, 7], [4, 96], [8, 104], [28, 126], [37, 160], [35, 196], [30, 230], [28.5, 230], [33, 192], [34, 162], [26, 130], [0, 112]],
    tumbler: [[0, 0], [34, 0], [36, 4], [40, 100], [37, 100], [33, 12], [0, 12]],
    decanter: [[0, 0], [58, 0], [78, 14], [84, 52], [66, 100], [24, 138], [18, 196], [20, 250], [34, 288], [31, 288], [16, 250], [14, 196], [20, 142], [60, 100], [76, 54], [0, 16]],
    wine: [[0, 0], [38, 0], [40, 8], [40, 190], [34, 218], [16, 238], [14, 292], [16, 296], [16, 302], [0, 302]],
    lampbase: [[0, 0], [26, 0], [46, 16], [58, 48], [50, 90], [18, 118], [9, 126], [0, 126]],
    jar:    [[0, 0], [30, 0], [40, 8], [43, 60], [43, 122], [34, 148], [17, 160], [15, 176], [19, 180], [0, 182]],
    basket: [[0, 0], [150, 0], [172, 12], [190, 40], [184, 52], [204, 74], [198, 88], [216, 112], [209, 126], [222, 152], [214, 166], [222, 192], [212, 206], [214, 230], [200, 244], [196, 268], [184, 282], [184, 306], [176, 318], [188, 332], [196, 348], [186, 362], [174, 348], [168, 318], [190, 240], [200, 160], [180, 60], [140, 24], [0, 20]],
    plate:  [[0, 0], [60, 0], [64, 4], [118, 14], [124, 18], [118, 18], [60, 8], [0, 6]],
    jug:    [[0, 0], [34, 0], [46, 8], [50, 60], [42, 118], [30, 150], [30, 170], [38, 180], [0, 176]]
  };

  /* primitive locale: s = box|cyl|sph|lathe|leaf|pillow, p = centrul (x,z față de ancoră, y de la suprafață), d = dimensiuni:
     box [lățime, înălțime, adâncime] (rd = rotunjire), cyl [rază sus, rază jos, înălțime], sph [rx, ry, rz], lathe [scară,scară,scară] + pr = profilul din PROFILES,
     leaf [lățime, lungime, grosime] (frunza stă pe axa y), pillow [lățime, înălțime, grosime]; rot = grade [x,y,z]; c = "main" | "acc" | "#rrggbb" */
  function B(p, d, m, c, rd, rot) { return { s: "box", p: p, d: d, m: m, c: c || "main", rd: rd || 0, rot: rot || null }; }
  function C(p, d, m, c, rot) { return { s: "cyl", p: p, d: d, m: m, c: c || "main", rot: rot || null }; }
  function S(p, d, m, c, rot) { return { s: "sph", p: p, d: d, m: m, c: c || "main", rot: rot || null }; }
  function Lt(p, pr, m, c, k) { k = k || 1; return { s: "lathe", pr: pr, p: p, d: [k, k, k], m: m, c: c || "main", rot: null }; }
  function Lf(p, d, m, c, rot) { return { s: "leaf", p: p, d: d, m: m, c: c || "main", rot: rot || null }; }
  function Pw(p, d, m, c, rot) { return { s: "pillow", p: p, d: d, m: m, c: c || "main", rot: rot || null }; }
  /* tonuri fixe, ca în clipuri */
  var OAKL = "#a98a63";
  var LEAF = "#5f6f48", LEAF2 = "#76845a", LEAF3 = "#8a9a70", PAPER = "#f1e6d0", BARK = "#6b5440", METAL = "#6f5a3d", BOOK2 = "#d9cdb6", BOOK3 = "#3d3a36", PAGE = "#efe6d3", SOIL = "#3a2f26";
  var SPINES = ["#b9714f", "#d9cdb6", "#6d6b45", "#3d3a36", "#cdbba0", "#8a6a45", "#b9ab94", "#7b8a96", "#e9e1d2"];

  /* o frunză care pleacă din (x,y,z), cu azimutul `az` și înclinarea `t` față de verticală (grade); centrul ei e la jumătatea lungimii */
  function leafAt(o, x, y, z, len, wid, az, t, col, thk) {
    var ta = t * Math.PI / 180, aa = az * Math.PI / 180, dx = Math.sin(ta) * Math.cos(aa), dy = Math.cos(ta), dz = -Math.sin(ta) * Math.sin(aa);
    o.push(Lf([x + dx * len / 2, y + dy * len / 2, z + dz * len / 2], [wid, len, thk || Math.max(2, wid * 0.12)], "leaf", col, [0, az, -t]));
  }
  /* o carte culcată: copertă sus/jos, bloc de pagini crem, cotor colorat pe latura din față (+z, spre cameră); `ry` = rotirea ei în plan (se rotesc și decalajele) */
  function bookLying(o, x, y, z, w, h, d, col, ry) {
    var r = ry ? [0, ry, 0] : null, t = Math.max(2.5, h * 0.09), a = (ry || 0) * Math.PI / 180, ca = Math.cos(a), sa = Math.sin(a);
    function at(lx, lz, ly, dims, c, rd) { o.push(B([x + lx * ca + lz * sa, y + ly, z - lx * sa + lz * ca], dims, "paper", c, rd, r)); }
    at(0, 0, t / 2, [w, t, d], col, 1.2);
    at(0, 0, h - t / 2, [w, t, d], col, 1.2);
    at(0, -2, h / 2, [w - 4, h - 2 * t, d - 8], PAGE, 0);
    at(0, d / 2 - 3, h / 2, [w, h, 6], col, 1.2);
  }
  /* o carte în picioare, cu cotorul spre +z (spre cameră) */
  function bookUpright(o, x, y, z, t, h, d, col, lean) {
    var r = lean ? [0, 0, lean] : null, cy = h / 2;
    o.push(B([x, y + cy * Math.cos((lean || 0) * Math.PI / 180), z], [t, h, d], "paper", col, 1.2, r));
    o.push(B([x, y + cy * Math.cos((lean || 0) * Math.PI / 180) + 0.1, z - 4], [t - 5, h - 4, d - 4], "paper", PAGE, 0, r));
    o.push(B([x, y + cy * Math.cos((lean || 0) * Math.PI / 180), z + d / 2 - 1.2], [t * 0.96, h * 0.98, 2.4], "paper", col, 0.8, r));
  }

  /* mașină de spălat / uscător: carcasă albă, panou cu buton și ecran, hublou rotund (inel metalic + sticlă închisă + tambur); `drum` = perforațiile și steaua uscătorului */
  function laundryBox(dryer) {
    var W = "#f4f3ef", o = [B([0, 425, -12], [596, 848, 570], "cer", "main", 10), B([0, 787, 274], [592, 120, 8], "cer", W, 4)];
    o.push(C([-28, 790, 288], [26, 26, 22], "metal", "#c9c6c0", [90, 0, 0]), B([150, 790, 280], [150, 66, 4], "gloss", "#121315", 3));
    o.push(B([-195, 792, 280], [150, 44, 4], "cer", "#e6e4df", 6), B([-195, 778, 284], [90, 12, 4], "metal", "#b9b6b0"));
    var cy = dryer ? 500 : 420;
    o.push(C([0, cy, 279], [228, 228, 12], "metal", "#8d877c", [90, 0, 0]), C([0, cy, 288], [200, 200, 12], "metal", "#d8d5ce", [90, 0, 0]));
    o.push(C([0, cy, 296], [158, 158, 8], "gloss", "#202326", [90, 0, 0]));
    o.push(C([0, cy, 301], [118, 118, 3], "metal", "#55585b", [90, 0, 0]), C([0, cy, 303], [100, 100, 3], "gloss", "#2b2e31", [90, 0, 0]));
    if (dryer) [0, 60, 120].forEach(function (a) { o.push(B([0, cy, 306], [150, 9, 3], "metal", "#8b8e90", 2, [0, 0, a])); });
    else o.push(S([-30, cy - 34, 300], [70, 40, 8], "metal", "#8b9095"));
    if (dryer) { o.push(B([-140, 130, 275], [240, 190, 6], "cer", "#ecebe6", 3)); for (var i = 0; i < 11; i++) o.push(B([105 + i * 12, 130, 277], [5, 150, 4], "metal", "#a9a7a0")); }
    else o.push(B([-190, 110, 276], [140, 120, 5], "cer", "#e8e6e1", 3));
    o.push(B([0, 12, 250], [560, 24, 20], "metal", "#6f6c66"));
    o.forEach(function (q) { q.na = 1; });   /* stă în nișă: fără ocluzie de ecran, altfel umbra lui trece prin ușile de lângă */
    return o;
  }
  /* un prosop / o rufă împăturită: straturi moi, ușor decalate */
  function folded(o, x, y, z, w, d, n, h, col) {
    for (var i = 0; i < n; i++) o.push(Pw([x + (i % 2 ? 7 : -5), y + h / 2 + i * h, z + (i % 2 ? -4 : 4)], [w - i * 10, d - i * 6, h * 1.08], "fab", col, [90, 0, 0]));
  }

  function prims(t, it) {
    switch (t) {
      case "washer": return laundryBox(false);
      case "dryer": return laundryBox(true);
      /* chiuvetă albă sub blat: rama, cuva mai închisă și preaplinul */
      case "basin": {   /* cuvă albă sub blat, coborâtă în decupaj: patru pereți, fund, sifon și preaplin */
        var BW = "#f4f2ec", BI = "#e4e1d9";
        return [B([0, -160, 0], [520, 14, 400], "cer", BI, 3),
          B([0, -78, -192], [520, 156, 16], "cer", BW, 3), B([0, -78, 192], [520, 156, 16], "cer", BW, 3),
          B([-252, -78, 0], [16, 156, 372], "cer", BW, 3), B([252, -78, 0], [16, 156, 372], "cer", BW, 3),
          C([0, -151, 0], [26, 26, 4], "metal", "#b9b6b0"), B([0, -46, -182], [58, 14, 4], "metal", "#b9b6b0", 2)];
      }
      /* ramură de măslin într-un vas rotund scund */
      case "olive": {
        var ol = [S([0, 86, 0], [104, 86, 104], "cer", "main"), C([0, 170, 0], [42, 52, 24], "cer", "main")];
        [[-44, 180, 300], [-20, 140, 330], [4, 20, 380], [26, 350, 330], [48, 10, 270], [12, 200, 300]].forEach(function (q) {
          var tl = q[0] * Math.PI / 180, az = q[1], len = q[2], ca2 = Math.cos(az * Math.PI / 180), sa2 = Math.sin(az * Math.PI / 180);
          var sx = Math.sin(tl) * ca2, sz = -Math.sin(tl) * sa2, sy = Math.cos(tl), by = 170;
          ol.push(C([sx * len / 2, by + sy * len / 2, sz * len / 2], [2, 3.2, len], "wood", BARK, [0, az, -q[0]]));
          for (var k = 0; k < 11; k++) {
            var f = 0.3 + k * 0.065, ll = 72 - k * 2.6;
            leafAt(ol, sx * len * f, by + sy * len * f, sz * len * f, ll, 17, az + 90 + (k % 2 ? 180 : 0) + k * 11, 55 + (k % 3) * 9, k % 2 ? LEAF3 : LEAF, 2.5);
          }
          leafAt(ol, sx * len, by + sy * len, sz * len, 58, 14, az, q[0] + 16, LEAF2, 2.5);
        });
        return ol;
      }
      case "towels": {   /* două prosoape împăturite: straturi plate cu muchii rotunjite și dunga de la tiv */
        return [B([0, 27, 0], [360, 52, 230], "fab", "main", 22), B([4, 80, -3], [346, 52, 222], "fab", "main", 22),
          B([-70, 27, 115], [10, 46, 3], "fab", "#cfc9ba", 1), B([-50, 80, 108], [10, 46, 3], "fab", "#cfc9ba", 1), B([0, 53, 108], [350, 3, 12], "fab", "#b7b09f", 1)];
      }
      case "jars": return [
        Lt([-62, 0, 6], "jar", "cer", "main", 0.92), Lt([48, 0, -4], "jar", "cer", "main", 1.12),
        C([48, 212, -4], [17, 17, 20], "wood", "#b08d63"), C([-62, 172, 6], [13, 13, 14], "wood", "#b08d63")];
      case "basket": {
        var bk = [Lt([0, 0, 0], "basket", "wood", "#c8ad83")];
        [-1, 1].forEach(function (s) {
          for (var i = 0; i <= 8; i++) {
            var a = Math.PI * i / 8, x = s * (188 + 40 * Math.sin(a)), y = 350 + 62 * Math.sin(a), z = -62 + 124 * i / 8;
            bk.push(S([x, y, z], [11, 11, 13], "wood", "#b9996c"));
          }
        });
        return bk;
      }
      /* mătura pe perete: bară metalică cu două cleme, mătură cu peri închiși (coada lungă) și una de sorg în spate */
      case "broom": {
        var br = [B([0, 1560, -40], [400, 46, 14], "metal", "#bdb9b1", 3), C([-150, 1560, -28], [13, 13, 20], "metal", "#8d877c", [90, 0, 0]), C([150, 1560, -28], [13, 13, 20], "metal", "#8d877c", [90, 0, 0])];
        br.push(C([0, 1020, 0], [13, 13, 1560], "wood", "#b9925f"), C([0, 1805, 0], [16, 13, 30], "wood", "#8a6a45"));
        br.push(B([0, 232, 8], [460, 62, 90], "wood", "#c2a272", 14));
        for (var b0 = -13; b0 <= 13; b0++) br.push(C([b0 * 16.5, 150, 8], [5, 8, 112], "soil", b0 % 2 ? "#4b4a47" : "#5c5a55", [0, 0, -b0 * 0.6]));
        br.push(C([14, 800, -30], [11, 11, 900], "wood", "#a9804f"), C([14, 500, -26], [40, 32, 70], "wood", "#9a7445"));
        for (var s0 = -9; s0 <= 9; s0++) br.push(C([14 + s0 * 9.5, 355 - Math.abs(s0) * 2, -26 + (s0 % 2) * 8], [3.2, 4.6, 260], "wood", s0 % 3 ? "#c9a866" : "#b8964f", [0, 0, s0 * 2.1]));
        br.forEach(function (q) { q.ns = 1; q.na = 1; });
        return br;
      }
      /* bara de uscare sub corpurile de sus: doi montanți, bara orizontală și trei umerașe de lemn; ancora e jos (sub umerașe), bara la +230 mm */
      case "dryrail": {
        var dr = [C([-420, 205, 0], [8, 8, 110], "metal", "main"), C([420, 205, 0], [8, 8, 110], "metal", "main"), C([0, 150, 0], [9, 9, 856], "metal", "main", [0, 0, 90])];
        [-318, -232, -146].forEach(function (x, i) {
          var z = i * 9 - 9;
          dr.push(C([x, 128, z], [2.5, 2.5, 46], "metal", "#8d877c"), S([x + 8, 156, z], [10, 8, 3], "metal", "#8d877c"));
          dr.push(C([x - 52, 78, z], [8, 8, 128], "wood", "#b08d63", [0, 0, -63]), C([x + 52, 78, z], [8, 8, 128], "wood", "#b08d63", [0, 0, 63]));
          dr.push(C([x, 49, z], [5, 5, 228], "wood", "#b08d63", [0, 0, 90]));
        });
        dr.forEach(function (q) { q.ns = 1; q.na = 1; });
        return dr;
      }
      /* D-294: decor clasic (Provence). Forme desenate din primitive; cotele sunt estimări de pe imagine, nu de catalog. */
      case "sconce": {   /* aplică: ancora e la pardoseală, abajurul la ~1750 mm; z = −100 e peretele */
        var sc = [S([0, 1640, -94], [32, 52, 8], "metal", "main"), C([0, 1622, -56], [6, 6, 80], "metal", "main", [90, 0, 0]), S([0, 1622, -14], [11, 11, 11], "metal", "main"),
          C([0, 1650, -14], [6, 6, 56], "metal", "main"), C([0, 1682, -14], [20, 14, 10], "metal", "main"), C([0, 1715, -14], [9, 9, 60], "cer", "#f4efe2"),
          C([0, 1772, -14], [54, 88, 138], "paper", "#f0d3a0")];
        for (var s1 = 0; s1 < 9; s1++) { var sa1 = Math.PI * s1 / 8; sc.push(S([0, 1604 - 30 * Math.sin(sa1), -88 + 74 * s1 / 8], [6, 6, 7], "metal", "main")); }
        sc.forEach(function (q) { q.na = 1; }); return sc;
      }
      case "hydrangea": {   /* hortensii crem într-un vas rotund: cinci capete din flori mici, frunze late dedesubt */
        var hy = [S([0, 78, 0], [98, 78, 98], "cer", "main"), C([0, 152, 0], [58, 66, 22], "cer", "main"), C([0, 4, 0], [56, 56, 8], "cer", "main")];
        [[0, 330, 10, 92], [-104, 268, 22, 82], [102, 276, 14, 84], [-40, 262, 96, 78], [62, 256, 88, 74], [-30, 290, -84, 80], [56, 300, -76, 78]].forEach(function (h, hi) {
          hy.push(S([h[0], h[1], h[2]], [h[3] * 0.86, h[3] * 0.76, h[3] * 0.86], "leaf", hi % 3 === 1 ? "#dfe3bd" : "#e9e6cc"));
          for (var f1 = 0; f1 < 46; f1++) {
            var ph = Math.acos(1 - 2 * (f1 + 0.5) / 46), th1 = f1 * 2.39996, rr = h[3] * 0.93, sp1 = 13 + (f1 % 3) * 2;
            hy.push(S([h[0] + rr * Math.sin(ph) * Math.cos(th1), h[1] + rr * 0.86 * Math.cos(ph), h[2] + rr * Math.sin(ph) * Math.sin(th1)], [sp1, sp1 * 0.7, sp1], "leaf", ["#f4f0dc", "#eef0d2", "#e2e8bf"][f1 % 3]));
          }
        });
        for (var lf1 = 0; lf1 < 14; lf1++) leafAt(hy, 0, 168, 0, 175, 74, lf1 * 137.5, 72 + (lf1 % 3) * 12, lf1 % 2 ? "#4f6238" : LEAF, 3);
        return hy;
      }
      case "photoframe": {   /* ramă foto cu paspartu, ușor înclinată pe spate */
        var fx = [-10, 0, 0], tz = 10 * Math.PI / 180;
        var pf = function (y, z, d, m, c, rd) { return B([0, 116 + (y * Math.cos(tz) + z * Math.sin(tz)), z * Math.cos(tz) - y * Math.sin(tz)], d, m, c, rd, fx); };
        var fo = [pf(0, 0, [170, 220, 14], "wood", "main", 3), pf(0, 8, [146, 196, 3], "paper", "#fbf8f0"), pf(4, 10, [92, 126, 2], "paper", "#8f8a80"),
          pf(26, 11.5, [30, 36, 1.5], "paper", "#cfc8ba", 1), pf(-22, 11.5, [58, 56, 1.5], "paper", "#5b574f", 1), pf(99, 8, [170, 9, 5], "wood", "main", 2), pf(-99, 8, [170, 9, 5], "wood", "main", 2)];
        fo.push(B([0, 60, -42], [36, 120, 4], "wood", "#8a7a62", 0, [16, 0, 0])); return fo;
      }
      case "lantern": {   /* felinar cu patru stâlpi, geamuri, lumânare și acoperiș piramidal */
        var ln = [B([0, 10, 0], [200, 20, 200], "metal", "main", 3), B([0, 26, 0], [180, 12, 180], "metal", "main", 2), B([0, 372, 0], [196, 14, 196], "metal", "main", 2)];
        [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(function (q) { ln.push(B([q[0] * 82, 199, q[1] * 82], [12, 334, 12], "metal", "main", 1)); });
        [[0, 1], [0, -1], [1, 0], [-1, 0]].forEach(function (q) {
          ln.push(B([q[0] * 82, 199, q[1] * 82], q[0] ? [2, 332, 152] : [152, 332, 2], "glass", "#ffffff"));
          ln.push(B([q[0] * 84, 199, q[1] * 84], q[0] ? [4, 334, 6] : [6, 334, 4], "metal", "main"));
          ln.push(B([q[0] * 84, 285, q[1] * 84], q[0] ? [4, 6, 152] : [152, 6, 4], "metal", "main"));
        });
        for (var rf = 0; rf < 7; rf++) ln.push(B([0, 386 + rf * 13, 0], [190 - rf * 21, 14, 190 - rf * 21], "metal", "main", 2));
        ln.push(B([0, 490, 0], [44, 34, 44], "metal", "main", 3), B([0, 512, 0], [58, 10, 58], "metal", "main", 2), S([0, 526, 0], [9, 12, 9], "metal", "main"));
        for (var rg = 0; rg < 12; rg++) { var ra = rg * Math.PI / 6; ln.push(S([24 * Math.cos(ra), 560 + 24 * Math.sin(ra), 0], [5, 5, 4], "metal", "main")); }
        ln.push(C([0, 97, 0], [36, 36, 130], "paper", "#f6ecd3"), S([0, 178, 0], [7, 17, 7], "paper", "#ffc163")); return ln;
      }
      case "candlesticks": {   /* două sfeșnice strunjite, înălțimi diferite, cu lumânări */
        var cs = [];
        [[-62, 0, 190], [62, 18, 250]].forEach(function (q) {
          var x = q[0], z = q[1], h = q[2];
          cs.push(C([x, 8, z], [44, 50, 16], "wood", "main"), C([x, 24, z], [24, 38, 18], "wood", "main"), S([x, 52, z], [22, 22, 22], "wood", "main"), C([x, h / 2 + 20, z], [11, 16, h - 60], "wood", "main"),
            S([x, h - 40, z], [20, 16, 20], "wood", "main"), C([x, h - 14, z], [38, 22, 18], "wood", "main"), C([x, h + 45, z], [27, 27, 100], "paper", "#f7f0dc"), S([x, h + 106, z], [5, 13, 5], "paper", "#ffc163"));
        }); return cs;
      }
      case "wreath": {   /* coroniță de crenguțe, rezemată de spate */
        var wr = [];
        for (var w1 = 0; w1 < 40; w1++) {
          var wa = w1 * 9 * Math.PI / 180, wx = 104 * Math.cos(wa), wy = 128 + 104 * Math.sin(wa);
          wr.push(S([wx, wy, 0], [15, 15, 13], "wood", w1 % 2 ? "#6f6650" : "#59543f"));
          for (var w2 = 0; w2 < 3; w2++) { var wt = w1 * 47 + w2 * 120, wl = 46 + (w1 % 3) * 6, wc = Math.cos(wa) * (w2 === 1 ? -0.5 : 0.8);
            wr.push(Lf([wx + 13 * wc, wy + 13 * Math.sin(wa) * (w2 === 1 ? -0.5 : 0.8), 8 + w2 * 3], [12, wl, 2], "leaf", [LEAF, LEAF3, "#7d8068"][w2], [0, wt % 60 - 30, w1 * 9 + (w2 - 1) * 42])); }
        } return wr;
      }
      case "trailplant": {   /* plantă curgătoare în ghiveci: smoc deasupra, lujere care coboară peste marginea raftului (spre +z) */
        var tp = [Lt([0, 0, 0], "pot", "cer", "main", 0.5), C([0, 118, 0], [38, 38, 4], "soil", SOIL)];
        for (var t1 = 0; t1 < 46; t1++) leafAt(tp, 0, 118, 0, 78 + (t1 % 4) * 14, 30, t1 * 137.5, 24 + (t1 % 6) * 14, t1 % 3 ? "#5f7a3e" : "#7f9a55", 2.5);
        [[-70, 250], [-38, 330], [-6, 210], [30, 360], [64, 280]].forEach(function (q, qi) {
          var n = Math.round(q[1] / 24);
          for (var j = 0; j < n; j++) { var yy = 112 - j * 24, xx = q[0] * (0.7 + j * 0.03), zz = 84 + (j < 2 ? j * 6 : 12) + (qi % 2) * 6;
            tp.push(C([xx, yy - 10, zz], [1.6, 1.6, 26], "leaf", "#6f7f4d"));
            tp.push(Lf([xx - 15, yy, zz + 3], [22, 34, 2.5], "leaf", j % 2 ? "#6d8a48" : "#5f7a3e", [12, 0, 62]), Lf([xx + 15, yy - 12, zz + 3], [22, 34, 2.5], "leaf", j % 2 ? "#5f7a3e" : "#83a05c", [12, 0, -62])); }
        }); return tp;
      }
      case "lavender": {   /* lavandă în ghiveci */
        var lv = [Lt([0, 0, 0], "pot", "cer", "main", 0.42), C([0, 98, 0], [32, 32, 4], "soil", SOIL)];
        for (var v1 = 0; v1 < 34; v1++) { var va = v1 * 2.39996, vt = (6 + (v1 % 7) * 5) * Math.PI / 180, vl = 130 + (v1 % 5) * 16, vx = Math.sin(vt) * Math.cos(va), vz = Math.sin(vt) * Math.sin(va), vy = Math.cos(vt);
          lv.push(C([vx * vl / 2, 100 + vy * vl / 2, vz * vl / 2], [1.4, 1.8, vl], "leaf", "#7f8c66", [0, -va * 180 / Math.PI, -vt * 180 / Math.PI]));
          for (var v2 = 0; v2 < 4; v2++) lv.push(S([vx * (vl + v2 * 11), 100 + vy * (vl + v2 * 11), vz * (vl + v2 * 11)], [6.5 - v2, 7, 6.5 - v2], "leaf", v2 % 2 ? "#8a7fa8" : "#6f638f")); }
        return lv;
      }
      case "wallart": {   /* tablou lat pe perete, ancora la pardoseală, centrul la 1650 mm; z = −20 e peretele */
        var wa1 = [B([0, 1650, 0], [1100, 720, 34], "paper", "main", 2), B([0, 1520, 18], [900, 16, 2], "paper", "#7e9096"), B([0, 1700, 18], [820, 12, 2], "paper", "#93a3a6")];
        for (var a1 = 0; a1 < 9; a1++) { var ax1 = -400 + a1 * 100, ah = 60 + (a1 * 37) % 50; wa1.push(B([ax1, 1528 + ah / 2, 18], [46 + (a1 * 13) % 24, ah, 2], "paper", a1 % 2 ? "#a9b7b8" : "#6f848b", 1));
          for (var a2 = 0; a2 < 5; a2++) wa1.push(Lf([ax1 + (a2 - 2) * 13, 1528 + ah + 34, 19], [12, 74, 1.5], "leaf", a2 % 2 ? "#8ba09f" : "#6d8587", [0, 0, (2 - a2) * 20])); }
        for (var a3 = 0; a3 < 7; a3++) { var ax3 = -340 + a3 * 112; wa1.push(B([ax3, 1734, 18], [40, 56, 2], "paper", a3 % 2 ? "#839599" : "#b1bdbb", 1));
          for (var a4 = 0; a4 < 4; a4++) wa1.push(Lf([ax3 + (a4 - 1.5) * 14, 1792, 19], [13, 66, 1.5], "leaf", a4 % 2 ? "#96a8a5" : "#748a8c", [0, 0, (1.5 - a4) * 24])); }
        return wa1;
      }
      case "farmtable": {   /* masă de fermă din lemn, cu picioare strunjite; numai decor (masa de executat se face din tipul «Masă») */
        var ft = [], brd = 6, bw1 = 900 / brd;
        for (var b1 = 0; b1 < brd; b1++) ft.push(B([0, 741, -450 + (b1 + 0.5) * bw1], [1760, 38, bw1 - 3], "wood", "main", 2));
        [-1, 1].forEach(function (s) { ft.push(B([s * 836, 741, 0], [84, 39, 900], "wood", "main", 3), B([s * 770, 668, 0], [26, 104, 700], "wood", "main", 1), B([0, 668, s * 366], [1500, 104, 26], "wood", "main", 1));
          [-1, 1].forEach(function (z) { var X = s * 770, Z = z * 366;
            ft.push(B([X, 655, Z], [86, 132, 86], "wood", "main", 3), C([X, 570, Z], [30, 40, 40], "wood", "main"), S([X, 530, Z], [44, 26, 44], "wood", "main"), C([X, 330, Z], [42, 26, 380], "wood", "main"), S([X, 128, Z], [38, 22, 38], "wood", "main"), C([X, 55, Z], [32, 22, 110], "wood", "main")); }); });
        return ft;
      }
      case "crosschair": {   /* scaun de lemn cu spătar în X */
        var cc = [B([0, 456, 10], [440, 26, 420], "wood", "main", 10)];
        [-1, 1].forEach(function (s) { cc.push(C([s * 185, 222, 185], [17, 13, 444], "wood", "main"), C([s * 188, 222, -190], [17, 13, 444], "wood", "main"), C([s * 192, 670, -222], [13, 17, 440], "wood", "main", [-9, 0, 0]),
          B([0, 646, -217], [16, 470, 12], "wood", "main", 3, [-9, 0, s * 50]), C([s * 186, 190, 0], [9, 9, 370], "wood", "main", [90, 0, 0])); });
        cc.push(B([0, 862, -254], [452, 84, 24], "wood", "main", 10, [-9, 0, 0]), B([0, 496, -196], [380, 34, 18], "wood", "main", 4, [-9, 0, 0]), C([0, 190, 0], [9, 9, 368], "wood", "main", [0, 0, 90]));
        return cc;
      }
      case "vase": return [Lt([0, 0, 0], "vase", "cer")];
      case "branch": {
        var o = [Lt([0, 0, 0], "vase", "cer", 0.92)];
        /* ramuri de măslin: tulpini subțiri înclinate, cu perechi de frunze înguste alungite, argintii */
        var st = [[-11, 25, 520], [6, 160, 600], [14, 290, 470], [-4, 60, 400], [19, 215, 360]];
        st.forEach(function (q, i) {
          var tl = q[0] * Math.PI / 180, az = q[1], len = q[2] * 0.9, ca2 = Math.cos(az * Math.PI / 180), sa2 = Math.sin(az * Math.PI / 180);
          var sx = Math.sin(tl) * ca2, sz = -Math.sin(tl) * sa2, sy = Math.cos(tl), by = 255;
          o.push(C([sx * len / 2, by + sy * len / 2, sz * len / 2], [2.2, 3.4, len], "wood", BARK, [0, az, -q[0]]));
          for (var k = 0; k < 12; k++) {
            var f = 0.22 + k * 0.064, px = sx * len * f, py = by + sy * len * f, pz = sz * len * f, ll = 78 - k * 3;
            leafAt(o, px, py, pz, ll, 15, az + 90 + (k % 2 ? 180 : 0) + k * 9, 58 + (k % 3) * 7, k % 2 ? LEAF3 : LEAF2, 2.5);
          }
          leafAt(o, sx * len, by + sy * len, sz * len, 62, 13, az, q[0] + 18, LEAF3, 2.5);
        });
        return o;
      }
      case "books": {
        var b = [];
        bookLying(b, 0, 0, 0, 262, 34, 190, "main", 0);
        bookLying(b, 8, 34, -4, 238, 28, 174, BOOK2, 5);
        bookLying(b, -6, 62, 2, 222, 24, 164, BOOK3, -4);
        return b;
      }
      case "bookrow": {
        var r = [], x = -138, i, th = [24, 33, 21, 38, 28, 22, 34, 26], hh = [250, 270, 235, 275, 245, 262, 228, 214];
        for (i = 0; i < 7; i++) { bookUpright(r, x + th[i] / 2, 0, 0, th[i], hh[i], 188 - (i % 3) * 8, i === 0 ? "main" : SPINES[i % SPINES.length], 0); x += th[i] + 1.5; }
        bookUpright(r, x + 6 + th[7] / 2 * 0.9, 0, 4, th[7], hh[7], 180, SPINES[2], 13);
        return r;
      }
      case "lightbooks": {   /* cărți îmbrăcate în hârtie deschisă, ultima înclinată */
        var lb = [], lx = -140, lc = ["main", "#e9e2d3", "#f1ece0", "#dfd6c4"], lw = [30, 24, 34, 27, 31, 25, 33, 28];
        lw.forEach(function (w, k) { if (k < 7) { bookUpright(lb, lx + w / 2, 0, 0, w, 236 + (k * 7) % 18, 176 + (k % 3) * 6, lc[k % 4], 0); lx += w + 1.5; } });
        bookUpright(lb, lx + 34, 0, 3, 28, 236, 176, lc[1], 13); return lb;
      }
      case "bowl": return [Lt([0, 0, 0], "bowl", "cer")];
      case "ceramic": return [Lt([0, 0, 0], "ceramic", "cer")];
      case "sofa": {
        var f = [];
        [[-1020, -380, 8], [1020, -380, -8], [-1020, 380, 8], [1020, 380, -8]].forEach(function (l) {
          f.push(C([l[0], 34, l[1]], [8, 13, 68], "wood", BARK, [0, 0, l[2]]));
          f.push(C([l[0] + l[2] * 0.7, 3, l[1]], [14, 14, 6], "metal", METAL));
        });
        f.push(B([0, 205, 0], [2200, 290, 950], "fab", "main", 26));
        f.push(B([0, 56, 380], [2160, 14, 30], "fab", "acc", 4));                     /* soclul din față, mai închis */
        [-620, 0, 620].forEach(function (x) {
          f.push(B([x, 425, 70], [606, 130, 780], "fab", "main", 40));
          f.push(C([x, 487, 458], [6, 6, 600], "fab", "acc", [0, 0, 90]));            /* cordon pe muchia din față a pernei de ședere */
          f.push(C([x, 487, -318], [6, 6, 600], "fab", "acc", [0, 0, 90]));
          f.push(B([x, 570, -330], [606, 340, 190], "fab", "main", 50, [-9, 0, 0]));
          f.push(C([x - 0.5, 744, -359], [6, 6, 600], "fab", "acc", [0, 0, 90]));      /* cordon pe muchia de sus a spătarului */
          f.push(B([x, 566, -250], [560, 2, 30], "fab", "acc", 0, [-9, 0, 0]));       /* cusătură orizontală pe spătar */
        });
        [-1015, 1015].forEach(function (x) {
          f.push(B([x, 330, 20], [170, 540, 900], "fab", "main", 40));
          f.push(C([x, 604, 20], [5, 5, 800], "fab", "acc", [90, 0, 0]));             /* cordon pe brațul canapelei */
        });
        return f;
      }
      case "coffee": return [
        B([0, 165, 0], [1100, 330, 600], "stone", "main", 6), B([0, 345, 0], [1100, 30, 600], "stone", "acc", 6),
        B([0, 48, 0], [1060, 90, 560], "stone", "acc", 4)];
      case "rug": return [B([0, 7, 0], [2400, 14, 1700], "fab", "main", 4), B([0, 15, 0], [2300, 2, 1600], "fab", "acc", 1)];
      case "plant": {
        var p = [Lt([0, 0, 0], "pot", "cer", 0.85), C([0, 205, 0], [64, 64, 3], "soil", SOIL)];
        p.push(C([0, 440, 0], [6, 10, 480], "wood", BARK));
        var N = 30, ii;
        for (ii = 0; ii < N; ii++) {
          var fr = ii / (N - 1), yy = 300 + fr * 520, len = 190 - fr * 70 + (ii % 3) * 8, wid = 84 - fr * 26, az = ii * 137.5, tl = 70 - fr * 34 + (ii % 2) * 6;
          var rr = 6 + (1 - fr) * 6; leafAt(p, Math.cos(az * Math.PI / 180) * rr, yy, -Math.sin(az * Math.PI / 180) * rr, len, wid, az, tl, ii % 3 ? LEAF : LEAF2, 4);
        }
        leafAt(p, 0, 800, 0, 120, 58, 20, 10, LEAF2, 4);
        return p;
      }
      case "lamp": return [
        Lt([0, 0, 0], "lampbase", "metal", METAL, 1.1), C([0, 700, 0], [7, 7, 1260], "metal", METAL),
        C([0, 1380, 0], [140, 175, 240], "paper", PAPER), C([0, 1264, 0], [8, 8, 30], "metal", METAL)];
      case "tlamp": return [
        Lt([0, 0, 0], "lampbase", "cer", "main", 0.95), C([0, 200, 0], [9, 9, 160], "metal", METAL),
        C([0, 330, 0], [78, 118, 150], "paper", PAPER)];
      case "mattress": {   /* D-324: singurul obiect cu mărime proprie (cât patul pe care stă) */
        var mw = (it && it.w) || 1600, md = (it && it.d) || 1900;
        return [B([0, 98, 0], [mw, 196, md], "fab", "main", 45), B([0, 22, 0], [mw + 3, 10, md + 3], "fab", "acc", 5), B([0, 174, 0], [mw + 3, 10, md + 3], "fab", "acc", 5), B([0, 100, 0], [mw - 100, 200, md - 100], "fab", "main", 8)];
      }
      case "cushion": return [Pw([0, 200, 0], [400, 400, 110], "fab", "main", [-12, 0, 0])];
      case "chair": return [
        C([-195, 225, -205], [10, 8, 450], "wood", OAKL), C([195, 225, -205], [10, 8, 450], "wood", OAKL),
        C([-195, 225, 200], [10, 8, 450], "wood", OAKL), C([195, 225, 200], [10, 8, 450], "wood", OAKL),
        B([0, 492, 0], [470, 84, 500], "fab", "main", 32),
        B([0, 710, -228], [450, 380, 62], "fab", "main", 34, [-9, 0, 0])];
      /* lustră liniară: bară 1800 × 70 la 1700 mm de la pardoseală (≈ 950 mm peste blatul unei mese), două tije până la tavanul de 2700 mm; la alt tavan tijele rămân cele de aici (estimare) */
      case "pendant": return [
        C([-700, 2225, 0], [3, 3, 950], "metal", METAL), C([700, 2225, 0], [3, 3, 950], "metal", METAL),
        B([0, 1740, 0], [1800, 40, 76], "metal", "main", 8),
        B([0, 1716, 0], [1760, 8, 58], "paper", PAPER)];
      case "wineglasses": return [-90, 0, 90].map(function (x, i) { return Lt([x, 0, i === 1 ? -14 : 6], "wineglass", "glass"); });
      case "tumblers": return [-84, 0, 84].map(function (x, i) { return Lt([x, 0, i === 1 ? 10 : -6], "tumbler", "glass"); });
      case "decanter": return [Lt([0, 0, 0], "decanter", "glass")];
      case "winerow": {   /* trei sticle de vin în picioare, cu etichetă */
        var wr = [];
        [-100, 0, 100].forEach(function (x, i) {
          wr.push(Lt([x, 0, 0], "wine", "bottle"));
          wr.push(C([x, 100, 0], [40.6, 40.6, 80], "paper", i === 1 ? "#e8e0cc" : "#d9d2c0"), C([x, 291, 0], [17, 17, 24], "metal", i === 2 ? "#8e2f35" : "#2a2a2a"));
        });
        return wr;
      }
      case "spirits": {   /* trei sticle de băuturi, forme diferite, cu lichid chihlimbariu */
        var AM = ["#8a4b18", "#a8641f", "#6e3714"], CAP2 = "#2a2a2a";
        return [
          B([-100, 90, 0], [78, 180, 52], "gloss", AM[0], 12), C([-100, 200, 0], [15, 15, 40], "gloss", AM[0]), C([-100, 233, 0], [19, 19, 28], "metal", CAP2), B([-100, 85, 27], [56, 72, 2], "paper", PAPER, 2),
          S([0, 70, 0], [62, 70, 46], "gloss", AM[1]), C([0, 160, 0], [14, 14, 60], "gloss", AM[1]), S([0, 205, 0], [22, 22, 22], "metal", METAL),
          C([100, 105, 0], [36, 36, 210], "gloss", AM[2]), C([100, 225, 0], [14, 14, 36], "gloss", AM[2]), C([100, 252, 0], [17, 17, 26], "metal", CAP2), C([100, 100, 0], [36.8, 36.8, 74], "paper", PAPER)];
      }
      case "bottles": {   /* cinci sticle culcate, cu gâtul spre cameră (+z); pas 100 mm — pentru portsticlă */
        var bt = [], cap = ["#c9a45a", "#8e2f35", "#d8d2c4", "#2a2a2a", "#8e2f35"];
        [-200, -100, 0, 100, 200].forEach(function (x, i) {
          bt.push({ s: "lathe", pr: "wine", p: [x, 41, -150], d: [1, 1, 1], m: "bottle", c: "main", rot: [90, 0, 0] });
          bt.push(C([x, 41, 158], [16.5, 16.5, 22], "metal", cap[i], [90, 0, 0]));
        });
        return bt;
      }
      case "plates": { var pl = [], k; for (k = 0; k < 5; k++) pl.push(Lt([0, k * 11, 0], "plate", "cer")); return pl; }
      case "chairwood": {   /* scaun cu cadru de stejar, șezut subțire și spătar curbat tapițate (spătarul spre -z) */
        var W = "#b08d63", ch = [];
        [[-205, -200, -5], [205, -200, -5]].forEach(function (l) { ch.push(C([l[0], 225, l[1]], [20, 13, 455], "wood", W, [l[2], 0, 0])); ch.push(C([l[0], 610, l[1] - 24], [16, 20, 330], "wood", W, [-5, 0, 0])); });
        [[-205, 200, 5], [205, 200, 5]].forEach(function (l) { ch.push(C([l[0], 210, l[1]], [19, 12, 425], "wood", W, [l[2], 0, 0])); });
        ch.push(B([0, 420, 0], [456, 34, 456], "wood", W, 10));
        ch.push(B([0, 466, 8], [468, 60, 470], "fab", "main", 26));
        ch.push(B([0, 692, -226], [440, 270, 46], "fab", "main", 40, [-7, 0, 0]));
        return ch;
      }
      /* lustră liniară scurtă: bară 1500 × 40 la 1885 mm, fire la ±245 mm până la tavanul de 2700 mm (cote de desen) */
      case "pendantshort": return [
        C([-245, 2302, 0], [1.6, 1.6, 796], "metal", "main"), C([245, 2302, 0], [1.6, 1.6, 796], "metal", "main"),
        B([0, 1885, 0], [1500, 38, 52], "metal", "main", 8),
        B([0, 1862, 0], [1470, 8, 40], "paper", PAPER)];
      case "curtain": {   /* perdea în falduri: cilindri alternați în adâncime, de la pardoseală până la șină */
        var cu = [], q;
        for (q = 0; q < 9; q++) cu.push(C([-184 + q * 46, 1325, q % 2 ? 22 : -22], [27, 34, 2646], "sheer", "main"));
        return cu;
      }
      case "glazing": {   /* perete vitrat cu tocuri subțiri închise și exterior luminos (spatele spre -z) */
        var gz = [B([0, 1225, -10], [2400, 2450, 8], "sky", "#eef2ee")];
        [-1185, -395, 395, 1185].forEach(function (x) { gz.push(B([x, 1225, 8], [44, 2450, 44], "metal", "main", 3)); });
        [22, 2428].forEach(function (y) { gz.push(B([0, y, 8], [2400, 44, 44], "metal", "main", 3)); });
        return gz;
      }
      /* D-290 (bucătăria din clipuri): aparate încorporate — panou de sticlă neagră, mâner, ecran; grosimea de 30 mm e doar fața vizibilă */
      case "oven": return [
        B([0, 205, 0], [596, 408, 24], "gloss", "main", 3), B([0, 372, 14], [592, 62, 4], "gloss", "#0e0f10"),
        B([0, 374, 17], [70, 22, 2], "paper", "#5d6a72"), B([0, 178, 14], [520, 230, 4], "gloss", "#1d1f21"),
        C([0, 318, 34], [7, 7, 440], "metal", "#b8ab96", [0, 0, 90]), B([0, 20, 14], [592, 36, 4], "metal", "#8f8578")];
      case "coffeemachine": return [
        B([0, 180, 0], [596, 358, 24], "gloss", "main", 3), B([0, 322, 14], [592, 56, 4], "gloss", "#0e0f10"),
        B([0, 324, 17], [66, 20, 2], "paper", "#5d6a72"), B([0, 165, 13], [330, 190, 4], "soil", "#050505"),
        B([0, 228, 26], [58, 68, 24], "metal", "#c9c6c0", 4), C([-14, 188, 30], [6, 6, 22], "metal", "#9a968f"), C([14, 188, 30], [6, 6, 22], "metal", "#9a968f"),
        B([0, 72, 22], [330, 8, 20], "metal", "#3a3a3a")];
      case "hob": return [B([0, 4, 0], [600, 7, 400], "gloss", "main", 2)];
      case "hood": return [B([0, 6, 0], [600, 12, 260], "metal", "main", 2), B([0, 1, 40], [520, 2, 120], "paper", PAPER)];
      case "sink": return [
        B([0, 1.5, 0], [600, 3, 420], "soil", "#4a3f33", 1), B([0, 3.2, 8], [548, 1, 356], "soil", "#1f1a15"),
        B([0, 3.2, -176], [548, 1, 14], "soil", "#6a5b48")];
      case "faucet": {   /* baterie gât de lebădă: corp, coloană, arc din segmente și pipă în jos (spre +z) */
        var fa = [C([0, 9, 0], [30, 30, 18], "metal", "main"), C([0, 70, 0], [23, 23, 110], "metal", "main"), C([-44, 92, 0], [9, 9, 60], "metal", "main", [0, 0, 90]),
          C([-66, 140, 0], [5, 5, 96], "metal", "main"), C([0, 235, 0], [13, 13, 240], "metal", "main")];
        var R = 90, i0, a0, a1, y0 = 355;
        for (i0 = 0; i0 < 9; i0++) {
          a0 = Math.PI * (1 - i0 / 9); a1 = Math.PI * (1 - (i0 + 1) / 9);
          var z0 = R + R * Math.cos(a0), z1 = R + R * Math.cos(a1), h0 = y0 + R * Math.sin(a0), h1 = y0 + R * Math.sin(a1);
          var len = Math.hypot(z1 - z0, h1 - h0) + 6, ang = Math.atan2(z1 - z0, h1 - h0) * 180 / Math.PI;
          fa.push(C([0, (h0 + h1) / 2, (z0 + z1) / 2], [13, 13, len], "metal", "main", [ang, 0, 0]));
        }
        fa.push(C([0, 320, 2 * R], [14, 14, 74], "metal", "main"), C([0, 278, 2 * R], [17, 17, 26], "metal", "main"));
        return fa;
      }
      case "board": return [B([-40, 11, 0], [440, 22, 230], "wood", "main", 8), B([222, 11, 0], [110, 20, 52], "wood", "main", 10)];
      case "cups": return [
        C([0, 40, 0], [58, 46, 80], "cer", "main"), C([2, 122, 0], [56, 44, 78], "cer", "main"),
        B([-62, 126, 0], [26, 40, 12], "cer", "main", 6)];
      case "saucers": return [
        Lt([0, 0, 0], "plate", "cer"), Lt([0, 14, 0], "plate", "cer", "main", 0.96), Lt([0, 28, 0], "plate", "cer", "main", 0.9),
        C([0, 84, 0], [52, 36, 68], "cer", "main")];
      case "smallbowls": return [
        C([-55, 12, 0], [26, 34, 24], "cer", "main"), Lt([-55, 24, 0], "bowl", "cer", "main", 0.55),
        Lt([62, 0, 14], "bowl", "cer", "main", 0.42)];
      case "utensils": {
        var ut = [C([0, 80, 0], [60, 56, 160], "cer", "main")], W2 = "#a87d52";
        [[-22, -8, -14], [6, 4, 2], [30, -2, 15]].forEach(function (q) {
          ut.push(C([q[0] * 1.2, 215, q[1]], [6, 6, 170], "wood", W2, [0, 0, -q[2]]));
          ut.push(S([q[0] * 1.2 + q[2] * 1.5, 308, q[1]], [22, 36, 9], "wood", W2, [0, 0, -q[2]]));
        });
        return ut;
      }
      case "barstoolw": case "barstool": {   /* scaun de bar: cochilie tapițată (spătarul spre -z), patru picioare subțiri de stejar ușor evazate și cadru pentru picioare */
        var OA = t === "barstoolw" ? "#4a3022" : "#a9845c", bs = [];
        [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(function (q) { bs.push(C([q[0] * 185, 265, q[1] * 180], [19, 13, 536], "wood", OA, [-q[1] * 3.2, 0, q[0] * 3.2])); });
        bs.push(B([0, 200, 196], [388, 24, 22], "wood", OA, 6), B([0, 200, -196], [388, 24, 22], "wood", OA, 6), B([-200, 218, 0], [22, 22, 380], "wood", OA, 6), B([200, 218, 0], [22, 22, 380], "wood", OA, 6));
        bs.push(B([0, 572, 10], [460, 86, 440], "fab", "main", 40), B([0, 730, -196], [440, 300, 80], "fab", "main", 140, [-8, 0, 0]));
        bs.push(B([-212, 632, -70], [44, 100, 280], "fab", "main", 20), B([212, 632, -70], [44, 100, 280], "fab", "main", 20));
        return bs;
      }
      /* lustră liniară lungă: profil de 1800 la 1930 mm, două fire până la tavanul de 2700 mm (cote de desen) */
      case "pendantbar": return [
        C([-510, 2328, 0], [1.8, 1.8, 744], "metal", "main"), C([510, 2328, 0], [1.8, 1.8, 744], "metal", "main"),
        B([0, 1945, 0], [1800, 34, 50], "metal", "main", 6),
        B([0, 1924, 0], [1780, 9, 40], "paper", PAPER)];
      case "swivelchair": {   /* scaun de birou: cinci raze cu rotile, coloană, șezut rotunjit și cochilie de spătar (spătarul spre -z), tapițerie bouclé */
        var MT = "#33302c", sw = [];
        [0, 72, 144, 216, 288].forEach(function (a) {
          var r = a * Math.PI / 180, ca = Math.cos(r), sa = Math.sin(r);
          sw.push(B([ca * 150, 72, -sa * 150], [300, 26, 40], "metal", MT, 8, [0, a, 0]));
          sw.push(S([ca * 292, 32, -sa * 292], [30, 32, 30], "metal", "#1e1c1a"));
        });
        sw.push(C([0, 190, 0], [34, 42, 220], "metal", MT), C([0, 330, 0], [22, 22, 90], "metal", "#8d877c"), B([0, 388, 10], [240, 46, 260], "metal", MT, 10));
        sw.push(B([0, 468, 20], [560, 120, 520], "fab", "main", 58));
        sw.push(B([0, 700, -218], [520, 440, 100], "fab", "main", 150, [-9, 0, 0]));
        sw.push(B([-244, 588, -96], [72, 190, 290], "fab", "main", 36, [-4, 0, 0]), B([244, 588, -96], [72, 190, 290], "fab", "main", 36, [-4, 0, 0]));
        return sw;
      }
      case "tasklamp": {   /* lampă de birou: talpă rotundă, tijă verticală, braț scurt și cap cilindric aplecat; cablul merge la o mufă din blat (-x) */
        var tk = [C([0, 9, 0], [78, 82, 18], "metal", "main"), C([0, 232, 0], [6, 6, 428], "metal", "main"), C([40, 446, 0], [6, 6, 80], "metal", "main", [0, 0, 90])];
        tk.push(C([104, 418, 0], [34, 34, 130], "metal", "main", [0, 0, 32]), C([136, 367, 0], [27, 27, 6], "paper", PAPER, [0, 0, 32]));
        tk.push(B([-190, 2, 12], [110, 3, 70], "metal", "#2b2824", 1), B([-106, 5, 8], [130, 5, 5], "metal", "#1e1c1a", 1));
        return tk;
      }
      case "desktray": return [
        B([0, 8, 0], [340, 16, 130], "stone", "main", 3), B([0, 22, -59], [340, 12, 12], "stone", "main", 2), B([0, 22, 59], [340, 12, 12], "stone", "main", 2),
        B([-164, 22, 0], [12, 12, 106], "stone", "main", 2), B([164, 22, 0], [12, 12, 106], "stone", "main", 2),
        C([-14, 22, 6], [6, 6, 150], "metal", "#1e1c1a", [0, 0, 90]), C([76, 22, 6], [6.5, 6.5, 26], "metal", METAL, [0, 0, 90])];
      /* șina de lumină: cadru negru îngust sub un tavan de 2700 mm, cu două tronsoane luminoase pe latura din spate */
      case "lighttrack": {
        var lt = [];
        [-1200, 1200].forEach(function (z) { lt.push(B([0, 2694, z], [3400, 10, 40], "metal", "main", 1)); });
        [-1700, 1700].forEach(function (x) { lt.push(B([x, 2694, 0], [40, 10, 2440], "metal", "main", 1)); });
        [-950, 950].forEach(function (x) { lt.push(B([x, 2687, -1200], [460, 4, 24], "paper", PAPER, 1)); });
        lt.forEach(function (q) { q.ns = 1; q.na = 1; });
        return lt;
      }
      case "blanket": return [
        B([0, 28, 0], [1300, 56, 500], "fab", "main", 18), B([40, 80, 6], [1160, 46, 440], "fab", "acc", 16, [0, 3, 0]),
        B([40, 106, 6], [1100, 4, 380], "fab", "main", 2, [0, 3, 0])];
    }
    return [];
  }
  /* a doua culoare fixă a tipurilor care o cer (`acc`) */
  var ACC = { ceramic: "#cfc3ae", plant: "#cdbba0", coffee: "#d4c7b0", blanket: "#e9e1d2", bowl: "#2f2a26", books: "#d9cdb6", sofa: "#cfc5b0", rug: "#d6c9b0", cushion: "#d6cdb8" };

  /* ------------------------------------------------------------------ igienizare (D-252): intră orice, iese o listă curată */
  function num(v, lo, hi, dflt) { v = +v; if (!isFinite(v)) return dflt; return v < lo ? lo : v > hi ? hi : v; }
  function okId(s) { return typeof s === "string" && /^[A-Za-z0-9_-]{1,16}$/.test(s); }
  function okHex(s) { return typeof s === "string" && /^#[0-9a-fA-F]{6}$/.test(s); }
  function okColor(c) { return typeof c === "string" && (palHex(c) || okHex(c)) ? c : null; }
  function hexOf(c) { return palHex(c) || (okHex(c) ? c : "#cccccc"); }
  function nextId(list) {
    var used = {}, n = 1; (list || []).forEach(function (it) { used[it.id] = 1; });
    while (used["d" + n]) n++;
    return "d" + n;
  }
  /* o listă de elemente; elementele fără tip cunoscut se omit (se numără în `dropped`) */
  function sanitize(list, stat) {
    var out = [], used = {}, dropped = 0;
    if (!Array.isArray(list)) list = [];
    list.forEach(function (it) {
      if (out.length >= MAX_ITEMS) { dropped++; return; }
      if (!it || typeof it !== "object" || !Object.prototype.hasOwnProperty.call(CATALOG, it.t)) { dropped++; return; }
      var d = CATALOG[it.t], id = okId(it.id) && !used[it.id] ? it.id : null;
      if (!id) { var n = 1; while (used["d" + n]) n++; id = "d" + n; }
      used[id] = 1;
      var o = {
        id: id, t: it.t, c: okColor(it.c) || d.c,
        x: Math.round(num(it.x, -200000, 200000, 0) * 10) / 10, y: Math.round(num(it.y, -2000, 12000, 0) * 10) / 10, z: Math.round(num(it.z, -200000, 200000, 0) * 10) / 10,
        r: ((Math.round(num(it.r, -3600, 3600, 0)) % 360) + 360) % 360,
        s: Math.round(num(it.s, SCALE_LOW, SCALE_MAX, 1) * 1e4) / 1e4,   /* 0,855 rămâne 0,855 după restaurare (D-336) */
        on: ON.indexOf(it.on) >= 0 ? it.on : d.on, sn: it.sn === 0 || it.sn === false ? 0 : 1
      };
      if (okId(it.g)) o.g = it.g;
      if (it.t === "mattress") { o.w = Math.round(num(it.w, 500, 2600, d.w)); o.d = Math.round(num(it.d, 800, 2600, d.d)); }
      out.push(o);
    });
    if (stat) stat.dropped = dropped;
    return out;
  }

  /* ------------------------------------------------------------------ suprafețe și ancorare */
  /* boxes = cutiile camerei (`roomBoxes()`): rafturile, capacele corpurilor și blaturile au fața de sus orizontală */
  /* patru colțuri = dreptunghi rotit (nu la 90°) → centrul, rotirea și mărimea lui; altfel null */
  function quadOf(pc) {
    if (!pc || pc.length !== 4) return null;
    var ax = pc[1][0] - pc[0][0], az = pc[1][1] - pc[0][1], bx = pc[3][0] - pc[0][0], bz = pc[3][1] - pc[0][1], w = Math.hypot(ax, az), d = Math.hypot(bx, bz);
    if (w < 80 || d < 80 || Math.abs(ax * az) / (w * w) < .002 || Math.abs(ax * bx + az * bz) / (w * d) > .001 || Math.hypot(pc[0][0] + pc[2][0] - pc[1][0] - pc[3][0], pc[0][1] + pc[2][1] - pc[1][1] - pc[3][1]) > 1) return null;
    return { cx: (pc[0][0] + pc[2][0]) / 2, cz: (pc[0][1] + pc[2][1]) / 2, r: Math.atan2(-az, ax) * 180 / Math.PI, x0: -w / 2, x1: w / 2, z0: -d / 2, z1: d / 2 };
  }
  function surfacesFromBoxes(boxes, floorPoly) {
    var out = [], bottoms = [], pads = [], turned = [];
    (boxes || []).forEach(function (b) {
      if (!b || b.kind === "w") return;
      var r = b.rmRole;
      if (r !== "ripiano" && r !== "blat" && r !== "cielo" && r !== "base" && r !== "base_cielo" && r !== "cuscino") return;
      var x0 = +b.x0, x1 = +b.x1, z0 = +b.z0, z1 = +b.z1, y = +b.y1;
      if (!(isFinite(x0 + x1 + z0 + z1 + y)) || x1 - x0 < 80 || z1 - z0 < 80) return;
      var Q = quadOf(b.pc);
      if (Q) turned.push({ q: Q, x0: x0, z0: z0, y: y });
      if (r === "cuscino") { pads.push({ k: "shelf", x0: x0, x1: x1, z0: z0, z1: z1, y: y, mod: b.rmMod || null, low: 1 }); return; }   /* perna băncii: ce se trage pe bancă stă pe ea, nu în ea */
      if (r === "base" || r === "base_cielo") { bottoms.push({ k: "shelf", x0: x0, x1: x1, z0: z0, z1: z1, y: y, mod: b.rmMod || null, low: 1 }); return; }
      out.push({ k: r === "ripiano" ? "shelf" : "top", x0: x0, x1: x1, z0: z0, z1: z1, y: y, mod: b.rmMod || null, src: r });
    });
    /* fața de sus a corpului de sub un blat nu e o suprafață de lucru: obiectul ar dispărea sub blat */
    var tops = out.filter(function (q) { return q.src === "blat"; });
    out = out.filter(function (q) { return !(q.src === "cielo" && tops.some(function (w) { return q.x1 > w.x0 && q.x0 < w.x1 && q.z1 > w.z0 && q.z0 < w.z1 && w.y > q.y - 5 && w.y < q.y + 150; })); });
    out.forEach(function (q) { delete q.src; });
    /* D-322: fundul corpului e și el un raft (se pune o vază jos în dulap); stă după rafturi, ca «adaugă» să le ia întâi pe ele. La `base_cielo` numai placa de jos a corpului */
    bottoms.forEach(function (q) { if (!bottoms.some(function (w) { return w.mod === q.mod && w.y < q.y - 60 && w.x0 < q.x1 && w.x1 > q.x0 && w.z0 < q.z1 && w.z1 > q.z0; })) out.push(q); });
    out = out.concat(pads);
    /* D-327: raftul unui corp rotit liber e raftul rotit, nu dreptunghiul din jurul lui (colțurile acelea sunt în aer) */
    turned.forEach(function (T) { out.forEach(function (q) { if (q.cx == null && q.x0 === T.x0 && q.z0 === T.z0 && q.y === T.y) Object.assign(q, T.q); }); });
    if (floorPoly && floorPoly.length >= 3) {
      var X0 = 1e12, X1 = -1e12, Z0 = 1e12, Z1 = -1e12;
      floorPoly.forEach(function (p) { X0 = Math.min(X0, p[0]); X1 = Math.max(X1, p[0]); Z0 = Math.min(Z0, p[1]); Z1 = Math.max(Z1, p[1]); });
      out.push({ k: "floor", x0: X0, x1: X1, z0: Z0, z1: Z1, y: 0, mod: null });
    }
    return out;
  }
  function sizeOf(it) { var d = CATALOG[it.t] || { w: 100, d: 100 }; return it.t === "mattress" ? { w: it.w || d.w, d: it.d || d.d } : d; }
  function footprint(it) { var d = sizeOf(it), s = it.s || 1, a = (it.r || 0) * Math.PI / 180;
    var w = d.w * s, h = d.d * s; return { w: Math.abs(w * Math.cos(a)) + Math.abs(h * Math.sin(a)), d: Math.abs(w * Math.sin(a)) + Math.abs(h * Math.cos(a)) }; }
  /* ------------------------------------------------------------------ obiecte pe obiecte (D-324)
     TOPS = fața pe care stă altceva, la scara 1, în coordonatele obiectului (cotele din `prims`): y = înălțimea, x/z = centrul, w/d = mărimea.
     Legătura nu se salvează: un obiect stă pe altul dacă are baza la înălțimea acelei fețe și centrul deasupra ei (toleranță în sus RIDE_UP). */
  var TOPS = {
    coffee: { y: 360, x: 0, z: 0, w: 1100, d: 600 }, farmtable: { y: 760.5, x: 0, z: 0, w: 1760, d: 900 },
    washer: { y: 849, x: 0, z: -12, w: 590, d: 560 }, dryer: { y: 849, x: 0, z: -12, w: 590, d: 560 },
    books: { y: 86, x: -6, z: 2, w: 222, d: 164 }, sofa: { y: 490, x: 0, z: 118, w: 1850, d: 680, seat: 1 },
    /* șezutul, din fața spătarului; `seat` = perna trasă aici se întoarce după el */
    chair: { y: 534, x: 0, z: 41, w: 470, d: 418, seat: 1 }, chairwood: { y: 496, x: 0, z: 28, w: 456, d: 430, seat: 1 },
    barstool: { y: 615, x: 0, z: 47, w: 400, d: 365, seat: 1 }, barstoolw: { y: 615, x: 0, z: 47, w: 400, d: 365, seat: 1 },
    swivelchair: { y: 528, x: 0, z: 73, w: 416, d: 414, seat: 1 }, crosschair: { y: 469, x: 0, z: 20, w: 440, d: 400, seat: 1 },
    mattress: { y: 200, x: 0, z: 0, w: 1600, d: 1900, seat: 1 }
  };
  var RIDE_UP = 16;
  function topOf(it) {
    var T = TOPS[it.t]; if (!T) return null; var s = it.s || 1; if (it.t === "mattress") T = Object.assign({}, T, sizeOf(it));
    return { k: "top", low: 1, dec: it.id, seat: T.seat || 0, y: it.y + T.y * s, r: it.r || 0, cx: it.x, cz: it.z, x0: (T.x - T.w / 2) * s, x1: (T.x + T.w / 2) * s, z0: (T.z - T.d / 2) * s, z1: (T.z + T.d / 2) * s, mod: null };
  }
  /* fețele de sus ale decorului din listă, fără obiectele din `skip` (id-uri) */
  function decorTops(list, skip) {
    return (list || []).filter(function (it) { return TOPS[it.t] && (skip || []).indexOf(it.id) < 0; }).map(topOf);
  }
  /* o față de decor poate fi rotită: x0…z1 sunt în coordonatele ei; aceeași convenție de rotire ca în worldPrims */
  function turn(x, z, deg) { var a = deg * Math.PI / 180, c = Math.cos(a), s = Math.sin(a); return [x * c + z * s, -x * s + z * c]; }
  function toLoc(s, x, z) { return s.cx != null ? turn(x - s.cx, z - s.cz, -s.r) : [x, z]; }
  function toRoom(s, x, z) { if (s.cx == null) return [x, z]; var p = turn(x, z, s.r); return [p[0] + s.cx, p[1] + s.cz]; }
  /* perna așezată pe un scaun sau pe canapea stă cu spatele la spătar */
  function face(it, s) { return s.seat && it.t === "cushion" ? Object.assign({}, it, { r: s.r }) : it; }
  /* obiectul pe care stă `it` (sau null) */
  function hostOf(list, it) {
    var best = null, bd = 1e9;
    (list || []).forEach(function (h) {
      var s = h.id !== it.id && topOf(h); if (!s) return;
      var dy = it.y - s.y; if (dy < -1.5 || dy > RIDE_UP || Math.abs(dy) >= bd || !inside(s, it.x, it.z, 0)) return;
      bd = Math.abs(dy); best = h;
    });
    return best;
  }
  /* id-urile date, cu grupul lor și cu tot ce stă pe ele, de jos în sus */
  function withRiders(list, ids) {
    var set = {}, more = true; expand(list, ids).forEach(function (id) { set[id] = 1; });
    while (more) { more = false; list.forEach(function (it) { if (set[it.id]) return; var h = hostOf(list, it); if (h && set[h.id]) { set[it.id] = 1; more = true; } }); }
    return list.filter(function (it) { return set[it.id]; }).sort(function (a, b) { return a.y - b.y; }).map(function (it) { return it.id; });
  }
  /* salteaua pusă pe un pat pe care sunt deja obiecte le ridică pe ea */
  function under(list, m, surfaces) {
    if (m.t !== "mattress" || m.sn === 0) return;
    var s = (surfaces || []).filter(function (q) { return q.bed && Math.abs(q.y - m.y) < 1 && inside(q, m.x, m.z, 0); })[0];
    if (s) list.forEach(function (o, i) { if (o.id !== m.id && o.t !== "mattress" && Math.abs(o.y - s.y) < 1 && inside(s, o.x, o.z, 0)) list[i] = Object.assign({}, o, { y: o.y + topOf(m).y - m.y }); });
  }
  /* ce stă pe un obiect mutat, rotit sau scalat (h0 → h1) merge cu el */
  function carry(it, h0, h1) {
    var a = (h1.r || 0) - (h0.r || 0), p = turn(it.x - h0.x, it.z - h0.z, a), s1 = topOf(h1);
    var o = Object.assign({}, it, { x: h1.x + p[0], y: it.y + s1.y - topOf(h0).y, z: h1.z + p[1], r: (it.r || 0) + a });
    return it.sn !== 0 ? sit(o, s1) : o;
  }
  /* ------------------------------------------------------------------ mobila mutată în cameră (patul D-325, corpurile și rafturile D-327)
     Proiectul ține minte unde era fiecare suprafață a mobilei pe care stă ceva (`p.bedAt`), iar la schimbare decorul de pe ea trece cu ea.
     Cheia: numele patului (somiera) sau «corp|fel|i/n» = suprafața i din cele n de același fel ale corpului. */
  var BED_KEYS = ["cx", "cz", "r", "y", "x0", "x1", "z0", "z1"], MOD_KEY = /^([\s\S]*)\|(shelf|top)\|(\d+)\/(\d+)$/;
  function modOf(key) { var m = MOD_KEY.exec(key); return m ? m[1] : key; }
  function kindOf(key) { var m = MOD_KEY.exec(key); return m ? m[2] : "top"; }
  function sanitizeBeds(o, max) {
    var out = {}, n = 0;
    if (o && typeof o === "object" && !Array.isArray(o)) Object.keys(o).forEach(function (k) {
      var s = o[k]; if (n >= (max || 200) || k === "__proto__" || !s || !BED_KEYS.every(function (q) { return typeof s[q] === "number" && isFinite(s[q]) && Math.abs(s[q]) <= 200000; })) return;
      out[k] = {}; n++; BED_KEYS.forEach(function (q) { out[k][q] = Math.round(s[q] * 100) / 100; });
    });
    return n ? out : null;
  }
  /* suprafețele unui corp din cutiile lui (coordonatele corpului), puse în cameră; at(x, z) = punctul din cameră, r = rotirea corpului, lift = ridicarea */
  function modSurfaces(name, boxes, at, r, lift) {
    var S = surfacesFromBoxes(boxes), n = {}, i = {}, out = {};
    S.forEach(function (s) { n[s.k] = (n[s.k] || 0) + 1; });
    S.forEach(function (s) {
      var c = at(s.cx || 0, s.cz || 0), j = i[s.k] = (i[s.k] || 0) + 1;
      out[name + "|" + s.k + "|" + j + "/" + n[s.k]] = { cx: c[0], cz: c[1], r: r + (s.r || 0), y: s.y + lift, x0: s.x0, x1: s.x1, z0: s.z0, z1: s.z1 };
    });
    return out;
  }
  function onBed(list, s) { return (list || []).filter(function (it) { return Math.abs(it.y - s.y) < 1.5 && inside(s, it.x, it.z, .5); }).map(function (it) { return it.id; }); }
  function sameBed(a, b) { return BED_KEYS.every(function (k) { return Math.abs(a[k] - b[k]) < .02; }); }
  /* suprafața de acum pentru cheia `n`: aceeași; dacă numărul de rafturi s-a schimbat, cea mai apropiată din același corp (întâi de același fel) */
  function heir(n, s0, cur) {
    if (cur[n]) return n;
    var best = null, bd = 1e12, mod = modOf(n), kind = kindOf(n);
    Object.keys(cur).forEach(function (k) {
      if (modOf(k) !== mod) return; var s = cur[k];
      var d = Math.abs(s.y - s0.y) + Math.abs(s.x0 + s.x1 - s0.x0 - s0.x1) / 2 + (kindOf(k) === kind ? 0 : 1e6);
      if (d < bd) { bd = d; best = k; }
    });
    return best;
  }
  /* s0 → s1 = suprafața înainte și după; s1 null (mobila nu mai există) = decorul coboară pe podea; `kind` = felul ei nou, fără el = pat.
     `base` = lista de dinainte de orice mutare: legăturile se citesc numai din ea, ca un corp mutat pe locul altuia să nu-și lase decorul acolo; `direct` = ce stă chiar pe ea, `skip` = ce stă pe altă suprafață */
  function followBed(list, s0, s1, kind, base, direct, skip) {
    list = clone(list); var flat = (base || list).map(function (it) { var o = Object.assign({}, it); delete o.g; return o; });   /* grupul nu contează: o lampă de lângă pat rămâne unde e */
    direct = direct || onBed(flat, s0); if (!direct.length) return list;
    var B = s1 && Object.assign({}, s1, kind ? { k: kind } : { k: "top", bed: 1 }), dr = s1 ? Math.round(s1.r) - Math.round(s0.r) : 0, size = s1 && (Math.abs(s1.x1 - s1.x0 - s0.x1 + s0.x0) > .05 || Math.abs(s1.z1 - s1.z0 - s0.z1 + s0.z0) > .05);
    withRiders(flat, direct).forEach(function (id) {
      if (skip && skip[id] && direct.indexOf(id) < 0) return;
      var i = find(list, id), it = list[i], on = direct.indexOf(id) >= 0, h = on ? null : hostOf(flat, flat[find(flat, id)]), q, o;
      if (!s1) { list[i] = Object.assign({}, it, { y: it.y - s0.y, on: on ? "floor" : it.on }); return; }
      q = toLoc(s0, it.x, it.z); q = toRoom(B, q[0] - (s0.x0 + s0.x1) / 2 + (s1.x0 + s1.x1) / 2, q[1] - s0.z0 + s1.z0);   /* față de mijloc și de spate (la pat, tăblia) */
      o = Object.assign({}, it, { x: q[0], z: q[1], y: it.y + s1.y - s0.y, r: (it.r || 0) + dr });
      if (on && kind) o.on = kind;
      if (o.sn !== 0 && (size || (!kind && it.t === "mattress"))) o = sit(o, h ? topOf(list[find(list, h.id)]) : B);
      list[i] = o;
    });
    return sanitize(list);
  }
  /* beds = suprafețele de acum, pe chei; has(nume) = mobila mai există în proiect. Una numai scoasă din cameră își așteaptă locul: decorul o urmează când e pusă la loc */
  function syncBeds(list, was, beds, has) {
    was = sanitizeBeds(was) || {}; beds = sanitizeBeds(beds, 1e5) || {}; var base = list || [], out = base, at = {}, moved = false, own = {}, placed = {}, wait = {};
    Object.keys(beds).forEach(function (n) { placed[modOf(n)] = 1; });
    var D0 = Object.keys(was).map(function (n) { var d = onBed(base, was[n]).filter(function (id) { return !own[id]; }); d.forEach(function (id) { own[id] = 1; }); return [n, d]; });
    D0.forEach(function (e) {
      var n = e[0], d = e[1], m = modOf(n); if (!d.length) return;
      if (!placed[m] && has(m)) { at[n] = was[n]; d.forEach(function (id) { wait[id] = 1; }); return; }
      var k = heir(n, was[n], beds), b = k && beds[k];
      if (b && sameBed(was[n], b)) return;
      out = followBed(out, was[n], b || null, MOD_KEY.test(k || n) ? kindOf(k || n) : null, base, d, own); moved = true;
    });
    var free = out.filter(function (it) { return !wait[it.id]; });
    Object.keys(beds).forEach(function (n) { if (onBed(free, beds[n]).length) at[n] = beds[n]; });
    return { list: out, at: Object.keys(at).length ? at : null, moved: moved };
  }
  function snapIn(it, list, surfaces) { return snap(it, surfaces.filter(function (s) { return !s.dec; }).concat(decorTops(list, [it.id]))); }

  /* mută obiectul pe suprafața cea mai potrivită din categoria lui `on`: cea care îl conține (sau cea mai apropiată), la înălțimea cea mai apropiată; apoi îl ține în ea */
  function snap(it, surfaces) {
    var cand = (surfaces || []).filter(function (s) { return s.k === it.on && (!s.low || Math.abs(s.y - it.y) < 1.5); });   /* fundul corpului (`low`) numai pentru ce stă deja pe el: butoanele nu trimit un obiect în spatele sertarelor */
    if (!cand.length) return it;
    var best = null, bd = 1e18;
    cand.forEach(function (s) {
      var q = toLoc(s, it.x, it.z), dx = q[0] < s.x0 ? s.x0 - q[0] : q[0] > s.x1 ? q[0] - s.x1 : 0, dz = q[1] < s.z0 ? s.z0 - q[1] : q[1] > s.z1 ? q[1] - s.z1 : 0;
      var dd = Math.hypot(dx, dz) * 4 + Math.abs(s.y - it.y) * 0.05;   /* mai întâi poziția în plan, apoi înălțimea */
      if (dd < bd) { bd = dd; best = s; }
    });
    return sit(it, best);
  }
  function footOn(it, s) { return s.cx != null && s.r ? footprint(Object.assign({}, it, { r: (it.r || 0) - s.r })) : footprint(it); }
  /* pune obiectul pe suprafața `s`: la înălțimea ei și cu amprenta înăuntru (sau centrat, dacă nu încape) */
  function sit(it, s, px, pz) {
    if (s.bed && it.t === "mattress") { it = Object.assign({}, it, { w: Math.floor((s.x1 - s.x0) / 10) * 10, d: Math.floor((s.z1 - s.z0) / 10) * 10, s: 1, r: s.r }); var mc = toRoom(s, (s.x0 + s.x1) / 2, (s.z0 + s.z1) / 2); px = mc[0]; pz = mc[1]; }   /* salteaua ia mărimea patului și stă în mijlocul lui */
    var f = footOn(it, s), hw = f.w / 2, hd = f.d / 2, o = Object.assign({}, it), q = toLoc(s, px == null ? it.x : px, pz == null ? it.z : pz);
    q = toRoom(s, s.x1 - s.x0 <= f.w ? (s.x0 + s.x1) / 2 : Math.max(s.x0 + hw, Math.min(s.x1 - hw, q[0])), s.z1 - s.z0 <= f.d ? (s.z0 + s.z1) / 2 : Math.max(s.z0 + hd, Math.min(s.z1 - hd, q[1])));
    o.x = q[0]; o.z = q[1];
    o.y = s.y; o.on = s.k; o.sn = 1;
    return o;
  }

  /* ------------------------------------------------------------------ tragerea cu degetul sau mouse-ul (D-322)
     `dragTo` primește raza prin baza obiectului (mm, coordonatele camerei) și prima piesă pe care o atinge; întoarce unde stă obiectul:
     lipit de raft/blat/podea când e aproape, altfel liber în aer (sn 0). `dropTo` îl lasă să cadă la eliberare. */
  var NEAR_DOWN = 120, NEAR_UP = 60, EDGE = 40;
  var FLOOR_LOOSE = { plant: 1, basket: 1, mattress: 1 };                                     /* singurele obiecte de podea care pot sta și pe mobilă */
  var BACKDROP = { rug: 1, mattress: 1, glazing: 1, curtain: 1, lighttrack: 1 };              /* fundaluri mari: se trag numai după ce au fost alese, altfel ar opri rotirea camerei */
  function floorOnly(it) { var d = CATALOG[it.t]; return !!d && d.on === "floor" && !FLOOR_LOOSE[it.t]; }
  function inside(s, x, z, m) { var q = toLoc(s, x, z); x = q[0]; z = q[1]; return x >= s.x0 - m && x <= s.x1 + m && z >= s.z0 - m && z <= s.z1 + m; }
  function floorOf(surfaces) { for (var i = 0; i < surfaces.length; i++) if (surfaces[i].k === "floor") return surfaces[i]; return null; }
  /* încape pe suprafață în punctul (x, z): amprenta și înălțimea liberă până la raftul de deasupra */
  function fits(it, s, surfaces, x, z) {
    if (s.k === "floor") return true;
    if (floorOnly(it)) return false;
    if (s.bed && it.t === "mattress") return true;
    var f = footOn(it, s), h = (CATALOG[it.t] || { h: 0 }).h * (it.s || 1), p = sit(it, s, x, z), m = s.dec ? 60 : 30;   /* pe un teanc de cărți un bol iese puțin în afară */
    if (f.w > s.x1 - s.x0 + m || f.d > s.z1 - s.z0 + m + 30) return false;
    return !surfaces.some(function (q) { return q !== s && q.k !== "floor" && q.y > s.y + 30 && inside(q, p.x, p.z, 0) && q.y - 18 - s.y < h; });
  }
  function dragTo(it, q, surfaces) {
    surfaces = surfaces || []; if (floorOnly(it)) surfaces = surfaces.filter(function (s) { return !s.dec; });
    var o = q.o, d = q.d, H = q.hit || null, fl = floorOf(surfaces), f = footprint(it), back = Math.min(f.w, f.d) / 2;
    var L = Math.hypot(d[0], d[2]) || 1, fw = [d[0] / L, d[2] / L];
    function at(t) { return { x: o[0] + d[0] * t, y: o[1] + d[1] * t, z: o[2] + d[2] * t, t: t }; }
    function level(y) { var t = (y - o[1]) / d[1]; return isFinite(t) && t > 0 ? at(t) : null; }                /* raza ∩ planul orizontal y */
    function upright() { var c = d[0] * fw[0] + d[2] * fw[1], t = ((it.x - o[0]) * fw[0] + (it.z - o[2]) * fw[1]) / c; return isFinite(t) && t > 0 ? at(t) : null; }   /* raza ∩ planul vertical prin obiect */
    /* locul de pe podea din fața mobilei atinse: spre cameră, până iese obiectul de sub orice corp */
    function inFront(x, z) {
      for (var n = 0; n < 100 && surfaces.some(function (s) { return s.k !== "floor" && inside(s, x, z, f.d / 2); }); n++) { x -= fw[0] * 20; z -= fw[1] * 20; }
      return n < 100 && n > 0 ? { x: x, z: z } : { x: H.x - fw[0] * back, z: H.z - fw[1] * back };
    }
    var P, F = fl ? level(0) : null;
    if (F && !(inside(fl, F.x, F.z, 0) && (!H || q.free || F.t <= H.t + 1))) F = null;
    if (floorOnly(it)) {
      if (it.sn === 0 && it.y !== 0) { P = level(it.y); return P ? Object.assign({}, it, { x: P.x, z: P.z }) : null; }   /* prins la înălțime aleasă de om: o păstrează */
      if (!fl) return null;
      P = F || (H && !q.free ? inFront(H.x, H.z) : upright());
      return P ? sit(it, fl, P.x, P.z) : null;
    }
    /* patul: printre doage raza trece mai departe, deci se judecă după planul somierei, nu după piesa atinsă */
    for (var bi = 0; bi < surfaces.length && !(H && H.dec); bi++) {
      var K = surfaces[bi], E0 = K.bed && d[1] < 0 ? level(K.y) : null;
      if (E0 && inside(K, E0.x, E0.z, 0) && (!H || E0.t <= H.t + 1) && fits(it, K, surfaces, E0.x, E0.z)) return sit(q.home === K.bed ? it : face(it, K), K, E0.x, E0.z);
    }
    if (F) return sit(it, fl, F.x, F.z);
    if (!H) { P = upright(); return P ? Object.assign({}, it, { x: P.x, y: Math.max(0, P.y), z: P.z, sn: 0 }) : null; }
    if (H.dec) {   /* arătat cu degetul oriunde pe un obiect care poate ține altceva: stă pe el */
      var S = surfaces.filter(function (s) { return s.dec === H.dec; })[0], E = S && level(S.y);
      if (S) { if (q.home !== S.dec) it = face(it, S);   /* `home` = obiectul de pe care a plecat: acolo își păstrează rotirea */
        if (!(E && d[1] < 0 && E.t <= H.t + 1)) E = H; if (fits(it, S, surfaces, E.x, E.z)) return sit(it, S, E.x, E.z); }
    }
    var best = null, bd = 1e9;
    if (!H.front) surfaces.forEach(function (s) {
      var dy = H.y - s.y, same = it.sn !== 0 && it.on === s.k && Math.abs(it.y - s.y) < 1 && inside(s, it.x, it.z, 1);
      if (s.k === "floor" || dy > NEAR_DOWN || dy < -NEAR_UP || !inside(s, H.x, H.z, EDGE) || Math.abs(dy) >= bd) return;
      var p = level(s.y);
      if (!(p && d[1] < 0 && p.t <= H.t + 1)) p = d[1] >= 0 && same ? upright() || H : H;   /* raft privit de jos: adâncimea rămâne cea de dinainte */
      if (same || fits(it, s, surfaces, p.x, p.z)) { bd = Math.abs(dy); best = { s: s, P: p }; }
    });
    if (best) return sit(it, best.s, best.P.x, best.P.z);
    var x = H.x - fw[0] * back, z = H.z - fw[1] * back;
    if (fl && H.y <= NEAR_DOWN && inside(fl, x, z, EDGE)) return sit(it, fl, x, z);
    return Object.assign({}, it, { x: x, y: Math.max(0, H.y), z: z, sn: 0 });
  }
  /* la eliberare, un obiect rămas în aer cade pe prima suprafață de sub el; null = acolo nu încape sau ar ajunge într-un corp, deci se întoarce de unde a plecat */
  function dropTo(it, surfaces) {
    if (it.sn !== 0 || floorOnly(it)) return it;
    var fl = floorOf(surfaces || []), best = null, under = false;
    (surfaces || []).forEach(function (s) {
      if (s.k === "floor" || !inside(s, it.x, it.z, EDGE)) return;
      under = true;
      if (s.y <= it.y + 1 && (!best || s.y > best.y)) best = s;
    });
    if (best) it = face(it, best);
    if (best) return fits(it, best, surfaces) ? sit(it, best) : null;
    return fl && !under ? sit(it, fl) : null;
  }
  /* mută tot grupul după obiectul tras (`lead` = noua lui stare): cele de pe aceeași suprafață trec cu el, celelalte păstrează distanța */
  function applyDrag(list, ids, lead, surfaces) {
    list = clone(list); var i0 = find(list, lead.id); if (i0 < 0) return list;
    var A = list[i0], dx = lead.x - A.x, dy = lead.y - A.y, dz = lead.z - A.z, old = clone(list), set = expand(list, ids);
    list[i0] = Object.assign({}, lead);
    var ride = withRiders(old, ids);
    ride.forEach(function (id) {
      var i = find(list, id), it = list[i]; if (id === lead.id) return;
      if (set.indexOf(id) < 0) { var h = hostOf(old, it); list[i] = carry(it, h, list[find(list, h.id)]); return; }
      var o = Object.assign({}, it, { x: it.x + dx, y: it.y + dy, z: it.z + dz });
      if (lead.sn === 0) o.sn = 0; else if (it.on === A.on && Math.abs(it.y - A.y) < 1) { o.on = lead.on; o.sn = 1; }
      if (o.sn !== 0 && surfaces && surfaces.length) o = snapIn(o, list, surfaces);
      list[i] = o;
    });
    if (ride.length === 1 && !(A.on === lead.on && Math.abs(A.y - lead.y) < 1)) under(list, lead, surfaces);
    return sanitize(list);
  }

  /* ------------------------------------------------------------------ operațiile de editare (întorc liste noi; nu modifică intrarea) */
  function clone(list) { return JSON.parse(JSON.stringify(list || [])); }
  function find(list, id) { for (var i = 0; i < list.length; i++) if (list[i].id === id) return i; return -1; }
  /* id-urile cu tot cu grupul lor */
  function expand(list, ids) {
    var set = {}, grp = {};
    (ids || []).forEach(function (id) { var i = find(list, id); if (i >= 0) { set[id] = 1; if (list[i].g) grp[list[i].g] = 1; } });
    list.forEach(function (it) { if (it.g && grp[it.g]) set[it.id] = 1; });
    return Object.keys(set);
  }
  /* primul loc liber pentru `it`: pe suprafețele categoriei lui (în ordine: mijloc, apoi din pas în pas pe x), fără suprapunere cu obiectele de la aceeași înălțime */
  function freeSpot(it, list, surfaces) {
    var f = footprint(it), hw = f.w / 2, hd = f.d / 2;
    var order = [it.on].concat(ON.filter(function (o) { return o !== it.on; }));
    for (var oi = 0; oi < order.length; oi++) {
      var cand = surfaces.filter(function (s) { return s.k === order[oi] && !s.low; });
      for (var ci = 0; ci < cand.length; ci++) {
        var s = cand[ci], z = (s.z0 + s.z1) / 2, W = s.x1 - s.x0, p;
        var xs = W <= f.w ? [(s.x0 + s.x1) / 2] : [], x;
        if (W > f.w) { xs.push((s.x0 + s.x1) / 2); for (x = s.x0 + hw; x <= s.x1 - hw + 0.1; x += 60) xs.push(x); }
        for (var xi = 0; xi < xs.length; xi++) {
          var ok = true; p = toRoom(s, xs[xi], z);
          for (var li = 0; li < list.length && ok; li++) {
            var o = list[li]; if (Math.abs(o.y - s.y) > 60) continue;
            var g = footprint(o);
            if (Math.abs(o.x - p[0]) < (g.w + f.w) / 2 && Math.abs(o.z - p[1]) < (g.d + f.d) / 2) ok = false;
          }
          if (ok) return { on: order[oi], x: p[0], z: p[1], y: s.y };
        }
      }
    }
    return null;
  }
  function add(list, t, opt, surfaces) {
    list = clone(list); opt = opt || {};
    if (!CATALOG[t] || list.length >= MAX_ITEMS) return { list: list, id: null };
    var d = CATALOG[t];
    var it = { id: nextId(list), t: t, c: okColor(opt.c) || d.c, x: +opt.x || 0, y: +opt.y || 0, z: +opt.z || 0, r: 0, s: 1, on: ON.indexOf(opt.on) >= 0 ? opt.on : d.on, sn: 1 };
    if (surfaces && surfaces.length && opt.x == null) {   /* fără poziție dată: primul loc liber de pe o suprafață din categorie (apoi din celelalte) */
      var bed = t === "mattress" && surfaces.filter(function (s) { return s.bed && !list.some(function (o) { return o.t === t && Math.abs(o.y - s.y) < 60 && inside(s, o.x, o.z, 0); }); })[0];
      if (bed) { it = sit(it, bed); under(list, it, surfaces); list.push(it); return { list: sanitize(list), id: it.id }; }
      var spot = freeSpot(it, list, surfaces);
      if (spot) { it.on = spot.on; it.x = spot.x; it.z = spot.z; it.y = spot.y; }
    }
    if (surfaces && surfaces.length) it = snap(it, surfaces);
    list.push(it);
    return { list: list, id: it.id };
  }
  function patch(list, ids, fn, surfaces) {
    list = clone(list); var old = clone(list), set = expand(list, ids);
    withRiders(old, ids).forEach(function (id) {
      var i = find(list, id), it = list[i], h0 = hostOf(old, it), h1 = h0 && list[find(list, h0.id)];
      if (set.indexOf(id) < 0) { list[i] = carry(it, h0, h1); return; }
      var o = fn(it);
      if (h0 && o.sn !== 0 && o.on === it.on) o.y += topOf(h1).y - topOf(h0).y;   /* masa din același grup și-a schimbat înălțimea */
      if (surfaces && surfaces.length && o.sn !== 0) o = snapIn(o, list, surfaces);
      list[i] = o;
    });
    return sanitize(list);
  }
  /* axa: "x" | "y" | "z"; pasul în mm (cu semn). Pe y se renunță la ancorare (înălțime liberă) până la «Lipește» */
  function move(list, ids, axis, step, surfaces) {
    if (axis !== "x" && axis !== "y" && axis !== "z") return clone(list);
    step = +step; if (!isFinite(step)) return clone(list);
    return patch(list, ids, function (it) {
      var o = Object.assign({}, it); o[axis] = it[axis] + step; if (axis === "y") o.sn = 0; return o;
    }, surfaces);
  }
  function rotate(list, ids, deg, surfaces) {
    deg = +deg; if (!isFinite(deg)) return clone(list);
    return patch(list, ids, function (it) { return Object.assign({}, it, { r: it.r + deg }); }, surfaces);
  }
  function scale(list, ids, delta, surfaces) {
    delta = +delta; if (!isFinite(delta)) return clone(list);
    return patch(list, ids, function (it) { return Object.assign({}, it, { s: Math.max(Math.min(SCALE_MIN, it.s), Math.min(SCALE_MAX, Math.round((it.s + delta) * 100) / 100)) }); }, surfaces);
  }
  function setColor(list, ids, c) {
    if (!okColor(c)) return clone(list);
    return patch(list, ids, function (it) { return Object.assign({}, it, { c: c }); });
  }
  function setOn(list, ids, on, surfaces) {
    if (ON.indexOf(on) < 0) return clone(list);
    return patch(list, ids, function (it) { return Object.assign({}, it, { on: on, sn: 1 }); }, surfaces);
  }
  function resnap(list, ids, surfaces) { return patch(list, ids, function (it) { return Object.assign({}, it, { sn: 1 }); }, surfaces); }
  function remove(list, ids) {
    list = clone(list); var del = {}, old = clone(list); expand(list, ids).forEach(function (id) { del[id] = 1; });
    /* ce stătea pe un obiect șters coboară pe suprafața pe care stătea el */
    withRiders(old, ids).forEach(function (id) {
      if (del[id]) return; var i = find(list, id), h = hostOf(old, list[i]), h1 = list[find(list, h.id)];
      list[i] = del[h.id] ? Object.assign({}, list[i], { y: h1.y, on: h1.on }) : carry(list[i], h, h1);
    });
    return list.filter(function (it) { return !del[it.id]; });
  }
  /* copiile se pun alături (deplasate pe x cu lățimea obiectului + 40 mm); un grup se copiază ca grup nou */
  function duplicate(list, ids, surfaces) {
    list = clone(list);
    var src = expand(list, ids), gmap = {}, newIds = [];
    src.forEach(function (id) {
      if (list.length >= MAX_ITEMS) return;
      var i = find(list, id); if (i < 0) return;
      var it = Object.assign({}, list[i]), w = (sizeOf(it).w || 100) * (it.s || 1);
      it.id = nextId(list); it.x = it.x + w + 40;
      if (it.g) { gmap[it.g] = gmap[it.g] || ("g" + (Object.keys(gmap).length + 1) + "_" + it.id); it.g = gmap[it.g]; }
      if (surfaces && surfaces.length && it.sn !== 0) it = snapIn(it, list, surfaces);
      list.push(it); newIds.push(it.id);
    });
    return { list: sanitize(list), ids: newIds };
  }
  function group(list, ids) {
    list = clone(list); var set = expand(list, ids);
    if (set.length < 2) return list;
    var g = "g" + set.join("").replace(/[^A-Za-z0-9]/g, "").slice(0, 12);
    set.forEach(function (id) { list[find(list, id)].g = g; });
    return sanitize(list);
  }
  function ungroup(list, ids) {
    list = clone(list);
    expand(list, ids).forEach(function (id) { delete list[find(list, id)].g; });
    return sanitize(list);
  }

  /* ------------------------------------------------------------------ istoric pentru «Anulează» (instantanee JSON, cel mult `max`) */
  function makeHistory(max) {
    max = max || 30; var stack = [];
    return {
      push: function (list) { var s = JSON.stringify(list || []); if (stack.length && stack[stack.length - 1] === s) return; stack.push(s); if (stack.length > max) stack.shift(); },
      undo: function () { var s = stack.pop(); return s == null ? null : JSON.parse(s); },
      size: function () { return stack.length; },
      clear: function () { stack.length = 0; }
    };
  }

  /* ------------------------------------------------------------------ rânduri informative (nu intră în distinctă, deviz sau piese) */
  function infoRows(list) {
    var by = {}, order = [];
    (list || []).forEach(function (it) {
      var k = it.t + "|" + it.c; if (!by[k]) { by[k] = { t: it.t, c: it.c, qty: 0, est: 1, info: 1 }; order.push(k); } by[k].qty++;
    });
    return order.map(function (k) { return by[k]; });
  }

  /* ------------------------------------------------------------------ transformarea unui obiect în primitive de lume (pentru vizor și teste) */
  function resolveColor(it, pc) { return pc === "main" ? hexOf(it.c) : pc === "acc" ? (ACC[it.t] || "#cdbba0") : (okHex(pc) ? pc : "#cccccc"); }
  function worldPrims(it) {
    var a = (it.r || 0) * Math.PI / 180, ca = Math.cos(a), sa = Math.sin(a), s = it.s || 1;
    return prims(it.t, it).map(function (q) {
      var x = q.p[0] * s, y = q.p[1] * s, z = q.p[2] * s;
      return { s: q.s, pr: q.pr || null, m: q.m, col: resolveColor(it, q.c), rd: (q.rd || 0) * s,
        pos: [it.x + x * ca + z * sa, it.y + y, it.z - x * sa + z * ca],
        d: q.d.map(function (v) { return v * s; }), rot: q.rot || null, ry: it.r || 0, ns: q.ns || 0, na: q.na || 0 };
    });
  }

  /* ------------------------------------------------------------------ ambientul camerei (p.look) */
  var FLOORS = ["herring", "straight", "tile", "checker", "concrete", "carpet"];
  var LIGHTS = ["day", "evening"];
  var WINS = ["left", "right", "off"];
  var FLAMES = ["anim", "still"];
  var WALL_TONES = ["#ddd7cb", "#e6e3dc", "#d6cfc0", "#c9c0ae", "#eae4d6", "#bcb8ad"];
  var CEIL_TONES = ["#f0ebe0", "#f6f3ec", "#e8e2d4"];
  var FLOOR_TONES = ["#a89272", "#b79f7c", "#8d7a66", "#c9b99a", "#6d5a48", "#b5ac9a"];
  var PRESETS = {
    riviera: { floor: "herring", floorTone: null, wall: null, ceil: null, light: "day", led: 1, win: "left", vein: 1, flame: "anim" },
    neutral: { floor: "straight", floorTone: "#b5ac9a", wall: "#e6e3dc", ceil: "#f6f3ec", light: "day", led: 0.8, win: "left", vein: 0.6, flame: "anim" },
    evening: { floor: "herring", floorTone: null, wall: "#d6cfc0", ceil: null, light: "evening", led: 1.5, win: "off", vein: 1.2, flame: "anim" }
  };
  var PRESET_IDS = Object.keys(PRESETS);
  function sanitizeLook(l) {
    if (!l || typeof l !== "object" || Array.isArray(l)) return null;
    var o = {};
    o.floor = FLOORS.indexOf(l.floor) >= 0 ? l.floor : "herring";
    o.floorTone = okHex(l.floorTone) ? l.floorTone.toLowerCase() : null;
    o.wall = okHex(l.wall) ? l.wall.toLowerCase() : null;
    o.ceil = okHex(l.ceil) ? l.ceil.toLowerCase() : null;
    o.light = LIGHTS.indexOf(l.light) >= 0 ? l.light : "day";
    o.led = Math.round(num(l.led, 0.3, 2, 1) * 10) / 10;
    o.win = WINS.indexOf(l.win) >= 0 ? l.win : "left";
    o.vein = Math.round(num(l.vein, 0, 2, 1) * 10) / 10;                     /* D-272: intensitatea vinaturii travertinului (0 = aproape uni, 2 = foarte marcată) */
    o.flame = FLAMES.indexOf(l.flame) >= 0 ? l.flame : "anim";               /* D-272: flacăra șemineului: animată sau statică */
    if (typeof l.render === "boolean") o.render = l.render;
    if (l.mirror === "room") o.mirror = "room";                                /* D-294: oglinzile reflectă camera, numai în Render */
    if (l.grade === "cine") o.grade = "cine";                                  /* D-275: gradarea «cinematică» a stilului Render; fără câmp = lumina de dinainte */
    if (PRESET_IDS.indexOf(l.preset) >= 0) o.preset = l.preset;
    return o;
  }
  function applyPreset(look, id) {
    if (!PRESETS[id]) return sanitizeLook(look) || defaultLook();
    var o = Object.assign({}, PRESETS[id], { preset: id });
    if (look && typeof look.render === "boolean") o.render = look.render;
    if (look && look.grade === "cine") o.grade = "cine";
    if (look && look.mirror === "room") o.mirror = "room";
    return sanitizeLook(o);
  }
  function defaultLook() { return sanitizeLook(PRESETS.riviera); }

  return {
    MAX_ITEMS: MAX_ITEMS, SCALE_MIN: SCALE_MIN, SCALE_MAX: SCALE_MAX, STEPS: STEPS, ON: ON,
    PALETTE: PALETTE, CATALOG: CATALOG, TYPES: TYPES, ACC: ACC, PROFILES: PROFILES,
    FLOORS: FLOORS, LIGHTS: LIGHTS, WINS: WINS, FLAMES: FLAMES, PRESETS: PRESETS, PRESET_IDS: PRESET_IDS,
    WALL_TONES: WALL_TONES, CEIL_TONES: CEIL_TONES, FLOOR_TONES: FLOOR_TONES,
    palHex: palHex, hexOf: hexOf, prims: prims, worldPrims: worldPrims, footprint: footprint,
    sanitize: sanitize, sanitizeLook: sanitizeLook, applyPreset: applyPreset, defaultLook: defaultLook,
    sanitizeBeds: sanitizeBeds, modSurfaces: modSurfaces, followBed: followBed, syncBeds: syncBeds, surfacesFromBoxes: surfacesFromBoxes, snap: snap, dragTo: dragTo, dropTo: dropTo, applyDrag: applyDrag, BACKDROP: BACKDROP, TOPS: TOPS, decorTops: decorTops, withRiders: withRiders, hostOf: hostOf, floorOnly: floorOnly, expand: expand,
    add: add, move: move, rotate: rotate, scale: scale, setColor: setColor, setOn: setOn, resnap: resnap,
    remove: remove, duplicate: duplicate, group: group, ungroup: ungroup,
    makeHistory: makeHistory, infoRows: infoRows
  };
});
