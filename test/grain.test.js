/* D-203 — fibra din decor în planul de tăiere și coloana de fibră în CSV (verificare pe sursa aplicației) */
const test = require("node:test"), assert = require("node:assert"), fs = require("node:fs");
const src = fs.readFileSync(__dirname + "/../app/index.html", "utf8");
test("pieceGrainDir: bifa manuală sau decor direcțional + decor de lemn; cheia de cache o include", () => {
  assert.match(src, /const WOOD_GRAINS=new Set\(\["ash","beech","cherry","maple","oak","walnut","wenge"\]\)/);
  assert.match(src, /state\.settings\.decor_directional\)\) return false/);
  assert.match(src, /EBNest\.nest\(p,PL,PW,kerf,stock,cutLW,[^;]*pieceGrainDir\)/);
  assert.match(src, /x\.grain\|\|0,pieceGrainDir\(x\)\?1:0\]\),\s*S\.kerf,S\.trim\|\|0/);
});
test("CSV de debitare: ultima coloană = fibra, titlul în 7 limbi", () => {
  assert.match(src, /";"\+t\("csvGrain"\)\+"\\r\\n"/);
  assert.match(src, /row\.push\(pieceGrainDir\(x\)\?1:0\)/);
  for (const l of ["it", "ro", "en", "fr", "de", "pl", "es"]) assert.match(src, new RegExp("Object\\.assign\\(I18N\\." + l + ",\\{\"csvGrain\""));
});
test("catalogul: toate speciile de lemn din date sunt în WOOD_GRAINS", () => {
  const wood = new Set(["ash", "beech", "cherry", "maple", "oak", "walnut", "wenge"]);
  const seen = new Set();
  for (const f of fs.readdirSync(__dirname + "/../app/data")) if (/^materials.*\.json$/.test(f))
    for (const m of (JSON.parse(fs.readFileSync(__dirname + "/../app/data/" + f, "utf8")).materiali || [])) if (m.grana) seen.add(m.grana);
  for (const g of seen) assert.ok(wood.has(g) || ["concrete", "linen", "metal", "stone"].includes(g), "grana necunoscută: " + g);
});
