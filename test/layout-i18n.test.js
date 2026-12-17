/* D-236: mesajele fixe din validateLayout/validateFit se traduc (cele cu coadă dinamică rămân în română) */
const test = require("node:test"), assert = require("node:assert"), fs = require("fs"), path = require("path"), vm = require("vm");
const S = vm.createContext({ console, Math, JSON });
vm.runInContext(fs.readFileSync(path.join(__dirname, "../app/ebanist-au-i18n.js"), "utf8"), S);
const { AU_I18N, auTx } = S;
const LANGS = ["it", "en", "fr", "de", "pl", "es"];
test("mesaj fix complet se traduce în toate limbile", () => {
  const s = "spate: `backCols` nu conține nicio coloană validă";
  LANGS.forEach(l => assert.notStrictEqual(auTx(s, l), s, l));
  assert.strictEqual(auTx(s, "ro"), s);
});
test("coadă statică după etichetă: eticheta rămâne", () => {
  LANGS.forEach(l => {
    const o = auTx("front 2: `vents` trebuie să fie o listă", l);
    assert.ok(o.startsWith("front 2: "), l + " " + o);
    assert.ok(!/trebuie/.test(o), l);
  });
});
test("mesaj dinamic necunoscut trece neschimbat", () => {
  const s = "ceva necunoscut 123 mm";
  assert.strictEqual(auTx(s, "it"), s);
});
test("aceleași chei în toate limbile, fără diacritice românești", () => {
  const k0 = Object.keys(AU_I18N.it).sort().join("|");
  LANGS.forEach(l => assert.strictEqual(Object.keys(AU_I18N[l]).sort().join("|"), k0, l));
  LANGS.forEach(l => Object.values(AU_I18N[l]).forEach(v => assert.ok(!/[ăâșț]/.test(v), l + ": " + v)));
});
