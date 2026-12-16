/* M4 (D-229): costuri reale — norme pe stație, fără valori implicite, tarif pe stație, variație, calibrare, marjă. */
const test = require("node:test"), assert = require("node:assert/strict");
require("../app/ebanist-costing.js"); const C = globalThis.EBCost;
const Q = { panels: 3, cuts: 40, edgeMl: 25, edgeMats: 2, routePcs: 1, drillPcs: 10, hinges: 6, pieces: 30, modules: 4, hwUnits: 20, paintM2: 0, };

test("fără profil: nimic (costul rămâne cel de dinainte)", () => {
  assert.equal(C.isActive(null), false); assert.equal(C.isActive({}), false);
  const e = C.estimate(Q, null, 35); assert.equal(e.active, false); assert.equal(e.total, 0); assert.deepEqual(e.stations, []);
});
test("nicio normă nu are valoare implicită", () => {
  const P = C.normalize({}); assert.deepEqual(P.norms, {}); assert.equal(C.NORMS.length, 12);
});
test("estimare: Σ normă × cantitate, pe stație; tariful general sau al stației", () => {
  const P = { norms: { sawPanel: 5, sawCut: 1, edgeM: 2 }, rates: { bordatrice: 60 } };
  const e = C.estimate(Q, P, 30);
  const saw = e.stations.find(s => s.id === "sezionatrice"), edge = e.stations.find(s => s.id === "bordatrice");
  assert.equal(saw.min, 5 * 3 + 1 * 40); assert.equal(saw.rate, 30); assert.equal(saw.cost, Math.round(55 / 60 * 30 * 100) / 100);
  assert.equal(edge.min, 50); assert.equal(edge.rate, 60); assert.equal(edge.ownRate, true); assert.equal(edge.cost, 50);
  assert.equal(e.min, 105); assert.equal(e.hours, 1.75); assert.equal(e.total, e.cost);
});
test("cantitate 0 sau normă 0/negativă/nenumerică = rând omis; numere nevalide ignorate", () => {
  const e = C.estimate({ panels: 0, cuts: 10 }, { norms: { sawPanel: 5, sawCut: 0, edgeM: "x", hingeEa: -1 } }, 30);
  assert.equal(e.active, false);
  assert.deepEqual(C.normalize({ norms: { sawPanel: "abc", sawCut: -2, edgeM: "1.5" } }).norms, { edgeM: 1.5 });
});
test("regie (overhead) se adaugă peste cost, plafonată", () => {
  const e = C.estimate({ panels: 6 }, { norms: { sawPanel: 10 }, overhead: 20 }, 60);
  assert.equal(e.cost, 60); assert.equal(e.overhead, 12); assert.equal(e.total, 72);
  assert.equal(C.normalize({ overhead: 9999 }).overhead, 500);
});
test("starter: valori marcate est, neaplicate de la sine; estimarea le semnalează", () => {
  const S = C.starter(); assert.ok(Object.keys(S.norms).length === 12 && Object.keys(S.est).length === 12);
  assert.equal(C.estimate(Q, S, 35).anyEst, true);
  assert.equal(C.estimate(Q, { norms: { sawCut: 1 } }, 35).anyEst, false);
});
test("determinist: aceeași intrare → aceeași ieșire; intrarea nu se modifică", () => {
  const P = { norms: { sawCut: 1.1, edgeM: 2 }, rates: {} }, snap = JSON.stringify([P, Q]);
  assert.equal(JSON.stringify(C.estimate(Q, P, 35)), JSON.stringify(C.estimate(Q, P, 35)));
  assert.equal(JSON.stringify([P, Q]), snap);
});
test("variance: real vs estimat pe stație; stație fără real = omisă", () => {
  const e = C.estimate(Q, { norms: { sawCut: 1, edgeM: 2 } }, 30);
  const v = C.variance(e, { sezionatrice: 60 });
  assert.equal(v.length, 1); assert.equal(v[0].est, 40); assert.equal(v[0].actual, 60); assert.equal(v[0].diff, 20); assert.equal(v[0].pct, 50);
});
test("calibrate: factor = Σ real / Σ estimat, numai cu ≥ 3 lucrări; nu aplică singur", () => {
  const P = { norms: { sawCut: 1, sawPanel: 4 } };
  const mk = c => ({ q: { panels: c, cuts: c * 10 }, actualMin: { sezionatrice: (c * 4 + c * 10) * 1.5 } });
  assert.deepEqual(C.calibrate(P, [mk(1), mk(2)]), [], "sub 3 lucrări nu se propune nimic");
  const pr = C.calibrate(P, [mk(1), mk(2), mk(3)]);
  assert.equal(pr.length, 1); assert.equal(pr[0].station, "sezionatrice"); assert.equal(pr[0].factor, 1.5);
  assert.deepEqual(pr[0].changes.map(c => [c.norm, c.from, c.to]).sort(), [["sawCut", 1, 1.5], ["sawPanel", 4, 6]].sort());
  assert.equal(P.norms.sawCut, 1, "profilul inițial rămâne neatins");
  const ap = C.applyCalibration({ ...P, est: { sawCut: true } }, pr);
  assert.equal(ap.norms.sawCut, 1.5); assert.equal(ap.est.sawCut, undefined);
});
test("jobMargin: preț, câștig și marjă pe preț", () => {
  const m = C.jobMargin(1000, 25); assert.equal(m.price, 1250); assert.equal(m.gain, 250); assert.equal(m.onPricePct, 20);
  assert.deepEqual(C.jobMargin(1000, null), { price: 1000, gain: 0, onPricePct: 0 });
});

test("texte: fiecare cheie în toate cele 7 limbi, aceleași {substituții}; fiecare normă și stație au text", () => {
  require("../app/ebanist-costing-i18n.js"); const R = globalThis.COST_I18N_RAW;
  for (const k of Object.keys(R)) {
    assert.equal(R[k].length, 7, k); assert.ok(R[k].every(x => typeof x === "string" && x.length), k);
    const ph = R[k].map(x => (x.match(/\{\w+\}/g) || []).sort().join());
    assert.ok(ph.every(x => x === ph[0]), "substituții diferite: " + k);
  }
  C.NORMS.forEach(n => assert.ok(R["cn_" + n.id], "cn_" + n.id));
  C.STATIONS.forEach(s => assert.ok(R["cs_" + s], "cs_" + s));
});
