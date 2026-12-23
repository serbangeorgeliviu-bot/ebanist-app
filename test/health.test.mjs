/* /api/health (D-286): adresa urmărită de monitorul extern. */
import { test } from "node:test";
import assert from "node:assert";
import { readFileSync } from "node:fs";
import health, { CHECKS, SB_URL, SB_KEY } from "../netlify/functions/health.js";

const good = c => new Response("APP_VER \"method\" []", { status: c.ok[0] });
const world = (over = {}) => {
  const n = {};
  globalThis.fetch = async url => {
    const c = CHECKS.find(x => x.url === String(url));
    n[c.name] = (n[c.name] || 0) + 1;
    return over[c.name] ? over[c.name](n[c.name]) : good(c);
  };
  return n;
};
const call = (method = "GET") => health(new Request("https://ebanist.com/api/health", { method }));

test("totul merge → 200", async () => {
  world(); const r = await call();
  assert.equal(r.status, 200); assert.deepEqual(await r.json(), { ok: true });
});
test("incidentul din 23.12.2026: /api/pro 502 → 503, cu numele lui", async () => {
  world({ "api-pro": () => new Response("Cannot find module", { status: 502 }) });
  const r = await call();
  assert.equal(r.status, 503); assert.deepEqual((await r.json()).down, ["api-pro"]);
  assert.equal((await call("HEAD")).status, 503);
});
test("cod bun, corp greșit = căzut; eroare de rețea = căzut", async () => {
  world({ app: () => new Response("gol", { status: 200 }), "supabase-db": () => { throw new Error("net"); } });
  assert.deepEqual((await (await call()).json()).down, ["app", "supabase-db"]);
});
test("o singură scăpare se reîncearcă, nu alarmează", async () => {
  const n = world({ "api-ai": k => k === 1 ? new Response("", { status: 502 }) : new Response('"method"', { status: 405 }) });
  assert.equal((await call()).status, 200); assert.equal(n["api-ai"], 2);
});
test("POST nu pornește verificările", async () => {
  const n = world(); assert.equal((await call("POST")).status, 405); assert.deepEqual(n, {});
});
test("adresa și cheia publică sunt cele din aplicație", () => {
  const app = readFileSync(new URL("../app/index.html", import.meta.url), "utf8");
  assert.ok(app.includes(SB_URL)); assert.ok(app.includes(SB_KEY));
});
