/* D-262: paginile de serie — conținut complet în toate limbile site-ului, demo existent, video existent */
const test = require("node:test");
const assert = require("node:assert");
const fs = require("node:fs");
const path = require("node:path");
const ROOT = path.join(__dirname, "..");
const cfg = require("../site-src/site.config.json");
const EBDemo = new Function(fs.readFileSync(path.join(ROOT, "app/ebanist-demo.js"), "utf8") + "\nreturn globalThis.EBDemo;")();
const dir = path.join(ROOT, "site-src/series");
for (const f of fs.readdirSync(dir)) {
  test("seria " + f, () => {
    const s = JSON.parse(fs.readFileSync(path.join(dir, f), "utf8"));
    assert.ok(EBDemo.list().some(d => d.id === s.demo), "demo necunoscut");
    for (const v of Object.values(s.video)) for (const u of [v.src, v.poster]) assert.ok(fs.existsSync(path.join(ROOT, u)), u);
    for (const l of cfg.LANGS) {
      for (const k of ["title", "desc", "kicker", "h", "lead", "btn", "note", "cta", "blank"]) assert.ok(s[l] && s[l][k], l + "." + k);
      assert.strictEqual(s[l].points.length, 3, l);
      const html = fs.readFileSync(path.join(ROOT, l === cfg.DEFAULT_LANG ? "" : l, "serie", f.replace(".json", ""), "index.html"), "utf8");
      assert.ok(html.includes(`/app/?lang=${l}&demo=${s.demo}&`), l + " link demo");
    }
  });
}
