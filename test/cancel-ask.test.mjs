/* Întrebarea la anulare (D-289). Stripe, Resend și magazia sunt false. */
import { test } from "node:test";
import assert from "node:assert";
import { ASK, runCancel } from "../netlify/functions/_cancelask.js";
import { run, markOf, DAY } from "../netlify/functions/_followup.js";

const NOW = Date.parse("2026-12-29T08:00:00Z"), T = NOW / 1000;
const cust = (n, o = {}) => ({ id: "cus_" + n, email: n + "@example.com", preferred_locales: ["it-IT"], ...o });
const live = (n, o = {}) => ({ id: "sub_" + n, created: T - 20 * DAY, status: "active", cancel_at: null, cancel_at_period_end: false,
  canceled_at: null, ended_at: null, cancellation_details: { reason: null }, customer: cust(n),
  items: { data: [{ price: { lookup_key: "ebanist_pro_monthly" } }] }, ...o });
const gone = (n, o = {}) => live(n, { cancel_at: T + 9 * DAY, canceled_at: T - DAY, cancellation_details: { reason: "cancellation_requested" }, ...o });
const founders = email => ({ id: "cs_live_1", created: T - DAY, mode: "payment", payment_status: "paid", customer: null, customer_details: { email },
  line_items: { data: [{ price: { lookup_key: "ebanist_pro_founders" } }] } });
const mem = () => { const m = new Map(); return { m, get: async k => m.get(k) || null, delete: async k => { m.delete(k); },
  setJSON: async (k, v, o) => { if (o && o.onlyIfNew && m.has(k)) return { modified: false }; m.set(k, v); return { modified: true }; } }; };
function world({ subs = [], sessions = [], charge = {}, piStatus = 200, sesStatus = 200 } = {}) {
  globalThis.fetch = async url => {
    url = decodeURIComponent(String(url));
    if (url.includes("/subscriptions?")) return Response.json({ data: subs });
    if (url.includes("/checkout/sessions?")) return Response.json({ data: sessions }, { status: sesStatus });
    if (url.includes("/payment_intents?")) return Response.json({ data: [{ status: "succeeded", latest_charge: { refunded: false, amount_refunded: 0, disputed: false, ...charge } }] }, { status: piStatus });
    throw new Error("url neașteptat " + url);
  };
}
async function go(opt = {}, store = mem()) {
  const sent = [];
  const sum = await runCancel({ key: "k", store, now: NOW, send: async (to, m) => { sent.push({ to, m }); return "sent"; }, ...opt });
  return { sum, sent, store };
}

test("textul: 7 limbi, șase motive numerotate, fără link sau ofertă", () => {
  assert.deepStrictEqual(Object.keys(ASK).sort(), ["de", "en", "es", "fr", "it", "pl", "ro"]);
  for (const [l, m] of Object.entries(ASK)) {
    assert.ok(m.subject.trim(), l);
    assert.strictEqual(m.text.split("\n\n").length, 8, l);
    assert.deepStrictEqual(m.text.match(/^\d(?= – )/gm), ["1", "2", "3", "4", "5", "6"], l);
    assert.match(m.text, /George\nEbanist · ebanist\.com/, l);
    assert.doesNotMatch(m.text, /stripe|https?:|€|%/i, l);
  }
});
test("cine a anulat e întrebat o singură dată, în limba lui", async () => {
  world({ subs: [gone("ana"), gone("ion", { customer: cust("ion", { address: { country: "RO" } }) }), gone("gata", { status: "canceled", ended_at: T - DAY })] });
  const a = await go();
  assert.deepStrictEqual(a.sent.map(q => q.m), [ASK.it, ASK.ro, ASK.it]);
  const b = await go({}, a.store);
  assert.strictEqual(b.sent.length, 0); assert.strictEqual(b.sum.skipped.already, 3);
  assert.ok(!JSON.stringify([...a.store.m]).includes("ana"), "adresa nu se păstrează");
});
test("cine continuă, plată eșuată, prea nou, prea vechi, alt produs: nu", async () => {
  world({ subs: [live("a"), gone("b", { cancellation_details: { reason: "payment_failed" } }), gone("c", { canceled_at: T - 3600 }),
    gone("d", { canceled_at: T - 11 * DAY }), gone("e", { items: { data: [{ price: { lookup_key: "plaquist_pro" } }] } }),
    gone("f", { customer: cust("f", { email: null }) }), gone("g", { cancellation_details: null })] });
  const r = await go();
  assert.strictEqual(r.sent.length, 0);
  assert.deepStrictEqual(r.sum.skipped, { "not-by-customer": 2, "too-soon": 1, "no-email": 1 });
});
test("a revenit cu alt abonament sau a luat Founders: nu a plecat", async () => {
  world({ subs: [gone("a"), live("a2", { customer: cust("x", { email: "A@example.com" }) }), gone("b")], sessions: [founders("B@example.com")] });
  const r = await go();
  assert.strictEqual(r.sent.length, 0); assert.strictEqual(r.sum.skipped["still-pro"], 2);
});
test("rambursat, contestat sau neverificabil: nu", async () => {
  for (const [charge, piStatus, why] of [[{ refunded: true }, 200, "refunded"], [{ disputed: true }, 200, "refunded"], [{}, 403, "unverified"]]) {
    world({ subs: [gone("a")], charge, piStatus });
    const r = await go(); assert.strictEqual(r.sent.length, 0); assert.strictEqual(r.sum.skipped[why], 1);
  }
  world({ subs: [gone("a")], sesStatus: 500 });
  await assert.rejects(go(), /stripe-500/);
});
test("un om primește un singur mesaj: „Cum merge?” și întrebarea se exclud", async () => {
  world({ subs: [gone("a")] });
  const st = mem(); st.m.set(markOf("a@example.com"), { at: "x" });
  assert.strictEqual((await go({}, st)).sum.skipped.already, 1);
  const r = await go();
  world({ subs: [live("a", { created: T - 6 * DAY })] });
  const f = await run({ key: "k", store: r.store, now: NOW, send: async () => "sent" });
  assert.strictEqual(f.sent, 0); assert.strictEqual(f.skipped.already, 1);
});
test("Resend refuză → se reia; eroare neclară → nu se riscă dublura", async () => {
  world({ subs: [gone("a")] });
  let r = await go({ send: async () => "refused" }); assert.strictEqual(r.store.m.size, 0); assert.strictEqual(r.sum.sent, 0);
  r = await go({ send: async () => { throw new Error("mail-500"); } }); assert.strictEqual(r.store.m.size, 1); assert.strictEqual(r.sum.skipped.error, 1);
});
test("de sărbători tăcere; proba pe uscat nu trimite și nu scrie", async () => {
  world({ subs: [gone("a")] });
  assert.strictEqual((await go({ now: Date.parse("2026-12-25T08:00:00Z") })).sent.length, 0);
  const r = await go({ dry: true });
  assert.deepStrictEqual([r.sum.ready, r.sum.sent, r.sent.length, r.store.m.size], [1, 0, 0, 0]);
});
