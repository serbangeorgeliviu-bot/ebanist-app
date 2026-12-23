/* D-281 — lățimea sertarului din lemn: pe glisiere sub sertar, golul minus 42 (49) mm e lățimea INTERIOARĂ (Blum SKW, KA-150 p. 419;
 * Hettich SKW, H-TA23 bk_385; GRASS LWS; Häfele Matrix UM: SB = LW − 42 + 2 × laterală). Pe glisiere laterale e cea exterioară. */
const { test } = require("node:test"), assert = require("node:assert/strict"), fs = require("fs"), path = require("path");
const { runCase } = require("./golden/engine.js"), { CASES } = require("./golden/cases.js");
const base = CASES.find(c => c.name === "30-cassettiera-18");
const run = (guida, cfg) => { const c = JSON.parse(JSON.stringify(base)); Object.assign(c.cfg, cfg || {}); c.settings = Object.assign({}, c.settings, { hwProd: Object.assign({}, (c.settings || {}).hwProd, { guida }) }); return runCase(c); };
const front = r => r.pieces.find(p => /^Fronte\/Retro cassetto/.test(p.elemento)), fondo = r => r.pieces.find(p => /^Fondo cassetto/.test(p.elemento));
test("glisiere sub sertar: față/spate și fund = gol − 42 (TANDEM 19 mm: − 49)", () => {
  for (const [g, d] of [["blum_tandem", 42], ["blum_movento", 42], ["blums_movento_blumotion_s", 42], ["blums_tandem19_locking", 49], ["gr_dynapro", 42], ["het_actro_5d", 42]]) {
    const r = run(g), lw = r.geom.L_int; assert.equal(front(r).lung, lw - d, g); assert.equal(fondo(r).lung, lw - d, g);
  }
});
test("glisiere laterale: exteriorul = gol − 25 / − 26, deci interiorul mai îngust cu două laterale", () => {
  for (const [g, d] of [["blum_230m", 25], ["haf_ball", 26]]) { const r = run(g); assert.equal(front(r).lung, r.geom.L_int - d - 2 * 18, g); }
});
test("sertarul interior: aceleași glisiere pe aceiași pereți, aceeași casă; numai frontalul lasă joc la ușă", () => {
  const a = run("blum_tandem", { drawerPos: "interno", doors: 1 }); assert.equal(front(a).lung, a.geom.L_int - 42);
});
test("laterala sertarului mai groasă decât admite glisiera: se spune, cota rămâne (Blum: 16 mm la seria 42, 19 mm la TANDEM 19)", () => {
  const H = require("fs").readFileSync(require("path").join(__dirname, "../app/index.html"), "utf8");
  assert.ok(/gS\.maxSide&&t>gS\.maxSide/.test(H));
  require("../app/ebanist-core.js"); const C = globalThis.slideById;
  for (const k of ["blum_tandem", "blum_movento", "blums_movento_blumotion_s", "blums_movento_tipon_blumotion", "blums_movento_tipon", "blums_tandem_locking", "blums_tandem_hook_peg"]) assert.equal(C(k).maxSide, 16, k);
  for (const k of ["blums_tandem19_locking", "blums_tandem19_hook_peg"]) assert.equal(C(k).maxSide, 19, k);
  assert.ok(!C("blum_230m").maxSide && !C("haf_ball").maxSide);
});
test("laterale prea groase pentru gol (corp de 25 mm): caseta nu încape, deci sertarul nu iese în distinctă", () => {
  for (const g of ["blum_tandem", "blum_movento", "gr_dynapro", "blums_tandem19_locking"]) for (const [mat, th] of [["m18", 18], ["m19", 19], ["m25", 25]]) {
    const c = JSON.parse(JSON.stringify(base)); c.cfg.matBody = mat; c.settings.hwProd.guida = g; const r = runCase(c), row = front(r);
    if (th === 25) assert.equal(row, undefined, g + " " + th); else assert.ok(row && row.lung + 2 * th <= r.geom.L_int - 2, g + " " + th);
  }
  /* pe glisiere laterale lățimea exterioară e cea a producătorului, deci 25 mm încape */
  const c = JSON.parse(JSON.stringify(base)); c.cfg.matBody = "m25"; c.settings.hwProd.guida = "blum_230m"; assert.ok(front(runCase(c)));
});
