/* Ebanist — Producție cu durate, fără server (M2, D-231). Pur: primește piesele cu traseul lor și durata pe stație
   din M4 (`EBCost.estimate`) și întoarce planul: ce trece pe la fiecare stație, cât durează, în ce zile lucrătoare cade,
   cât s-a făcut. NU promite termene: datele sunt un plan din timpii introduși de om, în ordine strictă
   (o stație începe după ce precedenta a terminat, fără suprapuneri) — o limită conservatoare, nu o prognoză.
   Fără durate (fără profil M4) planul arată doar ce trece pe unde și cât s-a bifat. Bifele stau în `p.prod`. */
(function (root) {
"use strict";
var ORDER = ["sezionatrice", "toupie", "bordatrice", "foratura", "assemblaggio", "verniciatura", "montaggio"];
var WHOLE = ["verniciatura", "montaggio"];          /* stații fără listă de piese: un singur „făcut” */

function isoOk(s) { return typeof s === "string" && /^\d{4}-\d{2}-\d{2}$/.test(s) && !isNaN(Date.parse(s + "T00:00:00Z")); }
function normalize(p) {
  p = p || {}; var out = { done: {} };
  if (isoOk(p.start)) out.start = p.start;
  var h = +p.hpd; if (isFinite(h) && h >= 1 && h <= 24) out.hpd = h;
  var d = p.done || {};
  Object.keys(d).forEach(function (st) { if (ORDER.indexOf(st) < 0) return; var m = {}; Object.keys(d[st] || {}).forEach(function (k) { if (d[st][k]) m[k] = 1; }); if (Object.keys(m).length) out.done[st] = m; });
  return out;
}
/* a n-a zi lucrătoare (0 = prima de la `start` încoace); sâmbăta și duminica nu se numără */
function workday(startIso, n) {
  var d = new Date(startIso + "T00:00:00Z");
  var skip = function () { while (d.getUTCDay() === 0 || d.getUTCDay() === 6) d.setUTCDate(d.getUTCDate() + 1); };
  skip();
  for (var i = 0; i < n; i++) { d.setUTCDate(d.getUTCDate() + 1); skip(); }
  return d.toISOString().slice(0, 10);
}
/* piesele unei stații: `items` = [{pk,pz,route:[...],...}]; stațiile întregi (vopsire, montaj) = un singur rând */
function stationItems(items, id, extra) {
  extra = extra || {};
  if (WHOLE.indexOf(id) >= 0) return (id === "verniciatura" ? extra.paint : extra.site) ? [{ pk: "_" + id, pz: 1, whole: true }] : [];
  return (items || []).filter(function (x) { return (x.route || []).indexOf(id) >= 0; });
}
function qty(list) { return list.reduce(function (s, x) { return s + (+x.pz || 1); }, 0); }
function activeStations(items, extra) { return ORDER.filter(function (id) { return stationItems(items, id, extra).length > 0; }); }

/* durate în minute pe stație (din M4), planificate unele după altele */
function plan(items, est, opts) {
  opts = opts || {}; var P = normalize(opts.prod), mins = {};
  ((est && est.active && est.stations) || []).forEach(function (s) { mins[s.id] = s.min; });
  var hasTimes = !!(est && est.active), ids = activeStations(items, opts.extra), day = P.hpd ? P.hpd * 60 : 0, cum = 0, total = 0;
  var st = ids.map(function (id) {
    var list = stationItems(items, id, opts.extra), m = (id in mins) ? mins[id] : (hasTimes ? 0 : null);
    var r = { id: id, count: qty(list), lines: list.length, min: m, days: null, from: null, to: null };
    if (m != null) total += m;
    if (m != null && day) {
      r.days = m > 0 ? Math.ceil(m / day) : 0;
      if (P.start && m > 0) {
        var a = Math.floor(cum / day), b = Math.max(a, Math.ceil((cum + m) / day) - 1);
        r.from = workday(P.start, a); r.to = workday(P.start, b);
      }
      cum += m;
    }
    return r;
  });
  var wd = day && hasTimes ? Math.ceil(total / day) : null;
  return { stations: st, hasTimes: hasTimes, totalMin: hasTimes ? total : null, workdays: wd,
           end: (wd && P.start) ? workday(P.start, Math.max(0, wd - 1)) : null, ready: !!(day && P.start) };
}
function progress(items, id, prod, extra) {
  var list = stationItems(items, id, extra), d = ((normalize(prod).done)[id]) || {}, tot = 0, ok = 0;
  list.forEach(function (x) { var n = +x.pz || 1; tot += n; if (d[x.pk]) ok += n; });
  return { done: ok, total: tot, pct: tot ? Math.round(ok / tot * 100) : 0, complete: tot > 0 && ok === tot };
}
function toggle(prod, id, pk, on) {
  var P = normalize(prod); if (ORDER.indexOf(id) < 0) return P;
  var m = P.done[id] || {}; if (on) m[pk] = 1; else delete m[pk];
  if (Object.keys(m).length) P.done[id] = m; else delete P.done[id];
  return P;
}
function setAll(prod, id, list, on) { var P = normalize(prod); list.forEach(function (x) { P = toggle(P, id, x.pk, on); }); return P; }
/* grupare pe material (loturi) — sezionatoarea taie un material odată */
function lots(list, keyOf) {
  var m = {}, ord = [];
  list.forEach(function (x) { var k = keyOf ? keyOf(x) : (x.mat || ""); if (!m[k]) { m[k] = { key: k, items: [] }; ord.push(k); } m[k].items.push(x); });
  return ord.sort().map(function (k) { return m[k]; });
}
/* minutele reale ale unei stații = minutele din M4 (`p.actualMin`); aici doar se citește starea generală */
function overall(items, prod, extra) {
  var ids = activeStations(items, extra), tot = 0, ok = 0;
  ids.forEach(function (id) { var r = progress(items, id, prod, extra); tot += r.total; ok += r.done; });
  return { done: ok, total: tot, pct: tot ? Math.round(ok / tot * 100) : 0, stations: ids.length };
}
var API = { EBProd: { ORDER: ORDER, WHOLE: WHOLE, normalize: normalize, workday: workday, stationItems: stationItems, activeStations: activeStations, plan: plan, progress: progress, toggle: toggle, setAll: setAll, lots: lots, overall: overall } };
for (var k in API) root[k] = API[k];
})(typeof globalThis !== "undefined" ? globalThis : this);
