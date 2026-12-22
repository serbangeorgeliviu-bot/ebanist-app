/* Set de lux 1 — LIVING / MEDIA WALL „Calma Materica”. Refăcut după clipurile Veo ale episodului 2 (vid-house/ep02, 21.12.2026; încadrarea A e referința) și după cele 3 imagini
 * hero primite de la Liviu — NU dintr-un tabel de module: Set01_fisa.md nu există în Drive. Cotele sunt citite din proporții (scara: înălțimea dulapurilor înalte = 2070) și sunt de verificat.
 * Perete media 5300 = dulap 1000 + bibliotecă 700 + panou de travertin 1900 + bibliotecă 700 + dulap 1000, așezat pe peretele de 6200 cu 450 liber la fiecare capăt (fereastra cu draperie în stânga).
 * Baza: 6 corpuri suspendate 883/883/884 × 2, H 500, P 520, fronturi canelate nuc (flute), pe toată lungimea, LED cald sub bază; deasupra blat travertin honed 45 mm (blat_travertin_warm_45) în 3 bucăți.
 * Pe blat: dulapuri înalte (jos H 1650, ușă plată sand-greige cu mâner vertical bronz 300 mm îngropat în cant; sus H 420, 2 uși), biblioteci deschise nuc cu LED și 3 rafturi (4 compartimente, ca în clip), adâncime 360;
 * în centru panoul de travertin (corp P 200, fronturi la cote absolute) cu nișa șemineului pe bioetanol (1300 × 330, bronz) și televizorul de 58" deasupra (EBMedia, D-265).
 * Materiale: culorile sunt eșantionate din cadrul A (nuc #5F4331, sand-greige #B3A894, travertin panou #CBBBA0, blat #D8CEBC), nu coduri Egger; rost întunecat de 25 mm sub blat. Nu intră: lumina din spatele panoului (halou vertical), decorul, reflexele AI.
 * Nepotrivit în clipul B (omis din montaj): dulapul înalt din stânga coboară până la pardoseală, cu baza începând în dreapta lui; în A baza trece pe sub dulapuri (ca aici). */
const NUC = "gen_noce_scuro_18", SAND = "gen_sand_greige_18", TRAV = "gen_travertino_pannello_18";   /* culori eșantionate din clipul A (est), vezi materials-legacy.json */
module.exports = function () {
  const D = { type: "standard", matBody: NUC, matFront: SAND, matBack: NUC, tram: 0, drawers: 0, doors: 0, shelves: 0, back: 1, hang: 0, plinth: 0, support: "zoccolo", handles: "push", shelfType: "mobile", edgeSeal: null };
  const dr = { drawerSys: "legrabox", drawerDist: "uguali", hwSel: { pushd: "blum_tipon_lbx_70" } };
  const OFF = 450; /* capătul din stânga al peretelui media pe peretele de 6200 */
  const TOP = 645; /* baza 100 + 500 + blat 45 */
  const low = (n, L, from) => ({ cfg: Object.assign({ name: n, L, H: 500, P: 520, support: "sospeso", drawers: 2, flute: 1, fluteW: 4, fluteP: 22, fluteDrawers: 1, reveal: 25, matFront: NUC, top: "plin", ledRuns: [{ on: "under" }] }, dr), at: { wall: "w1", from: OFF + from, lift: 100 } });
  const lowD = (n, L, from) => ({ cfg: { name: n, L, H: 1650, P: 360, support: "sospeso", doors: 2, shelves: 3, matFront: SAND, handles: "maniglia", hwSel: { man: "gen_edgerec300_bronze" } }, at: { wall: "w1", from: OFF + from, lift: TOP } });
  const upD = (n, L, from) => ({ cfg: { name: n, L, H: 420, P: 360, support: "sospeso", doors: 2, shelves: 0, matFront: SAND }, at: { wall: "w1", from: OFF + from, lift: TOP + 1650 } });
  const lib = (n, from) => ({ cfg: { name: n, L: 700, H: 2070, P: 360, support: "sospeso", shelves: 3, led: "top", ledShelves: 1, ledSw: "hidden", matFront: NUC }, at: { wall: "w1", from: OFF + from, lift: TOP } });
  /* panoul de travertin: corp plat P 200, trei fronturi la cote absolute în jurul nișei (x 300…1600, y 0…330, lățimea televizorului de 58"); TV și șemineu = EBMedia */
  const panel = (n, from) => ({ cfg: { name: n, L: 1900, H: 2070, P: 200, support: "sospeso", matFront: TRAV, handles: "push",
      fronts: [{ x: 0, y: 0, w: 298, h: 2070, hinge: "left", handle: "none" }, { x: 1602, y: 0, w: 298, h: 2070, hinge: "right", handle: "none" }, { x: 300, y: 332, w: 1300, h: 1738, hinge: "left", handle: "none" }],
      tv: 58, tvY: 600, fireplace: 1, fireW: 1300, fireH: 330 }, at: { wall: "w1", from: OFF + from, lift: TOP } });

  /* D-269: decorul din clipul A (aceleași obiecte, în catalogul aplicației): rafturile bibliotecilor, canapeaua și măsuța spre perete, plantă și lampadar. Doar desen. */
  const DC = (id, t, c, x, y, z, o) => Object.assign({ id, t, c, x, y, z, r: 0, s: 1, on: y === 0 ? "floor" : "shelf", sn: 1 }, o || {});
  const decor = [
    DC("d1", "ceramic", "sand", 1660, 2198, 179), DC("d2", "vase", "stone", 1960, 2198, 179),
    DC("d3", "books", "terracotta", 1700, 1689, 179), DC("d4", "bowl", "sand", 2000, 1689, 179),
    DC("d5", "branch", "cream", 1650, 1181, 179), DC("d6", "books", "walnut", 2000, 1181, 179),
    DC("d7", "vase", "sand", 4250, 2198, 179), DC("d8", "ceramic", "sand", 4560, 2198, 179),
    DC("d9", "bowl", "cream", 4300, 1689, 179), DC("d10", "books", "sand", 4630, 1689, 179),
    DC("d11", "books", "stone", 4250, 1181, 179), DC("d12", "ceramic", "stone", 4600, 1181, 179),
    DC("d13", "rug", "sand", 3100, 0, 3250),
    DC("d14", "coffee", "stone", 3100, 0, 2850), DC("d15", "bowl", "cream", 3050, 360, 2850, { on: "top", sn: 0 }),
    DC("d16", "sofa", "cream", 3100, 0, 3800, { r: 180 }),
    DC("d17", "cushion", "stone", 2300, 490, 4010, { r: 190, s: 0.75, on: "top", sn: 0 }), DC("d18", "cushion", "sand", 3900, 490, 4010, { r: 170, s: 0.75, on: "top", sn: 0 }),
    DC("d19", "plant", "terracotta", 330, 0, 520, { s: 0.85 }), DC("d20", "lamp", "cream", 6000, 0, 650)
  ];
  return {
    decor,
    id: "living-calma", names: { ro: "Living — Calma Materica", it: "Soggiorno — Calma Materica", en: "Living room — Calma Materica" },
    name: "Living Calma Materica",
    survey: { walls: [{ id: "w1", len: 6200, angle: 90, bow: null }, { id: "w2", len: 5000, angle: 90, bow: null }, { id: "w3", len: 6200, angle: 90, bow: null }, { id: "w4", len: 5000, angle: 90, bow: null }], heights: [2800, 2800, 2800, 2800], obstacles: [] },
    settings: { matBody: NUC, matFront: SAND, matBack: NUC },
    floorTone: 13149560,
    defaults: D,
    bodies: [
      low("B01 Base 1", 883, 0), low("B02 Base 2", 883, 883), low("B03 Base 3", 884, 1766),
      low("B04 Base 4", 883, 2650), low("B05 Base 5", 883, 3533), low("B06 Base 6", 884, 4416),
      lowD("D01 Cabinet left", 1000, 0), upD("D02 Left upper cabinet", 1000, 0),
      lib("L01 Bookcase left", 1000),
      panel("M01 Travertine panel", 1700),
      lib("L02 Bookcase right", 3600),
      lowD("D03 Cabinet right", 1000, 4300), upD("D04 Right upper cabinet", 1000, 4300)
    ],
    worktops: [
      { name: "Worktop 1", mods: ["B01 Base 1", "B02 Base 2"], mat: "blat_travertin_warm_45", ovF: 20, ovS: 0 },
      { name: "Worktop 2", mods: ["B03 Base 3", "B04 Base 4"], mat: "blat_travertin_warm_45", ovF: 20, ovS: 0 },
      { name: "Worktop 3", mods: ["B05 Base 5", "B06 Base 6"], mat: "blat_travertin_warm_45", ovF: 20, ovS: 0 }
    ]
  };
};
