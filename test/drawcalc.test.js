/* D-222 — calculatorul de sertare: aceleași cote ca motorul aplicației (un corp real cu aceleași sertare). */
"use strict";
const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("fs"), vm = require("vm"), path = require("path");
const E = require("./engine.js");
const S = E.appEngine(), MM = E.MM;
vm.runInContext(fs.readFileSync(path.join(__dirname, "..", "app", "ebanist-drawcalc.js"), "utf8"), S, { filename: "ebanist-drawcalc.js" });
const C = S.EBDrawCalc;
S.state.settings = { panelL: 2800, panelW: 2070, kerf: 4, matBody: "__b", matFront: "__b", matBack: "__k", matOvr: {},
  matAdd: [MM("__b", 18), MM("__k", 3), MM("__k8", 8)], hwProd: { guida: "blum_tandem" } };
const ctx = { build: c => S.buildModule(Object.assign({ matBody: "__b", matFront: "__b", matBack: "__k" }, c)),
  drawSys: S.drawSys, ids: ["legno", "legrabox", "tandembox", "matrix", "nessuno"], t: 18 };
const REAL = { name: "M", type: "standard", L: 800, H: 720, P: 500, plinth: 0, tram: 0, shelves: 0, doors: 0, drawers: 3, back: 1, hang: 0,
  drawerDist: "uguali", matBody: "__b", matFront: "__b", matBack: "__k" };
const dims = (rows, k) => rows.filter(p => p.k === k).map(p => [p.lung, p.larg, p.pz]);

test("sisteme: «numai frontal» nu se listează; metalul are coduri de înălțime ordonate", () => {
  const L = C.systems(ctx);
  assert.ok(!L.find(x => x.id === "nessuno"));
  const t = L.find(x => x.id === "tandembox");
  assert.ok(t.metal && t.codes.length >= 3);
  assert.deepEqual(t.codes.map(c => c.h), t.codes.map(c => c.h).sort((a, b) => a - b));
});

test("metal: fundul și spatele = ale unui corp real cu aceleași sertare (Tandembox, cod D)", () => {
  const r = C.calc(ctx, [{ w: 800, d: 500, sys: "tandembox", sets: [{ n: 3, h: "D" }] }]);
  const g = r.groups[0]; assert.ok(g.ok, JSON.stringify(g.warn)); assert.equal(g.code, "D");
  const real = S.buildModule({ ...REAL, drawerSys: "tandembox" }).pieces;
  const want = k => real.filter(p => (k === "base" ? /^Fondo/ : /^Retro/).test(p.elemento)).map(p => [p.lung, p.larg, p.pz]);
  assert.deepEqual(dims(r.parts, "base"), want("base"));
  assert.deepEqual(dims(r.parts, "back"), want("back"));
});

test("lemn: front 200 → laterale, față/spate și fund ca la corpul real", () => {
  const r = C.calc(ctx, [{ w: 800, d: 500, sys: "legno", sets: [{ n: 3, h: 200 }] }]);
  const g = r.groups[0]; assert.ok(g.ok, JSON.stringify(g.warn)); assert.ok(Math.abs(g.frontH - 200) < 0.7, g.frontH);
  const kinds = new Set(r.parts.map(p => p.k)); ["base", "fb", "side"].forEach(k => assert.ok(kinds.has(k), k));
});

test("fronturile apar numai la cerere", () => {
  const row = [{ w: 800, d: 500, sys: "tandembox", sets: [{ n: 2, h: "K" }] }];
  assert.equal(C.calc(ctx, row).parts.some(p => p.k === "front"), false);
  assert.equal(C.calc(ctx, row, { fronts: true }).parts.some(p => p.k === "front"), true);
});

test("mai multe corpuri: piesele identice se adună", () => {
  const one = { w: 800, d: 500, sys: "tandembox", sets: [{ n: 2, h: "K" }] };
  const r = C.calc(ctx, [one, one]);
  const base = r.parts.filter(p => p.k === "base");
  assert.equal(base.length, 1); assert.equal(base[0].pz, 4);
});

test("corp prea puțin adânc: nu iese nicio piesă, iese motivul", () => {
  const r = C.calc(ctx, [{ w: 800, d: 150, sys: "tandembox", sets: [{ n: 2, h: "K" }] }]);
  assert.equal(r.groups[0].ok, false); assert.ok(r.groups[0].warn.length >= 1); assert.equal(r.parts.length, 0);
});

test("cod de înălțime necunoscut → avertisment, nu excepție", () => {
  const r = C.calc(ctx, [{ w: 800, d: 500, sys: "tandembox", sets: [{ n: 2, h: "ZZ" }] }]);
  assert.equal(r.groups[0].ok, false); assert.equal(r.groups[0].warn[0].k, "dcNoCode");
});

test("determinism și totaluri (suprafață, cant)", () => {
  const rows = [{ w: 800, d: 500, sys: "tandembox", sets: [{ n: 3, h: "D" }] }];
  assert.equal(JSON.stringify(C.calc(ctx, rows)), JSON.stringify(C.calc(ctx, rows)));
  const t = C.totals([{ lung: 1000, larg: 500, pz: 2, bordo: "2L+2C" }]);
  assert.equal(t.area, 1); assert.equal(t.edge, 2 * (2 * 1000 + 2 * 500) / 1000); assert.equal(t.pcs, 2);
  assert.equal(JSON.stringify(C.bands("1L")), JSON.stringify({ nL: 1, nC: 0 }));
});

test("CSV: antet + un rând pe piesă", () => {
  const out = C.csv([{ k: "base", lung: 689, larg: 426, pz: 3, bordo: "", mat: null }]).split("\n");
  assert.equal(out.length, 2); assert.equal(out[1], "base;689;426;3;;");
});
