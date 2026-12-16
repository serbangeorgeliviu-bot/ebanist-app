/* Ebanist — presetările motorului de panouri (M6, D-232). Date, nu cod: un corp nou = un JSON.
   `cabinet_basic` = corpul simplu din spec §6 (laterale la podea, bază peste soclu, tavan, spate, rafturi cu goluri egale, soclu),
   în două construcții ale spatelui. Nicăieri nu apare o scădere de grosime: sunt referințe între fețe. */
(function (root) {
"use strict";
var PARAMS = {
  W: { value: 1000, min: 100, max: 4000 }, H: { value: 2078, min: 200, max: 3200 }, D: { value: 398, min: 100, max: 1200 },
  t_fianco: { value: 19, min: 8, max: 50 }, t_back: { value: 19, min: 2, max: 50 },
  h_zoccolo: { value: 79, min: 0, max: 400 }, n_ripiani: { value: 0, min: 0, max: 20, integer: true },
  setback_ripiano: { value: 20, min: 0, max: 200 }, clearance_ripiano: { value: 2, min: 0, max: 20 }, setback_zoccolo: { value: 50, min: 0, max: 300 }
};
function basic(backMode) {
  var inc = backMode === "incassato";
  var back = inc
    ? { id: "back", role: "schienale", normal: "z", u: "y", v: "x", x: { lo: "side_l.x1", hi: "side_r.x0" }, y: { lo: "0", hi: "H" }, z: { lo: "0", len: "t_back" } }
    : { id: "back", role: "schienale", normal: "z", u: "y", v: "x", x: { lo: "0", hi: "W" }, y: { lo: "0", hi: "H" }, z: { lo: "0", len: "t_back" } };
  var sideZ = inc ? { lo: "0", hi: "D" } : { lo: "t_back", hi: "D" };
  return {
    parameters: PARAMS, body: { x: "W", y: "H", z: "D" },
    features: [
      { id: "side_l", role: "fianco", normal: "x", u: "y", v: "z", x: { lo: "0", len: "t_fianco" }, y: { lo: "0", hi: "H" }, z: sideZ },
      { id: "side_r", mirror_of: "side_l", axis: "x", role: "fianco" },
      back,
      { id: "bottom", role: "base", normal: "y", u: "x", v: "z", x: { lo: "side_l.x1", hi: "side_r.x0" }, y: { lo: "h_zoccolo", len: "t_fianco" }, z: { lo: "back.z1", hi: "D" } },
      { id: "top", role: "cielo", normal: "y", u: "x", v: "z", x: { lo: "side_l.x1", hi: "side_r.x0" }, y: { hi: "H", len: "t_fianco" }, z: { lo: "back.z1", hi: "D" } },
      { id: "plinth", role: "zoccolo", normal: "z", u: "x", v: "y", x: { lo: "side_l.x1", hi: "side_r.x0" }, y: { lo: "0", hi: "h_zoccolo" }, z: { hi: "D - setback_zoccolo", len: "t_fianco" } },
      { type: "distribute", id: "shelf", role: "ripiano", count: "n_ripiani", axis: "y", between: ["bottom.y1", "top.y0"], thickness: "t_fianco", mode: "equal_gaps",
        template: { normal: "y", u: "x", v: "z", x: { lo: "side_l.x1", hi: "side_r.x0 - clearance_ripiano" }, z: { lo: "back.z1", hi: "D - setback_ripiano" } } }
    ],
    joints: [
      { type: "butt", through: "side_l", stopped: "bottom" }, { type: "butt", through: "side_r", stopped: "bottom" },
      { type: "butt", through: "side_l", stopped: "top" }, { type: "butt", through: "side_r", stopped: "top" },
      { type: "butt", through: "side_l", stopped: "plinth" }, { type: "butt", through: "side_r", stopped: "plinth" }
    ]
  };
}
var API = { EBPGraphPresets: { cabinet_incassato: function () { return basic("incassato"); }, cabinet_applicato: function () { return basic("applicato"); } } };
for (var k in API) root[k] = API[k];
})(typeof globalThis !== "undefined" ? globalThis : this);
