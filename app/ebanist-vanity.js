/* =====================================================================
   Ebanist — Bază sub lavoar: coloana sifonului, sertar sub sifon (D-200)
   ---------------------------------------------------------------------
   Funcții PURE. Intră lățimea, tipul de montaj al lavoarului, soluția de fronturi
   și poziția evacuării din perete; iese o configurație `cfg` pentru motorul
   EXISTENT (un corp `standard` cu cote absolute, D-56), plus verificările pe care
   motorul nu le știe: sifonul față de sertar și evacuarea față de coloană.
   NU e un al doilea motor: nimic nu calculează piese. Decupajul din spate e
   `backCutouts` (D-103), sertarul `drawerBlocks` (D-74), blatul `top` (D-72).

   Soluțiile (`layout`):
     doors   două uși (una sub 480 mm); sifonul stă liber în corp, fără raft;
     drawer  un sertar jos, sub sifon; deasupra: gol sau uși (`upper`);
     side    un setto: coloana sifonului cu o ușă, cealaltă cu sertare.

   Nu există sertar „cu decupaj în U”: motorul nu are așa ceva. Sertarul stă SUB
   sifon (cota de jos a sifonului vine din `trapDrop`, măsurată), sau lângă el (`side`).

   Convenții: milimetri, precizie deplină, rotunjire la 0,1 mm doar la ieșire,
   determinism. Grosimea `t` o dă apelantul din materialul ales (D-41); aici nu
   există valoare implicită ascunsă — dacă lipsește, eroare. Cotele din
   `ebanist-vanity-data.js` sunt estimări de înlocuit cu cele măsurate (`est`).
   ===================================================================== */
(function (root) {
"use strict";

var D = root.VANITY_DATA;
var GAP_OUT = 3, GAP_IN = 3;   // rosturile fronturilor ca în motor: `reveal` 3 la margine, DRAW_GAP 3 între ele

function num(v, d) { if (v === null || v === undefined || v === "") return d; var n = +v; return isFinite(n) ? n : d; }
function r1(v) { return Math.round(v * 10) / 10; }
function basinOf(id) { for (var i = 0; i < D.basins.length; i++) if (D.basins[i].id === id) return D.basins[i]; return null; }

/* valorile de pornire pentru un tip de montaj: lățime, înălțime, adâncime */
function defaults(basinId) {
  var b = basinOf(basinId) || D.basins[1];
  return { basin: b.id, W: b.W, H: b.H, P: b.P, top: b.top, trapDrop: D.trapDrop[b.id], est: true };
}

function build(o) {
  o = o || {};
  var errors = [], warnings = [], notes = [];
  var bas = basinOf(o.basin || "incastrat");
  if (!bas) return { errors: [{ k: "kvBasin", id: o.basin }], warnings: warnings, notes: notes };
  var t = num(o.t, NaN);
  if (!(t > 0)) return { errors: [{ k: "kvNoT" }], warnings: warnings, notes: notes };
  var W = num(o.W, bas.W), H = num(o.H, bas.H), P = num(o.P, bas.P);
  if (!(W >= D.wMin && W <= D.wMax)) return { errors: [{ k: "kvWidth", W: W, min: D.wMin, max: D.wMax }], warnings: warnings, notes: notes };
  if (!(H > 0 && P > 0)) return { errors: [{ k: "kvDims" }], warnings: warnings, notes: notes };
  var layout = D.layouts.indexOf(o.layout) >= 0 ? o.layout : "doors";
  var support = o.support === "zoccolo" ? "zoccolo" : "sospeso";
  var plinth = support === "zoccolo" ? num(o.plinth, 100) : 0;
  var yIn0 = plinth + t, yIn1 = H - t;                 // lumina interioară, de la pardoseală (motorul măsoară tot de acolo)
  var trapDrop = num(o.trapDrop, D.trapDrop[bas.id]);
  var measured = !!(o.waste && o.waste.measured);

  /* --- evacuarea din perete: deschiderea din spate --- */
  var ws = o.waste || {};
  var wW = num(ws.w, D.waste.w), wH = num(ws.h, D.waste.h);
  var wX = ws.x == null || ws.x === "center" ? W / 2 : +ws.x;               // axa evacuării, de la fața exterioară stângă
  var wTop = ws.y != null ? +ws.y + wH : yIn1 - D.waste.yFromTop;           // `y` = fața de jos a deschiderii, de la pardoseală
  var wY = ws.y != null ? +ws.y : wTop - wH;
  if (!isFinite(wX) || !isFinite(wY)) return { errors: [{ k: "kvWaste" }], warnings: warnings, notes: notes };
  var cut = { x: wX - wW / 2, y: wY, w: wW, h: wH };
  if (!measured) warnings.push({ k: "kvEstWaste" });

  var cfg = { type: "standard", L: W, H: H, P: P, plinth: plinth, support: support, tram: 0, shelves: 0, drawers: 0, doors: 0,
              back: 1, hang: 0, top: bas.top, shelfType: "mobile", handles: o.handles || "push" };
  if (o.drawerSys) cfg.drawerSys = o.drawerSys;
  if (o.seal !== false) cfg.edgeSeal = "wet";   // baie: cant pe toate muchiile structurii (D-201); `seal:false` = ca înainte
  var info = { basin: bas.id, layout: layout, yIn0: r1(yIn0), yIn1: r1(yIn1), trapBottom: r1(yIn1 - trapDrop),
               drawerZone: null, sinkCol: null, waste: null };

  if (layout === "doors") {
    cfg.doors = W <= 480 ? 1 : 2;
  } else if (layout === "drawer") {
    var yEnd = yIn1 - trapDrop - D.clearance;
    if (yEnd - yIn0 < D.drawerMin) return { errors: [{ k: "kvNoRoom", have: r1(yEnd - yIn0), min: D.drawerMin, trap: trapDrop }], warnings: warnings, notes: notes };
    if (cut.y < yEnd - 0.01) errors.push({ k: "kvPipeDrawer", pipe: r1(cut.y), top: r1(yEnd) });
    cfg.drawerBlocks = [{ col: 1, yStart: r1(yIn0), yEnd: r1(yEnd), n: 1 }];
    info.drawerZone = { y0: r1(yIn0), y1: r1(yEnd), h: r1(yEnd - yIn0) };
    if (o.upper === "door") {
      var nd = W <= 480 ? 1 : 2, fw = nd === 1 ? W - 2 * GAP_OUT : (W - 2 * GAP_OUT - GAP_IN) / 2;
      var fy = yEnd + GAP_IN, fh = H - fy - GAP_OUT;
      if (fh < 60) errors.push({ k: "kvUpperLow", h: r1(fh) });
      else {
        cfg.fronts = [];
        for (var d = 0; d < nd; d++) cfg.fronts.push({ x: r1(GAP_OUT + d * (fw + GAP_IN)), y: r1(fy), w: r1(fw), h: r1(fh), hinge: nd === 1 ? "left" : (d === 0 ? "left" : "right") });
      }
    }
  } else {   // side
    var col = num(o.sinkCol, D.sinkColDefault), left = o.side === "right" ? false : true;
    if (col < D.sinkColMin) return { errors: [{ k: "kvSinkCol", have: col, min: D.sinkColMin }], warnings: warnings, notes: notes };
    var rest = (W - 2 * t) - t - col;                      // lumina coloanei de sertare
    if (rest < 250) return { errors: [{ k: "kvDrawerCol", have: r1(rest), min: 250 }], warnings: warnings, notes: notes };
    var sx = left ? t + col : W - t - col - t;             // fața din stânga a setto-ului
    var mid = sx + t / 2;
    var sinkX0 = left ? t : sx + t, sinkX1 = left ? sx : W - t;
    if (ws.x == null || ws.x === "center") cut.x = (sinkX0 + sinkX1) / 2 - wW / 2;   // fără cotă măsurată, evacuarea stă în mijlocul coloanei sifonului
    if (cut.x < sinkX0 - 0.01 || cut.x + cut.w > sinkX1 + 0.01)
      errors.push({ k: "kvWasteCol", x0: r1(cut.x), x1: r1(cut.x + cut.w), c0: r1(sinkX0), c1: r1(sinkX1) });
    cfg.partitions = [{ type: "setto", x: r1(sx) }];
    var nn = Math.max(1, Math.min(8, Math.round(num(o.n, 2))));
    cfg.drawerBlocks = [{ col: left ? 2 : 1, yStart: r1(yIn0), yEnd: r1(yIn1), n: nn }];
    var f0 = plinth + GAP_IN, fx = left ? GAP_OUT : mid + GAP_IN / 2, fwid = left ? mid - GAP_IN / 2 - GAP_OUT : W - GAP_OUT - fx;   // acolo unde se opresc și fronturile de sertar
    cfg.fronts = [{ x: r1(fx), y: r1(f0), w: r1(fwid), h: r1(H - f0 - GAP_OUT), hinge: left ? "left" : "right" }];
    info.sinkCol = { x0: r1(sinkX0), x1: r1(sinkX1), w: r1(sinkX1 - sinkX0), side: left ? "left" : "right" };
    info.drawerZone = { y0: r1(yIn0), y1: r1(yIn1), h: r1(yIn1 - yIn0), n: nn };
  }

  if (cut.x < t - 0.01 || cut.x + cut.w > W - t + 0.01) errors.push({ k: "kvWasteOut", x0: r1(cut.x), x1: r1(cut.x + cut.w), W: W });
  cfg.backCutouts = [{ x: r1(cut.x), y: r1(cut.y), w: r1(cut.w), h: r1(cut.h) }];
  info.waste = { x: r1(cut.x), y: r1(cut.y), w: r1(cut.w), h: r1(cut.h) };
  if (bas.top === "plin") notes.push({ k: "kvNoteBol" });
  else notes.push({ k: "kvNoteTop" });
  notes.push({ k: "kvNoteTrap", drop: trapDrop });
  if (cfg.edgeSeal) notes.push({ k: "kvNoteSeal" });
  return { cfg: cfg, info: info, errors: errors, warnings: warnings, notes: notes };
}

/* ---- dulap suspendat cu oglindă și LED (D-202) ----
   Tot un corp `standard` pentru motorul existent: suspendat, adânc puțin, cu uși pline, rafturi egale și banda LED
   a motorului (`led:"top"`, D-157). Oglinda e `cfg.mirror` (rând-accesoriu pe fiecare ușă, la mărimea ușii).
   Ce nu are loc e eroare: lățime/înălțime/adâncime în afara limitelor, un raft care lasă o secțiune sub `secMin`,
   o singură ușă pe un corp prea lat. Înălțimea de montaj nu intră în distinctă. */
function buildMirror(o) {
  o = o || {};
  var M = D.mirror, errors = [], warnings = [], notes = [];
  var t = num(o.t, NaN);
  if (!(t > 0)) return { errors: [{ k: "kvNoT" }], warnings: warnings, notes: notes };
  var W = num(o.W, M.W), H = num(o.H, M.H), P = num(o.P, M.P);
  if (!(W >= M.wMin && W <= M.wMax)) return { errors: [{ k: "kvmWidth", W: W, min: M.wMin, max: M.wMax }], warnings: warnings, notes: notes };
  if (!(H >= M.hMin && H <= M.hMax)) return { errors: [{ k: "kvmHeight", H: H, min: M.hMin, max: M.hMax }], warnings: warnings, notes: notes };
  if (!(P >= M.pMin && P <= M.pMax)) return { errors: [{ k: "kvmDepth", P: P, min: M.pMin, max: M.pMax }], warnings: warnings, notes: notes };
  var n = Math.max(0, Math.min(M.shelvesMax, Math.round(num(o.shelves, 1))));
  var hint = H - 2 * t, sec = hint / (n + 1);
  if (sec < M.secMin) return { errors: [{ k: "kvmShelves", sec: r1(sec), min: M.secMin, n: n }], warnings: warnings, notes: notes };
  var doors = o.doors === 1 || o.doors === "1" ? 1 : o.doors === 2 || o.doors === "2" ? 2 : (W <= M.door1Auto ? 1 : 2);
  if (doors === 1 && W > M.door1Max) return { errors: [{ k: "kvmDoor1", W: W, max: M.door1Max }], warnings: warnings, notes: notes };
  var led = o.led !== false, mirror = o.mirror !== false;
  var cfg = { type: "standard", L: W, H: H, P: P, plinth: 0, support: "sospeso", tram: 0, shelves: n, drawers: 0, doors: doors,
              back: 1, hang: 0, top: "plin", shelfType: "mobile", handles: o.handles || "push" };
  if (mirror) cfg.mirror = 1;
  if (led) { cfg.led = "top"; cfg.ledSw = ["visible", "hidden", "door"].indexOf(o.ledSw) >= 0 ? o.ledSw : "door"; }
  if (o.seal !== false) cfg.edgeSeal = "wet";
  var info = { doors: doors, shelves: n, secH: r1(sec), ledLen: led ? r1(W - 2 * t) : 0, mirrorDoors: mirror ? doors : 0, W: W, H: H, P: P };
  if (!(o.measured)) warnings.push({ k: "kvmEstDepth", P: P });
  if (mirror) notes.push({ k: "kvmNoteMirror" });
  if (led) notes.push({ k: "kvmNoteLed", len: info.ledLen });
  notes.push({ k: "kvmNoteMount" });
  if (cfg.edgeSeal) notes.push({ k: "kvNoteSeal" });
  return { cfg: cfg, info: info, errors: errors, warnings: warnings, notes: notes };
}

/* ---- coloană de baie (D-203) ----
   Tot un corp `standard`, în picioare (soclu) sau suspendat, cu cote absolute (D-56): zona de jos închisă (ușă sau sertare) până la `lowH`,
   un raft fix la cota de despărțire și deasupra, după soluție, o ușă sau rafturi deschise egale. Ce nu are loc e eroare: lățime/înălțime/adâncime
   în afara limitelor, o zonă de jos prea joasă sau care lasă sub `upMin` deasupra, o secțiune între rafturi sub `secMin`, o ușă mai înaltă decât
   `doorHMax`, sertare sub `drawerMin`. Fixarea de perete (antirăsturnare) nu intră în distinctă. */
function buildColumn(o) {
  o = o || {};
  var C = D.column, errors = [], warnings = [], notes = [];
  var t = num(o.t, NaN);
  if (!(t > 0)) return { errors: [{ k: "kvNoT" }], warnings: warnings, notes: notes };
  var W = num(o.W, C.W), H = num(o.H, C.H), P = num(o.P, C.P);
  if (!(W >= C.wMin && W <= C.wMax)) return { errors: [{ k: "kvcWidth", W: W, min: C.wMin, max: C.wMax }], warnings: warnings, notes: notes };
  if (!(H >= C.hMin && H <= C.hMax)) return { errors: [{ k: "kvcHeight", H: H, min: C.hMin, max: C.hMax }], warnings: warnings, notes: notes };
  if (!(P >= C.pMin && P <= C.pMax)) return { errors: [{ k: "kvcDepth", P: P, min: C.pMin, max: C.pMax }], warnings: warnings, notes: notes };
  var layout = ["door", "split", "open", "drawers"].indexOf(o.layout) >= 0 ? o.layout : "split";
  var support = o.support === "sospeso" ? "sospeso" : "zoccolo";
  var plinth = support === "zoccolo" ? num(o.plinth, C.plinth) : 0;
  var yIn0 = plinth + t, yIn1 = H - t, hint = yIn1 - yIn0;
  var left = o.side === "right" ? false : true, hinge = left ? "left" : "right";
  var cfg = { type: "standard", L: W, H: H, P: P, plinth: plinth, support: support, tram: 0, shelves: 0, drawers: 0, doors: 0,
              back: 1, hang: 0, top: "plin", shelfType: "mobile", handles: o.handles || "push" };
  if (o.seal !== false) cfg.edgeSeal = "wet";
  var info = { layout: layout, W: W, H: H, P: P, yMid: null, lowH: null, upperH: null, shelves: 0, secH: null, drawers: 0 };
  var n = Math.max(0, Math.min(C.shelvesMax, Math.round(num(o.shelves, 3))));
  if (layout === "door") {
    if (hint > C.doorHMax) return { errors: [{ k: "kvcDoorTall", h: r1(hint), max: C.doorHMax }], warnings: warnings, notes: notes };
    var sec1 = hint / (n + 1);
    if (n > 0 && sec1 < C.secMin) return { errors: [{ k: "kvcShelves", sec: r1(sec1), min: C.secMin, n: n }], warnings: warnings, notes: notes };
    cfg.doors = 1; cfg.shelves = n; info.shelves = n; info.secH = r1(sec1);
  } else {
    var lowH = num(o.lowH, C.lowH), yMid = plinth + lowH;               // cota de despărțire, de la pardoseală (axa raftului fix)
    if (!(lowH >= C.lowMin) || yIn1 - yMid < C.upMin) return { errors: [{ k: "kvcLow", low: r1(lowH), min: C.lowMin, up: r1(yIn1 - yMid), upMin: C.upMin }], warnings: warnings, notes: notes };
    var tr = t, ys = [], gap = 3, g2 = 1.5;
    cfg.partitions = [{ type: "ripiano", y: r1(yMid - tr / 2), span: "full" }];
    var upBase = yMid + tr / 2, upH = yIn1 - upBase;
    info.yMid = r1(yMid); info.lowH = r1(lowH); info.upperH = r1(upH);
    if (layout === "open" || layout === "split" || layout === "drawers") {
      /* rafturi egale în zona de sus (la `split`/`drawers` cu ușă, rafturile stau în spatele ei) */
      var secU = upH / (n + 1);
      if (n > 0 && secU - tr < C.secMin) return { errors: [{ k: "kvcShelves", sec: r1(secU - tr), min: C.secMin, n: n }], warnings: warnings, notes: notes };
      for (var i = 1; i <= n; i++) cfg.partitions.push({ type: "ripiano", y: r1(upBase + i * secU - tr / 2), span: "full" });
      info.shelves = n; info.secH = r1(secU - tr);
    }
    var fx = GAP_OUT, fw = W - 2 * GAP_OUT, fr = [];
    var f0 = plinth + GAP_IN, fLowTop = yMid - g2, fUpBot = yMid + g2, fTop = H - GAP_OUT;
    if (layout === "drawers") {
      var nd = Math.max(1, Math.min(C.drawersMax, Math.round(num(o.drawersN, 2))));
      var dh = (yMid - tr / 2 - yIn0) / nd;
      if (dh < C.drawerMin) return { errors: [{ k: "kvcDrawer", h: r1(dh), min: C.drawerMin, n: nd }], warnings: warnings, notes: notes };
      cfg.drawerBlocks = [{ col: 1, yStart: r1(yIn0), yEnd: r1(yMid - tr / 2), n: nd }]; info.drawers = nd;
    } else {
      fr.push({ x: r1(fx), y: r1(f0), w: r1(fw), h: r1(fLowTop - f0), hinge: hinge });
    }
    if (layout !== "open") {
      if (fTop - fUpBot > C.doorHMax) return { errors: [{ k: "kvcDoorTall", h: r1(fTop - fUpBot), max: C.doorHMax }], warnings: warnings, notes: notes };
      fr.push({ x: r1(fx), y: r1(fUpBot), w: r1(fw), h: r1(fTop - fUpBot), hinge: hinge });
    }
    if (fr.length) cfg.fronts = fr;
  }
  if (!o.measured) warnings.push({ k: "kvcEstDepth", P: P });
  notes.push({ k: "kvcNoteAnchor" });
  if (cfg.edgeSeal) notes.push({ k: "kvNoteSeal" });
  return { cfg: cfg, info: info, errors: errors, warnings: warnings, notes: notes };
}

var API = { build: build, buildMirror: buildMirror, buildColumn: buildColumn, columnDefaults: function () { return { W: D.column.W, H: D.column.H, P: D.column.P, lowH: D.column.lowH }; }, mirrorDefaults: function () { return { W: D.mirror.W, H: D.mirror.H, P: D.mirror.P }; }, defaults: defaults, basinOf: basinOf,
            basins: function () { return D.basins.map(function (b) { return b.id; }); },
            layouts: function () { return D.layouts.slice(); } };
root.EBVanity = API;

})(typeof globalThis !== "undefined" ? globalThis : this);
