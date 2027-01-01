/* cutlist.js — optimizatorul public de debitare (D-223). Folosește EBNest din /app/ebanist-nest.js (același motor ca în aplicație).
   Nimic nu pleacă din browser. Textele vin din atributele data-* ale paginii (i18n în site-src/i18n). */
(function () {
  "use strict";
  var $ = function (id) { return document.getElementById(id); };
  var tool = $("cutTool");
  if (!tool || !window.EBNest) return;
  var D = tool.dataset;
  var EXAMPLE = "720 560 4\n1180 560 2\n764 400 6\n2000 300 2 g\n560 350 8\n900 120 4";
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function num(s) { return parseFloat(String(s).replace(",", ".")); }

  /* «L W n [g]» — separatori: spațiu, x, ×, ;, tab. Linii goale și comentarii (#) se ignoră. */
  /* `bad` primește liniile care nu se pot citi: se spun, nu se sar pe tăcute (D-335) */
  function parse(text, bad) {
    var out = [];
    String(text).split(/\r?\n/).forEach(function (line) {
      var l = line.replace(/#.*/, "").trim();
      if (!l) return;
      var grain = /\bg\b\s*$/i.test(l);
      l = l.replace(/\bg\b\s*$/i, "");
      var m = l.split(/[\s;x×*]+/).filter(Boolean).map(num);
      if (m.length < 2 || !(m[0] > 0) || !(m[1] > 0) || (m.length > 2 && !(m[2] >= 1))) { if (bad) bad.push(l); return; }
      var q = m.length > 2 ? Math.round(m[2]) : 1;
      out.push({ lung: m[0], larg: m[1], pz: q, grain: grain });
    });
    return out;
  }

  var LG = document.documentElement.lang || "en", MAX = 2000;
  function nf(v, d) { return v.toLocaleString(LG, { minimumFractionDigits: d, maximumFractionDigits: d }); }
  function mm(v) { return v.toLocaleString(LG, { maximumFractionDigits: 1, useGrouping: false }); }
  function svg(pan, PL, PW, kerf) {
    var rects = pan.rects.map(function (r) {
      var cx = r.x + r.w / 2, cy = r.y + r.h / 2, fs = Math.min(90, r.h * 0.45, r.w / 6.5);
      var label = mm(r.ref.lung) + "×" + mm(r.ref.larg);
      return '<rect x="' + r.x + '" y="' + r.y + '" width="' + r.w + '" height="' + r.h + '" fill="#fff" stroke="#0E3B2A" stroke-width="6"/>' +
        (fs > 26 ? '<text x="' + cx + '" y="' + cy + '" font-size="' + fs + '" fill="#14181d" text-anchor="middle" dominant-baseline="middle" font-family="Barlow Condensed,Arial" font-weight="700">' + label + "</text>" : "");
    }).join("");
    var keep = (pan.free || []).filter(function (f) { return Math.min(f.w, f.h) >= 100; }).map(function (f) {
      var fs = Math.min(80, f.h * 0.3, f.w / 9);
      return '<rect x="' + f.x + '" y="' + f.y + '" width="' + f.w + '" height="' + f.h + '" fill="rgba(47,143,78,.2)" stroke="#2f8f4e" stroke-width="7" stroke-dasharray="30 14"/>' +
        (fs > 24 ? '<text x="' + (f.x + f.w / 2) + '" y="' + (f.y + f.h / 2) + '" font-size="' + fs + '" fill="#1f6b38" text-anchor="middle" dominant-baseline="middle" font-family="Barlow Condensed,Arial" font-weight="700">' + esc(D.keep) + " " + mm(Math.max(f.w, f.h)) + "×" + mm(Math.min(f.w, f.h)) + "</text>" : "");
    }).join("");
    var k2 = (kerf || 0) / 2;
    var cuts = (pan.cuts || []).map(function (c, i) {
      var v = c.dir === "v", x1 = v ? c.at - k2 : c.x, y1 = v ? c.y : c.at - k2, x2 = v ? c.at - k2 : c.x + c.w, y2 = v ? c.y + c.h : c.at - k2;
      var bx = v ? x1 : x1 + 38, by = v ? y1 + 38 : y1;
      return '<line x1="' + x1 + '" y1="' + y1 + '" x2="' + x2 + '" y2="' + y2 + '" stroke="#c02f2f" stroke-width="5" stroke-dasharray="26 16"/>' +
        '<circle cx="' + bx + '" cy="' + by + '" r="34" fill="#c02f2f"/><text x="' + bx + '" y="' + by + '" font-size="42" fill="#fff" text-anchor="middle" dominant-baseline="central" font-family="Barlow Condensed,Arial" font-weight="700">' + (i + 1) + "</text>";
    }).join("");
    return '<svg viewBox="-12 -12 ' + (PL + 24) + " " + (PW + 24) + '" xmlns="http://www.w3.org/2000/svg" role="img"><rect x="0" y="0" width="' + PL + '" height="' + PW + '" fill="#eceee8" stroke="#0E3B2A" stroke-width="8"/>' + keep + rects + cuts + "</svg>";
  }

  function calc() {
    var PL = num($("cutPL").value), PW = num($("cutPW").value), kerf = num($("cutKerf").value) || 0;
    var pieces = [], bad = [];
    pieces = parse($("cutParts").value, bad);
    var msg = $("cutMsg"), panels = $("cutPanels"), kp = $("cutKpis");
    panels.innerHTML = ""; msg.textContent = ""; kp.hidden = true; $("cutNote").hidden = true; $("cutPrint").hidden = true;
    if (!(PL > 0) || !(PW > 0) || !pieces.length) { msg.textContent = D.empty; return; }
    if (pieces.reduce(function (s, p) { return s + p.pz; }, 0) > MAX) { msg.textContent = D.many.replace("{n}", MAX); return; }
    var big = Math.max(PL, PW), small = Math.min(PL, PW);
    var r = window.EBNest.nest(pieces, big, small, Math.max(0, kerf), []);
    var n = r.panels.length, used = 0, total = 0;
    r.panels.forEach(function (p) { used += p.used; total += p.L * p.W; });
    var pcs = pieces.reduce(function (s, p) { return s + p.pz; }, 0) - r.skipped.length;
    $("kSheets").textContent = n;
    $("kYield").textContent = total ? nf(used / total * 100, 1) + "%" : "—";
    $("kPcs").textContent = pcs;
    $("kArea").textContent = nf(used / 1e6, 2) + " m²";
    kp.hidden = !n;
    panels.innerHTML = r.panels.map(function (p, i) {
      return '<figure class="cut-panel"><figcaption><b>' + esc(D.sheet) + " " + (i + 1) + "/" + n + "</b> · " + p.L + "×" + p.W + " mm · " + nf(p.eff, 1) + "%</figcaption>" + svg(p, p.L, p.W, kerf) + "</figure>";
    }).join("");
    if (r.skipped.length) {
      var seen = {}; r.skipped.forEach(function (s) { seen[mm(s.w) + "×" + mm(s.h)] = 1; });
      msg.textContent = D.skipped + " " + Object.keys(seen).join(", ");
    }
    if (bad.length) msg.textContent += (msg.textContent ? " · " : "") + D.bad + " " + bad.slice(0, 3).map(function (x) { return "«" + x.slice(0, 30) + "»"; }).join(", ") + (bad.length > 3 ? " +" + (bad.length - 3) : "");
    $("cutNote").hidden = !n; $("cutPrint").hidden = !n;
  }

  $("cutForm").addEventListener("submit", function (e) { e.preventDefault(); calc(); });
  $("cutExample").addEventListener("click", function () { $("cutParts").value = EXAMPLE; calc(); });
  $("cutPrint").addEventListener("click", function () { window.print(); });
  window.EBCutParse = parse;
})();
