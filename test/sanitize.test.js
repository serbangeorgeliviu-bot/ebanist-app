/* D-236 — igienizarea datelor care intră din afară (app/ebanist-sanitize.js).
 *
 *   cd test && node --test sanitize.test.js
 *
 * Un proiect poate veni dintr-un JSON primit de la altcineva, dintr-un backup sau de pe server
 * (proiect partajat: un editor scrie în JSON-ul tău). Testul are trei părți: ce trebuie respins,
 * ce NU are voie să se schimbe (date reale) și că punctele de intrare din index.html chiar o apelează.
 */
const { test, describe } = require("node:test");
const assert = require("node:assert");
const fs = require("fs");
const path = require("path");

const APP = path.join(__dirname, "..", "app");
const SRC = fs.readFileSync(path.join(APP, "ebanist-sanitize.js"), "utf8");
const G = {};
const SAN = new Function("globalThis", SRC.replace(/\}\)\(typeof window[^\n]*\n?$/, "})(globalThis);\n") + "\nreturn globalThis.EBSanitize;")(G);
const HTML = fs.readFileSync(path.join(APP, "index.html"), "utf8");

const PNG = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==";
const base = () => ({ id: "p1", name: "Test", client: "C", pieces: [{ id: "a", modulo: "M", elemento: "Fianco", lung: 2000, larg: 400, pz: 2, bordo: "1L", materiale: "Alb 18" }] });

describe("textul care poate deschide un tag sau ieși dintr-un atribut e neutralizat", () => {
  const evil = ["<img src=x onerror=alert(1)>", "</script><script>alert(1)</script>", "x\" onfocus=\"alert(1)\" autofocus=\"", "x\"/onfocus=alert(1)", "'onmouseover='alert(1)", "javascript:alert(1)", "<svg/onload=alert(1)>"];
  for (const e of evil) {
    test("neutralizat: " + e, () => {
      const out = SAN.neutral(e);
      assert.ok(!/[<>"'`]/.test(out), out);
      assert.ok(!/javascript:/i.test(out), out);
    });
  }
  const fine = ["Ø<10", "a < b", "h<2000 și l>500", "Fianco 18 mm ≠ Bianco 19 mm", "ușă 18\" x 40", "L=1000, H=2200", "R&D / M&M", "date:2026-12-17"];
  for (const f of fine) test("nu se atinge: " + f, () => assert.strictEqual(SAN.neutral(f), f));
});

describe("proiect importat dintr-un fișier", () => {
  test("o cotă care e marcaj nu intră: rândul se omite, nu se „repară”", () => {
    const p = base(); p.pieces.push({ id: "b", elemento: "x", lung: "<img src=x onerror=alert(1)>", larg: 10, pz: 1 });
    const r = SAN.project(p);
    assert.strictEqual(r.value.pieces.length, 1);
    assert.strictEqual(r.dropped, 1);
  });
  test("cotele-text numerice devin numere, textul rămâne text", () => {
    const p = base(); p.pieces[0].lung = "2000"; p.pieces[0].pz = "2"; p.pieces[0].elemento = 7;
    const q = SAN.project(p).value.pieces[0];
    assert.strictEqual(q.lung, 2000); assert.strictEqual(q.pz, 2); assert.strictEqual(q.elemento, "7");
  });
  test("semnătura unei oferte e data:image sau nimic", () => {
    const p = base(); p.offers = [{ id: "o", client: "X", net: "100", vat: 22, total: 122, iva: 22, sig: "x\" onerror=\"alert(1)", mods: [] }];
    assert.strictEqual(SAN.project(p).value.offers[0].sig, "");
    p.offers[0].sig = PNG;
    assert.strictEqual(SAN.project(p).value.offers[0].sig, PNG);
    p.offers[0].sig = "data:image/svg+xml;base64,PHN2Zy8+";
    assert.strictEqual(SAN.project(p).value.offers[0].sig, "", "SVG nu e acceptat ca imagine");
    p.offers[0].sig = "https://exemplu.ro/x.png";
    assert.strictEqual(SAN.project(p).value.offers[0].sig, "");
  });
  test("releveul: cotele sunt numere sau null, idurile nu pot ieși din atribut", () => {
    const p = base();
    p.survey = { walls: [{ id: "w\" onfocus=\"alert(1)", len: "3000\" autofocus onfocus=\"alert(1)", angle: "90", bow: null }], heights: ["2500", "x", null], obstacles: [{ id: "o1", type: "presa", wall: "w1", fromCorner: "10", fromFloor: 300, w: 80, h: 80 }], diagonals: [{ id: "d1", a: "1", b: 3, len: "4000" }] };
    const s = SAN.project(p).value.survey;
    assert.strictEqual(s.walls[0].len, null);
    assert.strictEqual(s.walls[0].angle, 90);
    assert.ok(!/"/.test(s.walls[0].id));
    assert.deepStrictEqual(Array.from(s.heights), [2500, null, null]);
    assert.strictEqual(s.obstacles[0].fromCorner, 10);
    assert.strictEqual(s.diagonals[0].a, 1); assert.strictEqual(s.diagonals[0].len, 4000);
  });
  test("pozele din svPhotos: numai imagini", () => {
    const p = base(); p.svPhotos = { a: PNG, b: "javascript:alert(1)", c: "data:text/html;base64,PHNjcmlwdD4=" };
    assert.deepStrictEqual(Object.keys(SAN.project(p).value.svPhotos), ["a"]);
  });
  test("chei de poluare a prototipului: nu trec", () => {
    const o = JSON.parse('{"name":"x","pieces":[],"__proto__":{"polluted":1},"constructor":{"prototype":{"polluted2":1}}}');
    const q = SAN.project(o).value;
    assert.strictEqual(Object.prototype.hasOwnProperty.call(q, "__proto__"), false);
    assert.strictEqual(Object.prototype.hasOwnProperty.call(q, "constructor"), false);
    assert.strictEqual({}.polluted, undefined); assert.strictEqual({}.polluted2, undefined);
  });
  test("ce nu e proiect dă null", () => {
    for (const x of [null, 5, "x", [], {}, { pieces: "nu" }]) assert.strictEqual(SAN.project(x).value, null);
  });
  test("o structură absurd de adâncă nu blochează și nu trece", () => {
    let d = {}; const root = { name: "x", pieces: [], deep: d };
    for (let i = 0; i < 5000; i++) { d.n = {}; d = d.n; }
    assert.doesNotThrow(() => SAN.project(root));
  });
});

describe("setări și backup", () => {
  test("sigla și pozele articolelor proprii: imagini sau nimic", () => {
    const s = SAN.settings({ logo: "x\" onerror=\"alert(1)", photos: { mat: { a: PNG, b: "javascript:x" } }, hwAdd: [{ id: "h1", img: "<svg/onload=1>", price: "12.5" }], coName: "Atelier <b>X</b>" });
    assert.strictEqual(s.logo, "");
    assert.deepStrictEqual(Object.keys(s.photos.mat), ["a"]);
    assert.strictEqual(s.hwAdd[0].img, ""); assert.strictEqual(s.hwAdd[0].price, 12.5);
    assert.ok(!/</.test(s.coName));
    assert.strictEqual(SAN.settings({ logo: PNG }).logo, PNG);
  });
  test("un backup curat trece întreg; unul fără proiecte nu e backup", () => {
    const b = { ebanist_backup: 1, state: { projects: [base()], settings: { kerf: 4 }, stock: [{ id: "s1", mat: "Alb", L: 2800, W: 2070, n: 3 }] }, photos: { a: PNG }, secrets: { v: 1 } };
    const r = SAN.backup(b);
    assert.deepStrictEqual(r.value.state.projects[0], base());
    assert.deepStrictEqual(r.value.state.stock, b.state.stock);
    assert.deepStrictEqual(r.value.photos, { a: PNG });
    assert.deepStrictEqual(r.value.secrets, { v: 1 });
    assert.strictEqual(SAN.backup({ state: {} }), null);
  });
});

describe("datele reale NU se schimbă (nicio rotunjire, nicio cotă mutată)", () => {
  const files = [path.join(__dirname, "..", "Dressing-Toaletta-Noce-Grigio.json")];
  const demo = path.join(APP, "demo");
  if (fs.existsSync(demo)) for (const f of fs.readdirSync(demo)) if (/\.json$/.test(f)) files.push(path.join(demo, f));
  for (const f of files) {
    test(path.basename(f), () => {
      const o = JSON.parse(fs.readFileSync(f, "utf8"));
      const list = o.state && o.state.projects ? o.state.projects : (Array.isArray(o.pieces) ? [o] : (Array.isArray(o.projects) ? o.projects : []));
      if (!list.length) return;
      for (const p of list) {
        const r = SAN.project(p);
        assert.ok(r.value, "nu e proiect");
        assert.strictEqual(r.dropped, 0);
        assert.deepStrictEqual(r.value, JSON.parse(JSON.stringify(p)));
      }
    });
  }
});

describe("punctele de intrare din aplicație chiar o apelează", () => {
  const body = (head) => { const i = HTML.indexOf(head); assert.ok(i >= 0, head); return HTML.slice(i, i + 1600); };
  test("importul unui proiect JSON", () => assert.match(body("function importJson(txt){"), /EBSanitize\.project\(o\)/));
  test("restaurarea oricărui backup (fișier sau copie automată)", () => assert.match(body("function doRestore(o){"), /EBSanitize\.backup\(o\)/));
  test("proiectul adus de pe server (inclusiv partajat)", () => {
    assert.match(body("function takeRemote(local,remote,conflict){"), /EBSanitize\.project\(remote\.data\)/);
    assert.match(body("function applyRemoteProject(data){"), /EBSanitize\.project\(data\)/);
  });
  test("setările de pe server", () => assert.match(HTML, /EBSanitize\.settings\(remote\.data\.settings/));
  test("modulul e încărcat înainte de scriptul mare", () => assert.ok(HTML.indexOf('src="./ebanist-sanitize.js"') > 0 && HTML.indexOf('src="./ebanist-sanitize.js"') < HTML.indexOf("function importJson")));
  test("modulul e în shell-ul offline", () => assert.match(fs.readFileSync(path.join(APP, "sw.js"), "utf8"), /"\.\/ebanist-sanitize\.js"/));
  test("sinkurile de atribut cu date de import trec prin esc()", () => {
    for (const s of ['src="${esc(o.sig)}"', 'src="${esc(S.logo)}"', 'src="${esc(img)}"', 'src="${esc(im.url)}"', '${esc(x.lung)}<i>×</i>${esc(x.larg)}'])
      assert.ok(HTML.includes(s), "lipsește: " + s);
    /* Un selector pentru querySelector nu e un sink HTML (cel mult aruncă o
       eroare de selector), deci liniile cu querySelector nu se numără. */
    const sinks = HTML.split("\n").filter(l => !/querySelector/.test(l)).join("\n");
    assert.ok(!/(data-id|data-del|data-ddel|data-mid)="\$\{[a-z]\.id\}"/.test(sinks), "un id de releveu/material ajunge neescapat într-un atribut");
  });
});

test("D-342: forma unui proiect stricat se repară, iar unul sănătos rămâne neatins", () => {
  const S = SAN;
  for (const j of ["abc", -5, {}, true, null]) {
    const r = S.project({ name: "x", pieces: [{ lung: 1, larg: 1, pz: 1e9 }], defects: j, offers: j, worktops: j, survey: { walls: j, obstacles: j }, layout: { a: null, b: { wall: 1 } },
      configs: { c: null, d: { type: "standard", L: 1e9, tram: 1e9, doors: 1e9, shelves: 3, fronts: 5 } } }).value;
    for (const k of ["defects", "offers", "worktops"]) assert.ok(!(k in r) || Array.isArray(r[k]), k + " " + JSON.stringify(j));
    assert.deepEqual([r.survey.walls, r.survey.obstacles], [[], []]);
    assert.deepEqual(Object.keys(r.layout), ["b"]); assert.deepEqual(Object.keys(r.configs), ["d"]);
    const d = r.configs.d; assert.deepEqual([d.L, d.tram, d.doors, d.shelves, "fronts" in d], [20000, 60, 60, 3, false]);
    assert.equal(r.pieces[0].pz, 9999);
  }
  const dir = require("path").join(__dirname, "../app/demo"), fs = require("fs"); let n = 0;
  const walk = o => { if (!o || typeof o !== "object") return; if (Array.isArray(o.pieces) && o.configs) { n++; const a = JSON.stringify(o); assert.equal(JSON.stringify(S.shape(JSON.parse(a))), a, o.name); return; } Object.values(o).forEach(walk); };
  fs.readdirSync(dir).filter(f => /json$/.test(f)).forEach(f => walk(JSON.parse(fs.readFileSync(dir + "/" + f, "utf8"))));
  assert.ok(n >= 12, "proiecte demo: " + n);
});
test("D-342: tot ce cere pagina la pornire e în pachetul fără internet", () => {
  const fs = require("fs"), path = require("path"), root = path.join(__dirname, ".."), rd = f => fs.readFileSync(path.join(root, f), "utf8");
  const sw = rd("app/sw.js"), html = rd("app/index.html");
  const need = [...html.matchAll(/<script[^>]+src="([^"]+)"/g), ...html.matchAll(/<link href="([^"]+)" rel="stylesheet"/g), ...rd("fonts/fonts.css").matchAll(/url\(([^)]+)\)/g)].map(m => m[1]).filter(u => !/^https?:/.test(u) && !u.includes("?rev="));   // ?rev= = calea de rezervă pentru un motor vechi din cache
  assert.ok(need.length > 50);
  for (const u of need) { assert.ok(sw.includes('"' + u + '"'), u + " lipsește din sw.js"); assert.ok(fs.existsSync(path.join(root, u[0] === "/" ? u : "app/" + u)), u); }
});
