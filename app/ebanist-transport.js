/* ebanist-transport.js — «Transport și acces» (D-237, 5.155.0): încape corpul pe ușă, la cotitura coridorului sau scării, în lift?
   Pur, fără DOM, nu scrie în proiect, nu atinge distinta. Cotele corpurilor sunt cele finite; jocul de manevră (`MARGIN`) e estimare.
   Cotitura = coridor în L, în plan, cu lățimile w1 și w2; corpul se rotește pe traseul optim (atinge pereții exteriori). */
(function (root) {
"use strict";
var MARGIN = 30;        /* mm de joc pe fiecare parte la ușă/coridor — est. (mâini, tocuri, plinte) */
var FLAT_T = 25;        /* mm grosimea estimată a unui pachet plat pe cota mică — est. */

function num(x) { x = +x; return x > 0 && isFinite(x) ? x : 0; }

/* trece un paralelipiped (d[0..2]) printr-un gol drept w×h? orientările: oricare două cote prin gol */
function fitsOpening(d, w, h, margin) {
  var m = margin == null ? MARGIN : margin, W = w - 2 * m, H = h - m, i, j, k, perms = [[0,1],[0,2],[1,2]];
  if (!(W > 0) || !(H > 0)) return false;
  for (i = 0; i < 3; i++) for (j = 0; j < 3; j++) { if (i === j) continue;
    if (d[i] <= W && d[j] <= H) return true; }
  return false;
}

/* dreptunghi a×b (a ≥ b) prin cotitura în L cu lățimile w1, w2 (plan); parcurge unghiurile și verifică colțul interior */
function turnFits(a, b, w1, w2) {
  if (a < b) { var t = a; a = b; b = t; }
  if (b > Math.min(w1, w2) || !(b > 0)) return false;
  if (a <= Math.min(w1, w2)) return true;                 /* încape oricum, oricum l-ai întoarce */
  var N = 360, i;
  for (i = 1; i < N; i++) {
    var th = Math.PI / 2 * i / N, c = Math.cos(th), s = Math.sin(th);
    var d = s * (w2 - a * c) + w1 * c;                    /* distanța colțului interior de muchia exterioară */
    var tp = c * (a * c - w2) + s * w1;                   /* proiecția colțului pe muchie */
    if (tp > 0 && tp < a && d < b - 1e-9) return false;
    /* capetele rămân în coridoare: b ≤ min(w1,w2) e deja verificat */
  }
  return true;
}

/* un corp (d = [L,H,P]) la un pas al traseului. Întoarce {ok, why} */
function stepFits(d, st, margin) {
  var m = margin == null ? MARGIN : margin, k = st.kind;
  if (k === "door") return { ok: fitsOpening(d, num(st.w), num(st.h), m) };
  if (k === "lift") {
    var okDoor = fitsOpening(d, num(st.dw), num(st.dh), m);
    if (!okDoor) return { ok: false, why: "door" };
    var cab = [num(st.cw), num(st.cd), num(st.ch)].sort(function (x, y) { return x - y; });
    var o = d.slice().sort(function (x, y) { return x - y; });
    var okCab = o[0] <= cab[0] - m && o[1] <= cab[1] - m && o[2] <= cab[2] - m;
    return { ok: okCab, why: okCab ? null : "cabin" };
  }
  if (k === "turn") {
    var w1 = num(st.w1) - 2 * m / 2, w2 = num(st.w2) - 2 * m / 2, Hh = num(st.h) - m, i;
    /* o cotă stă vertical (≤ înălțimea liberă), celelalte două fac cotitura */
    for (i = 0; i < 3; i++) {
      var v = d[i], o2 = d.filter(function (_, j) { return j !== i; });
      if (v <= Hh && turnFits(o2[0], o2[1], w1, w2)) return { ok: true };
    }
    return { ok: false };
  }
  return { ok: true };
}

/* traseul întreg pentru o cutie d; primul pas care nu trece */
function routeFits(d, route, margin) {
  for (var i = 0; i < route.length; i++) {
    var r = stepFits(d, route[i], margin);
    if (!r.ok) return { ok: false, step: i, kind: route[i].kind, why: r.why || null };
  }
  return { ok: true, step: -1 };
}

/* items: [{id,name,L,H,P, flat:{a,b}|null}] — flat = cea mai mare piesă (a×b) din distinctă; pachet plat = a×b×FLAT_T */
function check(route, items, margin) {
  var rt = (route || []).filter(function (s) { return s && s.kind; });
  return (items || []).map(function (it) {
    var d = [num(it.L), num(it.H), num(it.P)];
    var out = { id: it.id, name: it.name, dims: d, assembled: null, flat: null, verdict: "unknown" };
    if (d[0] && d[1] && d[2]) out.assembled = routeFits(d, rt, margin);
    var f = it.flat;
    if (f && num(f.a) && num(f.b)) out.flat = routeFits([num(f.a), num(f.b), FLAT_T], rt, margin);
    if (out.assembled && out.assembled.ok) out.verdict = "ok";
    else if (out.flat && out.flat.ok) out.verdict = "flat";
    else if (out.assembled || out.flat) out.verdict = "blocked";
    return out;
  });
}

/* ce poți face: lista scurtă de reguli, fără să mute o cotă a corpului */
function advice(res) {
  if (res.verdict === "ok") return "ok";
  if (res.verdict === "flat") return "flat";
  return "blocked";
}

var api = { MARGIN: MARGIN, FLAT_T: FLAT_T, fitsOpening: fitsOpening, turnFits: turnFits, stepFits: stepFits, routeFits: routeFits, check: check, advice: advice };
root.EBTransport = api;
if (typeof module !== "undefined" && module.exports) module.exports = api;
})(typeof globalThis !== "undefined" ? globalThis : this);
