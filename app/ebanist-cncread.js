/* ebanist-cncread.js — cititor de fișiere de mașină Biesse `.cix`/`.cid` (pur, fără DOM, fără rețea).
   D-211 / FAZA S.1a. Citește TEXTUL unui fișier și îl aduce la un model intermediar; nu interpretează ce nu e în fișier.

   Ce știe (numai ce s-a văzut în 70 de fișiere `.cix` și 103 `.cid` de nesting, vezi
   ebanist-hq/01-arhitectura/Ebanist-CIX-Format-Observat-v1.md):
     • dialectul „bsolid”: BEGIN ID / MAINDATA (LPX,LPY,LPZ) / VB / MACRO (BG, ROUT, START_POINT, LINE_EP, ARC_EPCE, ENDPATH);
     • dialectul „cid”: ID cu AXIS, MAINDATA (LX,LY,LZ,OX,OY,OZ), BLOCK (PLINE cu TECH + LINE/ARC, CUSTOM cu TECH + POINT).
   Ce NU face: nu stabilește originea, sensul lui Z, unitatea sau semnificația parametrilor (TTP, TCL, CRC, RTY, CKA …).
   Valorile lor rămân în `raw` ca text, exact cum apar. Un macro necunoscut nu se aruncă: ajunge în `unknown` cu un avertisment.
   Nu rotunjește: numerele sunt cele din text (regula „milimetri, fără rotunjire în lanț”).

   parse(text) → { format:"cix", dialect:"bsolid"|"cid"|null, header:{rel,axis,name}, piece:{L,W,T,ox,oy,oz}|null,
                   ops:[…], unknown:[…], warnings:[{line,msg}], errors:[{line,msg}], ok:boolean }
   op bore  : {kind:"bore", side, x, y, z, depth, dia, raw, line}
   op route : {kind:"route", side, depth, start:{x,y,z}|null, segs:[{t:"line",x,y,zs,ze}|{t:"arc",x,y,cx,cy,dir,zs,ze}], closed, raw, line}
   op pline (cid) : {kind:"route", …, tool:{name,…raw}}  (același tip „route”, segmentele cu xs/ys în plus)
   summary(model) → {bores, routes, dias:[…], depths:[…]} pentru verificări.                                                     */
(function (root) {
"use strict";

var NUM = /^[+-]?(?:\d+\.?\d*|\.\d+)(?:[eE][+-]?\d+)?$/;
function num(v) { return NUM.test(String(v).trim()) ? parseFloat(v) : null; }
function unq(v) { v = String(v).trim(); return v.length > 1 && v[0] === '"' && v[v.length - 1] === '"' ? v.slice(1, -1) : v; }
function same(a, b) { return Math.abs(a - b) < 1e-9; }

/* împarte „a=1,b=2,c=3” (valori fără virgulă în interior; `ANG=90,0` rămâne text) */
function kvLine(s) {
  var out = {}, parts = s.split(","), last = null;
  for (var i = 0; i < parts.length; i++) {
    var m = /^\s*([A-Za-z_][A-Za-z0-9_]*)=(.*)$/.exec(parts[i]);
    if (m) { last = m[1]; out[last] = m[2].trim(); }
    else if (last) out[last] += "," + parts[i].trim();
  }
  return out;
}

function parse(text) {
  var M = { format: "cix", dialect: null, header: { rel: null, axis: null, name: null }, piece: null,
            ops: [], unknown: [], warnings: [], errors: [], ok: false };
  if (typeof text !== "string" || !text.trim()) { M.errors.push({ line: 0, msg: "fișier gol" }); return M; }
  if (text.charCodeAt(0) === 0xFEFF) text = text.slice(1);
  var lines = text.replace(/\r/g, "").split("\n");
  function warn(i, msg) { M.warnings.push({ line: i + 1, msg: msg }); }
  function err(i, msg) { M.errors.push({ line: i + 1, msg: msg }); }

  var stack = [], i, sawMain = false, sawId = false;
  var cur = null;           /* macro curent (bsolid) */
  var route = null;         /* traseu deschis (bsolid): ROUT … ENDPATH */
  var block = null;         /* BLOCK curent (cid) */
  var tech = null;          /* TECH curent */
  var inLines = false;

  function pushOp(op) { M.ops.push(op); }
  function closeRoute(at) {
    if (!route) return;
    var r = route; route = null;
    var s = r.start;
    var last = r.segs.length ? r.segs[r.segs.length - 1] : null;
    r.closed = !!(s && last && same(last.x, s.x) && same(last.y, s.y));
    pushOp(r);
  }

  for (i = 0; i < lines.length; i++) {
    var raw = lines[i], s = raw.trim();
    if (!s) continue;

    var mb = /^BEGIN\s+(\w+)(?:\s+(.*))?$/.exec(s);
    if (mb) {
      var nm = mb[1];
      stack.push({ n: nm, i: i });
      if (nm === "ID") { sawId = true; M.header.rel = null; if (mb[2]) M.header.id = mb[2].trim(); }
      else if (nm === "MAINDATA") sawMain = true;
      else if (nm === "MACRO") cur = { name: null, p: {}, line: i + 1 };
      else if (nm === "BLOCK") { block = { name: null, side: null, tech: null, kind: null, segs: [], points: [], ref: null, line: i + 1 }; M.dialect = M.dialect || "cid"; }
      else if (nm === "PLINE") { if (block) block.kind = "pline"; inLines = true; }
      else if (nm === "CUSTOM") { if (block) block.kind = "custom"; }
      else if (nm === "TECH") tech = {};
      continue;
    }
    var me = /^END\s+(\w+)\s*$/.exec(s);
    if (me) {
      var en = me[1], top = stack.pop();
      if (!top) { err(i, "END " + en + " fără BEGIN"); continue; }
      if (top.n !== en) { err(i, "END " + en + " nu se potrivește cu BEGIN " + top.n + " (linia " + (top.i + 1) + ")"); continue; }
      if (en === "MACRO") finishMacro(cur, i);
      else if (en === "TECH") { if (block) block.tech = tech; tech = null; }
      else if (en === "PLINE") inLines = false;
      else if (en === "BLOCK") { finishBlock(block); block = null; }
      continue;
    }

    var top2 = stack.length ? stack[stack.length - 1].n : null;
    if (top2 === "ID") {
      if (s[0] === "'") { M.header.name = s.slice(1); continue; }
      var kv = /^([A-Za-z_]\w*)=\s*(.*)$/.exec(s);
      if (kv) { if (kv[1] === "REL") M.header.rel = num(kv[2]); else if (kv[1] === "AXIS") M.header.axis = kv[2]; }
      continue;
    }
    if (top2 === "MAINDATA") {
      var k = /^([A-Za-z_]\w*)=(.*)$/.exec(s);
      if (k) { (M._md = M._md || {})[k[1]] = unq(k[2]); }
      continue;
    }
    if (top2 === "VB") continue;
    if (top2 === "MACRO" && cur) {
      var pm = /^PARAM,NAME=(\w+),VALUE=(.*)$/.exec(s), nn = /^NAME=(\w+)$/.exec(s);
      if (nn) cur.name = nn[1]; else if (pm) cur.p[pm[1]] = pm[2].trim(); else warn(i, "linie neînțeleasă în MACRO: " + s.slice(0, 60));
      continue;
    }
    if (top2 === "TECH" && tech) {
      var tk = /^([A-Za-z_]\w*)=(.*)$/.exec(s);
      if (tk) tech[tk[1]] = tk[2].trim(); else warn(i, "linie neînțeleasă în TECH: " + s.slice(0, 60));
      continue;
    }
    if (block && (top2 === "BLOCK" || top2 === "PLINE" || top2 === "CUSTOM")) {
      var bn = /^NAME=(.*)$/.exec(s), bs = /^SIDE=(.*)$/.exec(s), rp = /^REFPOINT=(.*)$/.exec(s);
      if (bn) { block.name = bn[1].trim(); continue; }
      if (bs) { block.side = num(bs[1]); continue; }
      if (rp) { block.ref = rp[1].trim(); continue; }
      var f = /^(LINE|ARC|POINT),(.*)$/.exec(s);
      if (f) {
        var d = kvLine(f[2]), nd = {};
        Object.keys(d).forEach(function (q) { var v = num(d[q]); nd[q] = v === null ? d[q] : v; });
        nd.__t = f[1]; nd.__line = i + 1;
        (f[1] === "POINT" ? block.points : block.segs).push(nd);
        continue;
      }
      warn(i, "linie neînțeleasă în BLOCK: " + s.slice(0, 60));
      continue;
    }
    warn(i, "linie în afara oricărui bloc cunoscut: " + s.slice(0, 60));
  }
  while (stack.length) { var t = stack.pop(); err(t.i, "BEGIN " + t.n + " nu e închis"); }
  closeRoute();

  function P(m, k) { return m.p[k] === undefined ? null : m.p[k]; }
  function N(m, k, ln) { var v = P(m, k); if (v === null) return null; var x = num(v); if (x === null) M.errors.push({ line: ln, msg: "valoare nenumerică la " + k + ": " + v }); return x; }

  function finishMacro(m, iEnd) {
    if (!m) return;
    var nameM = m.name, ln = m.line;
    if (!nameM) { M.errors.push({ line: ln, msg: "MACRO fără NAME" }); return; }
    M.dialect = M.dialect || "bsolid";
    if (nameM === "BG") {
      var x = N(m, "X", ln), y = N(m, "Y", ln), dp = N(m, "DP", ln), dia = N(m, "DIA", ln);
      if (x === null || y === null || dp === null || dia === null) { M.errors.push({ line: ln, msg: "BG incomplet (X, Y, DP, DIA obligatorii)" }); return; }
      var z = N(m, "Z", ln), sd = N(m, "SIDE", ln);
      var rw = Object.assign({}, m.p); ["X", "Y", "Z", "DP", "DIA", "SIDE"].forEach(function (q) { delete rw[q]; });
      closeRoute();
      pushOp({ kind: "bore", side: sd, x: x, y: y, z: z, depth: dp, dia: dia, raw: rw, line: ln });
    } else if (nameM === "ROUT") {
      closeRoute();
      var rr = Object.assign({}, m.p); ["SIDE", "DP"].forEach(function (q) { delete rr[q]; });
      route = { kind: "route", side: N(m, "SIDE", ln), depth: N(m, "DP", ln), start: null, segs: [], closed: false, raw: rr, line: ln };
    } else if (nameM === "START_POINT") {
      if (!route) { M.errors.push({ line: ln, msg: "START_POINT fără ROUT înainte" }); return; }
      route.start = { x: N(m, "X", ln), y: N(m, "Y", ln), z: N(m, "Z", ln) };
    } else if (nameM === "LINE_EP") {
      if (!route) { M.errors.push({ line: ln, msg: "LINE_EP în afara unui ROUT" }); return; }
      route.segs.push({ t: "line", x: N(m, "XE", ln), y: N(m, "YE", ln), zs: N(m, "ZS", ln), ze: N(m, "ZE", ln) });
    } else if (nameM === "ARC_EPCE") {
      if (!route) { M.errors.push({ line: ln, msg: "ARC_EPCE în afara unui ROUT" }); return; }
      route.segs.push({ t: "arc", x: N(m, "XE", ln), y: N(m, "YE", ln), cx: N(m, "XC", ln), cy: N(m, "YC", ln), dir: P(m, "DIR"), zs: N(m, "ZS", ln), ze: N(m, "ZE", ln) });
    } else if (nameM === "ENDPATH") {
      if (!route) M.warnings.push({ line: ln, msg: "ENDPATH fără ROUT" }); else closeRoute();
    } else {
      M.unknown.push({ macro: nameM, params: m.p, line: ln });
      M.warnings.push({ line: ln, msg: "macro necunoscut: " + nameM });
    }
  }

  function finishBlock(b) {
    if (!b) return;
    var t = b.tech || {}, ln = b.line;
    if (b.kind === "pline") {
      var segs = b.segs.map(function (g) {
        return g.__t === "ARC"
          ? { t: "arc", xs: g.XS, ys: g.YS, zs: g.ZS, x: g.XE, y: g.YE, ze: g.ZE, cx: g.XC, cy: g.YC, r: g.R, v: g.V }
          : { t: "line", xs: g.XS, ys: g.YS, zs: g.ZS, x: g.XE, y: g.YE, ze: g.ZE };
      });
      var s0 = segs[0], sl = segs[segs.length - 1];
      pushOp({ kind: "route", side: b.side, depth: null, start: s0 ? { x: s0.xs, y: s0.ys, z: s0.zs } : null, segs: segs,
               closed: !!(s0 && sl && same(s0.xs, sl.x) && same(s0.ys, sl.y)), tool: { name: t.TOOLNAME || null }, raw: t, line: ln });
    } else if (b.kind === "custom") {
      if (String(t.CAT) !== "1") { M.unknown.push({ block: "CUSTOM", tech: t, line: ln }); M.warnings.push({ line: ln, msg: "CUSTOM cu CAT=" + t.CAT + " necunoscut" }); return; }
      var dia = num(t.DIAM), dpth = t.DEPTH === undefined ? null : num(String(t.DEPTH).split(",")[0]);
      if (dia === null || dpth === null) { M.errors.push({ line: ln, msg: "gaură CID fără DIAM/DEPTH numerice" }); return; }
      b.points.forEach(function (p) {
        pushOp({ kind: "bore", side: b.side, x: p.X, y: p.Y, z: p.Z, depth: dpth, dia: dia, raw: Object.assign({ DEPTH: t.DEPTH, ANG: t.ANG, REFPOINT: b.ref }, {}), line: p.__line });
      });
      if (!b.points.length) M.warnings.push({ line: ln, msg: "gaură fără POINT" });
    } else {
      M.unknown.push({ block: b.kind || "?", tech: t, line: ln }); M.warnings.push({ line: ln, msg: "BLOCK necunoscut" });
    }
  }

  var md = M._md; delete M._md;
  if (!sawId) M.errors.push({ line: 0, msg: "lipsește BEGIN ID" });
  if (!sawMain || !md) M.errors.push({ line: 0, msg: "lipsește MAINDATA" });
  else {
    var L = num(md.LPX !== undefined ? md.LPX : md.LX), W = num(md.LPY !== undefined ? md.LPY : md.LY), T = num(md.LPZ !== undefined ? md.LPZ : md.LZ);
    if (L === null || W === null || T === null) M.errors.push({ line: 0, msg: "MAINDATA fără dimensiuni numerice (LPX/LPY/LPZ sau LX/LY/LZ)" });
    else M.piece = { L: L, W: W, T: T, ox: num(md.OX), oy: num(md.OY), oz: num(md.OZ) };
  }
  M.ok = M.errors.length === 0;
  return M;
}

function summary(M) {
  var dias = {}, deps = {}, b = 0, r = 0;
  (M.ops || []).forEach(function (o) {
    if (o.kind === "bore") { b++; dias[o.dia] = (dias[o.dia] || 0) + 1; deps[o.depth] = (deps[o.depth] || 0) + 1; } else if (o.kind === "route") r++;
  });
  return { bores: b, routes: r, dias: dias, depths: deps };
}

root.EBCncRead = { parse: parse, summary: summary };
})(typeof globalThis !== "undefined" ? globalThis : this);
