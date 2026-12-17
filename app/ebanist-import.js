/* ebanist-import.js — import sigur (pur, fără DOM). 5.151.0
   1) sanitizeProject(o): un proiect venit din afară (fișier .json) trece pe aici ÎNAINTE să intre în `state`.
      - scoate cheile care pot otrăvi prototipul (`__proto__`, `constructor`, `prototype`);
      - limitează adâncimea, numărul de piese și lungimea textelor;
      - piesele: lung/larg/pz devin numere finite în limite; textele devin șiruri fără caractere de control;
      - NU atinge geometria: nu recalculează, nu rotunjește, nu mută nimic (D-39).
      Randarea rămâne protejată de `esc()`; asta e a doua centură.
   (CSV/TSV: parserul e `ebanist-csv.js`, D-234.) */
(function (root) {
"use strict";

var BAD_KEYS = { "__proto__": 1, "constructor": 1, "prototype": 1 };
var MAX_DEPTH = 24, MAX_PIECES = 5000, MAX_STR = 4000, MAX_NODES = 400000;
var DIM_MAX = 20000;   // mm: peste un panou de 20 m nu e piesă

function cleanStr(s, max) {
  s = String(s == null ? "" : s).replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F\u202A-\u202E\u2066-\u2069]/g, "");
  return s.length > (max || MAX_STR) ? s.slice(0, max || MAX_STR) : s;
}
function num(v) {
  var n = typeof v === "number" ? v : parseFloat(String(v == null ? "" : v).replace(",", "."));
  return isFinite(n) ? n : NaN;
}

/* copie profundă, fără chei periculoase, cu plafoane; textele sunt curățate de caractere de control */
function deepClean(v, depth, ctx) {
  if (ctx.nodes++ > MAX_NODES) { ctx.truncated = true; return null; }
  if (v == null) return v;
  var t = typeof v;
  if (t === "string") return cleanStr(v);
  if (t === "number") return isFinite(v) ? v : null;
  if (t === "boolean") return v;
  if (t !== "object") return null;
  if (depth > MAX_DEPTH) { ctx.truncated = true; return null; }
  var out, i;
  if (Array.isArray(v)) {
    out = [];
    for (i = 0; i < v.length; i++) out.push(deepClean(v[i], depth + 1, ctx));
    return out;
  }
  out = {};
  for (var k in v) {
    if (!Object.prototype.hasOwnProperty.call(v, k)) continue;
    if (BAD_KEYS[k]) { ctx.dropped++; continue; }
    out[cleanStr(k, 120)] = deepClean(v[k], depth + 1, ctx);
  }
  return out;
}

/* o: obiectul parsat din JSON. Întoarce {ok, project, warnings[]}; ok:false = nu e proiect. */
function sanitizeProject(o) {
  var warnings = [];
  if (!o || typeof o !== "object" || Array.isArray(o)) return { ok: false, project: null, warnings: warnings, reason: "shape" };
  if (typeof o.name !== "string" || !Array.isArray(o.pieces)) return { ok: false, project: null, warnings: warnings, reason: "shape" };
  var ctx = { nodes: 0, dropped: 0, truncated: false };
  var p = deepClean(o, 0, ctx);
  if (ctx.dropped) warnings.push("keys:" + ctx.dropped);
  if (ctx.truncated) warnings.push("truncated");
  p.name = cleanStr(p.name, 200).trim() || "Import";
  if (p.client != null) p.client = cleanStr(p.client, 200);
  if (p.pieces.length > MAX_PIECES) { p.pieces = p.pieces.slice(0, MAX_PIECES); warnings.push("pieces-cap"); }
  var bad = 0, keep = [];
  for (var i = 0; i < p.pieces.length; i++) {
    var x = p.pieces[i];
    if (!x || typeof x !== "object" || Array.isArray(x)) { bad++; continue; }
    var L = num(x.lung), W = num(x.larg), pz = num(x.pz);
    /* o piesă fără cote valide nu se repară din ochi: se scoate și se spune */
    if (!(L > 0 && L <= DIM_MAX && W > 0 && W <= DIM_MAX)) { bad++; continue; }
    x.lung = L; x.larg = W;                       // fără rotunjire: precizia rămâne (D, regula milimetrilor)
    x.pz = pz >= 1 ? Math.min(Math.floor(pz), 9999) : 1;
    x.modulo = cleanStr(x.modulo, 200); x.elemento = cleanStr(x.elemento, 200);
    /* câmpuri-șir mereu prezente: lista le citește direct (un proiect fără `materiale` bloca randarea listei) */
    x.materiale = cleanStr(x.materiale, 200);
    x.bordo = cleanStr(x.bordo, 40);
    keep.push(x);
  }
  if (bad) warnings.push("pieces-bad:" + bad);
  p.pieces = keep;
  return { ok: true, project: p, warnings: warnings };
}

root.EBImport = { sanitizeProject: sanitizeProject };
})(typeof globalThis !== "undefined" ? globalThis : this);
