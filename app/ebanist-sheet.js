/* ebanist-sheet.js — foaia tehnică a unei piese (A4 landscape; A3 numai în dosarul tehnic), pentru cine o fabrică.
 *
 * Funcție pură: primește piesa din Modelul de Operații (ebanist-ops.js) și
 * întoarce un SVG de 297 × 210 mm (A4) sau, cu `o.size = "A3"`, de 420 × 297 mm. Nu citește DOM-ul, nu citește starea
 * aplicației: textele vin prin `o.tr(cheie)`, deci limba e a meniului.
 *
 * Reguli:
 *   - cotele sunt cele ale piesei (aceleași din Modelul de Operații), nimic
 *     recalculat aici; doar rotunjire la 0,1 mm la emitere;
 *   - cotarea e în lanț, de la muchie la axa găurii; pașii egali (sistemul
 *     de 32) se strâng în „n×pas";
 *   - fiecare gaură/canal poartă o literă, legată de tabelul din dreapta.
 */
(function (root) {
  "use strict";

  function ptsBox(pts) { var a = (pts || []).map(function (q) { return q[0]; }), b = (pts || []).map(function (q) { return q[1]; }), d = function (v) { return f(Math.max.apply(null, v) - Math.min.apply(null, v)); }; return a.length ? d(a) + "×" + d(b) : "—"; }
  function wrapTxt(str, n) { var w = String(str).split(/\s+/), out = [], cur = ""; w.forEach(function (x) { if (cur && (cur + " " + x).length > n) { out.push(cur); cur = x; } else cur = cur ? cur + " " + x : x; }); if (cur) out.push(cur); return out.length ? out : [""]; }
  var PW = 420, PH = 297, M = 10;                  /* foaia și chenarul, mm */
  var TB_H = 30, TB_Y = PH - M - TB_H;              /* cartușul */
  var COL_X = 304;                                   /* coloana tabelului */
  /* geometria foii piesei: A4 landscape (implicit, cum se tipărește în atelier) sau A3 (dosarul tehnic A3) */
  var GEO = {
    A3: { PW: 420, PH: 297, M: 10, TB_H: 30, COL_X: 304, padL: 30, padT: 24, fs: 3.2, cols: [0, 7, 38, 57, 73, 84], nm: 22, line: 60,
          row1: [70, 100, 80, 150], row2: [90, 30, 30, 50, 30, 40, 30, 100], cfs: 4.2, pfs: 5.2, note: 84 },
    A4: { PW: 297, PH: 210, M: 7, TB_H: 22, COL_X: 213, padL: 24, padT: 20, fs: 2.8, cols: [0, 6, 31, 45, 58, 65.5], nm: 17, line: 42,
          row1: [50, 70, 53, 110], row2: [58, 20, 18, 32, 20, 28, 18, 89], cfs: 3.6, pfs: 4.2, note: 62 }
  };
  var SCALES = [1, 2, 2.5, 4, 5, 8, 10, 15, 20, 25, 30, 40, 50, 75, 100];
  var INK = "#111", THIN = "#777";

  function r1(v) { return Math.round(v * 10) / 10; }
  function f(v) { return String(r1(v)).replace(/\.0$/, ""); }
  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; });
  }
  function tx(x, y, s, size, o) {
    o = o || {};
    return '<text x="' + r1(x) + '" y="' + r1(y) + '" font-size="' + size + '"' +
      (o.anchor ? ' text-anchor="' + o.anchor + '"' : "") +
      (o.bold ? ' font-weight="700"' : "") +
      (o.fill ? ' fill="' + o.fill + '"' : "") +
      (o.rot ? ' transform="rotate(' + o.rot + " " + r1(x) + " " + r1(y) + ')"' : "") +
      ">" + esc(s) + "</text>";
  }
  /* text într-un grup oglindit pe x: se contra-oglindește ca să se citească */
  function txFlip(x, y, s, size, o) {
    o = o || {};
    return '<text transform="translate(' + r1(x) + " " + r1(y) + ') scale(-1 1)" font-size="' + size + '"' +
      (o.anchor ? ' text-anchor="' + o.anchor + '"' : "") + ">" + esc(s) + "</text>";
  }
  function ln(x1, y1, x2, y2, w, col, dash) {
    return '<path d="M' + r1(x1) + " " + r1(y1) + "L" + r1(x2) + " " + r1(y2) + '" stroke="' + (col || INK) +
      '" stroke-width="' + (w || 0.25) + '"' + (dash ? ' stroke-dasharray="' + dash + '"' : "") + ' fill="none"/>';
  }

  /* scara standard cea mai mare la care încape desenul */
  function pickScale(fitW, fitH, L, W) {
    var best = SCALES[SCALES.length - 1];
    for (var i = 0; i < SCALES.length; i++) {
      var d = SCALES[i];
      if (L / d <= fitW && W / d <= fitH) { best = d; break; }
    }
    return best;
  }

  /* coordonate unice (0,1 mm), crescător */
  function uniq(a) {
    var m = {}; a.forEach(function (v) { m[r1(v)] = 1; });
    return Object.keys(m).map(Number).sort(function (x, y) { return x - y; });
  }

  /* segmentele lanțului: 0 → c1 → … → total; pașii egali consecutivi (≥3) se
     strâng. Întoarce [{a,b,label}] cu a,b în mm de la origine. */
  function chainSegs(coords, total) {
    var pts = [0].concat(coords.filter(function (c) { return c > 0.05 && c < total - 0.05; })).concat([total]);
    var segs = [];
    for (var i = 0; i < pts.length - 1; i++) segs.push({ a: pts[i], b: pts[i + 1], d: r1(pts[i + 1] - pts[i]) });
    var out = [], i2 = 0;
    while (i2 < segs.length) {
      var j = i2;
      while (j + 1 < segs.length && Math.abs(segs[j + 1].d - segs[i2].d) < 0.06) j++;
      var n = j - i2 + 1;
      if (n >= 3) out.push({ a: segs[i2].a, b: segs[j].b, label: n + "×" + f(segs[i2].d), run: true });
      else for (var k = i2; k <= j; k++) out.push({ a: segs[k].a, b: segs[k].b, label: f(segs[k].d) });
      i2 = j + 1;
    }
    return { pts: pts, segs: out };
  }

  /* lanțul de cote, desenat în coordonate locale (x = mm × scară, dimensiunea
     de sus la y = -off); vertical se obține rotind grupul. */
  /* așază etichetele cotelor înguste pe un rând al lor, fără suprapuneri: fiecare cât mai aproape de cota ei (D-317) */
  function spreadLabels(items, lo, hi) {
    var n = items.length, i; if (!n) return items;
    items.forEach(function (q) { q.x = q.cx; });
    for (i = 1; i < n; i++) items[i].x = Math.max(items[i].x, items[i - 1].x + (items[i - 1].w + items[i].w) / 2);
    var over = items[n - 1].x + items[n - 1].w / 2 - hi;
    if (over > 0) { items[n - 1].x -= over; for (i = n - 2; i >= 0; i--) items[i].x = Math.min(items[i].x, items[i + 1].x - (items[i + 1].w + items[i].w) / 2); }
    if (items[0].x - items[0].w / 2 < lo) { items[0].x = lo + items[0].w / 2; for (i = 1; i < n; i++) items[i].x = Math.max(items[i].x, items[i - 1].x + (items[i - 1].w + items[i].w) / 2); }
    return items;
  }

  function chainSvg(coords, total, s, off, fs, ext, flip, open, spread) {
    var T = flip ? txFlip : tx;
    var ch = chainSegs(coords, total), o = "", y = -off;
    /* capăt deschis (detaliu tăiat): fără cota până la linia de ruptură */
    if (open === "end") { ch.pts.pop(); ch.segs.pop(); } else if (open === "start") { ch.pts.shift(); ch.segs.shift(); }
    var X = function (mm) { return mm * s; };
    ch.pts.forEach(function (p) {
      var e = ext && ext[r1(p)];
      o += ln(X(p), y - 1.6, X(p), (e == null ? -1.2 : e), 0.18, THIN, e == null ? "" : "0.8 0.8");
    });
    o += ln(X(ch.pts[0]), y, X(ch.pts[ch.pts.length - 1]), y, 0.25);
    ch.pts.forEach(function (p) { o += ln(X(p) - 1, y + 1, X(p) + 1, y - 1, 0.35); });
    if (spread) {   /* elaboratul A3: cotele mici (placă, rost) pe rândul de sus, cu linie subțire până la locul lor */
      var small = [];
      ch.segs.forEach(function (sg) {
        var w = (sg.b - sg.a) * s, need = sg.label.length * fs * 0.56 + 1.2, cx = X((sg.a + sg.b) / 2);
        if (w >= need) o += T(cx, y - 1, sg.label, fs, { anchor: "middle" }); else small.push({ cx: cx, w: need, label: sg.label });
      });
      var y2 = y - 1 - (fs + 0.8);
      spreadLabels(small, -12, total * s + 12).forEach(function (q) { o += ln(q.cx, y, q.x, y2 + 0.7, 0.12, THIN) + T(q.x, y2, q.label, fs, { anchor: "middle" }); });
      return o;
    }
    var lvl = 0;
    ch.segs.forEach(function (sg) {
      var w = (sg.b - sg.a) * s, need = sg.label.length * fs * 0.56 + 1.2, cx = X((sg.a + sg.b) / 2);
      if (w >= need) { o += T(cx, y - 1, sg.label, fs, { anchor: "middle" }); lvl = 0; }
      else { o += T(cx, y - 1 - (lvl % 2) * (fs + 0.8), sg.label, fs, { anchor: "middle" }); lvl++; }
    });
    return o;
  }

  /* colțurile conturului care nu sunt pe dreptunghiul de gabarit */
  function outlinePts(pc) {
    if (pc.poly) {
      if (pc.poly.length <= 8) return pc.poly;
      /* contur liber: colțurile și vârfurile curbei (săgeata arcului); traseul întreg e în DXF */
      var P = pc.poly, n = P.length, key = P.filter(function (q, i) {
        var a = P[(i + n - 1) % n], b = P[(i + 1) % n], u = [q[0] - a[0], q[1] - a[1]], v = [b[0] - q[0], b[1] - q[1]];
        return Math.abs(Math.atan2(u[0] * v[1] - u[1] * v[0], u[0] * v[0] + u[1] * v[1])) > 0.26 || u[0] * v[0] < 0 || u[1] * v[1] < 0;
      });
      return key.length <= 12 ? key : [];
    }
    if (!pc.outline || pc.outline.length < 2 || pc.outline.length > 6) return [];
    var o = [];
    pc.outline.forEach(function (r) { o.push([r.x0, r.y0], [r.x1, r.y0], [r.x1, r.y1], [r.x0, r.y1]); });
    return o;
  }

  /* gruparea operațiilor: același fel de operație = o literă */
  function groupOps(ops, opName) {
    var by = {}, order = [];
    ops.forEach(function (o) {
      var key = [o.type, o.type === "drill" ? o.dia : o.type === "groove" ? o.width : o.type === "slot" ? o.len + "x" + o.thk : o.type === "contour" ? (o.inner ? "in" : "out") + o.perim : o.w + "x" + o.d,
        o.depth, o.through ? 1 : 0, o.note, o.face < 5 ? "e" + o.face : o.through ? "f" : "f" + o.face].join("|");   /* fața 5 și fața 6 = două litere: o gaură numărată la fața greșită se dă pe partea greșită */
      if (!by[key]) { by[key] = { key: key, o: o, ops: [], name: opName(o) }; order.push(by[key]); }
      by[key].ops.push(o);
    });
    order.sort(function (a, b) {
      var da = a.o.type === "drill" ? a.o.dia : 0, db = b.o.type === "drill" ? b.o.dia : 0;
      /* litera nu depinde de limbă: se ordonează după nota din date, nu după numele tradus */
      var na = a.o.note || a.name, nb = b.o.note || b.name;
      return (db - da) || (na < nb ? -1 : na > nb ? 1 : 0);
    });
    order.forEach(function (g, i) { g.tag = String.fromCharCode(65 + (i % 26)) + (i >= 26 ? Math.floor(i / 26) : ""); });
    return order;
  }


  /* valoarea se taie după lățimea celulei (nu iese din chenar); `reserve` = loc rezervat în dreapta (ex. codul QR) */
  function cell(x, y, w, h, label, value, fs, reserve) {
    var v = String(value == null ? "" : value), f0 = fs || 4.4, mx = Math.max(3, Math.floor((w - 2.8 - (reserve || 0)) / (f0 * 0.55)));
    if (v.length > mx) { f0 = Math.max(f0 * 0.68, f0 * mx / v.length); mx = Math.max(3, Math.floor((w - 2.8 - (reserve || 0)) / (f0 * 0.55))); }   /* întâi scade litera, abia apoi se taie */
    if (v.length > mx) v = v.slice(0, mx - 1) + "…";
    return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" fill="none" stroke="' + INK + '" stroke-width="0.25"/>' +
      tx(x + 1.4, y + 3.3, label, 2.3, { fill: "#555" }) +
      tx(x + 1.4, y + h - 3.2, v, Math.round(f0 * 100) / 100, { bold: true });
  }

  /**
   * pc   — piesa (length, width, thickness, outline, operations)
   * o    — { face, tr, opName, meta:{...}, sheetNo, sheetTot }
   */
  function partSheetSVG(pc, o) {
    var tr = o.tr, face = o.face || 5, meta = o.meta || {};
    var gm = GEO[o.size] || GEO.A4;
    /* constantele foii: aceleași nume ca ale modulului, dar ale formatului ales */
    var PW = gm.PW, PH = gm.PH, M = gm.M, TB_H = gm.TB_H, TB_Y = PH - M - TB_H, COL_X = gm.COL_X;
    var L = pc.length, W = pc.width;
    var ops = pc.operations || [];
    var faceOps = ops.filter(function (x) { return x.face >= 5; });
    var edgeOps = ops.filter(function (x) { return (x.type === "drill" || x.type === "slot") && x.face < 5; });
    var has6 = ops.some(function (x) { return x.face === 6; });
    var views = has6 ? [5, 6] : [face === 6 ? 6 : 5];
    var groups = groupOps(ops, o.opName);
    var tagOf = {}; groups.forEach(function (g) { g.ops.forEach(function (x) { tagOf[x.id] = g.tag; }); });

    /* `edgeSides`: muchiile cu cant (EBPartCut.edgeSides); `edgeCount`: textul e doar un număr de laturi */
    var sides = meta.edgeSides && meta.edgeSides.length ? meta.edgeSides : null;
    var nView = views.length, areaH = TB_Y - M - 6, regH = areaH / nView;
    var padL = gm.padL, padT = gm.padT, areaW = COL_X - M - 6;
    var fitW = areaW - padL - 6, fitH = regH - padT - 8;
    var den = pickScale(fitW, fitH, L, W), s = 1 / den;
    var fs = gm.fs;

    var svg = '<svg class="sh-svg" viewBox="0 0 ' + PW + " " + PH + '" width="' + PW + 'mm" height="' + PH + 'mm" ' +
      'xmlns="http://www.w3.org/2000/svg" font-family="Barlow,Arial,sans-serif" fill="' + INK + '">' +
      '<rect width="' + PW + '" height="' + PH + '" fill="#fff"/>' +
      '<rect x="' + M + '" y="' + M + '" width="' + (PW - 2 * M) + '" height="' + (PH - 2 * M) + '" fill="none" stroke="' + INK + '" stroke-width="0.7"/>';

    views.forEach(function (vf, vi) {
      var oy = M + 6 + vi * regH + padT, ox = M + 6 + padL;
      var mir = vf === 6;
      var X = function (x) { return mir ? L - x : x; };
      var PX = function (x) { return ox + X(x) * s; };
      var PY = function (y) { return oy + (W - y) * s; };
      /* contur */
      var rects = mir ? pc.outline.map(function (r) { return { x0: L - r.x1, x1: L - r.x0, y0: r.y0, y1: r.y1 }; }) : pc.outline;
      if (pc.poly) {
        /* panou pe pantă (D-86): conturul real, cu unghiul tăieturii lângă muchia înclinată */
        svg += '<polygon points="' + pc.poly.map(function (q) { return r1(PX(q[0])) + "," + r1(PY(q[1])); }).join(" ") +
          '" fill="#f3efe6" stroke="' + INK + '" stroke-width="0.5"/>';
        if (pc.cut) {
          var c0 = pc.poly[2], d0 = pc.poly[3];
          svg += '<text x="' + r1((PX(c0[0]) + PX(d0[0])) / 2 + (mir ? 2 : -2)) + '" y="' + r1((PY(c0[1]) + PY(d0[1])) / 2) +
            '" font-size="' + r1(fs * 1.3) + '" font-weight="700" text-anchor="' + (mir ? "start" : "end") + '" fill="#b03a2e">' +
            String(pc.cut.deg).replace(".", ",") + "°</text>";
        }
      } else rects.forEach(function (r) {
        svg += '<rect x="' + r1(ox + r.x0 * s) + '" y="' + r1(oy + (W - r.y1) * s) + '" width="' + r1((r.x1 - r.x0) * s) +
          '" height="' + r1((r.y1 - r.y0) * s) + '" fill="#f3efe6" stroke="' + INK + '" stroke-width="0.5"/>';
      });
      /* piesa se taie în mai multe bucăți (spatele peste lățimea plăcii): linii punctate la tăieturi, mărimile bucăților și o notă (A3 audit 14.11) */
      if (o.segs && o.segs.sizes && o.segs.sizes.length > 1) {
        var acc = 0, hz = o.segs.axis !== "W";
        o.segs.sizes.forEach(function (sz, si) {
          var a0 = acc, a1 = acc + sz; acc = a1;
          var mx = hz ? (PX(a0) + PX(a1)) / 2 : ox + L * s / 2, my = hz ? oy + W * s / 2 : (PY(a0) + PY(a1)) / 2;
          svg += '<text x="' + r1(mx) + '" y="' + r1(my) + '" font-size="' + r1(fs * 1.4) + '" text-anchor="middle" fill="#8a6d1f">' + f(sz) + "</text>";
          if (si < o.segs.sizes.length - 1) svg += hz ? ln(PX(a1), oy - 3, PX(a1), oy + W * s + 3, 0.35, "#b03a2e", "3 1.5") : ln(ox - 3, PY(a1), ox + L * s + 3, PY(a1), 0.35, "#b03a2e", "3 1.5");
        });
        svg += tx(ox, oy + W * s + 8, tr("shSegNote").replace("{n}", o.segs.sizes.length).replace("{sizes}", o.segs.sizes.map(f).join(" + ")), fs, { fill: "#b03a2e" });
      }
      /* cotele: coordonate distincte ale găurilor de pe față */
      var onFace = faceOps.filter(function (x) { return x.type !== "contour" && (x.face === vf || (x.through && (vf === 5 || vf === 6))); });   /* conturul e desenat din poligon, nu are o singură poziție */
      var xs = [], ys = [], extX = {}, extY = {};
      onFace.forEach(function (x) {
        var px, py;
        if (x.type === "groove") {
          px = [X(x.from.x), X(x.to.x)]; py = [x.from.y, x.to.y];
        } else { px = [X(x.x)]; py = [x.y]; }
        px.forEach(function (v) { xs.push(v); }); py.forEach(function (v) { ys.push(v); });
        px.forEach(function (v) { var k = r1(v), yy = (W - Math.min.apply(null, py)) * s; if (extX[k] == null || yy > extX[k]) extX[k] = yy; });
        py.forEach(function (v) { var k = r1(v), xx = Math.max.apply(null, px) * s; if (extY[k] == null || xx > extY[k]) extY[k] = xx; });
      });
      /* pragurile conturului (treapta în L, muchia înclinată): fără ele, decupajul s-ar tăia după ochi */
      outlinePts(pc).forEach(function (q) {
        var qx = X(q[0]), kx = r1(qx), ky = r1(q[1]);
        if (qx > 0.05 && qx < L - 0.05) { xs.push(qx); var yy = (W - q[1]) * s; if (extX[kx] == null || yy > extX[kx]) extX[kx] = yy; }
        if (q[1] > 0.05 && q[1] < W - 0.05) { ys.push(q[1]); if (extY[ky] == null || qx * s > extY[ky]) extY[ky] = qx * s; }
      });
      var cx = uniq(xs), cy = uniq(ys);
      /* lanț sus (x), lanț stânga (y, rotit) */
      svg += '<g transform="translate(' + r1(ox) + " " + r1(oy) + ')">' + chainSvg(cx, L, s, 9, fs, extX) + chainSvg([], L, s, 17, fs, null) + "</g>";
      svg += '<g transform="translate(' + r1(ox) + " " + r1(oy + W * s) + ') rotate(-90)">' + chainSvg(cy, W, s, 9, fs, extY) +
        chainSvg([], W, s, 17, fs, null) + "</g>";
      /* canale */
      onFace.filter(function (x) { return x.type === "groove"; }).forEach(function (x) {
        var x0 = Math.min(X(x.from.x), X(x.to.x)), x1 = Math.max(X(x.from.x), X(x.to.x));
        var y0 = Math.min(x.from.y, x.to.y), y1 = Math.max(x.from.y, x.to.y);
        var hz = Math.abs(x.to.x - x.from.x) >= Math.abs(x.to.y - x.from.y);
        var gx = hz ? x0 : x0 - x.width / 2, gy = hz ? y0 - x.width / 2 : y0, gw = hz ? x1 - x0 : x.width, gh = hz ? x.width : y1 - y0;
        svg += '<rect x="' + r1(ox + gx * s) + '" y="' + r1(oy + (W - gy - gh) * s) + '" width="' + r1(Math.max(gw * s, 0.4)) +
          '" height="' + r1(Math.max(gh * s, 0.4)) + '" fill="#ddd" fill-opacity=".7" stroke="' + INK + '" stroke-width="0.25" stroke-dasharray="1.2 0.8"/>';
        svg += tx(ox + (gx + gw) * s + 1, oy + (W - gy) * s - 0.6, tagOf[x.id] || "", 2.8, { bold: true });
      });
      /* decupaje */
      onFace.filter(function (x) { return x.type === "mill"; }).forEach(function (x) {
        svg += '<rect x="' + r1(PX(x.x) - x.w * s / 2) + '" y="' + r1(PY(x.y) - x.d * s / 2) + '" width="' + r1(x.w * s) + '" height="' + r1(x.d * s) +
          '" rx="' + r1((x.r || 0) * s) + '" fill="#fff" stroke="' + INK + '" stroke-width="0.35" stroke-dasharray="' + (x.through ? "0" : "1.2 0.8") + '"/>';
        svg += ln(PX(x.x) - 2, PY(x.y), PX(x.x) + 2, PY(x.y), 0.15) + ln(PX(x.x), PY(x.y) - 2, PX(x.x), PY(x.y) + 2, 0.15);
        svg += tx(PX(x.x) + 2.4, PY(x.y) - 1.4, tagOf[x.id] || "", 2.8, { bold: true });
      });
      /* canale (lamele, domino) pe față */
      faceOps.filter(function (x) { return x.type === "slot" && x.face === vf; }).forEach(function (x) {
        var sw = x.ori === "X" ? x.len : x.thk, sh = x.ori === "X" ? x.thk : x.len;
        svg += '<rect x="' + r1(PX(x.x) - sw * s / 2) + '" y="' + r1(PY(x.y) - sh * s / 2) + '" width="' + r1(Math.max(sw * s, 0.5)) + '" height="' + r1(Math.max(sh * s, 0.5)) +
          '" fill="#cdb48a" stroke="' + INK + '" stroke-width="0.3"/>';
        svg += tx(PX(x.x) + sw * s / 2 + 0.8, PY(x.y) - sh * s / 2, tagOf[x.id] || "", 2.6, { bold: true });
      });
      /* găuri */
      var tagged = onFace.filter(function (x) { return x.type === "drill"; }).length <= 60;
      onFace.filter(function (x) { return x.type === "drill"; }).forEach(function (x) {
        var vis = x.through || x.face === vf, r = Math.max(x.dia * s / 2, 0.7), px = PX(x.x), py = PY(x.y);
        svg += '<circle cx="' + r1(px) + '" cy="' + r1(py) + '" r="' + r1(r) + '" fill="' + (vis ? (x.through ? "#fff" : "#d9d9d9") : "none") +
          '" stroke="' + INK + '" stroke-width="0.25"' + (vis ? "" : ' stroke-dasharray="0.8 0.6"') + "/>";
        var c = Math.max(r * 1.5, 1.6);
        svg += ln(px - c, py, px + c, py, 0.13, INK, "2 0.5 0.4 0.5") + ln(px, py - c, px, py + c, 0.13, INK, "2 0.5 0.4 0.5");
        if (tagged && vis) svg += tx(px + r + 0.6, py - r - 0.2, tagOf[x.id] || "", 2.6, { bold: true });
      });
      /* găuri în cant: o crestătură la muchie */
      edgeOps.forEach(function (x) {
        var d = Math.max(x.depth * s, 0.8), w = Math.max((x.type === "slot" ? x.len : x.dia) * s, 0.9), rx, ry, rw, rh;
        if (x.face === 1) { rx = PX(x.u) - w / 2; ry = PY(0) - d; rw = w; rh = d; }
        else if (x.face === 3) { rx = PX(x.u) - w / 2; ry = PY(W); rw = w; rh = d; }
        else { var atX0 = (x.face === 4) === (vf === 5); rx = atX0 ? ox : ox + L * s - d; ry = PY(x.u) - w / 2; rw = d; rh = w; }
        svg += '<rect x="' + r1(rx) + '" y="' + r1(ry) + '" width="' + r1(rw) + '" height="' + r1(rh) + '" fill="#888" stroke="' + INK + '" stroke-width="0.2"/>';
      });
      /* cantul: linie verde groasă pe muchiile care îl primesc, numai când se știe care sunt */
      (sides || []).forEach(function (e) {
        var hz = e === 1 || e === 3, atL = (e === 4) !== mir, k = 1.1;
        svg += '<path class="sh-eb" data-e="' + e + '" d="' + (hz ? "M" + r1(ox) + " " + r1(e === 1 ? oy + W * s + k : oy - k) + "H" + r1(ox + L * s) : "M" + r1(atL ? ox - k : ox + L * s + k) + " " + r1(oy) + "V" + r1(oy + W * s)) + '" stroke="#3e6b0a" stroke-width="1.2" fill="none"/>';
      });
      /* numerele canturilor, ca în tabel (1 = jos, 2 = capătul din X maxim, 3 = sus, 4 = capătul din 0,0); pe fața 6, oglindite */
      if (edgeOps.length || sides || meta.edgeCount) [[1, ox + L * s / 2, oy + W * s + 3], [3, ox + L * s / 2, oy - 3], [mir ? 2 : 4, ox - 3, oy + W * s / 2], [mir ? 4 : 2, ox + L * s + 3, oy + W * s / 2]].forEach(function (e) {
        svg += '<rect class="sh-en" data-e="' + e[0] + '" x="' + r1(e[1] - 1.9) + '" y="' + r1(e[2] - 1.9) + '" width="3.8" height="3.8" fill="#fff" stroke="' + INK + '" stroke-width="0.2"/>' + tx(e[1], e[2] + 1, String(e[0]), 2.8, { bold: true, anchor: "middle" });
      });
      /* origine + titlul vederii */
      svg += '<circle cx="' + r1(mir ? ox + L * s : ox) + '" cy="' + r1(oy + W * s) + '" r="1.1" fill="#c0392b"/>' +
        tx(mir ? ox + L * s - 2 : ox + 2, oy + W * s + 5, "0,0", 2.8, { fill: "#c0392b", anchor: mir ? "end" : "start" });
      svg += tx(M + 4, oy - padT + 7, tr("partFace") + " " + vf + "  ·  1:" + den, 3.8, { bold: true });   /* F-06: scara în titlu, nu peste lanțul de cote */
    });


    /* detalii: la scară mare, în zona liberă de sub desen — numai când e loc
       și când fereastra e clar mai mică decât piesa */
    var detSvg = "", dTop = M + 6 + padT + W * s + 14, dH = TB_Y - 6 - dTop, drills5 = ops.filter(function (x) { return x.type === "drill" && (x.face === 5 || x.face === 6); });
    if (nView === 1 && dH >= 55 && drills5.length) {
      var vf1 = views[0], mir1 = vf1 === 6;
      var pts = drills5.map(function (x) { return { x: mir1 ? L - x.x : x.x, y: x.y, op: x }; });
      var used = {}, boxes = [], bw = 0;
      var seeds = pts.slice().sort(function (a, b) { return b.op.dia - a.op.dia; });
      for (var si = 0; si < seeds.length && boxes.length < 2; si++) {
        var sd = seeds[si]; if (used[sd.op.id]) continue;
        var clu = pts.filter(function (q) { return !used[q.op.id] && Math.abs(q.x - sd.x) <= 130 && Math.abs(q.y - sd.y) <= 130; });
        var axR = sd.x > L / 2, ayT = sd.y > W / 2;
        var lxs = clu.map(function (q) { return axR ? L - q.x : q.x; }), lys = clu.map(function (q) { return ayT ? W - q.y : q.y; });
        var ww = Math.max(60, Math.max.apply(null, lxs) + 25), wh = Math.max(60, Math.max.apply(null, lys) + 25);
        if (ww > L * 0.6 && wh > W * 0.6) continue;
        ww = Math.min(ww, L); wh = Math.min(wh, W);
        clu.forEach(function (q) { used[q.op.id] = 1; });
        boxes.push({ clu: clu, axR: axR, ayT: ayT, ww: ww, wh: wh });
      }
      var bx = M + 6 + padL;
      boxes.forEach(function (b, bi) {
        var avW = (COL_X - 12 - bx) / (boxes.length - bi), avH = dH - 26;
        var dd = pickScale(avW - 34, avH, b.ww, b.wh), ds = 1 / dd;
        if (ds < s * 1.9) return;                             /* nu merită un detaliu */
        var ox2 = bx + 30, oy2 = dTop + 18;
        var LX = function (q) { return b.axR ? L - q.x : q.x; }, LY = function (q) { return b.ayT ? W - q.y : q.y; };
        var PXd = function (lx) { return b.axR ? ox2 + (b.ww - lx) * ds : ox2 + lx * ds; };
        var PYd = function (ly) { return b.ayT ? oy2 + ly * ds : oy2 + (b.wh - ly) * ds; };
        var inW = b.clu;
        detSvg += tx(bx, dTop + 7, tr("shDetail") + " " + String.fromCharCode(65 + bi) + " — 1:" + dd, 4, { bold: true });
        detSvg += '<rect x="' + r1(ox2) + '" y="' + r1(oy2) + '" width="' + r1(b.ww * ds) + '" height="' + r1(b.wh * ds) + '" fill="#f3efe6" stroke="' + INK + '" stroke-width="0.25" stroke-dasharray="3 1.2 0.6 1.2"/>';
        /* muchiile reale ale piesei, continue */
        var ex0 = b.axR ? ox2 + b.ww * ds : ox2, ey0 = b.ayT ? oy2 : oy2 + b.wh * ds;
        detSvg += ln(ex0, oy2, ex0, oy2 + b.wh * ds, 0.7) + ln(ox2, ey0, ox2 + b.ww * ds, ey0, 0.7);
        var cxs = uniq(inW.map(LX)), cys = uniq(inW.map(function (q) { return b.ayT ? b.wh - LY(q) : LY(q); })), eX = {}, eY = {};
        inW.forEach(function (q) {
          var kx = r1(LX(q)), ky = r1(b.ayT ? b.wh - LY(q) : LY(q)), yy = (b.ayT ? LY(q) : b.wh - LY(q)) * ds, xx = (b.axR ? b.ww - LX(q) : LX(q)) * ds;
          if (eX[kx] == null || yy > eX[kx]) eX[kx] = yy; if (eY[ky] == null || xx > eY[ky]) eY[ky] = xx; });
        if (b.axR) detSvg += '<g transform="translate(' + r1(ox2 + b.ww * ds) + " " + r1(oy2) + ') scale(-1 1)">' + chainSvg(cxs, b.ww, ds, 9, fs, eX, true, "end") + "</g>";
        else detSvg += '<g transform="translate(' + r1(ox2) + " " + r1(oy2) + ')">' + chainSvg(cxs, b.ww, ds, 9, fs, eX, false, "end") + "</g>";
        detSvg += '<g transform="translate(' + r1(ox2) + " " + r1(oy2 + b.wh * ds) + ') rotate(-90)">' + chainSvg(cys, b.wh, ds, 9, fs, eY, false, b.ayT ? "start" : "end") + "</g>";
        inW.forEach(function (q) {
          var r = Math.max(q.op.dia * ds / 2, 0.8), px = PXd(LX(q)), py = PYd(LY(q));
          detSvg += '<circle cx="' + r1(px) + '" cy="' + r1(py) + '" r="' + r1(r) + '" fill="' + (q.op.through ? "#fff" : "#d9d9d9") + '" stroke="' + INK + '" stroke-width="0.3"/>';
          var c = Math.max(r * 1.4, 2);
          detSvg += ln(px - c, py, px + c, py, 0.13, INK, "2 0.5 0.4 0.5") + ln(px, py - c, px, py + c, 0.13, INK, "2 0.5 0.4 0.5");
          detSvg += tx(px + r + 0.8, py - r, tagOf[q.op.id] || "", 3, { bold: true }) + tx(px + r + 0.8, py + r + 3, "Ø" + f(q.op.dia), 2.4, { fill: "#444" });
        });
        bx += avW;
      });
    }
    svg += detSvg;

    /* note: se rup pe rânduri, nu se taie cu «…» (F-06); nota canturilor numai când există găuri în cant */
    var ny = TB_Y - 14 + 6.8;
    var nl1 = wrapTxt(tr("shNote1"), gm.note).concat(edgeOps.length ? wrapTxt(tr("shNote2"), gm.note) : [], pc.poly && pc.poly.length > 8 ? wrapTxt(tr("shCont"), gm.note) : [], sides ? wrapTxt(tr("shEdgeOn"), gm.note) : meta.edgeCount ? wrapTxt(tr("shEdgeCnt").replace("{b}", meta.edge), gm.note) : []), nl2 = wrapTxt(tr("hwVerify"), gm.note);
    var ny2 = ny - 3.4 * (nl1.length + nl2.length);

    /* tabelul din dreapta: întâi la mărimea obișnuită; dacă nu încape, mai strâns; ce tot nu încape se SPUNE, nu dispare */
    var col = null, KS = [1, 0.9, 0.8, 0.72];
    for (var ki = 0; ki < KS.length; ki++) { col = rightCol(KS[ki]); if (!col.drop) break; }
    svg += col.svg;
    if (col.drop) svg += tx(COL_X, ny2 - 4.4, tr("shMore").replace("{n}", col.drop), 2.8, { bold: true, fill: "#a33" });
    nl1.forEach(function (l, i) { svg += tx(COL_X, ny2 + 3.4 * i, l, 2.5, { fill: "#333" }); });
    nl2.forEach(function (l, i) { svg += tx(COL_X, ny2 + 3.4 * nl1.length + 3.4 * i, l, 2.4, { fill: "#a33" }); });

    function rightCol(k) {
      var o = "", drop = 0, ty = M + 6, rowH = 5.2 * k, end = ny2 - 8, lineN = Math.floor(gm.line / k), cols = gm.cols, wCol = PW - M - 3 - COL_X;
      o += tx(COL_X, ty + 3.6, tr("shTable"), 3.6, { bold: true });
      ty += 6;
      o += '<rect x="' + COL_X + '" y="' + r1(ty) + '" width="' + wCol + '" height="' + r1(rowH) + '" fill="#e8e8e8" stroke="' + INK + '" stroke-width="0.2"/>';
      /* cols: x relativ — rif, operație, Ø, adânc., fața, × */
      [[0, "shRef"], [1, "opOp"], [2, "shDia"], [3, "opDepth"], [4, "opFace"], [5, "shQty"]].forEach(function (c) {
        var hs = String(tr(c[1])), hw = (cols[c[0] + 1] || wCol) - cols[c[0]] - 1.4;   /* antetul lung (Profundidad, Bearbeitung) scade cât să stea în coloana lui */
        o += tx(COL_X + cols[c[0]] + 1, ty + 3.6 * k, hs, Math.round(Math.max(1.5 * k, Math.min(2.4 * k, hw / (hs.length * 0.56))) * 100) / 100, { bold: true });
      });
      ty += rowH;
      groups.forEach(function (g) {
        if (ty + rowH > end) { drop += g.ops.length; return; }
        var x = g.o, dia = x.type === "drill" ? "Ø" + f(x.dia) : x.type === "groove" ? f(x.width) : x.type === "slot" ? f(x.len) + "×" + f(x.thk) : x.type === "contour" ? ptsBox(x.pts) : f(x.w) + "×" + f(x.d);
        o += '<rect x="' + COL_X + '" y="' + r1(ty) + '" width="' + wCol + '" height="' + r1(rowH) + '" fill="none" stroke="' + INK + '" stroke-width="0.15"/>';
        o += tx(COL_X + 1, ty + 3.7 * k, g.tag, 3 * k, { bold: true });
        /* gm.nm: ce încape în coloană la 2,6 mm; numele mai lung (germană, polonă) merge pe două rânduri, nu se taie */
        var nmx = Math.floor(gm.nm / k);
        if (g.name.length <= nmx) o += tx(COL_X + cols[1] + 1, ty + 3.6 * k, g.name, 2.6 * k);
        else {
          var nw = Math.floor(gm.nm * 1.3 / k), nl = wrapTxt(g.name, nw);
          if (nl.length > 2) nl = [nl[0], nl.slice(1).join(" ")];
          if (nl[1] && nl[1].length > nw) nl[1] = nl[1].slice(0, nw - 1) + "…";
          nl.forEach(function (w, i) { o += tx(COL_X + cols[1] + 1, ty + (nl.length > 1 ? 2.2 + 2.2 * i : 3.6) * k, w, 2 * k); });
        }
        o += tx(COL_X + cols[2] + 1, ty + 3.6 * k, dia, 2.6 * k);
        o += tx(COL_X + cols[3] + 1, ty + 3.6 * k, x.through || (x.type === "contour" && x.depth == null) ? tr("partThrough") : x.depth == null ? "—" : f(x.depth), 2.6 * k);
        o += tx(COL_X + cols[4] + 1, ty + 3.6 * k, String(x.face), 2.6 * k);
        o += tx(COL_X + cols[5] + 1, ty + 3.6 * k, String(g.ops.length), 2.6 * k, { bold: true });
        ty += rowH;
      });
      if (!groups.length) o += tx(COL_X, ty + 4, tr("partNoOps"), 2.8);
      /* o listă de valori, ruptă pe rânduri; întoarce câte valori n-au avut loc */
      function list(head, items, sep) {
        var line = head, cnt = 0, lost = 0;
        var flush = function () { if (!cnt) return; if (ty + 3.6 * k > end) lost += cnt; else { o += tx(COL_X + 1, ty + 2.6 * k, line, 2.4 * k); ty += 3.6 * k; } };
        items.forEach(function (it) { if (cnt && (line + it).length > lineN) { flush(); line = "     "; cnt = 0; } line += it + sep; cnt++; });
        flush(); ty += 1.2 * k; return lost;
      }
      /* pozițiile, ca listă: literă → (x ; y) din 0,0 */
      var fg = groups.filter(function (g) { return g.o.face >= 5 && g.o.type !== "contour"; });
      if (fg.length) {
        ty += 4 * k; o += tx(COL_X, ty + 3 * k, tr("shPos") + " (x;y)", 3 * k, { bold: true }); ty += 5.5 * k;
        fg.forEach(function (g) { drop += list(g.tag + "  ", g.ops.map(function (x) {
          return x.type === "groove" ? f(x.from.x) + "," + f(x.from.y) + "→" + f(x.to.x) + "," + f(x.to.y) : f(x.x) + ";" + f(x.y); }), "  "); });
      }
      /* găurile din cant: literă, cantul, z, apoi pozițiile u */
      if (edgeOps.length) {
        ty += 2 * k; o += tx(COL_X, ty + 3 * k, tr("shEdgeHoles") + " (u, z)", 3 * k, { bold: true }); ty += 5 * k;
        groups.filter(function (g) { return g.o.face < 5; }).forEach(function (g) {
          var byZ = {}, zs = [];
          g.ops.forEach(function (x) { var z = f(x.z); if (!byZ[z]) { byZ[z] = []; zs.push(z); } byZ[z].push(x); });
          zs.forEach(function (z) { var x = byZ[z][0];
            drop += list(g.tag + "  " + tr("shEdgeN").replace("{n}", x.face) + "  z " + z + "  " + (x.type === "slot" ? f(x.len) + "×" + f(x.thk) : "Ø" + f(x.dia)) + "×" + f(x.depth) + "  u ", byZ[z].map(function (q) { return f(q.u); }), "  "); });
        });
      }
      return { svg: o, drop: drop };
    }

    /* cartuș */
    var X0 = M, Y0 = TB_Y, h = TB_H / 2;
    var qrOn = !!(o.qr && o.qr.svg), qsz = TB_H - 4, qres = qrOn ? qsz + 14 : 0;
    var r1w = gm.row1, r2w = gm.row2;
    var row1 = [[r1w[0], "shCompany", meta.company], [r1w[1], "shProject", meta.project], [r1w[2], "shClient", meta.client], [r1w[3], tr("shTitle"), meta.name]];
    var xx = X0;
    /* sigla firmei (5.80.0): în celula „Firmă", la dreapta; textul firmei își rezervă loc. Fără `meta.logo` cartușul rămâne ca înainte. */
    var logoW = meta.logo ? Math.min(26, Math.round(r1w[0] * 0.4)) : 0;
    row1.forEach(function (c, i) {
      svg += cell(xx, Y0, c[0], h, i === 3 ? tr("shPiece") : tr(c[1]), i === 3 ? (meta.n ? "#" + meta.n + "  " : "") + (c[2] || "") : c[2] || "", i === 3 ? gm.pfs : gm.cfs, i === 3 ? qres : (i === 0 ? logoW : 0));
      if (i === 0 && logoW) svg += '<image href="' + esc(meta.logo) + '" x="' + r1(xx + c[0] - logoW - 1) + '" y="' + r1(Y0 + 1.2) + '" width="' + logoW + '" height="' + r1(h - 2.4) + '" preserveAspectRatio="xMaxYMid meet"/>';
      xx += c[0];
    });
    var row2 = [[r2w[0], "shMat", meta.material], [r2w[1], "shThk", f(pc.thickness) + " mm"], [r2w[2], "shQty", meta.qty == null ? "" : String(meta.qty)],
      [r2w[3], "shEdge", (meta.edge || "—") + (sides && sides.length < 4 ? " (" + sides.join(",") + ")" : "")], [r2w[4], "shScale", "1:" + den], [r2w[5], "shDate", meta.date], [r2w[6], "shSheet", (o.sheetNo || 1) + "/" + (o.sheetTot || 1)], [r2w[7], "shGen", "Ebanist " + (meta.ver || "")]];
    xx = X0;
    row2.forEach(function (c, i) { svg += cell(xx, Y0 + h, c[0], h, tr(c[1]), c[2] || "", gm.cfs, i === 7 ? qres : 0); xx += c[0]; });
    /* Atelier E2/E5: cod QR al piesei (SVG gata făcut) în colțul din dreapta-jos al cartușului, cu codul scris alături.
       Fără `o.qr` foaia rămâne exact cum era. */
    if (o.qr && o.qr.svg) {
      var qs = qsz, qx = PW - M - qs - 2, qy = TB_Y + 2;
      svg += o.qr.svg.replace("<svg ", '<svg x="' + qx + '" y="' + qy + '" width="' + qs + '" height="' + qs + '" ');
      if (o.qr.code) svg += tx(qx - 1.5, TB_Y + TB_H - 3, o.qr.code, 4.2, { anchor: "end", bold: true });
    }
    /* titlul foii, sus în cartuș */
    svg += tx(PW - M - 2, M + 4.5, tr("shTitle"), 3.2, { anchor: "end", fill: "#555" });
    return svg + "</svg>";
  }

  /* piesele comune ale foilor A3 (le folosește și ebanist-elab.js): chenar și cartuș */
  function sheetOpen() {
    return '<svg class="sh-svg" viewBox="0 0 ' + PW + " " + PH + '" width="' + PW + 'mm" height="' + PH + 'mm" ' +
      'xmlns="http://www.w3.org/2000/svg" font-family="Barlow,Arial,sans-serif" fill="' + INK + '">' +
      '<rect width="' + PW + '" height="' + PH + '" fill="#fff"/>' +
      '<rect x="' + M + '" y="' + M + '" width="' + (PW - 2 * M) + '" height="' + (PH - 2 * M) + '" fill="none" stroke="' + INK + '" stroke-width="0.7"/>';
  }
  /* rând = [[lățime, etichetă, valoare, corp?], …], suma lățimilor = 400 */
  function titleBlock(row1, row2) {
    var o = "", xx = M, h = TB_H / 2;
    row1.forEach(function (c) { o += cell(xx, TB_Y, c[0], h, c[1], c[2] || "", c[3] || 4.2); xx += c[0]; });
    xx = M;
    row2.forEach(function (c) { o += cell(xx, TB_Y + h, c[0], h, c[1], c[2] || "", c[3] || 4.2); xx += c[0]; });
    return o;
  }

  var API = { partSheetSVG: partSheetSVG, chainSegs: chainSegs, pickScale: pickScale, groupOps: groupOps,
    sheetOpen: sheetOpen, titleBlock: titleBlock, chainSvg: chainSvg, spreadLabels: spreadLabels, tx: tx, ln: ln, f: f, r1: r1, esc: esc, uniq: uniq,
    PW: PW, PH: PH, M: M, TB_Y: TB_Y, COL_X: COL_X, INK: INK };
  if (typeof module !== "undefined" && module.exports) module.exports = API;
  root.EBSheet = API;
})(typeof globalThis !== "undefined" ? globalThis : this);
