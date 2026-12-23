/* =====================================================================
   Ebanist — citirea din Stripe, comună funcțiilor Pro
   ---------------------------------------------------------------------
   Stă separat de pro.js dintr-un motiv de împachetare, nu de gust:
   Netlify tratează și fișierele `_*.js` drept funcții (vechi, v1). Dacă
   unul importă o funcție adevărată (`pro.js`), aceasta rămâne în memoria
   împachetatorului netransformată, iar pachetul ei iese fără `pro.mjs`:
   /api/pro a răspuns 502 pe 23.12.2026. Regula: un `_*.js` importă numai
   alte `_*.js` (test/fn-bundle.test.mjs).
   ===================================================================== */

/* Numai prețurile lui Ebanist Pro deblochează Ebanist: pe același cont
   Stripe pot apărea mâine și alte produse (Plaquist, Voltist). Cheia de
   căutare (lookup key) e pusă pe preț în cruscotto. */
const PLANS = { ebanist_pro_monthly: "monthly", ebanist_pro_yearly: "yearly" };
/* Prețurile de plată unică care dau Pro pe viață. */
const LIFETIME = { ebanist_pro_founders: "founders" };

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

export function planOf(sub) {
  const items = (sub.items && sub.items.data) || [];
  for (const i of items) {
    const lk = i.price && i.price.lookup_key;
    if (lk && PLANS[lk]) return PLANS[lk];
  }
  return null;
}

export function lifetimePlan(session) {
  const rows = (session.line_items && session.line_items.data) || [];
  for (const r of rows) {
    const lk = r.price && r.price.lookup_key;
    if (lk && LIFETIME[lk]) return LIFETIME[lk];
  }
  return null;
}
