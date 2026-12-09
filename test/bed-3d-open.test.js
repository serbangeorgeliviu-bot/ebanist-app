/* Ebanist — pat: sertare laterale și cutii pe rotile se deschid în 3D (D-205).
 *
 *   node --test test/bed-3d-open.test.js
 *
 * Două defecte găsite de utilizator: (1) la „Sertare laterale” nimic nu se mișca la „Deschide”: corpurile sunt rotite ±90° (`body.xf`), iar sertarul
 * aluneca pe +z, iar corpul moștenea din formular `secMode:["hang",…]` și primea o bară de haine care îi bloca ieșirea; (2) cutiile pe rotile
 * glisau spre picioare, nu lateral, și se loveau între ele.
 * Se verifică datele (nu pixelii): fără bară de haine în sertare, fiecare grup ieșit are direcția pe ±x, cutiile poartă `slx`.
 */
const { test } = require("node:test");
const assert = require("node:assert/strict");
const E = require("./engine.js");
const S = E.appEngine(), MM = E.MM;
const J = x => JSON.parse(JSON.stringify(x));
function build(extra) {
  S.state.settings = { panelL: 2800, panelW: 2070, kerf: 4, matBody: "__b", matFront: "__b", matBack: "__k", matOvr: {}, matAdd: [MM("__b", 19), MM("__k", 3)], hwProd: {} };
  return S.buildModule(Object.assign({ type: "letto", L: 1660, H: 950, P: 2060, t: 19, matBody: "__b", matFront: "__b", matBack: "__k", name: "T" }, extra));
}
/* opțiunile de dulap pe care le pune formularul și care nu trebuie să ajungă în sertarele de pat */
const FORM = { secMode: ["hang", "drawerShelf"], hang: 1, tram: 1, shelves: 2, doors: 2, drawers: 3, hangGap: 1000, shelfEven: 1, drawerFH: 200, drawerZone: 640 };

test("sertare laterale: formularul de dulap nu pune bară de haine în sertar", () => {
  const r = build({ ...FORM, bedStor: "drawers", bedBox: "both", bedBoxN: 2 });
  assert.equal(r.boxes.filter(b => b.role === "asta").length, 0);
  assert.equal(r.pieces.filter(p => /asta/i.test(p.elemento)).length, 0);
});

test("sertare laterale: fiecare grup are corp rotit și direcția spre exteriorul patului", () => {
  const r = build({ ...FORM, bedStor: "drawers", bedBox: "both", bedBoxN: 2 });
  const fr = r.boxes.filter(b => b.role === "cassetto_frontale");
  assert.equal(fr.length, 4);
  fr.forEach(b => { assert.ok(b.body && b.body.xf && Math.abs(b.body.xf.a) === 1); });
  const L = 1660;
  fr.forEach(b => { const left = b.body.xf.a < 0; assert.ok(left ? b.x0 < 30 : b.x1 > L - 30, "frontul stă pe peretele din exterior"); });
});

test("cutii pe rotile: fiecare cutie poartă direcția laterală (slx) după latură", () => {
  const r = build({ bedStor: "boxes", bedBox: "both", bedBoxN: 2 });
  const g = r.boxes.filter(b => b.grp && /^BX/.test(b.grp));
  assert.ok(g.length >= 20);
  g.forEach(b => assert.ok(b.slx === 1 || b.slx === -1));
  g.forEach(b => assert.equal(b.slx > 0, (b.x0 + b.x1) / 2 > 830, "dreapta = +1, stânga = -1"));
});

test("pat fără sertare/cutii: nicio piesă nouă, nicio proprietate nouă", () => {
  const a = J(build({}).boxes), b = J(build({ ...FORM }).boxes);
  assert.ok(a.every(x => x.slx === undefined));
  assert.equal(a.length, b.length);
});

test("viewer: slideDir citește xf și slx", () => {
  const fs = require("fs"), path = require("path"), src = fs.readFileSync(path.join(__dirname, "..", "app", "viewer3d.js"), "utf8");
  assert.match(src, /body\.xf[\s\S]{0,120}return \[xf\.a > 0 \? 1 : -1, 0\]/);
  assert.match(src, /b\.slx[\s\S]{0,60}return \[b\.slx > 0 \? 1 : -1, 0\]/);
});
