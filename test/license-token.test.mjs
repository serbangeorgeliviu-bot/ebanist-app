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
