/* Ebanist — DXF pe lucrare: planul de tăiere (M3, D-230). Pur: primește
   rezultatul lui nest() (`runs`) și întoarce textul DXF R12. Nu calculează nicio
   cotă: desenează dreptunghiurile pe care planul le-a așezat deja (cota de tăiat
   cu compensarea de cant vine din `opts.size(ref)` dacă aplicația o cere).
   Fiecare material = un rând, fiecare coală = o poziție pe X; axa Y se răstoarnă
   (DXF are Y în sus, planul are Y în jos). Cotele se rotunjesc la 0,1 mm numai aici.
   Straturi: FOGLIO (coala), PEZZI, TESTO, RESTI (resturi de păstrat), TAGLI
   (ordinea tăierilor), CARTIGLIO (antet). Fără găuri: acelea sunt DXF-ul piesei. */
(function (root) {
"use strict";
var TXT = {
  ro: { head: "Plan de taiere pe lucrare", sheet: "Coala {i}/{n} {mat} {l} x {w} mm{stock}", stock: " (din stoc)", note: "Origine jos-stanga pe fiecare coala, un material pe rand, cote la 0,1 mm. Cotele sunt cele ale planului de taiere." },
  it: { head: "Piano di taglio del lavoro", sheet: "Pannello {i}/{n} {mat} {l} x {w} mm{stock}", stock: " (da magazzino)", note: "Origine in basso a sinistra su ogni pannello, un materiale per riga, quote a 0,1 mm. Le quote sono quelle del piano di taglio." },
  en: { head: "Cutting plan for the job", sheet: "Sheet {i}/{n} {mat} {l} x {w} mm{stock}", stock: " (from stock)", note: "Origin bottom-left on each sheet, one material per row, dimensions to 0.1 mm. Dimensions are those of the cutting plan." },
  fr: { head: "Plan de debit du chantier", sheet: "Panneau {i}/{n} {mat} {l} x {w} mm{stock}", stock: " (du stock)", note: "Origine en bas a gauche sur chaque panneau, une matiere par ligne, cotes a 0,1 mm. Les cotes sont celles du plan de debit." },
  de: { head: "Zuschnittplan des Auftrags", sheet: "Platte {i}/{n} {mat} {l} x {w} mm{stock}", stock: " (aus Lager)", note: "Ursprung unten links auf jeder Platte, ein Material pro Reihe, Masse auf 0,1 mm. Die Masse sind die des Zuschnittplans." },
  pl: { head: "Plan rozkroju zlecenia", sheet: "Plyta {i}/{n} {mat} {l} x {w} mm{stock}", stock: " (z magazynu)", note: "Poczatek w lewym dolnym rogu kazdej plyty, jeden material w rzedzie, wymiary co 0,1 mm. Wymiary sa z planu rozkroju." },
  es: { head: "Plan de corte del trabajo", sheet: "Tablero {i}/{n} {mat} {l} x {w} mm{stock}", stock: " (de stock)", note: "Origen abajo a la izquierda en cada tablero, un material por fila, medidas a 0,1 mm. Las medidas son las del plan de corte." }
};
var COLORS = { FOGLIO: 7, PEZZI: 3, TESTO: 2, RESTI: 5, TAGLI: 1, CARTIGLIO: 8 };
function ascii(s) { return String(s == null ? "" : s).normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^\x20-\x7e]/g, "?"); }
function f(v) { return (Math.round(v * 10) / 10).toFixed(1); }

function build(runs, opts) {
  opts = opts || {};
  var X = TXT[opts.lang] || TXT.ro, gap = opts.gap == null ? 300 : opts.gap, kerf = +opts.kerf || 0, minKeep = Math.max(1, +opts.stockMin || 0);
  var body = [], used = {};
  var g = function (c, v) { body.push(String(c), String(v)); };
  var lay = function (n) { used[n] = COLORS[n]; return n; };
  var poly = function (layer, pts) {
    g(0, "POLYLINE"); g(8, lay(layer)); g(66, 1); g(70, 1);
    pts.forEach(function (q) { g(0, "VERTEX"); g(8, layer); g(10, f(q[0])); g(20, f(q[1])); g(30, "0.0"); });
    g(0, "SEQEND"); g(8, layer);
  };
  var rect = function (layer, x, y, w, h) { poly(layer, [[x, y], [x + w, y], [x + w, y + h], [x, y + h]]); };
  var line = function (layer, a, b) { g(0, "LINE"); g(8, lay(layer)); g(10, f(a[0])); g(20, f(a[1])); g(30, "0.0"); g(11, f(b[0])); g(21, f(b[1])); g(31, "0.0"); };
  var text = function (layer, x, y, h, s) { g(0, "TEXT"); g(8, lay(layer)); g(10, f(x)); g(20, f(y)); g(30, "0.0"); g(40, f(h)); g(1, ascii(s)); };

  var rowY = 0, sheets = 0, pieces = 0, heads = [];
  (runs || []).forEach(function (run) {
    var panels = run.panels || [], x0 = 0, rowH = 0;
    panels.forEach(function (pan, i) {
      sheets++;
      var L = pan.L, W = pan.W, oy = rowY;
      rect("FOGLIO", x0, oy, L, W);
      var fy = function (y, h) { return oy + W - y - h; };
      var lbl = X.sheet.replace("{i}", i + 1).replace("{n}", panels.length).replace("{mat}", ascii(run.mat)).replace("{l}", f(L)).replace("{w}", f(W)).replace("{stock}", pan.stock ? X.stock : "");
      text("CARTIGLIO", x0, oy + W + 40, Math.min(60, Math.max(20, W / 30)), lbl);
      (pan.free || []).forEach(function (z) {
        if (z.x == null || Math.min(z.w, z.h) < minKeep) return;
        rect("RESTI", x0 + z.x, fy(z.y, z.h), z.w, z.h);
      });
      (pan.rects || []).forEach(function (r) {
        pieces++;
        rect("PEZZI", x0 + r.x, fy(r.y, r.h), r.w, r.h);
        var s = opts.label ? opts.label(r) : "", th = Math.min(40, r.h * 0.3, r.w / 6);
        if (s && th >= 8) text("TESTO", x0 + r.x + 8, fy(r.y, r.h) + r.h / 2 - th / 2, th, s);
      });
      var k2 = kerf / 2;
      (pan.cuts || []).forEach(function (c) {
        var v = c.dir === "v";
        if (v) line("TAGLI", [x0 + c.at - k2, fy(c.y, c.h)], [x0 + c.at - k2, fy(c.y, 0)]);
        else line("TAGLI", [x0 + c.x, oy + W - (c.at - k2)], [x0 + c.x + c.w, oy + W - (c.at - k2)]);
      });
      x0 += L + gap; rowH = Math.max(rowH, W);
    });
    if (panels.length) rowY += rowH + gap + 120;
  });
  if (!sheets) return null;
  heads.push("Ebanist " + (opts.ver || "") + " - " + ascii(opts.name ? X.head + ": " + opts.name : X.head), X.note);
  var out = [];
  heads.forEach(function (h) { out.push("999", h); });
  out.push("0", "SECTION", "2", "HEADER", "9", "$ACADVER", "1", "AC1009", "9", "$INSUNITS", "70", "4", "0", "ENDSEC");
  var names = Object.keys(used).sort();
  out.push("0", "SECTION", "2", "TABLES", "0", "TABLE", "2", "LTYPE", "70", "1", "0", "LTYPE", "2", "CONTINUOUS", "70", "0", "3", "Solid line", "72", "65", "73", "0", "40", "0.0", "0", "ENDTAB");
  out.push("0", "TABLE", "2", "LAYER", "70", String(names.length));
  names.forEach(function (n) { out.push("0", "LAYER", "2", n, "70", "0", "62", String(used[n]), "6", "CONTINUOUS"); });
  out.push("0", "ENDTAB", "0", "ENDSEC", "0", "SECTION", "2", "ENTITIES");
  return out.concat(body, ["0", "ENDSEC", "0", "EOF"]).join("\n") + "\n";
}

var API = { EBJobDxf: { build: build, TXT: TXT } };
if (typeof module !== "undefined" && module.exports) module.exports = API.EBJobDxf;
for (var k in API) root[k] = API[k];
})(typeof globalThis !== "undefined" ? globalThis : this);
