/* Widgetul „Câte plăci îți trebuie?" de pe landing (5.79.0), mutat pe «Optimizare debitare» (D-316); cifrele din ebanist-nest.js */
const test = require("node:test"), assert = require("node:assert"), fs = require("fs"), path = require("path");
const R = p => path.join(__dirname, "..", p);
const LANGS = ["en", "ro", "it", "fr", "de", "es", "pl"];
test("calculatorul de plăci stă pe pagina lui (D-316), iar prima pagină trimite la el", () => {
  for (const l of LANGS) {
    const b = l === "en" ? "" : l + "/", h = fs.readFileSync(R(b + "index.html"), "utf8"), c = fs.readFileSync(R(b + "tools/cutting-optimizer/index.html"), "utf8");
    assert.ok(h.includes(`href="/${b}tools/cutting-optimizer/"`), l); assert.ok(!/id="sheets"|sheets\.js/.test(h), l);
    assert.match(c, /\/site\/js\/cutlist\.js/, l);
  }
});
test("5 piese standard încap pe o placă 2800×2070 cu aceleași cifre ca în aplicație", () => {
  const N = new Function(fs.readFileSync(R("app/ebanist-nest.js"), "utf8") + "\nreturn globalThis.EBNest;")();
  const r = N.nest([{ lung: 800, larg: 400, pz: 6 }, { lung: 720, larg: 560, pz: 4 }, { lung: 1200, larg: 300, pz: 2 }], 2800, 2070, 4, null);
  assert.strictEqual(r.panels.length, 1); assert.strictEqual(r.panels[0].rects.length, 12);
});
