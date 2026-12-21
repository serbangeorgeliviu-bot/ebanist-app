/* Set de lux 9 — CAMERĂ OASPEȚI / TINERET „Calma Materica”, din Set09_fisa.md (Drive: Ebanist-Seturi-Lux-2027/Set-09-Camera-Oaspeti).
 * Date, nu cod. Dulap 3 × 800 × 2600 × 600 (G01–G03), birou D01 (scrivanie 1600 cu sertar sub blat + piedestal), pat B01 1350 × 2100 cu 2 sertare laterale.
 * Egger: Walnut → Noce Lincoln, Sand-Greige → Beige sabbia (FLAT), Smoked Oak → Rovere Halifax tabacco (FLUTED).
 * Aproximări: rafturile flotante și nișa de sus a biroului nu intră; tăblia bouclé, salteaua, scaunul și LED-ul de soclu sunt non-carcasă. */
const NUC = "egger_h1714_st19_18", SAND = "egger_u156_st9_18", OAK = "egger_h1181_st37_18";
module.exports = function () {
  const D = { type: "standard", matBody: NUC, matFront: SAND, matBack: NUC, tram: 0, drawers: 0, doors: 0, shelves: 0, back: 1, hang: 0, plinth: 0, support: "zoccolo", handles: "push", shelfType: "mobile", edgeSeal: null };
  const g = (n, extra, from) => ({ cfg: Object.assign({ name: n, L: 800, H: 2600, P: 600, plinth: 100, doors: 2, matFront: SAND }, extra), at: { wall: "w1", from } });
  return {
    id: "oaspeti-calma", names: { ro: "Cameră oaspeți — Calma Materica", it: "Camera ospiti — Calma Materica", en: "Guest room — Calma Materica" },
    name: "Guest room Calma Materica",
    survey: { walls: [{ id: "w1", len: 4000, angle: 90, bow: null }, { id: "w2", len: 3500, angle: 90, bow: null }, { id: "w3", len: 4000, angle: 90, bow: null }, { id: "w4", len: 3500, angle: 90, bow: null }], heights: [2800, 2800, 2800, 2800], obstacles: [] },
    settings: { matBody: NUC, matFront: SAND, matBack: NUC },
    floorTone: 12822137,
    defaults: D,
    bodies: [
      g("G01 Cabinet 1", { shelves: 4 }, 0),
      g("G02 Cabinet 2", { shelves: 2, hang: 1, drawers: 2, drawerSys: "legrabox", drawerDist: "uguali" }, 800),
      g("G03 Cabinet 3", { shelves: 2, drawers: 2, drawerSys: "legrabox", drawerDist: "uguali" }, 1600),
      { cfg: { name: "D01 Desk", type: "scrivania", L: 1600, L2: 800, H: 750, P: 550, plinth: 0, back: 0, matBody: NUC, matFront: OAK, deskDrw: 1, deskCable: 1 }, at: { wall: "w2", from: 600 } },
      { cfg: { name: "B01 Bed", type: "letto", L: 1350, L2: 900, H: 450, P: 2100, plinth: 0, bedStor: "drawers", bedBox: "sx", bedBoxN: 2, matBody: NUC, matFront: OAK }, at: { wall: "w3", from: 600 } }
    ],
    worktops: []
  };
};
