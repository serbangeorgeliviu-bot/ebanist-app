/* Ebanist — bucata din distintă față de piesa din model (D-280). Modul PUR.
 *
 * Modelul de Operații găurește piesa ÎNTREAGĂ: laterala de 2900 mm, ușa cu ramă montată. Distinta (și eticheta) are
 * bucățile care se taie: „Fianco (1/2)”, „Montante anta vetro”. Aici se scoate din piesa întreagă bucata cerută, cu găurile
 * ei, măsurate de la marginile ei.
 *
 *   slice(pc, axis, off, len) → piesa tăiată | null
 *     axis = axa lumii pe care merge tăierea („x” | „y” | „z”), off = de la marginea minimă a piesei, len = lungimea bucății
 *
 * O operație pe care tăietura trece prin ea nu aparține niciunei bucăți: se dă după îmbinare. Bucata o numără în `cross`,
 * iar codul QR o declară ca lipsă. Ce nu se poate tăia sigur (contur liber, piesă curbă sau înclinată) = null: mai bine fără
 * găuri pe etichetă decât cu găurile altei piese.
 */
(function (root) {
  "use strict";
  var E = 0.05, R1 = function (v) { return Math.round(v * 10) / 10 + 0; };

  /* poligon tăiat la k ∈ [a,b] pe coordonata i */
  function clip(poly, i, a, b) {
    [[a, 1], [b, -1]].forEach(function (c) {
      var out = [], inn = function (p) { return (p[i] - c[0]) * c[1] >= -1e-9; };
      for (var k = 0; k < poly.length; k++) {
        var p = poly[k], q = poly[(k + 1) % poly.length], u = inn(p), v = inn(q);
        if (u) out.push(p);
        if (u !== v) { var t = (c[0] - p[i]) / (q[i] - p[i]); out.push([p[0] + t * (q[0] - p[0]), p[1] + t * (q[1] - p[1])]); }
      }
      poly = out;
    });
    return poly;
  }

  function slice(pc, axis, off, len) {
    if (!pc || !pc.axes || !(len > 0) || pc.curved || pc.tilt || pc.polyHoles) return null;
    var X = pc.axes.lung === axis; if (!X && pc.axes.larg !== axis) return null;
    var full = X ? pc.length : pc.width;
    if (off < -1.5 || off + len > full + 1.5) return null;
    var a = !X && pc.axes.flipY ? full - off - len : off, b = a + len;
    if (a < 1.5) a = 0;                                     /* rotunjirea distintei (0,5 mm) nu scoate afară găurile de pe margine */
    var end = b > full - 1.5 ? full : b, k = X ? "x" : "y", i = X ? 0 : 1;
    var lo = X ? 4 : 1, hi = X ? 2 : 3;                     /* canturile perpendiculare pe direcția tăierii */
    var ops = [], cross = 0, bad = false;
    (pc.operations || []).forEach(function (o) {
      if (bad) return;
      if (o.type === "contour") { bad = true; return; }
      var n = JSON.parse(JSON.stringify(o, function (key, v) { return key.charAt(0) === "_" ? undefined : v; }));
      if (o.type === "groove") {
        var g0 = o.from[k], g1 = o.to[k], w = Math.abs(o.from[X ? "y" : "x"] - o.to[X ? "y" : "x"]) > Math.abs(g0 - g1) ? o.width / 2 : 0;
        var u0 = Math.min(g0, g1), u1 = Math.max(g0, g1);
        if (w) { if (u0 <= a - w + E || u0 >= end + w - E) return; if (u0 - w < a - E && a > 0 || u0 + w > end + E && end < full) { cross++; return; } }
        else { if (u1 <= a + E || u0 >= end - E) return; }
        n.from[k] = R1(Math.max(a, Math.min(end, g0)) - a); n.to[k] = R1(Math.max(a, Math.min(end, g1)) - a);
        ops.push(n); return;
      }
      if (o.face === lo) { if (a > 0) return; ops.push(n); return; }
      if (o.face === hi) { if (end < full) return; n[k] = R1(end - a); ops.push(n); return; }
      var edge = o.face < 5, at = edge ? o.u : o[k];
      var h = o.type === "drill" ? o.dia / 2 : o.type === "mill" ? (X ? o.w : o.d) / 2
        : edge || o.ori === (X ? "X" : "Y") ? o.len / 2 : (o.thk || 0) / 2;
      if (!isFinite(at) || !isFinite(h)) { bad = true; return; }
      if (at + h <= a + E && a > 0 || at - h >= end - E && end < full) return;
      if (at - h < a - E && a > 0 || at + h > end + E && end < full) { cross++; return; }
      if (edge) n.u = R1(at - a);
      if (n[k] != null) n[k] = R1(o[k] - a);
      ops.push(n);
    });
    if (bad) return null;
    var L = R1(X ? len : pc.length), W = R1(X ? pc.width : len), c0 = X ? "x0" : "y0", c1 = X ? "x1" : "y1";
    var out = { pk: pc.pk + "/" + R1(off), whole: pc.pk, role: pc.role, grp: pc.grp || null, wing: pc.wing || null, n: pc.n, length: L, width: W, thickness: pc.thickness,
      axes: JSON.parse(JSON.stringify(pc.axes)), operations: ops, preflight: [], outline: [] };
    (pc.outline || []).forEach(function (r) {
      var p = Math.max(r[c0], a), q = Math.min(r[c1], end); if (q - p < E) return;
      var s = { x0: r.x0, x1: r.x1, y0: r.y0, y1: r.y1 }; s[c0] = R1(p - a); s[c1] = R1(q - a); out.outline.push(s);
    });
    if (pc.poly) {
      var P = clip(pc.poly, i, a, end); if (P.length < 3) return null;
      out.poly = P.map(function (q) { return X ? [R1(q[0] - a), R1(q[1])] : [R1(q[0]), R1(q[1] - a)]; });
/* unghiul (`cut`) rămâne pe piesa întreagă și pe rândul din distintă: foaia îl scrie după ordinea celor 4 colțuri, care aici se schimbă */
      if (pc.sloped) out.sloped = true;
    }
    if (cross) out.cross = cross;
    return out;
  }

  var AXW = { L: "x", H: "y", P: "z" };
  /* perechile [rând din distinta corpului, piesă fizică] pe care potrivirea simplă (rol + cote) nu le găsește:
     rândurile tăiate în bucăți (`seg`) și montanții ușilor cu ramă. `taken` = piesele întregi înlocuite. */
  function pairs(rows, pieces) {
    var out = [], taken = {}, base = function (s) { return String(s || "").replace(/\s*\(\d+\/\d+\)\s*$/, ""); };
    var roleOk = function (r, q) { return r.role === q.role || r.role === "base_cielo" && (q.role === "base" || q.role === "cielo"); };
    var near = function (u, v) { return Math.abs(u - v) <= 1.5; };
    for (var i = 0; i < rows.length; i++) {
      var r = rows[i];
      if (r.seg && r.seg.i === 1) {
        var g = rows.slice(i, i + r.seg.n), ax = AXW[(r.axis_mapping || {}).lung];
        if (g.length !== r.seg.n || !g.every(function (x, j) { return x.seg && x.seg.i === j + 1 && x.seg.n === r.seg.n && x.role === r.role && base(x.elemento) === base(r.elemento); })) continue;
        var tot = g.reduce(function (s, x) { return s + (+x.lung); }, 0);
        pieces.filter(function (q) { if (!roleOk(r, q) || taken[q.pk] || !q.axes) return false;
          var X = q.axes.lung === ax; return near(X ? q.length : q.width, tot) && near(X ? q.width : q.length, +r.larg); })
          .slice(0, +r.pz || 1).forEach(function (q) { taken[q.pk] = 1; var off = 0; g.forEach(function (x) { out.push([x, slice(q, ax, off, +x.lung)]); off += +x.lung; }); });
      } else if (r.role === "frontale" && /^Montante anta (vetro|shaker)/.test(String(r.elemento || ""))) {
        var left = +r.pz || 0;
        pieces.forEach(function (q) {
          if (left < 2 || q.role !== "frontale" || q.sub !== "door" || taken[q.pk] || !q.axes) return;
          var X = q.axes.lung === "x", w = X ? q.length : q.width, h = X ? q.width : q.length;
          if (!near(h, +r.lung)) return;
          taken[q.pk] = 1; left -= 2;
          out.push([r, slice(q, "x", 0, +r.larg)]); out.push([r, slice(q, "x", w - r.larg, +r.larg)]);
        });
      }
    }
    return { pairs: out, taken: taken };
  }
  root.EBPartCut = { slice: slice, pairs: pairs };
})(typeof globalThis !== "undefined" ? globalThis : this);
