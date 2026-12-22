/* D-221 — mâner cu profil îngropat în cant (hm.t "edgeRec"): locaș la freză pe fața frontului, deschis spre muchie.
   Același motor ca ops.test.js; modelul mânerului e injectat (catalogul nu stă în motorul de test). */
"use strict";
const test = require("node:test"), assert = require("node:assert/strict");
const fs = require("fs"), path = require("path"), vm = require("vm");
const E = require("./engine.js");
const S = E.appEngine(), MM = E.MM;

const src = fs.readFileSync(path.join(__dirname, "..", "app", "ebanist-ops.js"), "utf8");
vm.runInContext(src, S, { filename: "ebanist-ops.js" });
const html = fs.readFileSync(path.join(__dirname, "..", "app", "index.html"), "utf8");
const viewer = fs.readFileSync(path.join(__dirname, "..", "app", "viewer3d.js"), "utf8");

test("catalog: trei articole edgeRec, cu nume în 7 limbi, estimate", () => {
  const ids = ["gen_edgerec200_black", "gen_edgerec200_bronze", "gen_edgerec400_alu", "gen_edgerec1000_bronze"];
  for (const id of ids) {
    const i = html.indexOf('{id:"' + id + '"');
    assert.ok(i > 0, id);
    const row = html.slice(i, html.indexOf("\n", i));
    assert.match(row, /"t": "edgeRec"/);
    assert.match(row, /est:1/);
    for (const l of ["it", "ro", "en", "fr", "de", "pl", "es"]) assert.match(row, new RegExp('"' + l + '":'), id + " " + l);
  }
});

test("textele în 7 limbi: op_edgeRecPocket și ms21r", () => {
  for (const l of ["it", "ro", "en", "fr", "de", "pl", "es"]) {
    const m = html.match(new RegExp("Object\\.assign\\(I18N\\." + l + ',\\{"op_edgeRecPocket":[^\\n]*'));
    assert.ok(m, l);
    assert.match(m[0], /"ms21r":/);
  }
  assert.match(html, /"locaș profil în cant":"op_edgeRecPocket"/);
});

test("tipul e cunoscut în catalog (fără interax) și în 3D", () => {
  assert.match(html, /HANDLE_NOHOLE_IA=\[[^\]]*"edgeRec"/);
  assert.match(viewer, /case "edgeRec":/);
  assert.match(src, /t === "edgeRec"/);
});


const ARM = { type: "standard", L: 1000, H: 2200, P: 600, plinth: 80, tram: 1, shelves: 3, drawers: 0,
  doors: 2, back: 1, hang: 0, support: "zoccolo", shelfType: "mobile", handles: "maniglia" };
function gen(cfg, hm) {
  S.handleIsProfile = () => false;
  S.handleModel = () => hm;
  S.state.settings = { panelL: 2800, panelW: 2070, kerf: 4, matBody: "__b", matFront: "__b", matBack: "__k",
    matOvr: {}, matAdd: [MM("__b", 18), MM("__k", 3), MM("__k8", 8)], hwProd: { guida: "blum_tandem" } };
  const full = Object.assign({ name: "M", matBody: "__b", matFront: "__b", matBack: "__k" }, cfg);
  const b = S.buildModule(full), G = S.deriveCarcass(S.carcassParams(full, {}));
  return JSON.parse(JSON.stringify(S.generateOperations({ boxes: b.boxes, cfg: full, G })));
}
const HM = { id: "gen_edgerec200_black", t: "edgeRec", L: 200, W: 30, depth: 10, ia: 0 };
const pocket = pc => pc.operations.filter(x => x.type === "mill" && /profil în cant/.test(x.note));

test("uși înalte: un locaș pe muchia liberă, lățime 30 × lungime 200, adâncime 10; nicio gaură de șurub", () => {
  const o = gen(ARM, HM), doors = o.pieces.filter(q => q.role === "frontale");
  assert.equal(doors.length, 2);
  for (const d of doors) {
    const m = pocket(d);
    assert.equal(m.length, 1, "un locaș pe ușă");
    assert.equal(m[0].depth, 10); assert.equal(m[0].through, false);
    assert.deepEqual([m[0].w, m[0].d].sort((a, b) => a - b), [30, 200]);
    assert.equal(d.operations.filter(x => x.type === "drill" && (x.dia === 3 || x.dia === 5 && x.through)).length, 0, "fără găuri de mâner");
  }
  const h = o.hw.filter(x => x.type === "maniglia");
  assert.equal(h.length, 2); assert.ok(h.every(x => x.hm.t === "edgeRec" && x.edge));
});

test("sertare: locaș pe muchia de sus a frontului, orizontal", () => {
  const o = gen({ ...ARM, L: 600, H: 720, P: 560, tram: 0, shelves: 0, doors: 0, drawers: 3 }, HM);
  const fr = o.pieces.filter(q => q.role === "cassetto_frontale");
  assert.equal(fr.length, 3);
  for (const f of fr) {
    const m = pocket(f); assert.equal(m.length, 1);
    assert.ok(Math.abs(m[0].w - 200) < 0.2 && Math.abs(m[0].d - 30) < 0.2, JSON.stringify(m[0]));
    /* locașul e lipit de muchia de sus a frontului: centrul la 15 mm sub ea */
    assert.ok(Math.abs((f.width - m[0].y) - 15) < 0.3 || Math.abs(m[0].y - 15) < 0.3 || Math.abs(m[0].y - (f.length - 15)) < 0.3, "y=" + m[0].y + " W=" + f.width + " L=" + f.length);
  }
});

test("neverificat: hwVerified nu acoperă tipul (rămâne marcat în fișa piesei)", () => {
  const o = gen(ARM, HM);
  const ops = o.pieces.flatMap(q => q.operations).filter(x => x.type === "mill" && /profil în cant/.test(x.note));
  assert.ok(ops.length && ops.every(x => x.hw && x.ver === false), JSON.stringify(ops[0]));
  assert.equal(o.verificat, false, "proiectul cu acest mâner nu e „verificat”");
});

test("determinism: același mobil, aceleași locașuri", () => {
  assert.equal(JSON.stringify(gen(ARM, HM)), JSON.stringify(gen(ARM, HM)));
});

test("mânerul vechi (bară) nu produce locaș: distinta de dinainte", () => {
  const o = gen(ARM, { id: "gen_man", t: "bar", ia: 128, L: 172 });
  assert.equal(o.pieces.flatMap(q => q.operations).filter(x => x.type === "mill" && /profil în cant/.test(x.note)).length, 0);
});
