/* Set de lux 2 — DORMITOR MATRIMONIAL „Calma Materica”, din Set02_fisa.md (Drive: Ebanist-Seturi-Lux-2027/Set-02-Dormitor).
 * Date, nu cod. Dulap 4 × 900 × 2600 × 600 (W01–W04), 2 noptiere suspendate la +280 (N01/N02, profil Gola, adâncime 480 < 520 → fără push-to-open),
 * pat king 1800 × 2200 cu tăblie 1150, bancă de dressing 1500 × 440 (H) × 420 (D) cu pernă (D-261), la piciorul patului (fișa: „At the foot of the bed”): liberă, centrată pe pat, la 100 mm de capătul lui (off 2300 de la peretele tăbliei), cu fața spre dulap; la perete w2 ușile ei băteau în pat.
 * Egger: Walnut → Noce Lincoln, Sand-Greige → Beige sabbia (FLAT), Smoked Oak → Rovere Halifax tabacco (FLUTED).
 * Aproximare: W02 are 3 rafturi (cu 2 + 3 sertare auditul blochează H-SHELF). Nu intră: tăblia curbată tapițată (bouclé), salteaua, blaturile de travertin 40 mm ale noptierelor, LED-ul de soclu și halo-ul tăbliei. */
const NUC = "egger_h1714_st19_18", SAND = "egger_u156_st9_18", OAK = "egger_h1181_st37_18";
module.exports = function () {
  const D = { type: "standard", matBody: NUC, matFront: OAK, matBack: NUC, tram: 0, drawers: 0, doors: 0, shelves: 0, back: 1, hang: 0, plinth: 0, support: "zoccolo", handles: "push", shelfType: "mobile", edgeSeal: null };
  const dr = { drawerSys: "legrabox", drawerDist: "uguali" };
  const w = (n, extra, from) => ({ cfg: Object.assign({ name: n, L: 900, H: 2600, P: 600, plinth: 100, doors: 2 }, extra), at: { wall: "w1", from } });
  return {
    id: "dormitor-calma", names: { ro: "Dormitor matrimonial — Calma Materica", it: "Camera matrimoniale — Calma Materica", en: "Master bedroom — Calma Materica" },
    name: "Bedroom Calma Materica",
    survey: { walls: [{ id: "w1", len: 3600, angle: 90, bow: null }, { id: "w2", len: 4600, angle: 90, bow: null }, { id: "w3", len: 3600, angle: 90, bow: null }, { id: "w4", len: 4600, angle: 90, bow: null }], heights: [2800, 2800, 2800, 2800], obstacles: [] },
    settings: { matBody: NUC, matFront: OAK, matBack: NUC },
    floorTone: 12822137,
    defaults: D,
    bodies: [
      w("W01 Cabinet 1", Object.assign({ shelves: 3, hang: 1, drawers: 2, led: "top", ledSw: "hidden" }, dr), 0),
      w("W02 Cabinet 2", Object.assign({ shelves: 3, drawers: 3 }, dr), 900),
      w("W03 Cabinet 3", { shelves: 4, matFront: SAND }, 1800),
      w("W04 Cabinet 4", Object.assign({ shelves: 2, hang: 1, drawers: 2 }, dr), 2700),
      { cfg: Object.assign({ name: "N01 Nightstand left", L: 600, H: 240, P: 480, support: "sospeso", drawers: 1, handles: "gola", top: "plin" }, dr), at: { wall: "w3", from: 300, lift: 280 } },
      { cfg: Object.assign({ name: "N02 Nightstand right", L: 600, H: 240, P: 480, support: "sospeso", drawers: 1, handles: "gola", top: "plin" }, dr), at: { wall: "w3", from: 2700, lift: 280 } },
      { cfg: { name: "B01 King bed", type: "letto", L: 1800, L2: 900, H: 1150, P: 2200, plinth: 0, matBody: NUC, matFront: OAK }, at: { wall: "w3", from: 900 } },
      { cfg: { name: "Z01 Dressing bench", L: 1500, H: 440, P: 420, plinth: 100, doors: 2, shelves: 0, cushion: 1, matFront: SAND }, at: { wall: "w3", from: 1050, off: 2300 } }
    ],
    worktops: []
  };
};
