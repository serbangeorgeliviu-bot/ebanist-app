/* EP07, barul din clip (D-301): rastelul din doage, LED-ul interior, sertarul de bar, panoul rigat și polița luminată, decorul nou.
 *   node --test ep07.test.js */
const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("fs"), vm = require("vm"), path = require("path");
const E = require("./engine.js");
const S = E.appEngine(), MM = E.MM;
const APP = path.join(__dirname, "..", "app");
["ebanist-ops.js", "ebanist-decor.js", "ebanist-decor-i18n.js"].forEach(f => vm.runInContext(fs.readFileSync(path.join(APP, f), "utf8"), S, { filename: f }));
const J = o => JSON.parse(JSON.stringify(o));
function gen(cfg) {
  S.handleIsProfile = () => false;
  S.state.settings = { panelL: 2800, panelW: 2070, kerf: 4, matBody: "__b", matFront: "__b", matBack: "__k", matOvr: {},
    matAdd: [MM("__b", 18), MM("__k", 3), MM("__t", 45)], hwProd: { guida: "blum_tandem" } };
  const full = Object.assign({ type: "standard", name: "P", matBody: "__b", matFront: "__b", matBack: "__k", plinth: 90, L: 1160, H: 2600, P: 500, shelves: 0, doors: 0, drawers: 0 }, cfg);
  return S.buildModule(full);
}
const rows = (b, n) => J(b.pieces.filter(r => r.elemento === n));
const strip = (b, names) => J(b.pieces.filter(r => !names.includes(r.elemento)));
const CAB = { doors: 2, front: "vetro", aluFrame: 1, shelves: 1, shelfAt: [1070] };
const SLATS = ["Doga portabottiglie", "Listello frontale portabottiglie"];

test("slatAt: rânduri-accesoriu pe nivel, piesele tăiate neschimbate, nimic în afara golului", () => {
  const a = gen(CAB), c = gen({ ...CAB, slatAt: [385, 510, 2015], slatPitch: 112 });
  const d = rows(c, SLATS[0])[0], r = rows(c, SLATS[1])[0];
  assert.equal(d.role, "accessorio"); assert.equal(d.est, 1); assert.equal(r.pz, 3);
  const n = c.boxes.filter(x => x.role === "doga_bar").length;
  assert.equal(n, d.pz + r.pz);
  assert.deepEqual(strip(c, SLATS), J(a.pieces));
  c.boxes.filter(x => x.role === "doga_bar").forEach(x => assert.ok(x.x0 >= 18 - 0.05 && x.x1 <= 1142 + 0.05 && x.y0 >= 90 && x.y1 <= 2600 && x.z1 <= 500, JSON.stringify(x)));
});

test("slatAt: un nivel în afara golului sau peste raft e omis, cu avertisment; câmp gol = distinta de dinainte", () => {
  const out = gen({ ...CAB, slatAt: [385, 2700] });
  assert.equal(rows(out, SLATS[1])[0].pz, 1); assert.equal(out.warn.barUnsupported.slats, "range");
  const clash = gen({ ...CAB, slatAt: [1085] });
  assert.equal(rows(clash, SLATS[1]).length, 0); assert.equal(clash.warn.barUnsupported.slats, "clash");
  assert.deepEqual(J(gen({ ...CAB, slatAt: [] }).pieces), J(gen(CAB).pieces));
});

test("ledInner: două benzi pe interior și un rând «Striscia LED»", () => {
  const a = gen(CAB), c = gen({ ...CAB, ledInner: 1 });
  assert.equal(c.boxes.filter(x => x.role === "ledstrip").length, 2);
  assert.equal(rows(c, "Striscia LED")[0].pz, 2);
  assert.deepEqual(strip(c, ["Striscia LED"]), J(a.pieces));
});

test("drwInsert «bar»: un rând de organizator în sertarul de sus; piesele tăiate neschimbate", () => {
  const D = { L: 910, H: 840, P: 450, plinth: 60, drawers: 3, drawerDist: "uguali", handles: "gola", drawerSys: "legno", top: "traverse" };
  const a = gen(D), c = gen({ ...D, drwInsert: "bar" });
  const r = rows(c, "Divisorio utensili bar");
  assert.equal(r.length, 1); assert.equal(r[0].role, "accessorio");
  assert.deepEqual(strip(c, ["Divisorio utensili bar"]), J(a.pieces));
  const tools = c.boxes.filter(x => /^(utensile|penna|penna_oro|penar)$/.test(x.role));
  assert.ok(tools.length > 15);
  const grp = tools[0].grp, fr = c.boxes.filter(x => x.role === "cassetto_frontale");
  assert.equal(fr.find(x => x.grp === grp).y1, Math.max(...fr.map(x => x.y1)));
  assert.ok(tools.every(x => x.grp === grp && x.x0 >= 0 && x.x1 <= 910 && x.z0 >= 0 && x.z1 <= 450));
});

test("blat: `splash.as` numește panoul; panoul rigat are rând de rigare; polița luminată are rând de LED; fără câmpuri = ca înainte", () => {
  const base = { type: "blat", matBody: "__b", L: 682.5, P: 18 };
  assert.equal(gen({ ...base, splash: { H: 700 } }).pieces[0].elemento, "Alzatina");
  assert.equal(gen({ ...base, splash: { H: 700, as: "div" } }).pieces[0].elemento, "Divisorio nicchia");
  const p = gen({ ...base, splash: { H: 700, as: "panel" }, flute: 1, fluteW: 12, fluteP: 36 });
  assert.equal(p.pieces[0].elemento, "Pannello rigato"); assert.equal(p.pieces.length, 2);
  assert.match(p.pieces[1].elemento, /^Rigatura pannello \(\d+×12\/36\)$/);
  assert.equal(p.boxes[0].sub, "fixfront");
  const sh = gen({ type: "blat", matBody: "__t", L: 2860, P: 250, ledShelves: 1 });
  assert.equal(rows(sh, "Striscia LED")[0].lung, 2840);
  assert.equal(gen({ type: "blat", matBody: "__t", L: 2860, P: 250 }).pieces.length, 1);
});

test("decorul nou: sticle în picioare și scaunul cu picioare închise, cu nume în 7 limbi", () => {
  const D = S.EBDecor || S.window.EBDecor;
  for (const t of ["winerow", "spirits", "barstoolw"]) assert.ok(D.prims(t).length >= 3, t);
  const I = S.DECOR_I18N || S.window.DECOR_I18N;
  for (const l of ["it", "ro", "en", "fr", "de", "pl", "es"]) for (const t of ["winerow", "spirits", "barstoolw"]) assert.ok(I[l]["dcT_" + t], l + t);
});
