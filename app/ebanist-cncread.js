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


/* ───────── TCN (TpaCAD / Format-4 / Felder) — D-211, S.1a ─────────
   Semantica vine din „Description of possible interface with TpaCAD 4.0” (Format-4, REV_01 2016), vezi
   ebanist-hq/01-arhitectura/Ebanist-TCN-Format-Observat-v1.md. Ce implementăm: antet, ::UNm DL DH DS, SIDE#n{ … }SIDE,
   lucrări W#nn{ ::WTx … }W pe una sau mai multe linii, coordonate care se MOȘTENESC de la lucrarea anterioară (#8015=0 absolut,
   1 relativ), gaura W#81 (WTp), setup-ul de frezare W#89 (WTs), linia W#2201 (WTl), arcul W#2101 (WTa: centru RELATIV la început,
   #34: 0=CW implicit, 1=CCW; dacă lipsește un centru se deduce din egalitatea razelor), ferăstrăul W#1050 (WT2).
   Ce nu: fețe fictive, subprograme, variabile, ISO, 5 axe, W#102 (setup rapid) → `unknown`. Adâncimea = −Z (în fișiere Z e negativ sub față). */
function parseTcn(text) {
  var M = { format: "tcn", dialect: "tcn", header: { rel: null, axis: null, name: null, version: null, comment: null }, piece: null,
            ops: [], unknown: [], warnings: [], errors: [], ok: false };
  if (typeof text !== "string" || !text.trim()) { M.errors.push({ line: 0, msg: "fișier gol" }); return M; }
  if (text.charCodeAt(0) === 0xFEFF) text = text.slice(1);
  var lines = text.replace(/\r/g, "").split("\n");
  function err(i, m) { M.errors.push({ line: i + 1, msg: m }); }
  function warn(i, m) { M.warnings.push({ line: i + 1, msg: m }); }
  var h = /^TPA\\ALBATROS\\(\w+)\\(\d+\.\d+)(?::(\d+):r(\d+)w(\d+)h(\d+))?/.exec((lines[0] || "").trim());
  if (!h) { err(0, "prima linie nu e antetul TCN (TPA\\ALBATROS\\…)"); return M; }
  M.header.version = h[1] + " " + h[2];
  var i = 1, face = null, route = null, st = { x: null, y: null, z: null }, sawDims = false;
  function closeRoute() {
    if (!route) return; var r = route; route = null;
    var l = r.segs.length ? r.segs[r.segs.length - 1] : null;
    r.closed = !!(r.start && l && same(l.x, r.start.x) && same(l.y, r.start.y)); M.ops.push(r);
  }
  for (; i < lines.length; i++) {
    var s = lines[i].trim(); if (!s) continue;
    if (s.slice(0, 2) === "$=") { if (face === null) M.header.comment = s.slice(2); continue; }
    var d = /^::UN([mi])\s+(.*)$/.exec(s);
    if (d) {
      if (d[1] === "i") { err(i, "unitate inch (UNi) neacceptată: convertirea nu e implementată"); continue; }
      var kv = {}; d[2].split(/\s+/).forEach(function (t) { var q = /^(\w+)=(.*)$/.exec(t); if (q) kv[q[1]] = q[2]; });
      var L = num(kv.DL), W = num(kv.DH), T = num(kv.DS);
      if (L === null || W === null || T === null) err(i, "::UNm fără DL/DH/DS numerice"); else { M.piece = { L: L, W: W, T: T }; sawDims = true; }
      continue;
    }
    if (/^::/.test(s)) continue;
    var sd = /^SIDE#(\d+)\{/.exec(s);
    if (sd) { face = parseInt(sd[1], 10); st = { x: null, y: null, z: null }; continue; }
    if (/^\}SIDE/.test(s)) { closeRoute(); face = null; continue; }
    var wm = /^W#(\d+)\{/.exec(s);
    if (wm) {
      var startLine = i, buf = s;
      while (!/\}W\s*$/.test(buf) && i + 1 < lines.length) { i++; buf += " " + lines[i].trim(); }
      if (!/\}W\s*$/.test(buf)) { err(startLine, "lucrare W#" + wm[1] + " neînchisă"); break; }
      if (face === null) { err(startLine, "lucrare în afara unui SIDE"); continue; }
      work(parseInt(wm[1], 10), buf, startLine);
      continue;
    }
    /* EXE{ OFFS{ VARV{ VAR{ … }EXE etc.: ignorate */
    if (/^(EXE|OFFS|VARV|VAR)\{/.test(s)) { while (i + 1 < lines.length && !/^\}(EXE|OFFS|VARV|VAR)/.test(lines[i].trim())) i++; continue; }
  }
  closeRoute();
  if (!sawDims) err(0, "lipsește ::UNm DL DH DS");

  function work(code, buf, ln) {
    var wt = /::WT(\w)/.exec(buf), P = {}, m, re = /#(\d+)=([^\s}]+)/g;
    if (!wt) { err(ln, "lucrare fără ::WT?"); return; }
    while ((m = re.exec(buf))) P[m[1]] = m[2];
    var rel = P["8015"] === "1", bad = false;
    function coord(k, key) {
      if (P[k] === undefined) return;
      var v = num(P[k]); if (v === null) { err(ln, "valoare nenumerică la #" + k + ": " + P[k]); bad = true; return; }
      st[key] = rel && st[key] !== null ? st[key] + v : v;
    }
    var kind = wt[1];
    if (kind === "p" || kind === "s" || kind === "l" || kind === "a") { coord("1", "x"); coord("2", "y"); coord("3", "z"); if (bad) return; }
    function need() { if (st.x === null || st.y === null || st.z === null) { err(ln, "coordonată lipsă și nimic de moștenit (W#" + code + ")"); return false; } return true; }
    if (kind === "p" && code === 81) {
      closeRoute(); if (!need()) return;
      var dia = P["1002"] !== undefined ? num(P["1002"]) : null;
      if (dia === null) warn(ln, "gaură fără #1002 (diametru): se face după sculă #" + P["205"] + ", diametru necunoscut");
      if (st.z > 0) warn(ln, "gaură cu Z pozitiv (deasupra feței)");
      M.ops.push({ kind: "bore", side: face, x: st.x, y: st.y, z: st.z, depth: -st.z, dia: dia, raw: P, line: ln + 1 });
    } else if (kind === "s" && code === 89) {
      closeRoute(); if (!need()) return;
      route = { kind: "route", side: face, depth: -st.z, start: { x: st.x, y: st.y, z: st.z }, segs: [], closed: false, tool: { name: P["205"] || null }, raw: P, line: ln + 1 };
    } else if (kind === "l" && code === 2201) {
      if (!route) { err(ln, "WTl (linie) fără WTs înainte"); return; } if (!need()) return;
      route.segs.push({ t: "line", x: st.x, y: st.y, zs: null, ze: st.z });
    } else if (kind === "a" && code === 2101) {
      if (!route) { err(ln, "WTa (arc) fără WTs înainte"); return; } if (!need()) return;
      var last = route.segs.length ? route.segs[route.segs.length - 1] : route.start, sx = last.x, sy = last.y, ex = st.x, ey = st.y;
      var dx = P["31"] !== undefined ? num(P["31"]) : null, dy = P["32"] !== undefined ? num(P["32"]) : null;
      if (dx === null && dy === null) { err(ln, "arc fără centru (#31/#32)"); return; }
      var cxA, cyA;
      if (dx !== null && dy !== null) { cxA = sx + dx; cyA = sy + dy; }
      else if (dx !== null) { cxA = sx + dx; if (same(ey, sy)) { err(ln, "arc: Cy trebuie dat când Ye = Ys"); return; } cyA = (ey * ey - sy * sy - dx * dx + (ex - cxA) * (ex - cxA)) / (2 * (ey - sy)); }
      else { cyA = sy + dy; if (same(ex, sx)) { err(ln, "arc: Cx trebuie dat când Xe = Xs"); return; } cxA = (ex * ex - sx * sx - dy * dy + (ey - cyA) * (ey - cyA)) / (2 * (ex - sx)); }
      var ccw = P["34"] === "1";
      route.segs.push({ t: "arc", x: ex, y: ey, cx: cxA, cy: cyA, dir: ccw ? "dirCCW" : "dirCW", zs: null, ze: st.z });
    } else if (kind === "2" && code === 1050) {
      closeRoute();
      var x0 = num(P["8510"]), x1 = num(P["8517"]), y = num(P["8511"]), z = num(P["8512"]);
      if (x0 === null || x1 === null || y === null || z === null) { M.unknown.push({ work: "W#1050 WT2 (alt tip de ferăstrău: parametri #8020…#8022, nu #8510…)", params: P, line: ln + 1 }); warn(ln, "ferăstrău cu parametri diferiți de „Saw X” din specificație: păstrat în unknown"); return; }
      M.ops.push({ kind: "saw", side: face, x0: x0, x1: x1, y: y, z: z, depth: -z, raw: P, line: ln + 1 });
    } else {
      closeRoute(); M.unknown.push({ work: "W#" + code + " WT" + kind, params: P, line: ln + 1 }); warn(ln, "lucrare necunoscută: W#" + code + " WT" + kind);
    }
  }
  M.ok = M.errors.length === 0; return M;
}


/* ---- Homag woodWOP `.mpr` (D-219): numai ce s-a văzut în 103 fișiere publice (PolyBoard): [H, [001, ]k cu $E0 KP / KL / KA, <100 \WerkStck\,
   <102 \BohrVert\, <105 \Konturfraesen\, <109 \Nuten\. Orice altă macro ajunge în `unknown`. Semnificația lui ZA/RK/MDA nu se interpretează (rămân în `raw`). ---- */
function mprBlocks(text) {
  var lines = text.replace(/^﻿/, "").split(/\r?\n/), blocks = [], cur = null;
  lines.forEach(function (ln, i) {
    var t = ln.replace(/\s+$/, "");
    var h = /^\[(\w+)\s*$/.exec(t), c = /^\](\d+)\s*$/.exec(t), m = /^<(\d+)\s+\\([^\\]*)\\\s*$/.exec(t);
    if (h) { cur = { type: "H", name: h[1], kv: {}, line: i + 1 }; blocks.push(cur); }
    else if (c) { cur = { type: "C", id: +c[1], els: [], line: i + 1, kv: {} }; blocks.push(cur); }
    else if (m) { cur = { type: "M", code: +m[1], name: m[2], kv: {}, line: i + 1 }; blocks.push(cur); }
    else if (!t || t === "!") { if (cur && cur.type === "M") cur = null; }
    else if (cur) {
      var e = /^\$E(\d+)$/.exec(t);
      if (cur.type === "C" && e) { cur.els.push({ n: +e[1], kv: {} }); cur.el = cur.els[cur.els.length - 1]; return; }
      if (cur.type === "C" && cur.el && /^(KP|KL|KA)$/.test(t)) { cur.el.t = t; return; }
      var kv = /^(\.?[A-Za-z_][A-Za-z0-9_]*)=(.*)$/.exec(t);
      if (kv) { var tgt = (cur.type === "C" && cur.el) ? cur.el.kv : cur.kv; tgt[kv[1]] = kv[2].replace(/^"(.*)"$/, "$1"); }
    }
  });
  return blocks;
}
function parseMpr(text) {
  var M = { format: "mpr", dialect: "woodwop", header: { rel: null, axis: null, name: null }, piece: null, ops: [], unknown: [], warnings: [], errors: [], ok: false };
  var warn = function (line, msg) { M.warnings.push({ line: line, msg: msg }); }, err = function (line, msg) { M.errors.push({ line: line, msg: msg }); };
  if (typeof text !== "string" || !/^\s*\[H/.test(text.replace(/^﻿/, ""))) { err(1, "nu e un fișier .mpr (lipsește [H)"); return M; }
  var B = mprBlocks(text), H = B.filter(function (b) { return b.type === "H" && b.name === "H"; })[0], ctr = {};
  if (H) { M.header.rel = num(String(H.kv.VERSION || "").replace(/"/g, "")); var L = num(H.kv._BSX), W = num(H.kv._BSY), T = num(H.kv._BSZ); if (L !== null && W !== null && T !== null) M.piece = { L: L, W: W, T: T, ox: 0, oy: 0, oz: 0 }; }
  B.forEach(function (b) { if (b.type === "C") ctr[b.id] = b; });
  if (!M.piece) { var wk = B.filter(function (b) { return b.type === "M" && b.code === 100; })[0]; if (wk) { var l2 = num(wk.kv.LA), w2 = num(wk.kv.BR), t2 = num(wk.kv.DI); if (l2 !== null && w2 !== null && t2 !== null) M.piece = { L: l2, W: w2, T: t2, ox: 0, oy: 0, oz: 0 }; } }
  if (!M.piece) err(1, "lipsesc dimensiunile piesei");
  var contourToRoute = function (c, from, to, line) {
    var els = c.els, p0 = els[0] && els[0].kv, st = p0 && num(p0.X) !== null ? { x: num(p0.X), y: num(p0.Y), z: num(p0.Z) || 0 } : null, segs = [];
    if (!st) return null;
    for (var i = Math.max(1, from + 1 > 1 ? from + 1 : 1); i < els.length && i <= (to === null ? els.length : to); i++) {
      var e = els[i], k = e.kv;
      if (e.t === "KL") segs.push({ t: "line", x: num(k.X), y: num(k.Y), zs: num(k[".Z"]) || 0, ze: num(k[".Z"]) || 0 });
      else if (e.t === "KA") segs.push({ t: "arc", x: num(k.X), y: num(k.Y), cx: num(k[".I"]), cy: num(k[".J"]), dir: k.DS === "1" ? "dirCCW" : "dirCW", zs: null, ze: num(k[".Z"]) || 0 });
    }
    var last = segs[segs.length - 1];
    return { start: st, segs: segs, closed: !!last && Math.abs(last.x - st.x) < 1e-9 && Math.abs(last.y - st.y) < 1e-9 };
  };
  B.forEach(function (b) {
    if (b.type !== "M") return;
    var k = b.kv;
    if (b.code === 100) return;
    if (b.code === 102) {
      var x = num(k.XA), y = num(k.YA), d = num(k.TI), dia = num(k.DU);
      var thru = d === null && k.BM === "LSL";                           /* fără TI, cu BM="LSL" (văzut la spatele pieselor): adâncimea nu e în fișier → null, nu se ghicește */
      if (x === null || y === null || (d === null && !thru) || dia === null) { err(b.line, "BohrVert incomplet"); return; }
      M.ops.push({ kind: "bore", side: 0, x: x, y: y, z: 0, depth: d, dia: dia, raw: k, line: b.line });
    } else if (b.code === 105) {
      var ea = /^(\d+):(\d+)$/.exec(k.EA || ""), ee = /^(\d+):(\d+)$/.exec(k.EE || "");
      if (!ea || !ctr[+ea[1]]) { err(b.line, "Konturfraesen fără contur " + (k.EA || "?")); return; }
      var r = contourToRoute(ctr[+ea[1]], +ea[2], ee ? +ee[2] : null, b.line); if (!r) { err(b.line, "contur fără punct de start"); return; }
      M.ops.push({ kind: "route", side: 0, depth: null, start: r.start, segs: r.segs, closed: r.closed, raw: k, line: b.line });
    } else if (b.code === 109) {
      var xa = num(k.XA), ya = num(k.YA), xe = num(k.XE), ye = num(k.YE);
      if (xa === null || ya === null || xe === null || ye === null) { err(b.line, "Nuten incomplet"); return; }
      M.ops.push({ kind: "route", side: 0, depth: num(k.TI), start: { x: xa, y: ya, z: 0 }, segs: [{ t: "line", x: xe, y: ye, zs: 0, ze: 0 }], closed: false, groove: { width: num(k.NB) }, raw: k, line: b.line });
    } else { M.unknown.push({ work: "<" + b.code + " " + b.name, params: k, line: b.line }); warn(b.line, "macro necunoscută: <" + b.code + " \\" + b.name + "\\"); }
  });
  M.ok = M.errors.length === 0; return M;
}

/* ---- SCM Xilog `.xxl` (D-219): H DX DY DZ, XBO, G0 + XL2P/XA2P (cu sau fără GIN/GOUT). Arc: G=2 → CCW, G=3 → CW (confruntat cu .mpr/.cix în test). ---- */
function xxlKv(s) { var o = {}, re = /([A-Za-z]+)=("[^"]*"|[^\s#]+)/g, m; while ((m = re.exec(s))) o[m[1]] = m[2].replace(/^"(.*)"$/, "$1"); return o; }
function parseXxl(text) {
  var M = { format: "xxl", dialect: "xilog", header: { rel: null, axis: null, name: null }, piece: null, ops: [], unknown: [], warnings: [], errors: [], ok: false };
  var lines = typeof text === "string" ? text.replace(/^﻿/, "").split(/\r?\n/) : [];
  if (!lines.length || !/^H\s+DX=/.test(lines[0])) { M.errors.push({ line: 1, msg: "nu e un fișier .xxl (lipsește H DX=)" }); return M; }
  var h = xxlKv(lines[0]), L = num(h.DX), W = num(h.DY), T = num(h.DZ);
  if (L === null || W === null || T === null) M.errors.push({ line: 1, msg: "lipsesc DX/DY/DZ" }); else M.piece = { L: L, W: W, T: T, ox: 0, oy: 0, oz: 0 };
  var part = 0, cur = null, flush = function () { if (cur && cur.segs.length) { var l = cur.segs[cur.segs.length - 1]; cur.closed = Math.abs(l.x - cur.start.x) < 1e-9 && Math.abs(l.y - cur.start.y) < 1e-9; cur.part = part; M.ops.push(cur); } cur = null; };
  for (var i = 1; i < lines.length; i++) {
    var ln = lines[i].replace(/\s+$/, ""); if (!ln) continue;
    var cmd = /^([A-Za-z0-9]+)/.exec(ln); cmd = cmd ? cmd[1] : ""; var k = xxlKv(ln);
    if (cmd === "XBO") { flush(); var x = num(k.X), y = num(k.Y), z = num(k.Z), d = num(k.D); if (x === null || y === null || z === null || d === null) { M.errors.push({ line: i + 1, msg: "XBO incomplet" }); continue; } M.ops.push({ kind: "bore", side: 0, part: part, x: x, y: y, z: 0, depth: z, dia: d, raw: k, line: i + 1 }); }
    else if (cmd === "G0") { flush(); var gx = num(k.X), gy = num(k.Y); if (gx === null || gy === null) { M.errors.push({ line: i + 1, msg: "G0 incomplet" }); continue; } cur = { kind: "route", side: 0, depth: null, start: { x: gx, y: gy, z: num(k.Z) || 0 }, segs: [], closed: false, raw: k, line: i + 1 }; }
    else if (cmd === "XL2P" && cur) { cur.segs.push({ t: "line", x: num(k.X), y: num(k.Y), zs: 0, ze: 0 }); }
    else if (cmd === "XA2P" && cur) { cur.segs.push({ t: "arc", x: num(k.X), y: num(k.Y), cx: num(k.I), cy: num(k.J), dir: k.G === "2" ? "dirCCW" : "dirCW", zs: null, ze: 0 }); }
    else if (cmd === "GOUT" || cmd === "GIN") { flush(); }
    else if (cmd === "N") { flush(); part++; }
    else if (/^(SET|XO|C|F|H)$/.test(cmd) || /^F=/.test(ln)) { flush(); }
    else { flush(); M.unknown.push({ work: cmd, params: k, line: i + 1 }); M.warnings.push({ line: i + 1, msg: "comandă necunoscută: " + cmd }); }
  }
  flush(); M.parts = M.ops.reduce(function (m, o) { return Math.max(m, (o.part || 0) + 1); }, 1); M.ok = M.errors.length === 0; return M;
}

function parseAuto(text) {
  var t = typeof text === "string" ? text.replace(/^﻿/, "") : "";
  if (/^TPA\\ALBATROS\\/.test(t)) return parseTcn(t);
  if (/^\s*\[H\b/.test(t)) return parseMpr(t);
  if (/^H\s+DX=/.test(t)) return parseXxl(t);
  return parse(t);
}

function summary(M) {
  var dias = {}, deps = {}, b = 0, r = 0;
  (M.ops || []).forEach(function (o) {
    if (o.kind === "bore") { b++; dias[o.dia] = (dias[o.dia] || 0) + 1; deps[o.depth] = (deps[o.depth] || 0) + 1; } else if (o.kind === "route") r++;
  });
  return { bores: b, routes: r, dias: dias, depths: deps };
}

root.EBCncRead = { parse: parse, parseMpr: parseMpr, parseXxl: parseXxl, parseTcn: parseTcn, parseAuto: parseAuto, summary: summary };
})(typeof globalThis !== "undefined" ? globalThis : this);
