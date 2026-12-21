/* Cererea de recenzie: decizia „e momentul?" (app/ebanist-review.js).
 *
 *   cd test && node --test review.test.js
 */
const { test, describe } = require("node:test");
const assert = require("node:assert");
const fs = require("fs");
const path = require("path");

const SRC = fs.readFileSync(path.join(__dirname, "..", "app", "ebanist-review.js"), "utf8");
const R = new Function("globalThis", SRC.replace(/\}\)\(typeof globalThis[^\n]*\n?$/, "})(globalThis);\n") + "\nreturn globalThis.EBReview;")({});

const DAY = 864e5, T0 = Date.parse("2026-11-01T10:00:00Z");
const OK = { can: true, paywall: false, busy: false, hidden: false };
const ripe = (o = {}) => Object.assign({ first: T0, sessions: 1, good: 2, lastAsk: 0, asks: 0 }, o);
const MIN = 6e4, atMin = (m) => T0 + m * MIN;
const at = (days) => T0 + days * DAY;

describe("when: toate condițiile deodată", () => {
  test("starea coaptă, la 30 de minute → da (D-258)", () => assert.deepStrictEqual(R.due(ripe(), atMin(30), OK), { ok: true, why: "" }));
  test("fără punte nativă (web, iOS, .aab vechi) → niciodată", () =>
    assert.strictEqual(R.due(ripe(), at(30), { ...OK, can: false }).why, "no-bridge"));
  test("prea tânăr: 29 de minute", () => assert.strictEqual(R.due(ripe(), atMin(29), OK).why, "young"));
  test("fără nicio sesiune numărată", () => assert.strictEqual(R.due(ripe({ sessions: 0 }), at(8), OK).why, "sessions"));
  test("un singur moment bun nu ajunge", () => assert.strictEqual(R.due(ripe({ good: 1 }), at(8), OK).why, "good"));
  test("a văzut ecranul Pro în sesiune → nu cerem", () => assert.strictEqual(R.due(ripe(), at(8), { ...OK, paywall: true }).why, "paywall"));
  test("foaie deschisă sau aplicație în fundal → nu cerem", () => {
    assert.strictEqual(R.due(ripe(), at(8), { ...OK, busy: true }).why, "busy");
    assert.strictEqual(R.due(ripe(), at(8), { ...OK, hidden: true }).why, "busy");
  });
  test("a doua cerere: nu înainte de 30 de zile", () => {
    const s = ripe({ lastAsk: at(8), asks: 1 });
    assert.strictEqual(R.due(s, at(8 + 29), OK).why, "gap");
    assert.strictEqual(R.due(s, at(8 + 30), OK).ok, true);
  });
  test("cel mult 5 cereri în viață", () => assert.strictEqual(R.due(ripe({ asks: 5, lastAsk: at(1) }), at(400), OK).why, "max"));
  test("stare goală sau stricată → nu cerem, nu aruncă", () => {
    for (const bad of [null, undefined, "x", 5, {}, { first: "abc", sessions: -4, good: NaN }])
      assert.strictEqual(R.due(bad, at(400), OK).ok, false);
  });
});

describe("numărătoare", () => {
  test("prima sesiune fixează începutul, următoarele nu-l mută", () => {
    let s = R.session(null, T0);
    s = R.session(s, at(3));
    assert.strictEqual(s.first, T0); assert.strictEqual(s.sessions, 2);
  });
  test("good crește cu 1", () => assert.strictEqual(R.good(ripe({ good: 1 })).good, 2));
  test("după o cerere: good de la zero, asks +1, lastAsk setat", () => {
    const s = R.asked(ripe(), at(9));
    assert.deepStrictEqual(s, { first: T0, sessions: 1, good: 0, lastAsk: at(9), asks: 1 });
    assert.strictEqual(R.due(s, at(9 + 91), OK).why, "good");
  });
  test("traseu complet: 2 momente bune pe zi → cereri rare, nu în fiecare zi", () => {
    let s = null, asks = 0;
    for (let day = 0; day <= 200; day++) {
      s = R.session(s, at(day));
      s = R.good(R.good(s));
      if (R.due(s, at(day), OK).ok) { s = R.asked(s, at(day)); asks++; }
    }
    assert.ok(asks >= 1 && asks <= 5, "cereri: " + asks);
  });
});

describe("persistență", () => {
  test("load/save prin localStorage, cu zgomot tolerat", () => {
    const store = {};
    const g = { localStorage: { getItem: k => store[k] ?? null, setItem: (k, v) => { store[k] = v; } } };
    const L = new Function("globalThis", SRC.replace(/\}\)\(typeof globalThis[^\n]*\n?$/, "})(globalThis);\n") + "\nreturn globalThis.EBReview;")(g);
    assert.deepStrictEqual(L.load(), { first: 0, sessions: 0, good: 0, lastAsk: 0, asks: 0 });
    L.save({ first: T0, sessions: 2, good: 1, lastAsk: 0, asks: 0 });
    assert.strictEqual(L.load().sessions, 2);
    store[L.KEY] = "{nu json";
    assert.strictEqual(L.load().sessions, 0);
  });
  test("cheia e separată de proiecte (tagliapro)", () => assert.strictEqual(R.KEY, "ebanist_review"));
});

describe("butonul manual «Evaluează Ebanist în Google Play» (D-181, 5.100.0)", () => {
  const fs = require("fs"), path = require("path");
  const SRC = fs.readFileSync(path.join(__dirname, "..", "app", "index.html"), "utf8");
  test("stă în „App e aspetto”, lângă „Sugerează o funcție”, nu ascuns în Abonament", () => {
    const iApp = SRC.indexOf('id="sgApp"'), iPro = SRC.indexOf('id="sgPro"'), iData = SRC.indexOf('id="sgData"');
    const iBtn = SRC.indexOf('id="btnRate"');
    assert.ok(iBtn > iApp, "după începutul grupului App");
    assert.ok(!(iBtn > iPro && iBtn < iData), "nu în grupul Abonament");
    assert.equal((SRC.match(/id="btnRate"/g) || []).length, 1);
  });
  test("apare numai în aplicația Android care are rateStore", () => {
    assert.match(SRC, /\$\("btnRate"\)\.style\.display=\(rvCan\(\)&&typeof EbanistAndroid\.rateStore==="function"\)\?"flex":"none"/);
  });
  test("apăsarea se măsoară (rv_btn) și deschide pagina din Play", () => {
    assert.match(SRC, /\$\("btnRate"\)\.addEventListener\("click",\(\)=>\{ try\{ EBFunnel\.send\("rv_btn"\); \}catch\(e\)\{\} try\{ EbanistAndroid\.rateStore\(\); \}catch\(e\)\{\} \}\);/);
  });
  test("textul spune unde se evaluează, în toate cele 7 limbi", () => {
    for (const l of ["it", "ro", "en", "fr", "de", "pl", "es"]) assert.match(SRC, new RegExp("I18N\\." + l + ",\\{rateApp:\"[^\"]*(Google Play)[^\"]*\"\\}"), l);
  });
});

describe("cartea de invitație după un proiect terminat (D-259, 5.163.2)", () => {
  const SRC = fs.readFileSync(path.join(__dirname, "..", "app", "index.html"), "utf8");
  test("rvAsk arată cartea, nu mai cheamă direct dialogul Google", () => {
    const a = SRC.indexOf("function rvAsk()"), b = SRC.indexOf("function rvCard()");
    assert.ok(a > 0 && b > a);
    const body = SRC.slice(a, b);
    assert.match(body, /rvCard\(\);/); assert.doesNotMatch(body, /requestReview/);
  });
  test("«Evaluează» deschide pagina din Play și se măsoară (rv_yes); «Nu acum» doar închide", () => {
    assert.match(SRC, /EBFunnel\.send\("rv_yes"\)/);
    assert.match(SRC, /EbanistAndroid\.rateStore\(\); else EbanistAndroid\.requestReview\(\)/);
  });
  test("fără filtrare după părere și fără recompensă: textul nu întreabă «îți place»", () => {
    for (const l of ["it", "ro", "en", "fr", "de", "pl", "es"]) {
      const m = SRC.match(new RegExp("Object\\.assign\\(I18N\\." + l + ",\\{rvCardT:\"[^\"]+\",rvCardB:\"([^\"]+)\",rvCardY:\"[^\"]+\",rvCardN:\"[^\"]+\"\\}\\)"));
      assert.ok(m, l);
      assert.doesNotMatch(m[1], /\?|gratis|free|premiu|gratuit/i, l);
    }
  });
  test("rv_yes e în lista clientului și a serverului", () => {
    for (const f of ["app/ebanist-funnel.js", "netlify/functions/_funnel.js"])
      assert.match(fs.readFileSync(path.join(__dirname, "..", f), "utf8"), /"rv_btn", "rv_yes"\]/, f);
  });
});
