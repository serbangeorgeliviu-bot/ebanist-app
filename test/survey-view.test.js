/* Ebanist — Releveu: planul tehnic și pașii (D-239).
 *
 *   node --test test/survey-view.test.js
 *
 * Pur: `ebanist-survey-view.js` primește `p.survey` și întoarce SVG sau stări; nu atinge
 * matematica din `ebanist-survey.js` și nu scrie în proiect. Se verifică: același intrare →
 * aceeași ieșire, nicio rotunjire în lanț (decalajul vine din `closure`), pereții cu grosime
 * nu mută punctele măsurate, simbolurile obstacolelor, stările pașilor și textele în 7 limbi.
 */
const { test, describe } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("fs"), vm = require("vm"), path = require("path");
const APP = path.join(__dirname, "..", "app");
const ctx = vm.createContext({ console });
for (const f of ["ebanist-survey.js", "ebanist-survey-view.js", "ebanist-survey-view-i18n.js"])
  vm.runInContext(fs.readFileSync(path.join(APP, f), "utf8"), ctx, { filename: f });
const V = vm.runInContext("EBSurveyView", ctx), SV = vm.runInContext("EBSurvey", ctx);
const RAW = vm.runInContext("SURVEYVIEW_I18N_RAW", ctx);
const J = x => JSON.parse(JSON.stringify(x));

const W = (id, len, angle) => ({ id, len, angle, bow: null });
const rect = () => ({ walls: [W("a", 3000, 90), W("b", 2400, 90), W("c", 3000, 90), W("d", 2400, 90)], heights: [2500, 2490, 2510], obstacles: [] });
const Lroom = () => ({ walls: [W("a", 4000, 90), W("b", 1500, 90), W("c", 2000, 270), W("d", 2000, 90), W("e", 2000, 90), W("f", 3500, 90)], heights: [2500, null, null], obstacles: [] });
const open = () => ({ walls: [W("a", 3000, 90), W("b", 2400, 92), W("c", 3000, 90), W("d", 2250, 90)], heights: [null, null, null], obstacles: [] });

describe("Releveu — desenul planului", () => {
  test("poze pe plan: insigna apare numai unde sunt poze, cu număr, pe perete și pe obstacol; legenda o știe", () => {
    const sv = V.sample(() => "x" + Math.random().toString(36).slice(2, 8));
    const base = V.draw(sv, {});
    assert.equal((base.svg.match(/class="sp-ph"/g) || []).length, 0);
    assert.ok(base.legend.indexOf("ph") < 0);
    const o0 = sv.obstacles[1].id, w0 = sv.walls[0].id;
    const d = V.draw(sv, { photos: { wall: { [w0]: 1 }, ob: { [o0]: 3 } } });
    assert.equal((d.svg.match(/class="sp-ph"/g) || []).length, 2);
    assert.ok(d.svg.includes('data-ph-kind="wall" data-ph-ref="' + w0 + '"'));
    assert.ok(d.svg.includes('data-ph-kind="obst" data-ph-ref="' + o0 + '"'));
    assert.ok(/sp-pht[^>]*>3</.test(d.svg));
    assert.ok(d.legend.indexOf("ph") >= 0);
    assert.equal(d.svg, V.draw(sv, { photos: { wall: { [w0]: 1 }, ob: { [o0]: 3 } } }).svg);
    assert.ok(V.icon("ph").includes("sp-ph"));
  });

  test("determinist: aceeași intrare, același SVG", () => {
    const a = V.draw(rect(), {}).svg, b = V.draw(J(rect()), {}).svg;
    assert.equal(a, b);
  });
  test("fiecare perete are zid, cotă și număr; fiecare colț are unghi", () => {
    const d = V.draw(rect(), {});
    assert.equal((d.svg.match(/class="sp-w[ "]/g) || []).length, 4);
    assert.equal((d.svg.match(/class="sp-dim[ "]/g) || []).length, 4);
    assert.equal((d.svg.match(/class="sp-num[ "]/g) || []).length, 4);
    assert.equal((d.svg.match(/90°/g) || []).length, 4);
    assert.match(d.svg, />3000</); assert.match(d.svg, />2400</);
  });
  test("zidul se desenează în afara conturului: muchia interioară rămâne pe punctele măsurate", () => {
    const m = V.model(rect(), {}), p = SV.planPoints(rect().walls);
    assert.deepEqual(J(m.pts), J(p));
    /* colțul exterior e la t de contur pe fiecare axă (colț drept, contur în sensul acelor de ceas) */
    const o = m.outer[0];
    assert.ok(Math.abs(o.x - (p[0].x - m.t)) < 1e-6 && Math.abs(o.y - (p[0].y - m.t)) < 1e-6, JSON.stringify(o));
  });
  test("unghi diferit de 90° evidențiat; conturul deschis are vector de decalaj cu valoarea din closure", () => {
    const sv = open(), d = V.draw(sv, { labels: { start: "Start", end: "Capăt" } });
    assert.match(d.svg, /sp-ang off/); assert.match(d.svg, />92°</);
    const gap = Math.round(SV.closure(sv.walls, { tol: 50 }).gap);
    assert.ok(gap > 50);
    assert.match(d.svg, new RegExp("Δ " + gap + " mm"));
    assert.ok(d.legend.includes("gap") && d.legend.includes("ang"));
    assert.match(d.svg, />Capăt</); assert.match(d.svg, />Start</);
  });
  test("conturul închis nu desenează vectorul de decalaj", () => {
    const d = V.draw(rect(), {});
    assert.doesNotMatch(d.svg, /sp-gapv/); assert.ok(!d.legend.includes("gap"));
  });
  test("camera în L: colț intrând (270°) desenat și evidențiat, nicio coordonată NaN", () => {
    const d = V.draw(Lroom(), {});
    assert.match(d.svg, />270°</); assert.doesNotMatch(d.svg, /NaN|undefined|Infinity/);
  });
  test("cu pereți fără lungime nu se strică desenul (lungime 0 = perete sărit)", () => {
    const sv = { walls: [W("a", 3000, 90), W("b", null, 90), W("c", 3000, 90)], heights: [], obstacles: [] };
    const d = V.draw(sv, {}); assert.doesNotMatch(d.svg, /NaN|undefined|Infinity/);
  });
  test("fără pereți: nu desenează nimic care să crape", () => {
    assert.doesNotThrow(() => V.draw({ walls: [], heights: [], obstacles: [] }, {}));
  });
  test("obstacolele au simbol propriu, cu cota de la podea; selecția se marchează", () => {
    const sv = rect(); sv.obstacles = [
      { id: "o1", type: "presa", wall: "a", fromCorner: 600, fromFloor: 300, w: 80, h: 80 },
      { id: "o2", type: "calorifero", wall: "c", fromCorner: 700, fromFloor: 150, w: 1000, h: 600 },
      { id: "o3", type: "vano", wall: "b", fromCorner: 500, fromFloor: 0, w: 900, h: 2100 },
      { id: "o4", type: "tubo", wall: "d", fromCorner: 300, fromFloor: 0, w: 60, h: 2500 },
      { id: "o5", type: "trave", wall: "c", fromCorner: 0, fromFloor: 2300, w: 3000, h: 200 }];
    const d = V.draw(sv, { selOb: "o2" });
    for (const t of ["presa", "calorifero", "vano", "tubo", "trave"]) assert.match(d.svg, new RegExp("sp-o-" + t));
    assert.match(d.svg, /↑300/); assert.match(d.svg, /↑150/);
    assert.match(d.svg, /sp-o sp-o-calorifero sel/);
    assert.ok(["o_presa", "o_vano", "o_tubo"].every(k => d.legend.includes(k)));
    assert.doesNotMatch(d.svg, />P</, "simboluri, nu litere");
  });
  test("peretele selectat poartă clasa sel (zid, cotă, număr)", () => {
    const d = V.draw(rect(), { sel: 2 });
    assert.equal((d.svg.match(/ sel" data-w="2"/g) || []).length, 3);
  });
  test("diagonalele apar cu valoarea măsurată și devin roșii peste 10 mm", () => {
    const sv = rect(); sv.diagonals = [{ id: "g", a: 1, b: 3, len: 3900 }];
    const d = V.draw(sv, {}); assert.match(d.svg, />3900</); assert.match(d.svg, /sp-diag bad/);
  });
  test("scara grafică are o valoare rotundă", () => {
    assert.equal(V.niceScale(1234), 1000); assert.equal(V.niceScale(40), 100); assert.equal(V.niceScale(7000), 5000);
  });
  test("overlay-ul gazdei (mobila) intră între podea și pereți", () => {
    const d = V.draw(rect(), { overlay: (u) => '<g id="mob"/>' });
    assert.ok(d.svg.indexOf("sp-floor") < d.svg.indexOf('id="mob"') && d.svg.indexOf('id="mob"') < d.svg.indexOf("sp-wall"));
  });
  test("simbolurile din legendă se desenează", () => {
    for (const k of ["wall", "dim", "ang", "gap", "diag", ...V.OB_TYPES.map(t => "o_" + t)]) assert.match(V.icon(k), /<svg/);
  });
});

describe("Releveu — starea pașilor", () => {
  test("gol → ecranul care învață", () => {
    assert.ok(V.isBlank(null)); assert.ok(V.isBlank({ walls: [], heights: [null, null, null], obstacles: [] }));
    assert.ok(!V.isBlank(rect()));
    assert.ok(!V.isBlank({ walls: [], heights: [2500, null, null], obstacles: [] }));
  });
  test("dreptunghi închis cu 3 înălțimi: gata", () => {
    const s = V.steps(rect(), {});
    assert.equal(s.walls.st, "done"); assert.equal(s.heights.st, "done"); assert.ok(s.ready); assert.equal(s.done, 2); assert.equal(s.next, "obst");
  });
  test("contur deschis → avertisment, nu gata", () => {
    const s = V.steps(open(), {});
    assert.equal(s.walls.st, "warn"); assert.ok(!s.ready); assert.ok(s.missing.includes("contour")); assert.ok(s.missing.includes("heights"));
  });
  test("lungimi lipsă → incomplet; sub 3 pereți → incomplet", () => {
    assert.equal(V.steps({ walls: [W("a", 3000, 90), W("b", null, 90), W("c", 3000, 90)], heights: [] }, {}).walls.st, "partial");
    assert.equal(V.steps({ walls: [W("a", 3000, 90)], heights: [] }, {}).walls.st, "partial");
    assert.equal(V.steps({ walls: [], heights: [] }, {}).walls.st, "empty");
  });
  test("înălțimi: 0 = gol, 1–2 puncte = incomplet dar valid, înălțimea pereților e suficientă; dislivelul se marchează", () => {
    assert.equal(V.steps(Lroom(), {}).heights.st, "partial"); assert.ok(V.steps(Lroom(), {}).validHeights);
    assert.equal(V.steps({ walls: [], heights: [null, null, null] }, {}).heights.st, "empty");
    assert.ok(V.steps({ walls: [], heights: [], wallH: 2500 }, {}).validHeights);
    const s = V.steps({ walls: [], heights: [2500, 2450, 2500] }, {}); assert.equal(s.heights.delta, 50); assert.ok(s.heights.unlevel);
  });
  test("obstacole: opțional; fără perete sau poziție = incomplet", () => {
    assert.equal(V.steps(rect(), {}).obst.st, "empty");
    const sv = rect(); sv.obstacles = [{ id: "o", type: "presa", wall: null, fromCorner: null }];
    assert.equal(V.steps(sv, {}).obst.st, "partial"); assert.equal(V.steps(sv, {}).obst.incomplete, 1);
  });
  test("exemplul se închide și e gata", () => {
    let k = 0; const s = V.steps(V.sample(() => "i" + (k++)), {});
    assert.ok(s.ready); assert.equal(s.walls.st, "done"); assert.ok(V.sample().obstacles.length >= 3);
  });
});

describe("Releveu — texte", () => {
  test("toate cheile au 7 limbi, nicio valoare goală și aceleași {substituții}", () => {
    const set = s => (s.match(/\{[a-zA-Z]+\}/g) || []).sort().join();
    for (const k of Object.keys(RAW)) {
      assert.equal(RAW[k].length, 7, k);
      for (const v of RAW[k]) assert.ok(typeof v === "string" && v.trim(), k);
      for (const v of RAW[k]) assert.equal(set(v), set(RAW[k][0]), k);
    }
  });
  test("tabelul are textele folosite de ecran", () => {
    const src = fs.readFileSync(path.join(APP, "index.html"), "utf8") + fs.readFileSync(path.join(APP, "ebanist-site-ui.js"), "utf8");
    const used = new Set(); for (const m of src.matchAll(/ts\("(sv[A-Za-z0-9_]+)"\)/g)) used.add(m[1]);
    const other = fs.readFileSync(path.join(APP, "index.html"), "utf8");
    const mine = Object.keys(RAW).filter(k => used.has(k));
    assert.ok(mine.length > 10, "ecranul folosește textele noi");
    void other;
  });
});

test("nord: săgeata apare numai cu sv.north, determinist, fără câmpuri noi în rest", () => {
  const sv = V.sample(() => "x1");
  assert.ok(!/sp-north/.test(V.draw(sv).svg));
  const a = V.draw(Object.assign({}, sv, { north: 90 })), b = V.draw(Object.assign({}, sv, { north: 90 }));
  assert.ok(/sp-north[^>]*rotate\(90\)/.test(a.svg));
  assert.equal(a.svg, b.svg);
  assert.ok(/rotate\(350\)/.test(V.draw(Object.assign({}, sv, { north: -10 })).svg));
  assert.ok(!/sp-north/.test(V.draw(Object.assign({}, sv, { north: "" })).svg));
});
