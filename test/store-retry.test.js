/* D-236 — IndexedDB nu rămâne „rotundă” pentru toată sesiunea (app/ebanist-store.js).
 *
 *   cd test && node --test store-retry.test.js
 *
 * Înainte: trei timeout-uri la deschidere (sau orice eroare de deschidere) puneau `broken = true` până la
 * reîncărcare, iar salvarea durevolă înceta în tăcere. Acum: după RETRY_MS prima operație reîncearcă;
 * numai lipsa totală a IndexedDB e definitivă. Disc plin (QuotaExceededError) se distinge de „lent”.
 */
const { test, describe } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("fs"), vm = require("vm"), path = require("path");

const SRC = fs.readFileSync(path.join(__dirname, "..", "app", "ebanist-store.js"), "utf8");
function load(idb) {
  const g = { indexedDB: idb, setTimeout, clearTimeout, Promise, Date, navigator: {} };   // setTimeout/Date: cele (eventual simulate) ale testului
  g.window = g; g.self = g;
  vm.runInNewContext(SRC, g, { filename: "ebanist-store.js" });
  return g.EBStore;
}
/* un IndexedDB de jucărie: `mode` decide dacă open() răspunde, tace sau cade */
function fakeIdb(ctl) {
  const kv = {};
  const db = {
    objectStoreNames: { contains: () => true }, onversionchange: null, close() {},
    transaction() {
      const t = { oncomplete: null, onabort: null, onerror: null, error: null };
      t.objectStore = () => ({
        put(v, k) { const rq = { result: k }; if (ctl.putError) { queueMicrotask(() => { t.error = ctl.putError; t.onabort && t.onabort(); }); } else { kv[k] = v; queueMicrotask(() => t.oncomplete && t.oncomplete()); } return rq; },
        get(k) { const rq = { result: kv[k] }; queueMicrotask(() => t.oncomplete && t.oncomplete()); return rq; },
        delete() { return {}; }, getAll() { return { result: [] }; }
      });
      return t;
    }
  };
  return { opens: 0, open() {
    ctl.opens = (ctl.opens || 0) + 1;
    const rq = {};
    if (ctl.mode === "silent") return rq;
    queueMicrotask(() => { if (ctl.mode === "fail") { rq.error = new Error("boom"); rq.onerror && rq.onerror(); } else { rq.result = db; rq.onsuccess && rq.onsuccess(); } });
    return rq;
  } };
}

describe("EBStore: redeschiderea după o cădere", () => {
  test("trei timeout-uri → rotundă; după 30 s prima operație reîncearcă și reușește", async (t) => {
    t.mock.timers.enable({ apis: ["setTimeout", "Date"] });
    const ctl = { mode: "silent" };
    const store = load(fakeIdb(ctl));
    for (let i = 0; i < 3; i++) { const p = store.get("x").catch(e => e); t.mock.timers.tick(4000); const e = await p; assert.match(String(e.message), /idb-timeout/); }
    assert.equal(store.available(), false, "după a treia încercare e declarată rotundă");
    await assert.rejects(store.get("x"), /idb-unavailable/);
    ctl.mode = "ok";                                   // telefonul și-a revenit
    t.mock.timers.tick(10000);
    await assert.rejects(store.get("x"), /idb-unavailable/);   // încă în pauză
    t.mock.timers.tick(21000);
    const p = store.set("k", { a: 1 });
    t.mock.timers.tick(5);
    await p;
    assert.equal(store.available(), true, "a repornit");
  });
  test("o eroare de deschidere (nu timeout) se reîncearcă tot după pauză", async (t) => {
    t.mock.timers.enable({ apis: ["setTimeout", "Date"] });
    const ctl = { mode: "fail" };
    const store = load(fakeIdb(ctl));
    const p1 = store.get("x").catch(e => e); t.mock.timers.tick(5); await p1;
    assert.equal(store.available(), false);
    ctl.mode = "ok"; t.mock.timers.tick(31000);
    const p2 = store.get("x"); t.mock.timers.tick(5); await p2;
    assert.equal(store.available(), true);
  });
  test("lipsa totală a IndexedDB e definitivă: nu se reîncearcă", async (t) => {
    t.mock.timers.enable({ apis: ["setTimeout", "Date"] });
    const store = load(null);
    await assert.rejects(store.get("x"), /no-indexeddb/);
    t.mock.timers.tick(10 * 60 * 1000);
    await assert.rejects(store.get("x"), /idb-unavailable/);
    assert.equal(store.available(), false);
  });
});

describe("EBStore.isQuota", () => {
  const store = load(null);
  test("disc plin se recunoaște, o eroare oarecare nu", () => {
    assert.equal(store.isQuota({ name: "QuotaExceededError" }), true);
    assert.equal(store.isQuota({ code: 22 }), true);
    assert.equal(store.isQuota(new Error("idb-timeout")), false);
    assert.equal(store.isQuota(null), false);
  });
  test("eroarea de tranzacție ajunge neschimbată la apelant", async () => {
    const ctl = { mode: "ok", putError: { name: "QuotaExceededError" } };
    const s = load(fakeIdb(ctl));
    await assert.rejects(s.set("state", {}), e => s.isQuota(e));
  });
});

describe("index.html: salvarea durevolă reîncearcă", () => {
  const HTML = fs.readFileSync(path.join(__dirname, "..", "app", "index.html"), "utf8");
  test("idbFlush reprogramează după un eșec care nu e disc plin", () => {
    const i = HTML.indexOf("function idbFlush(){");
    const body = HTML.slice(i, i + 900);
    assert.match(body, /EBStore\.isQuota\(e\)/);
    assert.match(body, /\[2000,5000,15000\]\[idbFails\+\+\]/);
    assert.match(body, /idbFails=0/);
  });
});
