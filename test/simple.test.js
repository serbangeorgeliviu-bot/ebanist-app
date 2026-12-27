/* D-314: Simplu / Complet.   node --test test/simple.test.js */
const { test } = require("node:test"), assert = require("node:assert/strict"), fs = require("fs"), path = require("path");
const rd = f => fs.readFileSync(path.join(__dirname, "..", f), "utf8"), APP = rd("app/index.html");
const E = new Function(rd("app/ebanist-simple.js") + "\nreturn globalThis.EBSimple;")();
test("pornirea: numai aplicația nouă începe pe Simplu; alegerea omului câștigă", () => {
  assert.equal(E.start({}), "simple"); assert.equal(E.start({ seen: true }), "full"); assert.equal(E.start({ auto: true }), "full");
  assert.equal(E.start({ seen: true, stored: "simple" }), "simple"); assert.equal(E.start({ stored: "full" }), "full"); assert.equal(E.start({ stored: "x", seen: true }), "full");
});
test("un câmp schimbat se vede, unul la valoarea de pornire nu", () => {
  assert.equal(E.isSet("bLift", "", ""), false); assert.equal(E.isSet("bLift", "hf", ""), true); assert.equal(E.isSet("bShelfStep", "320", ""), false);
  assert.equal(E.isSet("bShelfStep", "250", ""), true); assert.equal(E.isSet("bAngL", "45", ""), true); assert.equal(E.isSet("bBack", "0", "1"), true);
});
test("grupele fără câmpuri: se văd când corpul are ceva în ele", () => {
  assert.equal(E.groupSet("grpAbs", {}), false); assert.equal(E.groupSet("grpAbs", { partitions: [] }), false); assert.equal(E.groupSet("grpAbs", { fronts: [{ x: 0 , w: 400 }] }), true);
  assert.equal(E.groupSet("grpHw", { hwSel: null, led: "" }), false); assert.equal(E.groupSet("grpHw", { hwSel: { cern: "x" } }), true); assert.equal(E.groupSet("grpMatRoles", { mat: {} }), false); assert.equal(E.groupSet("grpMatRoles", { mat: { base: "x" } }), true);
});
test("câmpurile din listă există; texte în 7 limbi; modulul e în pagină și în SHELL", () => {
  for (const id of [...E.CORE, ...Object.keys(E.DEF)]) assert.ok(APP.includes(`id="${id}"`), id);
  const k = Object.keys(E.T.ro).sort(); assert.equal(Object.keys(E.T).length, 7); for (const l in E.T) assert.deepEqual(Object.keys(E.T[l]).sort(), k);
  assert.ok(rd("app/sw.js").includes('"./ebanist-simple.js"') && APP.includes('src="./ebanist-simple.js"'));
});
