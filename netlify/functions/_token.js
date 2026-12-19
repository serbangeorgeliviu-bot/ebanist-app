/* =====================================================================
   Ebanist — jeton de licență semnat de server (D-248, faza a)
   ---------------------------------------------------------------------
   Format compact, ca JWT: base64url(antet).base64url(conținut).base64url(semnătură)
     antet     {"alg":"ES256","kid":"k1"}
     conținut  {"v":1,"sub":<sha256(cod)[:16]>,"plan":…,"status":"active","iat":…,"exp":…}
     semnătură ECDSA P-256 / SHA-256, în formă brută r||s (IEEE P1363): exact ce verifică
               WebCrypto în browser, fără conversie DER.
   Cheia privată: LICENSE_SIGNING_KEY (Netlify, secret) = PKCS8 DER în base64 SAU PEM.
   Cheia publică: app/config/license-keys.js, pe `kid`.
   Fără cheie în mediu → `issue()` întoarce null și răspunsul rămâne cel de dinainte:
   semnarea nu poate strica niciodată verificarea unei licențe.
   `sub` e un hash: jetonul nu devine un al doilea loc unde stă codul de activare.
   ===================================================================== */
import { createHash, createPrivateKey, createSign } from "node:crypto";

export const TOKEN_DAYS = 30;     // valabilitatea unui jeton
export const GRACE_DAYS = 14;     // toleranța existentă (GRACE_MS din ebanist-license.js)
const DAY = 864e5;

const b64u = b => Buffer.from(b).toString("base64url");

function loadKey(raw) {
  const s = String(raw || "").trim();
  if (!s) return null;
  try {
    if (s.includes("BEGIN")) return createPrivateKey(s.replace(/\\n/g, "\n"));
    return createPrivateKey({ key: Buffer.from(s, "base64"), format: "der", type: "pkcs8" });
  } catch (e) { return null; }
}

/* exp = min(iat + 30 zile, periodEnd + 14 zile); fără periodEnd (comp, ent, Founders): iat + 30 zile. */
export function expiry(iatMs, periodEnd) {
  let exp = iatMs + TOKEN_DAYS * DAY;
  const pe = periodEnd ? Date.parse(periodEnd) : NaN;
  if (isFinite(pe)) exp = Math.min(exp, pe + GRACE_DAYS * DAY);
  return exp;
}

export const subHash = code => createHash("sha256").update(String(code)).digest("hex").slice(0, 16);

/* Jeton pentru un răspuns /api/pro cu status "active"; null dacă nu se poate sau nu trebuie. */
export function issue(body, env = process.env, now = Date.now()) {
  if (!body || body.ok !== true || body.status !== "active" || !body.sub) return null;
  const key = loadKey(env.LICENSE_SIGNING_KEY);
  if (!key) return null;
  const kid = String(env.LICENSE_KID || "k1");
  const iat = Math.floor(now / 1000);
  const exp = Math.floor(expiry(now, body.periodEnd) / 1000);
  if (exp <= iat) return null;
  const head = b64u(JSON.stringify({ alg: "ES256", kid }));
  const pay = b64u(JSON.stringify({ v: 1, sub: subHash(body.sub), plan: body.plan || null, status: "active", iat, exp }));
  const sig = createSign("SHA256").update(head + "." + pay).sign({ key, dsaEncoding: "ieee-p1363" });
  return head + "." + pay + "." + b64u(sig);
}
