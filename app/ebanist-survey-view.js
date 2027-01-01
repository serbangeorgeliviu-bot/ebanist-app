/* =====================================================================
   Ebanist — Releveu: desenul planului și starea pașilor (D-239)
   ---------------------------------------------------------------------
   Pur: nicio dependență de pagină (global `EBSurveyView` în aplicație,
   `require` în testele Node). Nu schimbă matematica din ebanist-survey.js
   și nu scrie nimic în proiect: primește `p.survey` și întoarce text SVG
   sau stări. Culorile vin din clase CSS (`sp-*`), deci tema deschisă și cea
   închisă merg fără alt cod.

   - model / draw  planul ca desen tehnic: pereți cu grosime și hașură,
                   cote în afara conturului cu linii de cotă și tick-uri,
                   unghiul real la fiecare colț, numere de perete în cerc,
                   obstacole cu simboluri, decalajul ca vector, scară grafică;
   - legend        ce simboluri apar în desen (pentru legenda de sub plan);
   - icon          simbolul unui element, mic, pentru legendă;
   - steps         starea fiecărui pas (gol / incomplet / complet / avertisment)
                   și dacă releveul e gata să fie folosit în proiect;
   - sample        o cameră-exemplu, pentru starea goală.

   Milimetri. Rotunjirea e numai la afișare.
   ===================================================================== */
(function (root) {
  "use strict";

  var S = root.EBSurvey || (typeof require === "function" ? require("./ebanist-survey.js") : null);
  var DEG = Math.PI / 180;

  function r1(v) { return Math.round(v * 10) / 10; }
  function num(v) { var r = Math.round(v * 10) / 10; return String(r); }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function pos(v) { v = +v; return isFinite(v) && v > 0; }

  var OB_TYPES = ["presa", "interr", "tubo", "calorifero", "porta", "finestra", "vano", "nicchia", "colonna", "trave", "altro"];

  /* ---- simbolurile obstacolelor, în cadrul peretelui -------------------
     `s` = de-a lungul peretelui (de la colțul de început), `k` = spre interiorul
     camerei (negativ = în grosimea zidului). Primitivele se transformă apoi în
     coordonate de plan; același cod desenează și simbolul mic din legendă. */
  function symbol(type, c0, c1, u, t, d, ob) {
    var cs = (c0 + c1) / 2, w = Math.max(c1 - c0, 0), P = [], r, i, nf, step;
    switch (type) {
      case "presa":
        P.push({ t: "line", s1: cs, k1: 0, s2: cs, k2: 1.3 * u, c: "sp-ob" });
        P.push({ t: "circle", s: cs, k: 2.9 * u, r: 1.6 * u, c: "sp-ob sp-face" });
        P.push({ t: "line", s1: cs - 0.55 * u, k1: 2.3 * u, s2: cs - 0.55 * u, k2: 3.5 * u, c: "sp-ob" });
        P.push({ t: "line", s1: cs + 0.55 * u, k1: 2.3 * u, s2: cs + 0.55 * u, k2: 3.5 * u, c: "sp-ob" });
        break;
      case "interr":
        P.push({ t: "line", s1: cs, k1: 0, s2: cs, k2: 1.3 * u, c: "sp-ob" });
        P.push({ t: "circle", s: cs, k: 2.9 * u, r: 1.6 * u, c: "sp-ob sp-face" });
        P.push({ t: "line", s1: cs - 0.9 * u, k1: 2.0 * u, s2: cs + 0.9 * u, k2: 3.8 * u, c: "sp-ob" });
        break;
      case "tubo":
        r = Math.max(1.6 * u, w / 2);
        P.push({ t: "circle", s: cs, k: r + 0.2 * u, r: r, c: "sp-ob sp-solid" });
        P.push({ t: "circle", s: cs, k: r + 0.2 * u, r: r * 0.45, c: "sp-ob sp-face" });
        break;
      case "calorifero":
        w = Math.max(w, 5 * u);
        P.push({ t: "rect", s0: cs - w / 2, k0: 0.5 * u, s1: cs + w / 2, k1: 3.1 * u, c: "sp-ob sp-face" });
        nf = Math.max(3, Math.min(14, Math.floor(w / (1.7 * u)))); step = w / nf;
        for (i = 1; i < nf; i++) P.push({ t: "line", s1: cs - w / 2 + i * step, k1: 0.9 * u, s2: cs - w / 2 + i * step, k2: 2.7 * u, c: "sp-ob" });
        break;
      case "porta":   /* golul, foaia deschisă la 90° și arcul ei */
      case "finestra":
      case "vano":
        w = Math.max(w, 4 * u);
        P.push({ t: "rect", s0: cs - w / 2, k0: -t - 0.3 * u, s1: cs + w / 2, k1: 0.3 * u, c: "sp-gap" });
        P.push({ t: "line", s1: cs - w / 2, k1: -t - 0.9 * u, s2: cs - w / 2, k2: 0.9 * u, c: "sp-ob sp-jamb" });
        P.push({ t: "line", s1: cs + w / 2, k1: -t - 0.9 * u, s2: cs + w / 2, k2: 0.9 * u, c: "sp-ob sp-jamb" });
        P.push({ t: "line", s1: cs - w / 2, k1: -t / 2, s2: cs + w / 2, k2: -t / 2, c: "sp-ob sp-thin" });
        if (type === "finestra") P.push({ t: "line", s1: cs - w / 2, k1: -t / 2 + 0.8 * u, s2: cs + w / 2, k2: -t / 2 + 0.8 * u, c: "sp-ob" });
        var lp = ob && root.EBRoom3D && root.EBRoom3D.leafParts(ob, w, 0);   /* D-336: canaturile alese */
        if (lp) {
          lp.leaves.forEach(function (l, li) {
            var h = cs - w / 2 + l.h, sg = lp.op === "out" ? -1 : 1, k0 = lp.op === "out" ? -t : 0;
            if (lp.op === "slide") { P.push({ t: "line", s1: h, k1: (1.2 + 0.9 * li) * u, s2: h + l.dir * l.w, k2: (1.2 + 0.9 * li) * u, c: "sp-ob" }); return; }
            if (lp.op === "fix") { P.push({ t: "line", s1: h, k1: -t, s2: h + l.dir * l.w, k2: 0, c: "sp-ob sp-thin" }); return; }
            P.push({ t: "line", s1: h, k1: k0, s2: h, k2: k0 + sg * l.w, c: "sp-ob" });
            for (i = 0; i < 8; i++) { r = i * Math.PI / 16; step = (i + 1) * Math.PI / 16;
              P.push({ t: "line", s1: h + l.dir * l.w * Math.sin(r), k1: k0 + sg * l.w * Math.cos(r), s2: h + l.dir * l.w * Math.sin(step), k2: k0 + sg * l.w * Math.cos(step), c: "sp-ob sp-thin" }); }
          });
        } else if (type === "porta") {
          P.push({ t: "line", s1: cs - w / 2, k1: 0, s2: cs - w / 2, k2: w, c: "sp-ob" });
          for (i = 0; i < 8; i++) { r = i * Math.PI / 16; step = (i + 1) * Math.PI / 16;
            P.push({ t: "line", s1: cs - w / 2 + w * Math.sin(r), k1: w * Math.cos(r), s2: cs - w / 2 + w * Math.sin(step), k2: w * Math.cos(step), c: "sp-ob sp-thin" }); }
        }
        break;
      case "nicchia":
        w = Math.max(w, 4 * u); d = d > 0 ? d : t * 0.8;
        P.push({ t: "rect", s0: cs - w / 2, k0: -d, s1: cs + w / 2, k1: 0.3 * u, c: "sp-gap" });
        P.push({ t: "line", s1: cs - w / 2, k1: 0, s2: cs - w / 2, k2: -d, c: "sp-ob" });
        P.push({ t: "line", s1: cs - w / 2, k1: -d, s2: cs + w / 2, k2: -d, c: "sp-ob" });
        P.push({ t: "line", s1: cs + w / 2, k1: -d, s2: cs + w / 2, k2: 0, c: "sp-ob" });
        break;
      case "colonna":
        w = Math.max(w, 3 * u);
        P.push({ t: "rect", s0: cs - w / 2, k0: 0, s1: cs + w / 2, k1: d > 0 ? Math.max(d, 2 * u) : Math.min(w, 6 * u), c: "sp-ob sp-solid" });
        break;
      case "trave":
        w = Math.max(w, 5 * u);
        P.push({ t: "rect", s0: cs - w / 2, k0: -t - 0.6 * u, s1: cs + w / 2, k1: 1.4 * u, c: "sp-ob sp-dash" });
        break;
      default:
        P.push({ t: "poly", p: [[cs, 1.0 * u], [cs + 1.8 * u, 2.8 * u], [cs, 4.6 * u], [cs - 1.8 * u, 2.8 * u]], c: "sp-ob sp-face" });
    }
    return P;
  }

  /* transformă primitivele din cadrul (A, d, n) în text SVG */
  function renderPrims(P, fr, u) {
    var o = "";
    function W(s, k) { return { x: fr.ax + fr.dx * s + fr.nx * k, y: fr.ay + fr.dy * s + fr.ny * k }; }
    P.forEach(function (q) {
      var a, b, c, d, pts;
      if (q.t === "line") { a = W(q.s1, q.k1); b = W(q.s2, q.k2); o += '<line class="' + q.c + '" x1="' + r1(a.x) + '" y1="' + r1(a.y) + '" x2="' + r1(b.x) + '" y2="' + r1(b.y) + '"/>'; }
      else if (q.t === "circle") { a = W(q.s, q.k); o += '<circle class="' + q.c + '" cx="' + r1(a.x) + '" cy="' + r1(a.y) + '" r="' + r1(q.r) + '"/>'; }
      else if (q.t === "rect") { a = W(q.s0, q.k0); b = W(q.s1, q.k0); c = W(q.s1, q.k1); d = W(q.s0, q.k1);
        o += '<polygon class="' + q.c + '"' + (q.c.indexOf("sp-dash") >= 0 ? ' stroke-dasharray="' + r1(u * 1.7) + " " + r1(u * 1.1) + '"' : "") + ' points="' + [a, b, c, d].map(function (z) { return r1(z.x) + "," + r1(z.y); }).join(" ") + '"/>'; }
      else if (q.t === "poly") { pts = q.p.map(function (z) { var m = W(z[0], z[1]); return r1(m.x) + "," + r1(m.y); }).join(" "); o += '<polygon class="' + q.c + '" points="' + pts + '"/>'; }
    });
    return o;
  }

  /* ---- modelul planului ---------------------------------------------- */

  function model(sv, o) {
    o = o || {};
    var walls = (sv && sv.walls) || [], n = walls.length, tol = o.tol != null ? o.tol : 50, i;
    var pts = S.planPoints(walls), cl = S.closure(walls, { tol: tol });
    var minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
    pts.forEach(function (p) { minX = Math.min(minX, p.x); maxX = Math.max(maxX, p.x); minY = Math.min(minY, p.y); maxY = Math.max(maxY, p.y); });
    var Wd = maxX - minX, Hd = maxY - minY, M = Math.max(Wd, Hd, 1500);
    var area = 0;
    for (i = 0; i < n; i++) area += pts[i].x * pts[i + 1].y - pts[i + 1].x * pts[i].y;
    area += pts[n].x * pts[0].y - pts[0].x * pts[n].y;
    var sg = area >= 0 ? 1 : -1;
    var t = M * 0.028, mS = M * 0.21, mB = M * 0.3;
    var vb = { x: minX - mS, y: minY - mS, w: Wd + 2 * mS, h: Hd + mS + mB };
    var u = Math.max(vb.w, vb.h) / 100;
    var dir = [], nrm = [], len = [];
    for (i = 0; i < n; i++) {
      var dx = pts[i + 1].x - pts[i].x, dy = pts[i + 1].y - pts[i].y, L = Math.hypot(dx, dy);
      len[i] = L;
      dir[i] = L >= 1 ? { x: dx / L, y: dy / L } : null;
      nrm[i] = dir[i] ? { x: sg * dir[i].y, y: -sg * dir[i].x } : null;
    }
    var cyc = n >= 3 && cl.closed && cl.complete;
    function corner(k) {
      var kk = cyc ? k % n : k, P = pts[kk];
      var a = cyc ? nrm[(kk - 1 + n) % n] : (kk > 0 ? nrm[kk - 1] : null);
      var b = cyc ? nrm[kk] : (kk < n ? nrm[kk] : null);
      if (!a && !b) return { x: P.x, y: P.y };
      if (!a || !b) { var q = a || b; return { x: P.x + q.x * t, y: P.y + q.y * t }; }
      var dot = a.x * b.x + a.y * b.y, den = 1 + dot;
      if (den < 0.3) {
        var sx = a.x + b.x, sy = a.y + b.y, sl = Math.hypot(sx, sy);
        if (sl < 1e-6) return { x: P.x + a.x * t, y: P.y + a.y * t };
        return { x: P.x + sx / sl * t * 2, y: P.y + sy / sl * t * 2 };
      }
      return { x: P.x + (a.x + b.x) * t / den, y: P.y + (a.y + b.y) * t / den };
    }
    var outer = [];
    for (i = 0; i <= n; i++) outer.push(corner(i));
    return { walls: walls, n: n, pts: pts, cl: cl, cyc: cyc, bbox: { minX: minX, maxX: maxX, minY: minY, maxY: maxY }, M: M, sg: sg, t: t, vb: vb, u: u,
      dir: dir, nrm: nrm, len: len, outer: outer, tol: tol };
  }

  function fmtLen(v) { return num(v); }

  function niceScale(maxLen) {
    var c = [100, 200, 250, 500, 1000, 1500, 2000, 2500, 3000, 5000, 10000, 20000], best = c[0];
    c.forEach(function (v) { if (v <= maxLen) best = v; });
    return best;
  }
  function scaleLabel(v) { return v >= 1000 ? (v / 1000) + " m" : v + " mm"; }

  /* cadrul unui perete: originea, direcția, normala spre interior */
  function frameOf(m, i) {
    var A = m.pts[i], d = m.dir[i], nn = m.nrm[i];
    if (!d) return null;
    return { ax: A.x, ay: A.y, dx: d.x, dy: d.y, nx: -nn.x, ny: -nn.y, L: m.len[i] };
  }

  /* desenul complet. opts: sel (index perete), selOb (id), labels {start,end}, overlay(u,m) => text SVG */
  /* insignă „poze aici”: aparat mic + număr; centrul în (x,y), mărimea după u */
  function photoBadge(x, y, u, kind, ref, n) {
    var w = (n > 1 ? 7.6 : 5.4) * u, h = 4.4 * u, x0 = x - w / 2, y0 = y - h / 2, cx = x0 + 2.7 * u;
    return '<g class="sp-ph" data-ph-kind="' + kind + '" data-ph-ref="' + esc(ref) + '"><rect x="' + r1(x0) + '" y="' + r1(y0) + '" width="' + r1(w) + '" height="' + r1(h) + '" rx="' + r1(u * 1.1) + '" stroke-width="' + r1(u * 0.3) + '"/>' +
      '<rect class="sp-phb" x="' + r1(cx - 1.5 * u) + '" y="' + r1(y - 0.9 * u) + '" width="' + r1(3 * u) + '" height="' + r1(1.9 * u) + '" rx="' + r1(u * 0.3) + '" stroke-width="' + r1(u * 0.25) + '"/>' +
      '<circle class="sp-phl" cx="' + r1(cx) + '" cy="' + r1(y + 0.05 * u) + '" r="' + r1(0.65 * u) + '" stroke-width="' + r1(u * 0.25) + '"/>' +
      (n > 1 ? '<text class="sp-t sp-pht" x="' + r1(x0 + 5.6 * u) + '" y="' + r1(y) + '" font-size="' + r1(u * 2.6) + '" text-anchor="middle" dominant-baseline="central">' + n + "</text>" : "") +
      '<circle class="sp-hit" cx="' + r1(x) + '" cy="' + r1(y) + '" r="' + r1(4 * u) + '"/></g>';
  }
  function draw(sv, opts) {
    opts = opts || {};
    var m = model(sv, opts), u = m.u, t = m.t, n = m.n, pts = m.pts, vb = m.vb, i, o = "";
    var sel = opts.sel != null ? opts.sel : -1, labels = opts.labels || {};
    var ob = (sv.obstacles || []);
    var gridStep = (function () { var c = [100, 250, 500, 1000, 2000, 5000], k; for (k = 0; k < c.length; k++) if (vb.w / c[k] <= 26) return c[k]; return 10000; })();
    var gp = "", x, y;
    for (x = Math.ceil(vb.x / gridStep) * gridStep; x <= vb.x + vb.w; x += gridStep) gp += "M" + r1(x) + " " + r1(vb.y) + "V" + r1(vb.y + vb.h);
    for (y = Math.ceil(vb.y / gridStep) * gridStep; y <= vb.y + vb.h; y += gridStep) gp += "M" + r1(vb.x) + " " + r1(y) + "H" + r1(vb.x + vb.w);
    o += '<defs><pattern id="spHatch" width="' + r1(u * 1.5) + '" height="' + r1(u * 1.5) + '" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">' +
      '<line class="sp-hl" x1="0" y1="0" x2="0" y2="' + r1(u * 1.5) + '" stroke-width="' + r1(u * 0.32) + '"/></pattern></defs>';
    o += '<rect class="sp-bg" x="' + r1(vb.x) + '" y="' + r1(vb.y) + '" width="' + r1(vb.w) + '" height="' + r1(vb.h) + '"/>';
    o += '<path class="sp-grid" stroke-width="' + r1(u * 0.12) + '" d="' + gp + '"/>';

    /* podeaua */
    var fp = (m.cyc ? pts.slice(0, n) : pts).map(function (p) { return r1(p.x) + "," + r1(p.y); }).join(" ");
    if (n >= 2) o += '<polygon class="sp-floor" points="' + fp + '"/>';
    if (opts.overlay) o += opts.overlay(u, m);

    /* pereții: zid cu grosime, hașurat; muchia dinspre cameră e linia măsurată */
    var obsByWall = {};
    ob.forEach(function (b) { if (b.wall != null && b.fromCorner != null) (obsByWall[b.wall] = obsByWall[b.wall] || []).push(b); });
    for (i = 0; i < n; i++) {
      if (!m.dir[i]) continue;
      var a = pts[i], b = pts[i + 1], oa = m.outer[i], obb = m.outer[i + 1];
      o += '<g class="sp-w' + (sel === i ? " sel" : "") + '" data-w="' + i + '">' +
        '<polygon class="sp-wall" points="' + [a, b, obb, oa].map(function (z) { return r1(z.x) + "," + r1(z.y); }).join(" ") + '"/>' +
        '<polygon class="sp-wallh" fill="url(#spHatch)" points="' + [a, b, obb, oa].map(function (z) { return r1(z.x) + "," + r1(z.y); }).join(" ") + '"/>' +
        '<line class="sp-edge" stroke-width="' + r1(u * 0.5) + '" x1="' + r1(a.x) + '" y1="' + r1(a.y) + '" x2="' + r1(b.x) + '" y2="' + r1(b.y) + '"/>' +
        '<line class="sp-hit" stroke-width="' + r1(u * 6.5) + '" x1="' + r1(a.x - m.dir[i].x * 0) + '" y1="' + r1(a.y) + '" x2="' + r1(b.x) + '" y2="' + r1(b.y) + '"/></g>';
    }

    /* obstacolele, la poziția lor pe perete */
    var legendTypes = {}, ph = opts.photos || {}, phHtml = "", anyPh = false;
    ob.forEach(function (b) {
      var wi = -1, k;
      for (k = 0; k < n; k++) if (sv.walls[k].id === b.wall) { wi = k; break; }
      if (wi < 0 || b.fromCorner == null || !m.dir[wi]) return;
      var fr = frameOf(m, wi), w = Math.max(+b.w || 60, 60);
      var c0 = Math.max(0, Math.min(fr.L, +b.fromCorner)), c1 = Math.max(0, Math.min(fr.L, +b.fromCorner + w));
      var type = OB_TYPES.indexOf(b.type) >= 0 ? b.type : "altro";
      legendTypes[type] = 1;
      var obc = root.EBRoom3D && root.EBRoom3D.canColor(type) ? root.EBRoom3D.colorOf(b) : null;
      var g = '<g class="sp-o sp-o-' + type + (opts.selOb === b.id ? " sel" : "") + (obc ? " col" : "") + '" data-ob="' + esc(b.id) + '" style="stroke-width:' + r1(u * 0.3) + (obc ? ";--obc:" + root.EBRoom3D.COLORS[obc] : "") + '">';
      g += renderPrims(symbol(type, c0, c1, u, t, +b.d, b), fr, u);
      /* zonă de atingere, mai generoasă decât simbolul */
      var hc = frameCenter(fr, (c0 + c1) / 2, 2.4 * u);
      g += '<circle class="sp-hit" cx="' + r1(hc.x) + '" cy="' + r1(hc.y) + '" r="' + r1(Math.max(4.2 * u, (c1 - c0) / 2)) + '"/>';
      if (b.fromFloor != null && (type === "presa" || type === "interr" || type === "tubo" || type === "calorifero" || type === "altro")) {
        var tp = frameCenter(fr, (c0 + c1) / 2, 7.4 * u);
        g += '<text class="sp-t sp-small" x="' + r1(tp.x) + '" y="' + r1(tp.y) + '" font-size="' + r1(u * 2.5) + '" text-anchor="middle" dominant-baseline="middle">↑' + Math.round(+b.fromFloor) + '</text>';
      }
      if (type === "altro" && typeof b.name === "string" && b.name.trim()) {
        var tn = frameCenter(fr, (c0 + c1) / 2, 10.6 * u), nm = b.name.trim();
        g += '<text class="sp-t sp-small" x="' + r1(tn.x) + '" y="' + r1(tn.y) + '" font-size="' + r1(u * 2.5) + '" text-anchor="middle" dominant-baseline="middle">' + esc(nm.length > 16 ? nm.slice(0, 15) + "…" : nm) + "</text>";
      }
      o += g + "</g>";
      var pc = ph.ob && ph.ob[b.id];
      if (pc) { var pp = frameCenter(fr, (c0 + c1) / 2, 11.8 * u); phHtml += photoBadge(pp.x, pp.y, u, "obst", b.id, pc); anyPh = true; }
    });

    /* unghiurile din colțuri */
    var anyOff = false;
    for (i = 0; i < n; i++) {
      if (!m.dir[i]) continue;
      var th = +m.walls[(i - 1 + n) % n].angle; if (!isFinite(th) || th <= 0) th = 90;
      var P = pts[i], aN = Math.atan2(m.dir[i].y, m.dir[i].x), aP = aN + th * DEG, off = Math.abs(th - 90) > 0.5;
      if (off) anyOff = true;
      var cls = "sp-ang" + (off ? " off" : "");
      if (!off) {
        var ra = 3.2 * u, p1 = { x: P.x + Math.cos(aN) * ra, y: P.y + Math.sin(aN) * ra }, p2 = { x: P.x + Math.cos(aP) * ra, y: P.y + Math.sin(aP) * ra },
          pc = { x: p1.x + p2.x - P.x, y: p1.y + p2.y - P.y };
        o += '<path class="' + cls + '" fill="none" stroke-width="' + r1(u * 0.28) + '" d="M' + r1(p1.x) + " " + r1(p1.y) + "L" + r1(pc.x) + " " + r1(pc.y) + "L" + r1(p2.x) + " " + r1(p2.y) + '"/>';
      } else {
        var rr = 5.2 * u, s1 = { x: P.x + Math.cos(aN) * rr, y: P.y + Math.sin(aN) * rr }, e1 = { x: P.x + Math.cos(aP) * rr, y: P.y + Math.sin(aP) * rr };
        o += '<path class="' + cls + '" fill="none" stroke-width="' + r1(u * 0.5) + '" d="M' + r1(s1.x) + " " + r1(s1.y) + "A" + r1(rr) + " " + r1(rr) + " 0 " + (th > 180 ? 1 : 0) + " 1 " + r1(e1.x) + " " + r1(e1.y) + '"/>';
      }
      var bis = aN + th * DEG / 2, rl = (off ? 10.2 : 7.4) * u;
      o += '<text class="sp-t ' + cls + ' sp-angt" x="' + r1(P.x + Math.cos(bis) * rl) + '" y="' + r1(P.y + Math.sin(bis) * rl) + '" font-size="' + r1(u * (off ? 3.3 : 2.5)) + '" text-anchor="middle" dominant-baseline="middle">' + num(th) + '°</text>';
    }

    /* diagonalele măsurate */
    var anyDiag = false;
    (sv.diagonals || []).forEach(function (d) {
      var r = S.diagonal(sv.walls, d); if (!r) return; anyDiag = true;
      var A2 = pts[r.a], B2 = pts[r.b], bad = r.delta != null && Math.abs(r.delta) > 10;
      o += '<line class="sp-diag' + (bad ? " bad" : "") + '" stroke-width="' + r1(u * 0.4) + '" stroke-dasharray="' + r1(u * 2.4) + " " + r1(u * 1.6) + '" x1="' + r1(A2.x) + '" y1="' + r1(A2.y) + '" x2="' + r1(B2.x) + '" y2="' + r1(B2.y) + '"/>';
      o += '<text class="sp-t sp-diagt' + (bad ? " bad" : "") + '" x="' + r1((A2.x + B2.x) / 2) + '" y="' + r1((A2.y + B2.y) / 2) + '" font-size="' + r1(u * 3.2) + '" text-anchor="middle" dominant-baseline="middle">' + Math.round(d.len ? d.len : r.plan) + '</text>';
    });

    /* cotele: în afara conturului, cu linii de ajutor și tick-uri oblice */
    var dd = t + M_(m) * 0.062;
    for (i = 0; i < n; i++) {
      if (!m.dir[i]) continue;
      var d = m.dir[i], nn = m.nrm[i], A = pts[i], B = pts[i + 1];
      var p0 = { x: A.x + nn.x * dd, y: A.y + nn.y * dd }, p1b = { x: B.x + nn.x * dd, y: B.y + nn.y * dd };
      var e0 = { x: A.x + nn.x * (t * 0.7), y: A.y + nn.y * (t * 0.7) }, e0b = { x: A.x + nn.x * (dd + 1.6 * u), y: A.y + nn.y * (dd + 1.6 * u) };
      var e1b = { x: B.x + nn.x * (t * 0.7), y: B.y + nn.y * (t * 0.7) }, e1c = { x: B.x + nn.x * (dd + 1.6 * u), y: B.y + nn.y * (dd + 1.6 * u) };
      var tv = { x: (d.x + nn.x) * 0.7071 * 1.5 * u, y: (d.y + nn.y) * 0.7071 * 1.5 * u };
      var ang = Math.atan2(d.y, d.x) / DEG; if (ang > 90) ang -= 180; if (ang <= -90) ang += 180;
      var mid = { x: (p0.x + p1b.x) / 2, y: (p0.y + p1b.y) / 2 };
      o += '<g class="sp-dim' + (sel === i ? " sel" : "") + '" data-w="' + i + '">' +
        '<line x1="' + r1(e0.x) + '" y1="' + r1(e0.y) + '" x2="' + r1(e0b.x) + '" y2="' + r1(e0b.y) + '" stroke-width="' + r1(u * 0.16) + '"/>' +
        '<line x1="' + r1(e1b.x) + '" y1="' + r1(e1b.y) + '" x2="' + r1(e1c.x) + '" y2="' + r1(e1c.y) + '" stroke-width="' + r1(u * 0.16) + '"/>' +
        '<line x1="' + r1(p0.x) + '" y1="' + r1(p0.y) + '" x2="' + r1(p1b.x) + '" y2="' + r1(p1b.y) + '" stroke-width="' + r1(u * 0.22) + '"/>' +
        '<line x1="' + r1(p0.x - tv.x) + '" y1="' + r1(p0.y - tv.y) + '" x2="' + r1(p0.x + tv.x) + '" y2="' + r1(p0.y + tv.y) + '" stroke-width="' + r1(u * 0.4) + '"/>' +
        '<line x1="' + r1(p1b.x - tv.x) + '" y1="' + r1(p1b.y - tv.y) + '" x2="' + r1(p1b.x + tv.x) + '" y2="' + r1(p1b.y + tv.y) + '" stroke-width="' + r1(u * 0.4) + '"/>' +
        '<text class="sp-t sp-dimt" transform="translate(' + r1(mid.x) + " " + r1(mid.y) + ") rotate(" + r1(ang) + ')" y="' + r1(-u * 0.9) + '" font-size="' + r1(u * 3.7) + '" text-anchor="middle">' + fmtLen(+m.walls[i].len || 0) + '</text>' +
        '<line class="sp-hit" x1="' + r1(p0.x) + '" y1="' + r1(p0.y) + '" x2="' + r1(p1b.x) + '" y2="' + r1(p1b.y) + '" stroke-width="' + r1(u * 6) + '"/></g>';
    }

    /* numerele pereților, în cerc, în interior; ocolesc obstacolele de pe același perete */
    for (i = 0; i < n; i++) {
      if (!m.dir[i]) continue;
      var fr2 = frameOf(m, i), spans = (obsByWall[sv.walls[i].id] || []).map(function (b) { var w = Math.max(+b.w || 60, 60); return [+b.fromCorner - 3.5 * u, +b.fromCorner + w + 3.5 * u]; });
      var fr0 = [0.5, 0.35, 0.65, 0.22, 0.78, 0.12, 0.88], pick = 0.5, kf;
      for (kf = 0; kf < fr0.length; kf++) { var sx = fr0[kf] * fr2.L; if (!spans.some(function (q) { return sx > q[0] && sx < q[1]; })) { pick = fr0[kf]; break; } }
      var np = frameCenter(fr2, pick * fr2.L, 5.4 * u);
      o += '<g class="sp-num' + (sel === i ? " sel" : "") + '" data-w="' + i + '"><circle cx="' + r1(np.x) + '" cy="' + r1(np.y) + '" r="' + r1(u * 2.7) + '"/>' +
        '<text x="' + r1(np.x) + '" y="' + r1(np.y) + '" font-size="' + r1(u * 3.1) + '" text-anchor="middle" dominant-baseline="central">' + (i + 1) + '</text></g>';
      var wc = ph.wall && ph.wall[sv.walls[i].id];
      if (wc) { var ws = Math.max(0.08 * fr2.L, Math.min(0.92 * fr2.L, pick * fr2.L + (pick <= 0.5 ? 1 : -1) * 7.4 * u)), wp = frameCenter(fr2, ws, 5.4 * u); phHtml += photoBadge(wp.x, wp.y, u, "wall", sv.walls[i].id, wc); anyPh = true; }
    }

    o += phHtml;
    /* decalajul: vectorul de la unde se oprește conturul la start */
    var gap = m.cl.gap, open = m.cl.complete && !m.cl.closed && n >= 2;
    var first = pts[0], last = pts[n];
    if (open) {
      var gv = { x: first.x - last.x, y: first.y - last.y }, gl = Math.hypot(gv.x, gv.y) || 1, gd = { x: gv.x / gl, y: gv.y / gl }, hs = 3.2 * u;
      var tip = first, base = { x: tip.x - gd.x * hs, y: tip.y - gd.y * hs };
      o += '<line class="sp-gapv" stroke-width="' + r1(u * 0.7) + '" x1="' + r1(last.x) + '" y1="' + r1(last.y) + '" x2="' + r1(base.x) + '" y2="' + r1(base.y) + '"/>';
      o += '<polygon class="sp-gapa" points="' + r1(tip.x) + "," + r1(tip.y) + " " + r1(base.x - gd.y * hs * 0.5) + "," + r1(base.y + gd.x * hs * 0.5) + " " + r1(base.x + gd.y * hs * 0.5) + "," + r1(base.y - gd.x * hs * 0.5) + '"/>';
      var gm = { x: (first.x + last.x) / 2 - gd.y * 4.4 * u, y: (first.y + last.y) / 2 + gd.x * 4.4 * u };
      o += '<text class="sp-t sp-gapt" x="' + r1(gm.x) + '" y="' + r1(gm.y) + '" font-size="' + r1(u * 3.6) + '" text-anchor="middle" dominant-baseline="middle">Δ ' + Math.round(gap) + ' mm</text>';
      o += '<rect class="sp-end" stroke-width="' + r1(u * 0.4) + '" x="' + r1(last.x - u * 1.5) + '" y="' + r1(last.y - u * 1.5) + '" width="' + r1(u * 3) + '" height="' + r1(u * 3) + '"/>';
      var le = labelNear(last, m.outer[n] || last, u, 5.6);
      o += '<text class="sp-t sp-endt" x="' + r1(le.x) + '" y="' + r1(le.y) + '" font-size="' + r1(u * 2.8) + '" text-anchor="middle" dominant-baseline="middle">' + esc(labels.end || "") + '</text>';
    }
    if (n >= 1) {
      o += '<circle class="sp-start" stroke-width="' + r1(u * 0.4) + '" cx="' + r1(first.x) + '" cy="' + r1(first.y) + '" r="' + r1(u * 1.7) + '"/>';
      var ls = labelNear(first, m.outer[0], u, 6);
      o += '<text class="sp-t sp-startt" x="' + r1(ls.x) + '" y="' + r1(ls.y) + '" font-size="' + r1(u * 2.8) + '" text-anchor="middle" dominant-baseline="middle">' + esc(labels.start || "") + '</text>';
    }

    /* scara grafică (jos, stânga) și sensul măsurării (jos, dreapta) */
    var sl = niceScale(vb.w * 0.26), sx0 = vb.x + 4 * u, sy0 = vb.y + vb.h - 4.6 * u, bh = u * 1.1;
    o += '<g class="sp-scale" stroke-width="' + r1(u * 0.18) + '"><rect class="sp-sc0" x="' + r1(sx0) + '" y="' + r1(sy0) + '" width="' + r1(sl / 2) + '" height="' + r1(bh) + '"/>' +
      '<rect class="sp-sc1" x="' + r1(sx0 + sl / 2) + '" y="' + r1(sy0) + '" width="' + r1(sl / 2) + '" height="' + r1(bh) + '"/>' +
      '<text class="sp-t sp-small" x="' + r1(sx0) + '" y="' + r1(sy0 - u * 1.3) + '" font-size="' + r1(u * 2.6) + '" text-anchor="middle">0</text>' +
      '<text class="sp-t sp-small" x="' + r1(sx0 + sl) + '" y="' + r1(sy0 - u * 1.3) + '" font-size="' + r1(u * 2.6) + '" text-anchor="middle">' + scaleLabel(sl) + '</text></g>';
    if (n >= 2) {
      var cx = vb.x + vb.w - 6 * u, cy = vb.y + vb.h - 5 * u, ar = 2.4 * u, cw = m.sg > 0 ? 1 : 0;
      var a0 = -Math.PI * 0.85, a1 = Math.PI * 0.45, sxa = cx + Math.cos(cw ? a0 : a1) * ar, sya = cy + Math.sin(cw ? a0 : a1) * ar, exa = cx + Math.cos(cw ? a1 : a0) * ar, eya = cy + Math.sin(cw ? a1 : a0) * ar;
      o += '<path class="sp-dirp" fill="none" stroke-width="' + r1(u * 0.4) + '" d="M' + r1(sxa) + " " + r1(sya) + "A" + r1(ar) + " " + r1(ar) + " 0 1 " + cw + " " + r1(exa) + " " + r1(eya) + '"/>';
      var tgx = cw ? -Math.sin(a1) : Math.sin(a0), tgy = cw ? Math.cos(a1) : -Math.cos(a0);
      o += '<polygon class="sp-dira" points="' + r1(exa + tgx * u * 1.4) + "," + r1(eya + tgy * u * 1.4) + " " + r1(exa - tgy * u * 0.9) + "," + r1(eya + tgx * u * 0.9) + " " + r1(exa + tgy * u * 0.9) + "," + r1(eya - tgx * u * 0.9) + '"/>';
      o += '<text class="sp-t sp-small" x="' + r1(cx - ar - u * 1.4) + '" y="' + r1(cy) + '" font-size="' + r1(u * 2.6) + '" text-anchor="end" dominant-baseline="middle">' + (n >= 3 ? "1→2→3" : "1→2") + '</text>';
    }

    /* nord (opțional, `sv.north` în grade, sensul acelor de ceasornic față de sus): săgeată în colțul din dreapta-sus */
    if (isFinite(parseFloat(sv.north)) && sv.north !== null && sv.north !== "") {
      var nd = ((parseFloat(sv.north) % 360) + 360) % 360, ncx = vb.x + vb.w - u * 6, ncy = vb.y + u * 7;
      o += '<g class="sp-north" transform="translate(' + r1(ncx) + ' ' + r1(ncy) + ') rotate(' + r1(nd) + ')">' +
        '<circle class="sp-nc" r="' + r1(u * 4.2) + '" stroke-width="' + r1(u * 0.25) + '"/>' +
        '<polygon class="sp-na" points="0,' + r1(-u * 3.6) + ' ' + r1(u * 1.5) + ',' + r1(u * 1.4) + ' 0,' + r1(u * 0.5) + ' ' + r1(-u * 1.5) + ',' + r1(u * 1.4) + '"/>' +
        '<text class="sp-t sp-nt" x="0" y="' + r1(-u * 5.2) + '" font-size="' + r1(u * 2.6) + '" text-anchor="middle">N</text></g>';
    }

    var legend = ["wall", "dim"];
    if (anyOff) legend.push("ang");
    if (open) legend.push("gap");
    if (anyDiag) legend.push("diag");
    if (anyPh) legend.push("ph");
    OB_TYPES.forEach(function (k) { if (legendTypes[k]) legend.push("o_" + k); });
    return { viewBox: [r1(vb.x), r1(vb.y), r1(vb.w), r1(vb.h)].join(" "), svg: o, legend: legend, u: u, model: m };
  }

  function M_(m) { return m.M; }
  function frameCenter(fr, s, k) { return { x: fr.ax + fr.dx * s + fr.nx * k, y: fr.ay + fr.dy * s + fr.ny * k }; }
  /* poziția unei etichete lângă un colț, pe direcția dinspre contur spre exterior */
  function labelNear(P, O, u, k) {
    var vx = O.x - P.x, vy = O.y - P.y, l = Math.hypot(vx, vy);
    if (l < 1e-6) return { x: P.x, y: P.y - k * u };
    return { x: P.x + vx / l * k * u, y: P.y + vy / l * k * u };
  }

  /* ---- legenda ---------------------------------------------------------- */
  function icon(key) {
    var u = 2, body = "", w = 34, h = 16;
    if (key === "wall") body = '<rect class="sp-wall" x="2" y="4" width="30" height="8"/><rect class="sp-wallh" fill="url(#spHatchL)" x="2" y="4" width="30" height="8"/><line class="sp-edge" stroke-width="1" x1="2" y1="12" x2="32" y2="12"/>';
    else if (key === "dim") body = '<g class="sp-dim"><line x1="3" y1="8" x2="31" y2="8" stroke-width="0.6"/><line x1="3" y1="4.5" x2="3" y2="11.5" stroke-width="0.5"/><line x1="31" y1="4.5" x2="31" y2="11.5" stroke-width="0.5"/><line x1="1.5" y1="9.5" x2="4.5" y2="6.5" stroke-width="0.9"/><line x1="29.5" y1="9.5" x2="32.5" y2="6.5" stroke-width="0.9"/></g>';
    else if (key === "ang") body = '<path class="sp-ang off" fill="none" stroke-width="1.2" d="M10 3V13H24"/><path class="sp-ang off" fill="none" stroke-width="1.2" d="M10 8A5 5 0 0 0 15 13"/>';
    else if (key === "gap") body = '<line class="sp-gapv" stroke-width="1.4" x1="3" y1="8" x2="25" y2="8"/><polygon class="sp-gapa" points="32,8 25,4.6 25,11.4"/>';
    else if (key === "ph") body = '<g class="sp-ph"><rect x="9" y="2.5" width="16" height="11" rx="3" stroke-width="1"/><rect class="sp-phb" x="13" y="6.5" width="8" height="5" rx="1" stroke-width="0.8"/><circle class="sp-phl" cx="17" cy="9" r="1.8" stroke-width="0.8"/></g>';
    else if (key === "diag") body = '<line class="sp-diag" stroke-width="1.2" x1="3" y1="13" x2="31" y2="3"/>';
    else if (key.indexOf("o_") === 0) {
      var tp = key.slice(2), P = symbol(tp, 14, 20, u, 3);
      body = '<rect class="sp-wall" x="1" y="1" width="32" height="3"/><rect class="sp-wallh" fill="url(#spHatchL)" x="1" y="1" width="32" height="3"/>' +
        '<g class="sp-o sp-o-' + tp + '" style="stroke-width:0.6">' + renderPrims(P, { ax: 3, ay: 4, dx: 1, dy: 0, nx: 0, ny: 1 }, u) + "</g>";
    }
    return '<svg class="svp sp-ic" viewBox="0 0 ' + w + " " + h + '" width="34" height="16" aria-hidden="true"><defs><pattern id="spHatchL" width="3" height="3" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line class="sp-hl" x1="0" y1="0" x2="0" y2="3" stroke-width="0.7"/></pattern></defs>' + body + "</svg>";
  }

  /* ---- starea pașilor ---------------------------------------------------- */
  function steps(sv, o) {
    o = o || {};
    var tol = o.tol != null ? o.tol : 50;
    var walls = (sv && sv.walls) || [], n = walls.length;
    var out = { walls: { st: "empty", n: n, missing: 0, closed: false, gap: 0, complete: false },
      heights: { st: "empty", count: 0, wallH: null, delta: null, unlevel: false },
      obst: { st: "empty", n: 0, incomplete: 0 }, validContour: false, validHeights: false, ready: false, done: 0, total: 2, next: "walls", missing: [] };
    if (!sv) return out;
    var cl = S.closure(walls, { tol: tol });
    var miss = walls.filter(function (w) { return !pos(w.len); }).length;
    out.walls.missing = miss; out.walls.complete = n > 0 && miss === 0; out.walls.gap = cl.gap; out.walls.closed = out.walls.complete && cl.closed && n >= 3;
    if (!n) out.walls.st = "empty";
    else if (miss > 0 || n < 3) out.walls.st = "partial";
    else if (!cl.closed) out.walls.st = "warn";
    else out.walls.st = "done";
    out.validContour = out.walls.st === "done";

    var hv = (sv.heights || []).filter(pos).map(Number);
    out.heights.count = hv.length; out.heights.wallH = pos(sv.wallH) ? +sv.wallH : null;
    if (hv.length > 1) { out.heights.delta = Math.max.apply(null, hv) - Math.min.apply(null, hv); out.heights.unlevel = out.heights.delta > 10; }
    out.validHeights = hv.length >= 1 || out.heights.wallH != null;
    if (!hv.length && out.heights.wallH == null) out.heights.st = "empty";
    else if (hv.length >= 3) out.heights.st = "done";
    else out.heights.st = "partial";

    var obs = sv.obstacles || [];
    out.obst.n = obs.length;
    out.obst.incomplete = obs.filter(function (b) { return !b.wall || b.fromCorner == null; }).length;
    out.obst.st = !obs.length ? "empty" : out.obst.incomplete ? "partial" : "done";

    out.done = (out.walls.st === "done" ? 1 : 0) + (out.heights.st === "done" ? 1 : 0);
    out.ready = out.validContour && out.validHeights;
    if (!out.validContour) out.missing.push("contour");
    if (!out.validHeights) out.missing.push("heights");
    out.next = out.walls.st !== "done" ? "walls" : out.heights.st !== "done" ? "heights" : out.obst.st === "empty" || out.obst.st === "partial" ? "obst" : "use";
    return out;
  }

  /* gol = nimic măsurat: atunci se arată ecranul care învață */
  function isBlank(sv) {
    if (!sv) return true;
    return !(sv.walls && sv.walls.length) && !(sv.obstacles && sv.obstacles.length) && !(sv.heights || []).some(pos) && !pos(sv.wallH) && !(sv.diagonals && sv.diagonals.length);
  }

  /* o cameră-exemplu: dreptunghi cu ușă, prize și calorifer */
  function sample(uid) {
    var id = typeof uid === "function" ? uid : function () { return "x" + Math.random().toString(36).slice(2, 9); };
    var w = [{ id: id(), len: 4200, angle: 90, bow: null }, { id: id(), len: 3100, angle: 90, bow: null }, { id: id(), len: 4200, angle: 90, bow: null }, { id: id(), len: 3100, angle: 90, bow: null }];
    return { walls: w, heights: [2540, 2535, 2550], wallH: 2550, slope: null, diagonals: [],
      obstacles: [
        { id: id(), type: "vano", wall: w[1].id, fromCorner: 700, fromFloor: 0, w: 900, h: 2100 },
        { id: id(), type: "presa", wall: w[0].id, fromCorner: 600, fromFloor: 300, w: 80, h: 80 },
        { id: id(), type: "interr", wall: w[0].id, fromCorner: 1500, fromFloor: 1100, w: 80, h: 80 },
        { id: id(), type: "calorifero", wall: w[2].id, fromCorner: 1100, fromFloor: 150, w: 1000, h: 600 }
      ] };
  }

  root.EBSurveyView = { model: model, draw: draw, legend: function (sv, o) { return draw(sv, o).legend; }, icon: icon, steps: steps, isBlank: isBlank, sample: sample, OB_TYPES: OB_TYPES, niceScale: niceScale };
  if (typeof module !== "undefined" && module.exports) module.exports = root.EBSurveyView;
})(typeof globalThis !== "undefined" ? globalThis : this);
