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
test("D-335: liniile necitite se spun, cantitatea nu se taie pe tăcute, cifrele vechi dispar", () => {
  const el = () => ({ dataset: { many: "max {n}", bad: "rele:", empty: "gol", sheet: "", keep: "", skipped: "" }, value: "", textContent: "", innerHTML: "", hidden: false, addEventListener(t, f) { this[t] = f; } });
  const E = {}, c = { document: { getElementById: id => (E[id] = E[id] || el()), documentElement: { lang: "de" } } }; c.window = c; vm.createContext(c);
  for (const f of ["app/ebanist-nest.js", "site/js/cutlist.js"]) vm.runInContext(fs.readFileSync(path.join(ROOT, f), "utf8"), c);
  for (const i of ["cutPL", "cutPW", "cutKerf", "cutParts"]) c.document.getElementById(i);
  E.cutPL.value = "2800"; E.cutPW.value = "2070"; E.cutKerf.value = "3"; const run = t => { E.cutParts.value = t; E.cutForm.submit({ preventDefault() {} }); };
  run("720,5 560 4\nabc\n300 200 0"); assert.equal(E.kPcs.textContent, 4); assert.equal(E.cutMsg.textContent, "rele: «abc», «300 200 0»"); assert.match(E.kYield.textContent, /^\d+,\d%$/); assert.match(E.cutPanels.innerHTML, /720,5×560/);
  run("100 100 700"); assert.equal(E.kPcs.textContent, 700);
  run("100 100 99999"); assert.equal(E.cutMsg.textContent, "max 2000"); assert.ok(E.cutKpis.hidden);
  assert.match(fs.readFileSync(path.join(ROOT, "tools/cutting-optimizer/index.html"), "utf8"), /\[hidden\]\{display:none!important\}/);
});
