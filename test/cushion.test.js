/* Pernă tapițată pe bancă (D-261, 5.168.0): ebanist-cushion.js + addCushion în buildModule.
 *   node --test cushion.test.js */
const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("fs"), vm = require("vm"), path = require("path"), crypto = require("crypto");
const E = require("./engine.js");
const S = E.appEngine(), MM = E.MM;
vm.runInContext(fs.readFileSync(path.join(__dirname, "..", "app", "ebanist-ops.js"), "utf8"), S, { filename: "ebanist-ops.js" });
const CU = S.EBCushion;
function gen(cfg) {
  S.handleIsProfile = () => false;
  S.state.settings = { panelL: 2800, panelW: 2070, kerf: 4, matBody: "__b", matFront: "__b", matBack: "__k", matOvr: {},
    matAdd: [MM("__b", 19), MM("__k", 3)], hwProd: { guida: "blum_tandem" } };
  const full = Object.assign({ type: "standard", name: "B", matBody: "__b", matFront: "__b", matBack: "__k", plinth: 60 }, cfg);
  const b = S.buildModule(full);
  return { b, full, ops: () => JSON.parse(JSON.stringify(S.generateOperations({ boxes: b.boxes, cfg: full, G: S.deriveCarcass(S.carcassParams(full, {})) }))) };
}
/* avertismentul «laterala sertarului prea groasă» (5.188.0) nu schimbă nicio piesă: se scoate din amprentă, iar valorile vechi trebuie să treacă neatinse */
const noSideTh = w => { if (!w || !w.drawWarn) return w; const d = w.drawWarn.filter(x => x.k !== "wDrawMoreSideTh"); return Object.assign({}, w, { drawWarn: d.length ? d : null }); };
const hash = o => crypto.createHash("sha1").update(JSON.stringify(o)).digest("hex").slice(0, 12);
const BENCH = { L: 1200, H: 450, P: 420, shelves: 1, doors: 2, drawers: 0 };

test("logică pură: on/check/row/box", () => {
  assert.equal(CU.on({}), false); assert.equal(CU.on({ cushion: 0 }), false); assert.equal(CU.on({ cushion: 1 }), true);
  assert.equal(CU.check({}), null);
  assert.equal(CU.check({ cushion: 1, H: 450 }), null);
  assert.equal(CU.check({ cushion: 1, H: 601 }), "high");
  assert.equal(CU.check({ cushion: 1, H: 450, hang: 1 }), "hang");
  assert.equal(CU.check({ cushion: 1, H: 450, type: "tavolo" }), "type");
  assert.equal(CU.check({ cushion: 1, H: 450, topProfile: { h0: 400, h1: 450 } }), "slope");
  assert.equal(CU.row({ H: 450 }, "m"), null);
  const r = CU.row({ cushion: 1, L: 1200, H: 450, P: 420 }, "m");
  assert.deepEqual(JSON.parse(JSON.stringify([r.lung, r.larg, r.sp, r.pz, r.role])), [1200, 420, 70, 1, "accessorio"]);
});

test("banca 1200×450×420 cu pernă: rând «Cuscino imbottito» 1200×420, grosime 70, accesoriu bouclé, fără cant", () => {
  const { b } = gen({ ...BENCH, cushion: 1 });
  const rows = b.pieces.filter(r => r.elemento === "Cuscino imbottito");
  assert.equal(rows.length, 1);
  const r = rows[0];
  assert.equal(r.lung, 1200); assert.equal(r.larg, 420); assert.equal(r.sp, 70); assert.equal(r.pz, 1);
  assert.equal(r.role, "accessorio"); assert.equal(r.bordo, ""); assert.match(r.mat, /cuscino imbottito bouclé/);
  assert.ok(!b.warn || !b.warn.cushionUnsupported);
});

test("cutia 3D: sus pe corp (H … H+70), L×P, fără rând de piesă, fără suprapunere cu corpul", () => {
  const { b } = gen({ ...BENCH, cushion: 1 });
  const bx = b.boxes.find(x => x.role === "cuscino");
  assert.ok(bx); assert.equal(bx.y0, 450); assert.equal(bx.y1, 520); assert.equal(bx.x0, 0); assert.equal(bx.x1, 1200); assert.equal(bx.z0, 0); assert.equal(bx.z1, 420);
  assert.equal(bx.kind, "m");
  const maxY = Math.max(...b.boxes.filter(x => x.role !== "cuscino").map(x => x.y1));
  assert.ok(maxY <= 450 + 1e-6, "corpul nu depășește H: " + maxY);
});

test("perna nu schimbă celelalte piese și nu intră în ops (nu se găurește, nu se taie)", () => {
  const a = gen({ ...BENCH }), c = gen({ ...BENCH, cushion: 1 });
  const strip = rows => rows.filter(r => r.elemento !== "Cuscino imbottito");
  assert.equal(hash(strip(c.b.pieces)), hash(a.b.pieces));
  assert.equal(hash(c.b.boxes.filter(x => x.role !== "cuscino")), hash(a.b.boxes));
  const oa = a.ops(), oc = c.ops();
  assert.equal(oc.pieces.length, oa.pieces.length);
  assert.equal(JSON.stringify(oc.warnings || []), JSON.stringify(oa.warnings || []));
});

test("corp nepotrivit: fără pernă, avertisment cu motivul", () => {
  for (const [cfg, why] of [[{ ...BENCH, H: 900 }, "high"], [{ ...BENCH, hang: 1 }, "hang"]]) {
    const { b } = gen({ ...cfg, cushion: 1 });
    assert.ok(!b.pieces.some(r => r.elemento === "Cuscino imbottito"));
    assert.ok(!b.boxes.some(x => x.role === "cuscino"));
    assert.equal(b.warn.cushionUnsupported, why);
  }
});

test("fără câmpul nou distinta e identică cu cea din 5.167.0 (hash)", () => {
  const cfgs = [{ L: 1200, H: 450, P: 420, shelves: 1, doors: 2, drawers: 0 }, { L: 900, H: 2200, P: 450, shelves: 4, doors: 2 }, { L: 1500, H: 450, P: 420, drawers: 2, doors: 0 }, { L: 800, H: 450, P: 400, hang: 1, doors: 1 }, { L: 1200, H: 450, P: 420, cushion: 0 }];
  const out = cfgs.map(c => { const { b } = gen(c); return hash({ p: b.pieces, b: b.boxes, w: noSideTh(b.warn) || null }); });
  /* al treilea, cu sertare: D-281 (casa sertarului = gol − 42 la interior); restul corpului identic */
  assert.deepEqual(out, ["301e370f0c5a", "b64a1d358d82", "2605981692f0", "993142887800", "29b6e909f99f"]);
});
