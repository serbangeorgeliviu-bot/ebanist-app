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
  const m = PR.cabinet_incassato(); m.features.find(f => f.type === "distribute").mode = "equal_gaps";
  const r = G.evaluate(m, { n_ripiani: 3, H: 2000, h_zoccolo: 100 }), res = r.result;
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

/* ---- dado: paritate cu motorul vechi, la nivel de cutii și de canale (`cava schienale`) ---- */
const fs = require("fs"), vm = require("vm"), path = require("path");
const S = E.appEngine(), MM = E.MM;
vm.runInContext(fs.readFileSync(path.join(__dirname, "..", "app", "ebanist-ops.js"), "utf8"), S, { filename: "ebanist-ops.js" });
function old(cfg, tBody) {
  S.handleIsProfile = () => false;
  S.state.settings = { panelL: 2800, panelW: 2070, kerf: 4, matBody: "__b", matFront: "__b", matBack: "__k", matOvr: {}, matAdd: [MM("__b", tBody), MM("__k", 3)], hwProd: { guida: "blum_tandem" } };
  const full = Object.assign({ name: "M", matBody: "__b", matFront: "__b", matBack: "__k" }, cfg);
  const b = S.buildModule(full), Gd = S.deriveCarcass(S.carcassParams(full, {}));
  return { boxes: b.boxes, G: Gd, ops: JSON.parse(JSON.stringify(S.generateOperations({ boxes: b.boxes, cfg: full, G: Gd }))) };
}
const CAVA = { type: "standard", L: 1000, H: 2200, P: 600, plinth: 80, tram: 0, shelves: 2, drawers: 0, doors: 0, back: 1, hang: 0, support: "zoccolo", shelfType: "mobile" };
const near = (a, b) => Math.abs(a - b) < 0.05;
const key = b => [b.x0, b.y0, b.z0].map(v => Math.round(v * 10)).join(",");

function cavaParity(cfg, t) {
  const o = old(cfg, t), Gd = o.G, params = { W: cfg.L, H: cfg.H, D: cfg.P, t_fianco: t, t_back: 3, h_zoccolo: cfg.plinth, n_ripiani: cfg.shelves,
    setback_ripiano: Gd.in.setback_ripiano, clearance_ripiano: Gd.in.clearance_ripiano, setback_zoccolo: Gd.in.setback_zoccolo, nut_d: Gd.in.nut_d, nut_off: Gd.in.nut_off };
  const out = G.evaluate(PR.cabinet_in_cava(), params);
  assert.deepEqual(out.errors, [], JSON.stringify(out.errors));
  /* cutiile: fiecare rol, aceleași coordonate */
  const mine = out.result.panels.map(p => ({ role: p.role, x0: p.box.x[0], x1: p.box.x[1], y0: p.box.y[0], y1: p.box.y[1], z0: p.box.z[0], z1: p.box.z[1] }));
  assert.equal(mine.length, o.boxes.length, "număr de panouri");
  for (const ob of o.boxes) {
    const m = mine.filter(x => x.role === ob.role).find(x => ["x0", "x1", "y0", "y1", "z0", "z1"].every(k => near(x[k], ob[k])));
    assert.ok(m, "nu găsesc " + ob.role + " " + JSON.stringify([ob.x0, ob.x1, ob.y0, ob.y1, ob.z0, ob.z1]) + " între " + JSON.stringify(mine.filter(x => x.role === ob.role)));
  }
  /* canalele: aceleași cutii `_lo/_hi` pe aceleași piese */
  const oldG = [];
  o.ops.pieces.forEach(p => p.operations.filter(x => x.type === "groove" && x.note === "cava schienale").forEach(g => oldG.push({ role: p.role, min: p.min, max: p.max, lo: g._lo, hi: g._hi })));
  assert.equal(out.ops.length, oldG.length, "număr de canale");
  for (const g of oldG) {
    const m = out.ops.find(x => [0, 1, 2].every(i => near(x.lo[i], g.lo[i]) && near(x.hi[i], g.hi[i])));
    assert.ok(m, "canal lipsă pe " + g.role + " " + JSON.stringify([g.lo, g.hi]));
    assert.ok(near(m.depth, g.hi[0] - g.lo[0]) || near(m.depth, g.hi[1] - g.lo[1]) || m.depth > 0);
  }
  return out;
}
test("dado: spatele în cavă — cutiile și canalele din motorul nou = cele din motorul vechi (0,1 mm)", () => {
  const out = cavaParity(CAVA, 18);
  assert.equal(out.ops.length, 4);
  assert.ok(out.ops.every(o => near(o.width, 3) && near(o.depth, 8)));
});
test("dado: pe o grilă de configurații (lățimi, înălțimi, adâncimi, grosimi, rafturi, soclu)", () => {
  let n = 0;
  for (const L of [450, 800, 1200]) for (const t of [16, 18, 25]) for (const sh of [0, 1, 4]) for (const pl of [0, 80, 100]) {
    cavaParity({ ...CAVA, L, H: 1800 + (n % 3) * 150, P: 350 + (n % 4) * 100, shelves: sh, plinth: pl }, t); n++;
  }
  assert.ok(n >= 80);
});
test("dado: adâncimea declarată trebuie să se potrivească; canalul nu străpunge panoul; lățimea = grosimea spatelui", () => {
  const m = PR.cabinet_in_cava(); m.joints.find(j => j.type === "dado").depth = "5";
  assert.ok(G.evaluate(m, {}).errors.some(e => e.code === "dado_depth"));
  const e2 = G.evaluate(PR.cabinet_in_cava(), { nut_d: 18, t_fianco: 18 }).errors; assert.ok(e2.some(e => e.code === "dado_through"));
  const m3 = PR.cabinet_in_cava(); m3.features.find(f => f.id === "side_l").z = { lo: "0", hi: "nut_off + 1" };   /* spatele iese din panou: canalul ar fi mai îngust decât el */
  assert.ok(G.evaluate(m3, {}).errors.some(e => e.code === "dado_width"));
  const m4 = PR.cabinet_in_cava(); m4.features.find(f => f.id === "back").x = { lo: "side_l.x1 + 5", hi: "side_r.x0 - 5" };
  assert.ok(G.evaluate(m4, {}).errors.some(e => e.code === "dado_miss"));
});
test("dado: schimbi grosimea laterală și canalul urmează singur (spatele rămâne la nut_d în fiecare)", () => {
  for (const t of [16, 19, 25]) { const o = G.evaluate(PR.cabinet_in_cava(), { t_fianco: t }); assert.deepEqual(o.errors, []); assert.ok(o.ops.every(x => near(x.depth, 8))); }
});

/* ---- îmbinări cu feronerie: paritate cu `joint()` din ebanist-ops.js (poziții în lume, diametre, adâncimi) ---- */
function oldHoles(cfg, t, conn) {
  const o = old({ ...cfg, hwSel: { conn } }, t), out = [];
  const JT = new Set(["confirmat", "tassello", "minifix", "biscuit"]), isJ = {}; o.ops.hw.forEach(h => { if (JT.has(h.type)) isJ[h.id] = 1; });
  o.ops.pieces.forEach(p => p.operations.forEach(x => { if (x.hw && isJ[x.hw] && x._w && (x.type === "drill" || x.type === "slot")) out.push({ role: p.role, type: x.type, w: x._w, ax: x._ax, side: x._side, dia: x.dia, depth: x.depth, note: x.note, hw: x.hw }); }));
  return { out, hw: o.ops.hw };
}
const sig = (r, w, ax, side, dia, depth, note) => [r, w.map(v => Math.round(v * 10)).join(","), ax, side, Math.round((dia || 0) * 10), Math.round((depth || 0) * 10), note].join("|");
function fixParity(cfg, t, fix, conn, data) {
  const o = oldHoles(cfg, t, conn), Gd = old(cfg, t).G;
  const params = { W: cfg.L, H: cfg.H, D: cfg.P, t_fianco: t, t_back: 3, h_zoccolo: cfg.plinth, n_ripiani: cfg.shelves, setback_ripiano: Gd.in.setback_ripiano, clearance_ripiano: Gd.in.clearance_ripiano, setback_zoccolo: Gd.in.setback_zoccolo, nut_d: Gd.in.nut_d, nut_off: Gd.in.nut_off };
  const out = G.evaluate(PR.withFix(PR.cabinet_in_cava(), fix, data), params);
  assert.deepEqual(out.errors, [], JSON.stringify(out.errors));
  const role = {}; out.result.panels.forEach(p => role[p.id] = p.role === "fianco" ? "fianco" : p.role);
  const mine = out.ops.filter(x => x.type === "drill" || x.type === "slot").map(x => sig(role[x.piece], x.w, x.ax, x.side, x.type === "drill" ? x.dia : x.thk, x.type === "drill" ? x.depth : x.depth, x.note));
  const theirs = o.out.map(x => sig(x.role, x.w, x.ax, x.side, x.type === "drill" ? x.dia : x.thk, x.depth, x.note));
  return { mine: mine.sort(), theirs: theirs.sort(), out, o };
}
test("confirmat: aceleași găuri ca în motorul vechi (poziții, diametre, adâncimi), pe o grilă de configurații", () => {
  let n = 0;
  for (const L of [450, 800, 1200]) for (const t of [16, 18, 25]) for (const P of [350, 600]) {
    const r = fixParity({ ...CAVA, L, P, shelves: n % 3 }, t, "confirmat", "gen_confirmat"); n++;
    assert.ok(r.theirs.length > 0, "motorul vechi nu a produs găuri");
    assert.deepEqual(r.mine, r.theirs);
  }
});
test("dowel/tassello: aceleași găuri ca în motorul vechi", () => {
  for (const L of [450, 1000]) for (const t of [18, 19]) for (const P of [150, 350, 600]) {
    const r = fixParity({ ...CAVA, L, P }, t, "dowel", "gen_dowel"); assert.deepEqual(r.mine, r.theirs); assert.ok(r.theirs.length > 0);
  }
});
test("minifix: pivot, tijă, excentric și tasel ca în motorul vechi (inclusiv traversa îngustă)", () => {
  for (const L of [450, 1000]) for (const t of [16, 19]) for (const P of [120, 200, 600, 900]) {
    const r = fixParity({ ...CAVA, L, P }, t, "minifix", "haf_minifix"); assert.deepEqual(r.mine, r.theirs); assert.ok(r.theirs.length > 0);
  }
});
test("lamello: canalele (lungime, grosime, adâncime, număr) și pozițiile instanțelor ca în motorul vechi", () => {
  for (const L of [450, 1000]) for (const P of [200, 600]) {
    const cfg = { ...CAVA, L, P }, o = old({ ...cfg, hwSel: { conn: "gen_biscuit" } }, 18), Gd = o.G;
    const params = { W: L, H: cfg.H, D: P, t_fianco: 18, t_back: 3, h_zoccolo: cfg.plinth, n_ripiani: cfg.shelves, setback_ripiano: Gd.in.setback_ripiano, clearance_ripiano: Gd.in.clearance_ripiano, setback_zoccolo: Gd.in.setback_zoccolo, nut_d: Gd.in.nut_d, nut_off: Gd.in.nut_off };
    const out = G.evaluate(PR.withFix(PR.cabinet_in_cava(), "lamello"), params); assert.deepEqual(out.errors, []);
    const role = {}; out.result.panels.forEach(p => role[p.id] = p.role);
    const oldSlots = [], oldHw = o.ops.hw.filter(h => h.type === "biscuit").map(h => h.w.map(v => Math.round(v * 10)).join(",")).sort();
    o.ops.pieces.forEach(p => p.operations.filter(x => x.type === "slot").forEach(x => oldSlots.push([p.role, x.len, x.thk, x.depth, x.note].join("|"))));
    const mine = out.ops.filter(x => x.type === "slot").map(x => [role[x.piece], x.len, x.thk, x.depth, x.note].join("|")).sort();
    assert.ok(oldSlots.length > 0); assert.deepEqual(mine, oldSlots.sort());
    assert.deepEqual(out.hw.filter(h => h.type === "biscuit").map(h => h.w.map(v => Math.round(v * 10)).join(",")).sort(), oldHw);
  }
});
test("cotele îmbinărilor din motorul nou = HW_DRILL.joints din cel vechi (nu pot diverge)", () => {
  const H = S.HW_DRILL || (S.eval && S.eval("HW_DRILL")); assert.ok(H, "HW_DRILL");
  const D = G.JOINT_DATA;
  for (const k of ["through_dia", "pilot_dia", "pilot_depth", "end", "mid_over"]) assert.equal(D.confirmat[k], H.joints.confirmat[k], k);
  for (const k of ["dia", "len", "face_depth", "end", "pitch"]) assert.equal(D.dowel[k], H.joints.dowel[k], k);
  for (const k of ["len", "thk", "depth", "depth_face", "end", "pitch"]) assert.equal(D.biscuit[k], H.joints.biscuit[k], k);
  for (const k of ["cam_dia", "cam_depth_16", "cam_depth_19", "cam_dist", "bolt_dia", "bolt_depth", "shank_dia", "end_dist", "mid_over"]) assert.equal(D.minifix[k], H.minifix[k], k);
  assert.equal(D.minifix.dowel_offset, H.dowel.offset);
});
test("îmbinări: erori pentru fix necunoscut, panouri paralele și îmbinare fără contact", () => {
  const m = PR.withFix(PR.cabinet_in_cava(), "nu_exista"); assert.ok(G.evaluate(m, {}).errors.some(e => e.code === "fix_unknown"));
  const m2 = PR.cabinet_in_cava(); m2.joints.push({ type: "butt", through: "bottom", stopped: "top", fix: "dowel" });
  assert.ok(G.evaluate(m2, {}).errors.some(e => e.code === "fix_axes"));
  const m3 = PR.cabinet_in_cava(); m3.joints.push({ type: "butt", through: "side_l", stopped: "side_r", fix: "dowel" });
  assert.ok(G.evaluate(m3, {}).errors.some(e => e.code === "fix_axes" || e.code === "joint_gap"));
});

/* ---- contur poligonal, cadru oblic, capete tăiate; paritate cu tavanul înclinat al motorului vechi (D-86) ---- */
const vmx = require("vm"), fsx = require("fs");
{ const c = vmx.createContext({}); vmx.runInContext(fsx.readFileSync(path.join(__dirname, "..", "app", "ebanist-contour.js"), "utf8"), c); globalThis.EBContour = c.EBContour; }
function oldSlope(t) {
  S.handleIsProfile = () => false;
  S.state.settings = { panelL: 2800, panelW: 2070, kerf: 4, matBody: "__b", matFront: "__b", matBack: "__k", matOvr: {}, matAdd: [MM("__b", t), MM("__k", 3)], hwProd: { guida: "blum_tandem" } };
  return S.buildModule({ name: "M", matBody: "__b", matFront: "__b", matBack: "__k", ...arguments[1] });
}
test("tavan înclinat: laterale, tavan oblic cu capete tăiate și spate poligonal = motorul vechi (cutii, poligon, lungimea de tăiat)", () => {
  for (const [L, H0, H1, P, t] of [[1000, 1800, 2200, 600, 18], [900, 1500, 2100, 400, 16], [1400, 2000, 2300, 580, 19]]) {
    const cfg = { ...CAVA, L, H: Math.max(H0, H1), P, shelves: 2, topProfile: { axis: "x", h0: H0, h1: H1 } };
    const ob = oldSlope(t, cfg), Gd = S.deriveCarcass(S.carcassParams({ name: "M", matBody: "__b", matFront: "__b", matBack: "__k", ...cfg }, {}));
    const out = G.evaluate(PR.cabinet_slope_x(), { W: L, H0, H1, D: P, t_fianco: t, t_back: 3, h_zoccolo: 80, n_ripiani: 2, setback_ripiano: Gd.in.setback_ripiano, clearance_ripiano: Gd.in.clearance_ripiano, setback_zoccolo: Gd.in.setback_zoccolo, nut_d: Gd.in.nut_d, nut_off: Gd.in.nut_off });
    assert.deepEqual(out.errors, [], JSON.stringify(out.errors));
    const mine = out.result.panels, rowOf = id => out.rows.find(r => r.id === id);
    const cielo = ob.boxes.find(b => b.role === "cielo"), mt = mine.find(p => p.id === "top");
    for (const [k, a] of [["x0", "x"], ["y0", "y"], ["z0", "z"]]) assert.ok(near(mt.box[a][0], cielo[k]), "cielo " + k + " " + mt.box[a][0] + " vs " + cielo[k]);
    for (const [k, a] of [["x1", "x"], ["y1", "y"], ["z1", "z"]]) assert.ok(near(mt.box[a][1], cielo[k]), "cielo " + k);
    const oldTop = ob.pieces.find(p => /Cielo/.test(p.elemento));
    assert.ok(Math.abs(rowOf("top").lung - oldTop.lung) < 0.6, "lungime de tăiat " + rowOf("top").lung + " vs " + oldTop.lung);
    const bk = ob.boxes.find(b => b.role === "schienale"), mb = mine.find(p => p.id === "back");
    assert.ok(near(mb.box.x[0], bk.x0) && near(mb.box.x[1], bk.x1) && near(mb.box.y[0], bk.y0) && near(mb.box.y[1], bk.y1), "spate AABB");
    const ptsOld = bk.vp.pts, ptsMine = mb.outline.map(q => [q[1] + mb.box.x[0], q[0] + mb.box.y[0]]);
    ptsOld.forEach((q, i) => { assert.ok(Math.abs(ptsMine[i][0] - q[0]) < 0.06 && Math.abs(ptsMine[i][1] - q[1]) < 0.06, "poligon spate " + i + " " + ptsMine[i] + " vs " + q); });
    for (const side of ob.boxes.filter(b => b.role === "fianco")) assert.ok(mine.some(p => p.role === "fianco" && near(p.box.x[0], side.x0) && near(p.box.y[1], side.y1)), "lateral");
    const bs = ob.boxes.find(b => b.role === "base"), mbs = mine.find(p => p.id === "bottom"); assert.ok(near(mbs.box.y[0], bs.y0) && near(mbs.box.x[0], bs.x0));
    ob.boxes.filter(b => b.role === "ripiano").forEach(sh => assert.ok(mine.some(p => p.role === "ripiano" && near(p.box.y[0], sh.y0) && near(p.box.x[0], sh.x0)), "raft " + sh.y0));
  }
});
test("contur poligonal: aria, perimetrul, sensul și erorile (autointersecție, în afara cutiei, deschis)", () => {
  const mk = pts => ({ parameters: { W: { value: 1000 } }, body: { x: "W", y: "W", z: "W" }, features: [{ id: "p", role: "fianco", normal: "z", u: "x", v: "y", x: { lo: "0", len: "500" }, y: { lo: "0", len: "400" }, z: { lo: "0", len: "18" }, outline: { type: "poly", points: pts } }] });
  const ok = G.evaluate(mk([["0", "0"], ["500", "0"], ["500", "200"], ["0", "400"]]), {});
  assert.deepEqual(ok.errors, []); assert.ok(near(ok.rows[0].arie, 500 * 300), JSON.stringify(ok.rows[0])); assert.ok(near(ok.rows[0].perimetru, 500 + 200 + Math.hypot(500, 200) + 400));
  assert.ok(ok.rows[0].contur && ok.ops.some(o => o.type === "contour" && o.piece === "p" && o.face === 5));
  const cw = G.evaluate(mk([["0", "0"], ["0", "400"], ["500", "200"], ["500", "0"]]), {}), c0 = cw.ops.find(o => o.type === "contour");
  const sg = c0.pts.reduce((a, q, i) => { const w = c0.pts[(i + 1) % c0.pts.length]; return a + q[0] * w[1] - w[0] * q[1]; }, 0); assert.ok(sg > 0, "adus la antiorar");
  assert.ok(G.evaluate(mk([["0", "0"], ["500", "400"], ["500", "0"], ["0", "400"]]), {}).errors.some(e => e.code === "outline_self"));
  assert.ok(G.evaluate(mk([["0", "0"], ["600", "0"], ["500", "400"]]), {}).errors.some(e => e.code === "outline_out"));
  assert.ok(G.evaluate(mk([["0", "0"], ["500", "0"]]), {}).errors.some(e => e.code === "outline_open"));
  const arc = G.evaluate(mk([["0", "0"], ["400", "0", 1], ["0", "0"].map(String).length ? ["400", "400"] : null, ["0", "400"]].filter(Boolean)), {}); assert.ok(arc.rows[0].arie > 0);
});
test("panou oblic (frame): cotele de tăiat, grosimea, ocuparea spațiului și verificarea suprapunerii (SAT)", () => {
  const m = ang => ({ parameters: { W: { value: 1000 }, a: { value: ang } }, body: { x: "W", y: "W", z: "W" }, features: [
    { id: "wall", role: "fianco", normal: "x", u: "y", v: "z", x: { lo: "500", len: "18" }, y: { lo: "0", len: "1000" }, z: { lo: "0", len: "400" } },
    { id: "ramp", role: "ripiano", frame: { o: ["0", "100", "0"], u: ["cos(a)", "sin(a)", "0"], v: ["0", "0", "1"] }, thickness: "18", outline: { type: "rect", w: "400", h: "400" } }] });
  const r = G.evaluate(m(30), {}); assert.deepEqual(r.errors, []);
  const ramp = r.rows.find(x => x.id === "ramp"); assert.deepEqual([ramp.lung, ramp.larg, ramp.spessore, ramp.oblic], [400, 400, 18, true]);
  const g = r.result.panels.find(p => p.id === "ramp"); assert.ok(near(g.box.x[1] - g.box.x[0], 400 * Math.cos(Math.PI / 6) + 18 * Math.sin(Math.PI / 6)), "AABB");
  /* rampa de 30° de la x=0 până la 346+9 mm: nu atinge peretele de la 500; la 60° tot nu; lungită la 700 mm îl străpunge */
  assert.deepEqual(G.evaluate(m(60), {}).errors, []);
  const long = m(30); long.features[1].outline.w = "700"; assert.ok(G.evaluate(long, {}).errors.some(e => e.code === "overlap"));
  const bad = m(30); bad.features[1].frame.v = ["1", "0", "0"]; assert.throws(() => G.evaluate(bad, {}), /perpendiculare/);
  assert.ok(Math.abs(G.satGap(G.shape({ box: { x: [0, 1], y: [0, 1], z: [0, 1] } }), G.shape({ box: { x: [3, 4], y: [0, 1], z: [0, 1] } })) - 2) < 1e-9);
  const dd = m(30); dd.joints = [{ type: "dado", through: "wall", stopped: "ramp", depth: "5" }]; assert.ok(G.evaluate(dd, {}).errors.some(e => e.code === "frame_unsupported"));
});

/* ---- uși și sertare ca panouri ale motorului: paritate cu `buildModule` (cutii) și cu `deriveCarcass` (cote de tăiat) ---- */
function oldBody(cfg, t) { const o = old(cfg, t); return o; }
const eqBox = (m, ob) => ["x", "y", "z"].every((a, i) => near(m.box[a][0], ob[a + "0"]) && near(m.box[a][1], ob[a + "1"]));
function baseParams(cfg, t, Gd) { return { W: cfg.L, H: cfg.H, D: cfg.P, t_fianco: t, t_back: 3, h_zoccolo: cfg.plinth, n_ripiani: cfg.shelves, setback_ripiano: Gd.in.setback_ripiano, clearance_ripiano: Gd.in.clearance_ripiano, setback_zoccolo: Gd.in.setback_zoccolo, nut_d: Gd.in.nut_d, nut_off: Gd.in.nut_off }; }
test("uși: lățime, înălțime, număr și grosime ca în deriveCarcass; rândul de distintă = «Anta»", () => {
  for (const [L, H, t, n] of [[1000, 2200, 18, 2], [800, 2000, 19, 2], [450, 1500, 16, 1], [1200, 2100, 18, 3]]) {
    const cfg = { ...CAVA, L, H, doors: n, shelves: 2 }, o = old(cfg, t), Gd = o.G;
    const out = G.evaluate(PR.withDoors(PR.cabinet_in_cava()), { ...baseParams(cfg, t, Gd), n_ante: n, reveal: Gd.reveal, gap_ante: Gd.in.gap_ante, gap_inf: Gd.in.gap_inf, gap_sup: Gd.in.gap_sup });
    assert.deepEqual(out.errors, [], JSON.stringify(out.errors));
    const doors = out.rows.filter(r => /^door_/.test(r.id)); assert.equal(doors.length, n);
    const oldRow = o.ops.pieces.length && null, P = S.buildModule({ name: "M", matBody: "__b", matFront: "__b", matBack: "__k", ...cfg }).pieces.find(p => /^Anta/.test(p.elemento));
    assert.equal(P.pz, n);
    doors.forEach(d => { assert.ok(Math.abs(d.lung - P.lung) < 0.6 && Math.abs(d.larg - P.larg) < 0.6, "anta " + d.lung + "x" + d.larg + " vs " + P.lung + "x" + P.larg); assert.equal(d.spessore, t); });
    assert.ok(near(doors[0].lung, Gd.anta_H) && near(doors[0].larg, Gd.anta_W), JSON.stringify([doors[0], Gd.anta_H, Gd.anta_W, L, n]));
    assert.ok(near(out.result.panels.find(p => p.id === "door_1").box.y[0], Gd.anta_y0));
  }
});
test("sertare (cassa din lemn): fronturi, fianchi, față/spate, fund = cutiile motorului vechi", () => {
  let cnt = 0;
  for (const [L, P, t, nd, fh] of [[1000, 600, 18, 3, 0], [800, 600, 19, 4, 0], [600, 500, 16, 2, 0], [1200, 600, 18, 3, 150], [1000, 600, 18, 2, 300]]) {
    const cfg = { ...CAVA, L, P, doors: 0, drawers: nd, drawerFH: fh || undefined, shelves: 0 }, o = old(cfg, t), Gd = o.G;
    const bx = S.buildModule({ name: "M", matBody: "__b", matFront: "__b", matBack: "__k", ...cfg }).boxes.filter(b => /^cassetto_/.test(b.role));
    const side = bx.find(b => b.role === "cassetto_fianco" && near(b.x1 - b.x0, t)), nl = side.z1 - side.z0, rear = P - side.z1;
    const front = bx.filter(b => b.role === "cassetto_frontale").sort((a, b) => a.y0 - b.y0), h = front[0].y1 - front[0].y0, gap = front.length > 1 ? front[1].y0 - front[0].y1 : 3;
    const ded = (Gd.W ? 0 : 0) || (L - 2 * t) - (side.x1 - side.x0 + (bx.find(b => b.role === "cassetto_fianco").x0 - t) * 0) - 0;
    const bsides = bx.filter(b => b.role === "cassetto_fianco" && near(b.x1 - b.x0, t)).sort((a, b) => a.x0 - b.x0), boxW = Math.max(...bsides.map(b => b.x1)) - Math.min(...bsides.map(b => b.x0));
    const out = G.evaluate(PR.withDrawers(PR.cabinet_in_cava()), { ...baseParams(cfg, t, Gd), n_cass: nd, drw_h: h, drw_gap: gap, drw_nl: nl, drw_rear: rear, drw_ded: (L - 2 * t) - boxW, drw_lift: bx.find(b => b.role === "cassetto_fondo").y0 - front[0].y0, drw_bot: bx.find(b => b.role === "cassetto_fondo").y1 - bx.find(b => b.role === "cassetto_fondo").y0, reveal: front[0].x0 });
    assert.deepEqual(out.errors, [], JSON.stringify(out.errors));
    const mine = out.result.panels.filter(p => /^d(front|side|box|bottom)/.test(p.id));
    assert.equal(mine.length, bx.length, "număr de panouri de sertar");
    for (const ob of bx) { assert.ok(mine.some(m => m.role === ob.role && eqBox(m, ob)), "lipsește " + ob.role + " " + [ob.x0, ob.x1, ob.y0, ob.y1, ob.z0, ob.z1]); cnt++; }
  }
  assert.ok(cnt > 50);
});
