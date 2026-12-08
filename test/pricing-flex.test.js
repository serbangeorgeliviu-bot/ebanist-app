/* ebanist-pricing.js — devizul flexibil (D-204). Fără p.pricing = devizul de până acum. */
const test = require("node:test"), assert = require("node:assert/strict"), fs = require("fs"), path = require("path");
const P = new Function(fs.readFileSync(path.join(__dirname, "../app/ebanist-pricing.js"), "utf8") + "\nreturn globalThis.EBPricing;")();
const S = { margin: 30, iva: 22 };
const near = (a, b) => assert.ok(Math.abs(a - b) < 1e-9, a + " != " + b);

test("fără p.pricing: identic cu formula veche", () => {
  const r = P.compute(1000, S, undefined);
  near(r.prezzo, 1300); near(r.ivaAmt, 286); assert.equal(r.validity, 30); assert.equal(r.custom, false);
});
test("marjă și TVA pe proiect înlocuiesc Setările; 0 e valoare validă", () => {
  const r = P.compute(1000, S, { margin: 0, iva: 0 });
  near(r.prezzo, 1000); near(r.ivaAmt, 0); assert.equal(r.custom, true);
  near(P.compute(1000, S, { margin: 10 }).prezzo, 1100);
  near(P.compute(1000, S, { iva: 5 }).ivaAmt, 65);
});
test("linii libere (montaj, transport) se adaugă după marjă; negativ scade", () => {
  const r = P.compute(1000, S, { lines: [{ label: "Montaj", amt: 200 }, { label: "Transport", amt: "50,5" }, { label: "Bonus", amt: -10.5 }] });
  near(r.extras, 240); near(r.prezzo, 1540); near(r.ivaAmt, 1540 * .22);
});
test("rabat procentual și absolut, pe (preț + linii), nu peste total", () => {
  near(P.compute(1000, S, { disc: { type: "pct", v: 10 } }).prezzo, 1170);
  near(P.compute(1000, S, { disc: { type: "abs", v: 100 } }).prezzo, 1200);
  near(P.compute(1000, S, { lines: [{ label: "x", amt: 100 }], disc: { type: "pct", v: 50 } }).prezzo, 700);
  near(P.compute(1000, S, { disc: { type: "abs", v: 99999 } }).prezzo, 0);   // nu devine negativ
  near(P.compute(1000, S, { disc: { type: "pct", v: 150 } }).prezzo, 1300);  // procent invalid ignorat
});
test("valabilitate: 1–365 zile, altfel 30", () => {
  assert.equal(P.compute(1, S, { validity: 14 }).validity, 14);
  assert.equal(P.compute(1, S, { validity: 0 }).validity, 30);
  assert.equal(P.compute(1, S, { validity: 9999 }).validity, 30);
});
test("clean aruncă prostiile și lasă gol ce nu e setat", () => {
  assert.deepEqual(P.clean(null), {}); assert.deepEqual(P.clean({ margin: "abc", lines: [{ label: "", amt: "" }] }), {});
  assert.deepEqual(P.clean({ iva: 99 }), {}); assert.equal(P.clean({ lines: Array(40).fill({ label: "a", amt: 1 }) }).lines.length, 12);
});
test("deterministic: același input, aceeași ieșire", () => {
  const a = { margin: 12, lines: [{ label: "a", amt: 3 }], disc: { type: "pct", v: 7 } };
  assert.deepEqual(P.compute(777.7, S, a), P.compute(777.7, S, JSON.parse(JSON.stringify(a))));
});
