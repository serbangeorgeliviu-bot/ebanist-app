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

/* D-337: canaturi, sens de deschidere, culori */
const DOOR = { id: "d", type: "porta", wall: "a", fromCorner: 1000, fromFloor: 0, w: 1300, h: 2150 };
const bbox = b => [b.x0, b.x1, b.z0, b.z1].map(v => Math.round(v));
test("D-337: fără deschidere aleasă, ușa și fereastra se desenează ca înainte și se cere alegerea", () => {
  const r = R.build(W, 2500, [DOOR], at, { open: true }); assert.equal(r.boxes.filter(b => b.matId === "__beech").length, 1);
  const s = R.swings(W, 2500, [DOOR], at); assert.deepEqual([s.leaves.length, s.ask.length], [0, 1]); assert.equal(R.leafParts(DOOR, 1300), null);
});
test("D-337: propunerea după lățime; o priză nu are canaturi", () => {
  assert.deepEqual([["porta", 800], ["porta", 1300], ["finestra", 700], ["finestra", 1200], ["presa", 1300], ["porta", null]].map(q => R.suggest(q[0], q[1])), [1, 2, 1, 2, null, null]);
});
test("D-337: canaturi inegale; o lățime care nu încape se spune, nu se mută pe ascuns", () => {
  const o = Object.assign({ op: "in", lv: 2 }, DOOR), p = (lw, f) => R.leafParts(Object.assign({}, o, { lw }), 1300, f);
  assert.deepEqual(p(900).leaves.map(l => l.w), [900, 400]); assert.equal(p(900).bad, false);
  assert.deepEqual(p(undefined).leaves.map(l => l.w), [650, 650]); assert.equal(p(1250).bad, true); assert.equal(p(1250).leaves[0].w, 650);
  const q = p(900, 50).leaves; assert.deepEqual(q.map(l => [l.h, l.dir, l.w]), [[50, 1, 850], [1250, -1, 350]]);
});
test("D-337: deschis spre cameră iese în cameră, spre afară iese din ea; balamaua dreaptă pe partea dreaptă", () => {
  const wood = o => R.build(W, 2500, [Object.assign({}, DOOR, o)], at, { open: true }).boxes.filter(b => b.matId === "__beech").map(bbox);
  assert.deepEqual(wood({ op: "in", lv: 1 }), [[1050, 1090, 10, 1210]]); assert.deepEqual(wood({ op: "in", lv: 1, hg: "r" }), [[2210, 2250, 10, 1210]]);
  assert.ok(wood({ op: "out", lv: 2 }).every(b => b[3] <= -80)); assert.equal(wood({ op: "in", lv: 2 }).length, 2);
  const s = R.swings(W, 2500, ["in", "out", "slide", "fix"].map((op, i) => Object.assign({}, DOOR, { id: op, op, lv: 1 })), at); assert.deepEqual(s.leaves.map(l => l.id), ["in"]); assert.equal(s.ask.length, 0);
  assert.ok(Math.abs(Math.max(...s.leaves[0].poly.map(p => p.y)) - 1200) < 1e-6);
});
test("D-337: culoarea aleasă; «Evidențiază» dă o culoare fiecărui tip, dar nu peste a omului; o culoare necunoscută nu trece", () => {
  const m = (o, opt) => R.build(W, 2500, [Object.assign({ wall: "a", fromCorner: 200, fromFloor: 300 }, o)], at, opt).boxes.find(b => b.kind === "p").matId;
  assert.equal(m({ type: "presa", col: "blue" }), "__ob_blue"); assert.equal(m({ type: "presa" }, { mark: true }), "__ob_red"); assert.equal(m({ type: "presa", col: "blue" }, { mark: true }), "__ob_blue");
  for (const c of ["constructor", "url(x)", 5]) assert.equal(m({ type: "presa", col: c }), "__whitemetal");
  for (const k of Object.values(R.MARK)) assert.ok(R.COLORS[k]);
});
test("D-337: texte în 7 limbi, aceleași chei, nimic gol", () => {
  const k = Object.keys(R.I18N.en); assert.equal(Object.keys(R.I18N).length, 7);
  for (const l in R.I18N) { assert.deepEqual(Object.keys(R.I18N[l]), k); for (const x of k) { assert.ok(R.I18N[l][x], l + x); assert.deepEqual(R.I18N[l][x].match(/\{\w\}/g), R.I18N.en[x].match(/\{\w\}/g), l + x); } }
  for (const c in R.COLORS) assert.ok(R.I18N.en["obc_" + c]);
});

/* D-340: materialul obstacolului */
const MT = (o, opt) => R.build(W, 2500, [Object.assign({ wall: "a", fromCorner: 200, fromFloor: 300, w: 900, h: 2000 }, o)], at, opt).boxes;
test("D-340: materialul ales, cu sau fără culoare; fără el, desenul de dinainte; unul nepotrivit tipului sau necunoscut nu trece", () => {
  const m = (o, opt) => MT(o, opt).find(b => b.kind === "p").matId;
  assert.equal(m({ type: "calorifero", mt: "alu" }), "__ob_~alu"); assert.equal(m({ type: "calorifero", mt: "alu", col: "black" }), "__ob_black~alu"); assert.equal(m({ type: "calorifero", col: "black" }), "__ob_black");
  for (const mt of ["wood", "constructor", "", 7, null]) assert.equal(m({ type: "calorifero", mt }), "__whitemetal");
  assert.equal(m({ type: "calorifero", mt: "alu" }, { mark: true }), "__ob_yellow"); assert.equal(m({ type: "calorifero", mt: "alu", col: "black" }, { mark: true }), "__ob_black~alu");
});
test("D-340: ușa de sticlă are foaia de sticlă și tocul plin, închisă, deschisă și fără deschidere aleasă; «Evidențiază» o arată plină", () => {
  for (const o of [{}, { op: "in", lv: 1 }, { op: "slide", lv: 2 }]) for (const open of [false, true]) { const b = MT(Object.assign({ type: "porta", mt: "glass" }, o), { open }); assert.equal(b.filter(q => q.kind === "g").length, o.lv || 1); assert.ok(!b.some(q => q.matId === "__beech" || /glass/.test(q.matId || ""))); }
  assert.ok(MT({ type: "porta", mt: "glass", col: "black" }).some(q => q.matId === "__ob_black")); assert.ok(!MT({ type: "porta", mt: "glass" }, { mark: true }).some(q => q.kind === "g"));
  assert.ok(!R.matsOf("finestra").includes("glass"));
});
test("D-340: fiecare tip colorabil are materiale, toate cunoscute și cu nume; cheia se citește înapoi", () => {
  for (const t of R.TYPES) { assert.equal(R.matsOf(t).length > 0, R.canColor(t), t); for (const k of R.matsOf(t)) { assert.ok(R.MATS[k], k); assert.ok(R.I18N.en["obm_" + k], k); } }
  assert.deepEqual(R.readKey("__ob_red"), { mat: null, hex: R.COLORS.red }); assert.deepEqual(R.readKey("__ob_red~alu"), { mat: "alu", hex: R.COLORS.red }); assert.deepEqual(R.readKey("__ob_~wood"), { mat: "wood", hex: R.MATS.wood.c }); assert.deepEqual(R.readKey("__ob_constructor~toString"), { mat: null, hex: "#8b9096" });
});
