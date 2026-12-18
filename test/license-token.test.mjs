/* Jetonul de licență semnat de server (D-248, faza a): emitere, format, verificare cu WebCrypto
   (exact ce va face clientul), reguli de expirare, ce NU primește jeton. Cheie de test, generată aici. */
import { test, describe, before } from "node:test";
import assert from "node:assert";
import fs from "node:fs";
import vm from "node:vm";
import { generateKeyPairSync, webcrypto } from "node:crypto";
import { issue, expiry, subHash, TOKEN_DAYS, GRACE_DAYS } from "../netlify/functions/_token.js";
import handler from "../netlify/functions/pro.js";

/* fișierul se încarcă ca în browser (global `window`), nu ca modul */
const sandbox = { window: {} };
vm.runInNewContext(fs.readFileSync(new URL("../app/config/license-keys.js", import.meta.url), "utf8"), sandbox);
const KEYS = sandbox.window.EB_LICENSE_KEYS;
const DAY = 864e5;
const NOW = Date.parse("2026-12-18T12:00:00Z");

let pubJwk, env;
before(() => {
  const { publicKey, privateKey } = generateKeyPairSync("ec", { namedCurve: "P-256" });
  const j = publicKey.export({ format: "jwk" });
  pubJwk = { kty: j.kty, crv: j.crv, x: j.x, y: j.y };
  env = { LICENSE_SIGNING_KEY: privateKey.export({ format: "der", type: "pkcs8" }).toString("base64"), LICENSE_KID: "k1" };
});

const b64uToBuf = s => Buffer.from(s, "base64url");
async function verify(token, jwk) {
  const [h, p, s] = token.split(".");
  const key = await webcrypto.subtle.importKey("jwk", jwk, { name: "ECDSA", namedCurve: "P-256" }, false, ["verify"]);
  const ok = await webcrypto.subtle.verify({ name: "ECDSA", hash: "SHA-256" }, key, b64uToBuf(s), Buffer.from(h + "." + p));
  return { ok, head: JSON.parse(b64uToBuf(h)), pay: JSON.parse(b64uToBuf(p)) };
}
const ACTIVE = { ok: true, sub: "sub_1AbCdEfGhIjKlMn", status: "active", plan: "monthly", periodEnd: new Date(NOW + 10 * DAY).toISOString() };

describe("issue()", () => {
  test("semnătura se verifică cu WebCrypto (P1363), antetul și conținutul sunt cele așteptate", async () => {
    const t = issue(ACTIVE, env, NOW);
    const r = await verify(t, pubJwk);
    assert.ok(r.ok);
    assert.deepStrictEqual(r.head, { alg: "ES256", kid: "k1" });
    assert.strictEqual(r.pay.v, 1); assert.strictEqual(r.pay.plan, "monthly"); assert.strictEqual(r.pay.status, "active");
    assert.strictEqual(r.pay.iat, Math.floor(NOW / 1000));
  });
  test("codul NU apare în jeton, doar un hash", () => {
    const t = issue(ACTIVE, env, NOW);
    assert.ok(!Buffer.from(t.split(".")[1], "base64url").toString().includes(ACTIVE.sub));
    assert.strictEqual(subHash(ACTIVE.sub).length, 16);
  });
  test("conținut modificat → semnătura nu se mai verifică", async () => {
    const [h, p, s] = issue(ACTIVE, env, NOW).split(".");
    const pay = JSON.parse(b64uToBuf(p)); pay.plan = "enterprise"; pay.exp += 99999999;
    const forged = h + "." + Buffer.from(JSON.stringify(pay)).toString("base64url") + "." + s;
    assert.strictEqual((await verify(forged, pubJwk)).ok, false);
  });
  test("altă cheie publică → nu se verifică", async () => {
    const other = generateKeyPairSync("ec", { namedCurve: "P-256" }).publicKey.export({ format: "jwk" });
    assert.strictEqual((await verify(issue(ACTIVE, env, NOW), { kty: other.kty, crv: other.crv, x: other.x, y: other.y })).ok, false);
  });
  test("exp = min(iat + 30 zile, periodEnd + 14 zile)", () => {
    assert.strictEqual(expiry(NOW, new Date(NOW + 10 * DAY).toISOString()), NOW + (10 + GRACE_DAYS) * DAY);   // perioada scurtă limitează
    assert.strictEqual(expiry(NOW, new Date(NOW + 90 * DAY).toISOString()), NOW + TOKEN_DAYS * DAY);           // 30 de zile limitează
    assert.strictEqual(expiry(NOW, null), NOW + TOKEN_DAYS * DAY);                                              // comp/ent/Founders
  });
  test("fără jeton: stare ne-activă, eroare, fără sub, fără cheie, cheie stricată, perioadă încheiată de mult", () => {
    assert.strictEqual(issue({ ...ACTIVE, status: "expired" }, env, NOW), null);
    assert.strictEqual(issue({ ...ACTIVE, status: "inactive" }, env, NOW), null);
    assert.strictEqual(issue({ ok: false, error: "x" }, env, NOW), null);
    assert.strictEqual(issue({ ...ACTIVE, sub: "" }, env, NOW), null);
    assert.strictEqual(issue(ACTIVE, {}, NOW), null);
    assert.strictEqual(issue(ACTIVE, { LICENSE_SIGNING_KEY: "nu-e-o-cheie" }, NOW), null);
    assert.strictEqual(issue({ ...ACTIVE, periodEnd: new Date(NOW - 30 * DAY).toISOString() }, env, NOW), null);
  });
  test("kid din LICENSE_KID; implicit k1", async () => {
    const t = issue(ACTIVE, { ...env, LICENSE_KID: "k2" }, NOW);
    assert.strictEqual((await verify(t, pubJwk)).head.kid, "k2");
    const d = { ...env }; delete d.LICENSE_KID;
    assert.strictEqual((await verify(issue(ACTIVE, d, NOW), pubJwk)).head.kid, "k1");
  });
});

describe("cheile publice din app/config/license-keys.js", () => {
  test("k1 există și e o cheie P-256 validă, fără parte privată", async () => {
    assert.ok(KEYS.k1);
    assert.strictEqual(KEYS.k1.d, undefined);
    await webcrypto.subtle.importKey("jwk", KEYS.k1, { name: "ECDSA", namedCurve: "P-256" }, false, ["verify"]);
  });
});

describe("/api/pro emite jetonul", () => {
  const call = body => handler(new Request("https://ebanist.com/api/pro", { method: "POST", body: JSON.stringify(body) }));
  const stripe = status => { globalThis.fetch = async () => new Response(JSON.stringify({ id: "sub_1AbCdEfGhIjKlMn", status,
    items: { data: [{ current_period_end: Math.floor((Date.now() + 20 * DAY) / 1000), price: { lookup_key: "ebanist_pro_monthly" } }] } }), { status: 200 }); };
  const COMP = "comp_" + "a".repeat(24);

  test("abonament activ + cheie → câmpul token, verificabil; restul răspunsului neschimbat", async () => {
    Object.assign(process.env, env, { STRIPE_SECRET_KEY: "rk_test_x" }); stripe("active");
    const j = await (await call({ sub: "sub_1AbCdEfGhIjKlMn" })).json();
    assert.strictEqual(j.status, "active"); assert.strictEqual(j.plan, "monthly");
    const r = await verify(j.token, pubJwk);
    assert.ok(r.ok); assert.strictEqual(r.pay.sub, subHash("sub_1AbCdEfGhIjKlMn"));
  });
  test("cod comp activ → jeton cu plan «comp»", async () => {
    Object.assign(process.env, env, { PRO_COMP_CODES: COMP });
    const j = await (await call({ sub: COMP })).json();
    assert.strictEqual((await verify(j.token, pubJwk)).pay.plan, "comp");
  });
  test("abonament anulat → fără jeton", async () => {
    Object.assign(process.env, env, { STRIPE_SECRET_KEY: "rk_test_x" }); stripe("canceled");
    const j = await (await call({ sub: "sub_1AbCdEfGhIjKlMn" })).json();
    assert.strictEqual(j.status, "expired"); assert.strictEqual(j.token, undefined);
  });
  test("fără LICENSE_SIGNING_KEY → răspuns identic cu cel de dinainte (fără câmpul token)", async () => {
    delete process.env.LICENSE_SIGNING_KEY; process.env.STRIPE_SECRET_KEY = "rk_test_x"; stripe("active");
    const j = await (await call({ sub: "sub_1AbCdEfGhIjKlMn" })).json();
    assert.strictEqual(j.status, "active"); assert.ok(!("token" in j));
  });
  test("erori (4xx/5xx) nu primesc jeton", async () => {
    Object.assign(process.env, env);
    const r = await call({ sub: "nu-e-cod" }); assert.ok(r.status >= 400);
    assert.ok(!("token" in await r.json()));
  });
});

/* ---- D-248 faza (b): clientul verifică jetonul emis de server, fără să refuze pe nimeni ---- */
import { createRequire as _cr } from "node:module";
import _fs from "node:fs";
import _path from "node:path";
import _vm from "node:vm";
import _crypto from "node:crypto";
describe("client: verifyToken (faza b)", async () => {
  const src = _fs.readFileSync(new URL("../app/ebanist-license.js", import.meta.url), "utf8");
  const L = new Function(src + "\nreturn globalThis.EBLicense;")();
  const { privateKey, publicKey } = _crypto.generateKeyPairSync("ec", { namedCurve: "P-256" });
  const jwk = publicKey.export({ format: "jwk" });
  const b64u = (b) => Buffer.from(b).toString("base64url");
  const mk = (payload, kid = "kt", key = privateKey) => {
    const h = b64u(JSON.stringify({ alg: "ES256", typ: "JWT", kid }));
    const p = b64u(JSON.stringify(payload));
    const sig = _crypto.sign("sha256", Buffer.from(h + "." + p), { key, dsaEncoding: "ieee-p1363" });
    return h + "." + p + "." + b64u(sig);
  };
  const now = 1_800_000_000_000;
  const good = { v: 1, sub: "abc", plan: "pro", status: "active", iat: now / 1000, exp: now / 1000 + 86400 };
  const keys = { kt: jwk };
  test("valid", async () => { assert.equal((await L.verifyToken(mk(good), keys, now)).state, "valid"); });
  test("expired", async () => { assert.equal((await L.verifyToken(mk({ ...good, exp: now / 1000 - 5 }), keys, now)).state, "expired"); });
  test("tampered payload", async () => {
    const t = mk(good).split(".");
    t[1] = b64u(JSON.stringify({ ...good, plan: "enterprise" }));
    assert.equal((await L.verifyToken(t.join("."), keys, now)).state, "invalid");
  });
  test("other key", async () => {
    const other = _crypto.generateKeyPairSync("ec", { namedCurve: "P-256" });
    assert.equal((await L.verifyToken(mk(good, "kt", other.privateKey), keys, now)).state, "invalid");
  });
  test("unknown kid / none / garbage", async () => {
    assert.equal((await L.verifyToken(mk(good, "zz"), keys, now)).state, "unknown-kid");
    assert.equal((await L.verifyToken(undefined, keys, now)).state, "none");
    assert.equal((await L.verifyToken("a.b", keys, now)).state, "invalid");
    assert.equal((await L.verifyToken("x.y.z", keys, now)).state, "invalid");
  });
  test("shapeFromStripe păstrează jetonul, proFrom nu se schimbă", () => {
    const j = { ok: true, sub: "sub_1", status: "active", plan: "pro", periodEnd: Date.now() + 864e5, token: mk(good) };
    const withTok = L.shapeFromStripe(j, null);
    const noTok = L.shapeFromStripe({ ...j, token: undefined }, null);
    assert.equal(withTok.token, j.token);
    assert.deepEqual(L.proFrom(withTok), L.proFrom(noTok));
    const kept = L.shapeFromStripe({ ...j, token: undefined }, withTok);
    assert.equal(kept.token, j.token);
  });
  test("licență cu jeton invalid rămâne Pro (doar se înregistrează)", async () => {
    const lic = L.shapeFromStripe({ ok: true, sub: "sub_1", status: "active", plan: "pro", periodEnd: Date.now() + 864e5, token: "x.y.z" }, null);
    assert.equal(L.proFrom(lic).pro, true);
    assert.equal((await L.tokenRecord(lic, keys)).state, "invalid");
  });
  test("cheia reală din repo verifică un jeton al ei; jetonul de test nu", async () => {
    const ctx = { window: {} }; _vm.runInNewContext(_fs.readFileSync(new URL("../app/config/license-keys.js", import.meta.url), "utf8"), ctx);
    assert.equal((await L.verifyToken(mk(good, "k1"), ctx.window.EB_LICENSE_KEYS ?? ctx.EB_LICENSE_KEYS, now)).state, "invalid");
  });
});
