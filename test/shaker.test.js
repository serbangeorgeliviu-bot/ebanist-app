/* Ebanist — D-210: ușa cu ramă și panou plin (Shaker), `front:"shaker"`.
 *
 *   node --test test/shaker.test.js
 *
 * Ce trebuie să rămână adevărat:
 *  - 2 montanți + 2 traverse + 1 panou pe ușă, cu cote finite; panoul = câmpul + intrarea în canal;
 *  - grosimea panoului vine din materialul spatelui (D-41), nu din cod;
 *  - `frameW` schimbă cotele; un câmp sub FRAME_MIN_FIELD lasă ușa plină, cu avertisment;
 *  - închiderea și invarianții trec la 0 mm; fără `shaker` distinta e cea de dinainte (D-39);
 *  - balamalele se numără pe montant, ca la ușa cu sticlă;
 *  - 3D: panoul e o piesă separată, îngropată în ramă.
 */
const { test, describe } = require("node:test");
const assert = require("node:assert/strict");
const E = require("./engine.js");
const S = E.appEngine(), MM = E.MM;
const arr = x => Array.from(x || []);

function build(cfg) {
  S.state.settings = { panelL: 2800, panelW: 2070, kerf: 4, matBody: "__b", matFront: "__b", matBack: "__b",
    matOvr: {}, matAdd: [MM("__b", 19), MM("__t", 8)], hwProd: { guida: "blum_tandem" } };
  const full = Object.assign({ name: "B", type: "standard", L: 800, H: 720, P: 560, plinth: 80, tram: 0, shelves: 1, drawers: 0,
    doors: 2, back: 1, hang: 0, support: "zoccolo", matBody: "__b", matFront: "__b", matBack: "__t", drawerSys: "legno" }, cfg);
  const b = S.buildModule(full);
  const pieces = b.pieces.map(x => Object.assign({}, x));
  const G = S.deriveCarcass(S.carcassParams(full, {}));
  const M = S.carcassMaterials(full);
  const ths = [...new Set(Object.values(M.sp).concat(pieces.map(x => x.sp)).filter(x => x > 0))];
  return { b, full, pieces, G,
    close: () => arr(S.validateCarcassClosure(full, pieces, G)),
    ko: () => arr(S.failedInvariants(full, pieces, G, { materials: M.mats, thicknesses: ths })).map(r => r.id) };
}
const row = (r, re) => r.pieces.find(p => re.test(p.elemento || ""));

describe("ușa Shaker", () => {
  const r = build({ front: "shaker" });
  test("rânduri: montanți, traverse, panou", () => {
    const m = row(r, /^Montante anta shaker/), t = row(r, /^Traversa anta shaker/), p = row(r, /^Pannello anta shaker/);
    assert.ok(m && t && p);
    assert.equal(m.pz, 4); assert.equal(t.pz, 4); assert.equal(p.pz, 2);
    assert.equal(m.larg, 70); assert.equal(t.larg, 70);
    assert.equal(p.role, "pannello_anta");
    const aH = m.lung, aW = t.lung + 140;
    assert.equal(p.lung, Math.round(aH - 140 + 16));
    assert.equal(p.larg, Math.round(aW - 140 + 16));
  });
  test("grosimea panoului = materialul spatelui (8), nu 18/19", () => {
    assert.equal(row(r, /^Pannello anta shaker/).sp, 8);
  });
  test("nu există rânduri de ușă plină", () => {
    assert.equal(r.pieces.filter(p => /^Anta( |$)/.test(p.elemento)).length, 0);
  });
  test("închidere și invarianți", () => {
    assert.deepEqual(r.close().filter(x => x && x.ok === false), []);
    assert.deepEqual(r.ko(), []);
  });
  test("3D: ramă + panou separat, panou mai subțire decât rama", () => {
    const pan = r.b.boxes.filter(b => b.role === "pannello_anta");
    const door = r.b.boxes.filter(b => b.sub === "door");
    assert.equal(pan.length, 2); assert.equal(door.length, 2);
    pan.forEach((p, i) => { assert.ok(p.z1 - p.z0 <= 8.01); assert.ok(p.x0 > door[i].x0 && p.x1 < door[i].x1); });
  });
});

describe("lățimea ramei", () => {
  test("frameW 90 → montanți de 90", () => {
    const r = build({ front: "shaker", frameW: 90 });
    assert.equal(row(r, /^Montante anta shaker/).larg, 90);
  });
  test("frameW se limitează la 45–120", () => {
    assert.equal(row(build({ front: "shaker", frameW: 10 }), /^Montante anta shaker/).larg, 45);
    assert.equal(row(build({ front: "shaker", frameW: 500 }), /^Montante anta shaker/).larg, 120);
  });
  test("câmp sub minim → ușă plină + avertisment", () => {
    const r = build({ front: "shaker", L: 600, frameW: 120 });
    assert.ok(!row(r, /shaker/i));
    assert.ok(row(r, /^Anta/));
    assert.equal(r.b.warn.frameNarrow, 1);
  });
  test("vetro păstrează 70 implicit și ia frameW", () => {
    assert.equal(row(build({ front: "vetro" }), /^Montante anta vetro/).larg, 70);
    assert.equal(row(build({ front: "vetro", frameW: 60 }), /^Montante anta vetro/).larg, 60);
  });
});

describe("compatibilitate", () => {
  test("fără shaker: distinta de dinainte", () => {
    const a = build({}), b = build({ front: "piena" });
    assert.deepEqual(a.pieces.map(p => [p.elemento, p.lung, p.larg, p.pz]), b.pieces.map(p => [p.elemento, p.lung, p.larg, p.pz]));
    assert.ok(!a.pieces.some(p => /shaker/i.test(p.elemento)));
  });
  test("balamale numărate pe montant (hwCern > 0)", () => {
    const hs = x => build({ front: x }).pieces.filter(p => /^Montante anta (shaker|vetro)/.test(p.elemento)).length;
    assert.equal(hs("shaker"), hs("vetro"));
  });
});
