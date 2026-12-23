/* ebanist-saw.js — «La circular» (D-232): execuția tăierii, o piesă după alta (pur, fără DOM).
   ---------------------------------------------------------------------
   Pornește din planurile de debitare pe care le face deja aplicația (`nest()` → panouri, fiecare cu `seq` =
   piesele în ordinea în care le eliberează tăierile) și le face o listă plată de UNITĂȚI: o bucată de tăiat.
   Nu calculează cote: cota de tăiat vine din `cutLW` (aceeași ca în distinctă și în planul de tăiere), cota finită din rând.
   Starea (ce s-a tăiat, unde a rămas omul) stă pe proiect, în `p.saw` — nu atinge piesele, nu atinge `deriveCarcass()`.

     buildSeq(plans, cutLW)  → unități [{ i, key, ref, L, W, fin:{L,W}, w, h, rotated, mat, panel, panels, sheetL, sheetW, stock, x, y }]
     cur(saw, units)         → indicele piesei curente
     isDone / toggle / setCur / step / nextUndone / progress / prune
     speech(unit, tpl, o)    → textul citit cu voce tare (șablon pe limbă, numere fără separator de mii) */
(function (root) {
"use strict";

var r1 = function (v) { return Math.round((+v) * 10) / 10; };

/* cheia unei bucăți: rândul, a câta bucată din rând (în ordinea tăierilor) și cota de tăiat.
   Dacă se schimbă cota, marcajul „tăiat” nu mai e valabil: altă piesă. */
function unitKey(ref, k, c) { return String(ref.id) + "#" + k + "@" + r1(c.L) + "x" + r1(c.W); }

/* plans = [{ label, panels:[{ L, W, stock, seq:[{x,y,w,h,ref}] }] }] — câte unul pe material */
function buildSeq(plans, cutLW) {
  var units = [], seen = {};
  (plans || []).forEach(function (pl) {
    var panels = pl.panels || [];
    panels.forEach(function (pan, pi) {
      (pan.seq || []).forEach(function (s) {
        var ref = s.ref, c = cutLW ? cutLW(ref) : { L: +ref.lung, W: +ref.larg };
        var id = String(ref.id), k = seen[id] = (seen[id] || 0) + 1;
        units.push({
          i: units.length, key: unitKey(ref, k, c), ref: ref,
          L: c.L, W: c.W, fin: { L: +ref.lung, W: +ref.larg },
          w: s.w, h: s.h, x: s.x, y: s.y,
          rotated: Math.abs(s.w - c.L) > 0.05 && Math.abs(s.w - c.W) < 0.05 && Math.abs(c.L - c.W) > 0.05,
          mat: pl.label || "", panel: pi + 1, panels: panels.length,
          sheetL: pan.L, sheetW: pan.W, trim: pan.trim || null, stock: !!pan.stock,
          defects: pan.defects || [], set: s.set || null
        });
      });
    });
  });
  return units;
}

function norm(saw) {
  if (!saw || typeof saw !== "object") return { done: {}, cur: "" };
  if (!saw.done || typeof saw.done !== "object") saw.done = {};
  if (typeof saw.cur !== "string") saw.cur = "";
  return saw;
}
function isDone(saw, u) { return !!(saw && saw.done && saw.done[u.key]); }

/* prima piesă netăiată dacă omul nu a ales alta; altfel cea la care a rămas */
function cur(saw, units) {
  if (!units.length) return -1;
  var s = norm(saw), i;
  if (s.cur) for (i = 0; i < units.length; i++) if (units[i].key === s.cur) return i;
  for (i = 0; i < units.length; i++) if (!isDone(s, units[i])) return i;
  return units.length - 1;
}
function setCur(saw, units, i) {
  var s = norm(saw);
  if (!units.length) { s.cur = ""; return -1; }
  i = Math.max(0, Math.min(units.length - 1, i | 0));
  s.cur = units[i].key; return i;
}
function step(saw, units, dir) { return setCur(saw, units, cur(saw, units) + (dir < 0 ? -1 : 1)); }

/* următoarea netăiată după `from` (apoi de la început); -1 dacă s-au tăiat toate */
function nextUndone(saw, units, from) {
  var n = units.length, s = norm(saw);
  for (var d = 1; d <= n; d++) { var j = (from + d) % n; if (!isDone(s, units[j])) return j; }
  return -1;
}
function toggle(saw, u) {
  var s = norm(saw);
  if (s.done[u.key]) delete s.done[u.key]; else s.done[u.key] = 1;
  return !!s.done[u.key];
}
/* marchează tăiată piesa curentă și trece la următoarea netăiată; la a doua apăsare pe una tăiată o readuce */
function markCur(saw, units) {
  var i = cur(saw, units); if (i < 0) return { i: -1, done: false, all: false };
  var on = toggle(saw, units[i]);
  if (on) {
    var nx = nextUndone(saw, units, i);
    if (nx >= 0) setCur(saw, units, nx); else setCur(saw, units, i);
    return { i: nx >= 0 ? nx : i, done: true, all: nx < 0 };
  }
  setCur(saw, units, i);
  return { i: i, done: false, all: false };
}
function progress(saw, units) {
  var s = norm(saw), d = 0;
  for (var i = 0; i < units.length; i++) if (s.done[units[i].key]) d++;
  return { done: d, total: units.length, pct: units.length ? Math.round(d / units.length * 100) : 0, all: units.length > 0 && d === units.length };
}
/* scoate marcajele care nu mai corespund niciunei piese (rând șters, cotă schimbată, mai puține bucăți) */
function prune(saw, units) {
  var s = norm(saw), ok = {}, n = 0;
  units.forEach(function (u) { ok[u.key] = 1; });
  Object.keys(s.done).forEach(function (k) { if (!ok[k]) { delete s.done[k]; n++; } });
  if (s.cur && !ok[s.cur]) s.cur = "";
  return n;
}

/* număr pentru voce: fără separator de mii, zecimala cu virgulă acolo unde limba o citește așa */
function num(v, dec) { var t = String(r1(v)); return dec === "," ? t.replace(".", ",") : t; }
function speech(u, tpl, o) {
  o = o || {};
  var el = String((u.ref && u.ref.elemento) || "").replace(/[<>]/g, "");
  var vals = { i: u.i + 1, n: o.total || 0, L: num(u.L, o.dec), W: num(u.W, o.dec), el: el,
               panel: u.panel, panels: u.panels, mat: u.mat || "" };
  return String(tpl || "").replace(/\{(\w+)\}/g, function (m, k) { return vals[k] != null ? vals[k] : m; });
}

root.EBSaw = {
  buildSeq: buildSeq, unitKey: unitKey, norm: norm, isDone: isDone, cur: cur, setCur: setCur, step: step,
  nextUndone: nextUndone, toggle: toggle, markCur: markCur, progress: progress, prune: prune, speech: speech, num: num
};
})(typeof globalThis !== "undefined" ? globalThis : this);
