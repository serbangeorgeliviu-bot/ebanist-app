/* Desenul mărit (D-295): partea pură din app/ebanist-zoom.js.   node --test test/zoom.test.js */
const { test } = require("node:test");
const assert = require("node:assert/strict");
const Z = new Function(require("fs").readFileSync(require("path").join(__dirname, "../app/ebanist-zoom.js"), "utf8") + "\nreturn globalThis.EBZoom;")();
test("mărirea ține pe loc punctul de sub cursor", () => {
  let v = Z.fit(); const W = 800, H = 500, px = 300, py = 200;
  for (const f of [1.5, 1.7, 0.8]) { const a = [(px - v.x) / v.s, (py - v.y) / v.s]; v = Z.at(v, px, py, f, W, H); assert.ok(Math.abs((px - v.x) / v.s - a[0]) < 1e-9 && Math.abs((py - v.y) / v.s - a[1]) < 1e-9); }
});
test("limitele: niciodată sub desenul întreg, niciodată peste MAX, niciodată în afara cutiei", () => {
  assert.deepEqual(Z.at(Z.at(Z.fit(), 700, 10, 3, 800, 500), 0, 0, 0.001, 800, 500), Z.fit());
  assert.equal(Z.at(Z.fit(), 1, 1, 1e6, 800, 500).s, Z.MAX);
  const c = Z.clamp({ s: 2, x: 999, y: -9999 }, 800, 500); assert.deepEqual(c, { s: 2, x: 0, y: -500 });
});
test("textele: aceleași chei în 7 limbi", () => {
  const k = Object.keys(Z.T.ro).sort(); assert.deepEqual(Object.keys(Z.T).sort(), ["de", "en", "es", "fr", "it", "pl", "ro"]);
  for (const l in Z.T) { assert.deepEqual(Object.keys(Z.T[l]).sort(), k); for (const x of k) assert.ok(Z.T[l][x].trim()); }
});
test("rotirea: colțurile desenului rotit cad exact în cutia nouă; patru sferturi = la loc", () => {
  const b = [-20, 10, 300, 120], R = (q, x, y) => q === 1 ? [-y, x] : q === 2 ? [-x, -y] : q === 3 ? [y, -x] : [x, y];
  for (let q = 0; q < 5; q++) {
    const p = [R(q % 4, b[0], b[1]), R(q % 4, b[0] + b[2], b[1] + b[3])], t = Z.turn(b, q);
    assert.deepEqual(t.map(v => v + 0), [Math.min(p[0][0], p[1][0]), Math.min(p[0][1], p[1][1]), Math.abs(p[0][0] - p[1][0]), Math.abs(p[0][1] - p[1][1])].map(v => v + 0));
  }
});
test("textele găurilor (D-330): nu se suprapun, numărul întâi, cota unde încape; rotirea punctelor = rotirea cutiei", () => {
  const ps = []; for (let i = 0; i < 40; i++) ps.push({ n: String(i + 1), t: "Ø5 ↧12 · X 37 Y " + i * 32, x: 50 + (i % 2) * 300, y: i * 9 });
  const o = Z.place(ps, 12); assert.ok(o.length > 10);
  for (const a of o) for (const b of o) if (a !== b) assert.ok(!(a.r[0] < b.r[2] && a.r[2] > b.r[0] && a.r[1] < b.r[3] && a.r[3] > b.r[1]));
  const far = Z.place(ps.map(p => ({ ...p, x: p.x * 9, y: p.y * 9 })), 12); assert.equal(far.length, 40); assert.ok(far.every(q => q.s.includes("Ø5")));
  assert.deepEqual([0, 1, 2, 3].map(q => Z.spin(2, 5, q)), [[2, 5], [-5, 2], [-2, -5], [5, -2]]);
});
