/* D-223 — optimizatorul public de debitare: parser + pagina generată în fiecare limbă */
const test = require("node:test"), assert = require("node:assert"), fs = require("fs"), path = require("path"), vm = require("vm");
const ROOT = path.resolve(__dirname, "..");
const ctx = { window: {}, document: { getElementById: () => null } };
ctx.window = ctx; vm.createContext(ctx);
vm.runInContext(fs.readFileSync(path.join(ROOT, "app/ebanist-nest.js"), "utf8"), ctx);
test("EBNest e disponibil și împachetează", () => {
  const r = ctx.EBNest.nest([{ lung: 720, larg: 560, pz: 4 }], 2800, 2070, 3, []);
  assert.equal(r.panels.length, 1); assert.equal(r.skipped.length, 0);
});
test("pagina există în toate limbile, cu scriptul și hreflang", () => {
  for (const [l, d] of [["en", ""], ["ro", "ro/"], ["it", "it/"], ["fr", "fr/"], ["de", "de/"], ["pl", "pl/"], ["es", "es/"]]) {
    const h = fs.readFileSync(path.join(ROOT, d + "tools/cutting-optimizer/index.html"), "utf8");
    assert.ok(h.includes('<html lang="' + l + '"'), l);
    assert.ok(h.includes("/site/js/cutlist.js") && h.includes("/app/ebanist-nest.js"), l);
    assert.ok(h.includes('hreflang="x-default"'), l);
  }
});
test("sitemap include pagina în 7 limbi", () => {
  const s = fs.readFileSync(path.join(ROOT, "sitemap.xml"), "utf8");
  assert.equal((s.match(/<loc>[^<]*tools\/cutting-optimizer\/<\/loc>/g) || []).length, 7);
});
