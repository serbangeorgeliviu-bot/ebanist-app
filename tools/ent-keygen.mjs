/* Generează perechea ECDSA P-256 pentru biletele Enterprise (E2, D-224).
 *   node tools/ent-keygen.mjs
 * Tipărește pe stdout: (1) cheia PRIVATĂ (JWK, o linie) → se pune ca variabila
 * ENT_SIGN_KEY în Netlify, secret; NU se scrie în repo; (2) cheia PUBLICĂ → se pune
 * în `app/ebanist-ticket.js` (PUBKEY). Nimic nu se salvează pe disc. */
import { webcrypto as c } from "node:crypto";
const k = await c.subtle.generateKey({ name: "ECDSA", namedCurve: "P-256" }, true, ["sign", "verify"]);
const priv = await c.subtle.exportKey("jwk", k.privateKey);
const pub = await c.subtle.exportKey("jwk", k.publicKey);
console.log("ENT_SIGN_KEY (secret, numai în Netlify):\n" + JSON.stringify(priv));
console.log("\nPUBKEY (în app/ebanist-ticket.js):\n" + JSON.stringify({ kty: pub.kty, crv: pub.crv, x: pub.x, y: pub.y }));
