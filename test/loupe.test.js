/* Lupa (D-338): partea pură din app/ebanist-loupe.js.   node --test test/loupe.test.js */
const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("fs"), path = require("path"), rd = f => fs.readFileSync(path.join(__dirname, "../app", f), "utf8");
const Z = new Function(rd("ebanist-loupe.js") + "\nreturn globalThis.EBLoupe;")();
test("ferestruica rămâne pe ecran și nu acoperă punctul, oriunde ar fi mouse-ul sau degetul", () => {
  for (const [vw, vh] of [[360, 640], [1280, 800]]) for (let x = 0; x <= vw; x += 20) for (let y = 0; y <= vh; y += 20) for (const touch of [false, true]) {
    const p = Z.place(x, y, 190, vw, vh, touch), k = [vw, x, y, touch].join();
    assert.ok(p.l >= 4 && p.t >= 4 && p.l + 190 <= vw - 4 + 1e-9 && p.t + 190 <= vh - 4 + 1e-9, "afară " + k);
    /* e rotundă: contează distanța până la centru */
    if (x > 30 && x < vw - 30) assert.ok(Math.hypot(p.l + 95 - x, p.t + 95 - y) > 95, "acoperă " + k);
  }
});
test("decupajul planului: punctul la mijloc, de z ori mai mare", () => {
  const [x, y, w, h] = Z.crop(1000, 500, 0.1, 190, 3); assert.ok(Math.abs(w - 190 / 0.3) < 1e-9 && w === h); assert.ok(Math.abs(x + w / 2 - 1000) < 1e-9 && Math.abs(y + h / 2 - 500) < 1e-9);
});
test("numele și sfatul există în 7 limbi; fișierul e în aplicație și în cache", () => {
  const L = ["de", "en", "es", "fr", "it", "pl", "ro"]; assert.deepEqual(Object.keys(Z.T).sort(), L); assert.deepEqual(Object.keys(Z.TIP).sort(), L);
  assert.ok(rd("index.html").includes('src="./ebanist-loupe.js"') && rd("sw.js").includes('"./ebanist-loupe.js"'));
});
