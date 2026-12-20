/* Masă cu colțuri rotunjite și picioare cilindrice (D-260, 5.167.0): ebanist-table.js + ramura tavolo.
 *   node --test table.test.js */
const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("fs"), vm = require("vm"), path = require("path"), crypto = require("crypto");
const E = require("./engine.js");
const S = E.appEngine(), MM = E.MM;
vm.runInContext(fs.readFileSync(path.join(__dirname, "..", "app", "ebanist-ops.js"), "utf8"), S, { filename: "ebanist-ops.js" });
const TB = S.EBTable;
function gen(cfg) {
  S.handleIsProfile = () => false;
  S.state.settings = { panelL: 2800, panelW: 2070, kerf: 4, matBody: "__b", matFront: "__b", matBack: "__k", matOvr: {},
    matAdd: [MM("__b", 25), MM("__k", 3)], hwProd: { guida: "blum_tandem" } };
  const full = Object.assign({ type: "tavolo", name: "M", matBody: "__b", matFront: "__b", matBack: "__k" }, cfg);
  const b = S.buildModule(full);
  return { b, full, ops: () => JSON.parse(JSON.stringify(S.generateOperations({ boxes: b.boxes, cfg: full, G: null }))) };
}
const hash = o => crypto.createHash("sha1").update(JSON.stringify(o)).digest("hex").slice(0, 12);
const T = { L: 2600, H: 750, P: 1100 };

test("geometrie pură: rază, limite, poligoane", () => {
  assert.equal(TB.rOf({}), 0); assert.equal(TB.rOf({ tableR: -5 }), 0); assert.equal(TB.rOf({ tableR: 150 }), 150);
  assert.equal(TB.shapeOf({}), ""); assert.equal(TB.shapeOf({ legShape: "x" }), ""); assert.equal(TB.shapeOf({ legShape: "fluted" }), "fluted");
  assert.equal(TB.legDOf({}), 70); assert.equal(TB.legDOf({ legD: 10 }), 40); assert.equal(TB.legDOf({ legD: 500 }), 120); assert.equal(TB.legDOf({ legD: 90 }), 90);
  assert.equal(TB.fit(2600, 1100, 150, 60, 70, false), null);
  assert.equal(TB.fit(2600, 1100, 600, 60, 70, false).k, "radius");
  assert.equal(TB.fit(2600, 1100, 300, 60, 70, false).k, "legs");
  const top = TB.topPoly(2600, 1100, 150);
  assert.ok(top.length > 8);
  const xs = top.map(p => p[0]), zs = top.map(p => p[1]);
  assert.equal(Math.min(...xs), 0); assert.equal(Math.max(...xs), 2600); assert.equal(Math.min(...zs), 0); assert.equal(Math.max(...zs), 1100);
  assert.deepEqual(JSON.parse(JSON.stringify(TB.topPoly(2600, 1100, 150))), JSON.parse(JSON.stringify(TB.topPoly(2600, 1100, 150))));
  assert.ok(TB.legPoly(0, 0, 70, true).length > TB.legPoly(0, 0, 70, false).length);
});

test("masa 2600×1100×750, r=150, picioare riflate: blatul rămâne dreptunghi 2600×1100, rând «Raggio angoli», picioare cilindrice", () => {
  const { b } = gen({ ...T, tableR: 150, legShape: "fluted", legD: 90 });
  const top = b.pieces.find(r => r.role === "cielo" || /piano/i.test(r.elemento));
  assert.ok(top, "blatul există");
  assert.equal(top.lung, 2600); assert.equal(top.larg, 1100);
  const rr = b.pieces.find(r => r.elemento === "Raggio angoli");
  assert.ok(rr && rr.role === "accessorio" && rr.lung === 150 && rr.larg === 150 && rr.pz === 4);
  const leg = b.pieces.find(r => r.elemento === "Gamba cilindrica riflata");
  assert.ok(leg && leg.larg === 90 && leg.pz === 4 && leg.role === "accessorio");
  assert.ok(!b.pieces.some(r => r.elemento === "Gamba cilindrica"));
  const tb = b.boxes.find(x => x.pc && x.rr === 150);
  assert.ok(tb, "cutia blatului are poligon și rr");
  assert.equal(b.boxes.filter(x => x.pc && !x.rr).length, 4, "patru picioare poligonale");
});

test("picior cilindric neted: alt nume, mai puține laturi decât riflat", () => {
  const { b } = gen({ ...T, legShape: "round" });
  assert.ok(b.pieces.some(r => r.elemento === "Gamba cilindrica" && r.larg === 70));
  const n = b.boxes.filter(x => x.pc)[0].pc.length;
  const m = gen({ ...T, legShape: "fluted" }).b.boxes.filter(x => x.pc)[0].pc.length;
  assert.ok(m > n);
});

test("ops: piesa nu devine curbă (se taie dreaptă), apare nota opsTableRoundNote, nicio eroare", () => {
  const g = gen({ ...T, tableR: 150, legShape: "round" });
  const o = g.ops();
  assert.ok((o.warnings || []).some(w => w.k === "opsTableRoundNote"), "nota");
  assert.ok(!(o.warnings || []).some(w => w.k === "opsCurved"), "nu e curbă");
  assert.ok(!(o.errors || []).length, JSON.stringify(o.errors));
  const o2 = gen({ ...T, legShape: "round" }).ops();
  assert.ok(!(o2.warnings || []).some(w => w.k === "opsTableRoundNote"), "fără rază, fără notă");
});

test("tableExt + rază: raza e ignorată, blatul rămâne drept, avertisment", () => {
  const { b } = gen({ L: 1600, H: 750, P: 900, tableExt: "haf_642_68_901", tableR: 100 });
  assert.equal(b.warn && b.warn.tableRoundUnsupported, "ext");
  assert.ok(!b.pieces.some(r => r.elemento === "Raggio angoli"));
  assert.ok(!b.boxes.some(x => x.rr));
});

test("erori: raza peste jumătatea laturii mici; picioare care ies din blat", () => {
  assert.throws(() => gen({ ...T, tableR: 600 }), /Masă: raza colțurilor de 600 mm depășește jumătatea laturii mici \(maximum 550 mm\)/);
  assert.throws(() => gen({ ...T, tableR: 300 }), /Masă: la raza de 300 mm picioarele ies din blat/);
});

test("mesajele de eroare se traduc (AU_PATS) în limba aplicației", () => {
  let msg1 = "", msg2 = "";
  try { gen({ ...T, tableR: 600 }); } catch (e) { msg1 = e.message; }
  try { gen({ ...T, tableR: 300 }); } catch (e) { msg2 = e.message; }
  assert.ok(msg1 && msg2);
  const A = vm.createContext({ console, Math, JSON });
  vm.runInContext(fs.readFileSync(path.join(__dirname, "..", "app", "ebanist-core.js"), "utf8"), A);
  vm.runInContext(fs.readFileSync(path.join(__dirname, "..", "app", "ebanist-au-i18n.js"), "utf8"), A);
  const tr = (m, l) => A.auTx(m, l);
  assert.match(tr(msg1, "it"), /^Tavolo: il raggio degli angoli di 600 mm supera metà del lato corto \(massimo 550 mm\)$/);
  assert.match(tr(msg2, "en"), /^Table: at a radius of 300 mm the legs stick out of the top/);
  for (const l of ["fr", "de", "pl", "es"]) { assert.ok(!/depășește|picioarele/.test(tr(msg1, l) + tr(msg2, l)), l); }
});

test("fără câmpurile noi distinta e identică cu cea din 5.166.0 (hash)", () => {
  const cfgs = [{ L: 1600, H: 750, P: 900 }, { L: 2600, H: 750, P: 1100 }, { L: 1600, H: 750, P: 900, tableExt: "haf_642_68_901" }, { L: 1800, H: 720, P: 800, legShape: null }];
  const out = cfgs.map(c => { const { b } = gen(c); return hash({ p: b.pieces, b: b.boxes }); });
  assert.deepEqual(out, ["2d72597da88b", "42ca52c78fc7", "64ec26c5f7a7", "0350299f0577"]);
});

test("picioarele: patru, la 60 mm de margine, de la pardoseală, indiferent de formă", () => {
  const sq = gen({ ...T }).b.boxes.filter(x => x.role === "gamba" || /leg|gamba/i.test(String(x.role || "")));
  const rd = gen({ ...T, legShape: "round", legD: 70 }).b.boxes.filter(x => x.pc && !x.rr);
  assert.equal(rd.length, 4);
  for (const l of rd) { assert.equal(l.y0, 0); const xs = l.pc.map(p => p[0]); assert.ok(Math.min(...xs) >= 60 - 1e-6 && Math.max(...xs) <= 2600 - 60 + 1e-6); }
  if (sq.length) assert.equal(sq.length, 4);
});
