/* Ebanist — D-259: blat cu laterale în cascadă (waterfall) și surplus pentru scaune.
 *
 *   node --test test/waterfall.test.js
 *
 * Ce trebuie să rămână adevărat:
 *  - fără `waterfall`/`overhang` rezultatul `deriveWorktop` e cel de dinainte (hash pe 6 intrări, calculat pe versiunea 5.165.0);
 *  - cascada pune panoul ÎN AFARA corpului: placa se lungește cu grosimea; capătul cu cascadă nu are cant; fără loc pe perete = eroare;
 *  - panoul: rând «Blat cascadă» (lungime = înălțimea până la fața de sus a plăcii, mitră 45° ca dată), grosimea din material (D-41),
 *    cutie 3D de la pardoseală până sub placă, fără găurire;
 *  - surplusul: în spate mută începutul plăcii spre perete (nu are loc → eroare), în față lărgește; peste limita estimată = avertisment;
 *  - insula (corp la distanță de perete) își păstrează distanța: `off` pe segment, adâncimea fără acea distanță.
 */
const { test, describe } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("fs"), vm = require("vm"), path = require("path"), crypto = require("crypto");
const E = require("./engine.js");
const S = E.appEngine(), MM = E.MM;
vm.runInContext(fs.readFileSync(path.join(__dirname, "..", "app", "ebanist-ops.js"), "utf8"), S, { filename: "ebanist-ops.js" });
vm.runInContext(fs.readFileSync(path.join(__dirname, "..", "app", "ebanist-worktop.js"), "utf8"), S, { filename: "ebanist-worktop.js" });
const J = x => JSON.stringify(x);
const D = JSON.parse(J(S.WORKTOP_DEFAULTS));
const keys = a => a.map(e => e.k);
const hash = x => crypto.createHash("sha1").update(J(x)).digest("hex").slice(0, 12);

const WALLS = [{ id: "w1", i: 0, L: 4800, angle: 90 }, { id: "w2", i: 1, L: 2400, angle: 90 }];
const mod = (name, wall, x0, x1, o) => Object.assign({ name, wall, x0, x1, front: 579, yTop: 720, rot: 0 }, o || {});
/* insulă: corpuri la 1500 mm de perete, adâncime 600 (fața la 2100 de perete, ca în wtFront) */
const isl = (name, x0, x1, o) => mod(name, "w1", x0, x1, Object.assign({ front: 2100, yTop: 850, off: 1500 }, o || {}));
const ISL = [isl("I1", 1000, 2066), isl("I2", 2066, 3133)];
const derive = (spec, walls, mods) => S.deriveWorktop(Object.assign({ name: "Blat 1", mods: ["I1", "I2"], th: 45 }, spec), walls || WALLS, mods || ISL);

describe("fără câmpuri noi: rezultatul de dinainte (hash pe versiunea 5.165.0)", () => {
  const W2 = [{ id: "w1", i: 0, L: 3000, angle: 90 }, { id: "w2", i: 1, L: 2400, angle: 90 }];
  const M2 = [mod("A", "w1", 0, 1800), mod("B", "w1", 1800, 3000), mod("C", "w2", 600, 2400)];
  const cases = [{ mods: ["A", "B"] }, { mods: ["A", "B"], ovS: 30 }, { mods: ["A", "B", "C"], through: ["first"] },
    { mods: ["A", "B", "C"], through: ["second"] }, { mods: ["A", "B", "C"], joint: "mitre" }, { mods: ["A", "B"], cutouts: [{ kind: "sink", seg: 0, x: 1500 }] }];
  const HASHES = ["648b3a6bf6e7", "648b3a6bf6e7", "9ad6cdc6ec27", "34997282d92a", "79be681d348e", "3b99992a272f"];
  cases.forEach((c, i) => test("intrarea " + (i + 1), () => {
    assert.equal(hash(S.deriveWorktop(Object.assign({ name: "Blat 1" }, c), W2, M2)), HASHES[i]);
  }));
  test("cheile noi apar numai când sunt cerute", () => {
    const r = S.deriveWorktop({ name: "Blat 1", mods: ["A", "B"] }, W2, M2);
    assert.equal(r.waterfalls, undefined); assert.equal(r.segments[0].off, undefined); assert.equal(r.segments[0].waterfall, undefined);
  });
  test("date: limita surplusului e estimare nevalidată; mitra cascadei e 45°", () => {
    assert.equal(D.overhang.max, 300); assert.equal(D.overhang.est, true); assert.equal(D.overhang.verificat, false);
    assert.equal(D.waterfall.mitre, 45); assert.equal(D.waterfall.verificat, false);
  });
});

describe("insula (corp la distanță de perete) fără cascadă", () => {
  test("surplusul activează modul cu distanța: placa începe la corp, nu la perete", () => {
    const r = derive({ overhang: 1 });
    assert.equal(J(r.errors), "[]");
    const s = r.segments[0];
    assert.equal(s.off, 1499); assert.equal(s.P, 600 + D.ov_front + 1);
  });
});

describe("cascadă", () => {
  const both = derive({ waterfall: "both" }), sx = derive({ waterfall: "sx" }), dx = derive({ waterfall: "dx" });
  test("«both»: placa se lungește cu grosimea la fiecare capăt, două panouri", () => {
    assert.equal(J(both.errors), "[]");
    const s = both.segments[0];
    assert.equal(s.from, 1000 - 45); assert.equal(s.to, 3133 + 45); assert.equal(s.L, 2133 + 90);
    assert.equal(both.waterfalls.length, 2);
    assert.equal(J(both.waterfalls.map(w => w.side)), '["sx","dx"]');
  });
  test("panoul: înălțimea = corp + grosime placă (muchia lungă a mitrei), adâncimea plăcii, de la distanța insulei", () => {
    const [a, b] = both.waterfalls, s = both.segments[0];
    assert.equal(a.L, 850 + 45); assert.equal(a.P, s.P); assert.equal(a.th, 45); assert.equal(a.off, 1500);
    assert.equal(a.from, s.from); assert.equal(b.from, s.to - 45);
    assert.equal(s.off, 1500); assert.equal(s.P, 600 + D.ov_front);
  });
  test("panoul stă în afara corpului: fața lui dinăuntru atinge corpul", () => {
    const [a, b] = both.waterfalls;
    assert.equal(a.from + a.th, 1000); assert.equal(b.from, 3133);
  });
  test("un singur capăt: «sx» nu atinge capătul drept și invers", () => {
    assert.equal(sx.waterfalls.length, 1); assert.equal(sx.segments[0].from, 955); assert.equal(sx.segments[0].to, 3133);
    assert.equal(dx.waterfalls.length, 1); assert.equal(dx.segments[0].from, 1000); assert.equal(dx.segments[0].to, 3178);
  });
  test("cantul: capătul cu cascadă nu are cant", () => {
    assert.equal(derive({}).segments[0].bordo, "1L+2C");
    assert.equal(sx.segments[0].bordo, "1L+1C"); assert.equal(both.segments[0].bordo, "1L");
    assert.equal(J(both.segments[0].waterfall), '{"start":true,"end":true}');
  });
  test("fără loc pe perete = eroare cu cotele, nu piesă mutată", () => {
    const m = [isl("I1", 20, 1000), isl("I2", 1000, 2000)];
    const r = derive({ waterfall: "sx" }, null, m);
    assert.ok(keys(r.errors).includes("wtWaterfallRoom"));
    assert.equal(r.errors[0].need, 45); assert.equal(r.errors[0].have, 20);
    const m2 = [isl("I1", 1000, 2000), isl("I2", 2000, 4780)];
    assert.ok(keys(derive({ waterfall: "dx" }, null, m2).errors).includes("wtWaterfallRoom"));
  });
  test("fără grosime (material) nu se poate: eroare", () => {
    assert.ok(keys(derive({ waterfall: "both", th: 0 }).errors).includes("wtNoMat"));
  });
  test("pe un colț: cascada stă la capetele libere ale lanțului (sx = început, dx = sfârșit)", () => {
    const m = [mod("A", "w1", 500, 3000, { front: 579 }), mod("C", "w2", 0, 1800, { front: 579 })];
    const r = S.deriveWorktop({ name: "B", mods: ["A", "C"], waterfall: "both", th: 38, through: ["first"] }, WALLS, m);
    assert.equal(J(r.errors), "[]");
    assert.equal(r.waterfalls.length, 2);
    assert.equal(r.waterfalls[0].seg, 0); assert.equal(r.waterfalls[1].seg, 1);
    assert.equal(r.segments[0].start, "free"); assert.equal(r.segments[1].end, "free");
  });
  test("deterministă", () => { assert.equal(J(derive({ waterfall: "both", overhang: 300 })), J(derive({ waterfall: "both", overhang: 300 }))); });
});

describe("surplus", () => {
  test("în spate: începutul plăcii se mută spre perete, adâncimea crește", () => {
    const r = derive({ overhang: 300 }), s = r.segments[0];
    assert.equal(J(r.errors), "[]");
    assert.equal(s.off, 1200); assert.equal(s.P, 600 + D.ov_front + 300);
    assert.equal(J(keys(r.warnings)), "[]");
  });
  test("în față: adâncimea crește, `off` rămâne", () => {
    const s = derive({ overhang: 250, overhangSide: "front" }).segments[0];
    assert.equal(s.off, 1500); assert.equal(s.P, 600 + D.ov_front + 250);
  });
  test("peste limita estimată: avertisment, nu eroare", () => {
    const r = derive({ overhang: 400 });
    assert.equal(J(r.errors), "[]");
    const w = r.warnings.find(x => x.k === "wtOverhangLong");
    assert.ok(w); assert.equal(w.mm, 400); assert.equal(w.max, 300);
  });
  test("surplus în față: se numără cu depășirea frontală", () => {
    assert.ok(keys(derive({ overhang: 290, overhangSide: "front" }).warnings).includes("wtOverhangLong"));
  });
  test("în spate fără loc (corp lipit de perete) = eroare", () => {
    const r = S.deriveWorktop({ name: "B", mods: ["A"], overhang: 300, th: 38 }, WALLS, [mod("A", "w1", 0, 1800)]);
    assert.ok(keys(r.errors).includes("wtOverhangNoRoom"));
  });
  test("negativ = eroare", () => { assert.ok(keys(derive({ overhang: -5 }).errors).includes("wtOverhangNeg")); });
  test("corpuri la distanțe diferite de perete: avertisment", () => {
    const m = [isl("I1", 1000, 2066), isl("I2", 2066, 3133, { off: 1200, front: 1800 })];
    assert.ok(keys(derive({ overhang: 1 }, null, m).warnings).includes("wtOffsets"));
  });
});

/* ---------- panoul ca piesă ---------- */
function build(cfg) {
  S.state.settings = { panelL: 4100, panelW: 650, kerf: 4, matBody: "__w", matFront: "__w", matBack: "__w", matOvr: {}, matAdd: [MM("__w", 45), MM("__x", 25)] };
  const full = Object.assign({ name: "Blat 1 · cascadă sx", type: "blat", L: 45, P: 620, matBody: "__w", bordo: "1L", wf: { H: 895, side: "sx" } }, cfg);
  const b = S.buildModule(full);
  const ops = JSON.parse(J(S.generateOperations({ boxes: b.boxes, cfg: full, G: null })));
  return { b, full, ops };
}
describe("Panoul de cascadă (piesă blat verticală)", () => {
  const r = build();
  test("un rând: «Blat cascadă», lungime = înălțimea, adâncime, grosime din material (D-41), mitră 45° ca dată", () => {
    assert.equal(r.b.pieces.length, 1);
    const p = r.b.pieces[0];
    assert.equal(p.elemento, "Blat cascadă"); assert.equal(p.lung, 895); assert.equal(p.larg, 620); assert.equal(p.sp, 45); assert.equal(p.role, "blat");
    assert.equal(p.bordo, "1L"); assert.equal(J(p.bevel), '{"top":45}'); assert.equal(J(p.axis_mapping), '{"lung":"H","larg":"P","sp":"L"}');
    assert.equal(build({ matBody: "__x" }).b.pieces[0].sp, 25);
  });
  test("3D: o cutie de la pardoseală până sub placă, grosimea pe x", () => {
    assert.equal(r.b.boxes.length, 1);
    const b = r.b.boxes[0];
    assert.equal(b.x1 - b.x0, 45); assert.equal(b.y0, 0); assert.equal(b.y1, 850); assert.equal(b.z1 - b.z0, 620); assert.equal(b.role, "blat");
  });
  test("fără găurire: nicio operație pe panou", () => {
    const pcs = r.ops.pieces || [];
    pcs.forEach(p => assert.equal((p.operations || []).length, 0));
    assert.ok((r.ops.warnings || []).some(w => w.k === "opsWaterfallNoDrill"));
    assert.ok(!(build({ wf: undefined, L: 2223, P: 620 }).ops.warnings || []).some(w => w.k === "opsWaterfallNoDrill"));
  });
  test("înălțime sub grosime / fără material = eroare", () => {
    assert.throws(() => build({ wf: { H: 30, side: "sx" } }), /înălțimea/);
    assert.throws(() => build({ matBody: "nu-exista" }), /alege materialul blatului/);
  });
  test("placa cu cascadă își poartă mitra în rând, cota rămâne", () => {
    const s = build({ wf: undefined, L: 2223, P: 620, bordo: "1L", wfMitre: { start: true, end: false } }).b.pieces[0];
    assert.equal(s.lung, 2223); assert.equal(J(s.bevel), '{"start":45}');
    assert.equal(build({ wf: undefined, L: 2223, P: 620 }).b.pieces[0].bevel, undefined);
  });
});
