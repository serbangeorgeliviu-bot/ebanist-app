/* ebanist-pricing.js — devizul flexibil (D-204, pur).
   p.pricing (opțional): {margin?, iva?, disc?:{type:"pct"|"abs",v}, lines?:[{label,amt}], validity?:zile}
   Fără p.pricing rezultatul e identic cu devizul de până acum. Liniile libere și rabatul sunt NETE (fără TVA). */
(function (root) {
"use strict";
function num(x) { x = typeof x === "string" ? parseFloat(String(x).replace(",", ".")) : x; return isFinite(x) ? +x : null; }
function clean(pr) {
  const o = {};
  if (!pr || typeof pr !== "object") return o;
  const m = num(pr.margin), v = num(pr.iva), d = num(pr.validity);
  if (m != null && m >= 0 && m <= 500) o.margin = m;
  if (v != null && v >= 0 && v <= 50) o.iva = v;
  if (d != null && d >= 1 && d <= 365) o.validity = Math.round(d);
  if (pr.disc && (pr.disc.type === "pct" || pr.disc.type === "abs")) {
    const x = num(pr.disc.v);
    if (x != null && x > 0 && (pr.disc.type === "abs" || x <= 100)) o.disc = { type: pr.disc.type, v: x };
  }
  const L = (Array.isArray(pr.lines) ? pr.lines : []).map(l => ({ label: String((l && l.label) || "").trim().slice(0, 80), amt: num(l && l.amt) }))
    .filter(l => l.amt != null && l.amt !== 0 && (l.label || l.amt));
  if (L.length) o.lines = L.slice(0, 12);
  return o;
}
function compute(netto, S, pr) {
  const c = clean(pr);
  const margin = c.margin != null ? c.margin : ((S && S.margin) || 0);
  const iva = c.iva != null ? c.iva : ((S && S.iva) || 0);
  const base = netto * (1 + margin / 100);
  const lines = c.lines || [];
  const extras = lines.reduce((s, l) => s + l.amt, 0);
  const gross = base + extras;
  let disc = 0;
  if (c.disc) disc = c.disc.type === "pct" ? gross * c.disc.v / 100 : c.disc.v;
  disc = Math.min(Math.max(disc, 0), Math.max(gross, 0));
  const prezzo = gross - disc;
  return { margin, iva, base, lines, extras, gross, disc, discDef: c.disc || null, prezzo,
           ivaAmt: prezzo * iva / 100, validity: c.validity || 30, custom: !!(c.margin != null || c.iva != null || c.disc || lines.length || c.validity) };
}
root.EBPricing = { clean: clean, compute: compute };
})(typeof globalThis !== "undefined" ? globalThis : this);
