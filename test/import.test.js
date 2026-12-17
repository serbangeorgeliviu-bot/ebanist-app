"use strict";
const test = require("node:test");
const assert = require("node:assert");
const fs = require("fs"), path = require("path");
const { sanitizeProject } = new Function(fs.readFileSync(path.join(__dirname, "../app/ebanist-import.js"), "utf8") + "\nreturn globalThis.EBImport;")();

test("sanitizeProject: nu e proiect → ok:false", () => {
  assert.strictEqual(sanitizeProject(null).ok, false);
  assert.strictEqual(sanitizeProject([]).ok, false);
  assert.strictEqual(sanitizeProject({ name: "x" }).ok, false);
  assert.strictEqual(sanitizeProject({ pieces: [] }).ok, false);
});

test("sanitizeProject: scoate cheile care otrăvesc prototipul", () => {
  const o = JSON.parse('{"name":"P","pieces":[],"__proto__":{"polluted":1},"x":{"constructor":{"prototype":{"p":1}}}}');
  const r = sanitizeProject(o);
  assert.ok(r.ok);
  assert.strictEqual(({}).polluted, undefined);
  assert.ok(!Object.prototype.hasOwnProperty.call(r.project, "__proto__"));
  assert.ok(!("constructor" in r.project.x) || r.project.x.constructor === Object);
  assert.ok(r.warnings.some(w => w.startsWith("keys:")));
});

test("sanitizeProject: piese cu cote ne-numerice sau absurde sunt scoase, restul păstrate fără rotunjire", () => {
  const r = sanitizeProject({ name: "P", pieces: [
    { lung: 800.25, larg: "400.5", pz: "3", modulo: "<img src=x onerror=alert(1)>", elemento: "Fianco" },
    { lung: "<script>", larg: 100, pz: 1 },
    { lung: 100, larg: 0, pz: 1 },
    { lung: 99999, larg: 10, pz: 1 },
    null, 7
  ] });
  assert.ok(r.ok);
  assert.strictEqual(r.project.pieces.length, 1);
  const x = r.project.pieces[0];
  assert.strictEqual(x.lung, 800.25);       // fără rotunjire la import
  assert.strictEqual(x.larg, 400.5);
  assert.strictEqual(x.pz, 3);
  assert.strictEqual(typeof x.modulo, "string");   // textul rămâne text (randarea îl escapează)
  assert.ok(r.warnings.includes("pieces-bad:5"));
});

test("sanitizeProject: caractere de control și direcționale scoase; text lung tăiat", () => {
  const r = sanitizeProject({ name: "A\u0000B\u202EC", client: "x".repeat(9000), pieces: [{ lung: 10, larg: 10, pz: 1, bordo: "2L+2C" }] });
  assert.strictEqual(r.project.name, "ABC");
  assert.strictEqual(r.project.client.length, 200);
  assert.strictEqual(r.project.pieces[0].bordo, "2L+2C");
});

test("sanitizeProject: adâncime excesivă → tăiat cu avertisment, fără excepție", () => {
  let deep = {}; const root = { name: "P", pieces: [], deep };
  for (let i = 0; i < 100; i++) { deep.n = {}; deep = deep.n; }
  const r = sanitizeProject(root);
  assert.ok(r.ok);
  assert.ok(r.warnings.includes("truncated"));
});

test("sanitizeProject: nu schimbă alte câmpuri (survey, cfg)", () => {
  const r = sanitizeProject({ name: "P", pieces: [], survey: { walls: [{ len: 3000.123 }] }, cfgs: { a: { W: 600.55 } } });
  assert.strictEqual(r.project.survey.walls[0].len, 3000.123);
  assert.strictEqual(r.project.cfgs.a.W, 600.55);
});

test("sanitizeProject: câmpurile-șir ale piesei există mereu (lista citește materiale direct)", () => {
  const r = sanitizeProject({ name: "P", pieces: [{ lung: 500, larg: 300, pz: 2 }] });
  const x = r.project.pieces[0];
  assert.strictEqual(x.materiale, ""); assert.strictEqual(x.bordo, ""); assert.strictEqual(x.modulo, ""); assert.strictEqual(x.elemento, "");
});
