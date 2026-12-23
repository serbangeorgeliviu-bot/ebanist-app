/* D-280: piesa mai mare decât placa se taie în bucăți, iar fiecare bucată are găurile ei; montanții ușii cu ramă; potrivirea rândurilor asemănătoare. */
"use strict";
const { test } = require("node:test"), assert = require("node:assert/strict");
require("../app/ebanist-partcut.js"); const C = globalThis.EBPartCut, O = require("../app/ebanist-ops.js") || {};
const pc = () => ({ pk: "p1", role: "fianco", length: 2900, width: 600, thickness: 19, min: [0, 0, 0], max: [19, 2900, 600], axes: { lung: "y", larg: "z" },
  outline: [{ x0: 0, y0: 0, x1: 2900, y1: 600 }],
  operations: [{ id: "a", type: "drill", face: 5, x: 100, y: 37, dia: 5, depth: 12 }, { id: "b", type: "drill", face: 5, x: 2700, y: 37, dia: 5, depth: 12 },
    { id: "c", type: "drill", face: 5, x: 2500, y: 300, dia: 35, depth: 12 }, { id: "d", type: "groove", face: 5, from: { x: 0, y: 590 }, to: { x: 2900, y: 590 }, width: 4, depth: 8 }] });
test("fiecare gaură ajunge pe o singură bucată, la cota ei; cea de pe tăietură e declarată", () => {
  const p = pc(), a = C.slice(p, "y", 0, 2500), b = C.slice(p, "y", 2500, 400);
  assert.equal(a.length, 2500); assert.equal(b.length, 400);
  const d = q => q.operations.filter(o => o.type === "drill").map(o => o.x);
  assert.deepEqual(d(a), [100]); assert.deepEqual(d(b), [200]); assert.ok(a.cross >= 1 && b.cross >= 1);
  assert.equal(p.operations[1].x, 2700, "piesa întreagă nu se schimbă");
  const g = q => q.operations.find(o => o.type === "groove"); assert.equal(g(a).to.x, 2500); assert.equal(g(b).from.x, 0); assert.equal(g(b).to.x, 400);
});
test("piesa curbată nu se taie la ghici", () => { assert.equal(C.slice({ ...pc(), curved: true }, "y", 0, 100), null); });
test("două rânduri cu cote aproape egale își împart piesele, niciunul nu rămâne fără fișă", () => {
  const f = O.matchOpsRows || (globalThis.EBOps || {}).matchOpsRows || globalThis.matchOpsRows; assert.equal(typeof f, "function");
  const rows = [{ role: "ripiano", lung: 400, larg: 500, pz: 1 }, { role: "ripiano", lung: 401, larg: 500, pz: 1 }];
  const m = f([{ role: "ripiano", length: 400.4, width: 500 }, { role: "ripiano", length: 400.4, width: 500 }], rows);
  assert.deepEqual(new Set(m.map(z => z.row)).size, 2);
});
