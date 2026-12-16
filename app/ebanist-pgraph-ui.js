/* Ebanist — Corp liber: ecranul (M6, D-232). Partea pură e `ebanist-pgraph-free.js` (EBFree) peste motorul de panouri (EBPGraph).
   Se vede gratuit (tot ce e pe ecran); „Aplică” și CSV sunt Pro. Ciorna stă în `p.free`; piesele aplicate sunt piese manuale cu `free: <nume>`
   (se înlocuiesc la o nouă aplicare). Nu atinge generatorul vechi, geometria, devizul sau exportul. */
(function () {
"use strict";
function tx(k, p) {
  var s = (typeof ts === "function") ? ts(k) : k;
  if (p) Object.keys(p).forEach(function (q) { s = s.split("{" + q + "}").join(String(p[q])); });
  return s;
}
function ensureSheet(id) {
  var el = document.getElementById(id);
  if (!el) { el = document.createElement("div"); el.className = "sheet"; el.id = id; el.style.maxHeight = "90vh"; el.style.overflowY = "auto"; document.body.appendChild(el); }
  return el;
}
function mats() {
  var S = (state && state.settings) || {}, mB = S.matBody ? matById(S.matBody) : null, mK = S.matBack ? matById(S.matBack) : null, mF = S.matFront ? matById(S.matFront) : null;
  var th = function (m) { var v = m ? +(m.th > 0 ? m.th : m.spessore) : 0; return v > 0 ? v : 0; };   /* matById dă `th`; `spessore` e numai în JSON */
  return { body: mB, back: mK, front: mF, t: th(mB), b: th(mK) };
}
var DEF = { name: "Corp liber", preset: "in_cava", W: 800, H: 2000, D: 500, h_zoccolo: 80, n_ripiani: 2, H0: 1800, H1: 2200, doors: 0, drawers: 0, fix: "" };
function draft(p) { var d = Object.assign({}, DEF, p.free || {}); return d; }
function optsOf(d, M) {
  var preset = d.preset || (M.b > 5 ? "incassato" : "in_cava");
  var params = { W: +d.W, D: +d.D, t_fianco: M.t, t_back: M.b, h_zoccolo: +d.h_zoccolo, n_ripiani: Math.max(0, Math.floor(+d.n_ripiani || 0)) };
  if (preset === "slope_x") { params.H0 = +d.H0; params.H1 = +d.H1; } else params.H = +d.H;
  return { preset: preset, params: params, doors: +d.doors || 0, drawers: +d.drawers || 0, fix: d.fix || "" };
}
function errText(e) {
  var k = "fbE_" + e.code, s = tx(k, { a: e.a, b: e.b, t: e.through, s: e.stopped, code: e.code, message: e.message });
  return s === k ? tx("fbE_generic", { code: e.code }) : s;
}
function csv(rows) {
  var q = function (v) { return '"' + String(v == null ? "" : v).replace(/"/g, '""') + '"'; };
  return [["modulo", "elemento", "lung", "larg", "pz", "bordo", "materiale"].map(q).join(";")].concat(rows.map(function (r) { return [r.modulo, r.elemento, r.lung, r.larg, r.pz, r.bordo, r.materiale].map(q).join(";"); })).join("\r\n");
}
function num(id, label, v, extra) {
  return '<label class="mini">' + esc(label) + '<input id="' + id + '" type="text" inputmode="decimal" autocomplete="off" value="' + esc(String(v)) + '" style="width:100%"' + (extra || "") + "></label>";
}
function sel(id, label, items, cur) {
  return '<label class="mini">' + esc(label) + '<select id="' + id + '" style="width:100%">' + items.map(function (i) { return '<option value="' + esc(i[0]) + '"' + (String(i[0]) === String(cur) ? " selected" : "") + ">" + esc(i[1]) + "</option>"; }).join("") + "</select></label>";
}
function range(n, from) { var o = []; for (var i = from || 0; i <= n; i++) o.push([i, String(i)]); return o; }

function open(p) {
  var sh = ensureSheet("shFree");
  var d = draft(p);
  var draw = function () {
    var M = mats(), slope = d.preset === "slope_x";
    var h = '<div class="sheet-grip"></div><h3>' + esc(tx("fbTitle")) + '</h3><p class="mini">' + esc(tx("fbHint")) + "</p>";
    h += '<div class="f2"><label class="mini">' + esc(tx("fbName")) + '<input id="fbName" type="text" value="' + esc(d.name) + '" style="width:100%"></label>' +
         sel("fbPreset", tx("fbPreset"), ["in_cava", "incassato", "applicato", "slope_x"].map(function (k) { return [k, tx("fbP_" + k)]; }), d.preset) + "</div>";
    h += '<div class="f2">' + num("fbW", tx("fbW"), d.W) + (slope ? num("fbH0", tx("fbH0"), d.H0) : num("fbH", tx("fbH"), d.H)) + "</div>";
    h += '<div class="f2">' + (slope ? num("fbH1", tx("fbH1"), d.H1) : "") + num("fbD", tx("fbD"), d.D) + num("fbPlinth", tx("fbPlinth"), d.h_zoccolo) + num("fbShelves", tx("fbShelves"), d.n_ripiani) + "</div>";
    h += '<div class="f2">' + sel("fbDoors", tx("fbDoors"), range(4), d.doors) + sel("fbDrawers", tx("fbDrawers"), range(6), d.drawers) +
         sel("fbFix", tx("fbFix"), [["", tx("fbFix_none")]].concat(["confirmat", "dowel", "lamello", "minifix"].map(function (k) { return [k, tx("fbFix_" + k)]; })), d.fix) + "</div>";
    if (!(M.t > 0) || !(M.b > 0)) return h + '<p class="mini" style="color:var(--bad,#b3261e)">' + esc(tx("fbNoMat")) + "</p>";
    h += '<p class="mini">' + esc(tx("fbThick", { t: M.t, b: M.b })) + "</p>";
    var res = EBFree.build(optsOf(d, M)), errs = res.errors || [];
    if (errs.length) h += '<div class="card" style="margin:8px 0;padding:8px;border-left:3px solid var(--bad,#b3261e)">' + errs.map(function (e) { return '<div class="mini">' + esc(errText(e)) + "</div>"; }).join("") + "</div>";
    if (res.out) {
      var rows = EBFree.pieces(res, { name: d.name, mat: M.body ? M.body.label : "", matBack: M.back ? M.back.label : "", matFront: M.front ? M.front.label : (M.body ? M.body.label : ""), uid: uid }), sm = EBFree.summary(res), nPz = rows.reduce(function (a, r) { return a + r.pz; }, 0);
      h += '<h4 style="margin:10px 0 4px">' + esc(tx("fbRows")) + ' <span class="mini">' + esc(tx("fbPcs", { n: nPz, m: rows.length })) + "</span></h4>";
      h += '<table class="tbl" style="width:100%;font-size:13px"><tbody>' + rows.map(function (r) {
        return "<tr><td>" + esc(elName(r.elemento)) + (r.oblic || r.contur ? " *" : "") + '</td><td style="text-align:right">' + esc(fmt(r.lung, 1)) + " × " + esc(fmt(r.larg, 1)) + '</td><td style="text-align:right">×' + r.pz + "</td><td>" + esc(r.bordo) + "</td></tr>"; }).join("") + "</tbody></table>";
      if (rows.some(function (r) { return r.oblic || r.contur; })) h += '<p class="mini">* ' + esc(tx("fbOblic")) + "</p>";
      h += '<p class="mini">' + esc(tx("fbOps", { drill: sm.drill, slot: sm.slot, groove: sm.groove, contour: sm.contour })) + "</p>";
      var ok = !errs.length;
      h += '<div class="btnrow" style="margin-top:10px"><button class="btn" id="fbApply"' + (ok ? "" : " disabled") + ">" + esc(tx("fbApply")) + '</button><button class="btn sm ghost" id="fbCsv"' + (ok ? "" : " disabled") + ">" + esc(tx("fbCsv")) + "</button></div>";
      draw.rows = rows;
    } else draw.rows = null;
    return h;
  };
  var paint = function () {
    sh.innerHTML = draw();
    var read = function () {
      var g = function (id) { var e = document.getElementById(id); return e ? String(e.value).replace(",", ".") : null; };
      var n = function (id, cur) { var v = g(id); return v == null || v === "" || isNaN(+v) ? cur : +v; };
      d.name = (g("fbName") || "").trim() || DEF.name; d.preset = g("fbPreset") || d.preset;
      d.W = n("fbW", d.W); d.H = n("fbH", d.H); d.H0 = n("fbH0", d.H0); d.H1 = n("fbH1", d.H1); d.D = n("fbD", d.D); d.h_zoccolo = n("fbPlinth", d.h_zoccolo); d.n_ripiani = n("fbShelves", d.n_ripiani);
      d.doors = n("fbDoors", d.doors); d.drawers = n("fbDrawers", d.drawers); d.fix = g("fbFix") || "";
      p.free = Object.assign({}, d); persist();
    };
    Array.prototype.forEach.call(sh.querySelectorAll("input,select"), function (e) { e.addEventListener("change", function () { read(); paint(); }); });
    var ap = document.getElementById("fbApply"), cs = document.getElementById("fbCsv");
    if (ap) ap.addEventListener("click", function () {
      if (!proGate("plain")) return;
      var rows = draw.rows; if (!rows || !rows.length) return;
      snapUndo();
      p.pieces = p.pieces.filter(function (x) { return x.free !== d.name; }).concat(rows);
      persist(); render(); toast(tx("fbApplied", { n: d.name, k: rows.length }));
    });
    if (cs) cs.addEventListener("click", function () {
      if (!proGate("export")) return;
      var rows = draw.rows; if (!rows || !rows.length) return;
      download((typeof slug === "function" ? slug(d.name) : "corp-liber") + ".csv", "﻿" + csv(rows), "text/csv;charset=utf-8");
    });
  };
  paint(); openSheet("shFree");
}

window.EBFreeUI = { open: open, csv: csv, optsOf: optsOf };
document.addEventListener("click", function (ev) {
  var b = ev.target && ev.target.closest ? ev.target.closest("#btnFreeBody") : null; if (!b) return;
  var p = typeof proj === "function" ? proj() : null; if (!p) { if (typeof toast === "function") toast(t("selectProject")); return; }
  open(p);
});
})();
