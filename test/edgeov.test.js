/* Ebanist — D-206: cant pe piesă din 3D (`cfg.edgeOv`, pe rol).
 *
 *   node --test test/edgeov.test.js
 *
 *  - fără `edgeOv` distinta e identică cu cea de dinainte;
 *  - `edgeOv[rol]` schimbă numai `bordo` al pieselor acelui rol (metri de cant și cota de tăiere urmează);
 *  - câștigă peste `edgeSeal`; accesoriile, spatele altui rol și textele invalide nu se ating;
 *  - același input dă aceeași ieșire (determinism).
 */
const { test } = require("node:test");
const assert = require("node:assert/strict");
const E = require("./engine.js");
const S = E.appEngine(), MM = E.MM;

const J = x => JSON.parse(JSON.stringify(x));
function cfg(extra) {
  S.state.settings = { panelL: 2800, panelW: 2070, kerf: 4, matBody: "__b", matFront: "__b", matBack: "__k", matOvr: {},
    matAdd: [MM("__b", 19), MM("__k", 3)], hwProd: {} };
  return Object.assign({ type: "standard", L: 600, H: 720, P: 560, t: 19, plinth: 100, support: "zoccolo", tram: 0, shelves: 1,
    drawers: 0, doors: 1, back: 1, hang: 0, shelfType: "mobile", matBody: "__b", matFront: "__b", matBack: "__k", name: "T" }, extra || {});
}
const rows = c => J(S.buildModule(c).pieces);
const by = (r, role) => r.filter(x => x.role === role);

test("fără edgeOv: distinta e cea de dinainte", () => {
  const a = rows(cfg()), b = rows(cfg({ edgeOv: {} }));
  assert.deepEqual(a, b);
  assert.ok(a.every(x => !x.edgeOv));
});

test("edgeOv pe un rol schimbă numai bordo al acelui rol", () => {
  const base = rows(cfg()), ov = rows(cfg({ edgeOv: { fianco: "2L+1C" } }));
  assert.equal(base.length, ov.length);
  const fi = by(ov, "fianco"); assert.ok(fi.length >= 1);
  fi.forEach(x => { assert.equal(x.bordo, "2L+1C"); assert.equal(x.edgeOv, 1); });
  base.forEach((x, i) => { if (x.role !== "fianco") assert.deepEqual(ov[i], x); else { assert.equal(ov[i].lung, x.lung); assert.equal(ov[i].larg, x.larg); } });
});

test("bordo gol („Fără”) e o alegere, nu „implicit”", () => {
  const ov = rows(cfg({ edgeOv: { fianco: "" } }));
  by(ov, "fianco").forEach(x => assert.equal(x.bordo, ""));
});

test("câștigă peste edgeSeal", () => {
  const sealed = rows(cfg({ edgeSeal: "wet" }));
  assert.ok(by(sealed, "fianco").every(x => x.bordo === "2L+2C"));
  const ov = rows(cfg({ edgeSeal: "wet", edgeOv: { fianco: "1L" } }));
  by(ov, "fianco").forEach(x => { assert.equal(x.bordo, "1L"); assert.ok(!x.seal); });
  by(ov, "base").forEach(x => assert.equal(x.bordo, "2L+2C"));
});

test("texte invalide și accesorii nu se aplică", () => {
  const base = rows(cfg());
  for (const bad of ["3L", "2L+2L", "L", "xx", "1L+1C+1C", 5, null]) {
    const ov = rows(cfg({ edgeOv: { fianco: bad } }));
    assert.deepEqual(ov, base, "invalid: " + String(bad));
  }
  const acc = rows(cfg({ edgeOv: { accessorio: "2L+2C" } }));
  assert.deepEqual(acc, base);
});

test("metrii de cant urmează din bordo", () => {
  const f = o => rows(cfg(o)).filter(x => x.role === "fianco").reduce((s, x) => s + S.bandingMm(x.bordo, x.lung, x.larg, x.angL, x.angR, x.shape, x.perim) * x.pz, 0);
  const m0 = f(), m1 = f({ edgeOv: { fianco: "2L+2C" } }), m2 = f({ edgeOv: { fianco: "" } });
  assert.ok(m1 > m0 || m1 === m0); assert.equal(m2, 0); assert.ok(m1 > 0);
});

test("determinism", () => {
  assert.deepEqual(rows(cfg({ edgeOv: { fianco: "1L+2C" } })), rows(cfg({ edgeOv: { fianco: "1L+2C" } })));
});
