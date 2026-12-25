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
