/* Ebanist — Costuri reale: ecranele (M4, D-229). Partea pură e `ebanist-costing.js` (EBCost).
   Numai în planul Enterprise (`entOn()`). Fără profil de norme completat nu apare nimic în deviz și costul rămâne cel de dinainte.
   Profilul stă în `settings.costProfile` (al atelierului, sincronizat cu setările); marja pe lucrare în `p.marginPct`, timpii reali în `p.actualMin`. */
(function () {
"use strict";
function tx(k, p) {
  var s = (typeof ts === "function") ? ts(k) : k;
  if (p) Object.keys(p).forEach(function (q) { s = s.split("{" + q + "}").join(String(p[q])); });
  return s;
}
function num(v) { v = String(v == null ? "" : v).trim().replace(",", "."); if (v === "") return null; var n = +v; return isFinite(n) && n >= 0 ? n : null; }
function money(v) { return typeof fmt === "function" ? fmt(v) : String(v); }

/* rândurile din tabelul de costuri: câte una pe stație, regia, nota despre normele orientative */
function rows(C) {
  var e = C.est; if (!e || !e.active) return "";
  var h = e.stations.map(function (s) {
    return "<tr><td>" + esc(tx("cs_" + s.id)) + ' <span class="mini">· ' + money(s.min / 60) + " h × € " + money(s.rate) + (s.ownRate ? "" : "") + "</span></td>" +
           '<td class="n">€ ' + money(s.cost) + "</td></tr>";
  }).join("");
  if (e.overhead > 0) h += "<tr><td>" + esc(tx("ccOverLine")) + '</td><td class="n">€ ' + money(e.overhead) + "</td></tr>";
  if (e.anyEst) h += '<tr><td colspan="2" class="mini" style="color:var(--faint)">' + esc(tx("ccEstNote")) + "</td></tr>";
  return h;
}

/* sub tabel: marjă pe lucrare, câștig, butoane, variație față de timpii reali */
function after(p, C) {
  var host = document.querySelector("#sgSumCost .grp-body"); if (!host) return;
  var box = document.getElementById("costExtra");
  if (!entOn()) { if (box) box.remove(); return; }
  if (!box) { box = document.createElement("div"); box.id = "costExtra"; box.style.marginTop = "10px"; host.appendChild(box); }
  var m = EBCost.jobMargin(C.netto, C.marginPct), v = (C.est && p.actualMin) ? EBCost.variance(C.est, p.actualMin) : [];
  box.innerHTML =
    '<label class="mini" style="display:block;margin:6px 0">' + esc(tx("ccMargin")) +
    '<input id="ccMarginIn" type="text" inputmode="decimal" autocomplete="off" value="' + (p.marginPct == null || p.marginPct === "" ? "" : esc(String(p.marginPct))) + '" style="width:100%"></label>' +
    '<div class="mini" style="margin:4px 0 8px">' + esc(tx("ccGain", { g: money(m.gain), p: money(m.onPricePct) })) + "</div>" +
    (v.length ? '<div class="mini" style="margin:4px 0 8px">' + v.map(function (x) {
      return esc(tx("cs_" + x.id)) + ": " + esc(tx("ccVar", { e: money(x.est), a: money(x.actual), p: (x.pct == null ? "—" : (x.pct > 0 ? "+" : "") + money(x.pct) + "%") }));
    }).join("<br>") + "</div>" : "") +
    '<div class="btnrow"><button class="btn sm" id="ccOpenBtn">' + esc(tx("ccOpen")) + '</button><button class="btn sm" id="ccActBtn">' + esc(tx("ccActBtn")) + "</button></div>";
  document.getElementById("ccMarginIn").addEventListener("change", function (ev) {
    var n = num(ev.target.value);
    if (n == null) delete p.marginPct; else p.marginPct = n;
    persist(); renderSummary();
  });
  document.getElementById("ccOpenBtn").addEventListener("click", openProfile);
  document.getElementById("ccActBtn").addEventListener("click", function () { openActual(p, C); });
}

function ensureSheet(id) {
  var el = document.getElementById(id);
  if (!el) { el = document.createElement("div"); el.className = "sheet"; el.id = id; document.body.appendChild(el); }
  return el;
}
function fld(id, label, val) {
  return '<label class="mini" style="display:block;margin:6px 0">' + esc(label) +
    '<input id="' + id + '" type="text" inputmode="decimal" autocomplete="off" value="' + (val == null ? "" : esc(String(val))) + '" style="width:100%"></label>';
}

function openProfile() {
  if (!entOn()) { toast(tx("ccNeed")); return; }
  var P = EBCost.normalize(state.settings.costProfile), sh = ensureSheet("shCost"), h = '<div class="sheet-grip"></div><h3>' + esc(tx("ccTitle")) + '</h3><p class="mini">' + esc(tx("ccHint")) + "</p>";
  h += '<div class="eyebrow" style="margin-top:12px">' + esc(tx("ccNorms")) + "</div>";
  EBCost.STATIONS.forEach(function (s) {
    var ns = EBCost.NORMS.filter(function (n) { return n.st === s; });
    h += '<div class="mini" style="margin:10px 0 2px"><b>' + esc(tx("cs_" + s)) + "</b></div>";
    ns.forEach(function (n) { h += fld("cc_n_" + n.id, tx("cn_" + n.id) + (P.est[n.id] ? " *" : ""), P.norms[n.id]); });
  });
  h += '<div class="eyebrow" style="margin-top:14px">' + esc(tx("ccRates")) + "</div>";
  EBCost.STATIONS.forEach(function (s) { h += fld("cc_r_" + s, tx("cs_" + s), P.rates[s]); });
  h += fld("cc_over", tx("ccOver"), P.overhead || "");
  h += '<div class="btnrow" style="margin-top:12px"><button class="btn sm" id="ccStarter">' + esc(tx("ccStarter")) + '</button><button class="btn red sm" id="ccSave">' + esc(tx("ccSave")) + "</button></div>";
  sh.innerHTML = h;
  document.getElementById("ccStarter").addEventListener("click", async function () {
    if (!(await confirmDlg(tx("ccStarterAsk")))) return;
    var S = EBCost.starter(); state.settings.costProfile = EBCost.normalize({ norms: S.norms, rates: P.rates, est: S.est, overhead: P.overhead });
    persist(); openProfile();
  });
  document.getElementById("ccSave").addEventListener("click", function () {
    var norms = {}, rates = {}, est = {};
    EBCost.NORMS.forEach(function (n) { var v = num(document.getElementById("cc_n_" + n.id).value); if (v != null) { norms[n.id] = v; if (P.est[n.id] && P.norms[n.id] === v) est[n.id] = true; } });
    EBCost.STATIONS.forEach(function (s) { var v = num(document.getElementById("cc_r_" + s).value); if (v != null) rates[s] = v; });
    state.settings.costProfile = EBCost.normalize({ norms: norms, rates: rates, est: est, overhead: num(document.getElementById("cc_over").value) });
    persist(); closeSheets(); renderSummary(); toast(tx("ccSaved"));
  });
  openSheet("shCost");
}

function openActual(p, C) {
  if (!entOn()) return;
  var sh = ensureSheet("shAct"), est = C && C.est, act = p.actualMin || {};
  var h = '<div class="sheet-grip"></div><h3>' + esc(tx("ccActTitle")) + '</h3><p class="mini">' + esc(tx("ccActHint")) + "</p>";
  if (!est || !est.active) h += '<p class="mini">' + esc(tx("ccHint")) + "</p>";
  else est.stations.forEach(function (s) { h += fld("cc_a_" + s.id, tx("cs_" + s.id) + " (" + tx("ccMin") + ") — " + tx("ccVar", { e: money(s.min), a: "…", p: "…" }).split("·")[0].trim(), act[s.id]); });
  h += '<div class="btnrow" style="margin-top:12px"><button class="btn sm" id="ccCal">' + esc(tx("ccCal")) + '</button><button class="btn red sm" id="ccActSave">' + esc(tx("ccSave")) + "</button></div>";
  sh.innerHTML = h;
  document.getElementById("ccActSave").addEventListener("click", function () {
    var a = {};
    (est ? est.stations : []).forEach(function (s) { var v = num(document.getElementById("cc_a_" + s.id).value); if (v != null) a[s.id] = v; });
    if (Object.keys(a).length) p.actualMin = a; else delete p.actualMin;
    persist(); closeSheets(); renderSummary(); toast(tx("ccSaved"));
  });
  document.getElementById("ccCal").addEventListener("click", async function () {
    var prof = state.settings.costProfile, jobs = [];
    (state.projects || []).forEach(function (pp) { if (pp.actualMin && pp.pieces && pp.pieces.length) { try { jobs.push({ q: costQuantities(pp), actualMin: pp.actualMin }); } catch (e) {} } });
    var pr = EBCost.calibrate(prof, jobs, { minJobs: 3 });
    if (!pr.length) { toast(tx("ccCalNone", { n: 3 })); return; }
    var list = pr.map(function (s) { return tx("cs_" + s.station) + " ×" + money(s.factor) + " (" + s.jobs + ")"; }).join("\n");
    if (!(await confirmDlg(tx("ccCalAsk", { list: list })))) return;
    state.settings.costProfile = EBCost.applyCalibration(prof, pr); persist(); closeSheets(); renderSummary(); toast(tx("ccCalDone"));
  });
  openSheet("shAct");
}

window.EBCostUI = { rows: rows, after: after, openProfile: openProfile, openActual: openActual };
})();
