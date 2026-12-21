/* ebanist-auth.js — conectare cu Google / Apple (D-256, pur) */
const test = require("node:test"), assert = require("node:assert"), fs = require("fs"), path = require("path");
const H = new Function(fs.readFileSync(path.join(__dirname, "../app/ebanist-auth.js"), "utf8") + "\nreturn globalThis.EBAuth;")();
const html = fs.readFileSync(path.join(__dirname, "../app/index.html"), "utf8");

test("butonul apare numai pentru furnizorii activați în Supabase", () => {
  assert.deepStrictEqual(H.enabledProviders({ external: { google: true, apple: true, email: true } }), ["google", "apple"]);
  assert.deepStrictEqual(H.enabledProviders({ external: { google: false, apple: true } }), ["apple"]);
  assert.deepStrictEqual(H.enabledProviders({ external: { google: false, apple: false, github: true } }), []);
});
test("răspuns lipsă sau ciudat → niciun buton", () => {
  for (const v of [null, undefined, {}, { external: null }, { external: "x" }, { external: { google: "true", apple: 1 } }, "text", 5])
    assert.deepStrictEqual(H.enabledProviders(v), []);
});
test("ordinea e fixă: Google, apoi Apple", () => {
  assert.deepStrictEqual(H.enabledProviders({ external: { apple: true, google: true } }), ["google", "apple"]);
});
test("întoarcerea: aceeași aplicație, fără query și fără hash", () => {
  assert.strictEqual(H.redirectTo({ origin: "https://ebanist.com", pathname: "/app/", hash: "#access_token=x", search: "?a=1" }), "https://ebanist.com/app/");
  assert.strictEqual(H.redirectTo({ origin: "null", pathname: "/" }), "");
  assert.strictEqual(H.redirectTo(null), "");
});
test("opțiuni OAuth: Google cere alegerea contului, Apple nu; furnizor necunoscut → null", () => {
  const loc = { origin: "https://ebanist.com", pathname: "/app/" };
  const g = H.oauthOptions("google", loc), a = H.oauthOptions("apple", loc);
  assert.strictEqual(g.redirectTo, "https://ebanist.com/app/");
  assert.strictEqual(g.skipBrowserRedirect, true);
  assert.deepStrictEqual(g.queryParams, { prompt: "select_account" });
  assert.strictEqual(a.queryParams, undefined);
  assert.strictEqual(H.oauthOptions("github", loc), null);
  assert.strictEqual(H.oauthOptions("__proto__", loc), null);
});
test("adresa privată Apple se recunoaște", () => {
  assert.strictEqual(H.isRelayEmail("abc123@privaterelay.appleid.com"), true);
  assert.strictEqual(H.isRelayEmail(" X@PrivateRelay.AppleID.com "), true);
  assert.strictEqual(H.isRelayEmail("ion@gmail.com"), false);
  assert.strictEqual(H.isRelayEmail(null), false);
});
test("textele: aceleași chei în toate cele 7 limbi, modulul e în foaie și în service worker", () => {
  for (const L of ["it", "ro", "en", "fr", "de", "pl", "es"]) {
    const m = html.match(new RegExp("Object\\.assign\\(AUTH_I18N\\." + L + ",\\{acctGoogle:\"([^\"]+)\",acctApple:\"([^\"]+)\",acctOr:\"([^\"]+)\",acctOAuthFail:\"([^\"]+)\",acctRelay:\"([^\"]+)\"\\}\\)"));
    assert.ok(m, "chei lipsă la " + L);
  }
  assert.ok(html.includes('<script src="./ebanist-auth.js"></script>'));
  assert.ok(fs.readFileSync(path.join(__dirname, "../app/sw.js"), "utf8").includes('"./ebanist-auth.js"'));
});
