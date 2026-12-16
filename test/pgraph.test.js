/* Constructor liber, etapa 1 (M6, D-232): motorul de panouri prin referințe, în paralel cu deriveCarcass (D-37). */
const test = require("node:test"), assert = require("node:assert/strict");
require("../app/ebanist-pgraph.js"); require("../app/ebanist-pgraph-presets.js");
const G = globalThis.EBPGraph, PR = globalThis.EBPGraphPresets, E = require("./engine.js");

test("expresii: aritmetică, funcții, if, comparații; fără eval; erori clare", () => {
  const r = (s, e) => G.parse(s).run(e || {});
  assert.equal(r("2+3*4"), 14); assert.equal(r("-(2+3)*2"), -10); assert.equal(r("max(1,min(5,3))"), 3);
  assert.equal(r("round(10.26, 0.1)"), 10.3); assert.equal(r("if(a>2, 10, 20)", { a: 3 }), 10); assert.equal(r("floor(7/2)+ceil(7/2)"), 7);
  assert.equal(r("p.x1 - 2", { "p.x1": 10 }), 8);
  assert.throws(() => r("1/0"), /zero/); assert.throws(() => r("a+1"), /necunoscut/); assert.throws(() => r("process.exit()"), /necunoscut|funcție/);
  assert.throws(() => r("2 $ 3"), /caracter/); assert.throws(() => r("(1+2"), /așteptam/);
  assert.deepEqual(G.parse("a+b*a").deps, ["a", "b"]);
});

test("parametri: ordine topologică, min/max, întreg, ciclu", () => {
  const e = G.resolveParams({ gap: { expr: "(H - n*t)/(n+1)" }, H: { value: 2000 }, n: { value: 4, integer: true, min: 0, max: 12 }, t: { value: 18 } });
  assert.equal(e.gap, (2000 - 72) / 5);
  assert.throws(() => G.resolveParams({ n: { value: 13, max: 12 } }), /peste maximul/);
  assert.throws(() => G.resolveParams({ n: { value: 2.5, integer: true } }), /întreg/);
  assert.throws(() => G.resolveParams({ a: { expr: "b+1" }, b: { expr: "a+1" } }), /ciclu/);
  assert.equal(G.resolveParams({ W: { value: 900 } }, { W: 1000 }).W, 1000);
});

const JACQUIN = { H: 2078, t_fianco: 19, t_back: 19, backMode: "incassato", h_zoccolo: 79, overlay: 16, gap_ante: 4, gap_sup: 3, gap_inf: 3,
  setback_ripiano: 20, clearance_ripiano: 2, n_ante: 2, n_cerniere: 4, edge_offset: 100, piedini: 0, h_picior: 0 };
const ov = j => ({ W: j.W, H: j.H, D: j.D, t_fianco: j.t_fianco, t_back: j.t_back, h_zoccolo: j.h_zoccolo, n_ripiani: j.n_ripiani, setback_ripiano: j.setback_ripiano, clearance_ripiano: j.clearance_ripiano, setback_zoccolo: 50 });
const by = (rows, id) => rows.find(r => r.id === id);
const pair = r => [r.lung, r.larg].sort((a, b) => a - b);

/* Criteriul din spec §7: aceleași cote ca motorul vechi, la 0,1 mm. Referința e `deriveCarcass` (D-37). */
function parity(j, preset) {
  const d = E.derive(j), out = G.evaluate(PR[preset](), ov(j)), R = out.rows;
  assert.deepEqual(out.errors, [], "îmbinări / intersecții: " + JSON.stringify(out.errors));
  const r1 = v => Math.round(v * 10) / 10;
  assert.deepEqual(pair(by(R, "side_l")), [r1(d.D_fianco), r1(d.H_fianco)].sort((a, b) => a - b), "fianco");
  assert.deepEqual(by(R, "side_r"), { ...by(R, "side_l"), id: "side_r" }, "oglindă");
  assert.deepEqual(pair(by(R, "bottom")), [r1(d.D_bc), r1(d.Wi)].sort((a, b) => a - b), "base");
  assert.deepEqual(pair(by(R, "top")), pair(by(R, "bottom")), "cielo");
  assert.deepEqual(pair(by(R, "back")), [r1(d.back_W), r1(d.back_H)].sort((a, b) => a - b), "schienale");
  assert.deepEqual(pair(by(R, "plinth")), [r1(d.zoccolo_H), r1(d.zoccolo_W)].sort((a, b) => a - b), "zoccolo");
  assert.equal(R.filter(r => /^shelf_/.test(r.id)).length, j.n_ripiani);
  R.filter(r => /^shelf_/.test(r.id)).forEach(r => assert.deepEqual(pair(r), [r1(d.ripiano_D), r1(d.ripiano_W)].sort((a, b) => a - b), "ripiano"));
  assert.equal(by(R, "side_l").spessore, j.t_fianco); assert.equal(by(R, "back").spessore, j.t_back);
  return out;
}

test("paritate cu deriveCarcass: corpurile 1000 și 800 din Rev. C (spate încastrat)", () => {
  parity({ ...JACQUIN, W: 1000, D: 398, n_ripiani: 5 }, "cabinet_incassato");
  parity({ ...JACQUIN, W: 800, D: 598, n_ripiani: 2 }, "cabinet_incassato");
  const R = G.evaluate(PR.cabinet_incassato(), ov({ ...JACQUIN, W: 1000, D: 398, n_ripiani: 5 })).rows;
  assert.equal(by(R, "back").larg === 962 || by(R, "back").lung === 962, true);   // 962 = 1000 − 2·19, nicăieri scris în preset
  assert.equal(by(R, "shelf_1").lung, 960);
});

test("paritate pe o grilă de 60 de configurații, ambele construcții ale spatelui", () => {
  let n = 0;
  for (const W of [450, 600, 800, 1000, 1200]) for (const t of [16, 18, 19, 25]) for (const tb of [3, 19]) for (const mode of ["incassato", "applicato"]) {
    if (mode === "incassato" && tb === 3) continue;   // spatele subțire merge în cavă, nu în acest preset
    parity({ ...JACQUIN, W, H: 2000 + (n % 3) * 50, D: 350 + (n % 4) * 50, t_fianco: t, t_back: tb, backMode: mode, n_ripiani: n % 6, h_zoccolo: 60 + (n % 3) * 20 }, mode === "incassato" ? "cabinet_incassato" : "cabinet_applicato"); n++;
  }
  assert.ok(n >= 40, "n=" + n);
});

test("schimbi grosimea de la 19 la 25: totul se recalculează, zero scăderi scrise", () => {
  const a = G.evaluate(PR.cabinet_incassato(), { W: 900, t_fianco: 18 }).rows, b = G.evaluate(PR.cabinet_incassato(), { W: 900, t_fianco: 25 }).rows;
  assert.equal(by(a, "bottom").lung, 864); assert.equal(by(b, "bottom").lung, 850);
});

test("goluri egale între bază și tavan; id-uri deterministe shelf_1…n; pas egal diferă", () => {
  const m = PR.cabinet_incassato(), r = G.evaluate(m, { n_ripiani: 3, H: 2000, h_zoccolo: 100 }), res = r.result;
  const ys = res.panels.filter(p => /^shelf_/.test(p.id)).map(p => p.box.y);
  assert.deepEqual(res.panels.filter(p => /^shelf_/.test(p.id)).map(p => p.id), ["shelf_1", "shelf_2", "shelf_3"]);
  const gaps = [ys[0][0] - res.panels.find(p => p.id === "bottom").box.y[1], ys[1][0] - ys[0][1], ys[2][0] - ys[1][1], res.panels.find(p => p.id === "top").box.y[0] - ys[2][1]];
  gaps.forEach(g => assert.ok(Math.abs(g - gaps[0]) < 1e-9, JSON.stringify(gaps)));
  assert.equal(JSON.stringify(G.evaluate(m, { n_ripiani: 3 }).rows), JSON.stringify(G.evaluate(m, { n_ripiani: 3 }).rows));
});

test("validare: un panou care nu atinge, sau intră în altul, e eroare — nu e mutat", () => {
  const m = PR.cabinet_incassato(); m.features.push({ id: "ghost", role: "x", normal: "y", u: "x", v: "z", x: { lo: "100", hi: "200" }, y: { lo: "500", len: "18" }, z: { lo: "100", hi: "200" } });
  m.joints.push({ type: "butt", through: "side_l", stopped: "ghost" });
  const e = G.evaluate(m, {}).errors; assert.ok(e.some(x => x.code === "joint_gap" && x.stopped === "ghost"));
  const m2 = PR.cabinet_incassato(); m2.features.push({ id: "clash", role: "x", normal: "y", u: "x", v: "z", x: { lo: "0", hi: "300" }, y: { lo: "100", len: "18" }, z: { lo: "0", hi: "300" } });
  assert.ok(G.evaluate(m2, {}).errors.some(x => x.code === "overlap"));
});

test("erori de model: panou fără spațiu, ciclu între panouri, id dublat, axe greșite", () => {
  const base = () => PR.cabinet_incassato();
  const m = base(); m.features.find(f => f.id === "top").y = { lo: "H", len: "5" }; m.features.find(f => f.id === "top").y = { lo: "H", hi: "H - 5" };
  assert.throws(() => G.build(m), /rămâne/);
  const c = { parameters: { W: { value: 100 }, H: { value: 100 }, D: { value: 100 } }, body: { x: "W", y: "H", z: "D" }, features: [
    { id: "a", normal: "x", u: "y", v: "z", x: { lo: "b.x1", len: "10" }, y: { lo: "0", hi: "H" }, z: { lo: "0", hi: "D" } },
    { id: "b", normal: "x", u: "y", v: "z", x: { lo: "a.x1", len: "10" }, y: { lo: "0", hi: "H" }, z: { lo: "0", hi: "D" } }] };
  assert.throws(() => G.build(c), /ciclu între panouri/);
  const d = base(); d.features.push({ ...d.features[0] }); assert.throws(() => G.build(d), /id dublat/);
  const bad = base(); bad.features[0].v = "y"; assert.throws(() => G.build(bad), /trei axe/);
});

test("rotunjire numai la emitere: 3 panouri în lanț nu acumulează eroare", () => {
  const m = { parameters: { W: { value: 1000 }, H: { value: 100 }, D: { value: 100 } }, body: { x: "W", y: "H", z: "D" }, features: [
    { type: "distribute", id: "d", role: "x", count: "7", axis: "x", between: ["0", "W"], thickness: "18", mode: "equal_gaps", template: { normal: "x", u: "y", v: "z", y: { lo: "0", hi: "H" }, z: { lo: "0", hi: "D" } } }] };
  const r = G.evaluate(m, {}), res = r.result.panels;
  assert.equal(res[6].box.x[1] <= 1000 + 1e-9, true); assert.ok(Math.abs(res[6].box.x[1] - (1000 - (1000 - 7 * 18) / 8)) < 1e-9);
});
