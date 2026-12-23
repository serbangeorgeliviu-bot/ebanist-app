/* GET /api/pro-followup (antet x-funnel-key: FUNNEL_KEY) — proba pe uscat
   a e-mailului „Cum merge?” (D-285) și a întrebării la anulare (D-289, `cancel`): numai cifre, fără adrese; nu trimite
   și nu scrie nimic. */
import { createHash, timingSafeEqual } from "node:crypto";
import { run, openStore, configured } from "./_followup.js";
import { runCancel } from "./_cancelask.js";
import { stripe } from "./_stripe.js";

const reply = (b, s = 200) => new Response(JSON.stringify(b), { status: s,
  headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store", "X-Robots-Tag": "noindex" } });
const h = s => createHash("sha256").update(String(s || "")).digest();

export default async req => {
  const want = process.env.FUNNEL_KEY;
  if (!want) return reply({ error: "not-found" }, 404);
  if (!timingSafeEqual(h(req.headers.get("x-funnel-key")), h(want))) return reply({ error: "forbidden" }, 403);
  if (!configured()) return reply({ error: "not-configured" }, 503);
  try {
    const key = process.env.STRIPE_SECRET_KEY, store = await openStore();
    /* dreptul de citire pe plăți se verifică și când nu e nimeni în fereastră:
       fără el, toți ar fi săriți ca „unverified” */
    const rights = (await stripe("payment_intents?limit=1&expand[]=data.latest_charge", key)).status;
    await store.get("probe");
    return reply({ ...(await run({ key, store, dry: true })), cancel: await runCancel({ key, store, dry: true }), paymentsRead: rights === 200, storage: true });
  } catch (e) { return reply({ error: String((e && e.message) || "error").slice(0, 40) }, 502); }
};

export const config = { path: "/api/pro-followup", method: "GET" };
