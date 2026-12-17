/* D-226: „Din poză, cu AI-ul tău” — modulul pur (prompt, extragerea JSON-ului, verificarea spec-ului). */
const test = require("node:test"), assert = require("node:assert");
const fs = require("fs"), vm = require("vm"), path = require("path");
const ctx0 = vm.createContext({});
vm.runInContext(fs.readFileSync(path.join(__dirname, "..", "app", "ebanist-photoai.js"), "utf8"), ctx0, { filename: "ebanist-photoai.js" });
const P = ctx0.EBPhotoAI;
const norm = (raw, warn) => { const o = {}; ["name","type","L","H","P","drawers","doors","matBody"].forEach(k => { if (raw[k] != null) o[k] = raw[k]; }); if (raw.bogus) warn.push('bogus: "x" ?'); return o; };
const ctx = { normCfg: norm, defaultWall: 3000 };
const body = (n, L, from, extra) => ({ cfg: Object.assign({ name: n, type: "standard", L, H: 720, P: 560 }, extra && extra.cfg), at: Object.assign({ wall: "w1", from }, extra && extra.at) });

test("prompt: cotele omului, materialele din catalog, formatul", () => {
  const s = P.buildPrompt({ kind: "kitchen", W: 3600, H: 2600, D: 600, place: "L along two walls", langName: "Romanian", mats: [{ id: "egger_u961_st7_18", label: "Grafit" }], fields: "L: int 100-6000" });
  for (const x of ["3600", "2600", "600", "egger_u961_st7_18", "ebanist_spec", "Romanian", "fitted kitchen", "L: int 100-6000", "within 0 mm"]) assert.ok(s.includes(x), x);
});
test("extractJson: bloc de cod, ghilimele tipografice, virgulă în plus, text în jur", () => {
  const a = P.extractJson("Sure!\n```json\n{\"a\": 1,}\n```\nDone");
  assert.ok(a.ok && a.obj.a === 1);
  const b = P.extractJson("{ “name”: “x” }");
  assert.ok(b.ok && b.obj.name === "x");
  assert.equal(P.extractJson("niciun json").err, "nojson");
  assert.equal(P.extractJson("{ nu e json }").err, "parse");
});
test("spec valid: 4 corpuri pe un perete de 3000, perete implicit din formular", () => {
  const R = P.checkSpec({ ebanist_spec: 1, name: "Bucătărie", bodies: [body("A", 800, 0), body("B", 600, 800), body("C", 800, 1400), body("D", 800, 2200)] }, ctx);
  assert.ok(R.ok, JSON.stringify(R.errors)); assert.equal(R.room.walls[0].len, 3000); assert.equal(R.bodies.length, 4);
});
test("nu încape pe perete = eroare, nu piesă mutată", () => {
  const R = P.checkSpec({ bodies: [body("A", 1800, 0), body("B", 1300, 1800)] }, ctx);
  assert.ok(!R.ok); assert.ok(R.errors.some(e => /ends at 3100/.test(e)));
});
test("suprapunere: două baze în același loc; corp suspendat peste bază nu e suprapunere", () => {
  const R = P.checkSpec({ bodies: [body("A", 800, 0), body("B", 800, 400)] }, ctx);
  assert.ok(R.errors.some(e => /overlap/.test(e)));
  const R2 = P.checkSpec({ bodies: [body("A", 800, 0), body("W", 800, 0, { cfg: { H: 700, P: 320 }, at: { lift: 1400 } })] }, ctx);
  assert.ok(R2.ok, JSON.stringify(R2.errors));
});
test("tavan, perete inexistent, nume duplicate, câmp scos", () => {
  const R = P.checkSpec({ room: { walls: [{ len: 3000 }], height: 2400 }, bodies: [body("A", 800, 0, { cfg: { H: 2500 } }), body("A", 800, 800, { at: { wall: "w9" } }), body("A", 600, 1600, { cfg: { bogus: 1 } })] }, ctx);
  assert.ok(R.errors.some(e => /above the ceiling/.test(e)));
  assert.ok(R.errors.some(e => /wall "w9"/.test(e)));
  assert.ok(R.warnings.some(w => /bogus/.test(w)));
  assert.equal(new Set(R.bodies.map(b => b.cfg.name)).size, R.bodies.length);
});
test("errorText: numerotat, în engleză, gata de lipit; parse error separat", () => {
  const R = P.checkSpec({ bodies: [body("A", 4000, 0)] }, ctx);
  const t = P.errorText(R);
  assert.match(t, /^Ebanist checked your JSON/); assert.match(t, /1\. A: ends at 4000/);
  assert.match(P.errorText(null, { err: "nojson" }), /no JSON object found/);
});
test("goale și greșite: fără corpuri, fără perete, nu obiect", () => {
  assert.ok(!P.checkSpec({}, { normCfg: norm }).ok);
  assert.ok(!P.checkSpec([], ctx).ok);
  assert.ok(P.checkSpec({ bodies: [] }, ctx).errors.some(e => /empty/.test(e)));
});
test("corp mai adânc decât lat și înalt = eroare cu soluție (A9 al aplicației)", () => {
  const R = P.checkSpec({ bodies: [body("S1", 514, 0, { cfg: { H: 520, P: 600 } })] }, ctx);
  assert.ok(R.errors.some(e => /deeper|larger than both/.test(e) && /merge/.test(e)));
  const ok = P.checkSpec({ bodies: [body("S1", 1028, 0, { cfg: { H: 520, P: 600 } })] }, ctx);
  assert.ok(ok.ok, JSON.stringify(ok.errors));
  const p = P.buildPrompt({ kind: "wardrobe", W: 3600, H: 2600, D: 600 });
  assert.ok(/never be deeper than it is wide AND tall/.test(p));
});
test("blat: cerere cu lista de blaturi, câmp worktop acceptat sau avertisment", () => {
  const p = P.buildPrompt({ kind: "kitchen", W: 4200, H: 2700, D: 600, wmats: [{ id: "blat_lam_38", label: "Blat 38" }] });
  assert.ok(/blat_lam_38 = Blat 38/.test(p) && /"worktop"/.test(p) && /ceiling height/.test(p));
  assert.ok(!/"worktop"/.test(P.buildPrompt({ kind: "kitchen", W: 4200, H: 2700, D: 600 })));
  const a = P.checkSpec({ worktop: { mat: "blat_lam_38" }, bodies: [body("B1", 600, 0)] }, Object.assign({ worktopIds: ["blat_lam_38"] }, ctx));
  assert.deepEqual(a.worktop, { mat: "blat_lam_38" });
  const b = P.checkSpec({ worktop: { mat: "x" }, bodies: [body("B1", 600, 0)] }, Object.assign({ worktopIds: ["blat_lam_38"] }, ctx));
  assert.equal(b.worktop, null); assert.ok(b.warnings.some(w => /worktop/.test(w)));
});
test("corp de aparat: cotele vin din buildUnit, cfg dă doar numele și materialele; unit necunoscut = eroare", () => {
  const bu = (id, o, K) => id === "t_x" ? { ok: true, cfg: { type: "standard", L: 600, H: (K && K.tallH) || 2150, P: 560 }, lift: 0, warnings: ["w"] } : { ok: false, errors: ["unknown unit id"] };
  const c2 = Object.assign({ buildUnit: bu }, ctx);
  const a = P.checkSpec({ bodies: [{ unit: "t_x", cfg: { name: "T1" }, at: { from: 0 }, K: { tallH: 2400 } }] }, c2);
  assert.ok(a.ok, JSON.stringify(a.errors)); assert.equal(a.bodies[0].cfg.L, 600); assert.equal(a.bodies[0].cfg.H, 2400); assert.equal(a.bodies[0].unit, "t_x");
  assert.ok(a.warnings.some(w => /unit t_x/.test(w)));
  const b = P.checkSpec({ bodies: [{ unit: "nu", cfg: { name: "T1" } }] }, c2);
  assert.ok(!b.ok && b.errors.some(e => /unknown unit/.test(e)));
  const p = P.buildPrompt({ kind: "kitchen", W: 3000, H: 2700, D: 600, units: "- t_oven (tall)" });
  assert.ok(/APPLIANCE UNITS/.test(p) && /cfg\.flute/.test(p) && /mirror/.test(p));
});
test("întrebări cu variante aplicabile: questionsOf normalizează, applyChoices schimbă corpul după nume, worktop și înălțimea camerei", () => {
  const spec = { room: { walls: [{ len: 2000 }], height: 2600 }, worktop: { mat: "a" }, bodies: [body("B1", 1000, 0), body("B2", 1000, 1000)],
    questions: ["liberă", { q: "Uși?", options: [{ label: "Netede", set: [] }, { label: "Rigate", set: [{ body: "b1", cfg: { flute: 1, fluteW: 10 } }, { body: "B2", cfg: { mirror: 1 }, at: { lift: null } }] }, { label: "Fără blat", set: [{ worktop: null }, { room: { height: 2700 } }, { body: "nu_exista", cfg: { L: 5 } }] }, { label: "", set: [] }] }] };
  const q = P.questionsOf(spec);
  assert.equal(q.length, 2); assert.equal(q[0].opts.length, 0); assert.equal(q[1].opts.length, 3); assert.equal(q[1].opts[1].set.length, 2);
  const a = P.applyChoices(spec, [q[1].opts[1].set]);
  assert.equal(a.applied, 2); assert.equal(a.obj.bodies[0].cfg.flute, 1); assert.equal(a.obj.bodies[1].cfg.mirror, 1); assert.ok(!spec.bodies[0].cfg.flute, "originalul nu se schimbă");
  const c = P.applyChoices(spec, [q[1].opts[2].set]);
  assert.ok(!c.obj.worktop); assert.equal(c.obj.room.height, 2700); assert.deepEqual(c.skipped, ["nu_exista"]);
  const r = P.checkSpec(a.obj, ctx); assert.ok(r.ok, JSON.stringify(r.errors)); assert.equal(r.questions.length, 2); assert.equal(r.questions[1].opts.length, 3);
  const p = P.buildPrompt({ kind: "kitchen", W: 3000, H: 2700, D: 600 });
  assert.ok(/"options"/.test(p) && /APPLICABLE/.test(p));
});
