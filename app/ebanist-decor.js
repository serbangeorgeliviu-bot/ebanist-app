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
  var SCALE_MIN = 0.5, SCALE_MAX = 1.5;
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
    cushion:  { w: 400, d: 130, h: 400, on: "top", c: "sage" },
    blanket:  { w: 1300, d: 500, h: 110, on: "top", c: "sand" },
    chair:    { w: 480, d: 540, h: 880, on: "floor", c: "sand" },
    pendant:  { w: 1800, d: 80, h: 2700, on: "floor", c: "bronze" },
    wineglasses: { w: 260, d: 90, h: 230, on: "shelf", c: "white" },
    tumblers: { w: 250, d: 90, h: 100, on: "shelf", c: "white" },
    decanter: { w: 170, d: 170, h: 290, on: "shelf", c: "white" },
    bottles:  { w: 500, d: 300, h: 82, on: "shelf", c: "ink" },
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
    lighttrack: { w: 3400, d: 2400, h: 2700, on: "floor", c: "ink" }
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

  function prims(t) {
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
      case "barstool": {   /* scaun de bar: cochilie tapițată (spătarul spre -z), patru picioare subțiri de stejar ușor evazate și cadru pentru picioare */
        var OA = "#a9845c", bs = [];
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
        s: Math.round(num(it.s, SCALE_MIN, SCALE_MAX, 1) * 100) / 100,
        on: ON.indexOf(it.on) >= 0 ? it.on : d.on, sn: it.sn === 0 || it.sn === false ? 0 : 1
      };
      if (okId(it.g)) o.g = it.g;
      out.push(o);
    });
    if (stat) stat.dropped = dropped;
    return out;
  }

  /* ------------------------------------------------------------------ suprafețe și ancorare */
  /* boxes = cutiile camerei (`roomBoxes()`): rafturile, capacele corpurilor și blaturile au fața de sus orizontală */
  function surfacesFromBoxes(boxes, floorPoly) {
    var out = [];
    (boxes || []).forEach(function (b) {
      if (!b || b.kind === "w") return;
      var r = b.rmRole;
      if (r !== "ripiano" && r !== "blat" && r !== "cielo") return;
      var x0 = +b.x0, x1 = +b.x1, z0 = +b.z0, z1 = +b.z1, y = +b.y1;
      if (!(isFinite(x0 + x1 + z0 + z1 + y)) || x1 - x0 < 80 || z1 - z0 < 80) return;
      out.push({ k: r === "ripiano" ? "shelf" : "top", x0: x0, x1: x1, z0: z0, z1: z1, y: y, mod: b.rmMod || null, src: r });
    });
    /* fața de sus a corpului de sub un blat nu e o suprafață de lucru: obiectul ar dispărea sub blat */
    var tops = out.filter(function (q) { return q.src === "blat"; });
    out = out.filter(function (q) { return !(q.src === "cielo" && tops.some(function (w) { return q.x1 > w.x0 && q.x0 < w.x1 && q.z1 > w.z0 && q.z0 < w.z1 && w.y > q.y - 5 && w.y < q.y + 150; })); });
    out.forEach(function (q) { delete q.src; });
    if (floorPoly && floorPoly.length >= 3) {
      var X0 = 1e12, X1 = -1e12, Z0 = 1e12, Z1 = -1e12;
      floorPoly.forEach(function (p) { X0 = Math.min(X0, p[0]); X1 = Math.max(X1, p[0]); Z0 = Math.min(Z0, p[1]); Z1 = Math.max(Z1, p[1]); });
      out.push({ k: "floor", x0: X0, x1: X1, z0: Z0, z1: Z1, y: 0, mod: null });
    }
    return out;
  }
  function footprint(it) { var d = CATALOG[it.t] || { w: 100, d: 100 }, s = it.s || 1, a = (it.r || 0) * Math.PI / 180;
    var w = d.w * s, h = d.d * s; return { w: Math.abs(w * Math.cos(a)) + Math.abs(h * Math.sin(a)), d: Math.abs(w * Math.sin(a)) + Math.abs(h * Math.cos(a)) }; }
  /* mută obiectul pe suprafața cea mai potrivită din categoria lui `on`: cea care îl conține (sau cea mai apropiată), la înălțimea cea mai apropiată; apoi îl ține în ea */
  function snap(it, surfaces) {
    var cand = (surfaces || []).filter(function (s) { return s.k === it.on; });
    if (!cand.length) return it;
    var best = null, bd = 1e18;
    cand.forEach(function (s) {
      var dx = it.x < s.x0 ? s.x0 - it.x : it.x > s.x1 ? it.x - s.x1 : 0, dz = it.z < s.z0 ? s.z0 - it.z : it.z > s.z1 ? it.z - s.z1 : 0;
      var dd = Math.hypot(dx, dz) * 4 + Math.abs(s.y - it.y) * 0.05;   /* mai întâi poziția în plan, apoi înălțimea */
      if (dd < bd) { bd = dd; best = s; }
    });
    var f = footprint(it), hw = f.w / 2, hd = f.d / 2, o = Object.assign({}, it);
    var cx = (best.x0 + best.x1) / 2, cz = (best.z0 + best.z1) / 2;
    o.x = best.x1 - best.x0 <= f.w ? cx : Math.max(best.x0 + hw, Math.min(best.x1 - hw, it.x));
    o.z = best.z1 - best.z0 <= f.d ? cz : Math.max(best.z0 + hd, Math.min(best.z1 - hd, it.z));
    o.y = best.y; o.sn = 1;
    return o;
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
      var cand = surfaces.filter(function (s) { return s.k === order[oi]; });
      for (var ci = 0; ci < cand.length; ci++) {
        var s = cand[ci], z = (s.z0 + s.z1) / 2, W = s.x1 - s.x0;
        var xs = W <= f.w ? [(s.x0 + s.x1) / 2] : [], x;
        if (W > f.w) { xs.push((s.x0 + s.x1) / 2); for (x = s.x0 + hw; x <= s.x1 - hw + 0.1; x += 60) xs.push(x); }
        for (var xi = 0; xi < xs.length; xi++) {
          var ok = true;
          for (var li = 0; li < list.length && ok; li++) {
            var o = list[li]; if (Math.abs(o.y - s.y) > 60) continue;
            var g = footprint(o);
            if (Math.abs(o.x - xs[xi]) < (g.w + f.w) / 2 && Math.abs(o.z - z) < (g.d + f.d) / 2) ok = false;
          }
          if (ok) return { on: order[oi], x: xs[xi], z: z, y: s.y };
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
      var spot = freeSpot(it, list, surfaces);
      if (spot) { it.on = spot.on; it.x = spot.x; it.z = spot.z; it.y = spot.y; }
    }
    if (surfaces && surfaces.length) it = snap(it, surfaces);
    list.push(it);
    return { list: list, id: it.id };
  }
  function patch(list, ids, fn, surfaces) {
    list = clone(list);
    expand(list, ids).forEach(function (id) {
      var i = find(list, id); if (i < 0) return;
      var o = fn(list[i]); if (surfaces && surfaces.length && o.sn !== 0) o = snap(o, surfaces); list[i] = o;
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
    return patch(list, ids, function (it) { return Object.assign({}, it, { s: Math.max(SCALE_MIN, Math.min(SCALE_MAX, Math.round((it.s + delta) * 100) / 100)) }); }, surfaces);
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
    list = clone(list); var del = {}; expand(list, ids).forEach(function (id) { del[id] = 1; });
    return list.filter(function (it) { return !del[it.id]; });
  }
  /* copiile se pun alături (deplasate pe x cu lățimea obiectului + 40 mm); un grup se copiază ca grup nou */
  function duplicate(list, ids, surfaces) {
    list = clone(list);
    var src = expand(list, ids), gmap = {}, newIds = [];
    src.forEach(function (id) {
      if (list.length >= MAX_ITEMS) return;
      var i = find(list, id); if (i < 0) return;
      var it = Object.assign({}, list[i]), w = (CATALOG[it.t].w || 100) * (it.s || 1);
      it.id = nextId(list); it.x = it.x + w + 40;
      if (it.g) { gmap[it.g] = gmap[it.g] || ("g" + (Object.keys(gmap).length + 1) + "_" + it.id); it.g = gmap[it.g]; }
      if (surfaces && surfaces.length && it.sn !== 0) it = snap(it, surfaces);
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
    return prims(it.t).map(function (q) {
      var x = q.p[0] * s, y = q.p[1] * s, z = q.p[2] * s;
      return { s: q.s, pr: q.pr || null, m: q.m, col: resolveColor(it, q.c), rd: (q.rd || 0) * s,
        pos: [it.x + x * ca + z * sa, it.y + y, it.z - x * sa + z * ca],
        d: q.d.map(function (v) { return v * s; }), rot: q.rot || null, ry: it.r || 0, ns: q.ns || 0, na: q.na || 0 };
    });
  }

  /* ------------------------------------------------------------------ ambientul camerei (p.look) */
  var FLOORS = ["herring", "straight", "tile", "concrete", "carpet"];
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
    if (l.grade === "cine") o.grade = "cine";                                  /* D-275: gradarea «cinematică» a stilului Render; fără câmp = lumina de dinainte */
    if (PRESET_IDS.indexOf(l.preset) >= 0) o.preset = l.preset;
    return o;
  }
  function applyPreset(look, id) {
    if (!PRESETS[id]) return sanitizeLook(look) || defaultLook();
    var o = Object.assign({}, PRESETS[id], { preset: id });
    if (look && typeof look.render === "boolean") o.render = look.render;
    if (look && look.grade === "cine") o.grade = "cine";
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
    surfacesFromBoxes: surfacesFromBoxes, snap: snap, expand: expand,
    add: add, move: move, rotate: rotate, scale: scale, setColor: setColor, setOn: setOn, resnap: resnap,
    remove: remove, duplicate: duplicate, group: group, ungroup: ungroup,
    makeHistory: makeHistory, infoRows: infoRows
  };
});
