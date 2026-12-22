/* Set de lux 8 — HOL DE INTRARE / MUDROOM „Calma Materica”, din Set08_fisa.md (Drive: Ebanist-Seturi-Lux-2027/Set-08-Hol)
 * și din imaginea de referință Gemini (vid-house/ref/Set08_ShotA_hero.jpg). Date, nu cod. Regula lui Liviu: mobila din Ebanist = mobila din video.
 * Perete 4200 = H01 (280 + 920) 1200 + H02 600 + H03 1200 + H04 1200 (H04 = dulap 700 + pantofar 500). Egger: Walnut → Noce Lincoln, Sand-Greige → Beige sabbia,
 * Smoked Oak → Rovere Halifax tabacco, Warm Black Bronze (soclu) → Nero-marrone, travertin rigat → Travertino Taormina.
 *
 * Din fișă: perete 4200×2700, H01 1200×2700×520 (soclu 100, 2 uși sus H550, 2 sertare jos H380, nișa băncii, rigat stejar), banca 460 + perna 70,
 * H02 600×2700×360 (ușa-oglindă 6 mm 600×2600, ramă bronz), H03 consolă suspendată 1200×…×520 + nișă chei cu LED, blat travertin 45 mm mitrat 45°,
 * H04 1200×2700×600 (uși plate sand-greige, mâner vertical bronz, pantofar cu 5 fronturi rigate), soclu îngropat bronz cu LED cald.
 * DIN IMAGINE (fișa nu dă cote interne; toate sunt estimări `est`, de măsurat pe prototip):
 *   - H01: coloană laterală 280 cu ușă înaltă rigată și mâner vertical bronz; nișă 920 cu 5 cârlige (h≈1500) și bancă (raft la 442+18 = 460, pernă 70 deasupra);
 *     dulăpior de sus din 2 uși (550) peste raftul de la 2132, cu banda LED dedesubt; jos 2 sertare rigate 380 (push-to-open).
 *   - H03: consolă ridicată la 200 (corp H600 → fața de sus la 800, blatul de 45 → 845); panoul din spate travertin rigat P360 cu nișa cheilor la 1280…1640, LED sus.
 *   - H04: dulap 700 (2 uși plate, mâner vertical 1000 la rost) + pantofar 500×2600×360 cu 5 extractibile rigate (ÎN IMAGINE: 5 clapete basculante — mecanismul nu există în Ebanist).
 * Nu e copiat fidel (vezi D-264): clapetele basculante, mitra desenată în 3D (e doar dată în rând), reflexele/iluminarea AI, pardoseala. */
/* D-268: culorile din clipul hol (EP01), materiale `gen_*` din catalog (eșantionate); Egger rămâne pentru soclul bronz */
const NUC = "gen_noce_scuro_18", SAND = "gen_sand_greige_18", OAK = "gen_rovere_fumo_18", TRAV = "gen_travertino_lamelle_18", BRONZE = "egger_u989_st9_18";
module.exports = function () {
  const D = { type: "standard", matBody: NUC, matFront: SAND, matBack: NUC, matZoccolo: BRONZE, tram: 0, drawers: 0, doors: 0, shelves: 0, back: 1, hang: 0, plinth: 100, support: "zoccolo", handles: "push", shelfType: "fisso", edgeSeal: null };
  const at = (from, lift) => ({ wall: "w1", from, lift });
  const LED_PLINTH = [{ on: "plinth" }];
  const TIPON = { pushd: "blum_tipon_lbx_70" };
  const FL = { flute: 1, fluteW: 4, fluteP: 22 };

  /* D-269: decorul din clipul H: consola cu vază, bol și plantă, nișa travertin. Doar desen. */
  const DC = (id, t, c, x, y, z, o) => Object.assign({ id, t, c, x, y, z, r: 0, s: 1, on: y === 0 ? "floor" : y === 845 ? "top" : "shelf", sn: 1 }, o || {});
  const decor = [
    DC("d1", "ceramic", "olive", 2100, 845, 470), DC("d2", "bowl", "charcoal", 2520, 845, 470),
    DC("d3", "branch", "sage", 2830, 845, 460, { s: 0.8 }),
    DC("d4", "ceramic", "stone", 2150, 1280, 170), DC("d5", "bowl", "sand", 2600, 1280, 170)
  ];
  return {
    decor,
    id: "hol-calma", names: { ro: "Hol de intrare — Calma Materica", it: "Ingresso — Calma Materica", en: "Entrance hall — Calma Materica" },
    name: "Hol Calma Materica",
    survey: { walls: [{ id: "w1", len: 4200, angle: 90, bow: null }, { id: "w2", len: 3000, angle: 90, bow: null }, { id: "w3", len: 4200, angle: 90, bow: null }, { id: "w4", len: 3000, angle: 90, bow: null }], heights: [2800, 2800, 2800, 2800], obstacles: [] },
    settings: { matBody: NUC, matFront: SAND, matBack: NUC },
    floorTone: 12822137,
    defaults: D,
    bodies: [
      /* H01a: coloana din stânga (280, est) cu ușa înaltă rigată și mânerul vertical bronz îngropat (1000, est) */
      { cfg: { name: "H01a Column", L: 280, H: 2700, P: 520, doors: 1, ...FL, matFront: OAK, handles: "maniglia", hwSel: { man: "gen_edgerec1000_bronze" }, ledRuns: LED_PLINTH }, at: at(0) },
      /* H01b: nișa băncii (920, est): setto central numai sub bancă (2 sertare rigate, push), raft-șezut 442 (față sus 460) cu perna de 70, 5 cârlige la 1500, spate rigat,
         raft 2132 sub dulăpiorul de sus (2 uși H550) cu banda LED dedesubt */
      { cfg: { name: "H01b Bench + cabinet", L: 920, H: 2700, P: 520, ...FL, matFront: OAK, drawerSys: "legrabox", hwSel: TIPON,
          partitions: [
            { type: "setto", x: 451, yStart: 118, yEnd: 442 },
            { type: "ripiano", y: 442, span: "full" },
            { type: "ripiano", y: 2132, span: "full" }],
          fronts: [
            { x: 0, y: 2150, w: 459, h: 550, hinge: "left", handle: "none" },
            { x: 461, y: 2150, w: 459, h: 550, hinge: "right", handle: "none" }],
          drawerBlocks: [{ col: 1, yStart: 118, yEnd: 442, n: 1 }, { col: 2, yStart: 118, yEnd: 442, n: 1 }],
          cushion: 1, cushionY: 460, hooks: 5, hookY: 1500, fluteBack: 1, fluteDrawers: 1, led: "top", ledSw: "hidden", ledAt: 2132, ledRuns: LED_PLINTH }, at: at(280) },
      { cfg: { name: "H02 Mirror panel", L: 600, H: 2700, P: 360, doors: 1, matFront: "specchio_6", mirrorFrame: 20, ledRuns: LED_PLINTH }, at: at(1200) },
      /* H03a: panoul de travertin stă DEASUPRA consolei (corpul ei intră până la 520, panoul are 360): jos la 850 (5 mm peste blatul de 845), cote locale (y = 0 la fața de jos a corpului) */
      { cfg: { name: "H03a Travertine panel", L: 1200, H: 1850, P: 360, plinth: 0, support: "sospeso", ...FL, matFront: TRAV,
          partitions: [{ type: "ripiano", y: 412, span: "full" }, { type: "ripiano", y: 790, span: "full" }],
          fronts: [{ x: 0, y: 0, w: 1200, h: 412, hinge: "left", handle: "none" }, { x: 0, y: 808, w: 1200, h: 1042, hinge: "left", handle: "none" }],
          led: "top", ledSw: "hidden", ledAt: 790 }, at: at(1800, 850) },
      { cfg: { name: "H03 Console", L: 1200, H: 600, P: 520, plinth: 0, support: "sospeso", drawers: 2, drawerSys: "legrabox", drawerDist: "uguali", hwSel: TIPON, ...FL, fluteDrawers: 1, matFront: OAK, top: "plin", ledRuns: [{ on: "under" }] }, at: at(1800, 200) },
      { cfg: { name: "H04 Coat cabinet", L: 700, H: 2700, P: 600, doors: 2, hang: 1, flute: 0, partitions: [{ type: "ripiano", y: 1700, span: "full" }, { type: "ripiano", y: 2000, span: "full" }, { type: "ripiano", y: 2300, span: "full" }], handles: "maniglia", hwSel: { man: "gen_edgerec1000_bronze" }, matFront: SAND, ledRuns: LED_PLINTH }, at: at(3000) },
      { cfg: { name: "H04b Shoe cabinet", L: 500, H: 2600, P: 360, ...FL, matFront: OAK, drawerSys: "legno", drawerBlocks: [{ col: 1, yStart: 118, yEnd: 2582, n: 5 }], fluteDrawers: 1, ledRuns: LED_PLINTH }, at: at(3700) }
    ],
    worktops: [{ name: "Console top", mods: ["H03 Console"], mat: "blat_travertin_45", ovF: 20, ovS: 0, edgeMitre: "all" }]
  };
};
