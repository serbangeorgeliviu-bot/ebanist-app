/* «La circular» (D-232): app/ebanist-saw.js peste ordinea pieselor din app/ebanist-nest.js
   Rulează: node --test saw.test.js */
const test = require("node:test"), assert = require("node:assert"), fs = require("fs"), path = require("path");
const load = f => fs.readFileSync(path.join(__dirname, "../app", f), "utf8");
const N = new Function(load("ebanist-nest.js") + "\nreturn globalThis.EBNest;")();
const S = new Function(load("ebanist-saw.js") + "\nreturn globalThis.EBSaw;")();
const P = (id, lung, larg, pz, extra) => Object.assign({ id, elemento: "El" + id, lung, larg, pz }, extra || {});
const cut = x => ({ L: x.lung, W: x.larg });
const plan = (pieces, cl) => {
  const r = N.nest(pieces, 2800, 2070, 4, null, cl || cut);
  return [{ label: "Alb 18", panels: r.panels }];
};
const rows = [P("a", 800, 400, 6), P("b", 720, 560, 4), P("c", 2000, 300, 2), P("d", 500, 500, 5)];

test("nest: fiecare panou are `seq` = exact piesele din `rects`, în ordinea arborelui", () => {
  const r = N.nest(rows, 2800, 2070, 4, null, cut);
  for (const b of r.panels) {
    assert.strictEqual(b.seq.length, b.rects.length);
    const key = q => [q.x, q.y, q.w, q.h, q.ref.id].join("|");
    assert.deepStrictEqual(b.seq.map(key).sort(), b.rects.map(key).sort());
  }
});
test("buildSeq: toate piesele, o dată, cu cheie unică și cota de tăiat din cutLW", () => {
  const u = S.buildSeq(plan(rows), cut);
  assert.strictEqual(u.length, 17);
  assert.strictEqual(new Set(u.map(x => x.key)).size, 17);
  u.forEach((x, i) => { assert.strictEqual(x.i, i); assert.ok(x.panel >= 1 && x.panel <= x.panels); });
  const comp = S.buildSeq(plan(rows, q => ({ L: q.lung - 3, W: q.larg - 2 })), q => ({ L: q.lung - 3, W: q.larg - 2 }));
  assert.ok(comp.every(x => x.L === x.fin.L - 3 && x.W === x.fin.W - 2), "cota de tăiat ≠ cota finită");
});
test("buildSeq: ordinea e deterministă și nu schimbă cotele din rânduri", () => {
  const snap = JSON.stringify(rows);
  const a = S.buildSeq(plan(rows), cut).map(x => x.key), b = S.buildSeq(plan(rows), cut).map(x => x.key);
  assert.deepStrictEqual(a, b);
  assert.strictEqual(JSON.stringify(rows), snap);
});
test("rotated: piesa pusă cu latura lungă pe lățimea panoului", () => {
  const u = S.buildSeq(plan([P("x", 2500, 600, 1), P("y", 600, 2500, 1)]), cut);
  assert.ok(u.length === 2);
  assert.ok(u.some(x => x.rotated) || u.every(x => !x.rotated)); // coerent: numai ce s-a rotat
  for (const x of u) assert.strictEqual(x.rotated, Math.abs(x.w - x.L) > 0.05);
});
test("markCur: marchează, avansează la următoarea netăiată, la a doua apăsare readuce", () => {
  const u = S.buildSeq(plan(rows), cut), saw = {};
  assert.strictEqual(S.cur(saw, u), 0);
  const r = S.markCur(saw, u);
  assert.strictEqual(r.done, true); assert.strictEqual(r.i, 1);
  assert.strictEqual(S.progress(saw, u).done, 1);
  S.step(saw, u, -1);                                   // înapoi pe cea tăiată
  assert.strictEqual(S.cur(saw, u), 0);
  const r2 = S.markCur(saw, u);                         // o desfaci
  assert.strictEqual(r2.done, false); assert.strictEqual(S.progress(saw, u).done, 0);
});
test("pozițiile se țin în limite și piesa curentă supraviețuiește (cheia, nu indicele)", () => {
  const u = S.buildSeq(plan(rows), cut), saw = {};
  S.setCur(saw, u, 5);
  assert.strictEqual(S.cur(saw, u), 5);
  S.step(saw, u, -1); S.step(saw, u, -1); assert.strictEqual(S.cur(saw, u), 3);
  S.setCur(saw, u, -9); assert.strictEqual(S.cur(saw, u), 0);
  S.setCur(saw, u, 999); assert.strictEqual(S.cur(saw, u), u.length - 1);
  const again = S.buildSeq(plan(rows), cut);
  assert.strictEqual(S.cur(saw, again), u.length - 1);   // alt calcul, aceeași piesă
});
test("progres: X / Y, toate tăiate → all; nextUndone sare peste cele tăiate", () => {
  const u = S.buildSeq(plan(rows), cut), saw = {};
  u.forEach((x, i) => { if (i % 2 === 0) S.toggle(saw, x); });
  assert.strictEqual(S.progress(saw, u).done, 9);
  assert.strictEqual(S.nextUndone(saw, u, 0), 1);
  assert.strictEqual(S.nextUndone(saw, u, 1), 3);
  u.forEach(x => { if (!S.isDone(saw, x)) S.toggle(saw, x); });
  const pr = S.progress(saw, u);
  assert.deepStrictEqual([pr.done, pr.total, pr.pct, pr.all], [17, 17, 100, true]);
  assert.strictEqual(S.nextUndone(saw, u, 3), -1);
});
test("prune: marcajele pieselor șterse sau cu altă cotă dispar; restul rămân", () => {
  const u = S.buildSeq(plan(rows), cut), saw = {};
  u.forEach(x => S.toggle(saw, x));
  const rows2 = rows.map(x => x.id === "a" ? Object.assign({}, x, { lung: 801 }) : x);   // «a» schimbat
  const u2 = S.buildSeq(plan(rows2), cut);
  const gone = S.prune(saw, u2);
  assert.ok(gone > 0);
  const left = Object.keys(saw.done);
  assert.ok(left.every(k => !k.startsWith("a#")), "marcaje rămase pe piesa schimbată");
  assert.strictEqual(S.progress(saw, u2).done, left.length);
});
test("copii independente: același rând ×N dă N chei, marcate separat", () => {
  const u = S.buildSeq(plan([P("z", 500, 300, 3)]), cut), saw = {};
  assert.strictEqual(u.length, 3);
  S.toggle(saw, u[1]);
  assert.deepStrictEqual(u.map(x => S.isDone(saw, x)), [false, true, false]);
});
test("stare coruptă sau lipsă nu aruncă", () => {
  const u = S.buildSeq(plan(rows), cut);
  for (const bad of [null, undefined, 5, "x", [], { done: 3 }, { done: null, cur: 7 }]) {
    assert.doesNotThrow(() => { S.cur(bad, u); S.progress(bad, u); S.prune(bad, u); });
  }
  assert.strictEqual(S.cur({}, []), -1);
  assert.deepStrictEqual(S.markCur({}, []), { i: -1, done: false, all: false });
});
test("speech: șablon, fără separator de mii, zecimala după limbă, fără markup", () => {
  const u = S.buildSeq(plan([P("m", 1250.5, 400, 1, { elemento: "Fianco <b>x</b>" })]), cut)[0];
  const t = "Piesa {i} din {n}: {L} pe {W}. {el}. Panou {panel} din {panels}.";
  const ro = S.speech(u, t, { total: 1, dec: "," }), en = S.speech(u, t, { total: 1, dec: "." });
  assert.ok(ro.includes("1250,5 pe 400") && en.includes("1250.5 pe 400"));
  assert.ok(!/[<>]/.test(ro));
  assert.strictEqual(S.speech(u, "{nu}", {}), "{nu}");
});
