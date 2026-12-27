/* „The Last Piece” (clip 27.12.2026): dulapul din imaginile Gemini, 5 uși × 500 = 2500 × 2650 × 600, proiectat în aplicație.
 * Două corpuri laterale (bară + rafturi, ca în clip) și unul îngust la mijloc, cu ușa care vine ultima.
 * Nu intră: liniile de bronz încrustate, brâul orizontal, mânerele îngropate și cornișa din imagine. Cotele sunt estimate din proporții. */
const NUC = "egger_h1714_st19_18";
module.exports = function () {
  const W = { H: 2650, P: 600, plinth: 100 };
  return {
    id: "ultima-piesa", names: { ro: "Ultima piesă", it: "L'ultimo pezzo", en: "The Last Piece" }, name: "The Last Piece",
    survey: { walls: [{ id: "w1", len: 2500, angle: 90, bow: null }, { id: "w2", len: 3500, angle: 90, bow: null }, { id: "w3", len: 2500, angle: 90, bow: null }, { id: "w4", len: 3500, angle: 90, bow: null }], heights: [2800, 2800, 2800, 2800], obstacles: [] },
    settings: { matBody: NUC, matFront: NUC, matBack: NUC },
    defaults: { type: "standard", matBody: NUC, matFront: NUC, matBack: NUC, tram: 0, drawers: 0, doors: 2, shelves: 2, back: 1, hang: 1, plinth: 100, support: "zoccolo", handles: "push", shelfType: "mobile", edgeSeal: null },
    bodies: [
      { cfg: Object.assign({ name: "Left", L: 1000 }, W), at: { wall: "w1", from: 0 } },
      { cfg: Object.assign({ name: "The Last Door", L: 500, doors: 1, hang: 0, shelves: 4 }, W), at: { wall: "w1", from: 1000 } },
      { cfg: Object.assign({ name: "Right", L: 1000 }, W), at: { wall: "w1", from: 1500 } }
    ],
    worktops: []
  };
};
