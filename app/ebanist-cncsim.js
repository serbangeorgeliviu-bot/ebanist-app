/* ebanist-cncsim.js — geometria simulatorului de fișier CNC (pur, fără DOM). D-211 / S.1b.
   Pornește de la modelul dat de EBCncRead.parse() și produce: panoul, găurile, traseele discretizate (arcuri) și o
   listă ORDONATĂ de pași de scule pentru animație. Nu are timp real: fișierul nu spune viteza în `.cix`, deci progresul
   se măsoară în lungime de traseu, nu în secunde.
   Presupuneri (afișate în pagină, neverificate pe mașină): originea piesei = colț (0,0) al feței de sus; Z>0 = adâncime sub față;
   direcția arcurilor din `.cix` = `dirCCW`; la `.cid`, V=O → CCW, altfel CW. */
(function (root) {
"use strict";
var TAU = Math.PI * 2;

/* arc de la (sx,sy) la (ex,ey), centru (cx,cy); ccw:boolean. Pași ≤ maxDeg grade. Returnează puncte fără primul. */
function tessArc(sx, sy, ex, ey, cx, cy, ccw, maxDeg) {
  var a0 = Math.atan2(sy - cy, sx - cx), a1 = Math.atan2(ey - cy, ex - cx), sweep;
  if (ccw) { sweep = a1 - a0; while (sweep <= 1e-9) sweep += TAU; }
  else { sweep = a1 - a0; while (sweep >= -1e-9) sweep -= TAU; }
  var r = Math.hypot(sx - cx, sy - cy), n = Math.max(2, Math.ceil(Math.abs(sweep) / ((maxDeg || 6) * Math.PI / 180))), pts = [];
  for (var i = 1; i <= n; i++) {
    var a = a0 + sweep * i / n;
    pts.push(i === n ? [ex, ey] : [cx + r * Math.cos(a), cy + r * Math.sin(a)]);
  }
  return pts;
}

function pathPoints(op) {
  var pts = [], cur = null, assumed = false;
  if (op.start) { cur = [op.start.x, op.start.y]; pts.push(cur); }
  (op.segs || []).forEach(function (g) {
    if (g.xs !== undefined && g.xs !== null) { var s = [g.xs, g.ys]; if (!cur || cur[0] !== s[0] || cur[1] !== s[1]) pts.push(s); cur = s; }
    if (!cur) { cur = [g.x, g.y]; pts.push(cur); return; }
    if (g.t === "line") { cur = [g.x, g.y]; pts.push(cur); }
    else {
      var ccw;
      if (g.dir !== undefined) ccw = !/^dirCW$/.test(String(g.dir)); /* bsolid: doar dirCCW văzut; dirCW presupus pentru invers */
      else { ccw = String(g.v) === "O"; assumed = true; }
      var t = tessArc(cur[0], cur[1], g.x, g.y, g.cx, g.cy, ccw); t.forEach(function (p) { pts.push(p); }); cur = [g.x, g.y];
    }
  });
  return { pts: pts, assumedArcDir: assumed };
}

function plen(pts) { var s = 0; for (var i = 1; i < pts.length; i++) s += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); return s; }

/* model → scenă */
function buildScene(model) {
  var S = { ok: false, panel: null, bores: [], routes: [], steps: [], total: 0, notes: [], bbox: null };
  if (!model || !model.ok || !model.piece) { S.notes.push("model invalid"); return S; }
  S.ok = true; S.panel = { L: model.piece.L, W: model.piece.W, T: model.piece.T };
  /* fața de sus: .cix/.cid → SIDE 0 (sau lipsă); .tcn → fața 1 (specificația Format-4). Restul se numără, nu se desenează. */
  var topSide = model.format === "tcn" ? 1 : 0, skipped = 0;
  var safe = 5, pos = [0, 0], dist = 0, minx = 0, miny = 0, maxx = S.panel.L, maxy = S.panel.W, outside = 0, assumed = false;
  function grow(x, y) { if (x < minx) minx = x; if (x > maxx) maxx = x; if (y < miny) miny = y; if (y > maxy) maxy = y; }
  model.ops.forEach(function (op, idx) {
    if (op.kind === "saw") { skipped++; return; }
    if ((op.kind === "bore" || op.kind === "route") && op.side !== null && op.side !== undefined && op.side !== topSide) { skipped++; return; }
    if (op.kind === "bore") {
      var b = { id: S.bores.length, op: idx, x: op.x, y: op.y, dia: op.dia, depth: op.depth, side: op.side };
      S.bores.push(b); grow(op.x, op.y);
      if (op.x < 0 || op.y < 0 || op.x > S.panel.L || op.y > S.panel.W) outside++;
      var d = Math.hypot(op.x - pos[0], op.y - pos[1]);
      S.steps.push({ t: "bore", op: idx, ref: b.id, from: pos.slice(), to: [op.x, op.y], rapid: d, plunge: op.depth + safe, start: dist, len: d + 2 * (op.depth + safe), depth: op.depth, dia: op.dia });
      dist += d + 2 * (op.depth + safe); pos = [op.x, op.y];
    } else if (op.kind === "route") {
      var pp = pathPoints(op); if (pp.assumedArcDir) assumed = true;
      if (pp.pts.length < 2) { S.notes.push("traseu fără puncte (linia " + op.line + ")"); return; }
      pp.pts.forEach(function (p) { grow(p[0], p[1]); });
      var dep = op.depth !== null && op.depth !== undefined ? op.depth : (op.segs[0] && op.segs[0].zs !== undefined && op.segs[0].zs !== null ? Math.abs(op.segs[0].zs) : 0);
      var rt = { id: S.routes.length, op: idx, pts: pp.pts, depth: dep, closed: op.closed, tool: op.tool ? op.tool.name : (op.raw && op.raw.LAY) || null };
      S.routes.push(rt);
      var rap = Math.hypot(pp.pts[0][0] - pos[0], pp.pts[0][1] - pos[1]), L = plen(pp.pts);
      S.steps.push({ t: "route", op: idx, ref: rt.id, from: pos.slice(), to: pp.pts[0], rapid: rap, plunge: dep + safe, start: dist, len: rap + 2 * (dep + safe) + L, cut: L, depth: dep });
      dist += rap + 2 * (dep + safe) + L; pos = pp.pts[pp.pts.length - 1].slice();
    }
  });
  S.total = dist; S.bbox = { minx: minx, miny: miny, maxx: maxx, maxy: maxy };
  if (outside) S.notes.push(outside + " găuri în afara panoului (după originea presupusă)");
  if (maxx > S.panel.L + 1e-6 || maxy > S.panel.W + 1e-6 || minx < -1e-6 || miny < -1e-6) S.notes.push("traseu(e) ies din panou (dimensiunea sculei, nu o eroare dovedită)");
  if (skipped) S.notes.push(skipped + " operații nedesenate (ferăstrău sau alte fețe decât cea de sus)");
  if (assumed) S.notes.push("direcția arcurilor CID presupusă (V=O → CCW), neconfirmată");
  return S;
}

/* poziția sculei la distanța d pe lista de pași: {x,y,z (adâncime, 0=față), phase, step} */
function toolAt(S, d) {
  if (!S.steps.length) return { x: 0, y: 0, z: -5, phase: "idle", step: -1 };
  d = Math.max(0, Math.min(S.total, d));
  var st = S.steps[0], i;
  for (i = S.steps.length - 1; i >= 0; i--) if (S.steps[i].start <= d) { st = S.steps[i]; break; }
  var u = d - st.start, p = st.plunge, sf = p - st.depth;
  if (u <= st.rapid) { var k = st.rapid ? u / st.rapid : 1; return { x: st.from[0] + (st.to[0] - st.from[0]) * k, y: st.from[1] + (st.to[1] - st.from[1]) * k, z: -sf, phase: "rapid", step: i }; }
  u -= st.rapid;
  if (u <= p) return { x: st.to[0], y: st.to[1], z: -sf + u, phase: "plunge", step: i };      /* z = adâncime; -sf = deasupra feței */
  u -= p;
  if (st.t === "bore") { var up = Math.max(0, p - u); return { x: st.to[0], y: st.to[1], z: -sf + up, phase: "retract", step: i }; }
  if (u <= st.cut) {
    var pts = S.routes[st.ref].pts, acc = 0;
    for (var j = 1; j < pts.length; j++) { var seg = Math.hypot(pts[j][0] - pts[j - 1][0], pts[j][1] - pts[j - 1][1]); if (acc + seg >= u) { var f = seg ? (u - acc) / seg : 0; return { x: pts[j - 1][0] + (pts[j][0] - pts[j - 1][0]) * f, y: pts[j - 1][1] + (pts[j][1] - pts[j - 1][1]) * f, z: st.depth, phase: "cut", step: i }; } acc += seg; }
    var e = pts[pts.length - 1]; return { x: e[0], y: e[1], z: st.depth, phase: "cut", step: i };
  }
  u -= st.cut; var e2 = S.routes[st.ref].pts; e2 = e2[e2.length - 1];
  return { x: e2[0], y: e2[1], z: Math.max(-sf, st.depth - u), phase: "retract", step: i };
}

root.EBCncSim = { tessArc: tessArc, buildScene: buildScene, toolAt: toolAt, pathPoints: pathPoints };
})(typeof globalThis !== "undefined" ? globalThis : this);
