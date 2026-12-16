/* Ebanist — Corp liber: partea pură (M6, D-232). Din opțiunile alese (presetul de corp, ușile, sertarele, feroneria îmbinărilor, cotele)
   asamblează un model de panouri (EBPGraph + EBPGraphPresets), îl evaluează și scoate: rândurile distinctei, operațiile (găuri, canale,
   contururi) și rezumatul lor. Nu atinge generatorul vechi, geometria, devizul sau exportul: rândurile ajung în proiect ca piese manuale
   numai la apăsarea butonului „Aplică”. Fără DOM; testat în test/pgraph-free.test.js. */
(function (root) {
"use strict";

var PRESETS = ["in_cava", "incassato", "applicato", "slope_x"];
var FIXES = ["", "confirmat", "dowel", "lamello", "minifix"];

/* numele pieselor ca în distinta veche (italiană; `elName()` le traduce la afișare), după id-ul panoului */
var NAME = [[/^side_/, "Fianco"], [/^bottom$/, "Base / Cielo"], [/^top$/, "Base / Cielo"], [/^plinth$/, "Zoccolo"], [/^shelf_/, "Ripiano mobile"], [/^back$/, "Schienale"],
  [/^door_/, "Anta"], [/^dfront_/, "Frontale cassetto"], [/^dside_/, "Fianco cassetto"], [/^dbox_/, "Fronte/Retro cassetto"], [/^dbottom_/, "Fondo cassetto"]];
/* cantul implicit pe rol, ca în generatorul vechi (se poate schimba apoi în listă) */
var EDGE = { "Fianco": "2L+2C", "Base / Cielo": "1L", "Base": "1L", "Cielo": "1L", "Zoccolo": "1L", "Ripiano mobile": "1L", "Anta": "2L+2C", "Frontale cassetto": "2L+2C", "Fianco cassetto": "1L", "Fronte/Retro cassetto": "1L" };
var BACKISH = { "Schienale": 1, "Fondo cassetto": 1 };

/* lungimea glisierei: cea mai lungă din lista de catalog (250…600, pas 50) care încape în adâncime; folosită numai ca punct de plecare, se poate schimba */
function nlFor(D) { var n = Math.min(600, Math.floor((D - 30) / 50) * 50); return n >= 250 ? n : 0; }

function elementOf(id) { for (var i = 0; i < NAME.length; i++) if (NAME[i][0].test(id)) return NAME[i][1]; return id; }

function modelOf(o) {
  var P = root.EBPGraphPresets; if (!P) throw new Error("EBPGraphPresets lipsește");
  var preset = o.preset || "in_cava", m;
  if (preset === "slope_x") m = P.cabinet_slope_x();
  else if (preset === "incassato") m = P.cabinet_incassato();
  else if (preset === "applicato") m = P.cabinet_applicato();
  else m = P.cabinet_in_cava();
  if (+o.doors > 0) m = P.withDoors(m);
  if (+o.drawers > 0) m = P.withDrawers(m);
  if (o.fix) m = P.withFix(m, o.fix);
  return m;
}

/* build({preset, params, doors, drawers, fix}) → { model, params, out, errors } — erorile includ cele ale combinației (uși + sertare în același plan) */
function build(o) {
  var G = root.EBPGraph; if (!G) throw new Error("EBPGraph lipsește");
  o = o || {}; var errors = [];
  var doors = Math.max(0, Math.min(6, Math.floor(+o.doors || 0))), drawers = Math.max(0, Math.min(8, Math.floor(+o.drawers || 0)));
  if (doors > 0 && drawers > 0) errors.push({ code: "doors_and_drawers" });
  if (o.preset && PRESETS.indexOf(o.preset) < 0) errors.push({ code: "preset_unknown", preset: o.preset });
  if (o.fix && FIXES.indexOf(o.fix) < 0) errors.push({ code: "fix_unknown", fix: o.fix });
  if (errors.length) return { model: null, params: null, out: null, errors: errors };
  var m = modelOf({ preset: o.preset, doors: doors, drawers: drawers, fix: o.fix });
  var params = Object.assign({}, o.params || {});
  if (doors > 0) params.n_ante = doors;
  if (drawers > 0) { params.n_cass = drawers; if (params.drw_nl == null) { var D = params.D != null ? params.D : m.parameters.D.value, nl = nlFor(D); if (!nl) return { model: m, params: params, out: null, errors: [{ code: "drawer_depth", D: D }] }; params.drw_nl = nl; } }
  var out;
  try { out = G.evaluate(m, params); } catch (e) { return { model: m, params: params, out: null, errors: [{ code: "build", message: String(e && e.message || e) }] }; }
  return { model: m, params: params, out: out, errors: out.errors };
}

/* rândurile ca piese manuale ale proiectului: același element + aceleași cote = un rând cu `pz`; baza și tavanul egale = «Base / Cielo» */
function pieces(res, o) {
  o = o || {}; var out = res.out; if (!out) return [];
  var groups = {}, order = [];
  out.rows.forEach(function (r) {
    var el = elementOf(r.id), key = [el, r.lung, r.larg, r.spessore].join("|");
    if (!groups[key]) { groups[key] = { elemento: el, lung: r.lung, larg: r.larg, spessore: r.spessore, pz: 0, ids: [], oblic: !!r.oblic, contur: !!r.contur }; order.push(key); }
    groups[key].pz++; groups[key].ids.push(r.id);
  });
  return order.map(function (k) {
    var g = groups[k], el = g.elemento;
    if (el === "Base / Cielo" && g.pz === 1) el = g.ids[0] === "bottom" ? "Base" : "Cielo";
    return { id: o.uid ? o.uid() : undefined, modulo: o.name || "Corp liber", elemento: el, lung: g.lung, larg: g.larg, pz: g.pz, bordo: EDGE[el] || "",
             materiale: (BACKISH[el] ? (o.matBack || o.mat) : (/^(Anta|Frontale cassetto)$/.test(el) ? (o.matFront || o.mat) : o.mat)) || "", grain: 0, free: o.name || "Corp liber",
             ...(g.oblic ? { oblic: 1 } : {}), ...(g.contur ? { contur: 1 } : {}) };
  });
}

/* rezumat: câte găuri, canale de feronerie, canale (dado), contururi; feroneria pe tip */
function summary(res) {
  var s = { drill: 0, slot: 0, groove: 0, contour: 0, hw: {}, panels: 0, pieces: 0 };
  if (!res || !res.out) return s;
  res.out.ops.forEach(function (x) { if (s[x.type] != null) s[x.type]++; });
  (res.out.hw || []).forEach(function (h) { s.hw[h.type] = (s.hw[h.type] || 0) + 1; });
  s.panels = res.out.result.panels.length; s.pieces = res.out.rows.length; return s;
}

var API = { EBFree: { PRESETS: PRESETS, FIXES: FIXES, nlFor: nlFor, elementOf: elementOf, modelOf: modelOf, build: build, pieces: pieces, summary: summary } };
for (var k in API) root[k] = API[k];
})(typeof globalThis !== "undefined" ? globalThis : this);
