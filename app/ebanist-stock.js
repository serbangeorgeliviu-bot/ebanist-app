/* ebanist-stock.js — stocul de plăci și resturi: scădere automată, înregistrare pe lucrare, etichetă de rest (M1, D-228; pur, fără DOM).
   Stocul e o listă `{id, mat, L, W, n}` (L ≥ W): o coală întreagă are L×W = formatul materialului, un rest are orice format mai mic.
   `plan` citește rezultatul optimizării (nest) și spune ce rest din stoc se consumă și ce rest nou rămâne; `apply` scade și adaugă,
   o singură dată pe lucrare (`sig` e cheia: aceeași lucrare, același plan = nimic de făcut); `undo` readuce stocul.
   Nimic nu se rotunjește sub 1 mm și nimic nu se scrie în distinctă: stocul nu atinge geometria. */
(function (root) {
  "use strict";
  var BASE = "https://ebanist.com/app/#r=";
  var ID_RE = /^[A-Za-z0-9_-]{3,40}$/;

  function r0(v) { return Math.round(+v); }
  function ord(L, W) { L = r0(L); W = r0(W); return L >= W ? { L: L, W: W } : { L: W, W: L }; }
  function key(m, L, W) { var o = ord(L, W); return m + "\u0001" + o.L + "x" + o.W; }
  function fnv(t) { var h = 0x811c9dc5; t = String(t); for (var i = 0; i < t.length; i++) { h ^= t.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; } return h.toString(16); }
  function clone(list) { return (Array.isArray(list) ? list : []).filter(function (r) { return r && r.L > 0 && r.W > 0 && (r.n | 0) > 0; }).map(function (r) { return { id: r.id, mat: r.mat, L: r.L, W: r.W, n: r.n | 0 }; }); }

  /* runs: [{mat, panels:[{stock:{id,L,W}|null, free:[{w,h}]}]}] — exact ce dă nest() pe fiecare material.
     Un rest nou se păstrează numai dacă latura lui mică ≥ stockMin (aceeași soglie ca „Pune în stoc"). */
  function plan(runs, stockMin) {
    var min = Math.max(1, +stockMin || 0), used = {}, add = {}, neu = {};
    (runs || []).forEach(function (run) {
      (run.panels || []).forEach(function (pan) {
        if (pan.stock) {
          var s = pan.stock, k = s.id + "\u0001" + run.mat, e = used[k];
          if (!e) e = used[k] = { id: s.id, mat: run.mat, L: ord(s.L, s.W).L, W: ord(s.L, s.W).W, n: 0 };
          e.n++;
        } else neu[run.mat] = (neu[run.mat] || 0) + 1;
        (pan.free || []).forEach(function (f) {
          if (Math.min(f.w, f.h) < min) return;
          var o = ord(Math.max(f.w, f.h), Math.min(f.w, f.h)), k2 = key(run.mat, o.L, o.W), a = add[k2];
          if (!a) a = add[k2] = { mat: run.mat, L: o.L, W: o.W, n: 0 };
          a.n++;
        });
      });
    });
    var U = Object.keys(used).sort().map(function (k) { return used[k]; });
    var A = Object.keys(add).sort().map(function (k) { return add[k]; });
    var N = Object.keys(neu).sort().map(function (m) { return { mat: m, n: neu[m] }; });
    var sig = fnv(U.map(function (u) { return u.mat + ":" + u.L + "x" + u.W + "*" + u.n; }).join(",") + "|" + A.map(function (a) { return a.mat + ":" + a.L + "x" + a.W + "*" + a.n; }).join(",") + "|" + N.map(function (x) { return x.mat + "*" + x.n; }).join(","));
    return { used: U, add: A, neu: N, sig: sig, empty: !U.length && !A.length };
  }

  function addTo(list, mat, L, W, n, uid) {
    var o = ord(L, W), hit = list.find(function (x) { return x.mat === mat && x.L === o.L && x.W === o.W; });
    if (hit) { hit.n += n; return hit.id; }
    var id = uid();
    list.push({ id: id, mat: mat, L: o.L, W: o.W, n: n });
    return id;
  }

  /* scade restul folosit (după id; dacă rândul a fost șters între timp, după material și format) și adaugă resturile noi.
     Întoarce stocul nou, ce s-a scăzut/adăugat de fapt (pentru anulare) și câte bucăți nu s-au găsit (`missing`). */
  function apply(stock, pl, uid) {
    var out = clone(stock), took = [], put = [], missing = 0;
    (pl.used || []).forEach(function (u) {
      var e = out.find(function (x) { return x.id === u.id; }) || out.find(function (x) { return x.mat === u.mat && x.L === u.L && x.W === u.W; });
      var take = e ? Math.min(e.n, u.n) : 0;
      missing += u.n - take;
      if (take) { e.n -= take; took.push({ mat: u.mat, L: u.L, W: u.W, n: take }); }
    });
    var kept = out.filter(function (x) { return x.n > 0; });
    (pl.add || []).forEach(function (a) { addTo(kept, a.mat, a.L, a.W, a.n, uid); put.push({ mat: a.mat, L: a.L, W: a.W, n: a.n }); });
    return { stock: kept, booking: { sig: pl.sig, took: took, put: put }, missing: missing };
  }

  /* anularea: resturile adăugate se scad (cât mai sunt; dacă între timp s-au folosit în altă lucrare, `short` spune câte lipsesc),
     cele scăzute se pun la loc. */
  function undo(stock, booking, uid) {
    var out = clone(stock), short = 0;
    ((booking && booking.put) || []).forEach(function (a) {
      var e = out.find(function (x) { return x.mat === a.mat && x.L === a.L && x.W === a.W; });
      var take = e ? Math.min(e.n, a.n) : 0;
      short += a.n - take; if (take) e.n -= take;
    });
    var kept = out.filter(function (x) { return x.n > 0; });
    ((booking && booking.took) || []).forEach(function (u) { addTo(kept, u.mat, u.L, u.W, u.n, uid); });
    return { stock: kept, short: short };
  }

  /* coala întreagă (formatul materialului) vs rest */
  function isWhole(r, PL, PW) { var o = ord(PL, PW); return !!r && r.L === o.L && r.W === o.W; }

  /* linkul din codul QR al etichetei: `#r=<id>.<L>x<W>` — se deschide în aplicație (arată restul, chiar dacă nu e în stocul acestui dispozitiv) */
  function url(r) { return ID_RE.test(String(r && r.id)) ? BASE + r.id + "." + ord(r.L, r.W).L + "x" + ord(r.L, r.W).W : null; }
  function parse(text) {
    var m = /(?:^|[#&?])r=([A-Za-z0-9_-]{3,40})\.(\d{2,5})x(\d{2,5})$/.exec(String(text || ""));
    return m ? { id: m[1], L: +m[2], W: +m[3] } : null;
  }

  /* totaluri pentru ecranul de stoc: bucăți întregi și resturi, pe material */
  function totals(stock, sizeOf) {
    var by = {};
    clone(stock).forEach(function (r) {
      var b = by[r.mat] || (by[r.mat] = { mat: r.mat, whole: 0, offcuts: 0, areaM2: 0 });
      var sz = sizeOf ? sizeOf(r.mat) : null;
      if (sz && isWhole(r, sz.L, sz.W)) b.whole += r.n; else b.offcuts += r.n;
      b.areaM2 += r.L * r.W * r.n / 1e6;
    });
    return Object.keys(by).sort().map(function (k) { by[k].areaM2 = Math.round(by[k].areaM2 * 100) / 100; return by[k]; });
  }

  root.EBStock = { plan: plan, apply: apply, undo: undo, isWhole: isWhole, url: url, parse: parse, totals: totals, ord: ord, BASE: BASE };
})(typeof globalThis !== "undefined" ? globalThis : this);
