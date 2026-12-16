/* ebanist-costing.js — costuri reale: timp pe operație, tarife pe stație, marjă pe lucrare, calibrare din timpii reali (M4, D-229; pur, fără DOM).
   Modelul: fiecare stație (debitare, cantuire, frezare, găurire, asamblare, vopsire, montaj) are NORME, fiecare cu o unitate (minute pe coală,
   pe tăietură, pe metru de cant, pe piesă...). Cantitățile vin din distinta și din planul de tăiere (le calculează aplicația și le dă aici ca `q`);
   timpul = Σ normă × cantitate; costul = timp × tariful stației (gol = tariful orar general).
   NICIO normă nu are valoare implicită: timpii sunt ai atelierului, nu ai unui producător, și niciun document oficial nu-i dă. Fără profil completat
   rezultatul e gol și costul rămâne cel de dinainte. `starter()` dă valori de pornire marcate `est` (orientative, nemăsurate), care se aplică numai
   la apăsarea explicită a omului, ca punct de plecare. `calibrate()` propune norme noi din lucrările cu timpi reali notați; le aplică omul. */
(function (root) {
  "use strict";

  var STATIONS = ["sezionatrice", "bordatrice", "toupie", "foratura", "assemblaggio", "verniciatura", "montaggio"];
  /* id, stația, cheia cantității din `q`, unitatea (pentru afișare) */
  var NORMS = [
    { id: "sawPanel", st: "sezionatrice", q: "panels", unit: "coală" },
    { id: "sawCut", st: "sezionatrice", q: "cuts", unit: "tăietură" },
    { id: "edgeM", st: "bordatrice", q: "edgeMl", unit: "ml cant" },
    { id: "edgeSet", st: "bordatrice", q: "edgeMats", unit: "material de cant" },
    { id: "routePc", st: "toupie", q: "routePcs", unit: "piesă frezată" },
    { id: "drillPc", st: "foratura", q: "drillPcs", unit: "piesă cu găuri" },
    { id: "hingeEa", st: "foratura", q: "hinges", unit: "balama" },
    { id: "asmPiece", st: "assemblaggio", q: "pieces", unit: "piesă" },
    { id: "asmModule", st: "assemblaggio", q: "modules", unit: "corp" },
    { id: "hwEa", st: "assemblaggio", q: "hwUnits", unit: "articol de feronerie" },
    { id: "paintM2", st: "verniciatura", q: "paintM2", unit: "m² vopsit" },
    { id: "siteModule", st: "montaggio", q: "modules", unit: "corp montat la client" }
  ];
  var N_BY_ID = {}; NORMS.forEach(function (n) { N_BY_ID[n.id] = n; });

  function num(v) { if (v === "" || v == null) return null; v = +v; return isFinite(v) && v >= 0 ? v : null; }
  function r2(v) { return Math.round(v * 100) / 100; }
  function r1(v) { return Math.round(v * 10) / 10; }

  /* profil: { norms:{id:min|null}, rates:{station:€/h|null}, est:{id:true}, overhead:% , jobs:[…] } — doar ce are valoare se păstrează */
  function normalize(p) {
    var out = { norms: {}, rates: {}, est: {}, overhead: 0 };
    p = p || {};
    NORMS.forEach(function (n) { var v = num(p.norms && p.norms[n.id]); if (v != null) { out.norms[n.id] = v; if (p.est && p.est[n.id]) out.est[n.id] = true; } });
    STATIONS.forEach(function (s) { var v = num(p.rates && p.rates[s]); if (v != null) out.rates[s] = v; });
    var o = num(p.overhead); out.overhead = o == null ? 0 : Math.min(o, 500);
    return out;
  }
  function isActive(profile) { var p = normalize(profile); return Object.keys(p.norms).some(function (k) { return p.norms[k] > 0; }); }

  /* valori de pornire, ORIENTATIVE: nu sunt din vreun document și nu sunt măsurate; omul le înlocuiește cu ale atelierului */
  function starter() {
    var v = { sawPanel: 6, sawCut: 1.2, edgeM: 1.5, edgeSet: 10, routePc: 6, drillPc: 3, hingeEa: 1.5, asmPiece: 4, asmModule: 25, hwEa: 1.5, paintM2: 20, siteModule: 60 };
    var est = {}; Object.keys(v).forEach(function (k) { est[k] = true; });
    return { norms: v, rates: {}, est: est, overhead: 0 };
  }

  /* q: cantități din lucrare (numere ≥ 0); chei lipsă = 0. hourly: tariful general (€/h) pentru stațiile fără tarif propriu. */
  function estimate(q, profile, hourly) {
    var P = normalize(profile), h = num(hourly) == null ? 0 : +hourly, stations = [], totMin = 0, totCost = 0;
    q = q || {};
    STATIONS.forEach(function (s) {
      var lines = [], min = 0;
      NORMS.forEach(function (n) {
        if (n.st !== s) return;
        var norm = P.norms[n.id], qty = num(q[n.q]) || 0;
        if (norm == null || !(norm > 0) || !(qty > 0)) return;
        var m = norm * qty; min += m;
        lines.push({ norm: n.id, qty: r2(qty), perUnit: norm, unit: n.unit, min: r2(m), est: !!P.est[n.id] });
      });
      if (!lines.length) return;
      var rate = P.rates[s] != null ? P.rates[s] : h, cost = min / 60 * rate;
      stations.push({ id: s, min: r2(min), rate: rate, ownRate: P.rates[s] != null, cost: r2(cost), lines: lines });
      totMin += min; totCost += cost;
    });
    var over = totCost * P.overhead / 100;
    return { active: stations.length > 0, stations: stations, min: r2(totMin), hours: r2(totMin / 60), cost: r2(totCost), overhead: r2(over), total: r2(totCost + over),
             anyEst: stations.some(function (s) { return s.lines.some(function (l) { return l.est; }); }) };
  }

  /* estimat vs real, pe stație (minute) */
  function variance(est, actualMin) {
    var out = [];
    (est && est.stations || []).forEach(function (s) {
      var a = num(actualMin && actualMin[s.id]);
      if (a == null) return;
      out.push({ id: s.id, est: s.min, actual: a, diff: r2(a - s.min), pct: s.min > 0 ? r1((a - s.min) / s.min * 100) : null });
    });
    return out;
  }

  /* propunere de norme noi din lucrări cu timpi reali: jobs = [{ q, actualMin:{station:min} }].
     Pe fiecare stație cu ≥ minJobs lucrări: factor = Σ real / Σ estimat; toate normele stației se înmulțesc cu factorul.
     Nu se aplică nimic aici: întoarce propunerea (înainte/după) pe care o confirmă omul. */
  function calibrate(profile, jobs, opts) {
    var P = normalize(profile), minJobs = (opts && opts.minJobs) || 3, out = [];
    STATIONS.forEach(function (s) {
      var sumA = 0, sumE = 0, n = 0;
      (jobs || []).forEach(function (j) {
        var e = estimate(j.q, P, 0), st = e.stations.filter(function (x) { return x.id === s; })[0], a = num(j.actualMin && j.actualMin[s]);
        if (!st || a == null || !(a > 0)) return;
        sumA += a; sumE += st.min; n++;
      });
      if (n < minJobs || !(sumE > 0)) return;
      var k = sumA / sumE, changes = [];
      NORMS.forEach(function (nm) { if (nm.st === s && P.norms[nm.id] > 0) changes.push({ norm: nm.id, from: P.norms[nm.id], to: r2(P.norms[nm.id] * k) }); });
      if (changes.length) out.push({ station: s, jobs: n, factor: r2(k), changes: changes });
    });
    return out;
  }
  function applyCalibration(profile, proposal) {
    var P = normalize(profile);
    (proposal || []).forEach(function (st) { st.changes.forEach(function (c) { P.norms[c.norm] = c.to; delete P.est[c.norm]; }); });   /* o normă calibrată pe lucrări reale nu mai e „est” */
    return P;
  }

  /* marja pe lucrare: preț = cost × (1 + marjă); câștig = preț − cost; marja efectivă pe preț = câștig / preț */
  function jobMargin(cost, marginPct) {
    var m = num(marginPct) == null ? 0 : +marginPct, price = cost * (1 + m / 100);
    return { price: r2(price), gain: r2(price - cost), onPricePct: price > 0 ? r1((price - cost) / price * 100) : 0 };
  }

  root.EBCost = { STATIONS: STATIONS, NORMS: NORMS, normalize: normalize, isActive: isActive, starter: starter, estimate: estimate,
                  variance: variance, calibrate: calibrate, applyCalibration: applyCalibration, jobMargin: jobMargin };
})(typeof globalThis !== "undefined" ? globalThis : this);
