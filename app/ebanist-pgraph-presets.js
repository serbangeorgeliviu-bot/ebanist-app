/* Ebanist — presetările motorului de panouri (M6, D-232). Date, nu cod: un corp nou = un JSON.
   `cabinet_basic` = corpul simplu din spec §6 (laterale la podea, bază peste soclu, tavan, spate, rafturi cu goluri egale, soclu),
   în două construcții ale spatelui. Nicăieri nu apare o scădere de grosime: sunt referințe între fețe. */
(function (root) {
"use strict";
var PARAMS = {
  W: { value: 1000, min: 100, max: 4000 }, H: { value: 2078, min: 200, max: 3200 }, D: { value: 398, min: 100, max: 1200 },
  t_fianco: { value: 19, min: 8, max: 50 }, t_back: { value: 19, min: 2, max: 50 },
  h_zoccolo: { value: 79, min: 0, max: 400 }, n_ripiani: { value: 0, min: 0, max: 20, integer: true },
  setback_ripiano: { value: 20, min: 0, max: 200 }, clearance_ripiano: { value: 2, min: 0, max: 20 }, setback_zoccolo: { value: 50, min: 0, max: 300 },
  nut_d: { value: 8, min: 2, max: 20 }, nut_off: { value: 10, min: 0, max: 60 }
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
      { id: "plinth", when: "h_zoccolo > 0", role: "zoccolo", normal: "z", u: "x", v: "y", x: { lo: "side_l.x1", hi: "side_r.x0" }, y: { lo: "0", hi: "h_zoccolo" }, z: { hi: "D - setback_zoccolo", len: "t_fianco" } },
      { type: "distribute", id: "shelf", role: "ripiano", count: "n_ripiani", axis: "y", between: ["bottom.y1", "top.y0"], thickness: "t_fianco", mode: "equal_pitch",
        template: { normal: "y", u: "x", v: "z", x: { lo: "side_l.x1 + clearance_ripiano / 2", hi: "side_r.x0 - clearance_ripiano / 2" }, z: { lo: "back.z1", hi: "D - setback_ripiano" } } }
    ],
    joints: [
      { type: "butt", through: "side_l", stopped: "bottom" }, { type: "butt", through: "side_r", stopped: "bottom" },
      { type: "butt", through: "side_l", stopped: "top" }, { type: "butt", through: "side_r", stopped: "top" },
      { type: "butt", when: "h_zoccolo > 0", through: "side_l", stopped: "plinth" }, { type: "butt", when: "h_zoccolo > 0", through: "side_r", stopped: "plinth" }
    ]
  };
}

/* Spatele subțire în cavă (D-72/D-103 din motorul vechi): intră `nut_d` mm în laterale, bază și tavan, la `nut_off` de marginea din spate;
   `dado` declarat pe fiecare, canalul iese din geometrie. Bază și tavan merg pe toată adâncimea. */
function inCava() {
  var m = basic("incassato"), F = m.features;
  var back = { id: "back", role: "schienale", normal: "z", u: "y", v: "x",
    x: { lo: "side_l.x1 - nut_d", hi: "side_r.x0 + nut_d" }, y: { lo: "bottom.y1 - nut_d", hi: "top.y0 + nut_d" }, z: { lo: "nut_off", len: "t_back" } };
  F.splice(F.findIndex(function (f) { return f.id === "back"; }), 1);        /* spatele se declară după bază și tavan: le citește fețele */
  F.forEach(function (f) {
    if (f.id === "side_l" || f.id === "bottom" || f.id === "top") f.z = { lo: "0", hi: "D" };
    if (f.type === "distribute") f.template.z = { lo: "back.z1", hi: "D - setback_ripiano" };
  });
  F.splice(F.findIndex(function (f) { return f.id === "top"; }) + 1, 0, back);
  m.joints = m.joints.filter(function (j) { return j.type === "butt"; });
  ["side_l", "side_r", "bottom", "top"].forEach(function (id) { m.joints.push({ type: "dado", through: id, stopped: "back", depth: "nut_d" }); });
  return m;
}
/* prinde bază și tavan de laterale cu feroneria aleasă (`fix`: confirmat | dowel | lamello | minifix); ca în motorul vechi, soclul nu se prinde cu feronerie,
   excentricul stă pe fața ascunsă (bază dedesubt, tavan deasupra) */
function withFix(m, fix, data) {
  m.joints.forEach(function (j) {
    if (j.type !== "butt" || (j.stopped !== "bottom" && j.stopped !== "top")) return;
    j.fix = fix; j.camSide = j.stopped === "top" ? 1 : -1; if (data) j.data = data;
  });
  return m;
}
/* corp cu tavan înclinat pe lățime (cielo inclinato, D-86), spate în cavă: laterale de înălțimi diferite, tavan oblic cu capetele tăiate vertical
   (panou cu `frame` + `miter`), spate poligonal sub linia de dedesubt a tavanului + nut_d. Spatele pătrunde în tavan (`embed`: canalul din panou oblic nu se derivă încă). */
function slopeX() {
  var m = inCava();
  m.parameters.H0 = { value: 1800, min: 100, max: 3000 }; m.parameters.H1 = { value: 2200, min: 100, max: 3000 };
  m.parameters.H = { expr: "max(H0, H1)" };
  m.parameters.t_top = { expr: "t_fianco" };
  m.parameters.span = { expr: "W - 2 * t_fianco" };
  m.parameters.ang = { expr: "atan((H1 - H0) / span)" };
  /* tavanul: linia de sus de la (t, H0) la (W - t, H1); dedesubt, vertical, cu t_top / cos(ang) mai jos */
  m.parameters.yu0 = { expr: "H0 - t_top / cos(ang)" };
  var F = m.features, id = function (x) { return F.findIndex(function (f) { return f.id === x; }); };
  F.splice(id("side_r"), 1, { id: "side_r", role: "fianco", normal: "x", u: "z", v: "y", x: { hi: "W", len: "t_fianco" }, y: { lo: "0", hi: "H1" }, z: { lo: "0", hi: "D" } });
  F.find(function (f) { return f.id === "side_l"; }).y = { lo: "0", hi: "H0" };
  F.splice(id("top"), 1, { id: "top", role: "cielo", frame: { o: ["side_l.x1", "H0", "0"], u: ["cos(ang)", "sin(ang)", "0"], v: ["0", "0", "1"] }, thickness: "t_top",
    outline: { type: "rect", w: "sqrt(span * span + (H1 - H0) * (H1 - H0))", h: "D" }, miter: { u0: "ang", u1: "ang" } });
  var b = F.find(function (f) { return f.id === "back"; });
  /* marginea de sus a spatelui: linia de dedesubt a tavanului (la x - t_fianco de la fața laterală) + nut_d, pe verticală */
  var yb = "(bottom.y1 - nut_d)", yr = "yu0 + (span + nut_d) * tan(ang) + nut_d", yl = "yu0 - nut_d * tan(ang) + nut_d";
  b.y = { lo: "bottom.y1 - nut_d", hi: yr };
  /* spatele are u = y, v = x: punctele sunt [y, x] de la colțul minim */
  b.outline = { type: "poly", points: [["0", "0"], ["0", "span + 2 * nut_d"], [yr + " - " + yb, "span + 2 * nut_d"], [yl + " - " + yb, "0"]] };
  m.joints = m.joints.filter(function (j) { return !(j.type === "dado" && (j.through === "top")); });
  m.joints.push({ type: "embed", through: "top", stopped: "back" });
  m.joints = m.joints.filter(function (j) { return !(j.type === "butt" && j.stopped === "top"); });
  return m;
}
/* uși pe corp (deriveCarcass, D-37): lățimea = (W − 2·reveal − (n−1)·gap_ante)/n, înălțimea = H − h_zoccolo − gap_inf − gap_sup; în planul din față (z de la D) */
function withDoors(m) {
  var P = m.parameters;
  P.n_ante = { value: 2, integer: true, min: 1, max: 6 }; P.reveal = { value: 3, min: 0, max: 20 }; P.gap_ante = { value: 4, min: 0, max: 20 };
  P.gap_inf = { value: 3, min: 0, max: 30 }; P.gap_sup = { value: 3, min: 0, max: 30 }; P.t_front = { expr: "t_fianco" };
  /* deriveCarcass rotunjește ușa la 1 mm (mm()), iar distinta veche poartă valoarea rotunjită: paritatea cere aceeași rotunjire */
  P.anta_W = { expr: "round((W - 2 * reveal - (n_ante - 1) * gap_ante) / n_ante)" }; P.anta_H = { expr: "round(H - h_zoccolo - gap_inf - gap_sup)" };
  m.features.push({ type: "distribute", id: "door", role: "frontale", count: "n_ante", axis: "x", mode: "fixed_gap", gap: "gap_ante", between: ["reveal", "W - reveal"], thickness: "anta_W",
    template: { normal: "z", u: "y", v: "x", y: { lo: "h_zoccolo + gap_inf", len: "anta_H" }, z: { lo: "D", len: "t_front" } } });
  return m;
}
/* sertare cu cassa din lemn: fronturi egale puse unul peste altul (rost drw_gap), cassa la drw_lift de marginea de jos a frontului, fundul din drw_bot;
   NL (lungimea glisierei) și spațiul din spate vin din catalogul de glisiere, deci sunt parametri, nu formule */
function withDrawers(m) {
  var P = m.parameters;
  P.n_cass = { value: 3, integer: true, min: 1, max: 8 }; P.drw_h = { value: 200, min: 60, max: 3000 }; P.drw_gap = { value: 3, min: 0, max: 20 }; P.drw_lift = { value: 22, min: 0, max: 60 };
  P.drw_ded = { value: 42, min: 0, max: 400 }; P.drw_nl = { value: 550, min: 100, max: 1200 }; P.drw_rear = { value: 20, min: 0, max: 100 }; P.drw_bot = { value: 5, min: 2, max: 20 };
  P.reveal = P.reveal || { value: 2, min: 0, max: 20 }; P.t_front = P.t_front || { expr: "t_fianco" };
  P.drw_y0 = { expr: "h_zoccolo + 2" }; P.drw_side_h = { expr: "max(70, round(drw_h - 45))" }; P.drw_z1 = { expr: "D - drw_rear" };
  P.drw_bx0 = { expr: "t_fianco + drw_ded / 2" }; P.drw_bx1 = { expr: "W - t_fianco - drw_ded / 2" };
  var stack = function (id, role, tpl, t0, th) { return { type: "distribute", id: id, role: role, count: "n_cass", axis: "y", mode: "fixed_gap", gap: "drw_gap", pitch: "drw_h + drw_gap", between: [t0, "H"], thickness: th, template: tpl }; };
  var by0 = "drw_y0 + drw_lift";
  m.features.push(
    stack("dfront", "cassetto_frontale", { normal: "z", u: "x", v: "y", x: { lo: "reveal", hi: "W - reveal" }, z: { lo: "D", len: "t_front" } }, "drw_y0", "drw_h"),
    stack("dside_l", "cassetto_fianco", { normal: "x", u: "z", v: "y", x: { lo: "drw_bx0", len: "t_fianco" }, z: { lo: "drw_z1 - drw_nl", hi: "drw_z1" } }, by0, "drw_side_h"),
    stack("dside_r", "cassetto_fianco", { normal: "x", u: "z", v: "y", x: { hi: "drw_bx1", len: "t_fianco" }, z: { lo: "drw_z1 - drw_nl", hi: "drw_z1" } }, by0, "drw_side_h"),
    stack("dbox_f", "cassetto_fianco", { normal: "z", u: "x", v: "y", x: { lo: "drw_bx0 + t_fianco", hi: "drw_bx1 - t_fianco" }, z: { hi: "drw_z1", len: "t_fianco" } }, by0, "drw_side_h"),
    stack("dbox_b", "cassetto_fianco", { normal: "z", u: "x", v: "y", x: { lo: "drw_bx0 + t_fianco", hi: "drw_bx1 - t_fianco" }, z: { lo: "drw_z1 - drw_nl", len: "t_fianco" } }, by0, "drw_side_h"),
    stack("dbottom", "cassetto_fondo", { normal: "y", u: "x", v: "z", x: { lo: "drw_bx0 + t_fianco", hi: "drw_bx1 - t_fianco" }, z: { lo: "drw_z1 - drw_nl + 10", len: "drw_nl - 20" } }, by0, "drw_bot"));
  /* fundul intră în canalul feței și al spatelui casetei */
  (m.joints = m.joints || []).push({ type: "embed", each: true, through: "dbox_f", stopped: "dbottom" }, { type: "embed", each: true, through: "dbox_b", stopped: "dbottom" });
  return m;
}
var API = { EBPGraphPresets: { withFix: withFix, withDoors: withDoors, withDrawers: withDrawers, cabinet_slope_x: slopeX, cabinet_in_cava: inCava,  cabinet_incassato: function () { return basic("incassato"); }, cabinet_applicato: function () { return basic("applicato"); } } };
for (var k in API) root[k] = API[k];
})(typeof globalThis !== "undefined" ? globalThis : this);
