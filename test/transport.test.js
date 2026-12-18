const test = require("node:test"), assert = require("node:assert"), fs = require("fs"), path = require("path");
const T = new Function(fs.readFileSync(path.join(__dirname, "../app/ebanist-transport.js"), "utf8") + "\nreturn globalThis.EBTransport;")();

test("ușă: un corp înalt de 2100 trece culcat, unul lat de 800×900 nu trece deloc", () => {
  assert.equal(T.fitsOpening([600, 2100, 720], 800, 2000, 30), true);
  assert.equal(T.fitsOpening([800, 2100, 900], 800, 2000, 30), false);
});
test("ușă: jocul de manevră decide cazurile la limită", () => {
  assert.equal(T.fitsOpening([700, 2000, 780], 800, 800, 30), false);
  assert.equal(T.fitsOpening([700, 2000, 780], 800, 800, 0), true);
});
test("cotitură: o bară subțire urmează formula scării (w1^(2/3)+w2^(2/3))^(3/2)", () => {
  const w = 1000, lim = Math.pow(2 * Math.pow(w, 2 / 3), 1.5);   /* ≈ 2828 */
  assert.equal(T.turnFits(lim - 20, 1, w, w), true);
  assert.equal(T.turnFits(lim + 20, 1, w, w), false);
});
test("cotitură: lățimea plăcii o strânge față de bara subțire", () => {
  assert.equal(T.turnFits(2000, 600, 900, 900), false);
  assert.equal(T.turnFits(1500, 300, 900, 900), true);
  assert.equal(T.turnFits(1000, 1000, 900, 900), false);       /* b > coridor */
  assert.equal(T.turnFits(800, 700, 900, 900), true);          /* încape în pătratul de colț */
});
test("cotitură: simetrică în w1/w2", () => {
  assert.equal(T.turnFits(1800, 400, 900, 1100), T.turnFits(1800, 400, 1100, 900));
});
test("lift: cabina decide, ușa decide", () => {
  const lift = { kind: "lift", cw: 1000, cd: 1300, ch: 2200, dw: 800, dh: 2000 };
  assert.equal(T.stepFits([600, 720, 1900], lift).ok, true);
  const r = T.stepFits([600, 720, 2300], lift); assert.equal(r.ok, false);
  assert.equal(T.stepFits([850, 900, 1000], lift).why, "door");
});
test("traseu: primul pas blocat e raportat", () => {
  const route = [{ kind: "door", w: 800, h: 2000 }, { kind: "turn", w1: 800, w2: 800, h: 2400 }];
  const r = T.routeFits([900, 900, 2100], route);
  assert.equal(r.ok, false); assert.equal(r.step, 0); assert.equal(r.kind, "door");
});
test("check: ok / plat / blocat", () => {
  const route = [{ kind: "door", w: 800, h: 2000 }, { kind: "turn", w1: 900, w2: 900, h: 2200 }];
  const items = [
    { id: "a", name: "Baza", L: 600, H: 720, P: 560, flat: { a: 2000, b: 560 } },
    { id: "b", name: "Coloana", L: 600, H: 2300, P: 600, flat: { a: 2300, b: 600 } },
    { id: "c", name: "Dulap", L: 2800, H: 2400, P: 600, flat: { a: 2800, b: 2400 } }
  ];
  const r = T.check(route, items);
  assert.equal(r[0].verdict, "ok");
  assert.equal(r[1].verdict, "flat");
  assert.equal(r[2].verdict, "blocked");
});
test("check: fără cote = necunoscut, nu «ok»", () => {
  assert.equal(T.check([{ kind: "door", w: 800, h: 2000 }], [{ id: "x", name: "x" }])[0].verdict, "unknown");
});
test("check: traseu gol = trece", () => {
  assert.equal(T.check([], [{ id: "x", name: "x", L: 5000, H: 5000, P: 5000 }])[0].verdict, "ok");
});
