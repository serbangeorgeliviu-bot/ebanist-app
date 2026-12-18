/* _limit.js (D-243): fereastra fixă, chei separate, funnel POST cu limită pe IP. */
import { test, describe, beforeEach } from "node:test";
import assert from "node:assert";
import { hit, clientIp, _resetLimits, HOUR } from "../netlify/functions/_limit.js";
import { handle } from "../netlify/functions/funnel.js";

beforeEach(() => _resetLimits());

describe("hit()", () => {
  test("trece până la max, apoi refuză", async () => {
    const r = [];
    for (let i = 0; i < 4; i++) r.push(await hit("t", "a", HOUR, 3));
    assert.deepStrictEqual(r, [true, true, true, false]);
  });
  test("id-uri și scope-uri diferite se numără separat", async () => {
    assert.ok(await hit("t", "a", HOUR, 1));
    assert.ok(await hit("t", "b", HOUR, 1));
    assert.ok(await hit("u", "a", HOUR, 1));
    assert.ok(!(await hit("t", "a", HOUR, 1)));
  });
  test("clientIp: antetul Netlify are prioritate, apoi X-Forwarded-For, altfel «?»", () => {
    const h = o => new Request("https://x/", { headers: o });
    assert.strictEqual(clientIp(h({ "x-nf-client-connection-ip": "1.2.3.4", "x-forwarded-for": "9.9.9.9" })), "1.2.3.4");
    assert.strictEqual(clientIp(h({ "x-forwarded-for": "5.6.7.8, 10.0.0.1" })), "5.6.7.8");
    assert.strictEqual(clientIp(h({})), "?");
  });
});

describe("/api/funnel POST", () => {
  const st = { set: async () => {}, list: async () => ({ blobs: [] }) };
  const post = ip => handle(new Request("https://ebanist.com/api/funnel", {
    method: "POST", headers: { "x-nf-client-connection-ip": ip }, body: JSON.stringify({ e: "open", s: "ab12cd34", plat: "web" }) }), st, { FUNNEL_PER_IP_HOUR: "2" }, Date.now());
  test("al treilea eveniment de pe același IP într-o oră → 429; alt IP trece", async () => {
    const s = [];
    for (let i = 0; i < 3; i++) s.push((await post("198.51.100.1")).status);
    assert.deepStrictEqual(s, [200, 200, 429]);
    assert.strictEqual((await post("198.51.100.2")).status, 200);
  });
});
