/* Ebanist — D-256: raftul înclinat (scarpieră), `cfg.shelfTilt` / `cfg.shelfLip`.
 *
 *   node --test test/tilt.test.js
 *
 * Ce trebuie să rămână adevărat:
 *  - geometria pură (ebanist-tilt.js): panta d/cosθ, ridicarea d·tanθ, pasul minim = ridicare + TILT_MIN_CLEAR;
 *  - corp 600×2600×380, 8 rafturi la 15°: rânduri «Ripiano inclinato», opritor (N) și 2N liste ca accesorii;
 *  - fără `shelfTilt` distinta e cea de dinainte (rând cu rând) și închiderea/invarianții trec;
 *  - un pas sub minim = avertisment, nimic mutat; pereți înclinați / bară de umerașe = avertisment, rafturi drepte;
 *  - 3D: cutia rafturilor poartă `tilt` + `vp`, lista și opritorul au același `pk`;
 *  - găurire: nicio gaură pe rafturile înclinate, avertisment `opsTiltNoDrill`, niciun `reggipiano` pentru ele.
 */
const { test, describe } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("fs"), vm = require("vm"), path = require("path");
const E = require("./engine.js");
const S = E.appEngine(), MM = E.MM;
vm.runInContext(fs.readFileSync(path.join(__dirname, "..", "app", "ebanist-ops.js"), "utf8"), S, { filename: "ebanist-ops.js" });
const T = S.EBTilt;
const arr = x => Array.from(x || []);
const near = (a, b, e = 0.06) => assert.ok(Math.abs(a - b) <= e, a + " ≈ " + b);

function build(cfg) {
  S.state.settings = { panelL: 2800, panelW: 2070, kerf: 4, matBody: "__b", matFront: "__b", matBack: "__b",
    matOvr: {}, matAdd: [MM("__b", 19), MM("__t", 8)], hwProd: { guida: "blum_tandem" } };
  const full = Object.assign({ name: "B", type: "standard", L: 600, H: 2600, P: 380, plinth: 80, tram: 0, shelves: 8, drawers: 0,
    doors: 0, back: 1, hang: 0, support: "zoccolo", matBody: "__b", matFront: "__b", matBack: "__t", drawerSys: "legno" }, cfg);
  const b = S.buildModule(full);
  const pieces = b.pieces.map(x => Object.assign({}, x));
  const G = S.deriveCarcass(S.carcassParams(full, {}));
  const M = S.carcassMaterials(full);
  const ths = [...new Set(Object.values(M.sp).concat(pieces.map(x => x.sp)).filter(x => x > 0))];
  return { b, full, pieces, G, M,
    close: () => arr(S.validateCarcassClosure(full, pieces, G)),
    ko: () => arr(S.failedInvariants(full, pieces, G, { materials: M.mats, thicknesses: ths })).map(r => r.id),
    ops: () => JSON.parse(JSON.stringify(S.generateOperations({ boxes: b.boxes, cfg: full, G }))) };
}
const row = (r, re) => r.pieces.find(p => re.test(p.elemento || ""));

describe("geometria pură (EBTilt)", () => {
  test("pantă, ridicare, pas minim", () => {
    const g = T.geom(340, 19, 15, 25), th = 15 * Math.PI / 180;
    near(g.slope, 340 / Math.cos(th), 1e-9);
    near(g.rise, 340 * Math.tan(th), 1e-9);
    near(g.minPitch, g.rise + T.TILT_MIN_CLEAR.mm, 1e-9);
    assert.equal(T.TILT_MIN_CLEAR.est, true);
  });
  test("unghi și opritor: limite, implicit, fără înclinare = 0", () => {
    assert.equal(T.degOf({}), 0); assert.equal(T.degOf({ shelfTilt: 0 }), 0); assert.equal(T.degOf({ shelfTilt: "x" }), 0);
    assert.equal(T.degOf({ shelfTilt: 2 }), 5); assert.equal(T.degOf({ shelfTilt: 99 }), 30); assert.equal(T.degOf({ shelfTilt: 14.6 }), 15);
    assert.equal(T.lipOf({ shelfTilt: 0, shelfLip: 40 }), 0);
    assert.equal(T.lipOf({ shelfTilt: 15 }), 25);
    assert.equal(T.lipOf({ shelfTilt: 15, shelfLip: 80 }), 60);
    assert.equal(T.lipOf({ shelfTilt: 15, shelfLip: 0 }), 0);
  });
  test("colțurile rafturilor: lungimea pe pantă se păstrează, fața din față e mai jos", () => {
    const g = T.geom(340, 19, 15, 25), t = T.place(g, 1000, 0), P = T.poly(t);
    assert.equal(P.length, 4);
    const len = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
    near(len(P[0], P[1]) + len(P[1], P[2]) + len(P[2], P[3]) + len(P[3], P[0]), 2 * (g.slope + 19), 1e-6);
    const front = P.reduce((a, q) => q[0] > a[0] ? q : a, P[0]), back = P.reduce((a, q) => q[0] < a[0] ? q : a, P[0]);
    assert.ok(front[1] < back[1], "marginea din față e mai jos");
  });
  test("clearCheck: perechile sub pasul minim", () => {
    const g = T.geom(340, 19, 15, 25), c = T.clearCheck([100, 100 + g.minPitch - 5, 600], g);
    assert.equal(c.n, 1);
  });
  test("blocker", () => {
    assert.equal(T.blocker({ type: "standard" }), null);
    assert.equal(T.blocker({ type: "angolare" }), "type");
    assert.equal(T.blocker({ type: "standard", ang: true }), "ang");
    assert.equal(T.blocker({ type: "standard", hang: true }), "hang");
  });
});

describe("corp 600×2600×380, 8 rafturi la 15°", () => {
  const r = build({ shelfTilt: 15 }), th = 15 * Math.PI / 180;
  const d = r.G.ripiano_D;
  test("rând «Ripiano inclinato»: lățime ca ripianul drept, adâncime = pantă", () => {
    const s = row(r, /^Ripiano inclinato/), flat = build({}).pieces.find(p => /^Ripiano/.test(p.elemento));
    assert.ok(s); assert.equal(s.pz, 8); assert.equal(s.role, "ripiano");
    assert.equal(s.lung, flat.lung);
    assert.equal(s.larg, Math.round(d / Math.cos(th)));
    assert.equal(s.tilt.deg, 15); near(s.tilt.rise, d * Math.tan(th), 0.06);
    assert.equal(s.ys, undefined);
  });
  test("opritor 8 buc., liste 16 buc., ca accesorii", () => {
    const f = row(r, /^Fermo ripiano inclinato/), l = row(r, /^Listello di sostegno/);
    assert.equal(f.pz, 8); assert.equal(f.larg, 25); assert.equal(f.role, "accessorio");
    assert.equal(l.pz, 16); assert.equal(l.role, "accessorio");
    assert.equal(l.larg, 20);
  });
  test("pași: 8 rafturi, pasul respectă minimul, fără avertismente", () => {
    const g = T.geom(d, 19, 15, 25);
    assert.equal(r.b.warn.shelfTiltClear, undefined);
    assert.ok(r.b.warn.shelfTiltUnsupported == null);
    const ys = arr(r.b.boxes.filter(b => b.role === "ripiano" && b.tilt).map(b => (b.tilt.pivotY))).sort((a, b) => a - b);
    assert.equal(ys.length, 8);
    for (let i = 1; i < ys.length; i++) assert.ok(ys[i] - ys[i - 1] >= g.minPitch - 0.5, "pas " + (ys[i] - ys[i - 1]));
  });
  test("închiderea și invarianții trec (cu I6t)", () => {
    assert.equal(r.close().length, 0);
    assert.equal(r.ko().length, 0);
  });
  test("numărul de piese: rafturile sunt panouri, opritorul și listele accesorii", () => {
    const flat = build({}), pt = S.panelTotals;
    if (typeof pt === "function") {
      assert.equal(pt(r.pieces).pcs, pt(flat.pieces).pcs);
    }
    assert.equal(r.pieces.length, flat.pieces.length + 2);
  });
  test("o invariantă rupe I6t dacă adâncimea pantei nu mai e a rafturilor", () => {
    const bad = r.pieces.map(p => p.tilt ? Object.assign({}, p, { larg: p.larg + 40 }) : p);
    const ids = arr(S.failedInvariants(r.full, bad, r.G, { materials: r.M.mats })).map(x => x.id);
    assert.ok(ids.includes("I6t"));
  });
});

describe("regresie: fără shelfTilt distinta e cea de dinainte", () => {
  const A = build({}), B = build({ shelfTilt: 0 }), C = build({ shelfTilt: 0, shelfLip: 40 });
  const pcs = x => JSON.stringify(x.b.pieces);
  test("absent = 0 = 0 cu opritor", () => {
    assert.equal(pcs(A), pcs(B)); assert.equal(pcs(A), pcs(C));
    assert.equal(JSON.stringify(A.b.warn), JSON.stringify(B.b.warn));
    assert.equal(A.b.boxes.length, B.b.boxes.length);
    assert.ok(!A.b.boxes.some(b => b.tilt));
  });
  test("niciun câmp nou pe rândurile drepte", () => {
    A.pieces.forEach(p => { assert.equal(p.tilt, undefined); assert.equal(p.est, undefined); });
    assert.equal(JSON.stringify(A.pieces.map(p => p.elemento)), JSON.stringify(["Fianco", "Base / Cielo", "Zoccolo", "Ripiano mobile", "Schienale"]));
  });
});

describe("avertismente", () => {
  test("pas sub minim: avertisment, rafturile nu se mută", () => {
    const r = build({ shelfTilt: 25, H: 1400, shelves: 4, P: 600 });
    assert.ok(r.b.warn.shelfTiltClear, JSON.stringify(r.b.warn));
    assert.ok(r.b.warn.shelfTiltClear.n >= 1);
    assert.ok(r.b.warn.shelfTiltClear.have < r.b.warn.shelfTiltClear.need);
    assert.equal(row(r, /^Ripiano inclinato/).pz, 4);
    assert.equal(r.b.warn.shMissing, 0);
  });
  test("corp prea scund: rafturile care nu încap se raportează (shMissing), nu dispar în tăcere", () => {
    const r = build({ shelfTilt: 25, H: 900, shelves: 5, P: 600 });
    assert.equal(r.b.warn.shMissing, 5);
    assert.ok(!row(r, /^Ripiano inclinato/));
  });
  test("bară de umerașe (hang sau secțiune hang/hangShelf): avertisment, rafturi drepte", () => {
    for (const c of [{ hang: 1 }, { secMode: ["hang"] }, { secMode: ["hangShelf"] }]) {
      const r = build(Object.assign({ shelfTilt: 15, H: 2000 }, c));
      assert.equal(r.b.warn.shelfTiltUnsupported, "hang", JSON.stringify(c));
      assert.ok(!row(r, /^Ripiano inclinato/));
    }
  });
  test("tip neacceptat: avertisment, rafturi drepte", () => {
    const r = build({ shelfTilt: 15, type: "angolare", L2: 900, shelves: 2, H: 720, P: 560 });
    assert.equal(r.b.warn.shelfTiltUnsupported, "type");
    assert.ok(!row(r, /^Ripiano inclinato/));
    assert.ok(row(r, /^Ripiano/));
  });
  test("pereți înclinați: avertisment, rafturi drepte", () => {
    const r = build({ shelfTilt: 15, angL: 10, shelves: 2, H: 1800 });
    assert.equal(r.b.warn.shelfTiltUnsupported, "ang");
    assert.ok(!row(r, /^Ripiano inclinato/));
  });
});

describe("3D", () => {
  const r = build({ shelfTilt: 15 });
  const sh = r.b.boxes.filter(b => b.role === "ripiano" && b.tilt);
  test("8 cutii de raft cu tilt + vp + dim", () => {
    assert.equal(sh.length, 8);
    sh.forEach(b => { assert.ok(b.vp && b.vp.ax === "z" && b.vp.pts.length === 4); assert.equal(b.tilt.deg, 15); assert.ok(b.dim); near(b.dim[1], r.G.ripiano_D / Math.cos(15 * Math.PI / 180), 0.06); });
  });
  test("lista și opritorul au același pk ca raftul", () => {
    sh.forEach(b => {
      const mates = r.b.boxes.filter(x => x.pk === b.pk);
      assert.equal(mates.filter(x => x.role === "listello_ripiano").length, 2);
      assert.equal(mates.filter(x => x.role === "fermo_ripiano").length, 1);
    });
  });
  test("învelișul cuprinde poligonul rotit", () => {
    sh.forEach(b => b.vp.pts.forEach(([z, y]) => {
      assert.ok(z >= b.z0 - 0.06 && z <= b.z1 + 0.06 && y >= b.y0 - 0.06 && y <= b.y1 + 0.06);
    }));
  });
  test("rafturile stau în interiorul corpului", () => {
    sh.forEach(b => { assert.ok(b.z0 >= -0.06 && b.z1 <= 380 + 0.06 && b.y0 >= 0 && b.y1 <= 2600); });
  });
});

describe("găurire", () => {
  const r = build({ shelfTilt: 15 }), o = r.ops(), flat = build({}).ops();
  test("fără găuri pe rafturile înclinate, cu avertisment", () => {
    const tp = o.pieces.filter(p => p.role === "ripiano");
    assert.equal(tp.length, 8);
    tp.forEach(p => { assert.equal((p.operations || []).length, 0); assert.ok(p.tilt && p.tilt.deg === 15); });
    assert.equal(o.warnings.filter(w => w.k === "opsTiltNoDrill").length, 8);
  });
  test("dimensiunile reale (pantă) în foaia piesei, nu cele ale gabaritului", () => {
    const p = o.pieces.find(q => q.role === "ripiano");
    near(p.width, r.G.ripiano_D / Math.cos(15 * Math.PI / 180), 0.06);
  });
  test("niciun reggipiano pentru rafturile înclinate", () => {
    assert.equal(o.hw.filter(h => h.type === "reggipiano").length, 0);
    assert.ok(flat.hw.filter(h => h.type === "reggipiano").length > 0);
  });
  test("fără shelfTilt: aceeași ops, fără avertismentul nou", () => {
    assert.equal(flat.warnings.filter(w => w.k === "opsTiltNoDrill").length, 0);
  });
});
