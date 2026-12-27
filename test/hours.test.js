/* Ore lucrate pe etapă (D-304, 5.210.0): partea pură.   node --test hours.test.js */
const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("fs"), path = require("path");
require("../app/ebanist-hours.js");
const H = globalThis.EBHours, rd = f => fs.readFileSync(path.join(__dirname, "../app", f), "utf8");
const e = (id, s, min, at) => ({ id, s, min, at: at || "2026-12-27" });

test("norm: numai etape, minute și zile valide; gol = nimic", () => {
  assert.equal(H.norm(null), null); assert.equal(H.norm({ log: [], plan: {} }), null); assert.equal(H.norm({ log: "x", plan: [1] }), null);
  const w = H.norm({ log: [e("a", "cut", 30), e("a", "cut", 30), e("b", "nu", 30), e("c", "cut", -1), e("d", "cut", 1441), e("e", "cut", 5, "2026-02-30"), e("<i>", "cut", 5), { id: "f", s: "asm", min: "90", at: "2026-01-02", nume: "x" }, null], plan: { cut: 2, asm: -1, nu: 4, edge: "x" }, alt: 1 });
  assert.deepEqual(w, { log: [e("a", "cut", 30), { id: "f", s: "asm", min: 90, at: "2026-01-02" }], plan: { cut: 2 } });
  assert.equal(H.norm({ log: [e("a", "constructor", 5)] }), null);
});
test("adăugare și ștergere: originalul nu se atinge, intrările greșite se refuză", () => {
  const w = { log: [e("a", "cut", 30)], plan: {} }, j = JSON.stringify(w);
  assert.equal(H.add(w, e("b", "asm", 60)).log.length, 2); assert.equal(H.add(w, e("b", "asm", 0)), null); assert.equal(H.add(w, e("b", "asm", 60, "ieri")), null); assert.equal(H.add(w, e("b", "asm", NaN)), null);
  assert.equal(H.del(w, "a"), null); assert.equal(H.del(w, "z").log.length, 1); assert.equal(JSON.stringify(w), j);
  assert.deepEqual(H.setPlan(w, "cut", 3).plan, { cut: 3 }); assert.deepEqual(H.setPlan({ plan: { cut: 3, asm: 1 } }, "cut", 0).plan, { asm: 1 });
});
test("cronometrul: sub un minut nimic, peste 10 ore se întreabă, ziua e cea de început", () => {
  const at = new Date(2026, 11, 27, 23, 30).getTime(), r = { p: "p", s: "cut", at };
  assert.deepEqual(H.stopRun(r, at + 59e3), { short: true }); assert.deepEqual(H.stopRun(r, at + 90 * 6e4), { min: 90, at: "2026-12-27" });
  assert.equal(H.stopRun(r, at + 600 * 6e4).min, 600); assert.deepEqual(H.stopRun(r, at + 601 * 6e4), { long: true, min: 601, at: "2026-12-27" });
  assert.deepEqual(H.stopRun(r, at - 5e5), { short: true }, "ceasul dat înapoi"); assert.equal(H.normRun({ p: "p", s: "nu", at }), null); assert.equal(H.normRun({ s: "cut", at }), null); assert.deepEqual(H.normRun({ ...r, x: 1 }), r);
});
test("raportul: sume pe etape, bani față de deviz, depășirea etapei", () => {
  const w = { log: [e("a", "cut", 90), e("b", "cut", 45), e("c", "inst", 240)], plan: { cut: 2, inst: 5 } }, r = H.report(w, { hours: 10, hourly: 40, quote: 200 });
  assert.equal(r.total, 375); assert.equal(r.planH, 7); assert.equal(r.left, 225); assert.equal(r.cost, 250); assert.equal(r.diff, 50);
  assert.deepEqual(r.rows.filter(x => x.min || x.plan), [{ s: "cut", min: 135, plan: 2, over: true }, { s: "inst", min: 240, plan: 5, over: false }]);
  const z = H.report(undefined, { hours: 0, hourly: 40, quote: 0 }); assert.equal(z.total, 0); assert.equal(z.diff, null); assert.equal(z.left, null);
  assert.deepEqual([0, 45, 60, 135].map(H.dur), ["0 min", "45 min", "1 h", "2 h 15 min"]);
});
test("textele sunt complete în 7 limbi; modulul e încărcat", () => {
  const ph = s => (s.match(/\{\w+\}/g) || []).sort().join(); assert.deepEqual(Object.keys(H.T).sort(), ["de", "en", "es", "fr", "it", "pl", "ro"]);
  Object.keys(H.T).forEach(l => { assert.equal(H.T[l].length, H.K.length, l); H.K.forEach(k => { assert.ok(H.I18N[l][k], l + k); assert.equal(ph(H.I18N[l][k]), ph(H.I18N.ro[k]), l + k); }); H.STAGES.forEach(s => assert.ok(H.I18N[l]["wk_" + s])); });
  assert.ok(rd("index.html").includes('src="./ebanist-hours.js"') && rd("sw.js").includes('"./ebanist-hours.js"'));
});
test("orele nu ajung pe documente: p.work se citește numai în foaia lui", () => {
  const h = rd("index.html"), a = h.indexOf("/* ================= ORE LUCRATE PE ETAPĂ (D-304)"), b = h.indexOf('$("btnMatSwap").addEventListener("click",()=>msOpen())');
  assert.ok(a > 0 && b > a); const rest = h.slice(0, a) + h.slice(b); assert.equal((rest.match(/\bp\.work\b(?!t)/g) || []).length, 0); assert.ok(rest.includes("if(c.work) c.work.log=[]"));
});
