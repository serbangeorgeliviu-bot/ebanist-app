/* EP06, biroul din clip (D-292): grosimea pernei, sertarul de birou, montanții rotunjiți, profilul vertical jos, glisiera corpului, decorul nou.
 *   node --test ep06.test.js */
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
    matAdd: [MM("__b", 18), MM("__k", 3)], hwProd: { guida: "blum_tandem" } };
  const full = Object.assign({ type: "standard", name: "P", matBody: "__b", matFront: "__b", matBack: "__k", plinth: 40, L: 460, H: 680, P: 600, shelves: 0, doors: 0, drawers: 0 }, cfg);
  const b = S.buildModule(full);
  return { b, full, ops: () => J(S.generateOperations({ boxes: b.boxes, cfg: full, G: S.deriveCarcass(S.carcassParams(full, {})) })) };
}
const PED = { drawerSys: "legno", handles: "push", drawerBlocks: [{ col: 1, yStart: 58, yEnd: 662, heights: [150, 450] }] };
const rows = (b, n) => b.pieces.filter(r => r.elemento === n);
const strip = (b, names) => J(b.pieces.filter(r => !names.includes(r.elemento)));

test("cushionH: implicit 70, 40–200; fără perne nu schimbă nimic", () => {
  const bench = { L: 1200, H: 420, P: 500, doors: 2 };
  assert.equal(rows(gen({ ...bench, cushion: 1 }).b, "Cuscino imbottito")[0].sp, 70);
  const c = gen({ ...bench, cushion: 1, cushionH: 140 }).b;
  assert.equal(rows(c, "Cuscino imbottito")[0].sp, 140);
  assert.equal(c.boxes.find(x => x.role === "cuscino").y1, 560);
  assert.equal(rows(gen({ ...bench, cushion: 1, cushionH: 999 }).b, "Cuscino imbottito")[0].sp, 70);
  assert.deepEqual(J(gen({ ...bench, cushionH: 140 }).b.pieces), J(gen(bench).b.pieces));
});

test("drwInsert «desk»: caiete + penar în sertarul de sus; un singur rând-accesoriu, piesele tăiate neschimbate", () => {
  const a = gen(PED).b, c = gen({ ...PED, drwInsert: "desk" }).b;
  const r = rows(c, "Vaschetta portapenne");
  assert.equal(r.length, 1); assert.equal(r[0].role, "accessorio"); assert.equal(r[0].est, 1);
  assert.deepEqual(strip(c, ["Vaschetta portapenne"]), J(a.pieces));
  const q = c.boxes.filter(x => x.role === "quaderno"), top = Math.max(...c.boxes.filter(x => x.role === "cassetto_frontale").map(x => x.y1));
  assert.equal(q.length, 2);
  const grp = q[0].grp, fr = c.boxes.find(x => x.role === "cassetto_frontale" && x.grp === grp);
  assert.equal(fr.y1, top);
  assert.ok(c.boxes.filter(x => /^(quaderno|penar|penna|penna_oro)$/.test(x.role)).every(x => x.grp === grp && x.x0 >= 0 && x.x1 <= 460 && x.z1 <= 600));
});

test("postR: doi montanți rotunjiți în afara lateralelor, un rând ×2; în afara intervalului = avertisment", () => {
  const a = gen(PED).b, c = gen({ ...PED, postR: 30 }).b;
  const r = rows(c, "Montante raggiato");
  assert.equal(r.length, 1); assert.equal(r[0].pz, 2); assert.equal(r[0].lung, 640);
  assert.deepEqual(strip(c, ["Montante raggiato"]), J(a.pieces));
  const m = c.boxes.filter(x => x.role === "montante");
  assert.equal(m.length, 2); assert.equal(m[0].x1, 0); assert.equal(m[0].x0, -30); assert.equal(m[1].x0, 460); assert.equal(m[1].x1, 490);
  const bad = gen({ ...PED, postR: 90 }).b;
  assert.equal(rows(bad, "Montante raggiato").length, 0); assert.equal(bad.warn.hallUnsupported.postR, "range");
  const hung = gen({ L: 800, H: 600, P: 300, doors: 2, hang: 1, plinth: 0, postR: 30 }).b;
  assert.equal(rows(hung, "Montante raggiato").length, 0);
});

test("woodSlide: glisiera corpului dă lățimea casei din lemn; fără câmp, cea din setări", () => {
  const front = b => rows(b, "Fronte/Retro cassetto")[0].larg !== undefined && rows(b, "Fronte/Retro cassetto")[0].lung;
  const a = gen(PED).b, c = gen({ ...PED, woodSlide: "haf_ball" }).b, x = gen({ ...PED, woodSlide: "nu_exista" }).b;
  assert.notEqual(front(c), front(a));
  assert.equal(front(x), front(a));
  assert.equal(S.guidaIdFor ? S.guidaIdFor({ drawerSys: "legno", woodSlide: "haf_ball" }) : "haf_ball", "haf_ball");
  assert.equal((c.warn.drawWarn || []).length, 0);
});

test("pullLow: profilul vertical stă la marginea de jos a ușii; fără câmp, ca înainte", () => {
  const up = { L: 830, H: 620, P: 310, doors: 2, plinth: 0, handles: "maniglia", hwSel: { man: "gen_edgerec200_bronze" }, shelves: 1 };
  S.handleModel = () => ({ id: "gen_edgerec200_bronze", t: "edgeRec", L: 200, W: 30, depth: 10 });
  const y = o => o.hw.filter(h => h.type === "maniglia").map(h => [h.vertical, h.w[1]]);
  const lo = gen({ ...up, pullLow: 1 }).ops(), a = gen(up).ops();
  assert.equal(y(lo).length, 2);
  y(lo).forEach(([v, h]) => { assert.equal(v, true); assert.ok(h < 150, "centru jos: " + h); });
  assert.notDeepEqual(y(lo), y(a));
  delete S.handleModel;
});

test("decor nou: cele 4 tipuri au primitive, trec igienizarea și au nume în 7 limbi", () => {
  const D = S.EBDecor, T = ["swivelchair", "tasklamp", "desktray", "lighttrack"];
  T.forEach(t => {
    assert.ok(D.CATALOG[t], t);
    const l = D.sanitize([{ id: "a", t, x: 100, y: 0, z: 100 }]);
    assert.equal(l.length, 1, t);
    assert.ok(D.worldPrims(l[0]).length >= 5, t);
  });
  for (const lang of ["it", "ro", "en", "fr", "de", "es", "pl"]) for (const t of T) assert.ok(S.DECOR_I18N[lang]["dcT_" + t], lang + " " + t);
});
