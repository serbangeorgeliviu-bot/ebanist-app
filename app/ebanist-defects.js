/* ebanist-defects.js — zone de defect pe coală (D-233): lista de pe proiect, validare, parsare (pur, fără DOM).
   ---------------------------------------------------------------------
   Modelul, pe proiect: `p.defects = [{ id, mat, sheet, x, y, w, h, note }]`, în mm.
     mat    = materialul (eticheta din rândurile pieselor; se compară fără majuscule și cu spații strânse)
     sheet  = 0 → fiecare coală întreagă a materialului; n ≥ 1 → a n-a coală întreagă folosită în planul de debitare
     x, y   = colțul stânga-sus al zonei, de la colțul stânga-sus al colii în formatul ei (x pe lungime, y pe lățime)
     w, h   = lățimea (pe x) și înălțimea (pe y) zonei
   Cotele se țin cu precizie completă; rotunjirea la 0,1 mm e doar la afișare. Nu atinge piesele și cotele lor:
   algoritmul din ebanist-nest.js tratează zona ca regiune ocupată (cu lama) și o desenează pe schemă.

     clean(raw) → defect curat sau null      list(p) → defectele valide ale proiectului
     forMat(lista, eticheta) → ale materialului      validate(d, L, l) → null | "num" | "size" | "out"
     num("12,5") → 12.5 (NaN dacă nu e număr)        add(p, câmpuri, id, L, l) → {ok, error, d}      remove(p, id) */
(function (root) {
"use strict";

var MAX = 200;

function normMat(m) { return String(m == null ? "" : m).toLowerCase().replace(/\s+/g, " ").trim(); }
/* text liber: fără caractere de control și fără < > (se afișează oricum prin esc(), dar nu are ce căuta în date) */
function txt(v, n) { return String(v == null ? "" : v).replace(/[\u0000-\u001f\u007f<>]/g, "").replace(/\s+/g, " ").trim().slice(0, n); }

/* număr cu punct sau virgulă zecimală; "1 200,5" și "1.200,5" nu sunt acceptate (ambiguu) */
function num(v) {
  if (typeof v === "number") return isFinite(v) ? v : NaN;
  var s = String(v == null ? "" : v).trim().replace(/\s+/g, "").replace(",", ".");
  if (!/^[+-]?(\d+(\.\d*)?|\.\d+)$/.test(s)) return NaN;
  return parseFloat(s);
}

function clean(raw) {
  if (!raw || typeof raw !== "object") return null;
  var x = num(raw.x), y = num(raw.y), w = num(raw.w), h = num(raw.h);
  var sheet = raw.sheet == null || raw.sheet === "" ? 0 : Math.floor(num(raw.sheet));
  if (!isFinite(x) || !isFinite(y) || !isFinite(w) || !isFinite(h) || !isFinite(sheet)) return null;
  if (w <= 0 || h <= 0 || x < 0 || y < 0 || sheet < 0 || sheet > 9999) return null;
  var mat = txt(raw.mat, 120); if (!mat) return null;
  return { id: txt(raw.id, 40), mat: mat, sheet: sheet, x: x, y: y, w: w, h: h, note: txt(raw.note, 80) };
}
function list(p) {
  var a = p && Array.isArray(p.defects) ? p.defects : [];
  return a.map(clean).filter(Boolean).slice(0, MAX);
}
function forMat(l, label) {
  var k = normMat(label);
  return (Array.isArray(l) ? l : []).map(clean).filter(function (d) { return d && normMat(d.mat) === k; });
}

/* null = bună. num: câmp lipsă/nenumeric; size: lățime/înălțime ≤ 0 sau coordonată negativă; out: iese din coala L×l */
function validate(d, L, W) {
  var x = num(d && d.x), y = num(d && d.y), w = num(d && d.w), h = num(d && d.h);
  if (!isFinite(x) || !isFinite(y) || !isFinite(w) || !isFinite(h)) return "num";
  if (w <= 0 || h <= 0 || x < 0 || y < 0) return "size";
  if (L > 0 && W > 0 && (x + w > L + 1e-9 || y + h > W + 1e-9)) return "out";
  return null;
}

function add(p, f, id, L, W) {
  if (!p) return { ok: false, error: "project" };
  var cur = list(p);
  if (cur.length >= MAX) return { ok: false, error: "max" };
  var d = clean({ id: id, mat: f.mat, sheet: f.sheet, x: f.x, y: f.y, w: f.w, h: f.h, note: f.note });
  if (!d) {
    var e = !txt(f.mat, 120) ? "mat" : validate(f, 0, 0);
    return { ok: false, error: e || "num" };
  }
  var err = validate(d, L, W); if (err) return { ok: false, error: err };
  p.defects = cur.concat([d]);
  return { ok: true, d: d };
}
function remove(p, id) {
  if (!p || !Array.isArray(p.defects)) return false;
  var n = p.defects.length;
  p.defects = p.defects.filter(function (d) { return !d || d.id !== id; });
  if (!p.defects.length) delete p.defects;
  return p.defects ? p.defects.length < n : n > 0;
}

root.EBDefects = { MAX: MAX, normMat: normMat, num: num, clean: clean, list: list, forMat: forMat, validate: validate, add: add, remove: remove };
})(typeof globalThis !== "undefined" ? globalThis : this);
