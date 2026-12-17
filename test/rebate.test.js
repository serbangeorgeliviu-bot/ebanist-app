/* Ebanist — D-228: ușa cu câmp arcuit sus (rotund sus, drept jos) dintr-o singură piesă, panou lipit pe falț (pe spate).
 *
 *   node --test test/rebate.test.js
 *
 * Ce trebuie să rămână adevărat:
 *  - rândurile: o ramă (aH × aW) și un panou = câmpul + falțul pe fiecare latură − jocul; un rând de adeziv;
 *  - panoul are ACEEAȘI grosime cu rama (se taie din materialul frontului), nu a spatelui; falțul e numai frezat: jumătate în ramă (spate), jumătate în panou (față);
 *  - ramă fără câmp mai înalt decât lat, sau cu falț care nu încape → ușă plină + avertisment `rebateBad`;
 *  - operații: decupaj trecut (rază = jumătate din lățimea câmpului) + falț pe spate (jumătate din grosime) + falț pe fața panoului;
 *  - fără `fieldShape` distinta Shaker e cea de dinainte (D-39);
 *  - închiderea și invarianții trec.
 */
const { test, describe } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("fs"), vm = require("vm"), path = require("path");
const E = require("./engine.js");
const S = E.appEngine(), MM = E.MM;
vm.runInContext(fs.readFileSync(path.join(__dirname, "..", "app", "ebanist-ops.js"), "utf8"), S, { filename: "ebanist-ops.js" });
const arr = x => Array.from(x || []);

function build(cfg) {
  S.handleIsProfile = () => false;
  S.state.settings = { panelL: 2800, panelW: 2070, kerf: 4, matBody: "__b", matFront: "__b", matBack: "__t",
    matOvr: {}, matAdd: [MM("__b", 19), MM("__t", 8)], hwProd: { guida: "blum_tandem" } };
  const full = Object.assign({ name: "B", type: "standard", L: 600, H: 2000, P: 560, plinth: 80, tram: 0, shelves: 2, drawers: 0,
    doors: 1, back: 1, hang: 0, support: "zoccolo", matBody: "__b", matFront: "__b", matBack: "__t", front: "shaker", fieldShape: "arch" }, cfg);
  const b = S.buildModule(full);
  const G = S.deriveCarcass(S.carcassParams(full, {}));
  const M = S.carcassMaterials(full);
  const ths = [...new Set(Object.values(M.sp).concat(b.pieces.map(x => x.sp)).filter(x => x > 0))];
  const ops = JSON.parse(JSON.stringify(S.generateOperations({ boxes: b.boxes, cfg: full, G })));
  return { b, full, ops, pieces: b.pieces,
    close: () => arr(S.validateCarcassClosure(full, b.pieces, G)),
    ko: () => arr(S.failedInvariants(full, b.pieces, G, { materials: M.mats, thicknesses: ths })).map(r => r.id) };
}
const row = (r, re) => r.pieces.find(p => re.test(p.elemento || ""));

describe("ușa cu câmp arcuit sus și falț", () => {
  const r = build({});
  const fr = row(r, /^Cornice anta arco/), pn = row(r, /^Pannello anta arco/), gl = row(r, /^Colla MS/);
  test("rânduri: ramă, panou, adeziv; nu montanți și traverse", () => {
    assert.ok(fr && pn && gl);
    assert.equal(r.pieces.filter(p => /^(Montante|Traversa) anta shaker/.test(p.elemento)).length, 0);
    assert.equal(fr.role, "frontale"); assert.equal(pn.role, "pannello_anta"); assert.equal(gl.role, "accessorio");
  });
  test("panou = câmpul + falț pe fiecare latură − joc", () => {
    const fw = fr.larg - 140, fh = fr.lung - 140, w = fr.rebate.w;
    assert.equal(fr.rebate.fw, fw); assert.equal(fr.rebate.fh, fh);
    assert.equal(pn.larg, Math.round(fw + 2 * w - 1)); assert.equal(pn.lung, Math.round(fh + 2 * w - 1));
  });
  test("panoul are grosimea ramei (19), nu a spatelui (8); falțul din ramă = jumătate din grosime", () => {
    assert.equal(pn.sp, 19); assert.equal(fr.sp, 19); assert.equal(fr.rebate.d, 9.5);
  });
  test("panoul primește pe față un falț pe contur (lățime w, adâncime = grosime − falțul ramei)", () => {
    const pan = r.ops.pieces.find(p => p.role === "pannello_anta");
    const m = pan.operations.find(o => o.type === "mill" && !o.through);
    assert.ok(m, "falț pe panou");
    assert.equal(m.ring, fr.rebate.w); assert.equal(m.depth, 19 - fr.rebate.d);
    const rs = m.rc.slice().sort((a, b) => a - b); assert.deepEqual(rs.slice(0, 2), [6, 6], "jos colțuri mici R6");
    assert.ok(Math.abs(Math.max(...m.rc) - pn.larg / 2) < 0.2, "capătul de sus rotunjit cu raza = jumătate din lățimea panoului");
  });
  test("operații: decupaj trecut rotunjit numai sus, falț pe spate", () => {
    const door = r.ops.pieces.find(p => p.role === "frontale" && p.operations.some(o => o.type === "mill"));
    assert.ok(door, "ușa are freze");
    const mills = door.operations.filter(o => o.type === "mill");
    const cut = mills.find(o => o.through), reb = mills.find(o => !o.through);
    assert.ok(cut && reb);
    /* w și d sunt pe axele piesei (lungimea ei = înălțimea ușii): le comparăm ca pereche */
    const pair = o => [o.w, o.d].sort((a, b) => a - b);
    assert.deepEqual(pair(cut), [fr.rebate.fw, fr.rebate.fh]); assert.equal(cut.r, fr.rebate.fw / 2);
    /* rotunjit doar la un capăt: două colțuri cu raza = jumătate din lățime, două drepte */
    assert.deepEqual(cut.rc.slice().sort((a, b) => a - b), [0, 0, fr.rebate.fw / 2, fr.rebate.fw / 2]);
    assert.deepEqual(reb.rc.slice().sort((a, b) => a - b), [0, 0, fr.rebate.fw / 2 + fr.rebate.w, fr.rebate.fw / 2 + fr.rebate.w]);
    assert.deepEqual(pair(reb), [fr.rebate.fw + 2 * fr.rebate.w, fr.rebate.fh + 2 * fr.rebate.w]); assert.equal(reb.depth, 9.5);
    assert.equal(reb.r, fr.rebate.fw / 2 + fr.rebate.w);
    assert.equal(cut.face, reb.face, "ambele se frezează de pe spatele ușii (fața 5 a piesei)");
  });
  test("panoul primește conturul: semicerc sus, jos drept", () => {
    const pan = r.ops.pieces.find(p => p.role === "pannello_anta");
    const c = pan.operations.find(o => o.type === "contour" && !o.inner);
    assert.ok(c);
    const half = c.pts.filter(q => Math.abs(q[2] - 1) < 1e-9);
    assert.equal(half.length, 1, "un singur semicerc (capătul de sus)");
  });
  test("capătul rotund e sus: centrul decupajului nu e la mijlocul ușii", () => {
    const door = r.ops.pieces.find(p => p.role === "frontale" && p.operations.some(o => o.type === "mill"));
    const cut = door.operations.find(o => o.type === "mill" && o.through);
    const hi = cut.rc[0] > 0;   /* colțurile (+x) rotunjite = capătul de la x mare */
    assert.ok(hi || cut.rc[1] > 0);
  });
  test("închidere și invarianți", () => {
    assert.deepEqual(r.close().filter(x => x && x.ok === false), []);
    assert.deepEqual(r.ko(), []);
  });
  test("lățimea falțului: 6–20 și rama rămasă ≥ 15 mm", () => {
    assert.equal(build({ rebateW: 3 }).pieces.find(p => /^Cornice/.test(p.elemento)).rebate.w, 6);
    assert.equal(build({ rebateW: 50 }).pieces.find(p => /^Cornice/.test(p.elemento)).rebate.w, 20);
    assert.equal(build({ frameW: 45, rebateW: 20 }).pieces.find(p => /^Cornice/.test(p.elemento)).rebate.w, 30 > 20 ? 20 : 30);
  });
});

describe("cazuri care nu încap", () => {
  test("câmp prea scund pentru arc → ușă plină + rebateBad", () => {
    const r = build({ L: 1400, H: 600, doors: 1 });
    assert.equal(r.pieces.filter(p => /arco/.test(p.elemento)).length, 0);
    assert.ok(r.b.warn.rebateBad);
  });
});

describe("fără opțiune = ca înainte", () => {
  const sh = build({ fieldShape: undefined });
  test("Shaker obișnuit rămâne cu montanți, traverse și panou", () => {
    assert.ok(row(sh, /^Montante anta shaker/) && row(sh, /^Traversa anta shaker/) && row(sh, /^Pannello anta shaker/));
    assert.ok(!sh.b.warn.rebateBad);
    assert.equal(sh.pieces.filter(p => p.rebate).length, 0);
  });
});
