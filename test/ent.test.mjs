/* E2 (D-224): licența Enterprise cu posturi — logica serverului (_ent.js) cu magazin în memorie
 * și chei WebCrypto reale, plus verificarea biletului în client (ebanist-ticket.js).
 *   cd test && node --test ent.test.mjs
 */
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { webcrypto as wc } from "node:crypto";
import { handleEnt, memoryStore, codeHash, cleanName, ENT, LEASE_DAYS } from "../netlify/functions/_ent.js";

const here = path.dirname(fileURLToPath(import.meta.url));
const SRC = fs.readFileSync(path.join(here, "..", "app", "ebanist-ticket.js"), "utf8");
const G = { crypto: wc };
new Function("globalThis", SRC.replace(/\}\)\(typeof window[^\n]*\n?$/, "})(globalThis);\n"))(G);
const TK = G.EBTicket;

const CODE = "ent_" + "A1b2C3d4E5f6G7h8I9j0K1l2M3";
const CODE2 = "ent_" + "Z9y8X7w6V5u4T3s2R1q0P9o8N7";
const D1 = "11111111-1111-4111-8111-111111111111", D2 = "22222222-2222-4222-8222-222222222222", D3 = "33333333-3333-4333-8333-333333333333";
const NOW = Date.parse("2026-12-15T10:00:00Z");
const DAY = 864e5;
const until = (days) => new Date(NOW + days * DAY).toISOString();

async function keys() {
  const k = await wc.subtle.generateKey({ name: "ECDSA", namedCurve: "P-256" }, true, ["sign", "verify"]);
  const pub = await wc.subtle.exportKey("jwk", k.publicKey);
  return { priv: k.privateKey, pub: { kty: pub.kty, crv: pub.crv, x: pub.x, y: pub.y } };
}
const signer = (priv) => async (p64) => new Uint8Array(await wc.subtle.sign({ name: "ECDSA", hash: "SHA-256" }, priv, new TextEncoder().encode(p64)));
function world(over) {
  return keys().then((K) => {
    const store = memoryStore({ [codeHash(CODE)]: Object.assign({ org: "Atelier Dolceacqua", seats: 2, valid_until: until(365), disabled: false }, over || {}) });
    const call = (body, now = NOW, extra = {}) => handleEnt(body, Object.assign({ store, sign: signer(K.priv), now, legacyKnown: (c) => c === CODE2 }, extra));
    return { K, store, call };
  });
}
const act = (device, name = "PC-" + device.slice(0, 2)) => ({ action: "activate", code: CODE, deviceId: device, deviceName: name });

test("cod stocat ca SHA-256 de 64 hex, nu în clar; formatul ent_ ca la /api/pro", () => {
  assert.match(codeHash(CODE), /^[0-9a-f]{64}$/);
  assert.notStrictEqual(codeHash(CODE), codeHash(CODE2));
  assert.ok(ENT.test(CODE) && !ENT.test("ent_scurt") && !ENT.test("comp_" + "a".repeat(24)));
  assert.strictEqual(cleanName("  PC <b>Sala</b>\n\tmare  "), "PC b Sala /b mare");
});

test("cererile greșite se refuză înainte de orice acces: acțiune, cod, device_id", async () => {
  const w = await world();
  for (const b of [null, {}, { action: "x", code: CODE, deviceId: D1 }, { action: "activate", code: "ent_x", deviceId: D1 },
    { action: "activate", code: CODE, deviceId: "nu-uuid" }, { action: "activate", code: CODE }, { action: "release", code: CODE }]) {
    const r = await w.call(b);
    assert.strictEqual(r.status, 400, JSON.stringify(b));
  }
});

test("activare: bilet semnat verificabil local, cu lease de 30 de zile, post ocupat 1/2", async () => {
  const w = await world();
  const r = await w.call(act(D1, "Birou"));
  assert.strictEqual(r.status, 200);
  assert.strictEqual(r.body.ok, true); assert.deepStrictEqual(r.body.seats, { used: 1, max: 2 });
  assert.strictEqual(r.body.org, "Atelier Dolceacqua");
  const v = await TK.verify(r.body.ticket, { jwk: w.K.pub, deviceId: D1, now: NOW });
  assert.strictEqual(v.ok, true);
  assert.strictEqual(v.leaseDaysLeft, LEASE_DAYS);
  assert.strictEqual(v.leaseUntil, NOW + LEASE_DAYS * DAY);
  assert.strictEqual(v.contractUntil, NOW + 365 * DAY);
  /* codul nu apare în bilet, doar o amprentă scurtă */
  assert.ok(!Buffer.from(r.body.ticket.split(".")[0], "base64url").toString().includes(CODE));
});

test("lease-ul nu depășește sfârșitul contractului", async () => {
  const w = await world({ valid_until: until(10) });
  const r = await w.call(act(D1));
  const v = await TK.verify(r.body.ticket, { jwk: w.K.pub, deviceId: D1, now: NOW });
  assert.strictEqual(v.ok, true); assert.strictEqual(v.leaseUntil, NOW + 10 * DAY);
});

test("același calculator reactivat = reînnoire, nu un post nou; al treilea calculator cu 2 posturi = 409 cu numele celor care ocupă", async () => {
  const w = await world();
  await w.call(act(D1, "Birou")); await w.call(act(D2, "Atelier"));
  const again = await w.call(act(D1, "Birou"), NOW + 20 * DAY);
  assert.strictEqual(again.status, 200); assert.deepStrictEqual(again.body.seats, { used: 2, max: 2 });
  const third = await w.call(act(D3, "Laptop"));
  assert.strictEqual(third.status, 409); assert.strictEqual(third.body.error, "no-seats");
  assert.deepStrictEqual(third.body.seats, { used: 2, max: 2 });
  assert.deepStrictEqual(third.body.devices.map((d) => d.name).sort(), ["Atelier", "Birou"]);
  assert.ok(!JSON.stringify(third.body).includes(D1), "id-urile celorlalte calculatoare nu ies din server");
});

test("eliberarea unui post îl face disponibil; eliberarea e idempotentă", async () => {
  const w = await world();
  await w.call(act(D1)); await w.call(act(D2));
  assert.strictEqual((await w.call(act(D3))).status, 409);
  const rel = await w.call({ action: "release", code: CODE, deviceId: D1 });
  assert.deepStrictEqual(rel.body, { ok: true });
  assert.strictEqual((await w.call({ action: "release", code: CODE, deviceId: D1 })).status, 200);
  assert.strictEqual((await w.call(act(D3))).status, 200);
});

test("contract expirat sau dezactivat: nu se mai dă bilet; eliberarea rămâne posibilă", async () => {
  const w = await world({ valid_until: until(-1) });
  const r = await w.call(act(D1));
  assert.strictEqual(r.status, 403); assert.strictEqual(r.body.error, "contract-expired");
  assert.strictEqual((await w.call({ action: "release", code: CODE, deviceId: D1 })).status, 200);
  const off = await world({ disabled: true });
  assert.strictEqual((await off.call(act(D1))).body.error, "disabled");
});

test("status: arată posturile și dacă acest calculator are unul, fără bilet nou", async () => {
  const w = await world();
  await w.call(act(D1, "Birou"));
  const s = await w.call({ action: "status", code: CODE, deviceId: D1 });
  assert.strictEqual(s.status, 200); assert.strictEqual(s.body.mine, true); assert.strictEqual(s.body.ticket, undefined);
  const s2 = await w.call({ action: "status", code: CODE, deviceId: D2 });
  assert.strictEqual(s2.body.mine, false); assert.deepStrictEqual(s2.body.seats, { used: 1, max: 2 });
});

test("fără contract: codul din D-212 rămâne valabil (legacy, fără bilet); cod necunoscut = 404; fără magazin = tot legacy", async () => {
  const w = await world();
  const leg = await w.call({ action: "activate", code: CODE2, deviceId: D1 });
  assert.deepStrictEqual(leg.body, { ok: true, legacy: true, plan: "enterprise" });
  const unk = await w.call({ action: "activate", code: "ent_" + "Q".repeat(26), deviceId: D1 });
  assert.strictEqual(unk.status, 404);
  const nostore = await handleEnt({ action: "activate", code: CODE2, deviceId: D1 }, { store: null, sign: async () => null, now: NOW, legacyKnown: (c) => c === CODE2 });
  assert.strictEqual(nostore.body.legacy, true);
  const nostoreContract = await handleEnt(act(D1), { store: null, sign: async () => null, now: NOW, legacyKnown: () => false });
  assert.strictEqual(nostoreContract.status, 404);
});

test("fără cheia de semnare: 503 „not-configured”, nu un bilet fals", async () => {
  const w = await world();
  const r = await w.call(act(D1), NOW, { sign: async () => null });
  assert.strictEqual(r.status, 503); assert.strictEqual(r.body.error, "not-configured");
});

test("client: bilet falsificat, schimbat sau de la alt calculator nu trece", async () => {
  const w = await world();
  const t = (await w.call(act(D1))).body.ticket;
  const [p, s] = t.split(".");
  const forged = JSON.parse(Buffer.from(p, "base64url").toString()); forged.seats = 500;
  const p2 = Buffer.from(JSON.stringify(forged)).toString("base64url");
  assert.strictEqual((await TK.verify(p2 + "." + s, { jwk: w.K.pub, deviceId: D1, now: NOW })).reason, "signature");
  const other = await keys();
  assert.strictEqual((await TK.verify(t, { jwk: other.pub, deviceId: D1, now: NOW })).reason, "signature");
  const dev = await TK.verify(t, { jwk: w.K.pub, deviceId: D2, now: NOW });
  assert.strictEqual(dev.ok, false); assert.strictEqual(dev.reason, "device");
  for (const bad of ["", "x", "a.b.c", "!!!.???", null]) assert.ok(["format", "signature"].includes((await TK.verify(bad, { jwk: w.K.pub, deviceId: D1, now: NOW })).reason), String(bad));
  assert.strictEqual((await TK.verify(t, { deviceId: D1, now: NOW })).reason, "nokey", "fără cheie publică niciun bilet nu e acceptat");
});

test("client: lease expirat = off (cu datele pentru mesaj), contract expirat = off; proiectele nu depind de bilet", async () => {
  const w = await world();
  const t = (await w.call(act(D1))).body.ticket;
  const a = await TK.verify(t, { jwk: w.K.pub, deviceId: D1, now: NOW + 29 * DAY });
  assert.strictEqual(a.ok, true); assert.strictEqual(a.leaseDaysLeft, 1);
  const b = await TK.verify(t, { jwk: w.K.pub, deviceId: D1, now: NOW + 31 * DAY });
  assert.strictEqual(b.ok, false); assert.strictEqual(b.reason, "lease"); assert.ok(b.contractUntil > NOW + 31 * DAY);
  const w2 = await world({ valid_until: until(5) });
  const t2 = (await w2.call(act(D1))).body.ticket;
  const c = await TK.verify(t2, { jwk: w2.K.pub, deviceId: D1, now: NOW + 6 * DAY });
  assert.strictEqual(c.ok, false); assert.strictEqual(c.reason, "contract");
});

test("deviceId: UUID v4 generat o dată și păstrat; o valoare stricată se înlocuiește", () => {
  const mem = new Map(); const st = { getItem: (k) => mem.has(k) ? mem.get(k) : null, setItem: (k, v) => mem.set(k, v) };
  const a = TK.deviceId(st);
  assert.match(a, /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/);
  assert.strictEqual(TK.deviceId(st), a);
  mem.set(TK.DEV_KEY, "stricat"); const b = TK.deviceId(st);
  assert.notStrictEqual(b, "stricat"); assert.strictEqual(TK.deviceId(st), b);
});

test("textele ecranului: 7 limbi, aceleași substituții în fiecare", () => {
  for (const [k, row] of Object.entries(TK.T)) {
    assert.strictEqual(row.length, 7, k);
    const sig = (s) => (s.match(/\{[a-z]+\}/g) || []).sort().join();
    row.forEach((s) => { assert.ok(s && s.length > 5, k); assert.strictEqual(sig(s), sig(row[0]), k); });
  }
  assert.strictEqual(TK.tx("entSeat", { used: 1, max: 3, date: "x" }, "ro"), "Post 1/3 · valabil offline până la x");
});

test("sursa nu poartă chei: nici ENT_SIGN_KEY în clar, nici JWK privat (campul d) în repo", () => {
  for (const f of ["../netlify/functions/_ent.js", "../netlify/functions/ent.js", "../app/ebanist-ticket.js", "../tools/ent-keygen.mjs"]) {
    const s = fs.readFileSync(path.join(here, f), "utf8");
    assert.ok(!/"d"\s*:\s*"[A-Za-z0-9_-]{30,}"/.test(s), f);
  }
});

/* ---------- /api/ent și /api/pro cu un PostgREST de mentă (același contract ca Supabase) ---------- */
import entHandler from "../netlify/functions/ent.js";
import proHandler from "../netlify/functions/pro.js";

async function restWorld(over) {
  const K = await keys();
  const mem = memoryStore({ [codeHash(CODE)]: Object.assign({ org: "Atelier", seats: 1, valid_until: until(30), disabled: false }, over || {}) });
  const seen = [];
  process.env.SUPABASE_SERVICE_ROLE_KEY = "service-test"; process.env.SUPABASE_URL = "https://sb.example";
  process.env.ENT_SIGN_KEY = JSON.stringify(await wc.subtle.exportKey("jwk", K.priv));
  process.env.ENTERPRISE_CODES = CODE2;
  globalThis.fetch = async (url, opt = {}) => {
    const u = new URL(url); const q = (k) => (u.searchParams.get(k) || "").replace(/^eq\./, "");
    seen.push({ method: opt.method || "GET", path: u.pathname, auth: opt.headers && opt.headers.Authorization, apikey: opt.headers && opt.headers.apikey });
    const ok = (b) => new Response(b == null ? "" : JSON.stringify(b), { status: 200 });
    if (u.pathname === "/rest/v1/ent_licenses") { const l = await mem.getLicense(q("code_hash")); return ok(l ? [l] : []); }
    if (u.pathname === "/rest/v1/ent_seats" && (opt.method || "GET") === "GET") return ok(await mem.listSeats(q("code_hash")));
    if (u.pathname === "/rest/v1/ent_seats") { await mem.deleteSeat(q("code_hash"), q("device_id")); return ok(null); }
    if (u.pathname === "/rest/v1/rpc/ent_take_seat") { const b = JSON.parse(opt.body); return ok(await mem.takeSeat(b.p_hash, b.p_device, b.p_name)); }
    return new Response("{}", { status: 404 });
  };
  const ent = (b) => entHandler(new Request("https://ebanist.com/api/ent", { method: "POST", body: JSON.stringify(b) })).then(async (r) => ({ status: r.status, body: await r.json() }));
  const pro = (b) => proHandler(new Request("https://ebanist.com/api/pro", { method: "POST", body: JSON.stringify(b) })).then(async (r) => ({ status: r.status, body: await r.json() }));
  return { K, ent, pro, seen };
}

test("/api/ent de la cap la coadă: PostgREST cu service_role, bilet verificabil, al doilea calculator refuzat, eliberare", async () => {
  const w = await restWorld();
  const a = await w.ent(act(D1, "Birou"));
  assert.strictEqual(a.status, 200);
  assert.strictEqual((await TK.verify(a.body.ticket, { jwk: w.K.pub, deviceId: D1, now: Date.now() })).ok, true);
  assert.ok(w.seen.every((s) => s.auth === "Bearer service-test" && s.apikey === "service-test"));
  const b = await w.ent(act(D2, "Laptop"));
  assert.strictEqual(b.status, 409); assert.strictEqual(b.body.error, "no-seats");
  assert.strictEqual((await w.ent({ action: "release", code: CODE, deviceId: D1 })).status, 200);
  assert.strictEqual((await w.ent(act(D2, "Laptop"))).status, 200);
});

test("/api/ent: metoda greșită 405, JSON stricat 400; codul din ENTERPRISE_CODES rămâne legacy; fără cheie service_role = legacy", async () => {
  const w = await restWorld();
  assert.strictEqual((await entHandler(new Request("https://x/api/ent", { method: "GET" }))).status, 405);
  assert.strictEqual((await entHandler(new Request("https://x/api/ent", { method: "POST", body: "{" }))).status, 400);
  assert.deepStrictEqual((await w.ent({ action: "activate", code: CODE2, deviceId: D1 })).body, { ok: true, legacy: true, plan: "enterprise" });
  delete process.env.SUPABASE_SERVICE_ROLE_KEY;
  assert.strictEqual((await w.ent(act(D1))).status, 404, "fără cheie nu există contracte; codul cu contract nu mai e cunoscut");
  assert.strictEqual((await w.ent({ action: "activate", code: CODE2, deviceId: D1 })).body.legacy, true);
});

test("/api/pro: un cod cu contract valabil e activ ca Enterprise, expirat/dezactivat = expired, necunoscut = 404; codul legacy neschimbat", async () => {
  let w = await restWorld();
  assert.deepStrictEqual((await w.pro({ sub: CODE })).body, { ok: true, sub: CODE, status: "active", periodEnd: null, plan: "enterprise" });
  assert.strictEqual((await w.pro({ sub: CODE2 })).body.status, "active");
  assert.strictEqual((await w.pro({ sub: "ent_" + "Q".repeat(26) })).status, 404);
  w = await restWorld({ valid_until: until(-2) });
  assert.strictEqual((await w.pro({ sub: CODE })).body.status, "expired");
  w = await restWorld({ disabled: true });
  assert.strictEqual((await w.pro({ sub: CODE })).body.status, "expired");
});
