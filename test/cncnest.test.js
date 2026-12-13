const test = require("node:test"), assert = require("node:assert");
require("../app/ebanist-cncnest.js"); const N = globalThis.EBCncNest;
require("../app/ebanist-cncplan.js"); const Plan = globalThis.EBCncPlan;
const part = (id, L, W, extra) => Object.assign({ id, name: id, L, W, T: 18, mat: "M1", grain: false, ops: [] }, extra || {});
const overlap = (a, b, gap) => a.x < b.x + b.w + gap - 1e-6 && b.x < a.x + a.w + gap - 1e-6 && a.y < b.y + b.h + gap - 1e-6 && b.y < a.y + a.h + gap - 1e-6;

test("toate piesele încap, fără suprapuneri și cu rost", () => {
  const parts = []; for (let i = 0; i < 30; i++) parts.push(part("p" + i, 300 + (i * 37) % 500, 200 + (i * 53) % 400));
  const R = N.nest(parts, {}); assert.equal(R.unplaced.length, 0);
  assert.equal(R.sheets.reduce((s, x) => s + x.placements.length, 0), 30);
  R.sheets.forEach(sh => { const pl = sh.placements;
    pl.forEach(q => { assert.ok(q.x >= R.opts.margin - 1e-6 && q.y >= R.opts.margin - 1e-6); assert.ok(q.x + q.w <= sh.L - R.opts.margin + 1e-6 && q.y + q.h <= sh.W - R.opts.margin + 1e-6); });
    for (let i = 0; i < pl.length; i++) for (let j = i + 1; j < pl.length; j++) assert.ok(!overlap(pl[i], pl[j], R.opts.gap - 1e-3), "suprapunere/rost " + i + "," + j); });
});
test("fibra interzice rotirea; fără fibră se rotește", () => {
  const big = part("g", 2100, 500, { grain: true });                    /* încape numai neprotit pe 2070 */
  const R1 = N.nest([big], { sheetL: 2800, sheetW: 600 }); assert.equal(R1.sheets[0].placements[0].rot, false);
  const tall = part("t", 500, 2700, { grain: true }); const R2 = N.nest([tall], { sheetL: 2800, sheetW: 600 });
  assert.equal(R2.unplaced.length, 1); assert.equal(R2.unplaced[0].why, "grain");
  const free = part("f", 500, 2700); const R3 = N.nest([free], { sheetL: 2800, sheetW: 600 }); assert.equal(R3.sheets[0].placements[0].rot, true);
});
test("materiale/grosimi diferite = panouri separate; piesă prea mare = neașezată", () => {
  const R = N.nest([part("a", 400, 300), part("b", 400, 300, { mat: "M2" }), part("c", 400, 300, { T: 19 }), part("x", 3000, 3000)], {});
  assert.equal(R.sheets.length, 3); assert.equal(R.unplaced.length, 1); assert.equal(R.unplaced[0].why, "toobig");
});
test("deterministic", () => {
  const parts = []; for (let i = 0; i < 20; i++) parts.push(part("p" + i, 250 + i * 13, 180 + (i * 7) % 90));
  assert.deepEqual(JSON.stringify(N.nest(parts, {})), JSON.stringify(N.nest(parts, {})));
});
test("rotirea punctelor: rotire proprie, în interiorul pieselor", () => {
  const pl = { x: 100, y: 50, rot: true, part: { W: 200, L: 400 } };
  assert.deepEqual(N.xf(pl, 0, 0), [300, 50]); assert.deepEqual(N.xf(pl, 400, 200), [100, 450]);
  assert.deepEqual(N.xf({ x: 5, y: 6, rot: false, part: {} }, 10, 20), [15, 26]);
});
test("piesa-panou trece prin planificator: găuri la poziție, conturul ultimul, fără avertisment 'contour'", () => {
  const a = part("a", 400, 300, { ops: [{ id: "d1", type: "drill", face: 5, x: 37, y: 37, dia: 5, depth: 13 }, { id: "d2", type: "drill", face: 6, x: 50, y: 50, dia: 8, depth: 10 }, { id: "e1", type: "drill", face: 1, x: 50, z: 9, dia: 8, depth: 20 }] });
  const b = part("b", 350, 250, { ops: [{ id: "d3", type: "drill", face: 5, x: 37, y: 37, dia: 5, depth: 13 }, { id: "g1", type: "groove", face: 5, from: { x: 0, y: 100 }, to: { x: 350, y: 100 }, width: 4, depth: 8 }] });
  const R = N.nest([a, b], {}); const sh = R.sheets[0], sp = N.sheetPiece(sh, R.opts);
  assert.equal(sp.skippedOps, 2); assert.equal(sp.movedOps, 3);
  const dr = sp.operations.filter(o => o.type === "drill"); assert.equal(dr.length, 2);
  dr.forEach(d => { const q = sh.placements.find(p => p.part.id === d.pk); assert.ok(d.x >= q.x && d.x <= q.x + q.w && d.y >= q.y && d.y <= q.y + q.h); });
  const S = Plan.plan(sp, null); assert.ok(S.ok);
  assert.equal(S.stats.holes, 2);
  assert.ok(!S.warnings.some(w => w.code === "contour"));
  const last = S.steps.filter(s => s.t === "route"); assert.equal(last[last.length - 1].label, "contour");
  assert.equal(S.steps.filter(s => s.label === "contour").length, 2);
});
test("capătul deschis al canalului iese prin cant, în rost", () => {
  const b = part("b", 350, 250, { grain: true, ops: [{ id: "g1", type: "groove", face: 5, from: { x: 0, y: 100 }, to: { x: 350, y: 100 }, width: 4, depth: 8 }] });
  const R = N.nest([b], {}), sp = N.sheetPiece(R.sheets[0], R.opts), g = sp.operations.find(o => o.type === "groove"), q = R.sheets[0].placements[0];
  assert.ok(g.from.x < q.x && g.to.x > q.x + q.w);
});
test("banc de probă (loturi sintetice): totul se așază, nu mai multe panouri decât ghilotina de ferăstrău, peste minimul teoretic", () => {
  const B = require("./bench-nest.js"); let cnc = 0, saw = 0;
  B.LOTS.forEach(l => { const r = B.bench(l); assert.equal(r.cnc.unplaced, 0); assert.ok(r.cnc.sheets >= r.lowerBound); cnc += r.cnc.sheets; saw += r.saw.sheets; });
  assert.ok(cnc <= saw, "CNC " + cnc + " > ferăstrău " + saw);
});
test("punți: fără opțiune = ca înainte; cu opțiune, conturul rămâne netăiat la înălțimea punții pe cele mai lungi laturi", () => {
  const parts = [part("a", 600, 300), part("b", 400, 250)];
  const R0 = N.nest(parts, {}), R1 = N.nest(parts, { tabs: true, tabW: 10, tabH: 3 });
  const pc0 = N.sheetPiece(R0.sheets[0], R0.opts), pc1 = N.sheetPiece(R1.sheets[0], R1.opts);
  assert.ok(pc0.operations.every(o => !o.tabs)); assert.ok(pc1.operations.filter(o => o.type === "contour").every(o => o.tabs && o.tabs.w === 10));
  const S0 = Plan.plan(pc0, null), S1 = Plan.plan(pc1, null);
  assert.ok(S0.ok && S1.ok); assert.equal(S0.stats.tabs, 0); assert.equal(S1.stats.tabs, 4);   /* 2 piese × 2 laturi */
  const tabSegs = S1.segs.filter(s => s.tab); assert.ok(tabSegs.length > 0);
  const T = 18; tabSegs.forEach(s => { assert.ok(Math.abs(s.a[2] + (T - 3)) < 1e-6 && Math.abs(s.b[2] + (T - 3)) < 1e-6, "puntea la " + (T - 3) + " mm sub suprafață"); });
  assert.equal(S0.segs.filter(s => s.tab).length, 0);
  const cut0 = S0.segs.filter(s => s.k === "cut" && s.step === S0.steps.length - 1).length, cut1 = S1.segs.filter(s => s.k === "cut" && s.step === S1.steps.length - 1).length;
  assert.ok(cut1 > cut0, "laturile cu punți sunt tăiate în bucăți");
});
test("ordinea contururilor: de la piesa mică la cea mare", () => {
  const R = N.nest([part("big", 900, 600), part("small", 200, 150), part("mid", 500, 300)], {}), S = Plan.plan(N.sheetPiece(R.sheets[0], R.opts), null);
  const c = S.jobs.filter(j => j.label === "contour"); assert.equal(c.length, 3);
  const areaOf = op => c.find(j => j.op === op).area, run = S.steps.map(s => areaOf(s.op));
  assert.deepEqual(run, run.slice().sort((a, b) => a - b));
});
