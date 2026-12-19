/* Ebanist — cheile PUBLICE de verificare a jetonului de licență (D-248). Nu e un secret.
   Cheia privată corespunzătoare stă numai în Netlify (LICENSE_SIGNING_KEY). Rotire: se adaugă
   aici cheia nouă (alt `kid`), serverul semnează cu ea (LICENSE_KID), iar cea veche se scoate
   după ce ultimul jeton semnat cu ea a expirat (30 de zile + 14 de toleranță). */
(function (g) {
  var KEYS = {
    k1: { kty: "EC", crv: "P-256", x: "1gXcDqWPLS5BoUd8dSHzUL3460RpfNxAT-7LfT66Ais", y: "VmV7vSLql5monPQqwWbcGXK8Znri0LYZ_Co-GIifEXw" }   // generată 18.12.2026
  };
  g.EB_LICENSE_KEYS = KEYS;
  if (typeof module !== "undefined" && module.exports) module.exports = KEYS;
})(typeof window !== "undefined" ? window : globalThis);
