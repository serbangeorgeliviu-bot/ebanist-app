/* D-319: programul de tăiere pe zile (app/ebanist-cutdays.js, pur).   node --test test/cutdays.test.js */
const { test } = require("node:test"), assert = require("node:assert/strict"), fs = require("fs"), path = require("path");
require("../app/ebanist-saw.js"); require("../app/ebanist-cutdays.js");
const C = globalThis.EBCutDays, SW = globalThis.EBSaw, rd = f => fs.readFileSync(path.join(__dirname, "../app", f), "utf8");
const A = { id: "a", lung: 700, larg: 500, m: "M1" }, B = { id: "b", lung: 600, larg: 400, m: "M2" }, D = { id: "d", lung: 500, larg: 300, m: "M1" };
const pan = (...r) => ({ L: 2800, W: 2070, seq: r.map((ref, i) => ({ x: i * 10, y: 0, w: ref.lung, h: ref.larg, ref })) });
const units = (extra = []) => SW.buildSeq([{ label: "Alb", panels: [pan(A, B), pan(A, A), pan(B)] }, { label: "Nuc", panels: [pan(D, ...extra)] }]);
const O = { unit: r => r.m, edge: r => r === A ? 1000 : 0, holes: r => r === A ? 2 : 0 };
const days = P => P.days.map(d => [d.n, d.sheets.map(s => s.i).join()]);
test("plăci întregi, în ordinea planului; fiecare piesă apare o singură dată", () => {
  const u = units(), P = C.build(u, { per: 2 }, O); assert.deepEqual(days(P), [[1, "0,1"], [2, "2,3"]]);
  assert.equal(P.days.reduce((a, d) => a + d.pieces, 0), u.length); assert.equal(new Set(P.days.flatMap(d => Object.keys(C.ofDay(P, d.n)))).size, u.length);
  assert.deepEqual(P.days.map(d => [d.pieces, d.edge, d.edgeMm, d.holes]), [[4, 3, 3000, 2], [2, 0, 0, 0]], "găurile unui rând ×3 cu 2 piese găurite: suma e 2");
  assert.deepEqual(P.days.map(d => d.ready), [[], ["M2", "M1"]].map((x, i) => i ? P.days[1].ready : x)); assert.deepEqual([...P.days[1].ready].sort(), ["M1", "M2"]);
});
test("corpul e gata numai când i s-a tăiat ultima piesă; cu o piesă care nu încape nu e gata niciodată", () => {
  const P = C.build(units(), { per: 3 }, O); assert.deepEqual(P.days.map(d => d.ready), [["M2"], ["M1"]]);
  assert.deepEqual(C.build(units(), { per: 3 }, { ...O, over: [{ m: "M2" }] }).days.map(d => d.ready), [[], ["M1"]]);
});
test("mutarea unei plăci nu le mișcă pe celelalte; pusă la loc, dispare din `set`; alt număr pe zi o ia de la capăt", () => {
  const u = units(); let c = { per: 2 }, P = C.build(u, c, O); const k = P.sheets[0].key;
  c = C.move(c, P, k, "3"); P = C.build(u, c, O); assert.deepEqual(days(P), [[1, "1"], [2, "2,3"], [3, "0"]]); assert.equal(P.moved, 1);
  c = C.move(c, P, k, 1); assert.deepEqual(c, { per: 2, set: {} }); assert.deepEqual(C.move(c, P, "x", 2), { per: 2, set: {} }); assert.deepEqual(C.move(c, P, k, 0), { per: 2, set: {} });
  assert.deepEqual(C.setPer({ per: 2, set: { [k]: 3 } }, "5"), { per: 5, set: {} }); assert.equal(C.setPer({ per: 2 }, "abc").per, 2);
});
test("planul schimbat: placa neatinsă își păstrează ziua, cea schimbată revine la automat și se spune", () => {
  let c = { per: 2 }, P = C.build(units(), c, O); c = C.move(c, P, P.sheets[0].key, 5); c = C.move(c, C.build(units(), c, O), P.sheets[3].key, 6);
  const Q = C.build(units([B]), c, O); assert.equal(Q.stale, 1); assert.equal(Q.sheets[0].day, 5); assert.equal(Q.sheets[3].day, 2);
  assert.equal(Object.keys(C.move(c, Q, Q.sheets[1].key, 2).set).length, 2, "la următoarea mutare, cheile vechi se curăță");
});
test("cheia nu depinde de limbă; datele stricate se igienizează", () => {
  const en = SW.buildSeq([{ label: "White", panels: [pan(A, B)] }]), ro = SW.buildSeq([{ label: "Alb", panels: [pan(A, B)] }]); assert.equal(C.sheets(en)[0].key, C.sheets(ro)[0].key);
  assert.deepEqual(C.norm({ per: "x", set: { "<b>": 2, s1a: -1, s1b: "4", s1c: 1e9 } }), { per: 10, set: { s1b: 4, s1c: 366 } }); assert.deepEqual(C.norm(null, 7), { per: 7, set: {} }); assert.deepEqual(C.norm([]), { per: 10, set: {} });
  assert.deepEqual(C.build([], null, {}).days, []); assert.deepEqual(C.ofDay(C.build([], null, {}), 1), {});
});
test("textele sunt complete în 7 limbi; modulul e încărcat; nu atinge piesele", () => {
  const ph = s => (s.match(/\{\w+\}/g) || []).sort().join(); assert.deepEqual(Object.keys(C.T).sort(), ["de", "en", "es", "fr", "it", "pl", "ro"]);
  Object.keys(C.T).forEach(l => { assert.equal(C.T[l].length, C.K.length, l); C.K.forEach(k => { assert.ok(C.I18N[l][k], l + k); assert.equal(ph(C.I18N[l][k]), ph(C.I18N.ro[k]), l + k); }); });
  const h = rd("index.html"); assert.ok(h.includes('src="./ebanist-cutdays.js"') && rd("sw.js").includes('"./ebanist-cutdays.js"') && h.includes("delete c.cutDays"));
  C.K.forEach(k => assert.ok(h.includes('"' + k + '"') , "cheie nefolosită: " + k));
});
