"use strict";
/* D-213 — textele simulatorului CNC: 7 limbi, aceleași substituții, aceleași liste cu «|». */
const test = require("node:test"), assert = require("node:assert/strict");
require("../app/ebanist-cnc-i18n.js"); const { CNC_I18N_RAW: T, CNC_I18N, CNC_LANGS } = globalThis;
const subs = s => (String(s).match(/\{\d+\}/g) || []).sort().join(",");
test("fiecare cheie are toate cele 7 limbi, nevide", () => {
  assert.deepEqual(CNC_LANGS, ["it", "ro", "en", "fr", "de", "pl", "es"]);
  Object.keys(T).forEach(k => { assert.equal(T[k].length, 7, k); T[k].forEach((v, i) => assert.ok(typeof v === "string" && v.trim(), k + "/" + CNC_LANGS[i])); });
});
test("aceleași {substituții} în toate limbile", () => {
  Object.keys(T).forEach(k => { const a = subs(T[k][0]); T[k].forEach((v, i) => assert.equal(subs(v), a, k + "/" + CNC_LANGS[i])); });
});
test("listele cu «|» au același număr de părți în toate limbile", () => {
  const want = { cnCols: 5, cnToolCols: 5, cnTypes: 5, cnView: 5, cnLb: 7 };
  Object.keys(want).forEach(k => T[k].forEach((v, i) => assert.equal(v.split("|").length, want[k], k + "/" + CNC_LANGS[i])));
});
test("tabelul desfăcut pe limbă are aceleași chei", () => {
  const n = Object.keys(T).length; CNC_LANGS.forEach(l => assert.equal(Object.keys(CNC_I18N[l]).length, n));
});
test("toate avertismentele planificatorului au text (cnW_<cod>) și toate notele (cnN_<cod>)", () => {
  ["helix", "noTool", "noH", "noDisc", "noGroove", "millBig", "contour", "file", "unknown"].forEach(c => assert.ok(T["cnW_" + c], c));
  ["none", "noDims", "badModel", "skipped", "est"].forEach(c => assert.ok(T["cnN_" + c], c));
});
