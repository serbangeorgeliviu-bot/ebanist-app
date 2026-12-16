/* Ebanist — Producție: ecranele (M2, D-231). Partea pură e `ebanist-prod.js` (EBProd). Numai Enterprise (`entOn()`).
   Starea stă în `p.prod` ({start, hpd, done}); minutele reale se introduc în M4 (`p.actualMin`). Nu atinge distinta, geometria sau devizul. */
(function () {
"use strict";
function tx(k, p) {
  var s = (typeof ts === "function") ? ts(k) : k;
  if (p) Object.keys(p).forEach(function (q) { s = s.split("{" + q + "}").join(String(p[q])); });
  return s;
}
function fm(v, d) { return typeof fmt === "function" ? fmt(v, d) : String(v); }

/* piesele cu traseul lor: aceleași semne ca la costuri (cant, contur/frezare, găurire) și la eticheta de hârtie */
function items(p) {
  var parts = null; try { parts = atSnapParts(p); } catch (e) {}
  var out = [];
  p.pieces.forEach(function (x, i) {
    var acc = isAccPiece(x), hi = acc ? null : hingeInfo(x), pc = parts && parts.get(x);
    var edge = !acc && bandingMm(x.bordo, x.lung, x.larg, x.angL, x.angR, x.shape, x.perim) > 0;
    var shape = !acc && !!(scList(x).length || (pc && fsHasRouter(pc)));
    var drill = !acc && !!(hi || (pc && fsHasHoles(pc)));
    out.push({ pk: "r" + (i + 1), pz: +x.pz || 1, name: elName(x.elemento), modulo: x.modulo || "", L: x.lung, W: x.larg,
               mat: matLabelUI(x.materiale || ""), route: EBAtelier.labelRoute({ acc: acc, edge: edge, shape: shape, drill: drill }) });
  });
  return out;
}
function extra(C) {
  var q = {}; try { q = costQuantities(proj()); } catch (e) {}
  return { paint: (q.paintM2 || 0) > 0, site: !!(C && C.est && C.est.stations.some(function (s) { return s.id === "montaggio" && s.min > 0; })) };
}

function after(p, C) {
  var host = document.querySelector("#sgSumCost .grp-body"); if (!host) return;
  var box = document.getElementById("prodExtra");
  if (!entOn()) { if (box) box.remove(); return; }
  if (!box) { box = document.createElement("div"); box.id = "prodExtra"; box.style.marginTop = "10px"; host.appendChild(box); }
  var it = items(p), ov = EBProd.overall(it, p.prod, extra(C));
  box.innerHTML = (ov.total ? '<div class="mini" style="margin:4px 0 8px">' + esc(tx("pdOverall", { d: ov.done, t: ov.total, p: ov.pct })) + "</div>" : "") +
    '<div class="btnrow"><button class="btn sm" id="pdOpenBtn">' + esc(tx("pdOpen")) + "</button></div>";
  document.getElementById("pdOpenBtn").addEventListener("click", function () { open(p); });
}

function ensureSheet(id) {
  var el = document.getElementById(id);
  if (!el) { el = document.createElement("div"); el.className = "sheet"; el.id = id; el.style.maxHeight = "88vh"; el.style.overflowY = "auto"; document.body.appendChild(el); }
  return el;
}
function today() { return new Date().toISOString().slice(0, 10); }

function html(p, C) {
  var it = items(p), ex = extra(C), P = EBProd.normalize(p.prod), est = C && C.est, pl = EBProd.plan(it, est, { prod: P, extra: ex });
  var h = '<div class="sheet-grip"></div><h3>' + esc(tx("pdTitle")) + '</h3><p class="mini">' + esc(tx("pdHint")) + "</p>";
  if (!pl.hasTimes) h += '<p class="mini" style="color:var(--faint)">' + esc(tx("pdNoTimes")) + "</p>";
  h += '<div class="f2"><label class="mini">' + esc(tx("pdStart")) + '<input id="pdStart" type="date" value="' + esc(P.start || "") + '" style="width:100%"></label>' +
       '<label class="mini">' + esc(tx("pdHpd")) + '<input id="pdHpd" type="text" inputmode="decimal" autocomplete="off" value="' + (P.hpd == null ? "" : esc(String(P.hpd))) + '" style="width:100%"></label></div>';
  if (pl.hasTimes && !pl.ready) h += '<p class="mini">' + esc(tx("pdNeedDates")) + "</p>";
  if (pl.end) h += '<p class="mini"><b>' + esc(tx("pdEnd", { d: pl.end })) + "</b></p>";
  if (!pl.stations.length) return h + '<p class="mini">' + esc(tx("pdNone")) + "</p>";
  pl.stations.forEach(function (s) {
    var pr = EBProd.progress(it, s.id, P, ex), list = EBProd.stationItems(it, s.id, ex);
    h += '<div class="card" style="margin:10px 0;padding:10px" data-st="' + s.id + '"><div style="display:flex;justify-content:space-between;gap:8px"><b>' + esc(tx("cs_" + s.id)) + "</b><span class=\"mini\">" +
      esc(s.min != null ? tx("pdTime", { h: fm(s.min / 60, 1), d: s.days == null ? "—" : s.days }) : tx("pdPieces", { n: s.count })) + "</span></div>";
    if (s.from) h += '<div class="mini">' + esc(tx("pdRange", { a: s.from, b: s.to })) + "</div>";
    h += '<div class="mini">' + esc(tx("pdProgress", { d: pr.done, t: pr.total })) + (s.min != null ? " · " + esc(tx("pdPieces", { n: s.count })) : "") + "</div>";
    if (list.length && list[0].whole) {
      h += '<label class="mini" style="display:flex;gap:8px;margin-top:6px"><input type="checkbox" data-pd="' + s.id + '" data-pk="' + esc(list[0].pk) + '"' + (pr.complete ? " checked" : "") + "> " + esc(tx("pdWhole")) + "</label>";
    } else {
      h += '<button class="btn sm" data-pdall="' + s.id + '" style="margin:6px 0">' + esc(tx("pdAll")) + "</button>";
      EBProd.lots(list).forEach(function (g) {
        h += '<div class="mini" style="margin:6px 0 2px;color:var(--faint)">' + esc(tx("pdLot")) + ": " + esc(g.key || "—") + "</div>";
        g.items.forEach(function (x) {
          var on = (P.done[s.id] || {})[x.pk];
          h += '<label style="display:flex;gap:8px;align-items:center;padding:3px 0;font-size:13px"><input type="checkbox" data-pd="' + s.id + '" data-pk="' + x.pk + '"' + (on ? " checked" : "") + '> <b>' + esc(x.pk) + "</b> " +
               esc(x.name) + ' <span class="mini">' + esc(fm(x.L, 0)) + "×" + esc(fm(x.W, 0)) + " ×" + x.pz + "</span></label>";
        });
      });
    }
    h += "</div>";
  });
  h += '<div class="btnrow" style="margin-top:12px"><button class="btn sm" id="pdPrint">' + esc(tx("pdPrint")) + "</button></div>";
  return h;
}

/* fișa tipărită: planul + o listă cu căsuțe pe fiecare stație (pentru atelier, pe hârtie) */
function printHtml(p, C) {
  var it = items(p), ex = extra(C), P = EBProd.normalize(p.prod), pl = EBProd.plan(it, C && C.est, { prod: P, extra: ex });
  var h = atDocHead(tx("pdPrintTitle"), p);
  if (pl.end) h += "<p><b>" + esc(tx("pdEnd", { d: pl.end })) + "</b></p>";
  pl.stations.forEach(function (s) {
    h += "<h2>" + esc(tx("cs_" + s.id)) + " — " + esc(s.min != null ? tx("pdTime", { h: fm(s.min / 60, 1), d: s.days == null ? "—" : s.days }) : tx("pdPieces", { n: s.count })) + (s.from ? " · " + esc(tx("pdRange", { a: s.from, b: s.to })) : "") + "</h2>";
    var list = EBProd.stationItems(it, s.id, ex);
    if (list[0] && list[0].whole) { h += "<p>☐ " + esc(tx("pdWhole")) + "</p>"; return; }
    h += "<table><tr><th></th><th>" + esc(tx("pdLot")) + "</th><th>#</th><th></th><th style=\"text-align:right\">mm</th><th style=\"text-align:right\">×</th></tr>";
    EBProd.lots(list).forEach(function (g) {
      g.items.forEach(function (x) {
        var on = (P.done[s.id] || {})[x.pk];
        h += "<tr><td>" + (on ? "☑" : "☐") + "</td><td>" + esc(g.key) + "</td><td><b>" + esc(x.pk) + "</b></td><td>" + esc(x.name) + (x.modulo ? '<br><span style="font-size:8pt;color:#555">' + esc(x.modulo) + "</span>" : "") +
             '</td><td class="n">' + esc(fm(x.L, 0)) + " × " + esc(fm(x.W, 0)) + '</td><td class="n">' + x.pz + "</td></tr>";
      });
    });
    h += "</table>";
  });
  return h + '<div class="pr-foot"><span>' + esc(tx("pdHint")) + "</span><span>Ebanist · " + esc(prCoName()) + "</span></div>";
}

function open(p) {
  if (!entOn()) { toast(tx("pdNeed")); return; }
  var sh = ensureSheet("shProd");
  var draw = function () {
    var C = projectCosts(p); sh.innerHTML = html(p, C);
    var save = function () {
      var P = EBProd.normalize(p.prod), st = document.getElementById("pdStart").value, hp = String(document.getElementById("pdHpd").value || "").replace(",", ".");
      var n = EBProd.normalize({ start: st, hpd: hp === "" ? null : +hp, done: P.done });
      p.prod = n; persist(); draw();
    };
    document.getElementById("pdStart").addEventListener("change", save);
    document.getElementById("pdHpd").addEventListener("change", save);
    Array.prototype.forEach.call(sh.querySelectorAll("input[data-pd]"), function (c) {
      c.addEventListener("change", function () { p.prod = EBProd.toggle(p.prod, c.getAttribute("data-pd"), c.getAttribute("data-pk"), c.checked); persist(); draw(); });
    });
    Array.prototype.forEach.call(sh.querySelectorAll("button[data-pdall]"), function (b) {
      b.addEventListener("click", function () {
        var id = b.getAttribute("data-pdall"), it = items(p), list = EBProd.stationItems(it, id, extra(C));
        var all = EBProd.progress(it, id, p.prod, extra(C)).complete;
        p.prod = EBProd.setAll(p.prod, id, list, !all); persist(); draw();
      });
    });
    document.getElementById("pdPrint").addEventListener("click", function () {
      if (!proGateSample("doc")) return;
      document.getElementById("printArea").innerHTML = printHtml(p, projectCosts(p)); printOut();
    });
  };
  draw(); openSheet("shProd");
}

window.EBProdUI = { after: after, open: open, items: items };
})();
