/* Balamale alese de om, greutatea ușii și cât ține raftul (D-306).   node --test hingepos.test.js */
const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("fs"), vm = require("vm"), path = require("path");
const E = require("./engine.js");
const S = E.appEngine(), MM = E.MM, APP = path.join(__dirname, "..", "app");
const AC = { window: {} }; AC.self = AC.window; vm.createContext(AC); vm.runInContext(fs.readFileSync(path.join(APP, "ebanist-advice.js"), "utf8"), AC); const A = AC.window.EBAdvice;
vm.runInContext(fs.readFileSync(path.join(APP, "ebanist-ops.js"), "utf8"), S, { filename: "ebanist-ops.js" });
const J = o => JSON.parse(JSON.stringify(o));
S.handleIsProfile = () => false;
S.state.settings = { panelL: 2800, panelW: 2070, kerf: 4, matBody: "__b", matFront: "__b", matBack: "__k", matOvr: {}, matAdd: [MM("__b", 18), MM("__k", 3)], hwProd: { guida: "blum_tandem" } };
function gen(cfg) {
  const full = Object.assign({ type: "standard", name: "P", matBody: "__b", matFront: "__b", matBack: "__k", plinth: 0, L: 600, H: 1600, P: 600, tram: 0, shelves: 0, doors: 1, doorHinge: ["left"], drawers: 0, back: 1, handles: "maniglia" }, cfg);
  const b = S.buildModule(full), o = J(S.generateOperations({ boxes: b.boxes, cfg: full, G: S.deriveCarcass(S.carcassParams(full, {})) }));
  const box = b.boxes.filter(x => x.role === "frontale"), hin = o.hw.filter(h => h.type === "cerniera");
  return { b, o, box, hin, k: n => o.warnings.filter(w => w.k === n).length, rows: J(b.pieces), ys: hin.map(h => Math.round((h.w[1] - box[0].y0) * 10) / 10) };
}
test("câmpuri goale sau zero: exact ca înainte; distinta corpului nu depinde de balamale", () => {
  const a = gen({});
  for (const c of [{ hngN: 0 }, { hngYs: [] }, { hngTop: null, hngBot: "" }]) assert.deepEqual(gen(c).o, a.o, JSON.stringify(c));
  const b = gen({ hngTop: 150 }); assert.deepEqual(b.rows, a.rows); assert.notDeepEqual(b.o, a.o);
});
test("de sus, de jos, câte: capetele la cotă, restul la distanțe egale", () => {
  const h = gen({}).box[0], H = h.y1 - h.y0;
  assert.deepEqual(gen({ hngTop: 150, hngBot: 90, hngN: 3 }).ys, [90, Math.round((90 + (H - 150 - 90) / 2) * 10) / 10, H - 150]);
  assert.deepEqual(gen({ hngTop: 150, hngN: 2 }).ys, [100, H - 150]);
  assert.equal(gen({ hngN: 5 }).hin.length, 5);
});
test("lista exactă are prioritate, iar cupa, tasealele și placuța o urmează", () => {
  const r = gen({ hngYs: [900, 120, 500.5], hngN: 5 }); assert.deepEqual(r.ys, [120, 500.5, 900]);
  const D = r.o.pieces.find(p => p.role === "frontale"), cups = D.operations.filter(q => q.note === "tazza cerniera");
  assert.equal(cups.length, 3);
  r.hin.forEach(h => assert.equal(h.plate[1], h.w[1]));
  const F = r.o.pieces.find(p => p.pk === r.hin[0].against); assert.equal(F.operations.filter(q => q.note === "basetta cerniera").length, 6);
});
test("ce nu are loc nu se mută pe ascuns: rămân cele automate și se spune", () => {
  const a = gen({});
  for (const c of [{ hngYs: [100, 150] }, { hngYs: [20, 900] }, { hngYs: [100, 5000] }, { hngYs: [500] }, { hngTop: 1590 }, { hngTop: 20 }]) {
    const r = gen(c); assert.equal(r.k("opsHingePos"), 1, JSON.stringify(c)); assert.deepEqual(r.ys, a.ys);
  }
  assert.equal(a.k("opsHingePos"), 0);
});
test("mai puține decât cere înălțimea: se face cum zice omul, dar se spune", () => {
  const r = gen({ hngN: 2, H: 2200 }); assert.equal(r.hin.length, 2); assert.equal(r.k("opsHingeFew"), 1);
  assert.equal(gen({ hngN: 5, H: 2200 }).k("opsHingeFew"), 0);
});
test("raftul peste balama urmează poziția aleasă", () => {
  const base = { shelves: 0, partitions: [{ type: "ripiano", y: 500, span: "full" }] };
  assert.equal(gen({ ...base, hngYs: [100, 508, 1300] }).k("opsShelfVsHinge"), 1);
  assert.equal(gen({ ...base, hngYs: [100, 700, 1300] }).k("opsShelfVsHinge"), 0);
});
test("o singură ușă (cote absolute): lista ei e de la pardoseală, rândurile și numărul de bucăți rămân corecte", () => {
  const F = (hgs) => ({ doors: 0, L: 800, H: 1600, fronts: [{ x: 2, y: 2, w: 397, h: 796, hinge: "left", ...(hgs ? { hgs } : {}) }, { x: 401, y: 2, w: 397, h: 796, hinge: "right" }, { x: 2, y: 802, w: 796, h: 796, hinge: "left" }] });
  const a = gen(F()), b = gen(F([152, 402, 702])), an = r => r.rows.filter(x => /^Anta/.test(x.elemento));
  assert.equal(an(a).length, 2); assert.equal(an(b).length, 3); assert.equal(an(b).reduce((s, x) => s + x.pz, 0), 3);
  assert.deepEqual(an(b)[0].hgs, [150, 400, 700]); assert.equal(an(b)[1].hgs, undefined);
  const D = b.o.pieces.filter(p => p.role === "frontale"), M = S.matchOpsRows(D, b.rows);
  D.forEach((p, i) => { const n = p.operations.filter(q => q.note === "tazza cerniera").length, r = M[i].row; assert.equal(n, r.hgs ? 3 : 2); assert.equal(String(p.hgs || ""), String(r.hgs || "")); });
  assert.throws(() => gen(F([10, 402])), /balamalele la 10 \/ 402 mm nu au loc/);
});
test("densitatea scrisă pe material bate valoarea familiei", () => {
  assert.equal(A.densOf("PAL alb"), 650); assert.equal(A.densOf({ label: "PAL alb", dens: 720 }), 720); assert.equal(A.densOf({ label: "MDF", dens: 0 }), 750); assert.equal(A.densOf(null), 700);
  const row = { role: "frontale", elemento: "Anta", lung: 2000, larg: 600, sp: 19, pz: 1 };
  assert.equal(A.advise([row], { mat: () => "PAL", obj: () => ({ label: "PAL" }) }).filter(x => x.id === "HEAVY_DOOR")[0].values.kg, 14.8);
  assert.equal(A.advise([row], { mat: () => "PAL", obj: () => ({ label: "PAL", dens: 400 }) }).filter(x => x.id === "HEAVY_DOOR").length, 0);
});
test("raftul: calculul de mână (PAL 18, 800 × 500) și pragurile", () => {
  /* W = 384·2800·(500·18³/12) / (5·800²·300) = 272,2 N = 27,7 kg; placa 4,7 kg → 23 kg utili */
  const c = A.shelfLoad(800, 500, 18, "PAL", 0); assert.equal(c.own, 4.7); assert.equal(c.kg, 23); assert.equal(c.sag, undefined);
  const ok = A.shelfLoad(800, 500, 18, "PAL", 23); assert.equal(ok.ok, true); assert.ok(ok.ratio >= 300);
  const no = A.shelfLoad(800, 500, 18, "PAL", 40); assert.equal(no.ok, false); assert.ok(no.ratio < 300);
  assert.ok(A.shelfLoad(800, 500, no.needT, "PAL", 40).ok); assert.ok(!A.shelfLoad(800, 500, no.needT - 1, "PAL", 40).ok);
  assert.ok(A.shelfLoad(no.maxL, 500, 18, "PAL", 40 * no.maxL / 800).ok); assert.ok(!A.shelfLoad(no.maxL + 1, 500, 18, "PAL", 40 * (no.maxL + 1) / 800).ok);
  assert.equal(A.shelfLoad(3000, 500, 18, "PAL", 0).kg, 0);
});
test("sfatul despre raft: fără greutate scrisă = regula de dinainte; cu ea, sarcina omului", () => {
  const row = { role: "ripiano", elemento: "Ripiano", lung: 900, larg: 500, sp: 18, pz: 1 }, n = o => A.advise([row], Object.assign({ mat: () => "PAL" }, o)).filter(x => x.id === "SHELF_SAG");
  assert.deepEqual(n({}), n({ load: () => 0 })); assert.equal(n({}).length, 1); assert.equal(n({}).kg, undefined);
  assert.equal(n({ load: () => 8 }).length, 0);
  const h = n({ load: () => 60 })[0]; assert.equal(h.values.kg, 60);
  for (const l of Object.keys(A.TXT)) assert.match(A.text(l, h), /60 kg/);
});
test("graficul Blum: 2 / 3 / 4 / 5 balamale până la 6 / 12 / 17 / 22 kg, peste = fără număr; e cel din sursă", () => {
  assert.deepEqual([5, 6, 6.1, 12, 17, 22, 22.1].map(A.hingesByKg), [2, 2, 3, 3, 4, 5, null]);
  assert.match(fs.readFileSync(path.join(__dirname, "../tools/blum-data/E1.json"), "utf8"), /2 hinges 4-6 kg, 3: 6-12, 4: 12-17, 5: 17-22/);
});
