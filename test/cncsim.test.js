/* ebanist-cncsim.js — geometria simulatorului (D-211, S.1b). Corpus real: CIX_CORPUS=<dosar>. */
const test = require("node:test"), assert = require("node:assert"), fs = require("fs"), path = require("path");
const load = n => new Function(fs.readFileSync(path.join(__dirname, "../app/" + n), "utf8") + "\nreturn globalThis." + (n.includes("sim") ? "EBCncSim" : "EBCncRead") + ";")();
const R = load("ebanist-cncread.js"), S = load("ebanist-cncsim.js");
const mk = ops => ({ ok: true, piece: { L: 100, W: 80, T: 18 }, ops });
const bore = (x, y, depth, dia) => ({ kind: "bore", x, y, depth, dia, side: 0, line: 1 });
const near = (a, b, e = 1e-6) => assert.ok(Math.abs(a - b) < e, a + " ≉ " + b);

test("arc: semicerc CCW trece prin sus, CW prin jos; capătul exact", () => {
  const up = S.tessArc(10, 0, -10, 0, 0, 0, true), dn = S.tessArc(10, 0, -10, 0, 0, 0, false);
  assert.deepStrictEqual(up[up.length - 1], [-10, 0]); assert.deepStrictEqual(dn[dn.length - 1], [-10, 0]);
  assert.ok(up.some(p => p[1] > 9.9)); assert.ok(dn.some(p => p[1] < -9.9));
  up.concat(dn).forEach(p => near(Math.hypot(p[0], p[1]), 10, 1e-9));
});
test("arc cu început = sfârșit = cerc întreg", () => {
  const c = S.tessArc(5, 0, 5, 0, 0, 0, true); assert.ok(c.length >= 60);
  assert.ok(c.some(p => p[0] < -4.9));
});
test("scenă: panou, găuri, pași în ordinea fișierului, total = suma pașilor", () => {
  const sc = S.buildScene(mk([bore(10, 10, 12, 5), bore(50, 10, 12, 5)]));
  assert.strictEqual(sc.ok, true); assert.deepStrictEqual(sc.panel, { L: 100, W: 80, T: 18 });
  assert.strictEqual(sc.bores.length, 2); assert.strictEqual(sc.steps.length, 2);
  near(sc.steps[1].start, sc.steps[0].len); near(sc.total, sc.steps[0].len + sc.steps[1].len);
});
test("scula: sus la început, la adâncime în gaură, revine; traseu parcurs până la capăt", () => {
  const sc = S.buildScene(mk([bore(10, 10, 12, 5)])), p = sc.steps[0];
  assert.strictEqual(S.toolAt(sc, 0).phase, "rapid");
  const dn = S.toolAt(sc, p.rapid + p.plunge); near(dn.z, 12); near(dn.x, 10); near(dn.y, 10);
  const end = S.toolAt(sc, sc.total); near(end.z, -5);
  const r = S.buildScene(mk([{ kind: "route", side: 0, depth: 3, start: { x: 0, y: 0 }, segs: [{ t: "line", x: 20, y: 0 }, { t: "line", x: 20, y: 20 }], closed: false, line: 2 }]));
  const st = r.steps[0], mid = S.toolAt(r, st.start + st.rapid + st.plunge + st.cut / 4); assert.strictEqual(mid.phase, "cut"); near(mid.x, 10); near(mid.y, 0); near(mid.z, 3);
  const e = S.toolAt(r, st.start + st.rapid + st.plunge + st.cut); near(e.x, 20); near(e.y, 20);
});
test("traseu din .cix: arc CCW din modelul parserului", () => {
  const t = "BEGIN ID CID3\n\tREL= 5.0\nEND ID\nBEGIN MAINDATA\n\tLPX=100\n\tLPY=80\n\tLPZ=18\nEND MAINDATA\nBEGIN VB\nEND VB\n"
    + "BEGIN MACRO\n\tNAME=ROUT\n\tPARAM,NAME=SIDE,VALUE=0\n\tPARAM,NAME=DP,VALUE=2\nEND MACRO\nBEGIN MACRO\n\tNAME=START_POINT\n\tPARAM,NAME=X,VALUE=20\n\tPARAM,NAME=Y,VALUE=10\n\tPARAM,NAME=Z,VALUE=0\nEND MACRO\n"
    + "BEGIN MACRO\n\tNAME=ARC_EPCE\n\tPARAM,NAME=XE,VALUE=0\n\tPARAM,NAME=YE,VALUE=10\n\tPARAM,NAME=XC,VALUE=10\n\tPARAM,NAME=YC,VALUE=10\n\tPARAM,NAME=DIR,VALUE=dirCCW\nEND MACRO\nBEGIN MACRO\n\tNAME=ENDPATH\nEND MACRO\n";
  const m = R.parse(t); assert.strictEqual(m.ok, true, JSON.stringify(m.errors));
  const sc = S.buildScene(m), pts = sc.routes[0].pts;
  assert.ok(pts.some(p => p[1] > 19.9), "arcul CCW de la (20,10) la (0,10) trece prin (10,20)");
  assert.deepStrictEqual(pts[pts.length - 1], [0, 10]);
});
test("model invalid → scenă neutilizabilă, fără excepție", () => {
  assert.strictEqual(S.buildScene(null).ok, false); assert.strictEqual(S.buildScene({ ok: false }).ok, false);
  assert.strictEqual(S.toolAt(S.buildScene(null), 5).phase, "idle");
});
test("găuri în afara panoului → notă", () => {
  assert.ok(S.buildScene(mk([bore(500, 10, 12, 5)])).notes.some(n => /în afara/.test(n)));
});
const CORPUS = process.env.CIX_CORPUS, walk = d => fs.readdirSync(d, { withFileTypes: true }).flatMap(e => e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]);
test("corpus real: scena se construiește pe toate fișierele .cix și .cid", { skip: !CORPUS }, () => {
  const fl = walk(CORPUS).filter(f => /\.cix$/i.test(f) || (/\.cid$/i.test(f) && /B_NEST/i.test(f)));
  assert.ok(fl.length >= 70);
  for (const f of fl) {
    const sc = S.buildScene(R.parse(fs.readFileSync(f, "utf8"))); assert.strictEqual(sc.ok, true, f);
    assert.ok(Number.isFinite(sc.total) && sc.total >= 0, f);
    sc.routes.forEach(r => r.pts.forEach(p => assert.ok(Number.isFinite(p[0]) && Number.isFinite(p[1]), f)));
    const e = S.toolAt(sc, sc.total); assert.ok(Number.isFinite(e.x) && Number.isFinite(e.z), f);
  }
});
test("tcn: doar fața 1 se desenează; ferăstrăul și alte fețe doar se numără", () => {
  const m = { ok: true, format: "tcn", piece: { L: 100, W: 80, T: 19 }, ops: [
    { kind: "bore", side: 1, x: 10, y: 10, depth: 8, dia: 8, line: 1 }, { kind: "bore", side: 3, x: 10, y: 10, depth: 8, dia: 8, line: 2 }, { kind: "saw", side: 1, x0: 0, x1: 5, y: 1, z: -2, depth: 2, line: 3 }] };
  const sc = S.buildScene(m); assert.strictEqual(sc.bores.length, 1); assert.ok(sc.notes.some(n => /2 operații nedesenate/.test(n)));
});
test("corpus real: scena se construiește și pe .tcn", { skip: !CORPUS }, () => {
  const fl = walk(CORPUS).filter(f => /\.tcn$/i.test(f)); assert.ok(fl.length >= 90);
  for (const f of fl) { const sc = S.buildScene(R.parseAuto(fs.readFileSync(f, "latin1"))); assert.strictEqual(sc.ok, true, f); assert.ok(Number.isFinite(sc.total), f); const e = S.toolAt(sc, sc.total); assert.ok(Number.isFinite(e.x) && Number.isFinite(e.z), f); }
});
