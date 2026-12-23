/* E-mailul „Cum merge?” (D-285): rulează zilnic la 08:00 UTC, numai pe
   site-ul publicat. O funcție programată nu se poate chema din afară.
   Regulile și textul: _followup.js. Oprire: se șterge fișierul acesta. */
import { run, resend, openStore, configured } from "./_followup.js";

export default async () => {
  if (!configured()) { console.error("pro-followup: not-configured"); return; }
  try {
    console.log("pro-followup:", JSON.stringify(await run({ key: process.env.STRIPE_SECRET_KEY, store: await openStore(), send: resend })));
  } catch (e) { console.error("pro-followup:", e && e.message); }
};

export const config = { schedule: "0 8 * * *" };
