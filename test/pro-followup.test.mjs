/* E-mailul „Cum merge?” (D-285). Stripe, Resend și magazia sunt false. */
import { test } from "node:test";
import assert from "node:assert";
import { MAIL, run, langOf, markOf, resend, fromGeorge, quiet, DAY } from "../netlify/functions/_followup.js";
import status from "../netlify/functions/pro-followup-status.js";
import { config } from "../netlify/functions/pro-followup.js";

const NOW = Date.parse("2026-12-29T08:00:00Z"), T = NOW / 1000;
const cust = (n, o = {}) => ({ id: "cus_" + n, email: n + "@example.com", preferred_locales: ["it-IT"], ...o });
const sub = (n, o = {}) => ({ id: "sub_" + n, created: T - 6 * DAY, status: "active", cancel_at: null, cancel_at_period_end: false,
  canceled_at: null, ended_at: null, customer: cust(n), items: { data: [{ price: { lookup_key: "ebanist_pro_monthly" } }] }, ...o });
const pi = (o = {}) => ({ status: "succeeded", latest_charge: { refunded: false, amount_refunded: 0, disputed: false, ...o } });
const mem = () => { const m = new Map(); return { m, get: async k => m.get(k) || null, delete: async k => { m.delete(k); },
  setJSON: async (k, v, o) => { if (o && o.onlyIfNew && m.has(k)) return { modified: false }; m.set(k, v); return { modified: true }; } }; };

let urls;
function world({ subs = [], sessions = [], pis = () => [pi()], piStatus = 200 } = {}) {
  urls = [];
  globalThis.fetch = async url => {
    url = decodeURIComponent(String(url)); urls.push(url);
    const q = new URL(url).searchParams, gte = +q.get("created[gte]"), lte = +q.get("created[lte]");
    const win = a => a.filter(x => x.created >= gte && x.created <= lte);
    if (url.includes("/subscriptions?")) return Response.json({ data: win(subs) });
    if (url.includes("/checkout/sessions?")) return Response.json({ data: win(sessions) });
    if (url.includes("/payment_intents?")) return Response.json({ data: pis(q.get("customer")) }, { status: piStatus });
    throw new Error("url neașteptat " + url);
  };
}
async function go(opt = {}, store = mem()) {
  const sent = [];
  const sum = await run({ key: "k", store, now: NOW, send: async (to, m) => { sent.push({ to, m }); return "sent"; }, ...opt });
  return { sum, sent, store };
}

test("textul: 7 limbi, aceeași structură, fără link de plată", () => {
  assert.deepStrictEqual(Object.keys(MAIL).sort(), ["de", "en", "es", "fr", "it", "pl", "ro"]);
  for (const [l, m] of Object.entries(MAIL)) {
    assert.ok(m.subject.trim(), l);
    assert.strictEqual(m.text.split("\n\n").length, 6, l);
    assert.match(m.text, /George\nEbanist · ebanist\.com/, l);
    assert.doesNotMatch(m.text, /stripe|https?:|€/i, l);
  }
});
test("limba din Stripe, altfel engleză", () => {
  assert.strictEqual(langOf(["it-IT"]), "it");
  assert.strictEqual(langOf(["hu", "ro-RO"]), "ro");
  assert.strictEqual(langOf(["hu"]), "en"); assert.strictEqual(langOf(null), "en");
});
test("adresă din România → română, orice limbă are browserul", async () => {
  const ro = { address: { country: "RO" }, preferred_locales: ["en-GB"] };
  const f = { id: "cs_live_f", created: T - 6 * DAY, mode: "payment", payment_status: "paid", locale: "en", customer: cust("f"),
    customer_details: { address: { country: "RO" } }, line_items: { data: [{ price: { lookup_key: "ebanist_pro_founders" } }] } };
  world({ subs: [sub("a", { customer: cust("a", ro) }), sub("b", { customer: cust("b", { address: { country: "GB" }, preferred_locales: ["en-GB"] }) }),
    sub("c", { customer: cust("c", { address: null }) })], sessions: [f] });
  const r = await go();
  assert.deepStrictEqual(r.sent.map(q => q.m), [MAIL.ro, MAIL.en, MAIL.it, MAIL.ro]);
});
test("un client activ primește o dată, în limba lui", async () => {
  world({ subs: [sub("ana")] });
  const a = await go();
  assert.strictEqual(a.sum.sent, 1);
  assert.strictEqual(a.sent[0].to, "ana@example.com");
  assert.strictEqual(a.sent[0].m, MAIL.it);
  const b = await go({}, a.store);
  assert.strictEqual(b.sent.length, 0); assert.strictEqual(b.sum.skipped.already, 1);
  assert.ok(![...a.store.m.keys()].join().includes("ana"), "adresa nu se păstrează");
});
test("anulat, restant, alt produs, prea nou, prea vechi: nu", async () => {
  world({ subs: [sub("a", { cancel_at: T + 9 * DAY, canceled_at: T - 5 * DAY }), sub("b", { cancel_at_period_end: true }),
    sub("c", { status: "past_due" }), sub("d", { status: "canceled", ended_at: T }),
    sub("e", { items: { data: [{ price: { lookup_key: "plaquist_pro" } }] } }),
    sub("f", { created: T - 4 * DAY }), sub("g", { created: T - 11 * DAY }), sub("h", { customer: cust("h", { email: null }) })] });
  const r = await go();
  assert.strictEqual(r.sent.length, 0);
  assert.deepStrictEqual(r.sum.skipped, { cancelled: 3, "not-active": 1, "other-product": 1, "no-email": 1 });
});
test("rambursat, contestat sau imposibil de verificat: nu", async () => {
  for (const [o, why] of [[{ refunded: true }, "refunded"], [{ amount_refunded: 100 }, "refunded"], [{ disputed: true }, "refunded"]]) {
    world({ subs: [sub("a")], pis: () => [pi(o)] });
    const r = await go(); assert.strictEqual(r.sent.length, 0); assert.strictEqual(r.sum.skipped[why], 1);
  }
  world({ subs: [sub("a")], piStatus: 403 });
  let r = await go(); assert.strictEqual(r.sent.length, 0); assert.strictEqual(r.sum.skipped.unverified, 1);
  world({ subs: [sub("a")], pis: () => [] });
  r = await go(); assert.strictEqual(r.sum.skipped.unverified, 1);
});
test("Founders plătit primește; alt produs nu", async () => {
  const s = (n, lk) => ({ id: "cs_live_" + n, created: T - 6 * DAY, mode: "payment", payment_status: "paid", locale: "fr", customer: cust(n), line_items: { data: [{ price: { lookup_key: lk } }] } });
  world({ sessions: [s("x", "ebanist_pro_founders"), s("y", "altceva")] });
  const r = await go();
  assert.deepStrictEqual(r.sent.map(q => q.to), ["x@example.com"]); assert.strictEqual(r.sent[0].m, MAIL.fr);
});
test("Resend refuză → se reia; eroare neclară → nu se riscă dublura; magazia căzută → nu se trimite", async () => {
  world({ subs: [sub("a")] });
  let r = await go({ send: async () => "refused" }); assert.strictEqual(r.store.m.size, 0); assert.strictEqual(r.sum.sent, 0);
  r = await go({ send: async () => { throw new Error("mail-500"); } }); assert.strictEqual(r.store.m.size, 1); assert.strictEqual(r.sum.skipped.error, 1);
  r = await go({}, { get: async () => { throw new Error("blobs"); } }); assert.strictEqual(r.sent.length, 0);
  let n = 0; r = await go({ send: async () => { n++; return "sent"; } }, { get: async () => null, setJSON: async () => undefined }); assert.strictEqual(n, 0);
});
test("de sărbători tăcere, dar fereastra prinde ziua următoare", async () => {
  assert.ok(quiet(Date.parse("2026-12-25T08:00:00Z")) && !quiet(NOW));
  world({ subs: [sub("a", { created: Date.parse("2026-12-19T11:05:00Z") / 1000 })] });
  const xmas = await go({ now: Date.parse("2026-12-25T08:00:00Z") }); assert.strictEqual(xmas.sent.length, 0);
  const dupa = await go({ now: Date.parse("2026-12-27T08:00:00Z") }); assert.strictEqual(dupa.sent.length, 1);
});
test("proba pe uscat nu trimite și nu scrie", async () => {
  world({ subs: [sub("a")] });
  const r = await go({ dry: true });
  assert.deepStrictEqual([r.sum.ready, r.sum.sent, r.sent.length, r.store.m.size], [1, 0, 0, 0]);
});
test("mesajul către Resend: expeditor, răspuns la info@, cheie împotriva dublurii", async () => {
  process.env.PRO_MAIL_FROM = "Ebanist <pro@ebanist.com>"; process.env.RESEND_API_KEY = "re_x";
  let o; globalThis.fetch = async (u, q) => { o = q; return new Response("{}"); };
  assert.strictEqual(await resend("a@example.com", MAIL.ro, markOf("a@example.com")), "sent");
  const b = JSON.parse(o.body);
  assert.strictEqual(b.reply_to, "info@ebanist.com"); assert.strictEqual(b.from, "George · Ebanist <pro@ebanist.com>");
  assert.strictEqual(o.headers["Idempotency-Key"], markOf("A@example.com "));
  assert.strictEqual(fromGeorge("pro@ebanist.com"), "George · Ebanist <pro@ebanist.com>");
});
test("rezumatul cere cheia; trimiterea e numai programată", async () => {
  const call = k => status(new Request("https://ebanist.com/api/pro-followup", { headers: k ? { "x-funnel-key": k } : {} }));
  delete process.env.FUNNEL_KEY; assert.strictEqual((await call("x")).status, 404);
  process.env.FUNNEL_KEY = "bun"; assert.strictEqual((await call()).status, 403); assert.strictEqual((await call("rau")).status, 403);
  assert.deepStrictEqual(config, { schedule: "0 8 * * *" });
});
