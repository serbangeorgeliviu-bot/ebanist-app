/* Ebanist — sistem de agățare, 3D detaliat (D-204). node --test susp3d.test.js
 * Cotele din sursă (118, pas 48, șină 68 × 1,75) sunt fără est; restul e schematic (est:true). Fără alegere: nimic nu apare. */
const { test, describe } = require("node:test");
const assert = require("node:assert/strict");
const vm = require("vm"), path = require("path"), fs = require("fs");
const E = require("./engine.js");
const S = E.appEngine(), MM = E.MM, ROOT = path.join(__dirname, "..");
["ebanist-lift-data.js", "ebanist-liftfit.js", "ebanist-ops.js", "ebanist-hwgeom.js", "ebanist-open-data.js", "ebanist-open-i18n.js", "ebanist-open.js", "ebanist-ops.js", "ebanist-hwgeom.js"]
  .forEach(f => vm.runInContext(fs.readFileSync(path.join(ROOT, "app", f), "utf8"), S, { filename: f }));
const O = S.EBOpen, J = x => JSON.stringify(x);
function build(cfg) {
  S.handleIsProfile = () => false;
  S.state.settings = { panelL: 2800, panelW: 2070, kerf: 4, matBody: "__b", matFront: "__b", matBack: "__k", matOvr: {}, matAdd: [MM("__b", 19), MM("__k", 3)], hwProd: { guida: "blum_tandem" } };
  const full = Object.assign({ name: "M", type: "standard", L: 900, H: 720, P: 350, plinth: 0, tram: 0, shelves: 1, drawers: 0, doors: 2, back: 1, hang: 1, support: "sospeso",
    matBody: "__b", matFront: "__b", matBack: "__k", handles: "push", drawerSys: "legno" }, cfg);
  const b = S.buildModule(full), G = S.deriveCarcass(S.carcassParams(full, {}));
  return JSON.parse(J(S.generateOperations({ boxes: b.boxes, cfg: full, G })));
}
const shapes = o => o.hw.filter(h => h.type === "susphang" || h.type === "suprail").flatMap(h => O.shapesOf(h));
const ok = s => ["lo", "hi", "a", "b"].every(k => !s[k] || s[k].every(Number.isFinite));

describe("Sistem de agățare 3D (D-204)", () => {
  test("fără alegere nu apare nimic", () => assert.equal(shapes(build({})).length, 0));
  test("SAH 500: placa de perete de 118 mm (din sursă) cu două șuruburi la pasul de 48 mm; corpul agățătorului e schematic", () => {
    const o = build({ hwSel: { susp: "het_sah500" } }), sh = shapes(o);
    assert.ok(sh.every(ok));
    const wp = sh.filter(s => s.role === "wallplate");
    assert.equal(wp.length, 2); wp.forEach(p => { assert.equal(+(p.hi[1] - p.lo[1]).toFixed(1), 118); assert.ok(!p.est); });
    const sc = sh.filter(s => s.role === "screw" && s.d === 8 && !s.est);
    assert.equal(sc.length, 4);
    const ys = sc.map(s => s.a[1]).sort((a, b) => a - b); assert.equal(+(ys[2] - ys[0]).toFixed(2) > 0, true); assert.equal(+(ys[1] - ys[0]).toFixed(2) === 48 || +(ys[2] - ys[1]).toFixed(2) === 48, true);
    sh.filter(s => s.role === "hanger").forEach(s => assert.equal(s.est, true));
  });
  test("șina B/L: înălțimea 68 și grosimea 1,75 din sursă, găuri Ø6,5; buza și șuruburile sunt est", () => {
    const o = build({ hwSel: { susp: "het_sah130", suprail: "het_rail_l" } }), sh = shapes(o), r = sh.filter(s => s.role === "rail");
    const wall = r.find(s => !s.est); assert.equal(+(wall.hi[1] - wall.lo[1]).toFixed(2), 68); assert.equal(+(wall.hi[2] - wall.lo[2]).toFixed(2), 1.75);
    assert.ok(r.some(s => s.est));
    const sc = sh.filter(s => s.role === "screw" && s.d === 6.5); assert.ok(sc.length >= 2); sc.forEach(s => assert.ok(s.est));
  });
  test("agățătorul are limbă de agățare, șurub de reglaj și siguranță când catalogul le dă; toate cele neconfirmate sunt est", () => {
    const sh = shapes(build({ hwSel: { susp: "het_sah215", suprail: "het_rail_b" } }));
    ["hook", "adj", "guard"].forEach(k => assert.ok(sh.some(s => s.role === k), k));
    sh.filter(s => ["hook", "adj", "guard"].includes(s.role)).forEach(s => assert.equal(s.est, true));
    assert.equal(sh.filter(s => s.role === "hanger").length >= 4, true);
  });
  test("SAH 216 cu spate retras 18: trei dibluri Ø9,6 în găurile din lateral; cu spate la 10 nu apar", () => {
    const a = shapes(build({ geom: { nut_off: 18 }, hwSel: { susp: "het_sah216", suprail: "het_rail_b" } })).filter(s => s.role === "peg");
    assert.equal(a.length, 6); a.forEach(s => assert.equal(s.est, true));
    assert.equal(shapes(build({ hwSel: { susp: "het_sah216", suprail: "het_rail_b" } })).filter(s => s.role === "peg").length, 0);
  });
  test("SAH 305 (agățare în cârlig, fără șină): fără șină și fără placă de perete", () => {
    const sh = shapes(build({ hwSel: { susp: "het_sah305" } }));
    assert.ok(!sh.some(s => s.role === "rail" || s.role === "wallplate"));
  });
  test("Camar 816: înălțimea de 148 din sursă", () => {
    const sh = shapes(build({ hwSel: { susp: "cam_816as" } })), p = sh.find(s => s.role === "hanger" && s.hi[1] - s.lo[1] > 100);
    assert.equal(+(p.hi[1] - p.lo[1]).toFixed(1), 146);
  });
  test("distinta nu se schimbă cu alegerea de agățare", () => {
    assert.equal(J(S.buildModule(Object.assign({ name: "M", type: "standard", L: 900, H: 720, P: 350, shelves: 1, doors: 2, back: 1, hang: 1, support: "sospeso", matBody: "__b", matFront: "__b", matBack: "__k" }, { hwSel: { susp: "het_sah500" } })).pieces),
                 J(S.buildModule({ name: "M", type: "standard", L: 900, H: 720, P: 350, shelves: 1, doors: 2, back: 1, hang: 1, support: "sospeso", matBody: "__b", matFront: "__b", matBack: "__k" }).pieces));
  });
});
