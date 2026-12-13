/* ebanist-cncwrite.js — dus-întors: Modelul de Operații → fișier → cititor → aceleași găuri la 0,1 mm (D-211, S.2). */
const { test, describe } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("fs"), vm = require("vm"), path = require("path");
const E = require("./engine.js"), S = E.appEngine(), MM = E.MM;
vm.runInContext(fs.readFileSync(path.join(__dirname, "..", "app", "ebanist-ops.js"), "utf8"), S, { filename: "ebanist-ops.js" });
const load = (n, g) => new Function(fs.readFileSync(path.join(__dirname, "../app/" + n), "utf8") + "\nreturn globalThis." + g + ";")();
const R = load("ebanist-cncread.js", "EBCncRead"), W = load("ebanist-cncwrite.js", "EBCncWrite");

function gen(cfg) {
  S.handleIsProfile = () => false;
  S.state.settings = { panelL: 2800, panelW: 2070, kerf: 4, matBody: "__b", matFront: "__b", matBack: "__k", matOvr: {}, matAdd: [MM("__b", 18), MM("__k", 3), MM("__k8", 8)], hwProd: { guida: "blum_tandem" } };
  const full = Object.assign({ name: "M", matBody: "__b", matFront: "__b", matBack: "__k" }, cfg);
  const b = S.buildModule(full), G = S.deriveCarcass(S.carcassParams(full, {}));
  return JSON.parse(JSON.stringify(S.generateOperations({ boxes: b.boxes, cfg: full, G })));
}
const ARM = { type: "standard", L: 1000, H: 2200, P: 600, plinth: 80, tram: 1, shelves: 3, drawers: 0, doors: 2, back: 1, hang: 0, support: "zoccolo", shelfType: "mobile" };
const CASE = {
  "armadio 2 ante": ARM,
  "base a cassetti": { ...ARM, L: 600, H: 720, P: 560, tram: 0, shelves: 0, doors: 0, drawers: 3 },
  "libreria": { ...ARM, L: 1200, H: 1800, P: 350, doors: 0, shelfType: "fisso" },
  "sospeso push": { ...ARM, L: 900, H: 600, P: 350, support: "sospeso", plinth: 0, tram: 0, handles: "push", shelves: 1 }
};
const r1 = v => Math.round(v * 10) / 10;
const key = o => [r1(o.x), r1(o.y), r1(o.dia), r1(o.depth)].join();

for (const [nome, cfg] of Object.entries(CASE)) describe(nome, () => {
  const o = gen(cfg);
  test("fiecare piesă: .cix și .tcn se citesc înapoi cu aceleași găuri (x, y, Ø, adâncime) la 0,1 mm", () => {
    let total = 0;
    for (const p of o.pieces) {
      const exp = p.operations.filter(x => x.type === "drill" && x.face === 5).map(x => ({ x: x.x, y: x.y, dia: x.dia, depth: x.through ? p.thickness : x.depth })).map(key).sort();
      const cix = R.parse(W.toCix(p).text), tcn = R.parseTcn(W.toTcn(p).text);
      assert.strictEqual(cix.ok, true, p.role + JSON.stringify(cix.errors)); assert.strictEqual(tcn.ok, true, p.role + JSON.stringify(tcn.errors));
      assert.deepStrictEqual([cix.piece.L, cix.piece.W, cix.piece.T], [r1(p.length), r1(p.width), r1(p.thickness)], p.role);
      assert.deepStrictEqual([tcn.piece.L, tcn.piece.W, tcn.piece.T], [r1(p.length), r1(p.width), r1(p.thickness)], p.role);
      assert.deepStrictEqual(cix.ops.filter(q => q.kind === "bore").map(key).sort(), exp, p.role + " .cix");
      assert.deepStrictEqual(tcn.ops.filter(q => q.kind === "bore").map(key).sort(), exp, p.role + " .tcn");
      total += exp.length;
    }
    assert.ok(total > 0);
  });
  test("operațiile nescrise (canturi, fața 6, caneluri) sunt raportate, nu pierdute în tăcere", () => {
    for (const p of o.pieces) {
      const n = p.operations.filter(x => !(x.type === "drill" && x.face === 5)).length;
      assert.strictEqual(W.toCix(p).skipped.length, n, p.role); assert.strictEqual(W.toTcn(p).skipped.length, n, p.role);
    }
  });
  test("determinist: același model → același text", () => {
    const a = gen(cfg), b = gen(cfg);
    a.pieces.forEach((p, i) => { assert.strictEqual(W.toCix(p).text, W.toCix(b.pieces[i]).text); assert.strictEqual(W.toTcn(p).text, W.toTcn(b.pieces[i]).text); });
  });
});
test("străpungere: avertisment că TTP/#1001 sunt deduse; .cix: DP = grosime", () => {
  const p = { role: "t", length: 100, width: 50, thickness: 8, operations: [{ type: "drill", face: 5, x: 10, y: 10, dia: 4, depth: 3, through: true, id: "a" }] };
  const c = W.toCix(p); assert.ok(c.warnings.some(w => /dedusă/.test(w))); const m = R.parse(c.text); assert.strictEqual(m.ops[0].depth, 8); assert.strictEqual(m.ops[0].raw.TTP, "1");
  const t = R.parseTcn(W.toTcn(p).text); assert.strictEqual(t.ops[0].depth, 8);
});
test("piesă fără dimensiuni → nimic scris", () => { assert.strictEqual(W.toCix({}).text, ""); assert.strictEqual(W.toTcn(null).text, ""); });

/* ---- D-215: toCixPlan (din plan) ---- */
{
  const T2 = require("node:test"), A2 = require("node:assert/strict");
  require("../app/ebanist-cncplan.js"); require("../app/ebanist-cncsim.js"); require("../app/ebanist-cncread.js"); require("../app/ebanist-cncwrite.js");
  const Pl = globalThis.EBCncPlan, Wr = globalThis.EBCncWrite, Rd = globalThis.EBCncRead;
  const pc = { length: 600, width: 400, thickness: 18, operations: [
    { id: "d1", type: "drill", face: 5, x: 37, y: 37, dia: 5, depth: 13 }, { id: "d2", type: "drill", face: 5, x: 100, y: 100, dia: 8, depth: 18, through: true },
    { id: "g1", type: "groove", face: 5, from: { x: 50, y: 200 }, to: { x: 550, y: 200 }, width: 6, depth: 8 },
    { id: "m1", type: "mill", face: 5, shape: "rect", x: 300, y: 300, w: 80, d: 60, depth: 10 },
    { id: "e1", type: "drill", face: 1, x: 100, y: 0, z: 9, dia: 8, depth: 20 }, { id: "f6", type: "drill", face: 6, x: 80, y: 80, dia: 5, depth: 10 } ] };
  T2("toCixPlan: găuri + canal + buzunar scrise, cant și fața 6 nescrise cu motiv", () => {
    const S = Pl.plan(pc, null), w = Wr.toCixPlan(S);
    A2.equal(w.skipped.length, 2); A2.ok(/NAME=ROUT/.test(w.text) && /NAME=BG/.test(w.text) && /VALUE="Groove"/.test(w.text) && /VALUE="Inner Tooling"/.test(w.text));
    const M = Rd.parse(w.text); A2.ok(M.ok, JSON.stringify(M.errors));
    A2.equal(M.ops.filter(o => o.kind === "bore").length, 2); A2.ok(M.ops.filter(o => o.kind === "route").length >= 2);
    A2.equal(M.piece.L, 600); A2.equal(M.piece.W, 400);
  });
  T2("toCixPlan: determinist și fără plan → text gol", () => {
    const S = Pl.plan(pc, null); A2.equal(Wr.toCixPlan(S).text, Wr.toCixPlan(Pl.plan(pc, null)).text);
    A2.equal(Wr.toCixPlan({ ok: false }).text, "");
  });
}
test("toCixPlan: avertizează că punțile nu sunt scrise", () => {
  require("../app/ebanist-cncnest.js"); require("../app/ebanist-cncplan.js");
  const N = globalThis.EBCncNest, P = globalThis.EBCncPlan;
  const part = (id, L, Wd) => ({ id, name: id, L, W: Wd, T: 18, mat: "M", grain: false, ops: [] });
  const mk = tabs => { const R = N.nest([part("a", 600, 300)], { tabs }); return W.toCixPlan(P.plan(N.sheetPiece(R.sheets[0], R.opts), null)); };
  assert.ok(mk(true).warnings.some(w => /punțile \(tabs\) NU/.test(w))); assert.ok(!mk(false).warnings.some(w => /punțile \(tabs\)/.test(w)));
});

/* ---- D-220: export cu ipoteze (cant + fața 6) ---- */
test("toCixPlan opts: implicit nimic nou; face6 → al doilea program; edges → BG SIDE 1–4 cu avertisment", () => {
  require("../app/ebanist-cncplan.js"); require("../app/ebanist-cncsim.js"); require("../app/ebanist-cncread.js");
  const P = globalThis.EBCncPlan, Rd = globalThis.EBCncRead;
  const pc = { length: 600, width: 400, thickness: 18, operations: [
    { id: "d1", type: "drill", face: 5, x: 37, y: 37, dia: 5, depth: 13 },
    { id: "e1", type: "drill", face: 1, x: 100, y: 0, z: 9, dia: 8, depth: 20 },
    { id: "f6", type: "drill", face: 6, x: 80, y: 80, dia: 5, depth: 10 } ] };
  const S = P.plan(pc, null), a = W.toCixPlan(S), b = W.toCixPlan(S, { face6: true, edges: true });
  assert.strictEqual(a.skipped.length, 2); assert.strictEqual(a.text6 || "", ""); assert.ok(!/SIDE,VALUE=1/.test(a.text));
  assert.strictEqual(b.skipped.length, 0); assert.strictEqual(b.written, 2); assert.strictEqual(b.written6, 1);
  assert.ok(/SIDE,VALUE=1\b/.test(b.text)); assert.ok(b.warnings.some(w => /IPOTEZĂ/.test(w)) && b.warnings.some(w => /fața 6/.test(w)));
  const M6 = Rd.parse(b.text6); assert.ok(M6.ok, JSON.stringify(M6.errors));
  assert.strictEqual(M6.ops.length, 1); assert.strictEqual(M6.ops[0].y, 320); assert.strictEqual(M6.ops[0].side, 0);
  const M = Rd.parse(b.text); assert.ok(M.ok); assert.deepStrictEqual(M.ops.map(o => o.side), [0, 1]);
  assert.strictEqual(M.ops[1].x, 100); assert.strictEqual(M.ops[1].z, 9);
  assert.strictEqual(b.text, W.toCixPlan(S, { face6: true, edges: true }).text);
});
