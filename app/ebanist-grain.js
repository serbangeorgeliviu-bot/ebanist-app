/* ebanist-grain.js — «Fibră continuă» (D-277): fronturi tăiate una după alta din aceeași fâșie, ca desenul lemnului să curgă peste ele (pur, fără DOM).
   ---------------------------------------------------------------------
   Modelul, pe proiect: `p.grainSets = [{ id, name, grain, pos, len, parts:[{ id, mod, el, L, W, mat }] }]`.
     grain = fibra pe mobilă: "h" orizontală | "v" verticală
     pos   = cum stau piesele pe mobilă: "side" una lângă alta (1 = stânga) | "stack" una peste alta (1 = sus)
     len   = ce e «lungimea» din listă la aceste piese: "h" înălțimea (așa ies fronturile din Constructor) | "w" lățimea
     parts = piesele, ÎN ORDINE; una pe bucată (un rând cu 3 bucăți poate apărea de 3 ori)
   O piesă se regăsește după id; după regenerarea corpului id-urile se schimbă, deci apoi după corp + nume + cote + material,
   iar dacă s-au schimbat cotele, numai când corpul are un singur rând cu acel nume. Altfel setul e incomplet și se spune — nu se ghicește.
   Nu atinge piesele și cotele lor. Pe coală fibra merge pe lungime (x), ca la `x.grain` din ebanist-nest.js.

     list(p)                         → seturile valide        add(p, opțiuni, rânduri, id, cutLW) / remove(p, id)
     resolve(p)                      → [{ set, refs, missing, err }]     err: null | "missing" | "mat" | "few"
     layout(refs, set, cutLW)        → { axis, w, h, parts:[{ref,w,h,swap}], err }   err: null | "dim"
     forNest(p, etichetă, cutLW)     → grupurile pentru EBNest.nest
     used(p, exceptId)               → Map rând → câte bucăți sunt deja în seturi
     marks(p, cutLW)                 → Map rând → ["A1","A2",…] (bucățile rândului, în ordinea seturilor) */
(function (root) {
"use strict";
var MAX = 60, MAXP = 24, TOL = 0.05;

function normMat(m) { return String(m == null ? "" : m).toLowerCase().replace(/\s+/g, " ").trim(); }
function txt(v, n) { return String(v == null ? "" : v).replace(/[\u0000-\u001f\u007f<>]/g, "").slice(0, n); }
function same(a, b) { return Math.abs(a - b) <= TOL; }

function cleanPart(x) {
  if (!x || typeof x !== "object") return null;
  var L = +x.L, W = +x.W;
  if (!(L > 0) || !(W > 0) || !isFinite(L) || !isFinite(W)) return null;
  return { id: txt(x.id, 60), mod: txt(x.mod, 200), el: txt(x.el, 200), L: L, W: W, mat: txt(x.mat, 200) };
}
function clean(s) {
  if (!s || typeof s !== "object" || !Array.isArray(s.parts)) return null;
  var parts = s.parts.map(cleanPart);
  if (parts.length < 2 || parts.length > MAXP || parts.some(function (x) { return !x; })) return null;
  return { id: txt(s.id, 40), name: /^[A-Z]{1,2}$/.test(s.name) ? s.name : "?",
           grain: s.grain === "v" ? "v" : "h", pos: s.pos === "stack" ? "stack" : "side", len: s.len === "w" ? "w" : "h", parts: parts };
}
function list(p) { return (p && Array.isArray(p.grainSets) ? p.grainSets : []).map(clean).filter(Boolean).slice(0, MAX); }

function partOf(x) { return { id: String(x.id), mod: txt(x.modulo, 200), el: txt(x.elemento, 200), L: +x.lung, W: +x.larg, mat: txt(x.materiale, 200) }; }

function letter(i) { return i < 26 ? String.fromCharCode(65 + i) : String.fromCharCode(64 + Math.floor(i / 26)) + String.fromCharCode(65 + i % 26); }
function freeName(p) {
  var taken = {}; list(p).forEach(function (s) { taken[s.name] = 1; });
  for (var i = 0; ; i++) if (!taken[letter(i)]) return letter(i);
}

/* rândul piesei `a` din set; `left(rând)` spune câte bucăți libere mai are */
function find(pieces, a, left) {
  var i, x, byName = [];
  for (i = 0; i < pieces.length; i++) if (String(pieces[i].id) === a.id) return left(pieces[i]) > 0 ? pieces[i] : null;
  for (i = 0; i < pieces.length; i++) {
    x = pieces[i];
    if (txt(x.modulo, 200) !== a.mod || txt(x.elemento, 200) !== a.el) continue;
    byName.push(x);
    if (same(+x.lung, a.L) && same(+x.larg, a.W) && normMat(txt(x.materiale, 200)) === normMat(a.mat) && left(x) > 0) return x;
  }
  return byName.length === 1 && left(byName[0]) > 0 ? byName[0] : null;
}

function resolve(p) {
  var pieces = (p && p.pieces) || [], used = new Map();
  var left = function (x) { return Math.max(0, x.pz | 0) - (used.get(x) || 0); };
  return list(p).map(function (s) {
    var refs = [], missing = 0;
    s.parts.forEach(function (a) {
      var x = find(pieces, a, left);
      if (x) { used.set(x, (used.get(x) || 0) + 1); refs.push(x); } else missing++;
    });
    var err = missing ? "missing" : refs.length < 2 ? "few"
      : refs.some(function (x) { return normMat(x.materiale) !== normMat(refs[0].materiale); }) ? "mat" : null;
    return { set: s, refs: refs, missing: missing, err: err };
  });
}

/* cum stau piesele în fâșie: w = pe lungimea colii (pe fibră), h = de-a curmezișul.
   Capăt la capăt pe fibră (axis "x"): orizontală + una lângă alta, sau verticală + una peste alta. Altfel una sub alta pe coală ("y"). */
function layout(refs, s, cutLW) {
  var axis = (s.grain === "h") === (s.pos === "side") ? "x" : "y";
  var swap = (s.grain === "v") !== (s.len === "h");               // fibra merge pe «lățimea» din listă
  var parts = refs.map(function (x) {
    var c = cutLW ? cutLW(x) : { L: +x.lung, W: +x.larg };
    return { ref: x, w: swap ? c.W : c.L, h: swap ? c.L : c.W, swap: swap };
  });
  var k = axis === "x" ? "h" : "w", v = parts.map(function (q) { return q[k]; });
  var mx = Math.max.apply(null, v), mn = Math.min.apply(null, v);
  return { axis: axis, swap: swap, parts: parts, shared: mx, err: mx - mn > TOL ? "dim" : null };
}
/* mărimea fâșiei, cu lama între piese */
function size(l, kerf) {
  var k = l.axis === "x" ? "w" : "h", sum = l.parts.reduce(function (a, q) { return a + q[k]; }, 0) + (l.parts.length - 1) * (kerf || 0);
  return l.axis === "x" ? { w: sum, h: l.shared } : { w: l.shared, h: sum };
}

function forNest(p, label, cutLW) {
  if (!p || !Array.isArray(p.grainSets) || !p.grainSets.length) return [];
  var k = normMat(label), out = [];
  resolve(p).forEach(function (r) {
    if (r.err || normMat(r.refs[0].materiale) !== k) return;
    var l = layout(r.refs, r.set, cutLW);
    if (!l.err) out.push({ id: r.set.id, name: r.set.name, axis: l.axis, parts: l.parts });
  });
  return out;
}

function used(p, exceptId) {
  var m = new Map();
  resolve(p).forEach(function (r) { if (r.set.id !== exceptId) r.refs.forEach(function (x) { m.set(x, (m.get(x) || 0) + 1); }); });
  return m;
}
function marks(p, cutLW) {
  var m = new Map();
  if (!p || !Array.isArray(p.grainSets) || !p.grainSets.length) return m;
  resolve(p).forEach(function (r) {
    if (r.err || layout(r.refs, r.set, cutLW).err) return;
    r.refs.forEach(function (x, i) { var a = m.get(x) || []; a.push(r.set.name + (i + 1)); m.set(x, a); });
  });
  return m;
}

/* refs = rândurile alese, în ordine */
function add(p, o, refs, id, cutLW) {
  if (!p) return { ok: false, error: "project" };
  if (!refs || refs.length < 2) return { ok: false, error: "few" };
  if (refs.length > MAXP || list(p).length >= MAX) return { ok: false, error: "max" };
  if (refs.some(function (x) { return normMat(x.materiale) !== normMat(refs[0].materiale); })) return { ok: false, error: "mat" };
  var u = used(p), over = false;
  refs.forEach(function (x) { var n = (u.get(x) || 0) + 1; u.set(x, n); if (n > (x.pz | 0)) over = true; });
  if (over) return { ok: false, error: "missing" };
  var s = clean({ id: id, name: freeName(p), grain: o.grain, pos: o.pos, len: o.len, parts: refs.map(partOf) });
  if (!s) return { ok: false, error: "few" };
  if (layout(refs, s, cutLW).err) return { ok: false, error: "dim" };
  p.grainSets = list(p).concat([s]);
  return { ok: true, set: s };
}
function remove(p, id) {
  if (!p || !Array.isArray(p.grainSets)) return false;
  var n = p.grainSets.length;
  p.grainSets = p.grainSets.filter(function (s) { return s && s.id !== id; });
  var gone = p.grainSets.length < n;
  if (!p.grainSets.length) delete p.grainSets;
  return gone;
}

root.EBGrain = { MAX: MAX, MAXP: MAXP, list: list, resolve: resolve, layout: layout, size: size, forNest: forNest, used: used, marks: marks, add: add, remove: remove, normMat: normMat };
})(typeof globalThis !== "undefined" ? globalThis : this);
