/* Camera din Releveu în 3D, cu obstacole (D-330): app/ebanist-room3d.js.   node --test test/room3d.test.js */
const { test } = require("node:test");
const assert = require("node:assert/strict");
const R = new Function(require("fs").readFileSync(require("path").join(__dirname, "../app/ebanist-room3d.js"), "utf8") + "\nreturn globalThis.EBRoom3D;")();
const W = [{ id: "a", L: 4000 }, { id: "b", L: 3000 }], at = (i, s, z) => i ? { x: 4000 - z, y: s } : { x: s, y: z };
const area = r => r.reduce((t, q) => t + (q.s1 - q.s0) * (q.y1 - q.y0), 0);
test("fără obstacole: un singur panou pe perete, ca înainte", () => {
  const r = R.build(W, 2500, [], at); assert.equal(r.boxes.length, 2); assert.ok(r.boxes.every(b => b.kind === "w" && b.y0 === 0 && b.y1 === 2500)); assert.equal(r.drawn, 0);
});
test("golurile se scad exact din perete, și când se suprapun", () => {
  const h = (s0, s1, y0, y1) => ({ s0, s1, y0, y1 });
  assert.equal(area(R.wallRects(4000, 2500, [h(500, 1400, 0, 2100), h(2000, 3200, 900, 2100)])), 4000 * 2500 - 900 * 2100 - 1200 * 1200);
  assert.equal(area(R.wallRects(4000, 2500, [h(500, 1500, 0, 1000), h(1000, 2000, 500, 1500)])), 4000 * 2500 - 1.75e6);
  assert.equal(area(R.wallRects(1000, 2500, [h(0, 1000, 0, 2500)])), 0);
});
test("fiecare tip cu toate cotele se desenează; ce n-are cote se spune, nu se ghicește", () => {
  for (const type of R.TYPES) { const r = R.build(W, 2500, [{ type, wall: "a", fromCorner: 500, fromFloor: 300, w: 700, h: 900, d: 120 }], at); assert.equal(r.drawn, 1, type); assert.deepEqual([r.todo.length, r.guess.length], [0, 0], type); assert.ok(r.boxes.length > 2, type); }
  const bad = [{ type: "porta", wall: "a", fromCorner: null, w: 800, h: 2100 }, { type: "altro", wall: "a", fromCorner: 1 }, { type: "presa", wall: null, fromCorner: 1, fromFloor: 1 }, { type: "presa", wall: "a", fromCorner: 9000, fromFloor: 300 }];
  const r = R.build(W, 2500, bad, at); assert.equal(r.todo.length, 4); assert.equal(r.drawn, 0); assert.equal(r.boxes.length, 2);
});
test("adâncimea nescrisă e declarată; stâlpul merge până în tavan; nișa intră în perete", () => {
  const c = R.build(W, 2500, [{ type: "colonna", wall: "a", fromCorner: 0, w: 300 }], at); assert.equal(c.guess.length, 1);
  const b = c.boxes.find(q => q.kind === "p"); assert.deepEqual([b.y0, b.y1, b.z1], [0, 2500, R.DEPTH.colonna]);
  const n = R.build(W, 2500, [{ type: "nicchia", wall: "a", fromCorner: 1000, fromFloor: 800, w: 600, h: 600, d: 250 }], at); assert.equal(Math.min(...n.boxes.map(q => q.z0)), -270);
});
test("perete fără lungime: nu se desenează, obstacolul lui se spune", () => {
  const r = R.build([{ id: "a", L: 0 }], 2500, [{ type: "presa", wall: "a", fromCorner: 1, fromFloor: 1 }], at); assert.deepEqual([r.boxes.length, r.todo.length], [0, 1]);
});
