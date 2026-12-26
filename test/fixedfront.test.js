/* Panou frontal fix (D-297, 5.202.0): `fronts[].fixed` = aceleași cote ca o ușă, dar fără balamale, cupe, mâner, push sau mișcare.
 *   node --test fixedfront.test.js */
const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("fs"), path = require("path");
const E = require("./engine.js");
const vm = require("vm"), ctx = vm.createContext({});
["ebanist-core.js", "ebanist-present.js"].forEach(f => vm.runInContext(fs.readFileSync(require("path").join(__dirname, "..", "app", f), "utf8"), ctx));
const S = E.appEngine(), MM = E.MM;
const html = fs.readFileSync(path.join(__dirname, "..", "app", "index.html"), "utf8");
const viewer = fs.readFileSync(path.join(__dirname, "..", "app", "viewer3d.js"), "utf8");
const J = o => JSON.parse(JSON.stringify(o));
function gen(cfg) {
  S.handleIsProfile = () => false;
  S.state.settings = { panelL: 2800, panelW: 2070, kerf: 4, matBody: "__b", matFront: "__b", matBack: "__k", matOvr: {}, matAdd: [MM("__b", 18), MM("__k", 3)], hwProd: {} };
  return S.buildModule(Object.assign({ type: "standard", name: "F", matBody: "__b", matFront: "__b", matBack: "__k", L: 900, H: 2000, P: 400, plinth: 0, support: "sospeso", back: 1, handles: "maniglia" }, cfg));
}
const A = { x: 0, y: 0, w: 448, h: 2000 }, B = { x: 452, y: 0, w: 448, h: 2000 };
const fr = r => r.pieces.filter(x => x.role === "frontale");

test("validateFronts: fix = fără balama și fără mâner; numai `true` strict; aceleași erori de gabarit și de suprapunere", () => {
  const v = c => J(ctx.validateFronts(c, 900, 2000));
  const ok = v([{ ...A, fixed: true, hinge: "left" }, { ...B, hinge: "right" }]);
  assert.deepEqual(ok.errors, []);
  assert.equal(ok.fronts[0].fixed, true); assert.equal(ok.fronts[0].hinge, null); assert.equal(ok.fronts[0].handle, "none");
  assert.equal("fixed" in ok.fronts[1], false);
  assert.equal("fixed" in v([{ ...A, fixed: "da" }]).fronts[0], false);
  const over = f => v([{ ...A, w: 500, ...f }, B]).errors, out = f => v([{ ...A, h: 2100, ...f }]).errors;
  assert.equal(over({}).length, 1); assert.deepEqual(over({ fixed: true }), over({}));
  assert.equal(out({}).length, 1); assert.deepEqual(out({ fixed: true }), out({}));
});

test("distinta: rând propriu, aceleași cote și cant ca ușa; ușa rămâne separată chiar la aceeași mărime", () => {
  const d = gen({ fronts: [A, B] }), m = gen({ fronts: [{ ...A, fixed: true }, B] });
  assert.equal(fr(d).length, 1); assert.equal(fr(d)[0].pz, 2);
  const x = fr(m).find(r => r.elemento === "Pannello fisso"), a = fr(m).find(r => /^Anta/.test(r.elemento));
  assert.ok(x && a); assert.equal(x.pz, 1); assert.equal(a.pz, 1);
  ["lung", "larg", "bordo", "role"].forEach(k => assert.deepEqual(x[k], fr(d)[0][k], k));
  const rest = r => J(r.pieces.filter(q => q.role !== "frontale"));
  assert.deepEqual(rest(m), rest(d));
});

test("fără `fixed`, corpul e cel de dinainte; `fixed:false` nu schimbă nimic", () => {
  const a = gen({ fronts: [A, B] }), z = gen({ fronts: [{ ...A, fixed: false }, B] });
  assert.deepEqual(J([a.pieces, a.boxes]), J([z.pieces, z.boxes]));
});

test("cutia 3D: `fixfront`, aceleași coordonate, fără balama; anti-curbarea nu se pune pe panoul fix", () => {
  const d = gen({ fronts: [A], antiWarp: "all" }), m = gen({ fronts: [{ ...A, fixed: true }], antiWarp: "all" });
  const b = r => r.boxes.find(q => q.role === "frontale");
  assert.equal(b(m).sub, "fixfront"); assert.ok(!b(m).hinge); assert.ok(!b(m).aw); assert.ok(b(d).aw);
  ["x0", "x1", "y0", "y1", "z0", "z1"].forEach(k => assert.equal(b(m)[k], b(d)[k]));
  assert.ok(d.pieces.length > m.pieces.length);
});

test("clientul nu vede panoul fix numărat ca ușă", () => {
  const n = c => (ctx.presentFacts(c).items || []).filter(i => i.k === "doors").map(i => i.n)[0] || 0;
  assert.equal(n({ type: "standard", doors: 2, fronts: [A, B] }), 2);
  assert.equal(n({ type: "standard", doors: 2, fronts: [{ ...A, fixed: true }, B] }), 1);
});

test("nu se rotește și nu lovește nimic în cameră; textele există în 7 limbi", () => {
  assert.ok(!/"fixfront"[^\n]*pivot/.test(viewer));
  assert.match(html, /b\.sub==="pocket"\|\|b\.sub==="fixfront"\) continue;/);
  ["it", "ro", "en", "fr", "de", "pl", "es"].forEach(l => assert.match(html, new RegExp("Object\\.assign\\(I18N\\." + l + ",\\{\"absFixed\": \"[^\"]+\", \"opsFixedNoDrill\": \"[^\"]+\", \"mFixedPanel\": \"[^\"]*\\{q\\}")));
});
