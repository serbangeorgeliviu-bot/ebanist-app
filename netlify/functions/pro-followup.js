/* E-mailul „Cum merge?” (D-285) și întrebarea la anulare (D-289): rulează zilnic la 08:00 UTC, numai pe
   site-ul publicat. O funcție programată nu se poate chema din afară.
   Regulile și textele: _followup.js, _cancelask.js. Oprire: se șterge fișierul acesta. */
import { run, resend, openStore, configured } from "./_followup.js";
import { runCancel } from "./_cancelask.js";

export default async () => {
  if (!configured()) { console.error("pro-followup: not-configured"); return; }
  for (const [name, job] of [["pro-followup", run], ["cancel-ask", runCancel]]) {   // una căzută nu o oprește pe cealaltă
    try {
      console.log(name + ":", JSON.stringify(await job({ key: process.env.STRIPE_SECRET_KEY, store: await openStore(), send: resend })));
    } catch (e) { console.error(name + ":", e && e.message); }
  }
};

export const config = { schedule: "0 8 * * *" };
