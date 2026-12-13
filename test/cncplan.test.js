"use strict";
/* D-213 — planul de prelucrare CNC: scule, ordine, timp, setup-uri. Modulul e pur. */
const test = require("node:test"), assert = require("node:assert/strict");
require("../app/ebanist-cncsim.js"); require("../app/ebanist-cncread.js");
require("../app/ebanist-cncplan.js");
const P = globalThis.EBCncPlan;

const piece = (ops, o) => Object.assign({ length: 600, width: 400, thickness: 18, operations: ops }, o || {});
const dr = (id, x, y, dia, depth, face, extra) => Object.assign({ id, type: "drill", face: face || 5, x, y, dia, depth }, extra || {});

test("profilul implicit e marcat ipoteză și se normalizează fără să strice", () => {
  assert.equal(P.DEFAULT_PROFILE.est, true);
  const n = P.normalizeProfile({ rapid: "abc", feedPct: 5000, drillMode: "x", route: { feed: -3 } });
  assert.equal(n.rapid, P.DEFAULT_PROFILE.rapid);
  assert.equal(n.feedPct, 200);
  assert.equal(n.drillMode, "magazine");
  assert.ok(n.route.feed >= 1);
  assert.equal(P.normalizeProfile(null).tools.length, P.DEFAULT_PROFILE.tools.length);
});

test("burghiul se alege după diametru; diametrele diferite = scule diferite", () => {
  const S = P.plan(piece([dr("a", 50, 32, 8, 12), dr("b", 100, 32, 5, 12), dr("c", 150, 32, 8, 12), dr("d", 300, 200, 35, 13)]));
  assert.equal(S.ok, true);
  const dias = S.tools.map(t => t.dia).sort((a, b) => a - b);
  assert.deepEqual(dias, [5, 8, 35]);
  const t8 = S.tools.find(t => t.dia === 8); assert.equal(t8.holes, 2); assert.equal(t8.uses, 2);
  assert.equal(S.stats.holes, 4);
});

test("ordinea: aceeași sculă, una după alta (cât mai puține schimburi)", () => {
  const ops = []; for (let i = 0; i < 6; i++) ops.push(dr("o" + i, 40 + i * 60, 30 + (i % 2) * 300, i % 2 ? 8 : 5, 12));
  const S = P.plan(piece(ops));
  assert.equal(S.stats.changes, 2, "două scule = două ridicări (nu șase)");
  const seq = S.steps.filter(s => s.t === "bore").map(s => s.tool); assert.deepEqual(seq, [...seq].sort());
});

test("timpul: monoton, fără goluri, suma segmentelor = totalul; feedPct scalează doar avansul", () => {
  const ops = [dr("a", 50, 32, 8, 12), { id: "g", type: "groove", face: 5, from: { x: 10, y: 350 }, to: { x: 590, y: 350 }, width: 8, depth: 8 }];
  const S = P.plan(piece(ops));
  let t = 0; S.segs.forEach(s => { assert.ok(Math.abs(s.t0 - t) < 1e-9, "fără goluri"); assert.ok(s.dur >= 0 && isFinite(s.dur)); t = s.t1; });
  assert.ok(Math.abs(t - S.total) < 1e-9);
  const fast = P.plan(piece(ops), null, { feedPct: 200 }), slow = P.plan(piece(ops), null, { feedPct: 50 });
  assert.ok(slow.time.cut > S.time.cut && S.time.cut > fast.time.cut);
  assert.ok(Math.abs(slow.time.change - fast.time.change) < 1e-9, "schimbul de sculă nu depinde de avans");
  const cutDur = S.segs.filter(s => s.k === "cut").reduce((a, s) => a + s.dur, 0);
  const cutLen = S.segs.filter(s => s.k === "cut").reduce((a, s) => a + s.len, 0);
  assert.ok(Math.abs(cutDur - cutLen / 7000 * 60) < 0.2, "7000 mm/min implicit");
});

test("determinism: același input → aceeași scenă", () => {
  const ops = [dr("a", 50, 32, 8, 12), dr("b", 100, 60, 5, 12), dr("e", 600, 200, 8, 30, 2, { z: 9 })];
  assert.equal(JSON.stringify(P.plan(piece(ops))), JSON.stringify(P.plan(piece(ops))));
});

test("fața 6 = al doilea setup, după întoarcere; y se oglindește", () => {
  const S = P.plan(piece([dr("a", 50, 32, 8, 12), dr("b", 70, 100, 8, 10, 6)]));
  assert.equal(S.setups.length, 2);
  assert.equal(S.steps.filter(s => s.t === "flip").length, 1);
  const b2 = S.steps.filter(s => s.t === "bore" && s.setup === 2)[0];
  assert.equal(b2.y, 300); assert.equal(b2.x, 70);
  assert.ok(S.marks.some(m => m.type === "flip"));
  assert.ok(S.time.flip > 0);
});

test("fără fața 6 nu există întoarcere", () => {
  const S = P.plan(piece([dr("a", 50, 32, 8, 12)]));
  assert.equal(S.setups.length, 1); assert.equal(S.time.flip, 0);
});

test("găurire pe cant: burghiu orizontal, deschiderea pe cantul corect, înălțime din fața 6", () => {
  const f = (face, x, y) => P.plan(piece([dr("e", x, y, 8, 30, face, { z: 9 })])).steps[0];
  const s2 = f(2, 600, 200), s4 = f(4, 0, 200), s1 = f(1, 100, 0), s3 = f(3, 100, 400);
  assert.deepEqual(s2.mouth, [600, 200]); assert.deepEqual(s2.dir, [-1, 0]);
  assert.deepEqual(s4.mouth, [0, 200]); assert.deepEqual(s4.dir, [1, 0]);
  assert.deepEqual(s1.mouth, [100, 0]); assert.deepEqual(s1.dir, [0, 1]);
  assert.deepEqual(s3.mouth, [100, 400]); assert.deepEqual(s3.dir, [0, -1]);
  assert.equal(s2.z, -18 + 9);
  const S = P.plan(piece([dr("e", 600, 200, 8, 30, 2, { z: 9 })]));
  assert.equal(S.tools[0].kind, "hdrill"); assert.equal(S.stats.edgeHoles, 1);
  assert.ok(S.segs.some(s => s.orient && s.orient[0] === -1));
});

test("sculă lipsă: avertisment, nu eroare; dezactivarea unei scule se vede", () => {
  const S = P.plan(piece([dr("a", 50, 32, 7, 12)]));      /* Ø7 nu e în profil, dar există freze mai mici → interpolare */
  assert.ok(S.warnings.some(w => w.code === "helix" && w.a[0] === 7));
  const prof = P.normalizeProfile({}); prof.tools.forEach(t => { if (t.kind === "router") t.on = false; });
  const S2 = P.plan(piece([dr("a", 50, 32, 7, 12)]), prof);
  assert.ok(S2.warnings.some(w => w.code === "noTool"));
  assert.ok(S2.tools[0].missing);
});

test("modul bloc de burghie: fără schimb între diametre, doar alegerea arborelui", () => {
  const ops = [dr("a", 50, 32, 8, 12), dr("b", 100, 32, 5, 12), dr("c", 150, 32, 35, 13)];
  const mag = P.plan(piece(ops)), blk = P.plan(piece(ops), { drillMode: "block" });
  assert.equal(mag.stats.changes, 3); assert.equal(blk.stats.changes, 0); assert.equal(blk.stats.selects, 2);
  assert.ok(blk.time.change < mag.time.change);
});

test("canal: freza cea mai mare ≤ lățimea; trasee laterale când lățimea > freza; adâncime pe niveluri", () => {
  const g = (w, d) => ({ id: "g", type: "groove", face: 5, from: { x: 10, y: 200 }, to: { x: 590, y: 200 }, width: w, depth: d });
  const a = P.plan(piece([g(8, 8)]));
  assert.equal(a.tools[0].dia, 8);
  const b = P.plan(piece([g(20, 8)]));                    /* Ø20 există → un traseu */
  assert.equal(b.tools[0].dia, 20);
  const c = P.plan(piece([g(14, 12)]));                   /* Ø12 pe 14 → 2 trasee laterale, 2 niveluri */
  assert.equal(c.tools[0].dia, 12);
  assert.ok(c.segs.filter(s => s.k === "cut" && !s.link).length >= 4);
  const zs = new Set(c.segs.filter(s => s.k === "cut").map(s => s.a[2])); assert.ok(zs.size >= 2, "trece pe două niveluri de adâncime");
  assert.ok(Math.min(...c.segs.map(s => Math.min(s.a[2], s.b[2]))) >= -12 - 1e-9);
});

test("gola: freză de profil, un traseu", () => {
  const S = P.plan(piece([{ id: "g", type: "groove", face: 5, from: { x: 0, y: 380 }, to: { x: 600, y: 380 }, width: 20, depth: 12, note: "gola fresata 45°" }]));
  assert.equal(S.tools[0].kind, "profile"); assert.equal(S.tools[0].profile, "gola");
  assert.equal(S.steps[0].label, "gola");
});

test("decupaj dreptunghiular cu rază: freză ≤ 2·r, trece prin grosime, contur la urmă", () => {
  const S = P.plan(piece([{ id: "m", type: "mill", shape: "rect", face: 5, x: 300, y: 200, w: 120, d: 60, r: 6, depth: 18, through: true }]));
  assert.ok(S.tools[0].dia <= 12 + 1e-9);
  const zmin = Math.min(...S.segs.map(s => Math.min(s.a[2], s.b[2])));
  assert.ok(zmin <= -18, "trece prin placă");
  assert.ok(S.segs.some(s => s.through));
});

test("lamelă pe față: disc; pe cant: intrare orizontală + trecere", () => {
  const f = P.plan(piece([{ id: "s", type: "slot", face: 5, x: 200, y: 200, len: 56, thk: 4, depth: 12, ori: "X" }]));
  assert.equal(f.tools[0].kind, "disc");
  const e = P.plan(piece([{ id: "s", type: "slot", face: 1, x: 200, y: 0, z: 9, len: 56, thk: 4, depth: 12 }]));
  assert.equal(e.steps[0].t, "eslot"); assert.ok(e.segs.some(s => s.edgeSlot));
});

test("toolAt: la t=0 și t=total, interpolare, schimb de sculă își schimbă scula la mijloc", () => {
  const S = P.plan(piece([dr("a", 50, 32, 8, 12), dr("b", 100, 32, 5, 12)]));
  const a0 = P.toolAt(S, 0), a1 = P.toolAt(S, S.total);
  assert.ok(isFinite(a0.x) && isFinite(a1.x)); assert.equal(a1.phase !== undefined, true);
  const sw = S.segs.find(s => s.k === "swap" && s.toolTo);
  const before = P.toolAt(S, sw.t0 + sw.dur * 0.2), after = P.toolAt(S, sw.t0 + sw.dur * 0.8);
  assert.equal(before.tool, sw.toolFrom); assert.equal(after.tool, sw.toolTo);
  const bore = S.segs.find(s => s.bore); const mid = P.toolAt(S, (bore.t0 + bore.t1) / 2);
  assert.ok(mid.z < 2 && mid.z > bore.b[2]); assert.ok(mid.rpm > 0);
});

test("fromCix: găurile și traseele din fișier ajung în același planificator", () => {
  const cix = "BEGIN ID CID3\n\tREL= 5.0\nEND ID\n\nBEGIN MAINDATA\n\tLPX=500\n\tLPY=300\n\tLPZ=18\n\tORLST=\"1\"\nEND MAINDATA\n\nBEGIN VB\n\tVBLINE=\"\"\nEND VB\n\n" +
    "BEGIN MACRO\n\tNAME=BG\n\tPARAM,NAME=SIDE,VALUE=0\n\tPARAM,NAME=X,VALUE=50\n\tPARAM,NAME=Y,VALUE=30\n\tPARAM,NAME=Z,VALUE=0\n\tPARAM,NAME=DP,VALUE=12\n\tPARAM,NAME=DIA,VALUE=8\nEND MACRO\n";
  const m = globalThis.EBCncRead.parse(cix), pc = P.fromCix(m);
  assert.equal(pc.operations.length, 1); assert.equal(pc.length, 500);
  const S = P.plan(pc); assert.equal(S.stats.holes, 1); assert.equal(S.tools[0].dia, 8);
});

test("piesă fără dimensiuni → scenă invalidă, fără excepție", () => {
  assert.equal(P.plan(null).ok, false); assert.equal(P.plan({ length: 0, width: 1, thickness: 1 }).ok, false);
});

test("operație necunoscută: avertisment, restul rămâne", () => {
  const S = P.plan(piece([dr("a", 50, 32, 8, 12), { id: "z", type: "ceva", face: 5 }]));
  assert.equal(S.stats.holes, 1); assert.ok(S.warnings.some(w => w.code === "unknown" && w.a[0] === "ceva"));
});
test("coliziuni de bază: clemă sub traseu, placa de sacrificiu, masă, piesă mică fără punți", () => {
  const pc = (ops, L, W) => ({ length: L || 600, width: W || 300, thickness: 18, operations: ops });
  const contour = [{ id: "c", type: "contour", face: 5, pts: [[0, 0], [600, 0], [600, 300], [0, 300], [0, 0]], rect: true, toolDia: 8 }];
  const codes = S => S.warnings.map(w => w.code);
  /* fără cleme definite nu se verifică nimic */
  assert.ok(!codes(P.plan(pc(contour), null)).includes("clampHit"));
  /* clemă înaltă de 50 mm sub traseul conturului = coliziune; clemă departe = nu */
  const near = P.normalizeProfile({ clamps: [{ x: 280, y: -10, w: 60, d: 40, h: 50 }] }), far = P.normalizeProfile({ clamps: [{ x: 280, y: 500, w: 60, d: 40, h: 50 }] });
  assert.ok(codes(P.plan(pc(contour), near)).includes("clampHit")); assert.ok(!codes(P.plan(pc(contour), far)).includes("clampHit"));
  /* clemă joasă (sub adâncimea de tăiere nu e cazul: tăierea trece de placă) — o clemă de 0,5 mm înălțime tot e atinsă de o tăiere prin placă */
  /* sacrificiu: toleranță mică => străpungere prea adâncă */
  assert.ok(codes(P.plan(pc(contour), P.normalizeProfile({ spoil: 0.5 }))).includes("spoilDeep")); assert.ok(!codes(P.plan(pc(contour), null)).includes("spoilDeep"));
  /* masă mică: traseul iese din masă */
  assert.ok(codes(P.plan(pc(contour), P.normalizeProfile({ table: { L: 500, W: 300, Z: 250 } }))).includes("outTable"));
  assert.ok(!codes(P.plan(pc(contour), null)).includes("outTable"));
  /* piesă mică fără punți */
  const small = [{ id: "c", type: "contour", face: 5, pts: [[0, 0], [100, 0], [100, 80], [0, 80], [0, 0]], rect: true, toolDia: 8 }];
  assert.ok(codes(P.plan(pc(small, 100, 80), null)).includes("smallNoTab")); assert.ok(!codes(P.plan(pc(contour), null)).includes("smallNoTab"));
});
