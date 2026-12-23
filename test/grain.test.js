/* «Fibră continuă» (D-277): ebanist-grain.js (seturile de pe proiect) + ebanist-nest.js (fâșia) + ebanist-saw.js
   Rulează: node --test grain.test.js */
const test = require("node:test"), assert = require("node:assert"), fs = require("fs"), path = require("path");
const load = (f, g) => new Function(fs.readFileSync(path.join(__dirname, "../app", f), "utf8") + "\nreturn " + g + ";")();
const N = load("ebanist-nest.js", "globalThis.EBNest"), G = load("ebanist-grain.js", "globalThis.EBGrain"), W = load("ebanist-saw.js", "globalThis.EBSaw");
const I = load("ebanist-grain-i18n.js", "GRAIN_I18N");
const cut = x => ({ L: x.lung, W: x.larg }), K = 4;
const P = (id, lung, larg, pz, ex) => Object.assign({ id, modulo: "M", elemento: "E" + id, lung, larg, pz, materiale: "Nuc" }, ex || {});
const H = { grain: "h", pos: "side", len: "h" };
const mk = (pieces, o, idx, id) => { const p = { pieces }; const r = G.add(p, o, idx.map(i => pieces[i]), id || "s1", cut); assert.ok(r.ok, r.error); return p; };
const run = (p, L, B, defs, stock) => N.nest(p.pieces, L || 2800, B || 2070, K, stock || null, cut, defs, G.forNest(p, "Nuc", cut));
const ofSet = r => r.panels.flatMap((b, i) => b.rects.filter(a => a.set).map(a => ({ ...a, sheet: i }))).sort((a, b) => a.set.id < b.set.id ? -1 : a.set.id > b.set.id ? 1 : a.set.k - b.set.k);
const near = (a, b) => assert.ok(Math.abs(a - b) < 1e-6, a + " ≠ " + b);
function sane(r, n) {
  let c = 0;
  for (const b of r.panels) {
    b.rects.forEach((a, i) => { c++;
      assert.ok(a.x >= -1e-6 && a.y >= -1e-6 && a.x + a.w <= b.L + 1e-6 && a.y + a.h <= b.W + 1e-6, "iese din coală");
      b.rects.slice(i + 1).forEach(q => assert.ok(Math.max(q.x - a.x - a.w, a.x - q.x - q.w, q.y - a.y - a.h, a.y - q.y - q.h) >= K - 1e-6, "piese mai aproape decât lama")); });
    assert.strictEqual(b.seq.length, b.rects.length);
  }
  assert.strictEqual(c, n);
}

test("fără seturi planul e identic cu cel de dinainte", () => {
  const rows = [P("a", 800, 400, 4), P("b", 700, 500, 3, { grain: 1 })], sig = r => JSON.stringify(r.panels.map(p => [p.rects, p.cuts, p.free, p.seq]));
  assert.strictEqual(sig(N.nest(rows, 2800, 2070, 4, null, cut)), sig(N.nest(rows, 2800, 2070, 4, null, cut, null, [])));
  assert.deepStrictEqual(G.forNest({ pieces: rows }, "Nuc", cut), []);
});
test("cazul lui Ivan: trei fronturi una lângă alta, fibră orizontală → o fâșie pe lungimea colii, 1-2-3, numai lama între ele", () => {
  const p = mk([P("f", 180, 540, 3), P("x", 700, 400, 6)], H, [0, 0, 0]), r = run(p), s = ofSet(r);
  assert.deepStrictEqual(s.map(a => a.set.k), [1, 2, 3]);
  for (const a of s) { assert.deepStrictEqual([a.w, a.h, a.set.name, a.set.n, a.set.swap], [540, 180, "A", 3, true]); near(a.y, s[0].y); assert.strictEqual(a.sheet, s[0].sheet); }
  near(s[1].x, s[0].x + 540 + K); near(s[2].x, s[1].x + 540 + K);
  sane(r, 9); assert.strictEqual(r.grainInfo.failed.length, 0);
});
test("sertare una peste alta, fibră orizontală, înălțimi diferite → una sub alta pe coală", () => {
  const p = mk([P("a", 140, 800, 1), P("b", 280, 800, 2)], { grain: "h", pos: "stack", len: "h" }, [0, 1, 1]), s = ofSet(run(p));
  assert.deepStrictEqual(s.map(a => [a.w, a.h]), [[800, 140], [800, 280], [800, 280]]);
  near(s[1].y, s[0].y + 140 + K); near(s[2].y, s[1].y + 280 + K); near(s[2].x, s[0].x);
});
test("fibră verticală: una peste alta = cap la cap pe fibră; una lângă alta = de-a curmezișul", () => {
  const a = ofSet(run(mk([P("a", 300, 500, 2)], { grain: "v", pos: "stack", len: "h" }, [0, 0])));
  assert.deepStrictEqual([a[0].w, a[0].h, a[0].set.swap], [300, 500, false]); near(a[1].x, a[0].x + 300 + K); near(a[1].y, a[0].y);
  const b = ofSet(run(mk([P("a", 700, 400, 2)], { grain: "v", pos: "side", len: "h" }, [0, 0])));
  near(b[1].y, b[0].y + 400 + K); near(b[1].x, b[0].x);
});
test("«lungimea din listă = lățimea» întoarce piesa", () => {
  const s = ofSet(run(mk([P("a", 540, 180, 3)], { grain: "h", pos: "side", len: "w" }, [0, 0, 0])));
  assert.deepStrictEqual([s[0].w, s[0].h, s[0].set.swap], [540, 180, false]);
});
test("setul care nu încape într-o fâșie: piesele se taie separat, cu fibra blocată, și se spune", () => {
  const p = mk([P("f", 180, 1000, 3)], H, [0, 0, 0]), r = run(p);
  assert.deepStrictEqual(r.grainInfo.failed.map(f => f.name), ["A"]); assert.strictEqual(r.skipped.length, 0);
  assert.strictEqual(ofSet(r).length, 0); sane(r, 3);
  r.panels.forEach(b => b.rects.forEach(a => assert.strictEqual(a.w, 1000)));
});
test("panoul în plus se numără", () => {
  const p = mk([P("f", 180, 900, 3), P("x", 1000, 400, 1)], H, [0, 0, 0]);      // coala 2800 × 400: fâșia ocupă singură lungimea
  const r = run(p, 2800, 400); sane(r, 4);
  assert.strictEqual(r.grainInfo.extra, r.panels.length - N.nest(p.pieces, 2800, 400, K, null, cut).panels.length);
  assert.strictEqual(r.grainInfo.extra, 1);
});
test("fâșia respectă zonele de defect și intră și pe un rest din stoc", () => {
  const p = mk([P("f", 180, 540, 3)], H, [0, 0, 0]);
  const r = run(p, 2800, 2070, [{ id: "d", sheet: 0, x: 0, y: 0, w: 2000, h: 300 }]); sane(r, 3);
  const s = ofSet(r); assert.strictEqual(s.length, 3); s.forEach(a => assert.ok(a.y >= 300 + K - 1e-6 || a.x >= 2000 + K - 1e-6));
  const q = run(p, 2800, 2070, null, [{ L: 1700, W: 200, id: "st" }]); assert.strictEqual(q.panels.length, 1); assert.ok(q.panels[0].stock); assert.strictEqual(ofSet(q).length, 3);
});
test("ordinea de la circular: piesele setului vin una după alta, 1-2-3", () => {
  const p = mk([P("f", 180, 540, 3), P("x", 700, 400, 5)], H, [0, 0, 0]), r = run(p);
  const u = W.buildSeq([{ label: "Nuc", panels: r.panels }], cut), i = u.findIndex(x => x.set);
  assert.deepStrictEqual([0, 1, 2].map(d => u[i + d].set && u[i + d].set.k), [1, 2, 3]);
  assert.strictEqual(u.filter(x => x.set).length, 3);
});
test("după regenerare (id-uri noi) setul se regăsește; cote schimbate ambiguu sau bucăți lipsă → incomplet, nu ghicit", () => {
  const p = mk([P("a", 140, 800, 1, { elemento: "F" }), P("b", 280, 800, 2, { elemento: "F" })], { grain: "h", pos: "stack", len: "h" }, [0, 1, 1]);
  p.pieces = p.pieces.map(x => ({ ...x, id: "n" + x.id }));
  assert.strictEqual(G.resolve(p)[0].err, null); assert.strictEqual(G.forNest(p, "nuc", cut).length, 1);
  p.pieces = p.pieces.map(x => ({ ...x, id: "z" + x.id, larg: 900 }));
  assert.strictEqual(G.resolve(p)[0].err, "missing"); assert.strictEqual(G.forNest(p, "Nuc", cut).length, 0);
  const q = mk([P("f", 180, 540, 3)], H, [0, 0, 0]); q.pieces = [{ ...q.pieces[0], id: "n", larg: 600 }];
  assert.strictEqual(G.resolve(q)[0].err, null);                                       // un singur rând cu numele acela: neambiguu
  q.pieces[0].pz = 2; assert.strictEqual(G.resolve(q)[0].missing, 1);
});
test("add: refuză o piesă, cote diferite pe latura comună, materiale diferite, mai multe bucăți decât sunt; nu atinge piesele", () => {
  const pc = [P("a", 180, 540, 2), P("b", 200, 540, 1), P("c", 180, 540, 1, { materiale: "Alb" })], p = { pieces: pc }, was = JSON.stringify(pc);
  const e = ix => G.add(p, H, ix.map(i => pc[i]), "s", cut).error;
  assert.deepStrictEqual([e([0]), e([0, 1]), e([0, 2]), e([0, 0, 0])], ["few", "dim", "mat", "missing"]); assert.strictEqual(p.grainSets, undefined);
  assert.ok(G.add(p, H, [pc[0], pc[0]], "s", cut).ok); assert.strictEqual(e([0, 0]), "missing");
  assert.strictEqual(JSON.stringify(pc), was);
  assert.deepStrictEqual(G.marks(p, cut).get(pc[0]), ["A1", "A2"]);
  assert.ok(G.remove(p, "s")); assert.strictEqual(p.grainSets, undefined);
});
test("litera liberă se refolosește; date stricate din backup se ignoră", () => {
  const pc = [P("a", 180, 540, 6)], p = { pieces: pc }; ["1", "2", "3"].forEach(i => assert.ok(G.add(p, H, [pc[0], pc[0]], i, cut).ok));
  assert.deepStrictEqual(G.list(p).map(s => s.name), ["A", "B", "C"]); G.remove(p, "2"); G.add(p, H, [pc[0], pc[0]], "4", cut);
  assert.deepStrictEqual(G.list(p).map(s => s.name), ["A", "C", "B"]);
  assert.deepStrictEqual(G.list({ grainSets: [null, 5, {}, { parts: [{ L: "x" }, {}] }, { parts: "a" }] }), []);
});
test("loturi aleatoare: fiecare piesă o dată, distanță ≥ lama, seturile întregi rămân lipite", () => {
  let s = 7; const R = (a, b) => { s = (s * 1103515245 + 12345) % 2147483648; return a + s % (b - a + 1); };
  for (let t = 0; t < 60; t++) {
    const pc = [P("f", R(120, 300), R(300, 850), 3)]; for (let i = 0; i < R(1, 6); i++) pc.push(P("x" + i, R(200, 1500), R(100, 700), R(1, 4), { grain: R(0, 1) }));
    const p = mk(pc, { grain: R(0, 1) ? "h" : "v", pos: R(0, 1) ? "side" : "stack", len: "h" }, [0, 0, 0]), r = run(p);
    sane(r, pc.reduce((n, x) => n + x.pz, 0)); const q = ofSet(r); assert.strictEqual(q.length, 3); assert.ok(q.every(a => a.sheet === q[0].sheet));
  }
});
test("texte: aceleași chei și aceiași parametri în 7 limbi", () => {
  const L = Object.keys(I), ph = v => (v.match(/\{\w+\}/g) || []).sort().join(); assert.strictEqual(L.length, 7);
  for (const l of L) { assert.deepStrictEqual(Object.keys(I[l]), Object.keys(I.it)); for (const k in I.it) { assert.ok(I[l][k]); assert.strictEqual(ph(I[l][k]), ph(I.it[k]), l + "." + k); } }
});
