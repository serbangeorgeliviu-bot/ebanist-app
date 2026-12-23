/* Mulțumirea pentru cine plătește (D-283): app/ebanist-thanks.js
   Rulează: node --test thanks.test.js */
const test = require("node:test");
const assert = require("node:assert");
const fs = require("fs");
const path = require("path");
const read = f => fs.readFileSync(path.join(__dirname, "..", f), "utf8");
const T = new Function(read("app/ebanist-thanks.js") + "\nreturn globalThis.EBThanks;")();
const L7 = ["en", "ro", "it", "fr", "de", "pl", "es"];
const day = n => new Date(Date.UTC(2026, 11, 23) + n * 864e5).toISOString();
const sub = (exp, key) => ({ kind: "stripe", key: key || "sub_1AbCdEfGhIjKlMn", plan: "monthly", expiresAt: exp });

test("aceleași chei, nimic gol, în cele 7 limbi", () => {
  assert.deepStrictEqual(T.LANGS, L7);
  for (const l of L7) {
    assert.deepStrictEqual(Object.keys(T.UI[l]), Object.keys(T.UI.en), l);
    assert.strictEqual(T.UI[l].items.length, T.UI.en.items.length, l);
    for (const [k, v] of Object.entries(T.UI[l])) for (const s of [].concat(v)) assert.ok(s.trim(), l + "." + k);
    assert.doesNotMatch(T.html(l), /undefined|stripe|https?:/i, l + ": niciun link de plată");
  }
});
test("numai cine plătește: nu codurile oferite, nu cine n-are Pro", () => {
  assert.strictEqual(T.due(null, null, false), null);
  assert.strictEqual(T.due(sub(day(30)), null, false), null);
  assert.strictEqual(T.due({ kind: "stripe", key: "comp_" + "A".repeat(24) }, null, true), null);
  assert.strictEqual(T.due({ kind: "stripe", key: "ent_" + "A".repeat(24), plan: "enterprise" }, null, true), null);
  assert.strictEqual(T.due({ kind: "play", key: "tok-1" }, null, true), "first");
  assert.strictEqual(T.due({ kind: "stripe", key: "cs_live_abcdefghij", expiresAt: null }, null, true), "first");
});
test("o singură dată, apoi numai la reînnoire", () => {
  const st = T.mark(sub(day(30)));
  assert.strictEqual(T.due(sub(day(30)), st, true), null);
  assert.strictEqual(T.due(sub(day(33)), st, true), null, "o amânare de câteva zile nu e reînnoire");
  assert.strictEqual(T.due(sub(day(58)), st, true), "again", "luna cea mai scurtă");
  assert.strictEqual(T.due(sub(day(30), "sub_1AltAbonament99"), st, true), "again");
  const f = { kind: "play", key: "tok-1" };
  assert.strictEqual(T.due(f, T.mark(f), true), null);
});
test("nu se ține minte codul întreg", () => {
  assert.strictEqual(T.mark(sub(day(30))).id.length, 8);
});
test("legat în aplicație și în cache-ul offline", () => {
  assert.match(read("app/index.html"), /<script src="\.\/ebanist-thanks\.js">/);
  assert.match(read("app/sw.js"), /"\.\/ebanist-thanks\.js"/);
});
