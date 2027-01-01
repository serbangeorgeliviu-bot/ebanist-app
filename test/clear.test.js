/* «Se deschide tot?» (D-302, 5.208.0): partea pură.   node --test clear.test.js */
const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("fs"), path = require("path");
require("../app/ebanist-clear.js");
const C = globalThis.EBClear, rd = f => fs.readFileSync(path.join(__dirname, "../app", f), "utf8");
const vm = require("vm"), ctx = {}; ctx.self = ctx; vm.createContext(ctx); vm.runInContext(rd("ebanist-decor.js"), ctx);
const CAT = ctx.EBDecor.CATALOG;
const R = (x0, y0, x1, y1) => [{ x: x0, y: y0 }, { x: x1, y: y0 }, { x: x1, y: y1 }, { x: x0, y: y1 }];
/* corp pe peretele de sus, cu fața spre +y */
const M = (name, x, w, d, o = {}) => Object.assign({ name, yLo: 0, yHi: 870, foot: R(x, 0, x + w, d), n: { x: 0, y: 1 }, wall: 0, off: 0, aisle: true, swings: [] }, o);
const drw = (x, w, y, l) => ({ kind: "drawer", yLo: 100, yHi: 400, poly: R(x, y, x + w, y + l) });
const room = d => [{ i: 0, a: { x: 0, y: 0 }, b: { x: 4000, y: 0 } }, { i: 2, a: { x: 4000, y: d }, b: { x: 0, y: d } }];
const D = (t, x, z, o = {}) => Object.assign({ t, x, y: 0, z, r: 0, s: 1 }, o);
const go = o => C.check(Object.assign({ mods: [], frames: room(4000), decor: [], catalog: CAT }, o));

test("sertar în scaun: lovitură numai când scaunul e în cursa lui, la înălțimea lui", () => {
  const m = M("B", 0, 600, 560, { swings: [drw(0, 600, 580, 500)] });
  assert.deepEqual(go({ mods: [m], decor: [D("chair", 300, 1200)] }).hits, [{ t: "drawer", a: "B", d: "chair" }]);
  assert.equal(go({ mods: [m], decor: [D("chair", 300, 1080 + 270 - 5)] }).hits.length, 0, "atingere sub 10 mm");
  assert.equal(go({ mods: [m], decor: [D("chair", 300, 1500)] }).hits.length, 0);
  assert.equal(go({ mods: [m], decor: [D("vase", 300, 900, { y: 900 })] }).hits.length, 0, "vaza stă pe blat, sertarul trece pe dedesubt");
  assert.equal(go({ mods: [m], decor: [D("rug", 300, 1200), D("curtain", 300, 900)] }).hits.length, 0, "covorul și perdeaua nu opresc");
  assert.equal(go({ mods: [m], decor: [D("chair", 300, 1200), D("chair", 200, 1200)] }).hits.length, 1, "același tip se spune o dată");
});

test("amprenta decorului se rotește ca în vizor", () => {
  const b = C.decorBox(D("coffee", 0, 0, { r: 90 }), CAT).foot, w = Math.max(...b.map(q => q.x)) - Math.min(...b.map(q => q.x));
  assert.ok(Math.abs(w - 600) < 1e-6);
  const c = C.decorBox(D("coffee", 0, 0, { r: 30 }), CAT).foot[1];      /* capătul din dreapta-spate: x' = x·cos + z·sin, z' = −x·sin + z·cos */
  assert.ok(Math.abs(c.x - (550 * Math.cos(Math.PI / 6) - 300 * .5)) < 1e-6 && Math.abs(c.y - (-550 * .5 - 300 * Math.cos(Math.PI / 6))) < 1e-6);
});

test("trecerea: perete, corp din față, canapea; pragul se schimbă; suspendatul nu îngustează", () => {
  const m = M("B", 0, 600, 600, { swings: [drw(0, 600, 620, 500)] });
  assert.deepEqual(go({ mods: [m], frames: room(1400) }).pass, [{ a: "B", mm: 800, open: 280, wall: 3 }]);
  assert.equal(go({ mods: [m], frames: room(1500) }).pass.length, 0, "exact 900 e destul");
  assert.equal(go({ mods: [m], frames: room(1400), passMin: 800 }).pass.length, 0);
  const isl = M("I", 0, 600, 0, { foot: R(0, 1300, 600, 1900), off: 1300, n: { x: 0, y: 1 } });
  const r = go({ mods: [m, isl] }).pass; assert.equal(r.length, 1); assert.equal(r[0].b, "I"); assert.equal(r[0].mm, 700);
  assert.equal(go({ mods: [m, Object.assign({}, isl, { yLo: 1400, yHi: 2100 })] }).pass.length, 0);
  assert.equal(go({ mods: [m], decor: [D("coffee", 300, 1600)] }).pass[0].d, "coffee");
  assert.equal(go({ mods: [m], decor: [D("chair", 300, 1500)] }).pass.length, 0, "scaunul se trage");
  assert.equal(go({ mods: [m], frames: room(850) }).pass.length, 0, "sub 300 mm e colț mort");
});

test("un șir de corpuri dă o singură trecere, cea mai strâmtă; cel de lângă nu e în față", () => {
  const p = go({ mods: [M("A", 0, 600, 600), M("B", 600, 600, 650), M("C", 1200, 600, 560)], frames: room(1400) }).pass;
  assert.equal(p.length, 1); assert.equal(p[0].a, "B"); assert.equal(p[0].mm, 750); assert.equal(p[0].open, null);
});

test("nu se deschid în același timp: numai când cursele se suprapun", () => {
  const a = M("A", 0, 600, 600, { swings: [drw(0, 600, 600, 500)] }), b = M("B", 0, 0, 0, { foot: R(700, 1000, 1300, 1600), swings: [drw(400, 300, 1000, 600)] });
  assert.deepEqual(go({ mods: [a, b] }).both, [{ a: "A", b: "B" }]);
  assert.equal(go({ mods: [a, M("C", 600, 600, 600, { swings: [drw(600, 600, 600, 500)] })] }).both.length, 0, "vecinele nu se ating");
});

test("tipurile de decor există, pragul stă în limite, textele sunt complete în 7 limbi", () => {
  [...C.SOFT, ...C.FIXED].forEach(k => assert.ok(CAT[k], k));
  assert.deepEqual([undefined, "x", 100, 9999, 800, "750"].map(C.passMin), [900, 900, 900, 900, 800, 750]);
  const L = ["it", "ro", "en", "fr", "de", "pl", "es"], ks = Object.keys(C.I18N.ro), ph = s => (s.match(/\{\w+\}/g) || []).sort().join();
  assert.equal(ks.length, 16);
  L.forEach(l => ks.forEach(k => { assert.ok(C.I18N[l][k], l + k); assert.equal(ph(C.I18N[l][k]), ph(C.I18N.ro[k]), l + k); }));
  assert.ok(rd("sw.js").includes('"./ebanist-clear.js"') && rd("index.html").includes('src="./ebanist-clear.js"'));
});

/* D-336: canatul ușii camerei */
const leaf = (o = {}) => Object.assign({ id: "d", name: "Porta", wall: 2, yLo: 0, yHi: 2100, poly: [0, 15, 30, 45, 60, 75, 90].reduce((P, a) => { const r = a * Math.PI / 180; P.push({ x: 1000 + 900 * Math.cos(r), y: 3000 - 900 * Math.sin(r) }); return P; }, [{ x: 1000, y: 3000 }]) }, o);
test("D-336: canatul deschis lovește corp, scaun, stâlp, alt perete; două lucruri care se întâlnesc numai deschise merg la «nu în același timp»", () => {
  const f = room(3000).map((q, i) => Object.assign(q, { n: { x: 0, y: i ? -1 : 1 } })), g = o => go(Object.assign({ frames: f, leaves: [leaf()] }, o));
  assert.deepEqual(g({}).hits, []);
  assert.deepEqual(g({ mods: [M("B", 1100, 600, 2200)] }).hits, [{ t: "leaf", o: "d", a: "Porta", b: "B" }]);
  assert.equal(g({ mods: [M("S", 1100, 600, 2200, { yLo: 2200, yHi: 2500 })] }).hits.length, 0, "corpul suspendat e deasupra ușii");
  assert.equal(g({ decor: [D("chair", 1300, 2500)] }).hits[0].d, "chair"); assert.equal(g({ decor: [D("rug", 1300, 2500)] }).hits.length, 0);
  assert.equal(g({ solids: [{ name: "Stâlp", yLo: 0, yHi: 2500, foot: R(1200, 2700, 1400, 3000) }] }).hits[0].b, "Stâlp");
  assert.equal(go({ frames: [{ i: 0, a: { x: 0, y: 2500 }, b: { x: 4000, y: 2500 }, n: { x: 0, y: 1 } }], leaves: [leaf()] }).hits[0].wall, 1);
  const b = g({ mods: [M("B", 1000, 600, 1700, { swings: [drw(1000, 600, 1700, 600)] })] }); assert.equal(b.hits.length, 0); assert.deepEqual(b.both, [{ a: "Porta", b: "B", o: "d" }]);
  assert.equal(go({ leaves: [leaf(), leaf()] }).both.length, 0, "canaturile aceleiași uși"); assert.equal(go({ leaves: [leaf(), leaf({ id: "e" })] }).both.length, 1);
});
