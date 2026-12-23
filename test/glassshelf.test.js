/* Ebanist — D-258: rafturile de sticlă ale vitrinei, `cfg.shelfMat` (catalog `materials-glass.json`).
 *
 *   node --test test/glassshelf.test.js
 *
 * Ce trebuie să rămână adevărat:
 *  - catalogul: sticlă clară și fumurie de 8 mm, în 7 limbi, fără cant, marcate `uso:"ripiano"`; grosimea 3D vine de acolo;
 *  - vitrină 900×1800×400, 3 rafturi: rând-accesoriu «Ripiano vetro» (fără cant, fără `sp`), «Reggipiano ripiano vetro» (4 pe raft), niciun «Ripiano mobile»;
 *  - înălțimile sunt ale rafturilor de panou, neschimbate;
 *  - 3D: cutii «g» de 8 mm cu lățimea și adâncimea rândului; închiderea și invarianții trec;
 *  - nu se aplică (avertisment, rafturi de panou): alt front decât vetro, rafturi fixe sau înclinate, pereți înclinați, id necunoscut = ignorat;
 *  - fără `shelfMat` distinta e identică cu cea de dinainte (hash FNV calculat pe 5.164.0);
 *  - găurire: nicio gaură pentru sticlă, avertisment `opsGlassNoDrill`, niciun `reggipiano`.
 */
const { test, describe } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("fs"), vm = require("vm"), path = require("path");
const E = require("./engine.js");
const S = E.appEngine(), MM = E.MM;
vm.runInContext(fs.readFileSync(path.join(__dirname, "..", "app", "ebanist-ops.js"), "utf8"), S, { filename: "ebanist-ops.js" });
const GS = S.EBGlassShelf;
const APP = path.join(__dirname, "..", "app");
const GLS = JSON.parse(fs.readFileSync(path.join(APP, "data", "materials-glass.json"), "utf8"));
GLS.materiali.forEach(m => S.MATDB.push(S.matFromCatalog(m)));
const IDX = fs.readFileSync(path.join(APP, "index.html"), "utf8");
const arr = x => Array.from(x || []);
const near = (a, b, e = 0.06) => assert.ok(Math.abs(a - b) <= e, a + " ≈ " + b);
const LANGS = ["it", "ro", "en", "fr", "de", "pl", "es"];

function setSettings() {
  S.state.settings = { panelL: 2800, panelW: 2070, kerf: 4, matBody: "__b", matFront: "__b", matBack: "__b",
    matOvr: {}, matAdd: [MM("__b", 19), MM("__t", 8)], hwProd: { guida: "blum_tandem" } };
}
const VIT = { name: "V", type: "standard", L: 900, H: 1800, P: 400, plinth: 80, tram: 0, shelves: 3, drawers: 0, doors: 2, front: "vetro", back: 1, hang: 0,
  support: "zoccolo", matBody: "__b", matFront: "__b", matBack: "__t", drawerSys: "legno" };
function build(cfg) {
  setSettings();
  const full = Object.assign({}, VIT, cfg);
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

describe("catalog și reguli pure", () => {
  test("sticla clară și cea fumurie: 8 mm, 7 limbi, fără cant, uso:ripiano, estimare de preț lipsă", () => {
    GS.IDS.forEach(id => {
      const m = GLS.materiali.find(x => x.id === id);
      assert.ok(m, id); assert.equal(m.spessore, 8); assert.equal(m.uso, "ripiano"); assert.equal(m.bordo_abs.disponibile, false);
      LANGS.forEach(l => assert.ok(m.nome_i18n[l], id + " " + l));
      assert.equal(m.prezzo_mq, null);
      const eff = S.matById(id); assert.equal(eff.th, 8); assert.equal(eff.noEdge, 1);
    });
    assert.equal(GS.IDS.length, 2);
  });
  test("idOf: id necunoscut sau lipsă = null", () => {
    assert.equal(GS.idOf({}), null); assert.equal(GS.idOf({ shelfMat: "egger_x" }), null); assert.equal(GS.idOf({ shelfMat: 5 }), null);
    assert.equal(GS.idOf({ shelfMat: "vetro_fume_8" }), "vetro_fume_8");
  });
  test("blocker", () => {
    const ok = { front: "vetro", type: "standard" };
    assert.equal(GS.blocker(ok), null);
    assert.equal(GS.blocker({ front: "piena" }), "front");
    assert.equal(GS.blocker(Object.assign({ fixed: true }, ok)), "fixed");
    assert.equal(GS.blocker(Object.assign({ tilt: true }, ok)), "tilt");
    assert.equal(GS.blocker(Object.assign({ ang: true }, ok)), "ang");
    assert.equal(GS.blocker(Object.assign({ layout: true }, ok)), "layout");
  });
  test("dims și pini", () => {
    assert.deepEqual({ ...GS.dims(862, 372, 2) }, { lung: 860, larg: 369 });
    assert.equal(GS.pins(3), 12); assert.equal(GS.DEPTH_GAP.est, true); assert.equal(GS.PIN.est, true);
  });
  test("mesajele UI există în 7 limbi, iar etichetele de accesoriu sunt traduse", () => {
    for (const l of LANGS) for (const k of ["fShelfMat", "shGlassNone", "shGlassClear", "shGlassSmoke", "hShelfMat", "wGlassUnsup_front", "wGlassUnsup_fixed", "wGlassUnsup_tilt", "opsGlassNoDrill"])
      assert.match(IDX, new RegExp("Object\\.assign\\(I18N\\." + l + ",\\{[^\\n]*\"" + k + "\":"), l + " " + k);
    for (const lab of ["Accessorio — vetro temperato chiaro 8mm", "Accessorio — vetro temperato fumé 8mm", "Accessorio — reggipiano ripiano vetro"]) {
      const m = IDX.match(new RegExp('"' + lab + '":\\{([^}]*)\\}'));
      assert.ok(m, lab); ["ro", "en", "fr", "de", "pl", "es"].forEach(l => assert.match(m[1], new RegExp(l + ":")));
    }
  });
});

describe("vitrină 900×1800×400, 3 rafturi de sticlă clară", () => {
  const r = build({ shelfMat: "vetro_chiaro_8" }), flat = build({});
  test("rânduri: «Ripiano vetro» (accesoriu, fără cant, fără sp) și pini 4/raft; niciun raft de panou", () => {
    const g = row(r, /^Ripiano vetro/), p = row(r, /^Reggipiano ripiano vetro/);
    assert.ok(g && p);
    assert.equal(g.pz, 3); assert.equal(g.role, "accessorio"); assert.equal(g.bordo, ""); assert.equal(g.sp, undefined);
    assert.equal(g.mat, "Accessorio — vetro temperato chiaro 8mm");
    assert.equal(g.lung, Math.floor(r.G.exact.sectiune_W - r.G.in.clearance_ripiano)); assert.equal(g.larg, Math.floor(r.G.ripiano_D - GS.DEPTH_GAP.mm));
    assert.equal(p.pz, 12); assert.equal(p.role, "accessorio");
    assert.ok(!row(r, /^Ripiano (mobile|fisso)/));
    assert.equal(r.pieces.length, flat.pieces.length + 1);
  });
  test("înălțimile sunt ale rafturilor de panou", () => {
    const mid = bs => bs.map(b => (b.y0 + b.y1) / 2).sort((a, b) => a - b);
    const a = mid(flat.b.boxes.filter(b => b.role === "ripiano")), g = mid(r.b.boxes.filter(b => b.role === "ripiano_vetro"));
    assert.equal(g.length, 3); g.forEach((y, i) => near(y, a[i], 1e-6));
  });
  test("3D: cutii «g» de 8 mm cu cotele rândului", () => {
    const gs = r.b.boxes.filter(b => b.role === "ripiano_vetro"), g = row(r, /^Ripiano vetro/);
    assert.equal(gs.length, 3);
    gs.forEach(b => { assert.equal(b.kind, "g"); near(b.y1 - b.y0, 8, 1e-9); near(b.x1 - b.x0, g.lung, 0.5); near(b.z1 - b.z0, g.larg, 0.5); });
    assert.equal(new Set(gs.map(b => b.pk)).size, 3);
  });
  test("închiderea și invarianții trec; nu se atinge numărul de panouri", () => {
    assert.equal(r.close().length, 0); assert.equal(r.ko().length, 0);
    const pt = S.panelTotals; if (typeof pt === "function") assert.equal(pt(r.pieces).pcs, pt(flat.pieces).pcs - 3);
  });
  test("sticla fumurie: aceeași geometrie, altă etichetă", () => {
    const f = build({ shelfMat: "vetro_fume_8" });
    assert.equal(row(f, /^Ripiano vetro/).mat, "Accessorio — vetro temperato fumé 8mm");
    assert.equal(row(f, /^Ripiano vetro/).lung, row(r, /^Ripiano vetro/).lung);
  });
  test("două secțiuni: un rând pe secțiune, pini pe total", () => {
    const t = build({ shelfMat: "vetro_chiaro_8", tram: 1, L: 1400, doors: 2 });
    const gs = t.pieces.filter(p => /^Ripiano vetro/.test(p.elemento)), pin = row(t, /^Reggipiano/);
    assert.equal(gs.reduce((a, p) => a + p.pz, 0), pin.pz / 4); assert.ok(gs.length >= 1);
    assert.equal(t.close().length, 0); assert.equal(t.ko().length, 0);
  });
});

describe("nu se aplică: avertisment, rafturile rămân de panou", () => {
  const cases = [["front", { front: "piena" }], ["fixed", { shelfType: "fisso" }], ["tilt", { shelfTilt: 15, H: 2200, shelves: 4 }], ["ang", { angL: 10 }]];
  for (const [k, c] of cases) test("blocker " + k, () => {
    const r = build(Object.assign({ shelfMat: "vetro_chiaro_8" }, c));
    assert.equal(r.b.warn.shelfGlassUnsupported, k, JSON.stringify(r.b.warn));
    assert.ok(!row(r, /^Ripiano vetro/)); assert.ok(row(r, /^Ripiano/));
  });
  test("id necunoscut: ignorat, fără avertisment, distinta ca fără", () => {
    const r = build({ shelfMat: "inexistent" }), a = build({});
    assert.equal(r.b.warn.shelfGlassUnsupported, undefined);
    assert.equal(JSON.stringify(r.b.pieces), JSON.stringify(a.b.pieces));
  });
  test("front ≠ vetro: rândurile sunt aceleași ca fără shelfMat", () => {
    const r = build({ shelfMat: "vetro_fume_8", front: "piena" }), a = build({ front: "piena" });
    assert.equal(JSON.stringify(r.b.pieces), JSON.stringify(a.b.pieces));
    assert.equal(JSON.stringify(r.b.boxes), JSON.stringify(a.b.boxes));
  });
});

/* avertismentul «laterala sertarului prea groasă» (5.188.0) nu schimbă nicio piesă: se scoate din amprentă, iar valorile vechi trebuie să treacă neatinse */
const noSideTh = w => { if (!w || !w.drawWarn) return w; const d = w.drawWarn.filter(x => x.k !== "wDrawMoreSideTh"); return Object.assign({}, w, { drawWarn: d.length ? d : null }); };
describe("regresie: fără shelfMat distinta e cea de dinainte", () => {
  const BASE = { name: "B", type: "standard", L: 800, H: 650, P: 520, plinth: 0, tram: 0, shelves: 2, drawers: 0, doors: 1, back: 1, hang: 0, support: "sospeso",
    matBody: "__b", matFront: "__b", matBack: "__t", drawerSys: "legno" };
  const sig = c => { setSettings(); const b = S.buildModule(Object.assign({}, BASE, c)); return fnv(JSON.stringify([b.pieces, b.boxes, noSideTh(b.warn)])); };
  const CFGS = [{}, { doors: 2, drawers: 3, shelves: 3, H: 1800, support: "zoccolo", plinth: 80 }, { H: 2200, L: 600, P: 420, shelves: 6, doors: 0, shelfTilt: 15 },
    { tram: 1, L: 1200, shelves: 3, H: 900 }, { front: "vetro", doors: 2, shelves: 4, H: 1800, L: 900, support: "zoccolo", plinth: 80 }];
  const GOLD = ["a2fbf940", "3e824810" /* D-281: numai casa sertarului */, "9d335f08", "b6877060", "80cb0930"];   // aceleași ca la 5.163.0 (portsticla nu le-a mișcat)
  CFGS.forEach((c, i) => test("hash " + JSON.stringify(c).slice(0, 50), () => assert.equal(sig(c), GOLD[i])));
  test("shelfMat gol sau null = ca fără", () => { assert.equal(sig({ front: "vetro", shelfMat: null }), sig({ front: "vetro" })); assert.equal(sig({ front: "vetro", shelfMat: "" }), sig({ front: "vetro" })); });
});

describe("găurire", () => {
  const r = build({ shelfMat: "vetro_chiaro_8" }), o = r.ops(), flat = build({}).ops();
  test("fără rafturi găurite, cu avertisment, fără reggipiano", () => {
    assert.equal(o.warnings.filter(w => w.k === "opsGlassNoDrill").length, 1);
    assert.equal(o.pieces.filter(p => p.role === "ripiano").length, 0);
    assert.equal(o.hw.filter(h => h.type === "reggipiano").length, 0);
    assert.ok(flat.hw.filter(h => h.type === "reggipiano").length > 0);
    assert.equal(flat.warnings.filter(w => w.k === "opsGlassNoDrill").length, 0);
  });
});
