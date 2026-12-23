/* GET /api/health (D-286): o singură adresă pentru monitorul extern.
   200 {"ok":true} = totul răspunde; 503 {"ok":false,"down":[…]} = ce e căzut.
   Aceleași verificări ca tools/uptime-check.sh: numai GET, fără Stripe, fără
   scrieri. Funcțiile se recunosc după răspunsul la metoda greșită (405 +
   "method"). Un singur 200/503, pentru că monitoarele gratuite iau 405 drept
   cădere. Răspunsul se ține 60 s în CDN, ca adresa să nu poată fi folosită
   la înmulțit cereri. */
const BASE = "https://ebanist.com";
/* adresa și cheia PUBLICĂ din app/index.html (testul le compară) */
export const SB_URL = "https://drefnfezicawljkfsqsm.supabase.co";
export const SB_KEY = "sb_publishable_3dDu3Pbva2V6ypxVF1yRfg_aOtyl4PM";

const sb = { apikey: SB_KEY };
export const CHECKS = [
  { name: "app", url: BASE + "/app/", ok: [200], must: "APP_VER" },
  { name: "api-pro", url: BASE + "/api/pro", ok: [405], must: '"method"' },
  { name: "api-account", url: BASE + "/api/pro-account", ok: [405], must: '"method"' },
  { name: "api-ai", url: BASE + "/api/ai", ok: [405], must: '"method"' },
  { name: "api-funnel", url: BASE + "/api/funnel", ok: [403, 404] },
  { name: "supabase-auth", url: SB_URL + "/auth/v1/health", ok: [200], headers: sb },
  { name: "supabase-db", url: SB_URL + "/rest/v1/profiles?select=id&limit=1", ok: [200], must: "[", headers: sb }
];

/* a doua încercare: o pornire la rece sau un pachet pierdut nu e o cădere */
async function alive(c, tries = 2) {
  for (let i = 0; i < tries; i++) {
    try {
      const r = await fetch(c.url, { headers: c.headers || {}, signal: AbortSignal.timeout(4000) });
      const body = await r.text();
      if (c.ok.includes(r.status) && (!c.must || body.includes(c.must))) return true;
    } catch (e) { /* se reîncearcă */ }
  }
  return false;
}

export default async req => {
  const headers = { "Content-Type": "application/json; charset=utf-8", "X-Robots-Tag": "noindex", "Cache-Control": "no-store" };
  if (req.method !== "GET" && req.method !== "HEAD")
    return new Response('{"ok":false,"error":"method"}', { status: 405, headers });
  const up = await Promise.all(CHECKS.map(c => alive(c)));
  const down = CHECKS.filter((c, i) => !up[i]).map(c => c.name);
  headers["Netlify-CDN-Cache-Control"] = "public, max-age=60";
  return new Response(req.method === "HEAD" ? null : JSON.stringify(down.length ? { ok: false, down } : { ok: true }),
    { status: down.length ? 503 : 200, headers });
};

export const config = { path: "/api/health" };
