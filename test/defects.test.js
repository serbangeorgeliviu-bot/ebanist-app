/* Zone de defect pe coală (D-232): ebanist-nest.js (defecte ca regiuni ocupate) + ebanist-defects.js (lista de pe proiect)
   Rulează: node --test defects.test.js */
const test = require("node:test"), assert = require("node:assert"), fs = require("fs"), path = require("path");
const load = f => fs.readFileSync(path.join(__dirname, "../app", f), "utf8");
const N = new Function(load("ebanist-nest.js") + "\nreturn globalThis.EBNest;")();
const D = new Function(load("ebanist-defects.js") + "\nreturn globalThis.EBDefects;")();
const P = (id, lung, larg, pz, extra) => Object.assign({ id, elemento: "E" + id, lung, larg, pz }, extra || {});
const cut = x => ({ L: x.lung, W: x.larg });
const F = (id, sheet, x, y, w, h) => ({ id, sheet, x, y, w, h });
const sep = (a, b) => Math.max(b.x - (a.x + a.w), a.x - (b.x + b.w), b.y - (a.y + a.h), a.y - (b.y + b.h));   // distanța dintre dreptunghiuri (negativă = se suprapun)

function checkPlan(r, kerf, pieces) {
  let n = 0;
  for (const b of r.panels) {
    for (const a of b.rects) {
      n++;
      assert.ok(a.x >= -1e-6 && a.y >= -1e-6 && a.x + a.w <= b.L + 1e-6 && a.y + a.h <= b.W + 1e-6, "iese din coală");
      for (const d of b.defects) assert.ok(sep(a, d) >= kerf - 1e-6, `piesă la ${sep(a, d)} mm de zonă (lama ${kerf})`);
    }
    for (let i = 0; i < b.rects.length; i++) for (let j = i + 1; j < b.rects.length; j++)
      assert.ok(sep(b.rects[i], b.rects[j]) >= -1e-6, "suprapunere");
    for (const c of b.cuts) assert.ok(b.rects.some(a => a.x >= c.x - 1e-6 && a.y >= c.y - 1e-6 && a.x + a.w <= c.x + c.w + 1e-6 && a.y + a.h <= c.y + c.h + 1e-6), "tăiere fără nicio piesă în ea");
    assert.strictEqual(b.seq.length, b.rects.length);
  }
  return n;
}

test("fără defecte rezultatul e cel de dinainte; defectInfo zero", () => {
  const rows = [P("a", 800, 400, 4), P("b", 700, 500, 3)];
  const a = N.nest(rows, 2800, 2070, 4, null, cut), b = N.nest(rows, 2800, 2070, 4, null, cut, []), c = N.nest(rows, 2800, 2070, 4, null, cut, null);
  const sig = r => JSON.stringify(r.panels.map(p => [p.rects, p.cuts, p.free]));
  assert.strictEqual(sig(a), sig(b)); assert.strictEqual(sig(a), sig(c));
  assert.deepStrictEqual(a.defectInfo, { extra: 0, lost: [], blocked: 0 });
  assert.ok(a.panels.every(p => p.defects.length === 0));
});
test("o zonă în mijlocul colii: nicio piesă nu o atinge (cu lama), toate piesele se pun", () => {
  const rows = [P("a", 600, 400, 6), P("b", 900, 300, 3), P("c", 500, 500, 2)];
  const r = N.nest(rows, 2800, 2070, 4, null, cut, [F("d", 1, 1200, 800, 300, 250)]);
  assert.strictEqual(r.skipped.length, 0);
  assert.strictEqual(checkPlan(r, 4, rows), 11);
  assert.strictEqual(r.panels[0].defects.length, 1);
  assert.deepStrictEqual([r.panels[0].defects[0].x, r.panels[0].defects[0].w], [1200, 300]);     // desenul = zona reală, nu cea mărită cu lama
});
test("zona se aplică numai coalei indicate; sheet 0 = fiecare coală", () => {
  const rows = [P("a", 1300, 1000, 4)];                                   // câte o piesă pe jumătate de coală 2800×2070 → 4 piese = 2 coli
  const only1 = N.nest(rows, 2800, 2070, 4, null, cut, [F("d", 1, 100, 100, 200, 200)]);
  assert.ok(only1.panels.find(p => p.sheetNo === 1).defects.length === 1);
  assert.ok(only1.panels.filter(p => p.sheetNo !== 1).every(p => p.defects.length === 0));
  const all = N.nest(rows, 2800, 2070, 4, null, cut, [F("d", 0, 100, 100, 200, 200)]);
  assert.ok(all.panels.length > 0 && all.panels.every(p => p.defects.length === 1));
  checkPlan(only1, 4); checkPlan(all, 4);
});
test("zonă care se repetă pe fiecare coală și blochează o piesă → piesa e `skipped` cu `defect`, restul se pune", () => {
  const rows = [P("big", 900, 400, 1), P("small", 300, 200, 2)];
  const r = N.nest(rows, 1000, 500, 4, null, cut, [F("d", 0, 400, 0, 100, 500)]);       // bandă pe toată înălțimea, la mijloc
  assert.strictEqual(r.skipped.length, 1);
  assert.strictEqual(r.skipped[0].ref.id, "big"); assert.strictEqual(r.skipped[0].defect, true);
  assert.strictEqual(r.defectInfo.blocked, 1);
  assert.strictEqual(r.panels.reduce((n, p) => n + p.rects.length, 0), 2);
  checkPlan(r, 4);
  const none = N.nest(rows, 1000, 500, 4, null, cut);
  assert.strictEqual(none.skipped.length, 0);                                           // fără zonă, încape
});
test("o piesă prea mare pentru coală rămâne `skipped` fără `defect` (alt motiv)", () => {
  const r = N.nest([P("x", 3000, 100, 1)], 2800, 2070, 4, null, cut, [F("d", 0, 0, 0, 10, 10)]);
  assert.strictEqual(r.skipped.length, 1); assert.ok(!r.skipped[0].defect);
});
test("coala 1 cu zonă mare: nu se folosește deloc dacă nu primește nicio piesă (lost); coala 2 e curată", () => {
  const rows = [P("a", 900, 450, 2)];
  const r = N.nest(rows, 1000, 500, 4, null, cut, [F("d", 1, 0, 0, 200, 200)]);
  assert.deepStrictEqual(r.defectInfo.lost, [1]);
  assert.strictEqual(r.panels.length, 2);
  assert.ok(r.panels.every(p => p.sheetNo >= 2 && p.defects.length === 0));
  assert.strictEqual(r.defectInfo.extra, 0);                                             // același număr de coli folosite ca fără zonă
});
test("zona costă o coală în plus: extra = 1", () => {
  // 4 piese 1000×500 umplu exact o coală 2000×1000; cu o zonă într-un colț, una nu mai încape pe coala 1 → 2 coli
  const rows = [P("a", 1000, 500, 4)];
  const clean = N.nest(rows, 2000, 1000, 0, null, cut);
  assert.strictEqual(clean.panels.length, 1);
  const r = N.nest(rows, 2000, 1000, 0, null, cut, [F("d", 1, 10, 10, 50, 50)]);
  assert.strictEqual(r.panels.length, 2);
  assert.strictEqual(r.defectInfo.extra, 1);
  checkPlan(r, 0);
});
test("fibra (grain) nu se rotește chiar dacă zona ar cere-o; piesele fără fibră se pot roti", () => {
  const rows = [P("g", 1200, 300, 4, { grain: true }), P("f", 500, 400, 3)];
  const r = N.nest(rows, 2800, 2070, 4, null, cut, [F("d", 0, 0, 0, 600, 1800)]);
  assert.strictEqual(r.skipped.length, 0);
  for (const b of r.panels) for (const a of b.rects) if (a.ref.id === "g") assert.deepStrictEqual([a.w, a.h], [1200, 300]);
  checkPlan(r, 4);
});
test("rest din stoc cu zonă proprie: piesa se pune pe rest numai dacă încape pe lângă zonă", () => {
  const rows = [P("a", 500, 300, 1)];
  const free = N.nest(rows, 2800, 2070, 4, [{ L: 600, W: 400, id: "s" }], cut);
  assert.ok(free.panels[0].stock);
  const blocked = N.nest(rows, 2800, 2070, 4, [{ L: 600, W: 400, id: "s", defects: [F("sd", 0, 250, 0, 100, 400)] }], cut);
  assert.ok(!blocked.panels[0].stock, "piesa nu încape pe rest din cauza zonei → coală nouă");
  assert.strictEqual(blocked.panels[0].sheetNo, 1);
});
test("zone suprapuse, lipite de margini, mai late decât coala, cu date proaste: nu aruncă, planul rămâne valid", () => {
  const rows = [P("a", 400, 300, 12), P("b", 700, 200, 5)];
  const defs = [F("1", 0, 0, 0, 5, 2070), F("2", 1, 100, 100, 300, 300), F("3", 1, 250, 250, 300, 300), F("4", 1, -50, -50, 100, 100),
    F("5", 1, 2700, 2000, 500, 500), { id: "6", sheet: 1, x: NaN, y: 0, w: 10, h: 10 }, F("7", 1, 10, 10, 0, 5), F("8", 2, 0, 0, 2800, 2070)];
  const r = N.nest(rows, 2800, 2070, 4, null, cut, defs);
  checkPlan(r, 4);
  assert.strictEqual(r.skipped.length + r.panels.reduce((n, p) => n + p.rects.length, 0), 17);
});
test("determinism: același input → același plan", () => {
  const rows = [P("a", 600, 400, 9), P("b", 900, 300, 4)], defs = [F("d", 1, 1000, 500, 300, 300), F("e", 2, 0, 0, 400, 400)];
  const sig = r => JSON.stringify(r.panels.map(p => [p.rects.map(a => [a.x, a.y, a.w, a.h, a.ref.id]), p.cuts, p.sheetNo]));
  assert.strictEqual(sig(N.nest(rows, 2800, 2070, 4, null, cut, defs)), sig(N.nest(rows, 2800, 2070, 4, null, cut, defs)));
});
test("proprietate: planuri valide pe 300 de configurații aleatoare cu zone", () => {
  let seed = 7; const rnd = () => (seed = (seed * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff;
  let placed = 0;
  for (let t = 0; t < 300; t++) {
    const rows = []; for (let i = 0; i < 1 + Math.floor(rnd() * 6); i++) rows.push(P("p" + i, 100 + Math.floor(rnd() * 1500), 60 + Math.floor(rnd() * 800), 1 + Math.floor(rnd() * 4), { grain: rnd() < .3 }));
    const defs = []; for (let i = 0; i < Math.floor(rnd() * 5); i++) defs.push(F("d" + i, Math.floor(rnd() * 3), Math.floor(rnd() * 2600), Math.floor(rnd() * 1900), 20 + Math.floor(rnd() * 600), 20 + Math.floor(rnd() * 600)));
    const kerf = [0, 3, 4][Math.floor(rnd() * 3)];
    const r = N.nest(rows, 2800, 2070, kerf, null, cut, defs);
    placed += checkPlan(r, kerf);
    const total = rows.reduce((n, x) => n + x.pz, 0);
    assert.strictEqual(r.skipped.length + r.panels.reduce((n, p) => n + p.rects.length, 0), total, "piese pierdute");
  }
  assert.ok(placed > 500);
});

/* ---------- lista de pe proiect ---------- */
test("num: punct sau virgulă zecimală, fără ambiguități", () => {
  assert.strictEqual(D.num("12,5"), 12.5); assert.strictEqual(D.num(" 7.25 "), 7.25); assert.strictEqual(D.num(40), 40);
  assert.strictEqual(D.num("1 200,5"), 1200.5);   // spațiul = separator de mii
  for (const bad of ["", "abc", "1,2,3", "1.200,5", "1e3", null, undefined, NaN, Infinity]) assert.ok(isNaN(D.num(bad)), String(bad));
});
test("add: validează câmpurile, cotele ies din coală, textele se curăță, id-ul rămâne", () => {
  const p = {};
  assert.strictEqual(D.add(p, { mat: "Alb 18", sheet: 1, x: "100", y: "50,5", w: "200", h: "80" }, "d1", 2800, 2070).ok, true);
  assert.deepStrictEqual(p.defects[0], { id: "d1", mat: "Alb 18", sheet: 1, x: 100, y: 50.5, w: 200, h: 80, note: "" });
  assert.strictEqual(D.add(p, { mat: "Alb 18", x: "a", y: 0, w: 1, h: 1 }, "d2", 2800, 2070).error, "num");
  assert.strictEqual(D.add(p, { mat: "Alb 18", x: 0, y: 0, w: 0, h: 5 }, "d2", 2800, 2070).error, "size");
  assert.strictEqual(D.add(p, { mat: "Alb 18", x: 2700, y: 0, w: 200, h: 5 }, "d2", 2800, 2070).error, "out");
  assert.strictEqual(D.add(p, { mat: "", x: 0, y: 0, w: 5, h: 5 }, "d2", 2800, 2070).error, "mat");
  const e = D.add(p, { mat: "Alb <b>18</b>\u0007", sheet: "2", x: 0, y: 0, w: 5, h: 5, note: "nod <script>x</script>\n  mare" }, "d3", 2800, 2070);
  assert.ok(e.ok); assert.ok(!/[<>\u0007\n]/.test(e.d.mat + e.d.note)); assert.strictEqual(e.d.sheet, 2);
  assert.strictEqual(p.defects.length, 2);
});
test("forMat: material fără majuscule/spații; clean aruncă gunoiul din date stricate", () => {
  const p = { defects: [{ id: "1", mat: "Alb  18", sheet: 0, x: 0, y: 0, w: 5, h: 5 }, { id: "2", mat: "Stejar", sheet: 1, x: 0, y: 0, w: 5, h: 5 }, null, 5, { mat: "Alb 18", x: -1, y: 0, w: 5, h: 5 }, { mat: "", x: 0, y: 0, w: 5, h: 5 }] };
  assert.strictEqual(D.list(p).length, 2);
  assert.deepStrictEqual(D.forMat(D.list(p), "alb 18").map(d => d.id), ["1"]);
  assert.deepStrictEqual(D.forMat(null, "x"), []);
});
test("remove: scoate zona; lista goală dispare de pe proiect (proiect curat)", () => {
  const p = {}; D.add(p, { mat: "A", x: 0, y: 0, w: 5, h: 5 }, "d1", 100, 100); D.add(p, { mat: "A", x: 10, y: 10, w: 5, h: 5 }, "d2", 100, 100);
  assert.strictEqual(D.remove(p, "d1"), true); assert.strictEqual(p.defects.length, 1);
  assert.strictEqual(D.remove(p, "nu"), false);
  assert.strictEqual(D.remove(p, "d2"), true); assert.ok(!("defects" in p));
});
test("MAX: nu se adaugă peste limită", () => {
  const p = {}; for (let i = 0; i < D.MAX; i++) assert.ok(D.add(p, { mat: "A", x: 0, y: 0, w: 5, h: 5 }, "d" + i, 100, 100).ok);
  assert.strictEqual(D.add(p, { mat: "A", x: 0, y: 0, w: 5, h: 5 }, "z", 100, 100).error, "max");
});
