/* Schimbarea unui material în tot proiectul (D-303, 5.209.0): partea pură.   node --test matswap.test.js */
const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("fs"), path = require("path");
require("../app/ebanist-matswap.js");
const M = globalThis.EBMatSwap, rd = f => fs.readFileSync(path.join(__dirname, "../app", f), "utf8");
const keys = { fianco: "matBody", base: "matBase", cielo: "matCielo", schienale: "matBack", ripiano: "matRipiano", frontale: "matFront", zoccolo: "matZoccolo", divisorio: "matDivisorio" };
const P = (cfg, scope, o) => M.patch(cfg, Object.assign({ from: "A", to: "B", scope: scope || "all", keys, S: {}, th: 19 }, o));

test("câmpurile sunt cele din aplicație", () => {
  const src = rd("index.html").match(/const ROLE_MAT_KEY=\{([\s\S]*?)\};/)[1];
  Object.keys(keys).forEach(k => assert.ok(src.includes(k + ':"' + keys[k] + '"'), k));
});
test("peste tot: numai ce era A devine B; originalul nu se atinge", () => {
  const c = { matBody: "A", matFront: "A", matBack: "H", matZoccolo: "Z", t: 18, L: 600 }, j = JSON.stringify(c);
  assert.deepEqual(P(c), { matBody: "B", matFront: "B", matBack: "H", matZoccolo: "Z", t: 19, L: 600 });
  assert.equal(JSON.stringify(c), j);
  assert.equal(P({ matBody: "X", matFront: "Y" }), null);
  assert.equal(M.patch(c, { from: "A", to: "A", keys }), null);
});
test("numai fronturile: moștenirea structurii se rupe doar unde trebuie", () => {
  assert.deepEqual(P({ matBody: "A", matFront: "A" }, "front"), { matBody: "A", matFront: "B", matZoccolo: "B" });
  assert.deepEqual(P({ matBody: "A" }, "front"), { matBody: "A", matFront: "B", matZoccolo: "B" });
});
test("numai restul: fronturile și soclul rămân A, chiar dacă moșteneau", () => {
  assert.deepEqual(P({ matBody: "A" }, "rest"), { matBody: "B", matFront: "A", matZoccolo: "A" });
  assert.deepEqual(P({ matBody: "X", matRipiano: "A", matFront: "A" }, "rest"), { matBody: "X", matRipiano: "B", matFront: "A" });
});
test("material pe rol, implicitul din setări, corp vechi cu grosime scrisă", () => {
  assert.deepEqual(P({ matBody: "X", mat: { ripiano: "A" } }), { matBody: "X", mat: { ripiano: "B" } });
  assert.deepEqual(P({}, "all", { S: { matBody: "A" } }), { matBody: "B" });
  assert.equal(P({ t: 18 }, "all", { S: { matBack: "Q" } }), null, "corpul fără material nu primește unul ghicit");
});
const row = (el, L, W, m, o) => Object.assign({ modulo: "C", elemento: el, lung: L, larg: W, pz: 1, materiale: m, role: "" }, o);
test("diferențele: cote, bucăți, rânduri apărute și dispărute", () => {
  const a = [row("Base", 564, 500, "A"), row("Anta 1", 700, 300, "A"), row("Fuori", 1, 1, "A")], b = [row("Base", 562, 500, "B"), row("Anta 1", 700, 300, "B"), row("Nuovo", 2, 2, "B")];
  assert.deepEqual(M.diff(a, b), [{ el: "Base", a: [564, 500, 1], b: [562, 500, 1] }, { el: "Fuori", a: [1, 1, 1], b: null }, { el: "Nuovo", a: null, b: [2, 2, 1] }]);
});
test("materialul pus de mână rămâne; cel vechi pus de mână se schimbă și el", () => {
  const base = [row("Base", 564, 500, "A"), row("Ripiano", 560, 480, "A"), row("Schienale", 9, 9, "H")];
  const old = [row("Base", 564, 500, "A"), row("Ripiano", 560, 480, "Rovere"), row("Schienale", 9, 9, "A")], neu = [row("Base", 562, 500, "B"), row("Ripiano", 558, 480, "B"), row("Schienale", 9, 9, "H")];
  assert.equal(M.carry(old, base, neu, { key: x => x, fromKey: "A", toLabel: "B", scope: "all" }), 2);
  assert.deepEqual(neu.map(x => x.materiale), ["B", "Rovere", "B"]);
});
test("textele sunt complete în 7 limbi; modulul e încărcat; un stil de rând nu e definit de două foi", () => {
  const ks = Object.keys(M.I18N.ro), ph = s => (s.match(/\{\w+\}/g) || []).sort().join(); assert.equal(ks.length, 29);
  ["it", "ro", "en", "fr", "de", "pl", "es"].forEach(l => ks.forEach(k => { assert.ok(M.I18N[l][k], l + k); assert.equal(ph(M.I18N[l][k]), ph(M.I18N.ro[k]), l + k); }));
  const h = rd("index.html"); assert.ok(h.includes('src="./ebanist-matswap.js"') && rd("sw.js").includes('"./ebanist-matswap.js"'));
  [".cl-row{", ".cl-h{", ".ck-row{", ".ck-h{"].forEach(k => assert.equal(h.split("\n").filter(x => x.includes(k) && /^\s*\./.test(x)).length, 1, k));
});
