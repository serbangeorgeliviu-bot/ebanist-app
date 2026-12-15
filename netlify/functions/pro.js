/* =====================================================================
   Ebanist Pro pe web — verificarea abonamentului Stripe (D-58)
   ---------------------------------------------------------------------
     POST /api/pro  { session: "cs_…" }   după plată: sesiunea de checkout
     POST /api/pro  { sub: "sub_…" }      reverificare / alt dispozitiv
     POST /api/pro  { sub: "comp_…" }     Pro gratuit (D-63), fără Stripe
     POST /api/pro  { sub: "ent_…" }      Enterprise (D-211), plan "enterprise", fără Stripe

   Founders (plată unică, Pro pe viață): sesiunea de checkout e și codul
   de activare (`cs_live_…`), pentru că nu există abonament. Reverificarea
   trimite din nou { session }: dacă plata a fost rambursată integral,
   răspunsul devine status "expired".

   Răspuns: { ok:true, sub, status, periodEnd, plan, email? }
            { ok:false, error }   cu 4xx când Stripe a răspuns „nu”,
                                  cu 5xx când nu s-a putut întreba.

   Plata trece prin Stripe Managed Payments (Stripe e merchant of
   record); aici doar se CITEȘTE ce s-a plătit. Cheia stă numai în
   variabila de mediu STRIPE_SECRET_KEY din Netlify — de preferat o cheie
   restricționată, cu drept de citire pe Checkout Sessions și
   Subscriptions, nimic altceva. Nu scrie nimic, nu păstrează nimic.

   Codul de activare al clientului e ID-ul abonamentului (`sub_…`): nu se
   ghicește (24 de caractere aleatoare) și nu dă acces la nimic altceva
   decât la răspunsul „e activ / nu e activ” de aici.
   ===================================================================== */

import { createHash, timingSafeEqual } from "node:crypto";
import { supabaseStore } from "./_ent_store.js";
import { codeHash } from "./_ent.js";

const JSON_HEADERS = {
  "Content-Type": "application/json; charset=utf-8",
  "Cache-Control": "no-store",
  "X-Robots-Tag": "noindex"
};

const reply = (b, s = 200) => new Response(JSON.stringify(b), { status: s, headers: JSON_HEADERS });

/* Numai prețurile lui Ebanist Pro deblochează Ebanist: pe același cont
   Stripe pot apărea mâine și alte produse (Plaquist, Voltist). Cheia de
   căutare (lookup key) e pusă pe preț în cruscotto. */
const PLANS = { ebanist_pro_monthly: "monthly", ebanist_pro_yearly: "yearly" };
/* Prețurile de plată unică care dau Pro pe viață. */
const LIFETIME = { ebanist_pro_founders: "founders" };

const SESSION = /^cs_(live|test)_[A-Za-z0-9]{10,200}$/;
const SUB = /^sub_[A-Za-z0-9]{8,64}$/;
const COMP = /^comp_[A-Za-z0-9]{24,64}$/;
/* Ebanist Enterprise (D-211): cod `ent_…`, ca `comp_…` dar cu planul „enterprise”; dă și Pro. */
const ENT = /^ent_[A-Za-z0-9]{24,64}$/;

/* Pro gratuit, pe viață (D-63): pentru autor și testeri. Codurile stau
   numai în Netlify, în PRO_COMP_CODES, PRO_COMP_CODES_2 și PRO_COMP_CODES_4 (separate prin
   virgulă, spațiu sau rând nou; a doua variabilă permite adăugarea de
   coduri fără a rescrie valoarea secretă a primei); un cod scos din liste
   se închide la următoarea reverificare a aplicației. Comparația merge pe amprente de lungime fixă, ca timpul
   de răspuns să nu spună cât dintr-un cod e corect. */
function listKnown(code, names) {
  const h = s => createHash("sha256").update(s).digest();
  const want = h(code);
  let hit = false;
  const all = names.map(n => String(process.env[n] || "")).join("\n");
  for (const c of all.split(/[\s,;]+/)) {
    if (c && timingSafeEqual(h(c), want)) hit = true;
  }
  return hit;
}
function compKnown(code) { return listKnown(code, ["PRO_COMP_CODES", "PRO_COMP_CODES_2", "PRO_COMP_CODES_4"]); }
/* Coduri Enterprise: numai în ENTERPRISE_CODES (Netlify), aceleași reguli ca la comp. */
function entKnown(code) { return listKnown(code, ["ENTERPRISE_CODES"]); }

export async function stripe(path, key) {
  const ctl = new AbortController();
  const timer = setTimeout(() => ctl.abort(), 10000);
  try {
    const r = await fetch("https://api.stripe.com/v1/" + path, {
      headers: { Authorization: "Bearer " + key },
      signal: ctl.signal
    });
    const j = await r.json().catch(() => null);
    return { status: r.status, body: j };
  } finally {
    clearTimeout(timer);
  }
}

/* Din aprilie 2025 (API „basil”) sfârșitul perioadei stă pe fiecare
   element al abonamentului, nu pe abonament. Se citesc amândouă locurile,
   ca funcția să nu depindă de versiunea API a contului. */
export function periodEnd(sub) {
  const items = (sub.items && sub.items.data) || [];
  const ends = items.map(i => i.current_period_end).filter(n => typeof n === "number");
  if (typeof sub.current_period_end === "number") ends.push(sub.current_period_end);
  return ends.length ? new Date(Math.max(...ends) * 1000).toISOString() : null;
}

export function planOf(sub) {
  const items = (sub.items && sub.items.data) || [];
  for (const i of items) {
    const lk = i.price && i.price.lookup_key;
    if (lk && PLANS[lk]) return PLANS[lk];
  }
  return null;
}

/* Stările Stripe, reduse la cele trei pe care le înțelege aplicația.
   `past_due`: plata de reînnoire a eșuat și Stripe o reîncearcă — clientul
   rămâne Pro cât timp Stripe încă încearcă. */
export function statusOf(sub) {
  switch (sub.status) {
    case "active":
    case "trialing":
    case "past_due":
      return "active";
    case "canceled":
    case "unpaid":
    case "incomplete_expired":
      return "expired";
    default:                       // incomplete, paused
      return "inactive";
  }
}

function shape(sub, email) {
  const out = { ok: true, sub: sub.id, status: statusOf(sub), periodEnd: periodEnd(sub), plan: planOf(sub) };
  if (email) out.email = email;
  return out;
}

/* Plata unică: planul se citește din rândurile sesiunii (line_items),
   rambursarea din plata atașată. Dacă cheia restricționată nu are drept
   de citire pe Payment Intents, rambursarea nu se verifică — nu e un
   motiv să refuzi un client care a plătit. */
export function lifetimePlan(session) {
  const rows = (session.line_items && session.line_items.data) || [];
  for (const r of rows) {
    const lk = r.price && r.price.lookup_key;
    if (lk && LIFETIME[lk]) return LIFETIME[lk];
  }
  return null;
}

async function refunded(session, key) {
  const pi = session.payment_intent;
  const id = typeof pi === "string" ? pi : pi && pi.id;
  if (!id) return false;
  const r = await stripe("payment_intents/" + encodeURIComponent(id) + "?expand[]=latest_charge", key);
  if (r.status !== 200 || !r.body) return false;
  const ch = r.body.latest_charge;
  return !!(ch && typeof ch === "object" && ch.refunded === true);
}

async function oneTime(session, key) {
  if (session.status !== "complete" || session.payment_status !== "paid")
    return reply({ ok: false, error: "not-paid" }, 402);
  const plan = lifetimePlan(session);
  if (!plan) return reply({ ok: false, error: "wrong-product" }, 403);
  const gone = await refunded(session, key);
  const out = { ok: true, sub: session.id, status: gone ? "expired" : "active", periodEnd: null, plan };
  const email = session.customer_details && session.customer_details.email;
  if (email) out.email = email;
  return reply(out);
}

export default async (req) => {
  if (req.method !== "POST") return reply({ ok: false, error: "method" }, 405);

  let body;
  try { body = await req.json(); } catch (e) { return reply({ ok: false, error: "bad-json" }, 400); }
  const session = String((body && body.session) || "");
  const subId = String((body && body.sub) || "");

  /* Codul gratuit nu trece prin Stripe: răspunde chiar și fără cheie. */
  if (COMP.test(subId)) {
    return compKnown(subId)
      ? reply({ ok: true, sub: subId, status: "active", periodEnd: null, plan: "comp" })
      : reply({ ok: false, error: "not-found" }, 404);
  }

  if (ENT.test(subId)) {
    if (entKnown(subId)) return reply({ ok: true, sub: subId, status: "active", periodEnd: null, plan: "enterprise" });
    /* E2 (D-224): un cod cu contract în ent_licenses e și el cunoscut; contractul expirat sau dezactivat = „expired” */
    try {
      const st = supabaseStore();
      const lic = st ? await st.getLicense(codeHash(subId)) : null;
      if (lic) {
        const live = !lic.disabled && Date.parse(lic.valid_until) > Date.now();
        return reply({ ok: true, sub: subId, status: live ? "active" : "expired", periodEnd: null, plan: "enterprise" });
      }
    } catch (e) { return reply({ ok: false, error: "unreachable" }, 504); }
    return reply({ ok: false, error: "not-found" }, 404);
  }

  const key = process.env.STRIPE_SECRET_KEY;
  if (!key) return reply({ ok: false, error: "not-configured" }, 503);

  try {
    let sub, email = "";
    if (session) {
      if (!SESSION.test(session)) return reply({ ok: false, error: "bad-session" }, 400);
      const s = await stripe("checkout/sessions/" + encodeURIComponent(session) + "?expand[]=subscription&expand[]=line_items", key);
      if (s.status === 404) return reply({ ok: false, error: "not-found" }, 404);
      if (s.status !== 200 || !s.body) return reply({ ok: false, error: "stripe-" + s.status }, 502);
      if (s.body.mode === "payment") return await oneTime(s.body, key);
      if (s.body.status !== "complete") return reply({ ok: false, error: "not-paid" }, 402);
      sub = s.body.subscription;
      if (!sub || typeof sub !== "object") return reply({ ok: false, error: "no-subscription" }, 400);
      email = (s.body.customer_details && s.body.customer_details.email) || "";
    } else if (subId) {
      if (!SUB.test(subId)) return reply({ ok: false, error: "bad-sub" }, 400);
      const s = await stripe("subscriptions/" + encodeURIComponent(subId), key);
      if (s.status === 404) return reply({ ok: false, error: "not-found" }, 404);
      if (s.status !== 200 || !s.body) return reply({ ok: false, error: "stripe-" + s.status }, 502);
      sub = s.body;
    } else {
      return reply({ ok: false, error: "missing" }, 400);
    }

    if (!planOf(sub)) return reply({ ok: false, error: "wrong-product" }, 403);
    return reply(shape(sub, email));
  } catch (e) {
    return reply({ ok: false, error: "unreachable" }, 504);
  }
};

export const config = { path: "/api/pro" };
