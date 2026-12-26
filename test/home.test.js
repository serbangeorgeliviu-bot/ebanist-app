/* Ecranul Proiecte (D-296): regulile pure din app/ebanist-home.js și legăturile din index.html */
const { test, describe } = require("node:test"), assert = require("node:assert/strict"), fs = require("fs"), path = require("path");
require("../app/ebanist-home.js"); const H = globalThis.EBHome, html = fs.readFileSync(path.join(__dirname, "../app/index.html"), "utf8"), sw = fs.readFileSync(path.join(__dirname, "../app/sw.js"), "utf8");
const SEED = [["M", "Fianco", 600, 500, 2, "2L", "m"], ["M", "Anta", 596, 296, 1, "2L", "m"]];
const mk = o => Object.assign({ id: "a", demo: 1, pieces: SEED.map((r, i) => ({ id: String(i), modulo: r[0], elemento: r[1], lung: r[2], larg: r[3], pz: r[4], bordo: r[5], materiale: r[6] })) }, o);

describe("Proiecte (D-296)", () => {
  test("direcția filei urmează bara de jos", () => {
    assert.equal(H.direction("projects", "list"), 1); assert.equal(H.direction("summary", "build"), -1);
    assert.equal(H.direction("list", "list"), 0); assert.equal(H.direction("list", "altceva"), 0);
  });
  test("mișcarea și fotografia se opresc unde trebuie", () => {
    assert.equal(H.motionOn({}), true); assert.equal(H.motionOn({ reduced: true }), false); assert.equal(H.motionOn({ webdriver: true }), false);
    const ok = { gl: true, memory: 8, cores: 8 };
    assert.equal(H.photoOn(ok), true); assert.equal(H.photoOn({ gl: true }), true);
    for (const bad of [{ gl: false }, { webdriver: true }, { memory: 2 }, { cores: 2 }, { saveData: true }]) assert.equal(H.photoOn(Object.assign({}, ok, bad)), false, JSON.stringify(bad));
  });
  test("cheia fotografiei: corpul, decorul și tema contează, bifele nu", () => {
    const p = mk({ configs: { A: { L: 1000 } } }), k = H.photoKey(p, true);
    p.pieces[0].done = 1; assert.equal(H.photoKey(p, true), k);
    assert.notEqual(H.photoKey(p, false), k); p.configs.A.L = 1001; assert.notEqual(H.photoKey(p, true), k);
    const k2 = H.photoKey(p, true); p.decor = [{ t: "vase" }]; assert.notEqual(H.photoKey(p, true), k2);
  });
  test("cifrele cresc și se opresc exact pe valoare", () => {
    assert.equal(H.countAt(182, 0, 0), 0); assert.equal(H.countAt(41.83, 1, 2), 41.83); let last = -1;
    for (let t = 0; t <= 1; t += .1) { const v = H.countAt(182, t, 0); assert.ok(v >= last && v <= 182 && Number.isInteger(v)); last = v; }
  });
  test("numai exemplul neatins se înlocuiește", () => {
    assert.equal(H.seedUntouched(mk(), SEED), true);
    for (const o of [{ demo: undefined }, { configs: { A: {} } }, { orSeeded: 1 }, { client: "X" }, { pieces: [] }, { survey: {} }]) assert.equal(H.seedUntouched(mk(o), SEED), false, JSON.stringify(o));
    for (const f of [q => q.done = 1, q => q.lung = 601, q => q.materiale = "x", q => q.pz = 3]) { const p = mk(); f(p.pieces[0]); assert.equal(H.seedUntouched(p, SEED), false); }
  });
  test("exemplul se înlocuiește numai la prima pornire; fișierele noi merg și offline", () => {
    assert.match(html, /MAT_LOADED&&!state\.seenIntro&&!OrderRail\.active\(\)&&EBHome\.seedUntouched/);
    for (const f of ["./ebanist-home.js", "./img/intro-kitchen.webp"]) { assert.ok(sw.includes('"' + f + '"'), f); assert.ok(fs.existsSync(path.join(__dirname, "../app", f)), f); }
  });
  test("textele noi există în toate cele 7 limbi și sunt diferite", () => {
    for (const k of ["pjCont", "pjSample", "pjOpen3d", "introDemo", "introDemoSub"]) {
      const v = [...html.matchAll(new RegExp('Object\\.assign\\(I18N\\.(\\w\\w),\\{[^\\n]*"' + k + '": "([^"]+)"', "g"))];
      assert.equal(new Set(v.map(m => m[1])).size, 7, k); assert.equal(new Set(v.map(m => m[2])).size, 7, k);
    }
  });
});
