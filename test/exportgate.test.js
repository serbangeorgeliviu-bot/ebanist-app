/* Ebanist — un corp valid nu trebuie blocat la export (D-45, D-46).
 *
 *   node --test test/exportgate.test.js
 *
 * Găsit la verificarea cap-coadă (20.10.2026): corpurile cu tavan înclinat cădeau pe A9 (piesele sunt
 * mai înalte decât H_lo, înălțimea interiorului plat) și cele cu uși pliabile pe I4 (rosturile dintre
 * foile unui pachet nu intrau în suma lățimilor) — distinta nu se mai putea exporta deși cotele erau corecte.
 */
const { test, describe } = require("node:test");
const assert = require("node:assert/strict");
const E = require("./engine.js");
const S = E.appEngine(), MM = E.MM;
const arr = x => Array.from(x || []);

function verdict(cfg0) {
  S.state.settings = { panelL: 2800, panelW: 2070, kerf: 4, matBody: "__b", matFront: "__b", matBack: "__k", matOvr: {},
    matAdd: [MM("__b", 18), MM("__k", 3)], hwProd: { guida: "blum_tandem" } };
  const cfg = Object.assign({ name: "C", matBody: "__b", matFront: "__b", matBack: "__k" }, cfg0);
  const pieces = S.buildModule(cfg).pieces.map(x => Object.assign({}, x));
  const G = S.deriveCarcass(S.carcassParams(cfg, {}));
  const M = S.carcassMaterials(cfg);
  const ths = [...new Set(Object.values(M.sp).concat(pieces.map(x => x.sp)).filter(x => x > 0))];
  const piesa_max = Math.max(...pieces.map(x => Math.max(x.lung, x.larg)));
  return {
    inv: arr(S.failedInvariants(cfg, pieces, G, { materials: M.mats, thicknesses: ths })).map(r => r.id),
    asr: arr(S.checkAssertions(G, { panelL: 2800, panelW: 2070, piesa_max, piesa_L: 0, piesa_W: 0, aria_per_material: 1 })).map(r => r.id),
  };
}
const BASE = { type: "standard", L: 1000, H: 2200, P: 600, t: 18, plinth: 80, tram: 1, shelves: 2, drawers: 0, doors: 2, back: 1, hang: 0,
  support: "zoccolo", shelfType: "mobile" };

describe("tavan înclinat: exportul nu se blochează", () => {
  for (const [nome, tp] of [["pe lățime", { axis: "x", h0: 2200, h1: 1700 }], ["pe lățime, invers", { axis: "x", h0: 1500, h1: 2200 }],
    ["pe adâncime", { axis: "z", h0: 2200, h1: 1600 }]])
    for (const doors of [0, 1, 2, 3])
      test(`${nome}, ${doors} uși`, () => {
        const v = verdict({ ...BASE, doors, topProfile: tp });
        assert.deepEqual(v, { inv: [], asr: [] });
      });
});

/* Găsit la proba „sub scară în L” (2.11.2026): tavanul pe pantă măsoară sqrt(rulare² + diferență²), iar la o pantă
 * lungă (L 1250, 1450 → 605) iese mai lung decât max(L, H) — A9 bloca exportul unui corp corect. */
describe("tavan înclinat: tavanul pe pantă poate depăși max(L, H)", () => {
  for (const [nome, cfg] of [
    ["sub scară 1450 → 605", { L: 1250, P: 600, plinth: 100, shelves: 1, doors: 2, H: 1450, topProfile: { axis: "x", h0: 1450, h1: 605 } }],
    ["invers", { L: 1250, P: 600, plinth: 100, shelves: 1, doors: 2, H: 1450, topProfile: { axis: "x", h0: 605, h1: 1450 } }],
    ["pe adâncime", { L: 600, P: 1250, plinth: 100, shelves: 0, doors: 1, H: 1450, topProfile: { axis: "z", h0: 1450, h1: 605 } }]])
    test(nome, () => {
      assert.deepEqual(verdict({ ...BASE, ...cfg }), { inv: [], asr: [] });
    });
  test("A9 tot prinde o piesă adevărat prea mare", () => {
    S.state.settings = { panelL: 2800, panelW: 2070, kerf: 4, matBody: "__b", matFront: "__b", matBack: "__k", matOvr: {}, matAdd: [MM("__b", 18), MM("__k", 3)], hwProd: { guida: "blum_tandem" } };
    const cfg = Object.assign({ name: "C", matBody: "__b", matFront: "__b", matBack: "__k" }, BASE, { L: 1250, H: 1450, P: 600, topProfile: { axis: "x", h0: 1450, h1: 605 } });
    const G = S.deriveCarcass(S.carcassParams(cfg, {}));
    const hyp = G.slope.run * G.slope.sec;
    const ids = x => arr(S.checkAssertions(G, { panelL: 0, panelW: 0, piesa_max: x, piesa_L: 0, piesa_W: 0, aria_per_material: 1 })).map(r => r.id);
    assert.deepEqual(ids(hyp), []);
    assert.ok(ids(hyp + 5).includes("A9"));
  });
});

describe("uși pliabile: exportul nu se blochează", () => {
  for (const fold of [2, 3, 4])
    for (const doors of [1, 2, 3])
      test(`${fold} foi, ${doors} uși`, () => {
        const v = verdict({ ...BASE, doors, fold });
        assert.deepEqual(v, { inv: [], asr: [] });
      });
  test("pliabil + pantă", () => {
    assert.deepEqual(verdict({ ...BASE, fold: 2, topProfile: { axis: "x", h0: 2200, h1: 1700 } }), { inv: [], asr: [] });
  });
  test("I4 tot prinde un gol adevărat: o foaie lipsă", () => {
    S.state.settings = { panelL: 2800, panelW: 2070, kerf: 4, matBody: "__b", matFront: "__b", matBack: "__k", matOvr: {}, matAdd: [MM("__b", 18), MM("__k", 3)], hwProd: { guida: "blum_tandem" } };
    const cfg = Object.assign({ name: "C", matBody: "__b", matFront: "__b", matBack: "__k" }, BASE, { fold: 3 });
    const pieces = S.buildModule(cfg).pieces.map(x => Object.assign({}, x));
    const G = S.deriveCarcass(S.carcassParams(cfg, {})), M = S.carcassMaterials(cfg);
    const bad = pieces.map(p => p.role === "frontale" ? { ...p, lung: Math.min(p.lung, p.larg) === p.lung ? p.lung - 40 : p.lung, larg: Math.min(p.lung, p.larg) === p.larg ? p.larg - 40 : p.larg } : p);
    const ko = arr(S.failedInvariants(cfg, bad, G, { materials: M.mats, thicknesses: [18, 3] })).map(r => r.id);
    assert.ok(ko.includes("I4"), "rânduri: " + ko);
  });
});

test("FOLD_GAP_LEAF din nucleu = FOLD.gap_leaf din aplicație", () => {
  const vm = require("vm");
  assert.equal(S.FOLD_GAP_LEAF, vm.runInContext("FOLD", S).gap_leaf);
});

/* D-293 — schița unui client (25.12.2026): două uși și o coloană de trei sertare la vedere. I4 cerea ca ușile singure să acopere
 * toată lățimea, deci orice corp cu sertare la vedere lângă uși era blocat la export. */
describe("sertare la vedere lângă uși: exportul nu se blochează", () => {
  const C = { ...BASE, L: 1800, H: 1600, plinth: 0, tram: 2, shelves: 0, drawers: 3, doors: 2, drawerPos: "vista", secMode: ["empty", "empty", "drawers"] };
  for (const [nome, o] of [["drept", {}], ["sub pantă 1600 → 600", { topProfile: { axis: "x", h0: 1600, h1: 600 } }],
    ["sertarele în stânga", { secMode: ["drawers", "empty", "empty"] }],
    ["două coloane de sertare", { tram: 3, L: 2400, secMode: ["empty", "empty", "drawers", "drawers"] }],
    ["sertare diferite pe coloană", { tram: 3, L: 2400, secMode: ["empty", "empty", "drawers", "drawers"], secDrawers: [null, null, 2, 4] }],
    ["lățime care nu se împarte exact", { L: 1777 }], ["o singură ușă", { tram: 1, doors: 1, L: 1100, secMode: ["empty", "drawers"] }]])
    test(nome, () => assert.deepEqual(verdict({ ...C, ...o }), { inv: [], asr: [] }));
  test("coloana de sertare între uși rămâne blocată (ușile s-ar suprapune cu ea)", () => {
    assert.ok(verdict({ ...C, secMode: ["empty", "drawers", "empty"] }).inv.includes("I4"));
  });
  test("rostul din core = DRAW_GAP din aplicație", () => {
    const fs = require("fs"), path = require("path"), rd = f => fs.readFileSync(path.join(__dirname, "../app", f), "utf8");
    assert.equal(rd("ebanist-core.js").match(/DRAW_GAP_COL = (\d+)/)[1], rd("index.html").match(/const DRAW_GAP=(\d+)/)[1]);
  });
});
