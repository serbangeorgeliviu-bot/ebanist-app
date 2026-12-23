/* Ebanist — D-257: portsticla / rastelul de vin, `cfg.wineCols` × `cfg.wineRows`.
 *
 *   node --test test/wine.test.js
 *
 * Ce trebuie să rămână adevărat:
 *  - geometria pură (ebanist-wine.js): celulă = sticlă + joc, separator deasupra fiecărui rând, (cols−1)·rows despărțitoare;
 *  - corp 800×650×520 cu o ușă, 5 × 3: rândurile «Separatore portabottiglie» (3) și «Divisorio portabottiglie» (12), rolurile noi, grosimea din materialul rafturilor;
 *  - rafturile `cfg.shelves` stau DEASUPRA grilei;
 *  - o grilă care nu încape (lățime, înălțime, adâncime) = eroare, nu piesă mutată;
 *  - fără cfg nou distinta e identică cu cea de dinainte (hash FNV pe rânduri + cutii + avertismente, calculat pe 5.163.0);
 *  - închiderea și invarianții trec; 3D = distinta (cotele cutiilor = ale rândurilor); găurire: nicio gaură, avertisment `opsWineNoDrill`.
 */
const { test, describe } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("fs"), vm = require("vm"), path = require("path");
const E = require("./engine.js");
const S = E.appEngine(), MM = E.MM;
vm.runInContext(fs.readFileSync(path.join(__dirname, "..", "app", "ebanist-ops.js"), "utf8"), S, { filename: "ebanist-ops.js" });
const W = S.EBWine;
const arr = x => Array.from(x || []);
const near = (a, b, e = 0.06) => assert.ok(Math.abs(a - b) <= e, a + " ≈ " + b);

function setSettings() {
  S.state.settings = { panelL: 2800, panelW: 2070, kerf: 4, matBody: "__b", matFront: "__b", matBack: "__b",
    matOvr: {}, matAdd: [MM("__b", 19), MM("__t", 8)], hwProd: { guida: "blum_tandem" } };
}
const BASE = { name: "B", type: "standard", L: 800, H: 650, P: 520, plinth: 0, tram: 0, shelves: 2, drawers: 0, doors: 1, back: 1, hang: 0,
  support: "sospeso", matBody: "__b", matFront: "__b", matBack: "__t", drawerSys: "legno" };
function build(cfg) {
  setSettings();
  const full = Object.assign({}, BASE, cfg);
  const b = S.buildModule(full);
  const pieces = b.pieces.map(x => Object.assign({}, x));
  const G = S.deriveCarcass(S.carcassParams(full, {}));
  const M = S.carcassMaterials(full);
  const ths = [...new Set(Object.values(M.sp).concat(pieces.map(x => x.sp)).filter(x => x > 0))];
  return { b, full, pieces, G, M,
    close: () => arr(S.validateCarcassClosure(full, pieces, G)),
    ko: () => arr(S.failedInvariants(full, pieces, G, { materials: M.mats, thicknesses: ths })).map(r => r.id),
    ops: () => JSON.parse(JSON.stringify(S.generateOperations({ boxes: b.boxes, cfg: full, G }))) };
}
const row = (r, re) => r.pieces.find(p => re.test(p.elemento || ""));
const fnv = s => { let x = 0x811c9dc5; for (let i = 0; i < s.length; i++) { x = (x ^ s.charCodeAt(i)) >>> 0; x = (x * 0x01000193) >>> 0; } return ("0000000" + x.toString(16)).slice(-8); };

describe("geometria pură (EBWine)", () => {
  test("cols/rows: limite, lipsă = 0, perechea e obligatorie", () => {
    assert.equal(W.colsOf({}), 0); assert.equal(W.colsOf({ wineCols: 0 }), 0); assert.equal(W.colsOf({ wineCols: "x" }), 0);
    assert.equal(W.colsOf({ wineCols: 3.4 }), 3); assert.equal(W.colsOf({ wineCols: 99 }), W.COLS_MAX); assert.equal(W.rowsOf({ wineRows: 99 }), W.ROWS_MAX);
    assert.equal(W.on({ wineCols: 4 }), false); assert.equal(W.on({ wineCols: 4, wineRows: 2 }), true);
  });
  test("celulă = sticlă + joc; separator deasupra fiecărui rând; despărțitoare (cols−1)·rows", () => {
    const g = W.geom(5, 3, 762, 19), cH = W.BOTTLE_D.mm + W.JOC.mm;
    near(g.cellH, cH, 1e-9); near(g.cellW, (762 - 4 * 19) / 5, 1e-9);
    assert.equal(g.nH, 3); assert.equal(g.nV, 12);
    near(g.hSep[0].y0, cH, 1e-9); near(g.hSep[2].y1, 3 * (cH + 19), 1e-9); near(g.rackH, 3 * (cH + 19), 1e-9);
    near(g.vSep[0].x0, g.cellW, 1e-9); near(g.vSep[0].y1, cH, 1e-9);
    assert.equal(W.BOTTLE_D.est, true); assert.equal(W.JOC.est, true);
  });
  test("celulele au lățimea completă a secțiunii: x ultimul despărțitor + celulă = W", () => {
    const g = W.geom(4, 1, 700, 18), last = g.vSep[g.vSep.length - 1];
    near(last.x1 + g.cellW, 700, 1e-9);
  });
  test("fit: încape / lățime / înălțime / adâncime", () => {
    assert.equal(W.fit(5, 3, 762, 612, 492, 19), null);
    assert.equal(W.fit(8, 1, 762, 612, 492, 19).k, "width");
    assert.equal(W.fit(2, 6, 762, 612, 492, 19).k, "height");
    assert.equal(W.fit(2, 2, 762, 612, 240, 19).k, "depth");
  });
  test("blocker", () => {
    assert.equal(W.blocker({ type: "standard" }), null);
    assert.equal(W.blocker({ type: "angolare" }), "type");
    assert.equal(W.blocker({ type: "standard", sections: true }), "sections");
    assert.equal(W.blocker({ type: "standard", drawers: true }), "drawers");
  });
});

describe("corp 800×650×520 (B04), 5 × 3", () => {
  const r = build({ wineCols: 5, wineRows: 3 });
  const t = r.G.sp_ripiano, cH = 84;
  test("rânduri: 3 separatoare orizontale și 12 despărțitoare, cu rolurile noi", () => {
    const h = row(r, /^Separatore portabottiglie/), v = row(r, /^Divisorio portabottiglie/);
    assert.ok(h && v);
    assert.equal(h.pz, 3); assert.equal(h.role, "portabottiglie_o"); assert.equal(h.lung, Math.floor(r.G.exact.sectiune_W)); assert.equal(h.larg, Math.round(r.G.ripiano_D));
    assert.equal(v.pz, 12); assert.equal(v.role, "portabottiglie_v"); assert.equal(v.lung, cH); assert.equal(v.larg, Math.round(r.G.ripiano_D));
    assert.equal(h.sp, t); assert.equal(v.sp, t);                      // grosimea vine din materialul rafturilor (D-41)
    assert.equal(h.bordo, "1L"); assert.equal(v.bordo, "1L");
  });
  test("sunt panouri tăiate din placă: intră în numărul de piese, nu sunt accesorii", () => {
    const flat = build({}), pt = S.panelTotals;
    if (typeof pt === "function") assert.equal(pt(r.pieces).pcs, pt(flat.pieces).pcs + 15);
    assert.equal(r.pieces.length, flat.pieces.length + 2);
  });
  test("rafturile rămân și stau DEASUPRA grilei", () => {
    const sh = row(r, /^Ripiano/); assert.equal(sh.pz, 2); assert.equal(r.b.warn.shMissing, 0);
    const top = Math.max(...r.b.boxes.filter(b => b.role === "portabottiglie_o").map(b => b.y1));
    r.b.boxes.filter(b => b.role === "ripiano").forEach(b => assert.ok(b.y0 >= top - 0.06, "raft sub grilă: " + b.y0 + " < " + top));
  });
  test("3D = distinta: cutiile separatoarelor au lățimea și adâncimea rândurilor", () => {
    const hs = r.b.boxes.filter(b => b.role === "portabottiglie_o"), vs = r.b.boxes.filter(b => b.role === "portabottiglie_v");
    assert.equal(hs.length, 3); assert.equal(vs.length, 12);
    const h = row(r, /^Separatore/), v = row(r, /^Divisorio/);
    hs.forEach(b => { near(b.x1 - b.x0, h.lung, 0.5); near(b.y1 - b.y0, h.sp, 0.5); near(b.z1 - b.z0, h.larg + 0, 20.5); });
    vs.forEach(b => { near(b.y1 - b.y0, v.lung, 0.5); near(b.x1 - b.x0, v.sp, 0.5); });
    const pks = new Set(r.b.boxes.filter(b => /^portabottiglie/.test(b.role || "")).map(b => b.pk)); assert.equal(pks.size, 15);
  });
  test("închiderea și invarianții trec", () => {
    assert.equal(r.close().length, 0);
    assert.equal(r.ko().length, 0);
  });
  test("celulele sunt libere: lățime ≥ sticlă + joc, pe toată adâncimea", () => {
    const vs = r.b.boxes.filter(b => b.role === "portabottiglie_v").sort((a, b) => a.x0 - b.x0 || a.y0 - b.y0);
    const xs = [...new Set(vs.map(b => Math.round(b.x0 * 10)))].sort((a, b) => a - b).map(x => x / 10);
    for (let i = 1; i < xs.length; i++) assert.ok(xs[i] - xs[i - 1] - t >= W.BOTTLE_D.mm + W.JOC.mm - 0.1);
  });
});

describe("ce nu încape = eroare, nimic nu se mută", () => {
  test("prea multe coloane", () => assert.throws(() => build({ wineCols: 9, wineRows: 1 }), /^Error: Portsticlă: 9 coloane de sticle cer cel puțin \d+ mm între laterale \(sunt 762 mm\)$/));
  test("prea multe rânduri", () => assert.throws(() => build({ wineCols: 2, wineRows: 7 }), /Portsticlă: 7 rânduri de sticle cer cel puțin 721 mm înălțime liberă \(sunt 612 mm\)/));
  test("corp prea puțin adânc", () => assert.throws(() => build({ wineCols: 2, wineRows: 1, P: 260 }), /Portsticlă: adâncimea utilă de \d+ mm e sub minimul de 250 mm pentru sticle/));
  test("exact la limită încape (5 rânduri = 515 mm)", () => { const r = build({ wineCols: 2, wineRows: 5, shelves: 0 }); assert.equal(row(r, /^Separatore/).pz, 5); assert.equal(r.close().length, 0); });
});

describe("avertismente: nu se aplică, se spune", () => {
  const cases = [["type", { type: "angolare", L2: 900, H: 720, P: 560 }], ["ang", { angL: 10 }], ["hang", { hang: 1, H: 1400 }],
    ["sections", { tram: 1, L: 1400 }], ["drawers", { drawers: 2 }]];
  for (const [k, c] of cases) test("blocker " + k, () => {
    const r = build(Object.assign({ wineCols: 3, wineRows: 2 }, c));
    assert.equal(r.b.warn.wineRackUnsupported, k, JSON.stringify(r.b.warn));
    assert.ok(!row(r, /portabottiglie/));
  });
});

/* avertismentul «laterala sertarului prea groasă» (5.188.0) nu schimbă nicio piesă: se scoate din amprentă, iar valorile vechi trebuie să treacă neatinse */
const noSideTh = w => { if (!w || !w.drawWarn) return w; const d = w.drawWarn.filter(x => x.k !== "wDrawMoreSideTh"); return Object.assign({}, w, { drawWarn: d.length ? d : null }); };
describe("regresie: fără wineCols/wineRows distinta e cea de dinainte", () => {
  const sig = c => { const b = (setSettings(), S.buildModule(Object.assign({}, BASE, c))); return fnv(JSON.stringify([b.pieces, b.boxes, noSideTh(b.warn)])); };
  const CFGS = [{}, { doors: 2, drawers: 3, shelves: 3, H: 1800, support: "zoccolo", plinth: 80 }, { H: 2200, L: 600, P: 420, shelves: 6, doors: 0, shelfTilt: 15 },
    { tram: 1, L: 1200, shelves: 3, H: 900 }, { front: "vetro", doors: 2, shelves: 4, H: 1800, L: 900, support: "zoccolo", plinth: 80 }];
  const GOLD = ["a2fbf940", "3e824810" /* D-281: numai casa sertarului */, "9d335f08", "b6877060", "80cb0930"];   // calculate pe 5.163.0, înainte de portsticlă
  CFGS.forEach((c, i) => test("hash " + JSON.stringify(c).slice(0, 50), () => assert.equal(sig(c), GOLD[i])));
  test("0, doar coloane sau doar rânduri = ca fără", () => {
    const a = sig({}), b = sig({ wineCols: 0, wineRows: 0 }), c = sig({ wineCols: 4 }), d = sig({ wineRows: 2 });
    assert.equal(a, b); assert.equal(a, c); assert.equal(a, d);
  });
  test("niciun rând sau câmp nou", () => {
    const r = build({});
    assert.ok(!r.pieces.some(p => /portabottiglie/.test(p.role || "")));
    assert.equal(r.b.warn.wineRackUnsupported, undefined);
  });
});

describe("găurire", () => {
  const r = build({ wineCols: 5, wineRows: 3 }), o = r.ops(), flat = build({}).ops();
  test("fără găuri pe piesele portsticlei, cu avertisment, dar în listă", () => {
    const wp = o.pieces.filter(p => /^portabottiglie_/.test(p.role));
    assert.equal(wp.length, 15);
    wp.forEach(p => assert.equal((p.operations || []).length, 0));
    assert.equal(o.warnings.filter(w => w.k === "opsWineNoDrill").length, 1);
  });
  test("rafturile obișnuite rămân găurite ca înainte; fără wine, fără avertisment", () => {
    assert.ok(o.hw.filter(h => h.type === "reggipiano").length > 0);
    assert.equal(flat.warnings.filter(w => w.k === "opsWineNoDrill").length, 0);
  });
});
