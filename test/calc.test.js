/* Calculele pentru cumpărare: planul de tăiere și numele materialelor. Partea cu browser e în audit-calc.cjs (cost, func). */
const test = require("node:test"), assert = require("node:assert"), fs = require("fs"), path = require("path"), { spawnSync } = require("node:child_process");
const APP = path.join(__dirname, "../app");
const N = new Function(fs.readFileSync(path.join(APP, "ebanist-nest.js"), "utf8") + "\nreturn globalThis.EBNest;")();
const P = (lung, larg, pz, extra) => Object.assign({ lung, larg, pz }, extra || {});

test("planul de tăiere, recalculat independent pe amestecuri aleatoare", () => {
  const r = spawnSync(process.execPath, [path.join(__dirname, "audit-calc.cjs"), "nest", "300", "11"], { encoding: "utf8" });
  assert.strictEqual(r.status, 0, r.stdout + r.stderr);
});
test("peste 400 de plăci: planul nu se golește în tăcere", () => {
  const r = N.nest([P(2790, 2060, 420)], 2800, 2070, 4, null, null);
  assert.strictEqual(r.panels.length, 420); assert.strictEqual(r.skipped.length, 0);
});
test("piesă mai mare decât placa: merge pe un rest care o cuprinde, iar ce rămâne e declarat", () => {
  const r = N.nest([P(3000, 500, 2)], 2800, 2070, 4, [{ L: 3200, W: 600, id: "s" }], null);
  assert.strictEqual(r.panels.length, 1); assert.strictEqual(r.panels[0].stock.id, "s"); assert.strictEqual(r.skipped.length, 1);
});
test("decor direcțional: nicio piesă nu se rotește", () => {
  const ps = [P(500, 1900, 6), P(700, 1200, 5)], r = N.nest(ps, 2800, 2070, 4, null, null, [], [], true);
  assert.ok(r.panels.every(b => b.rects.every(q => q.w === q.ref.lung && q.h === q.ref.larg)));
});
test("restul nu se rotunjește în sus", () => {
  const b = N.nest([P(1000.4, 2070, 1)], 2800, 2070, 4, null, null).panels[0];
  assert.deepStrictEqual(b.free.map(f => f.w), [1795]);   // 2800 − 1000,4 − 4 = 1795,6
});
