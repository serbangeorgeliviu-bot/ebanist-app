/* D-224 — calculatorul de pante: unghi, limite, înălțimi; limitele sunt cele din TOPPROFILE */
const test = require("node:test"), assert = require("node:assert"), fs = require("fs"), path = require("path"), vm = require("vm");
const A = path.resolve(__dirname, "../app");
const ctx = {}; vm.createContext(ctx); ctx.globalThis = ctx;
vm.runInContext(fs.readFileSync(path.join(A, "ebanist-slope.js"), "utf8"), ctx);
const S = ctx.EBSlope;
test("pe adâncime: unghiul = atan(dh/D)", () => {
  const r = S.calc({ axis: "z", L: 1000, D: 600, h0: 1000, h1: 1600, t: 19 });
  assert.equal(r.run, 600); assert.equal(r.dh, 600); assert.ok(Math.abs(r.deg - 45) < 1e-9); assert.equal(r.error, null);
  assert.equal(JSON.stringify(r.heights.map(x => x.h)), JSON.stringify([1000, 1150, 1300, 1450, 1600]));
});
test("pe lățime: alergarea scade cele două laterale", () => {
  const r = S.calc({ axis: "x", L: 1038, D: 600, h0: 2000, h1: 700, t: 19 });
  assert.equal(r.run, 1000); assert.equal(r.dh, 1300);
});
test("limite: sub 20 mm și peste 60° dau eroare, ca în motor", () => {
  assert.equal(S.calc({ axis: "z", L: 800, D: 600, h0: 2000, h1: 2010 }).error, "flat");
  assert.equal(S.calc({ axis: "z", L: 800, D: 400, h0: 500, h1: 1500 }).error, "steep");
  assert.equal(S.calc({ axis: "z", L: 800, D: 0, h0: 500, h1: 1500 }).error, "input");
});
test("exemplele intră în limite", () => {
  for (const k of Object.keys(S.PRESETS)) assert.equal(S.calc(Object.assign({ t: 19 }, S.PRESETS[k])).error, null, k);
});
test("limitele implicite = TOPPROFILE din core", () => {
  const core = fs.readFileSync(path.join(A, "ebanist-core.js"), "utf8");
  const m = core.match(/TOPPROFILE = \{ min_diff: (\d+), max_deg: (\d+)/);
  assert.equal(S.DEF.minDiff, +m[1]); assert.equal(S.DEF.maxDeg, +m[2]);
});
test("cele 7 limbi au aceleași chei sl*/sn*", () => {
  const c = {}; vm.createContext(c);
  vm.runInContext(fs.readFileSync(path.join(A, "ebanist-slope-i18n.js"), "utf8") + ";this.S=SLOPE_I18N;" + fs.readFileSync(path.join(A, "ebanist-drawcalc-i18n.js"), "utf8") + ";this.D=DRAWCALC_I18N", c);
  const ks = o => Object.keys(o).sort().join();
  for (const l of ["it", "ro", "en", "fr", "de", "pl", "es"]) { assert.equal(ks(c.S[l]), ks(c.S.en), l); assert.equal(ks(c.D[l]), ks(c.D.en), l); }
});
