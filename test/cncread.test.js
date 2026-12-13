/* ebanist-cncread.js — cititorul de fișiere Biesse .cix/.cid (D-211, S.1a).
   Fixturile mici sunt scrise după structura observată în fișiere publice; corpusul real (opțional) se indică cu CIX_CORPUS=<dosar>. */
const test = require("node:test"), assert = require("node:assert"), fs = require("fs"), path = require("path");
const R = new Function(fs.readFileSync(path.join(__dirname, "../app/ebanist-cncread.js"), "utf8") + "\nreturn globalThis.EBCncRead;")();

const BG = (x, y, dp, dia) => `BEGIN MACRO\n\tNAME=BG\n\tPARAM,NAME=SIDE,VALUE=0\n\tPARAM,NAME=X,VALUE=${x}\n\tPARAM,NAME=Y,VALUE=${y}\n\tPARAM,NAME=Z,VALUE=0\n\tPARAM,NAME=DP,VALUE=${dp}\n\tPARAM,NAME=DIA,VALUE=${dia}\n\tPARAM,NAME=RTY,VALUE=rpNO\n\tPARAM,NAME=TTP,VALUE=0\n\tPARAM,NAME=LAY,VALUE="Drilling"\nEND MACRO\n\n`;
const HEAD = (l, w, t) => `BEGIN ID CID3\n\tREL= 5.0\nEND ID\n\nBEGIN MAINDATA\n\tLPX=${l}\n\tLPY=${w}\n\tLPZ=${t}\n\tORLST="1"\nEND MAINDATA\n\nBEGIN VB\n\tVBLINE=""\nEND VB\n\n`;
const M = (name, p) => `BEGIN MACRO\n\tNAME=${name}\n${Object.entries(p || {}).map(([k, v]) => `\tPARAM,NAME=${k},VALUE=${v}\n`).join("")}END MACRO\n\n`;

test("bsolid: antet și găuri, numerele exact ca în text", () => {
  const m = R.parse(HEAD(720, 538.5, 18) + BG(709.05, 458.5, 12, 5) + BG(10.95, 80, 13, 8));
  assert.strictEqual(m.ok, true, JSON.stringify(m.errors));
  assert.strictEqual(m.dialect, "bsolid");
  assert.deepStrictEqual([m.piece.L, m.piece.W, m.piece.T], [720, 538.5, 18]);
  assert.strictEqual(m.header.rel, 5);
  assert.deepStrictEqual(m.ops.map(o => [o.kind, o.x, o.y, o.depth, o.dia]), [["bore", 709.05, 458.5, 12, 5], ["bore", 10.95, 80, 13, 8]]);
  assert.strictEqual(m.ops[0].raw.RTY, "rpNO"); assert.strictEqual(m.ops[0].raw.LAY, '"Drilling"');
});

test("bsolid: traseu ROUT … ENDPATH, închis și deschis", () => {
  const closed = M("ROUT", { SIDE: 0, DP: 2.05, TTP: 103 }) + M("START_POINT", { X: 0, Y: 0, Z: 0 }) + M("LINE_EP", { XE: 10, YE: 0, ZS: 0, ZE: 0 }) + M("LINE_EP", { XE: 10, YE: 5, ZS: 0, ZE: 0 })
    + M("ARC_EPCE", { XE: 0, YE: 0, XC: 5, YC: 2.5, DIR: "dirCCW", ZS: 0, ZE: 0 }) + M("ENDPATH");
  const m = R.parse(HEAD(100, 100, 18) + closed);
  assert.strictEqual(m.ok, true, JSON.stringify(m.errors));
  assert.strictEqual(m.ops.length, 1);
  const r = m.ops[0];
  assert.strictEqual(r.kind, "route"); assert.strictEqual(r.depth, 2.05); assert.strictEqual(r.closed, true);
  assert.deepStrictEqual(r.segs.map(s => s.t), ["line", "line", "arc"]);
  assert.strictEqual(r.segs[2].dir, "dirCCW");
  const open = R.parse(HEAD(100, 100, 18) + M("ROUT", { SIDE: 0, DP: 8 }) + M("START_POINT", { X: 0, Y: 0, Z: 0 }) + M("LINE_EP", { XE: 10, YE: 0, ZS: 0, ZE: 0 }) + M("ENDPATH"));
  assert.strictEqual(open.ops[0].closed, false);
});

test("o gaură nu se amestecă cu traseul: BG după ROUT închide traseul", () => {
  const m = R.parse(HEAD(100, 100, 18) + M("ROUT", { SIDE: 0, DP: 8 }) + M("START_POINT", { X: 0, Y: 0, Z: 0 }) + M("LINE_EP", { XE: 1, YE: 1, ZS: 0, ZE: 0 }) + BG(5, 5, 8, 5));
  assert.deepStrictEqual(m.ops.map(o => o.kind), ["route", "bore"]);
});

test("macro necunoscut: păstrat în unknown, cu avertisment, fără eroare", () => {
  const m = R.parse(HEAD(100, 100, 18) + M("XYZ", { A: 1 }) + BG(1, 2, 3, 4));
  assert.strictEqual(m.ok, true); assert.strictEqual(m.unknown.length, 1); assert.strictEqual(m.unknown[0].macro, "XYZ");
  assert.ok(m.warnings.some(w => /XYZ/.test(w.msg))); assert.strictEqual(m.ops.length, 1);
});

test("erori, nu ghicit: lipsă MAINDATA, BG incomplet, bloc neînchis, valoare nenumerică, fișier gol", () => {
  assert.strictEqual(R.parse("").ok, false);
  assert.strictEqual(R.parse(HEAD(1, 1, 1).replace(/BEGIN MAINDATA[\s\S]*?END MAINDATA\n/, "")).ok, false);
  const incomplete = R.parse(HEAD(10, 10, 18) + M("BG", { X: 1, Y: 2, DP: 3 }));
  assert.strictEqual(incomplete.ok, false); assert.ok(incomplete.errors.some(e => /BG incomplet/.test(e.msg)));
  const open = R.parse(HEAD(10, 10, 18) + "BEGIN MACRO\n\tNAME=BG\n");
  assert.strictEqual(open.ok, false); assert.ok(open.errors.some(e => /nu e închis/.test(e.msg)));
  const bad = R.parse(HEAD(10, 10, 18) + BG("abc", 2, 3, 4));
  assert.strictEqual(bad.ok, false);
  assert.strictEqual(R.parse(HEAD("x", 1, 1)).ok, false);
});

test("CRLF, BOM și rânduri goale nu schimbă rezultatul", () => {
  const t = HEAD(720, 538.5, 18) + BG(1, 2, 3, 4);
  const a = R.parse(t), b = R.parse("﻿" + t.replace(/\n/g, "\r\n"));
  assert.deepStrictEqual(b.ops, a.ops); assert.deepStrictEqual(b.piece, a.piece);
});

test("cid (nesting): contur, găuri cu mai multe POINT, axe", () => {
  const cid = `BEGIN ID CID3\n'Left Side_3\n  REL= 3.0\n  AXIS=x+,y-,z-\nEND ID\nBEGIN MAINDATA\n  LX=278.5\n  LY=800\n  LZ=18\n  OX=0.00\n  OY=0.00\n  OZ=0.00\nEND MAINDATA\n`
    + `BEGIN BLOCK\n  NAME=WRK\n  SIDE=0\n  BEGIN PLINE\n\tBEGIN TECH\n\t\tCAT=2\n\t\tTYP=0\n\t\tTOOLNAME=OUTLINE\n\t\tTOOLCORTYP=ALLP,45,ALLP,45\n\t\tANG=90,0\n\tEND TECH\n`
    + `\tLINE,XS=0,YS=400,ZS=17.5,XE=0,YE=0,ZE=17.5\n\tLINE,XS=0,YS=0,ZS=17.5,XE=278.5,YE=0,ZE=17.5\n\tLINE,XS=278.5,YS=0,ZS=17.5,XE=0,YE=400,ZE=17.5\n  END PLINE\nEND BLOCK\n`
    + `BEGIN BLOCK\n  NAME=WRK\n  BEGIN CUSTOM\n\tBEGIN TECH\n\t\tCAT=1\n\t\tDIAM=5\n\t\tDEPTH=12,12\n\t\tANG=90,0\n\tEND TECH\n\tREFPOINT=1\n\tPOINT,X=80,Y=789.05,Z=0\n\tPOINT,X=198.5,Y=789.05,Z=0\n  END CUSTOM\nEND BLOCK\n`;
  const m = R.parse(cid);
  assert.strictEqual(m.ok, true, JSON.stringify(m.errors));
  assert.strictEqual(m.dialect, "cid"); assert.strictEqual(m.header.axis, "x+,y-,z-"); assert.strictEqual(m.header.name, "Left Side_3");
  assert.deepStrictEqual([m.piece.L, m.piece.W, m.piece.T], [278.5, 800, 18]);
  const r = m.ops.find(o => o.kind === "route");
  assert.strictEqual(r.segs.length, 3); assert.strictEqual(r.closed, true); assert.strictEqual(r.tool.name, "OUTLINE");
  const bores = m.ops.filter(o => o.kind === "bore");
  assert.deepStrictEqual(bores.map(b => [b.x, b.y, b.dia, b.depth]), [[80, 789.05, 5, 12], [198.5, 789.05, 5, 12]]);
});

test("summary: număr de găuri pe diametru", () => {
  const m = R.parse(HEAD(100, 100, 18) + BG(1, 1, 12, 5) + BG(2, 2, 12, 5) + BG(3, 3, 15, 8));
  const s = R.summary(m);
  assert.strictEqual(s.bores, 3); assert.strictEqual(s.dias[5], 2); assert.strictEqual(s.dias[8], 1); assert.strictEqual(s.depths[12], 2);
});

/* corpusul real (sursa: ebanist-hq/01-arhitectura/Ebanist-CIX-Format-Observat-v1.md) — doar dacă e indicat */
const CORPUS = process.env.CIX_CORPUS;
const walk = d => fs.readdirSync(d, { withFileTypes: true }).flatMap(e => e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]);
test("corpus real: 70 de fișiere .cix citite fără erori", { skip: !CORPUS }, () => {
  const files = walk(CORPUS).filter(f => /\.cix$/i.test(f));
  assert.strictEqual(files.length, 70);
  let bores = 0, routes = 0;
  for (const f of files) {
    const m = R.parse(fs.readFileSync(f, "utf8"));
    assert.strictEqual(m.ok, true, f + " " + JSON.stringify(m.errors.slice(0, 2)));
    assert.strictEqual(m.unknown.length, 0, f);
    const s = R.summary(m); bores += s.bores; routes += s.routes;
  }
  assert.strictEqual(bores, 1110); assert.strictEqual(routes, 267);
});
test("corpus real: 103 fișiere .cid (nesting) citite fără erori", { skip: !CORPUS }, () => {
  const files = walk(CORPUS).filter(f => /\.cid$/i.test(f) && /B_NEST/i.test(f));
  assert.ok(files.length > 0);
  for (const f of files) { const m = R.parse(fs.readFileSync(f, "utf8")); assert.strictEqual(m.ok, true, f + " " + JSON.stringify(m.errors.slice(0, 2))); assert.strictEqual(m.dialect, "cid"); }
});
