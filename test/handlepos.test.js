/* Poziția mânerelor aleasă de om (D-298): hdlRef/hdlY/hdlX/hdlDir la uși, hdsRef/hdsY la sertare, fronts[].hy la o ușă.   node --test handlepos.test.js */
const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("fs"), vm = require("vm"), path = require("path");
const E = require("./engine.js");
const S = E.appEngine(), MM = E.MM, APP = path.join(__dirname, "..", "app");
vm.runInContext(fs.readFileSync(path.join(APP, "ebanist-ops.js"), "utf8"), S, { filename: "ebanist-ops.js" });
const J = o => JSON.parse(JSON.stringify(o));
S.handleIsProfile = () => false;
S.state.settings = { panelL: 2800, panelW: 2070, kerf: 4, matBody: "__b", matFront: "__b", matBack: "__k", matOvr: {}, matAdd: [MM("__b", 18), MM("__k", 3)], hwProd: { guida: "blum_tandem" } };
function gen(cfg) {
  const full = Object.assign({ type: "standard", name: "P", matBody: "__b", matFront: "__b", matBack: "__k", plinth: 0, L: 600, H: 1600, P: 600, tram: 0, shelves: 0, doors: 1, doorHinge: ["left"], drawers: 0, back: 1, handles: "maniglia" }, cfg);
  const b = S.buildModule(full), o = J(S.generateOperations({ boxes: b.boxes, cfg: full, G: S.deriveCarcass(S.carcassParams(full, {})) }));
  const box = b.boxes.filter(x => x.role === "frontale" || x.role === "cassetto_frontale");
  return { b, o, m: o.hw.filter(h => h.type === "maniglia"), warn: o.warnings.filter(w => w.k === "opsHandlePos").length, box, rows: J(b.pieces) };
}

test("fără câmpuri: exact ca înainte; distinta nu depinde niciodată de mâner", () => {
  const a = gen({}), b = gen({ hdlRef: "top", hdlY: 400, hdlX: 60 });
  assert.deepEqual(gen({ hdlRef: "top" }).o, a.o, "referință fără cotă = automat");
  assert.deepEqual(gen({ hdlRef: "prostii", hdlY: 400 }).o, a.o);
  assert.deepEqual(a.rows, b.rows); assert.notDeepEqual(a.o, b.o);
});
test("cele patru referințe dau centrul cerut, iar găurile îl urmează", () => {
  const D = gen({}).box[0], y = c => { const r = gen(c); assert.equal(r.warn, 0, JSON.stringify(c)); return r.m[0].w[1]; };
  assert.equal(y({ hdlRef: "top", hdlY: 300 }), D.y1 - 300);
  assert.equal(y({ hdlRef: "bottom", hdlY: 300 }), D.y0 + 300);
  assert.equal(y({ hdlRef: "center" }), (D.y0 + D.y1) / 2);
  assert.equal(y({ hdlRef: "base", hdlY: 950 }), 950);
  const r = gen({ hdlRef: "base", hdlY: 950, hdlX: 55 }), pc = r.o.pieces.find(p => (p.operations || []).some(q => q.note === "maniglia"));
  const h = pc.operations.filter(q => q.note === "maniglia"); assert.equal(h.length, 2);
  assert.equal(Math.hypot(h[0].x - h[1].x, h[0].y - h[1].y), 128);
  assert.equal(D.x1 - r.m[0].w[0], 55); assert.equal(r.m[0].e, 55);
});
test("orizontal: gaura cea mai apropiată stă la hdlX de muchia liberă, pe ambele sensuri de deschidere", () => {
  for (const hg of ["left", "right"]) {
    const r = gen({ hdlDir: "h", hdlX: 50, hdlRef: "base", hdlY: 900, doorHinge: [hg] }), D = r.box[0], m = r.m[0];
    assert.equal(r.warn, 0); assert.equal(m.vertical, false); assert.equal(m.w[1], 900);
    assert.equal(hg === "left" ? D.x1 - (m.w[0] + 64) : m.w[0] - 64 - D.x0, 50);
  }
});
test("o poziție imposibilă nu mută mânerul pe ascuns: rămâne cea automată și se spune", () => {
  const a = gen({});
  for (const c of [{ hdlRef: "base", hdlY: 1590 }, { hdlRef: "top", hdlY: 20 }, { hdlX: 595 }]) {
    const r = gen(c); assert.equal(r.warn, 1, JSON.stringify(c)); assert.deepEqual(r.m, a.m);
  }
});
test("peste cupa balamalei: refuzat", () => {
  const a = gen({}), cup = a.o.hw.find(h => h.type === "cerniera"), D = a.box[0];
  const r = gen({ hdlX: D.x1 - cup.w[0], hdlRef: "base", hdlY: cup.w[1] + 64 });
  assert.equal(r.warn, 1); assert.deepEqual(r.m, a.m);
});
test("sertare: de la marginea de sus sau la mijloc", () => {
  const c = { doors: 0, drawers: 3, H: 900 }, t1 = gen({ ...c, hdsRef: "top", hdsY: 35 }), t2 = gen({ ...c, hdsRef: "center" });
  assert.equal(t1.m.length, 3);
  t1.m.forEach(m => { const f = t1.box.find(b => m.w[1] > b.y0 && m.w[1] < b.y1); assert.equal(+(f.y1 - m.w[1]).toFixed(6), 35); });
  t2.m.forEach(m => { const f = t2.box.find(b => m.w[1] > b.y0 && m.w[1] < b.y1); assert.ok(Math.abs((f.y1 + f.y0) / 2 - m.w[1]) < 1e-6); });
  assert.equal(gen({ ...c, hdsRef: "top", hdsY: 900 }).warn, 3);
});
test("ușă pe pantă: marginea de sus e muchia mai scundă", () => {
  const r = gen({ topProfile: { axis: "x", h0: 1600, h1: 1267 }, hdlRef: "top", hdlY: 200 });
  assert.equal(r.m.length, 1); assert.ok(r.warn === 0 && r.m[0].w[1] < 1400, JSON.stringify(r.m[0].w));
});
test("cote absolute: fiecare ușă cu înălțimea ei; în afara ușii = eroare", () => {
  const F = [{ x: 0, y: 0, w: 298, h: 1600, hinge: "left", hy: 700 }, { x: 302, y: 0, w: 298, h: 1600, hinge: "right", hy: 1100 }];
  const r = gen({ doors: 2, fronts: F }); assert.equal(r.warn, 0); assert.deepEqual(r.m.map(m => m.w[1]).sort((a, b) => a - b), [700, 1100]);
  assert.throws(() => gen({ doors: 2, fronts: [{ ...F[0], hy: 1700 }, F[1]] }), /mânerul/);
});
test("shaker: poziția aleasă rămâne pe lemn", () => {
  const c = { front: "shaker", matBack: "__b" }, a = gen(c);
  assert.equal(gen({ ...c, hdlRef: "center" }).warn, 0, "pe montant");
  for (const x of [{ hdlX: 90 }, { hdlRef: "center", hdlDir: "h" }]) { const r = gen({ ...c, ...x }); assert.equal(r.warn, 1); assert.deepEqual(r.m, a.m); }
  assert.equal(gen({ ...c, hdlRef: "top", hdlY: 35, hdlDir: "h" }).warn, 0, "pe traversa de sus");
});
test("panoul fix (D-297) nu are mâner: înălțimea scrisă pe el nu contează și nu e eroare", () => {
  const F = [{ x: 0, y: 0, w: 298, h: 1600, fixed: true, hy: 5000 }, { x: 302, y: 0, w: 298, h: 1600, hinge: "right", hy: 1100 }], r = gen({ doors: 2, fronts: F });
  assert.deepEqual(r.m.map(m => m.w[1]), [1100]);
});
