/* Ebanist — găurile a două piese care se îmbină cad una peste alta: glisieră stânga = dreapta, placuța balamalei la 37 mm de ușă, suporturi de raft la
 * aceeași înălțime, carcasa Minifix cu axa pe axa tijei, spatele sertarelor Blum din catalog. Simularea pe toate tipologiile: audit-mates.cjs (cere Chromium).
 *
 *   node --test test/mates.test.js
 */
const { test, describe } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("fs"), vm = require("vm"), path = require("path");
const E = require("./engine.js");
const S = E.appEngine(), MM = E.MM, arr = x => Array.from(x || []);
vm.runInContext(fs.readFileSync(path.join(__dirname, "..", "app", "ebanist-ops.js"), "utf8"), S, { filename: "ebanist-ops.js" });
S.handleIsProfile = () => false;

function build(cfg) {
  S.state.settings = { panelL: 2800, panelW: 2070, kerf: 4, matBody: "__b", matFront: "__b", matBack: "__k", matOvr: {},
    matAdd: [MM("__b", 19), MM("__b16", 16), MM("__b18", 18), MM("__b25", 25), MM("__k", 3), MM("pfl5", 5)], hwProd: { guida: "blum_tandem" } };
  const full = Object.assign({ type: "standard", L: 1000, H: 2200, P: 600, plinth: 80, tram: 1, shelves: 0, drawers: 0, doors: 0, back: 1, hang: 0, support: "zoccolo",
    shelfType: "mobile", drawerSys: "legno", drawerDist: "uguali", name: "X", matBody: "__b", matFront: "__b", matBack: "__k" }, cfg);
  const b = S.buildModule(full), G = S.deriveCarcass(S.carcassParams(full, {}));
  const ops = JSON.parse(JSON.stringify(S.generateOperations({ boxes: b.boxes, cfg: full, G })));
  return { b, ops, holes: re => arr(ops.pieces).flatMap(p => arr(p.operations).filter(o => o.type === "drill" && re.test(o.note)).map(o => ({ p, o }))) };
}
const r1 = v => Math.round(v * 10) / 10;

describe("găuri pereche", () => {
  test("glisiera: aceleași cote pe laterală și pe despărțitorul retras cu 20 mm", () => {
    const B = build({ drawers: 3, doors: 2 }), z = {};
    B.holes(/guida/).forEach(({ p, o }) => { const k = p.role + "@" + r1(o._w[1]); (z[k] = z[k] || []).push(r1(o._w[2])); });
    const Y = [...new Set(Object.keys(z).map(k => k.split("@")[1]))]; 
    /* rândul de jos cade la 5 mm de capătul despărțitorului: acolo nu se dă gaură, se spune */
    const both = Y.filter(y => z["divisorio@" + y]); assert.ok(both.length >= 2, "rânduri pe despărțitor: " + both.length);
    assert.ok(both.length === Y.length || arr(B.ops.warnings).some(w => w.k === "opsSlideHole"));
    both.forEach(y => { const a = z["fianco@" + y], d = z["divisorio@" + y]; assert.ok(a, "laterala la " + y); assert.deepEqual([...new Set(d)].sort(), [...new Set(a)].sort()); });
  });
  test("placuța balamalei: 37 mm de fața dinapoi a ușii, și pe despărțitor", () => {
    const B = build({ L: 1600, doors: 4, tram: 1, doorHinge: ["left", "right", "left", "right"] }), z = B.holes(/basetta/), roles = new Set();
    z.forEach(({ p, o }) => { roles.add(p.role); assert.equal(r1(600 - o._w[2]), 37, p.role); });
    assert.ok(roles.has("fianco") && roles.has("divisorio"), [...roles].join());
  });
  test("raftul stă pe patru găuri la aceeași înălțime", () => {
    const B = build({ L: 1600, doors: 4, shelves: 5, drawers: 2 }), g = {};
    arr(B.ops.hw).filter(h => h.type === "reggipiano" && h.seat).forEach(h => { const k = r1(h.w[1]) + (h.w[0] < 800 ? "s" : "d"); (g[k] = g[k] || new Set()).add(r1(h.seat[1])); });
    assert.ok(Object.keys(g).length); Object.entries(g).forEach(([k, v]) => assert.equal(v.size, 1, k + ": " + [...v]));
  });
  test("carcasa Minifix ajunge peste axa tijei la 16, 18, 19 și 25 mm (Häfele UK 2023, p. 7.13–7.14)", () => {
    for (const [m, T, want] of [["__b16", 16, 12.5], ["__b18", 18, 13.5], ["__b", 19, 13.5], ["__b25", 25, 17.5]]) {
      const c = build({ matBody: m, matFront: m }).holes(/eccentrico/); assert.ok(c.length); c.forEach(({ o }) => { assert.equal(o.depth, want); assert.ok(o.depth >= T / 2 + 4 && o.depth < T - 2); });
    }
  });
  test("îmbinare scurtă: diblul nu cade peste șurub", () => {
    for (let P = 118; P <= 180; P += 4) { const B = build({ H: 700, L: 600, P, tram: 0, back: 0, plinth: 0 });
      arr(B.ops.pieces).filter(p => p.role === "fianco").forEach(p => { const h = arr(p.operations).filter(o => /^(perno|tassello)/.test(o.note || ""));
        h.forEach((a, i) => h.slice(i + 1).forEach(b => assert.ok(Math.hypot(a.x - b.x, a.y - b.y) >= (a.dia + b.dia) / 2 + 1, `P${P}: ${a.note} / ${b.note}`))); }); }
  });
});

test("spatele sertarelor Blum din PAL: înălțimile tipărite în catalog, nu laterala minus o constantă", () => {
  const want = { legrabox: { N: 39, M: 63, K: 101, C: 148, F: 212 }, tandembox: { N: 69, M: 84, K: 116, C: 167, D: 199 } };
  Object.entries(want).forEach(([sys, hs]) => Object.entries(hs).forEach(([h, v]) => {
    const r = arr(build({ L: 600, H: 720, tram: 0, drawers: 1, drawerSys: sys, drawerH: h }).b.pieces).find(p => p.elemento === "Retro cassetto");
    assert.ok(r, sys + h); assert.equal(r.larg, v, sys + " " + h);
  }));
});
