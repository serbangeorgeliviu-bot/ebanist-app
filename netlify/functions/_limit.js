/* =====================================================================
   Ebanist — limitator de cereri, comun funcțiilor (D-243)
   ---------------------------------------------------------------------
   hit(scope, id, windowMs, max) → true = cererea încape în limită.

   Două numărătoare, ambele în același apel:
     1. memoria instanței (Map) — mereu; oprește o rafală pe aceeași
        instanță și funcționează și când Blobs nu răspunde;
     2. Netlify Blobs — partajat între instanțe, fereastra fixă.
   Cererea e refuzată dacă UNUL din ele a depășit limita. Dacă Blobs
   cade, rămâne cel din memorie (nu se deschide larg, nu se blochează
   toată lumea). Numărătoarea din Blobs nu e atomică: poate lăsa să
   treacă câteva cereri peste limită într-o rafală, nu mii.
   Nu păstrează adrese sau coduri în clar: cheia e un hash.
   ===================================================================== */
import { createHash } from "node:crypto";

const mem = new Map();
export function _resetLimits() { mem.clear(); }

const sha = s => createHash("sha256").update(String(s)).digest("hex").slice(0, 32);

export async function hit(scope, id, windowMs, max) {
  const slot = Math.floor(Date.now() / windowMs);
  const key = scope + "-" + sha(id) + "-" + slot;
  const now = Date.now();
  if (mem.size > 5000) for (const [k, v] of mem) if (v.until < now) mem.delete(k);
  const m = mem.get(key) || { n: 0, until: (slot + 1) * windowMs };
  m.n++; mem.set(key, m);
  if (m.n > max) return false;
  try {
    const { getStore } = await import("@netlify/blobs");
    const st = getStore({ name: "ebanist-limits", consistency: "strong" });
    const n = (await st.get(key, { type: "json" })) || 0;
    if (n >= max) return false;
    await st.setJSON(key, n + 1);
  } catch (e) { /* Blobs indisponibil: rămâne numărătoarea din memorie */ }
  return true;
}

/* IP-ul clientului, așa cum îl dă Netlify. Fără IP → "?" (o găleată comună). */
export function clientIp(req) {
  return String(req.headers.get("x-nf-client-connection-ip") ||
    (req.headers.get("x-forwarded-for") || "").split(",")[0] || "?").trim();
}

export const HOUR = 3600000, DAY = 86400000;
