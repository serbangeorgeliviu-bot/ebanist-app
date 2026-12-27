/* D-311: numele câmpurilor pentru cititorul de ecran — partea pură.   node --test test/a11y.test.js */
const { test } = require("node:test"), assert = require("node:assert/strict"), fs = require("fs"), path = require("path");
const rd = f => fs.readFileSync(path.join(__dirname, "../app", f), "utf8");
const A = new Function(rd("ebanist-a11y.js") + "\nreturn globalThis.EBA11y;")();
test("numele într-un grup: eticheta + indicația; fără litere în indicație, poziția", () => {
  assert.equal(A.groupName("Scasso (opțional)", "X mm", 2, 4), "Scasso (opțional) — X mm");
  assert.equal(A.groupName(" Plan de\n plată (%) ", "30", 0, 3), "Plan de plată (%) — 1/3");
  assert.equal(A.groupName("Bordurare", "", 0, 1), "Bordurare");
  assert.equal(A.groupName("", "🔍 Caută: nume…", 0, 1), "Caută: nume");
  assert.equal(A.groupName("Nume", "Nume", 0, 1), "Nume"); assert.equal(A.groupName("", "", 0, 1), "");
});
test("textele: aceleași chei, nevide, în 7 limbi; modulul e în pagină și în SHELL", () => {
  const k = Object.keys(A.T.en).sort(); assert.deepEqual(Object.keys(A.T).sort(), ["de", "en", "es", "fr", "it", "pl", "ro"]);
  for (const l in A.T) { assert.deepEqual(Object.keys(A.T[l]).sort(), k, l); for (const x of k) assert.ok(A.T[l][x].trim(), l + x); }
  assert.ok(rd("sw.js").includes('"./ebanist-a11y.js"')); assert.ok(rd("index.html").includes('src="./ebanist-a11y.js"'));
});
