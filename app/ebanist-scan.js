/* =====================================================================
   Ebanist — Import de scan de cameră (D-242)
   ---------------------------------------------------------------------
   Pur: citește fișierul „ebanist-scan” făcut de aplicația iPad RoomScan
   (Apple RoomPlan, LiDAR) și îl face releveu: pereți cu lungime și unghi
   interior, înălțimea camerei, uși și ferestre ca obstacole „vano”.
   Nu scrie în proiect (scrie interfața, după confirmare) și nu atinge
   `ebanist-survey.js`; același global ca restul: `EBScan`.

   Formatul (v1, milimetri, planul podelei = (x, z) din RoomPlan, privit de sus):
     { format:"ebanist-scan", version:1, source:"RoomPlan", units:"mm",
       walls:    [{ cx, cz, dx, dz, len, h, base }],        // segment la mijloc, direcție unitară
       openings: [{ kind:"door"|"window"|"opening", cx, cz, dx, dz, w, h, base }],
       objects:  [{ cat, cx, cz, w, d, h, base }] }         // citite, dar neimportate (încă)

   Pereții vin ca segmente nelegate între ele, cu goluri la colțuri: aici se
   înlănțuie după capete apropiate, colțul e intersecția dreptelor vecine,
   conturul se rotește în sensul releveului (ca la DXF) și golurile se așază pe
   cel mai apropiat perete, măsurate de la colțul lui de start.
   Rotunjirea e numai la emitere (mm, unghi la 0,01°).
   ===================================================================== */
(function (root) {
  "use strict";

  var DEG = Math.PI / 180;
  var CHAIN_TOL = 400;       // mm: cât poate fi de departe capătul următorului perete
  var CORNER_TOL = 600;      // mm: colț intersectat mai departe de capete = nesigur, se ia mijlocul
  var STRAIGHT = 0.5;        // grade: un colț mai plat decât atât nu e colț
  var OPEN_DIST = 500;       // mm: golul mai departe de perete nu se importă

  function fin(x) { return typeof x === "number" && isFinite(x); }
  function round(x, k) { var f = Math.pow(10, k || 0); return Math.round(x * f) / f; }

  /* ---- citirea fișierului ---------------------------------------------- */
  function parse(text) {
    var j;
    try { j = JSON.parse(String(text)); } catch (e) { return { ok: false, error: "json" }; }
    if (!j || j.format !== "ebanist-scan") return { ok: false, error: "format" };
    if (j.version !== 1) return { ok: false, error: "version" };
    if (!Array.isArray(j.walls)) return { ok: false, error: "nowalls" };
    var walls = [], i, w;
    for (i = 0; i < j.walls.length; i++) {
      w = j.walls[i];
      if (w && fin(w.cx) && fin(w.cz) && fin(w.dx) && fin(w.dz) && fin(w.len) && w.len > 0 && Math.hypot(w.dx, w.dz) > 1e-6)
        walls.push({ cx: w.cx, cz: w.cz, dx: w.dx, dz: w.dz, len: w.len, h: fin(w.h) ? w.h : null, base: fin(w.base) ? w.base : 0 });
    }
    if (walls.length < 3) return { ok: false, error: "nowalls" };
    var openings = (Array.isArray(j.openings) ? j.openings : []).filter(function (o) {
      return o && fin(o.cx) && fin(o.cz) && fin(o.w) && o.w > 0 && fin(o.h) && o.h > 0;
    }).map(function (o) {
      return { kind: o.kind === "window" || o.kind === "door" ? o.kind : "opening", cx: o.cx, cz: o.cz, w: o.w, h: o.h, base: fin(o.base) ? Math.max(0, o.base) : 0 };
    });
    return { ok: true, scan: { walls: walls, openings: openings, objects: Array.isArray(j.objects) ? j.objects : [] } };
  }

  /* ---- geometrie -------------------------------------------------------- */
  function seg(w) {
    var l = Math.hypot(w.dx, w.dz), ux = w.dx / l, uz = w.dz / l, h = w.len / 2;
    return { a: { x: w.cx - ux * h, y: w.cz - uz * h }, b: { x: w.cx + ux * h, y: w.cz + uz * h }, h: w.h };
  }
  function dist(p, q) { return Math.hypot(p.x - q.x, p.y - q.y); }

  /* intersecția dreptelor (p1,d1) și (p2,d2); null dacă sunt paralele */
  function meet(p1, d1, p2, d2) {
    var den = d1.x * d2.y - d1.y * d2.x;
    if (Math.abs(den) < Math.sin(3 * DEG)) return null;
    var t = ((p2.x - p1.x) * d2.y - (p2.y - p1.y) * d2.x) / den;
    return { x: p1.x + d1.x * t, y: p1.y + d1.y * t };
  }

  /* înlănțuie segmentele: de la primul, mereu cel mai apropiat capăt liber */
  function chain(segs) {
    var used = segs.map(function () { return false; }), out = [];
    var start = 0, k;
    for (k = 1; k < segs.length; k++) if (dist(segs[k].a, segs[k].b) > dist(segs[start].a, segs[start].b)) start = k;
    used[start] = true; out.push({ a: segs[start].a, b: segs[start].b, h: segs[start].h });
    for (;;) {
      var end = out[out.length - 1].b, best = -1, bd = CHAIN_TOL, flip = false;
      for (k = 0; k < segs.length; k++) {
        if (used[k]) continue;
        var da = dist(end, segs[k].a), db = dist(end, segs[k].b);
        if (da < bd) { bd = da; best = k; flip = false; }
        if (db < bd) { bd = db; best = k; flip = true; }
      }
      if (best < 0) break;
      used[best] = true;
      out.push(flip ? { a: segs[best].b, b: segs[best].a, h: segs[best].h } : { a: segs[best].a, b: segs[best].b, h: segs[best].h });
    }
    return { walls: out, unused: used.filter(function (u) { return !u; }).length, closes: dist(out[out.length - 1].b, out[0].a) < CHAIN_TOL };
  }

  function turn(a, b, c) {   // viraj în b, ca în ebanist-survey.js (y în jos)
    return Math.atan2((b.x - a.x) * (c.y - b.y) - (b.y - a.y) * (c.x - b.x), (b.x - a.x) * (c.x - b.x) + (b.y - a.y) * (c.y - b.y));
  }

  /* ---- scan → releveu ---------------------------------------------------- */
  function toSurvey(scan) {
    var warnings = [], segs = scan.walls.map(seg);
    var ch = chain(segs), W = ch.walls, n = W.length;
    if (n < 3) return { ok: false, error: "nocontour" };
    if (!ch.closes) warnings.push("open");
    if (ch.unused) warnings.push("unused");

    /* colțurile: intersecția peretelui de dinainte cu cel de după */
    var C = [], i;
    for (i = 0; i < n; i++) {
      var P = W[(i + n - 1) % n], Q = W[i];
      var dp = unit(P.a, P.b), dq = unit(Q.a, Q.b);
      var mid = { x: (P.b.x + Q.a.x) / 2, y: (P.b.y + Q.a.y) / 2 };
      var x = meet(P.a, dp, Q.a, dq);
      C.push(x && dist(x, mid) <= CORNER_TOL ? x : mid);
    }
    /* înălțimile pereților (mediană și interval; ordinea nu contează) */
    var H = W.map(function (w) { return w.h; });
    var P2 = C.slice(), k = 0;

    /* colțuri de 180°: un perete, nu doi */
    var merged = true;
    while (merged && P2.length > 3) {
      merged = false;
      for (k = 0; k < P2.length; k++) {
        var a = P2[(k + P2.length - 1) % P2.length], b = P2[k], c = P2[(k + 1) % P2.length];
        if (Math.abs(turn(a, b, c)) < STRAIGHT * DEG || dist(a, b) < 1) { P2.splice(k, 1); H.splice(k, 1); merged = true; break; }
      }
    }
    if (P2.length < 3) return { ok: false, error: "nocontour" };
    n = P2.length;

    /* sensul releveului: virajele pozitive (spre dreapta, pe ecran) */
    var sum = 0;
    for (k = 0; k < n; k++) sum += turn(P2[(k + n - 1) % n], P2[k], P2[(k + 1) % n]);
    if (sum < 0) P2.reverse();   /* înălțimile contează numai ca mediană și interval, ordinea lor nu */

    var walls = [], dirs = [];
    for (k = 0; k < n; k++) {
      var p = P2[k], q = P2[(k + 1) % n];
      walls.push({ len: round(dist(p, q)), angle: round(180 - turn(p, q, P2[(k + 2) % n]) / DEG, 2) });
      dirs.push(unit(p, q));
    }
    /* înălțimea camerei: mediana pereților care au înălțime */
    var hs = H.filter(fin).sort(function (x, y) { return x - y; }), wallH = null;
    if (hs.length) {
      wallH = round(hs[Math.floor(hs.length / 2)]);
      if (hs[hs.length - 1] - hs[0] > 50) warnings.push("heights");
    } else warnings.push("noheight");

    /* uși și ferestre → pe cel mai apropiat perete */
    var obstacles = [], skipped = 0;
    scan.openings.forEach(function (o) {
      var best = -1, bd = Infinity, bt = 0;
      for (var j = 0; j < n; j++) {
        var p0 = P2[j], d = dirs[j], L = dist(p0, P2[(j + 1) % n]);
        var t = (o.cx - p0.x) * d.x + (o.cz - p0.y) * d.y, off = Math.abs(-(o.cx - p0.x) * d.y + (o.cz - p0.y) * d.x);
        if (t < -OPEN_DIST || t > L + OPEN_DIST) continue;
        if (off < bd) { bd = off; best = j; bt = t; }
      }
      if (best < 0 || bd > OPEN_DIST) { skipped++; return; }
      var L2 = dist(P2[best], P2[(best + 1) % n]), fc = bt - o.w / 2;
      fc = Math.max(0, Math.min(fc, Math.max(0, L2 - o.w)));
      obstacles.push({ type: "vano", kind: o.kind, wallIndex: best, fromCorner: round(fc), fromFloor: round(o.base), w: round(o.w), h: round(o.h) });
    });
    if (skipped) warnings.push("openings");

    var gap = null;
    if (root.EBSurvey) gap = root.EBSurvey.closure(walls.map(function (w) { return { len: w.len, angle: w.angle }; })).gap;
    if (gap != null && gap > 0.5 * n + 5) warnings.push("gap");
    return {
      ok: true, walls: walls, wallH: wallH, heights: wallH != null ? [wallH, wallH, wallH] : [null, null, null],
      obstacles: obstacles, warnings: warnings, gap: gap, corners: P2,
      ignored: { objects: scan.objects.length, openings: skipped }
    };
  }

  function unit(p, q) { var l = dist(p, q) || 1; return { x: (q.x - p.x) / l, y: (q.y - p.y) / l }; }

  root.EBScan = { parse: parse, toSurvey: toSurvey, CHAIN_TOL: CHAIN_TOL };
})(typeof window !== "undefined" ? window : globalThis);
