/* Ebanist — prezentarea pentru client (modul Client, D-50). Pur: fără DOM, fără stare.
   Pentru un corp scoate (1) ce poate citi clientul — cotele de gabarit și ce include mobilierul — și (2) o schemă SVG a frontului,
   cu cote și adâncime în proiecție oblică, colorată cu finisajele alese.
   Schema și numărătoarea vin din cutiile modelului (`buildModule(cfg).boxes`, D-306), aceleași cu 3D-ul: niciodată din câmpurile
   de nivel înalt («3 sertare, 2 uși»), care nu spun unde stau. Fără cutii se desenează numai gabaritul, nu se inventează o împărțire.
   NU atinge distinta, prețul sau geometria. */
(function (root) {
"use strict";

/* corpuri la care frontul are sens ca schemă; restul (masă, pat, boiserie…) primesc doar gabaritul */
var CARCASS = { standard: 1, scorrevole: 1 };

function num(v, d) { v = +v; return isFinite(v) && v > 0 ? v : d; }
function r1(x) { return Math.round(x * 10) / 10; }
function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }

function hex2rgb(h) {
  h = String(h || "").replace("#", "");
  if (h.length === 3) h = h.replace(/./g, "$&$&");
  if (!/^[0-9a-fA-F]{6}$/.test(h)) return null;
  return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)];
}
function tone(h, f) { /* f<1 întunecă, f>1 luminează; culoare invalidă → neutru */
  var c = hex2rgb(h); if (!c) return f < 1 ? "#b9bdb4" : "#e9ebe4";
  return "rgb(" + c.map(function (v) { return Math.max(0, Math.min(255, Math.round(f <= 1 ? v * f : v + (255 - v) * (f - 1)))); }).join(",") + ")";
}

/* ce poate citi clientul: gabarit + elemente (fără coduri, fără prețuri) */
function presentFacts(cfg, boxes) {
  cfg = cfg || {};
  var ty = cfg.type || "standard", sliding = ty === "scorrevole" && +cfg.doors > 0;
  var items = [];
  if (CARCASS[ty] || ty === "angolare") {
    var nd = Math.max(0, cfg.doors | 0), nr = Math.max(0, cfg.drawers | 0), ns = Math.max(0, cfg.shelves | 0), ni = 0, hang = !!cfg.hang;
    if (Array.isArray(cfg.fronts) && cfg.fronts.length) nd = Math.max(0, nd - cfg.fronts.filter(function (f) { return f && f.fixed === true; }).length);   // D-297: panoul fix nu e ușă
    if (Array.isArray(boxes) && boxes.length && CARCASS[ty]) {        // D-306: se numără piesele din model
      var n = function (test) { var seen = {}, k = 0; boxes.forEach(function (b) { if (b && test(b) && !seen[b.pk]) { seen[b.pk] = 1; k++; } }); return k; };
      if (!boxes.some(function (b) { return b.fold; })) nd = n(function (b) { return b.role === "frontale" && (b.sub === "door" || b.sub === "slide" || b.sub === "lift"); });   // ușa pliantă se numără ca pereche, din cfg
      nr = n(function (b) { return b.role === "cassetto_frontale" && b.sub !== "drawerIn"; });
      ni = n(function (b) { return b.role === "cassetto_frontale" && b.sub === "drawerIn"; });
      ns = n(function (b) { return b.role === "ripiano" || b.role === "ripiano_vetro"; });
      hang = n(function (b) { return b.role === "asta"; }) > 0;
    }
    if (nd > 0) items.push({ k: sliding ? "sliding" : "doors", n: nd });
    if (nr > 0) items.push({ k: "drawers", n: nr });
    if (ni > 0) items.push({ k: "drawersIn", n: ni });
    if (ns > 0) items.push({ k: "shelves", n: ns });
    if (hang) items.push({ k: "hang" });
    if (cfg.handles === "maniglia" || cfg.handles === "push" || cfg.handles === "gola" || cfg.handles === "raza")
      if (nd > 0 || nr > 0) items.push({ k: "h_" + cfg.handles });
    if (cfg.led === "top" || cfg.led === "manual") items.push({ k: "led" });
    if (+cfg.plinth > 0) items.push({ k: "plinth", n: Math.round(+cfg.plinth) });
    if (cfg.back) items.push({ k: "back" });
  }
  return { dims: { L: Math.round(num(cfg.L, 0)), H: Math.round(num(cfg.H, 0)), P: Math.round(num(cfg.P, 0)) }, items: items };
}

/* ce urmează după semnătură: trei pași, fără date (nu promitem termene) */
var STEPS = ["step1", "step2", "step3"];

/* ce are culoarea lui, oricare ar fi finisajul corpului */
var TINT = { aparat: "#2a2c2b", tv: "#1d1f1e", camino: "#2a2c2b", fiamma: "#e08a3c", cuscino: "#cfc7b8", asta: "#8d918a", ledstrip: "#f4e3b2" };
function isFront(b) { return b.kind === "f" && (b.role === "frontale" || b.role === "cassetto_frontale"); }
function inside(a, b, tol) { return a.x0 >= b.x0 - tol && a.x1 <= b.x1 + tol && a.y0 >= b.y0 - tol && a.y1 <= b.y1 + tol; }

/* frontul văzut din față: cutiile se pictează de la spate spre privitor, deci ce e în spatele unei uși pline nu se vede, exact ca în 3D.
   X, Y: mm → desen. Mânerele (`handles`) sunt cele din Modelul de Operații. */
function drawBoxes(boxes, handles, X, Y, s, ref, o) {
  var g = [], cfg = o.cfg, list = [];
  var ok = boxes.filter(function (b) { return b && isFinite(b.x0 + b.x1 + b.y0 + b.y1 + b.z0 + b.z1) && b.sub !== "dbox" && b.role !== "cornerhw"; });   // fără cutia sertarului și mecanisme
  if (o.top) ok = ok.filter(function (b) { return b.y0 < o.top; }).map(function (b) { return b.y1 > o.top ? Object.assign({}, b, { y1: o.top }) : b; });   // tavan mai înalt în spate: din față se vede numai până la muchia din față
  var glass = ok.filter(function (b) { return b.role === "vetro"; }), fronts = ok.filter(isFront);
  fronts.forEach(function (f) { list.push({ b: f, z: f.z1, hole: glass.filter(function (v) { return v.z1 <= f.z1 + 1 && v.z0 >= f.z0 - 1 && inside(v, f, 0.5); })[0] }); });
  var full = list.filter(function (x) { return !x.hole; }).map(function (x) { return x.b; });
  ok.forEach(function (b) { if (!isFront(b)) list.push({ b: b, z: b.role === "vetro" ? b.z1 + 14 : b.z1 }); });
  (handles || []).forEach(function (h) { if (h && h.w && isFinite(h.w[0] + h.w[1] + h.w[2])) list.push({ h: h, z: h.w[2] + 0.5, b: { x0: h.w[0], x1: h.w[0], y0: h.w[1], y1: h.w[1] } }); });
  list = list.filter(function (x) { return !full.some(function (f) { return f !== x.b && f.z0 >= x.z - 0.6 && inside(x.b, f, 0.5); }); });
  list.sort(function (a, b) { return a.z - b.z; });
  function rect(cls, b, fill, extra) {
    var r = 'x="' + r1(X(b.x0)) + '" y="' + r1(Y(b.y1)) + '" width="' + r1(Math.max(0.4, (b.x1 - b.x0) * s)) + '" height="' + r1(Math.max(0.4, (b.y1 - b.y0) * s)) + '"';
    return '<rect class="' + cls + '" ' + r + ' fill="' + fill + '"' + (extra || "") + "/>";
  }
  function pth(b) { return "M" + r1(X(b.x0)) + " " + r1(Y(b.y1)) + "H" + r1(X(b.x1)) + "V" + r1(Y(b.y0)) + "H" + r1(X(b.x0)) + "Z"; }
  function poly(p) { return p.map(function (v) { return r1(X(v[0])) + "," + r1(Y(v[1])); }).join(" "); }
  list.forEach(function (x) {
    var b = x.b, own = b.matId && o.mat ? o.mat(b.matId) : null, c = b.matId ? esc((own && own.c) || "#3a3c39") : null;
    if (x.h) {
      var h = x.h, m = h.hm || {}, len = Math.max(5, (m.t === "flushR" ? m.d : (m.L || m.ia || h.ia || 0)) * s), th = 2.4;
      if (h.knob) g.push('<circle class="pe-handle" cx="' + r1(X(h.w[0])) + '" cy="' + r1(Y(h.w[1])) + '" r="2.2"/>');
      else g.push('<rect class="pe-handle" x="' + r1(X(h.w[0]) - (h.vertical ? th : len) / 2) + '" y="' + r1(Y(h.w[1]) - (h.vertical ? len : th) / 2) + '" width="' + r1(h.vertical ? th : len) + '" height="' + r1(h.vertical ? len : th) + '" rx="1.2"/>');
    } else if (isFront(b)) {
      var cls = b.sub === "drawer" || b.sub === "drawerIn" ? "pe-door pe-drw" : "pe-door";
      if (x.hole) { g.push('<path class="' + cls + '" fill-rule="evenodd" d="' + pth(b) + pth(x.hole) + '" fill="' + (c || ref.F) + '"/>'); return; }
      if (cfg.mirror && b.role === "frontale") c = "#c9d6d8";        // oglinda acoperă ușa (rând-accesoriu, D-202)
      if (b.vp && b.vp.ax === "x" && b.vp.pts) { g.push('<polygon class="' + cls + '" points="' + poly(b.vp.pts) + '" fill="' + (c || ref.F) + '"/>'); return; }   // ușa tăiată pe pantă
      g.push(rect(cls, b, c || ref.F, ' rx="1"'));
      g.push(rect("", b, "url(#" + ref.sh + ")", ' rx="1"').replace(' class=""', ""));
      if (cfg.front === "shaker" && b.role === "frontale") {
        var fw = num(cfg.frameW, 70);
        if (b.x1 - b.x0 > fw * 2 && b.y1 - b.y0 > fw * 2) g.push(rect("pe-frame", { x0: b.x0 + fw, x1: b.x1 - fw, y0: b.y0 + fw, y1: b.y1 - fw }, "none"));
      }
    } else if (b.kind === "g") g.push(rect("pe-glass", b, "#bcd6da", ' fill-opacity=".38"'));
    else {
      var back = b.role === "schienale" || b.role === "schienale_jos", fill = c || (TINT[b.role] || (b.kind === "m" ? "#8d918a" : ref.B)), P2 = b.vp && b.vp.ax === "x" && b.vp.pts;
      if (P2) {
        var pts = poly(P2);
        g.push('<polygon class="pe-part" points="' + pts + '" fill="' + fill + '"/>'); if (back) g.push('<polygon points="' + pts + '" fill="#000" opacity=".24"/>');
      } else { g.push(rect("pe-part", b, fill)); if (back) g.push(rect("pe-in", b, "#000", ' opacity=".24"')); }
    }
  });
  return g.join("");
}

/* schema frontului. o: {front:{c,wood}, body:{c,wood}, boxes, handles, mat(id)→{c}, uid, w, h}. Returnează un șir <svg>…</svg>. */
function elevation(cfg, o) {
  cfg = cfg || {}; o = o || {};
  var ty = cfg.type || "standard", box = !!CARCASS[ty];
  var L = num(cfg.L, 800), H = num(cfg.H, 800), P = num(cfg.P, 400);
  var bs = box && Array.isArray(o.boxes) ? o.boxes : [], tp = box && cfg.topProfile && num(cfg.topProfile.h0, 0) && num(cfg.topProfile.h1, 0) ? cfg.topProfile : null;
  var XM = 0, YM = H, XL = L; bs.forEach(function (b) { if (b && isFinite(b.x0 + b.x1 + b.y1)) { XM = Math.min(XM, b.x0); XL = Math.max(XL, b.x1); YM = Math.max(YM, b.y1); } });   // o pernă sau un blat pot ieși din gabarit
  var VW = o.w || 420, VH = o.h || 330, uid = "pe" + (o.uid || "0");
  var padL = 54, padR = 30, padT = 26, padB = 56, K = 0.32;          // K: cât din adâncime se vede în oblic
  var s = Math.min((VW - padL - padR) / (XL - XM + K * P), (VH - padT - padB) / (YM + K * P));
  var w = L * s, h = H * s, dx = K * P * s, dy = -K * P * s;
  var x0 = padL + ((VW - padL - padR) - ((XL - XM) * s + dx)) / 2 - XM * s, y0 = padT + (-dy) + (YM - H) * s + ((VH - padT - padB) - (YM * s - dy)) / 2;
  var pl = box ? Math.min(h * 0.5, Math.max(0, +cfg.plinth || 0) * s) : 0;
  var bh = h - pl;                                                    // înălțimea corpului fără soclu
  var fc = (o.front && o.front.c) || "#d9d4c7", bc = (o.body && o.body.c) || fc;

  function fill(spec, id) {
    if (spec && spec.wood) return { def: '<pattern id="' + id + '" patternUnits="userSpaceOnUse" width="14" height="14" patternTransform="rotate(4)">' +
      '<rect width="14" height="14" fill="' + esc(spec.c) + '"/><rect width="2.2" height="14" x="4" fill="' + tone(spec.c, .9) + '"/><rect width="1.2" height="14" x="10" fill="' + tone(spec.c, .94) + '"/></pattern>', ref: "url(#" + id + ")" };
    return { def: "", ref: esc((spec && spec.c) || fc) };
  }
  var F = fill(o.front || { c: fc }, uid + "f"), B = fill(o.body || { c: bc }, uid + "b");
  var g = [];

  g.push('<svg class="pe-svg" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + VW + " " + VH + '" role="img" aria-hidden="true" focusable="false">');
  g.push("<defs>" + F.def + B.def +
    '<linearGradient id="' + uid + 'sh" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#000" stop-opacity=".0"/><stop offset="1" stop-color="#000" stop-opacity=".16"/></linearGradient></defs>');

  /* umbra pe pardoseală */
  g.push('<ellipse cx="' + r1(x0 + (w + dx) / 2) + '" cy="' + r1(y0 + h + 5) + '" rx="' + r1((w + dx) / 2 + 8) + '" ry="5" fill="#000" opacity=".12"/>');

  /* adâncimea: fața de sus și cea din dreapta, în proiecție oblică; tavanul înclinat (topProfile) își păstrează panta */
  var X = function (v) { return x0 + v * s; }, Y = function (v) { return y0 + h - v * s; };
  var pt = function (x, y, back) { return r1(X(x) + (back ? dx : 0)) + "," + r1(Y(y) + (back ? dy : 0)); };
  if (box || ty === "angolare" || ty === "tavolo" || ty === "scrivania" || ty === "letto") {
    var z = tp && tp.axis === "z", fl = tp ? +tp.h0 : H, fr = tp ? +(z ? tp.h0 : tp.h1) : H, bl = z ? +tp.h1 : fl, br = z ? +tp.h1 : fr;
    g.push('<polygon class="pe-side" points="' + [pt(0, fl), pt(0, bl, 1), pt(L, br, 1), pt(L, fr)].join(" ") + '" fill="' + tone(bc, 1.25) + '"/>');
    g.push('<polygon class="pe-side" points="' + [pt(L, fr), pt(L, br, 1), pt(L, pl / s, 1), pt(L, pl / s)].join(" ") + '" fill="' + tone(bc, .8) + '"/>');
  }

  if (bs.length) g.push(drawBoxes(bs, o.handles, X, Y, s, { F: F.ref, B: B.ref, sh: uid + "sh" }, { mat: o.mat, cfg: cfg, top: tp && tp.axis === "z" && +tp.h0 < +tp.h1 ? +tp.h0 : 0 }));
  else g.push('<rect class="pe-body" x="' + r1(x0) + '" y="' + r1(y0) + '" width="' + r1(w) + '" height="' + r1(bh) + '" rx="1.2" fill="' + B.ref + '"/>');

  /* cotele: lățime jos, înălțime stânga, adâncime pe muchia de sus */
  var yb = y0 + h + 22, xl = x0 - 20;
  g.push('<g class="pe-dim">' +
    '<line x1="' + r1(x0) + '" y1="' + r1(yb) + '" x2="' + r1(x0 + w) + '" y2="' + r1(yb) + '"/>' +
    '<line x1="' + r1(x0) + '" y1="' + r1(yb - 5) + '" x2="' + r1(x0) + '" y2="' + r1(yb + 5) + '"/><line x1="' + r1(x0 + w) + '" y1="' + r1(yb - 5) + '" x2="' + r1(x0 + w) + '" y2="' + r1(yb + 5) + '"/>' +
    '<text x="' + r1(x0 + w / 2) + '" y="' + r1(yb + 17) + '" text-anchor="middle">' + Math.round(L) + '</text>' +
    '<line x1="' + r1(xl) + '" y1="' + r1(y0) + '" x2="' + r1(xl) + '" y2="' + r1(y0 + h) + '"/>' +
    '<line x1="' + r1(xl - 5) + '" y1="' + r1(y0) + '" x2="' + r1(xl + 5) + '" y2="' + r1(y0) + '"/><line x1="' + r1(xl - 5) + '" y1="' + r1(y0 + h) + '" x2="' + r1(xl + 5) + '" y2="' + r1(y0 + h) + '"/>' +
    '<text transform="translate(' + r1(xl - 7) + " " + r1(y0 + h / 2) + ') rotate(-90)" text-anchor="middle">' + Math.round(H) + "</text>" +
    '<text class="pe-d" x="' + r1(x0 + w + dx + 6) + '" y="' + r1(y0 + dy + 4) + '">' + Math.round(P) + "</text>" +
    "</g>");
  g.push("</svg>");
  return g.join("");
}

/* feroneria oferită clientului. Eticheta = marca + numele din catalog, FĂRĂ cod de articol: un articol al cărui nume poartă un cod
   (șir de 5+ cifre, 71B3550, 329.17.100, «cod», «ofertă») nu se oferă. `it` = {brand, n, art}; n = șir sau {limbă: text}. */
var CODE = /\b\d{5,}\b|\b\d{2,3}[A-Z]\d{3,}\b|\b[A-Z]{1,3}\d{4,}[A-Z0-9]*\b|\b\d{3}\.\d{2}\.\d{2,3}\b|\b\d{3}[A-Z]\b|\bNL\s*\d|\bcod(e|ice)?\b|\bofert/i;
function presentHwLabel(it, lang) {
  if (!it) return null;
  var n = it.n, name = typeof n === "string" ? n : ((n || {})[lang] || (n || {}).it || "");
  name = String(name || "").trim().replace(/\s*\((pair|coppia|paire|paar|para|pareja|pereche|set|kit)\)$/i, "");
  if (!name || name.length > 70 || CODE.test(name)) return null;     // nume lungi = fișe tehnice, nu ofertă pentru client
  if (it.art && String(it.art).length > 3 && name.indexOf(String(it.art)) >= 0) return null;
  var b = it.brand && it.brand !== "—" ? String(it.brand) : "";
  return b && name.toLowerCase().indexOf(b.toLowerCase()) !== 0 ? b + " " + name : name;
}
/* o balama pentru ușă încastrată nu se schimbă cu una pentru ușă aplicată (altă construcție, nu doar alt articol): la balamale se oferă
   numai din aceeași clasă ca cea curentă. Celelalte categorii nu au clase. */
var INSET = /inset|incassat|încastrat|encloison|einliegend|wpuszczan|inserci/i;
function presentHwSameKind(cat, a, b) { return cat !== "cern" || INSET.test(String(a)) === INSET.test(String(b)); }

/* ordinea ofertei: cea curentă prima, apoi după potrivire (rank) și preț; etichete unice; cel mult `cap` */
function presentHwPick(list, curId, cap) {
  var seen = {}, out = [], cur = null;
  (list || []).forEach(function (o) { if (o && o.id === curId && !cur) cur = o; });
  var rest = (list || []).filter(function (o) { return o && o.id !== curId; })
    .sort(function (a, b) { return ((a.rank || 0) - (b.rank || 0)) || ((a.price || 0) - (b.price || 0)); });
  (cur ? [cur].concat(rest) : rest).forEach(function (o) {
    var k = String(o.label).toLowerCase(); if (seen[k] || out.length >= (cap || 6)) return; seen[k] = 1; out.push(o); });
  return out;
}

/* extra la preț separat (D-178): LED, un raft, un sertar. Numai pe corpuri `standard` cu împărțire automată (fără cote absolute / blocuri de
   sertare / fronturi proprii: acolo «un raft în plus» n-are un singur înțeles). `patch` e față de cfg-ul corpului, independent pe câmp. */
var CUSTOM_LAYOUT = ["partitions", "depthProfile", "fronts", "customCuts", "drawerBlocks"];
function plainLayout(cfg) { return (cfg.type || "standard") === "standard" && !CUSTOM_LAYOUT.some(function (k) { return Array.isArray(cfg[k]) ? cfg[k].length > 0 : !!cfg[k]; }); }
var EXTRAS = [
  { id: "led", key: "prLed", applies: function (c) { return (c.type || "standard") === "standard" && !(c.led === "top" || c.led === "manual"); }, patch: function () { return { led: "top" }; } },
  { id: "shelf", key: "prExShelf", applies: function (c) { return plainLayout(c) && (c.shelves | 0) >= 1 && (c.shelves | 0) < 10; }, patch: function (c) { return { shelves: (c.shelves | 0) + 1 }; } },
  { id: "drawer", key: "prExDrawer", applies: function (c) { return plainLayout(c) && (c.drawers | 0) >= 1 && (c.drawers | 0) < 8; }, patch: function (c) { return { drawers: (c.drawers | 0) + 1 }; } }
];
function presentExtras(cfg) { return EXTRAS.filter(function (e) { return e.applies(cfg || {}); }); }
function presentExtraCfg(cfg, on) {
  var out = Object.assign({}, cfg);
  EXTRAS.forEach(function (e) { if (on && on[e.id] && e.applies(cfg)) Object.assign(out, e.patch(cfg)); });
  return out;
}

var API = { presentExtras: presentExtras, presentExtraCfg: presentExtraCfg, presentHwSameKind: presentHwSameKind, presentHwLabel: presentHwLabel, presentHwPick: presentHwPick, presentFacts: presentFacts, presentElevation: elevation, PRESENT_STEPS: STEPS, presentTone: tone };
if (typeof module !== "undefined" && module.exports) module.exports = API;
for (var k in API) if (Object.prototype.hasOwnProperty.call(API, k)) root[k] = API[k];
})(typeof globalThis !== "undefined" ? globalThis : this);
