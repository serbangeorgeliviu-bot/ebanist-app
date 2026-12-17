const test = require("node:test"), assert = require("node:assert"), fs = require("fs"), path = require("path");
const O = new Function(fs.readFileSync(path.join(__dirname, "../app/ebanist-offline.js"), "utf8") + "\nreturn globalThis.EBOffline;")();

test("online → chipul nu se vede", () => {
  assert.strictEqual(O.describe({ online: true, lang: "ro" }).visible, false);
  assert.strictEqual(O.describe({ online: undefined, lang: "ro" }).visible, false);
});
test("offline fără cont: spune că datele rămân aici, fără număr de sincronizare", () => {
  const d = O.describe({ online: false, lang: "ro", loggedIn: false, pending: 3, storageOk: true });
  assert.ok(d.visible && d.canBackup && !d.warn);
  assert.ok(d.lines.some(l => /Fără cont/.test(l)));
  assert.ok(!d.lines.some(l => /3/.test(l)));
});
test("offline cu cont și proiecte nesincronizate: numărul apare; fără ele, nu", () => {
  const a = O.describe({ online: false, lang: "en", loggedIn: true, pending: 2, storageOk: true });
  assert.ok(a.lines.some(l => l.includes("2 project")));
  const b = O.describe({ online: false, lang: "en", loggedIn: true, pending: 0, storageOk: true });
  assert.strictEqual(b.lines.length, 1);
});
test("salvarea locală eșuează → avertisment roșu, nu mesajul liniștitor", () => {
  const d = O.describe({ online: false, lang: "it", loggedIn: true, pending: 1, storageOk: false });
  assert.strictEqual(d.warn, true);
  assert.strictEqual(d.lines.length, 1);
  assert.ok(/copia di sicurezza/.test(d.lines[0]));
});
test("toate cele 7 limbi au toate textele, fără {n} rămas", () => {
  for (const l of ["ro", "it", "fr", "en", "de", "pl", "es"]) {
    const d = O.describe({ online: false, lang: l, loggedIn: true, pending: 4, storageOk: true });
    assert.ok(d.title && d.lines.every(x => x && !x.includes("{n}")), l);
  }
});
