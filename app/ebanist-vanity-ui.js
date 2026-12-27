/* Ebanist — Bază sub lavoar: panoul din Generator (D-200).
   Un dialog cu câmpurile, `EBVanity.build` (pur) și aplicarea prin `presetApply` — același drum ca la orice
   tip din bara de tipuri: corpul rezultat e un corp `standard` cu cote absolute, deci trece prin
   `validateLayout`, distinta, găurirea și 3D-ul ca oricare altul. Nu scrie nimic în proiect până la «Aplică».
   O eroare (nu are loc, țeava lovește sertarul, evacuarea iese din coloană) se arată și dialogul se redeschide
   cu aceleași valori: nimic nu se mută pe tăcute. */
(function () {
"use strict";
var NUM_F = ["W", "H", "P", "trapDrop", "wx", "wy", "ww", "wh", "sinkCol", "n"];

function tx(k, p) {
  var s = (typeof ts === "function") ? ts(k) : k;
  if (p) Object.keys(p).forEach(function (q) { s = s.split("{" + q + "}").join(String(p[q])); });
  return s;
}
function opt(v, label, cur) { return '<option value="' + v + '"' + (String(cur) === String(v) ? " selected" : "") + ">" + esc(label) + "</option>"; }
function fld(id, label, val, forL) {
  return '<label class="mini vn-f" data-for="' + (forL || "") + '" style="display:block;margin:6px 0">' + esc(label) +
    '<input id="vn_' + id + '" type="text" inputmode="decimal" autocomplete="off" value="' + (val == null ? "" : esc(String(val))) +
    '" style="width:100%"></label>';
}
function sel(id, label, opts, cur, forL) {
  return '<label class="mini vn-f" data-for="' + (forL || "") + '" style="display:block;margin:6px 0">' + esc(label) +
    '<select id="vn_' + id + '" style="width:100%">' + opts.map(function (o) { return opt(o[0], o[1], cur); }).join("") + "</select></label>";
}
function grid(n, inner) { return '<div style="display:grid;grid-template-columns:repeat(' + n + ',1fr);gap:0 8px">' + inner + "</div>"; }
/* ---- sistem de agățare (D-204): același câmp ca în Constructor (cfg.hwSel.susp/suprail + sarcina din #bSuspKg) ---- */
function suspHtml(v) {
  var L = (window.EBOpen && EBOpen.all) ? EBOpen.all("susp") : [];
  if (!L.length) return "";
  return '<div style="margin-top:10px">' +
    sel("susp", tx("vsSusp"), [["", tx("vsNone")]].concat(L.map(function (x) { return [x.id, x.brand + " " + x.model + (x.art ? " (" + String(x.art).split(" ")[0] + ")" : "")]; })), v.susp || "") +
    fld("suspKg", tx("vsKg"), v.suspKg == null ? "" : v.suspKg) +
    '<p class="mini" style="margin:2px 0 0">' + esc(tx("vsHint")) + "</p></div>";
}
function suspRead(o) {
  var g = function (id) { return document.getElementById("vn_" + id); };
  o.susp = (g("susp") || {}).value || ""; o.suspKg = (g("suspKg") || {}).value ? (g("suspKg").value.trim().replace(",", ".")) : "";
  return o;
}
/* pune alegerea în cfg (înainte de presetApply) */
function suspCfg(cfg, v) {
  if (!v.susp || !window.EBOpen) return cfg;
  var su = EBOpen.get(v.susp); if (!su) return cfg;
  var hs = Object.assign({}, cfg.hwSel || {}, { susp: su.id });
  if (su.wall !== "hook" && su.rails && su.rails.length) hs.suprail = su.rails[0]; else delete hs.suprail;
  cfg.hwSel = hs; return cfg;
}
/* după presetApply: sarcina stă în câmpul din Constructor, de unde o citește cfgFromForm */
function suspAfter(v) {
  var e = document.getElementById("bSuspKg"); if (!e) return;
  e.value = v.susp && +v.suspKg > 0 ? v.suspKg : "";
  if (typeof renderSuspRow === "function") renderSuspRow();
  if (typeof drawPreview === "function") drawPreview();
}
function formHtml(v) {
  var B = EBVanity.basins(), L = EBVanity.layouts();
  return '<p class="mini" style="margin:0 0 4px">' + esc(tx("vnHint")) + "</p>" +
    sel("basin", tx("vnBasin"), B.map(function (b) { return [b, tx("vnBasin_" + b)]; }), v.basin) +
    sel("layout", tx("vnLayout"), L.map(function (l) { return [l, tx("vnLay_" + l)]; }), v.layout) +
    grid(3, fld("W", tx("vnW"), v.W) + fld("H", tx("vnH"), v.H) + fld("P", tx("vnP"), v.P)) +
    grid(2, sel("support", tx("vnSupport"), [["sospeso", tx("vnSupHung")], ["zoccolo", tx("vnSupFloor")]], v.support) +
            sel("upper", tx("vnUpper"), [["open", tx("vnUpperOpen")], ["door", tx("vnUpperDoor")]], v.upper, "drawer") +
            sel("side", tx("vnSide"), [["left", tx("vnSideL")], ["right", tx("vnSideR")]], v.side, "side")) +
    grid(2, fld("sinkCol", tx("vnSinkCol"), v.sinkCol, "side") + fld("n", tx("vnN"), v.n, "side")) +
    '<details style="margin-top:8px"' + (v.open ? " open" : "") + '><summary class="mini" style="cursor:pointer">' + esc(tx("vnWasteGroup")) + "</summary>" +
      grid(2, fld("trapDrop", tx("vnTrapDrop"), v.trapDrop) + fld("wx", tx("vnWasteX"), v.wx) + fld("wy", tx("vnWasteY"), v.wy) +
              fld("ww", tx("vnWasteW"), v.ww) + fld("wh", tx("vnWasteH"), v.wh)) +
      '<label class="mini" style="display:flex;gap:8px;align-items:center;margin:8px 0 0"><input id="vn_measured" type="checkbox"' +
        (v.measured ? " checked" : "") + "> " + esc(tx("vnMeasured")) + "</label></details>" +
    '<label class="mini" style="display:flex;gap:8px;align-items:center;margin:10px 0 0"><input id="vn_seal" type="checkbox"' + (v.seal === false ? "" : " checked") + "> " + esc(tx("vnSeal")) + "</label>" + suspHtml(v);
}
function readForm(v) {
  var o = Object.assign({}, v);
  ["basin", "layout", "support", "upper", "side"].forEach(function (k) { var e = document.getElementById("vn_" + k); if (e) o[k] = e.value; });
  NUM_F.forEach(function (k) { var e = document.getElementById("vn_" + k); if (e) o[k] = e.value.trim().replace(",", "."); });
  o.measured = !!(document.getElementById("vn_measured") || {}).checked;
  o.seal = !!(document.getElementById("vn_seal") || {}).checked; suspRead(o);
  var dt = document.querySelector("#dlgBody details"); o.open = !!(dt && dt.open);
  return o;
}
function toInput(v, t) {
  var n = function (x) { return x === "" || x == null ? undefined : +x; };
  var waste = { measured: v.measured };
  if (n(v.wx) !== undefined) waste.x = n(v.wx);
  if (n(v.wy) !== undefined) waste.y = n(v.wy);
  if (n(v.ww) !== undefined) waste.w = n(v.ww);
  if (n(v.wh) !== undefined) waste.h = n(v.wh);
  return { t: t, basin: v.basin, layout: v.layout, W: n(v.W), H: n(v.H), P: n(v.P), support: v.support, upper: v.upper, side: v.side,
           sinkCol: n(v.sinkCol), n: n(v.n), trapDrop: n(v.trapDrop), waste: waste, seal: v.seal !== false };
}
function initial(basin) {
  var d = EBVanity.defaults(basin);
  return { basin: d.basin, layout: "doors", W: d.W, H: d.H, P: d.P, support: "sospeso", upper: "open", side: "left",
           sinkCol: 400, n: 2, trapDrop: d.trapDrop, wx: "", wy: "", ww: "", wh: "", measured: false };
}
function toggle() {
  var l = (document.getElementById("vn_layout") || {}).value;
  document.querySelectorAll(".vn-f[data-for]").forEach(function (e) { var f = e.getAttribute("data-for"); e.style.display = !f || f === l ? "block" : "none"; });
}
function msg(e) { return tx(e.k, e); }

async function open() {
  var v = initial("incastrat");
  for (;;) {
    var p = dialog({ title: tx("vnTitle"), html: formHtml(v), confirm: true, ok: tx("vnApply") });
    var b = document.getElementById("vn_basin"), l = document.getElementById("vn_layout");
    if (b) b.addEventListener("change", function () {
      var d = EBVanity.defaults(b.value);
      [["W", d.W], ["H", d.H], ["P", d.P], ["trapDrop", d.trapDrop]].forEach(function (q) { var e = document.getElementById("vn_" + q[0]); if (e) e.value = q[1]; });
    });
    if (l) l.addEventListener("change", toggle);
    toggle();
    var ok = await p;
    if (!ok) return null;
    v = readForm(v);
    var c = (typeof cfgFromForm === "function") ? cfgFromForm() : {};
    var m = c.matBody ? matById(c.matBody) : null;
    var r = EBVanity.build(toInput(v, m ? m.th : NaN));
    if (r.errors && r.errors.length) { toast(msg(r.errors[0])); continue; }
    var cfg = Object.assign({}, r.cfg);
    ["matBody", "matFront", "matBack"].forEach(function (k) { if (c[k]) cfg[k] = c[k]; });
    suspCfg(cfg, v); presetApply({ cfg: cfg, name: tx("vnTitle") }); suspAfter(v);
    var chips = document.getElementById("presetChips");
    if (chips) chips.querySelectorAll(".chip").forEach(function (x) { x.classList.remove("on"); });
    var i = r.info;
    toast(tx("vnApplied") + " " + tx("vnSummary", { trap: i.trapBottom, w: i.waste.w, h: i.waste.h, x: i.waste.x, y: i.waste.y }));
    (r.warnings || []).concat(r.notes || []).slice(0, 2).forEach(function (w, k) { setTimeout(function () { toast(msg(w)); }, 2600 * (k + 1)); });
    return r;
  }
}

/* ---- dulap cu oglindă și LED (D-202): același drum, alt dialog ---- */
function mirrorForm(v) {
  var d = [["auto", tx("vmDoorsAuto")], ["1", "1"], ["2", "2"]];
  return '<p class="mini" style="margin:0 0 4px">' + esc(tx("vmHint")) + "</p>" +
    grid(3, fld("mW", tx("vnW"), v.W) + fld("mH", tx("vnH"), v.H) + fld("mP", tx("vnP"), v.P)) +
    grid(2, sel("mDoors", tx("vmDoors"), d, v.doors) + fld("mShelves", tx("vmShelves"), v.shelves)) +
    '<label class="mini" style="display:flex;gap:8px;align-items:center;margin:8px 0 0"><input id="vn_mMirror" type="checkbox"' + (v.mirror === false ? "" : " checked") + "> " + esc(tx("vmMirror")) + "</label>" +
    '<label class="mini" style="display:flex;gap:8px;align-items:center;margin:8px 0 0"><input id="vn_mLed" type="checkbox"' + (v.led === false ? "" : " checked") + "> " + esc(tx("vmLed")) + "</label>" +
    sel("mLedSw", tx("vmLedSw"), [["door", tx("vmSwDoor")], ["visible", tx("vmSwVis")], ["hidden", tx("vmSwHid")]], v.ledSw) +
    '<label class="mini" style="display:flex;gap:8px;align-items:center;margin:8px 0 0"><input id="vn_mSeal" type="checkbox"' + (v.seal === false ? "" : " checked") + "> " + esc(tx("vnSeal")) + "</label>" + suspHtml(v);
}
function mirrorRead(v) {
  var g = function (id) { return document.getElementById("vn_" + id); };
  var o = Object.assign({}, v);
  ["W", "H", "P", "Shelves"].forEach(function (k) { var e = g("m" + k); if (e) o[k === "Shelves" ? "shelves" : k] = e.value.trim().replace(",", "."); });
  o.doors = (g("mDoors") || {}).value || "auto"; o.ledSw = (g("mLedSw") || {}).value || "door";
  o.mirror = !!(g("mMirror") || {}).checked; o.led = !!(g("mLed") || {}).checked; o.seal = !!(g("mSeal") || {}).checked; suspRead(o);
  return o;
}
async function openMirror() {
  var d = EBVanity.mirrorDefaults();
  var v = { W: d.W, H: d.H, P: d.P, doors: "auto", shelves: 1, mirror: true, led: true, ledSw: "door", seal: true };
  for (;;) {
    var ok = await dialog({ title: tx("vmTitle"), html: mirrorForm(v), confirm: true, ok: tx("vnApply") });
    if (!ok) return null;
    v = mirrorRead(v);
    var c = (typeof cfgFromForm === "function") ? cfgFromForm() : {};
    var m = c.matBody ? matById(c.matBody) : null, n = function (x) { return x === "" || x == null ? undefined : +x; };
    var r = EBVanity.buildMirror({ t: m ? m.th : NaN, W: n(v.W), H: n(v.H), P: n(v.P), doors: v.doors === "auto" ? undefined : +v.doors, shelves: n(v.shelves),
                                   mirror: v.mirror, led: v.led, ledSw: v.ledSw, seal: v.seal });
    if (r.errors && r.errors.length) { toast(msg(r.errors[0])); continue; }
    var cfg = Object.assign({}, r.cfg);
    ["matBody", "matFront", "matBack"].forEach(function (k) { if (c[k]) cfg[k] = c[k]; });
    suspCfg(cfg, v); presetApply({ cfg: cfg, name: tx("vmTitle") }); suspAfter(v);
    var chips = document.getElementById("presetChips");
    if (chips) chips.querySelectorAll(".chip").forEach(function (x) { x.classList.remove("on"); });
    var i = r.info;
    toast(tx("vmApplied") + " " + tx("vmSummary", { doors: i.doors, n: i.shelves, sec: i.secH, led: i.ledLen }));
    (r.warnings || []).concat(r.notes || []).slice(0, 2).forEach(function (w, k) { setTimeout(function () { toast(msg(w)); }, 2600 * (k + 1)); });
    return r;
  }
}

/* ---- coloană de baie (D-203) ---- */
function columnForm(v) {
  var L = ["split", "door", "open", "drawers"];
  return '<p class="mini" style="margin:0 0 4px">' + esc(tx("vcHint")) + "</p>" +
    sel("cLayout", tx("vcLayout"), L.map(function (l) { return [l, tx("vcLay_" + l)]; }), v.layout) +
    grid(3, fld("cW", tx("vnW"), v.W) + fld("cH", tx("vnH"), v.H) + fld("cP", tx("vnP"), v.P)) +
    grid(2, sel("cSupport", tx("vnSupport"), [["zoccolo", tx("vnSupFloor")], ["sospeso", tx("vnSupHung")]], v.support) +
            sel("cSide", tx("vcHinge"), [["left", tx("vnSideL")], ["right", tx("vnSideR")]], v.side)) +
    grid(3, fld("cLow", tx("vcLowH"), v.lowH) + fld("cShelves", tx("vmShelves"), v.shelves) + fld("cN", tx("vcN"), v.drawersN)) +
    '<label class="mini" style="display:flex;gap:8px;align-items:center;margin:8px 0 0"><input id="vn_cSeal" type="checkbox"' + (v.seal === false ? "" : " checked") + "> " + esc(tx("vnSeal")) + "</label>" + suspHtml(v);
}
function columnRead(v) {
  var g = function (id) { return document.getElementById("vn_" + id); };
  var o = Object.assign({}, v), f = function (id) { var e = g(id); return e ? e.value.trim().replace(",", ".") : ""; };
  o.layout = (g("cLayout") || {}).value || "split"; o.support = (g("cSupport") || {}).value || "zoccolo"; o.side = (g("cSide") || {}).value || "left";
  o.W = f("cW"); o.H = f("cH"); o.P = f("cP"); o.lowH = f("cLow"); o.shelves = f("cShelves"); o.drawersN = f("cN");
  o.seal = !!(g("cSeal") || {}).checked; suspRead(o);
  return o;
}
async function openColumn() {
  var d = EBVanity.columnDefaults();
  var v = { layout: "split", W: d.W, H: d.H, P: d.P, support: "zoccolo", side: "left", lowH: d.lowH, shelves: 3, drawersN: 2, seal: true };
  for (;;) {
    var ok = await dialog({ title: tx("vcTitle"), html: columnForm(v), confirm: true, ok: tx("vnApply") });
    if (!ok) return null;
    v = columnRead(v);
    var c = (typeof cfgFromForm === "function") ? cfgFromForm() : {};
    var m = c.matBody ? matById(c.matBody) : null, n = function (x) { return x === "" || x == null ? undefined : +x; };
    var r = EBVanity.buildColumn({ t: m ? m.th : NaN, layout: v.layout, W: n(v.W), H: n(v.H), P: n(v.P), support: v.support, side: v.side,
                                   lowH: n(v.lowH), shelves: n(v.shelves), drawersN: n(v.drawersN), seal: v.seal });
    if (r.errors && r.errors.length) { toast(msg(r.errors[0])); continue; }
    var cfg = Object.assign({}, r.cfg);
    ["matBody", "matFront", "matBack"].forEach(function (k) { if (c[k]) cfg[k] = c[k]; });
    suspCfg(cfg, v); presetApply({ cfg: cfg, name: tx("vcTitle") }); suspAfter(v);
    var chips = document.getElementById("presetChips");
    if (chips) chips.querySelectorAll(".chip").forEach(function (x) { x.classList.remove("on"); });
    var i = r.info;
    toast(tx("vcApplied") + " " + tx("vcSummary", { H: i.H, mid: i.yMid == null ? "—" : i.yMid, n: i.shelves, sec: i.secH == null ? "—" : i.secH }));
    (r.warnings || []).concat(r.notes || []).slice(0, 2).forEach(function (w, k) { setTimeout(function () { toast(msg(w)); }, 2600 * (k + 1)); });
    return r;
  }
}

window.EBVanityUI = { open: open, openMirror: openMirror, openColumn: openColumn };
})();
