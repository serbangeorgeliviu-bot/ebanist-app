/* Set de lux 7 — BAR ȘI CRAMĂ „Calma Materica”, identic cu clipul EP07 (D-301). Date, nu cod.
 * Cadru master ShotA + cele trei clipuri (30 s unice): două vitrine de vin 1160 cu uși din profil negru și sticlă (rastel din doage, raft de prezentare, LED interior),
 * nișă de travertin cu 3 polițe de nuc luminate și 4 despărțitori, blat de travertin cu chiuvetă pe 4 corpuri de nuc, insulă cu „cascadă” de travertin: 3 corpuri × 3 sertare
 * (partea de serviciu, spre nișă; sertarul de bar cu organizator) și 4 panouri rigate spre invitați, 2 scaune. Sticlele, scaunele, carafa, paharele, bonsaiul,
 * bateria, perdeaua și vitrajul sunt DECOR (doar desen). Cotele sunt estimate de pe cadre (`verificat:false`).
 * Camera: perete din spate 5660, adâncime 5200; x de la peretele stâng, z de la peretele din spate. */
const NUC = "gen_noce_scuro_18", NUC40 = "blat_noce_40", T45 = "blat_travertin_45", T60 = "blat_travertin_60", TP = "gen_travertino_pannello_18", PLINTH = "egger_h1714_st19_18", NERO = "pal18_nero";
module.exports = function () {
  const D = { type: "standard", matBody: NUC, matFront: NUC, matBack: NUC, tram: 0, drawers: 0, doors: 0, shelves: 0, back: 1, hang: 0, plinth: 0, support: "zoccolo", handles: "push", shelfType: "fisso", matZoccolo: PLINTH, drawerSys: "legrabox", golaC: 30, golaH: 30 };
  const W = 5660, ZW = 5200, SIDE = 110, CW = 1160, CP = 500, H = 2600;
  const NX0 = SIDE + CW, NX1 = W - SIDE - CW, JW = 130, IX0 = NX0 + JW, IX1 = NX1 - JW, IW = IX1 - IX0, MID = W / 2, TOPN = 2465, CT = 925;
  const SLAT = [385, 510, 640, 775, 905, 1350, 1485, 1620, 1750, 1880, 2015, 2145];
  const blat = (name, L, P, mat, at, extra) => ({ cfg: Object.assign({ name, type: "blat", L, P, matBody: mat, matFront: mat, matBack: mat }, extra || {}), at: Object.assign({ wall: "w1" }, at) });
  /* panou vertical perpendicular pe perete (rot 90): `x` = fața lui din stânga, `z` = distanța de la perete a capătului din spate, `d` = adâncimea */
  const cross = (name, x, z, d, mat, th, at, extra) => blat(name, d, th, mat, Object.assign({ from: x + th / 2 - d / 2, off: z + d / 2 - th / 2, rot: 90 }, at || {}), extra);

  const cab = (name, x) => ({ cfg: { name, L: CW, H, P: CP, plinth: 90, matZoccolo: NERO, doors: 2, front: "vetro", aluFrame: 1, aluFin: "black", aluPullY: 1150, shelves: 1, shelfAt: [1070], slatAt: SLAT, slatPitch: 112, ledInner: 1 }, at: { wall: "w1", from: x } });
  const base = [0, 1, 2, 3].map(i => ({ cfg: { name: "B0" + (i + 1) + " Sink base", L: IW / 4, H: 880, P: CP, plinth: 60, doors: 2, shelves: 1, top: "traverse", handles: "gola" }, at: { wall: "w1", from: IX0 + i * IW / 4 } }));
  const niche = [
    blat("E01 End panel left", SIDE, CP, NUC, { from: 0, off: CP - 18 }, { splash: { H, as: "panel" } }),
    blat("E02 End panel right", SIDE, CP, NUC, { from: W - SIDE, off: CP - 18 }, { splash: { H, as: "panel" } }),
    blat("N01 Frame left", JW, CP, T45, { from: NX0, off: CP - 45 }, { splash: { H, as: "frame" } }),
    blat("N02 Frame right", JW, CP, T45, { from: IX1, off: CP - 45 }, { splash: { H, as: "frame" } }),
    cross("N03 Reveal left", IX0 - 45, 0, CP - 45, T45, 45, { lift: CT }, { splash: { H: TOPN - CT, as: "frame" } }),
    cross("N04 Reveal right", IX1, 0, CP - 45, T45, 45, { lift: CT }, { splash: { H: TOPN - CT, as: "frame" } }),
    blat("N05 Niche head", IW, CP, T45, { from: IX0, off: CP - 45, lift: TOPN }, { splash: { H: H - TOPN, as: "frame" }, ledShelves: 1 }),
    blat("N06 Niche back", IW, 18, TP, { from: IX0, off: 0, lift: CT }, { splash: { H: TOPN - CT, as: "frame" } }),
    blat("S01 Shelf top", IW, 250, NUC40, { from: IX0, off: 18, lift: 2040 }, { ledShelves: 1 }),
    blat("S02 Shelf middle", IW, 250, NUC40, { from: IX0, off: 18, lift: 1670 }, { ledShelves: 1 }),
    blat("S03 Shelf bottom", IW, 250, NUC40, { from: IX0, off: 18, lift: 1295 }, { ledShelves: 1 })
  ];
  [[-555, 1710, 2040], [555, 1710, 2040], [-555, 1335, 1670], [555, 1335, 1670]].forEach((q, i) => niche.push(cross("V0" + (i + 1) + " Shelf divider", MID + q[0] - 9, 18, 232, NUC, 18, { lift: q[1] }, { splash: { H: q[2] - q[1], as: "div" } })));

  /* insula: 3 corpuri cu 3 sertare, întoarse spre nișă; „cascadă” de travertin; panouri rigate spre invitați */
  const IZ = 1560, IP = 450, IU = 910, IL = 3 * IU, IU0 = MID - IL / 2;
  const island = [0, 1, 2].map(i => ({ cfg: Object.assign({ name: "I0" + (i + 1) + " Island drawers", L: IU, H: 840, P: IP, plinth: 60, top: "traverse", handles: "gola", drawers: 3, drawerDist: "uguali", drawerSys: "legno", woodSlide: "haf_ball" }, i === 2 ? { drwInsert: "bar" } : {}), at: { wall: "w1", from: IU0 + i * IU, off: IZ, rot: 180 } }));
  island.push(
    blat("I10 Island top", IL + 120, 650, T60, { from: IU0 - 60, off: IZ - 20, lift: 840 }, { wfMitre: { start: 1, end: 1 }, ledShelves: 1 }),
    blat("I11 Waterfall left", IL + 120, 650, T60, { from: IU0 - 60, off: IZ - 20 }, { wf: { H: 900, side: "sx" } }),
    blat("I12 Waterfall right", IL + 120, 650, T60, { from: IU0 + IL, off: IZ - 20 }, { wf: { H: 900, side: "dx" } })
  );
  [0, 1, 2, 3].forEach(i => island.push(blat("I2" + (i + 1) + " Fluted panel", IL / 4, 18, NUC, { from: IU0 + i * IL / 4, off: IZ + IP + 20, lift: 90 }, { splash: { H: 700, as: "panel" }, flute: 1, fluteW: 12, fluteP: 36 })));

  /* ---------------- decor (doar desen) ---------------- */
  const decor = [];
  let k = 0;
  const put = (t, x, y, z, o) => decor.push(Object.assign({ id: "d" + (++k), t, c: "white", x: Math.round(x), y, z, r: 0, s: 1, on: y === 0 ? "floor" : "shelf", sn: 0 }, o || {}));
  const nx = fx => IX0 + (fx - 318) * IW / 542;
  const rows = [[2080, [[386, "winerow", 1], [418, "winerow", 0.9], [774, "winerow", 1]]],
    [1710, [[374, "spirits", 0.9], [447, "winerow", 0.9], [520, "winerow", 0.9], [592, "spirits", 0.9], [664, "winerow", 0.9], [724, "spirits", 0.9], [786, "spirits", 0.85]]],
    [1335, [[374, "spirits", 0.9], [453, "winerow", 0.95], [544, "spirits", 0.85], [632, "spirits", 0.9], [728, "winerow", 0.9], [790, "winerow", 0.9]]]];
  rows.forEach(r => r[1].forEach(q => put(q[1], nx(q[0]), r[0], 150, { c: "ink", s: q[2] * 0.95 })));
  [SIDE + CW / 2, W - SIDE - CW / 2].forEach(cx => SLAT.slice(0, 10).concat([1079]).forEach(y => [-262, 262].forEach(dx => put("bottles", cx + dx, y, 262, { c: "ink" }))));
  put("faucet", MID, CT, 70, { c: "bronze", on: "top", s: 0.8 });
  put("sink", MID, CT - 2, 275, { c: "stone", on: "top" });
  put("decanter", 1850, 900, 1900, { on: "top" });
  put("wineglasses", 2090, 900, 1960, { on: "top" });
  put("plates", 3560, 900, 1900, { c: "olive", on: "top", s: 1.2 });
  put("olive", 3900, 900, 1880, { c: "cream", on: "top", s: 0.8 });
  put("barstoolw", 2050, 0, 2420, { c: "cream", r: 180 });
  put("barstoolw", 2800, 0, 2420, { c: "cream", r: 180 });
  put("curtain", W - 110, 0, 1150, { c: "cream", r: 270 });
  put("glazing", W - 25, 0, 2500, { c: "ink", r: 270 });
  put("glazing", 25, 0, 2200, { c: "ink", r: 90 });
  return {
    decor, demoDecor: true,
    id: "bar-calma", names: { ro: "Bar și cramă — Calma Materica", it: "Bar e cantina — Calma Materica", en: "Bar and wine room — Calma Materica" },
    name: "Bar Calma Materica",
    survey: { walls: [{ id: "w1", len: W, angle: 90, bow: null }, { id: "w2", len: ZW, angle: 90, bow: null }, { id: "w3", len: W, angle: 90, bow: null }, { id: "w4", len: ZW, angle: 90, bow: null }], heights: [2750, 2750, 2750, 2750], obstacles: [] },
    settings: { matBody: NUC, matFront: NUC, matBack: NUC },
    floorTone: 12822137,
    look: { floor: "herring", floorTone: "#d8bd95", wall: "#e3ded4", ceil: "#ece8df", light: "day", led: 0.7, win: "right", vein: 0.8, flame: "still", render: true, grade: "cine" },
    defaults: D,
    bodies: [].concat(base, [cab("W01 Wine cabinet", SIDE), cab("W02 Wine cabinet", NX1)], niche, island),
    worktops: [{ name: "Bar counter", mods: base.map(b => b.cfg.name), mat: T45, ovF: 10, cutouts: [{ kind: "sink", x: MID, w: 450, d: 360, y: 80, r: 40 }] }]
  };
};
