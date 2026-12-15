/* =====================================================================
   POST /api/ent — licența Enterprise cu posturi (E2, D-224)
     { action: "activate"|"status"|"release", code: "ent_…", deviceId, deviceName }
   Logica e în `_ent.js` (pură, cu teste). Aici sunt doar legăturile cu
   lumea: tabelele Supabase (cheia `service_role`, numai în Netlify) și
   cheia de semnare a biletelor.

   Variabile (numai nume aici; valorile stau în Netlify, vezi
   01-arhitectura/Ebanist-Secrete-Registru-v1.md din ebanist-hq):
     SUPABASE_SERVICE_ROLE_KEY  secret — fără ea nu există contracte, rămâne
                                 codul din D-212 (`ENTERPRISE_CODES`)
     ENT_SIGN_KEY               secret — cheia privată ECDSA P-256 (JWK, JSON)
     SUPABASE_URL               opțional, ca la /api/pro-account
   ===================================================================== */
import { handleEnt } from "./_ent.js";
import { supabaseStore } from "./_ent_store.js";

const JSON_HEADERS = { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store", "X-Robots-Tag": "noindex" };
const reply = (b, s = 200) => new Response(JSON.stringify(b), { status: s, headers: JSON_HEADERS });

function legacyKnown(code) {
  const raw = String(process.env.ENTERPRISE_CODES || "");
  return raw.split(/[\s,;]+/).filter(Boolean).includes(code);
}

let signKey = null;
async function sign(p64) {
  const raw = process.env.ENT_SIGN_KEY;
  if (!raw) return null;
  if (!signKey) signKey = await crypto.subtle.importKey("jwk", JSON.parse(raw), { name: "ECDSA", namedCurve: "P-256" }, false, ["sign"]);
  return new Uint8Array(await crypto.subtle.sign({ name: "ECDSA", hash: "SHA-256" }, signKey, new TextEncoder().encode(p64)));
}

export default async (req) => {
  if (req.method !== "POST") return reply({ ok: false, error: "method" }, 405);
  let body;
  try { body = await req.json(); } catch (e) { return reply({ ok: false, error: "bad-json" }, 400); }
  try {
    const r = await handleEnt(body, { store: supabaseStore(), sign, now: Date.now(), legacyKnown });
    return reply(r.body, r.status);
  } catch (e) {
    return reply({ ok: false, error: "unreachable" }, 504);
  }
};

export const config = { path: "/api/ent" };
