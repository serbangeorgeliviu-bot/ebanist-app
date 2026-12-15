/* M1 (D-228): stocul de plăci și resturi — scădere automată, o singură dată pe lucrare, anulare, etichetă. */
const test = require("node:test"), assert = require("node:assert/strict");
require("../app/ebanist-nest.js"); require("../app/ebanist-stock.js");
const { nest } = globalThis.EBNest, S = globalThis.EBStock;
let c = 0; const uid = () => "id" + (++c);
const piece = (l, w, pz = 1) => ({ lung: l, larg: w, pz });
const run = (mat, pieces, PL, PW, stock) => ({ mat, panels: nest(pieces, PL, PW, 3, stock).panels });

test("plan: coală nouă → rest nou; nimic din stoc consumat", () => {
  const p = S.plan([run("PAL", [piece(1000, 500)], 2800, 2070, [])], 150);
  assert.deepEqual(p.used, []); assert.equal(p.neu[0].n, 1); assert.ok(p.add.length >= 1);
  assert.ok(p.add.every(a => Math.min(a.L, a.W) >= 150 && a.L >= a.W));
});
test("plan: restul din stoc se consumă și apare în `used` după id", () => {
  const stk = [{ L: 1200, W: 600, id: "r1" }];
  const p = S.plan([run("PAL", [piece(1000, 500)], 2800, 2070, stk)], 100);
  assert.equal(p.used.length, 1); assert.equal(p.used[0].id, "r1"); assert.equal(p.used[0].n, 1);
  assert.deepEqual(p.neu, []);
});
test("plan: soglia stockMin taie resturile mici; determinist (aceeași sig)", () => {
  const a = S.plan([run("PAL", [piece(1000, 500)], 2800, 2070, [])], 1), b = S.plan([run("PAL", [piece(1000, 500)], 2800, 2070, [])], 1);
  assert.equal(a.sig, b.sig);
  const big = S.plan([run("PAL", [piece(1000, 500)], 2800, 2070, [])], 99999);
  assert.deepEqual(big.add, []);
});
test("apply: scade restul folosit și adaugă resturile noi, fără să modifice intrarea", () => {
  const stock = [{ id: "r1", mat: "PAL", L: 1200, W: 600, n: 2 }, { id: "r2", mat: "PAL", L: 500, W: 400, n: 1 }];
  const snap = JSON.stringify(stock);
  const pl = { used: [{ id: "r1", mat: "PAL", L: 1200, W: 600, n: 1 }], add: [{ mat: "PAL", L: 700, W: 300, n: 2 }], sig: "x" };
  const r = S.apply(stock, pl, uid);
  assert.equal(JSON.stringify(stock), snap, "intrarea rămâne neatinsă");
  assert.equal(r.stock.find(x => x.id === "r1").n, 1);
  assert.equal(r.stock.find(x => x.L === 700 && x.W === 300).n, 2);
  assert.equal(r.missing, 0);
});
test("apply: rând șters → se caută după material și format; lipsa se numără, nu se inventează", () => {
  const r = S.apply([{ id: "z", mat: "PAL", L: 1200, W: 600, n: 1 }], { used: [{ id: "gone", mat: "PAL", L: 1200, W: 600, n: 2 }], add: [], sig: "s" }, uid);
  assert.equal(r.stock.length, 0); assert.equal(r.missing, 1);
  const r2 = S.apply([], { used: [{ id: "gone", mat: "PAL", L: 100, W: 100, n: 1 }], add: [], sig: "s" }, uid);
  assert.equal(r2.missing, 1); assert.deepEqual(r2.stock, []);
});
test("apply: rest nou cu același format se adună la rândul existent (nu duplică)", () => {
  const r = S.apply([{ id: "a", mat: "PAL", L: 700, W: 300, n: 1 }], { used: [], add: [{ mat: "PAL", L: 300, W: 700, n: 2 }], sig: "s" }, uid);
  assert.equal(r.stock.length, 1); assert.equal(r.stock[0].n, 3); assert.equal(r.stock[0].L, 700);
});
test("undo readuce stocul; dacă restul nou s-a folosit între timp, `short` spune câte lipsesc", () => {
  const stock = [{ id: "r1", mat: "PAL", L: 1200, W: 600, n: 2 }];
  const pl = { used: [{ id: "r1", mat: "PAL", L: 1200, W: 600, n: 1 }], add: [{ mat: "PAL", L: 700, W: 300, n: 2 }], sig: "x" };
  const a = S.apply(stock, pl, uid), u = S.undo(a.stock, a.booking, uid);
  assert.equal(u.short, 0);
  const sum = l => l.reduce((s, x) => s + x.n * x.L * x.W, 0);
  assert.equal(sum(u.stock), sum(stock), "aria totală din stoc revine");
  assert.equal(u.stock.find(x => x.L === 1200).n, 2);
  assert.equal(u.stock.some(x => x.L === 700), false);
  const used2 = a.stock.map(x => x.L === 700 ? { ...x, n: 1 } : x);
  assert.equal(S.undo(used2, a.booking, uid).short, 1);
});
test("ciclu real: două lucrări la rând nu numără de două ori același rest", () => {
  let stock = [], bk = null;
  const job = (pieces) => {
    const stk = stock.filter(r => r.mat === "PAL").flatMap(r => Array.from({ length: r.n }, () => ({ L: r.L, W: r.W, id: r.id })));
    return S.plan([run("PAL", pieces, 2800, 2070, stk)], 150);
  };
  const p1 = job([piece(1000, 500)]);
  const a1 = S.apply(stock, p1, uid); stock = a1.stock;
  const total1 = stock.reduce((s, r) => s + r.n, 0);
  const p2 = job([piece(300, 200)]);
  assert.ok(p2.used.length >= 1, "a doua lucrare ia din rest, nu coală nouă");
  assert.deepEqual(p2.neu, []);
  stock = S.apply(stock, p2, uid).stock;
  assert.ok(stock.every(r => r.n > 0 && r.L >= r.W));
  assert.ok(total1 >= 1);
});
test("isWhole/totals: coală întreagă vs rest", () => {
  const st = [{ id: "a", mat: "PAL", L: 2800, W: 2070, n: 3 }, { id: "b", mat: "PAL", L: 700, W: 300, n: 2 }];
  assert.equal(S.isWhole(st[0], 2070, 2800), true); assert.equal(S.isWhole(st[1], 2800, 2070), false);
  const t = S.totals(st, () => ({ L: 2800, W: 2070 }))[0];
  assert.equal(t.whole, 3); assert.equal(t.offcuts, 2); assert.equal(t.areaM2, Math.round((3 * 2.8 * 2.07 + 2 * 0.21) * 100) / 100);
});
test("QR: url/parse dus-întors; id invalid → null", () => {
  const u = S.url({ id: "abc12XY", L: 300, W: 700 });
  assert.equal(u, "https://ebanist.com/app/#r=abc12XY.700x300");
  assert.deepEqual(S.parse(u.slice(u.indexOf("#"))), { id: "abc12XY", L: 700, W: 300 });
  assert.equal(S.url({ id: "a b", L: 1, W: 1 }), null); assert.equal(S.parse("#p=1~x"), null);
});
