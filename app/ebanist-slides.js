/* Ebanist — glisiere și casete Blum: date din catalog, fișă tehnică și desen.
 *
 * SURSA: Blum, „Catalogue and technical manual 2022/2023 (KA-150)", https://publications.blum.com/2022/catalogue/en/
 * Datele vin din ebanist-slides-data.js (generat de tools/blum-slides-build.mjs din tools/blum-slides-data/*.json, transcrise pe pagini).
 * Aceeași regulă ca la balamale (D-114): numai cote cu etichetă sau din tabel; ce nu s-a putut atribui (de ex. ce gaură are fiecare NL pe
 * desenele cu lanțuri de cote) e în `unreadable` și NU se folosește la găurire. Desenul se generează din cote, nu se reproduce.
 *
 *   cd test && node --test slides-blum.test.js
 */
(function (root) {
"use strict";

var SRC = "Blum, Catalogue and technical manual 2022/2023 (KA-150), publications.blum.com/2022/catalogue/en/";
var DATA = root.EBSlidesData || { systems: {} }, SYS = DATA.systems;

/* seriile de glisiere care intră în lista „Glisiere" a aplicației (id catalog = "blums_" + cheie). Preț orientativ, de corectat cu lista furnizorului. */
var RUNNERS = {
  movento_blumotion_s:     { price: 25, base: "blum_movento" },
  movento_tipon_blumotion: { price: 27, base: "blum_movento" },
  movento_tipon:           { price: 24, base: "blum_movento" },
  tandem_locking:          { price: 17, base: "blum_tandem" },
  tandem_hook_peg:         { price: 17, base: "blum_tandem" },
  tandem19_locking:        { price: 17, base: "blum_tandem" },
  tandem19_hook_peg:       { price: 17, base: "blum_tandem" }
};
/* sarcina: {kg:[..]} sau {kg: n} sau text */
function loadText(s, sep) {
  var l = s.load; if (l == null) return ""; var kg = l.kg != null ? l.kg : l;
  if (Array.isArray(kg)) return kg.join(sep) + " kg"; if (typeof kg === "number") return kg + " kg"; return typeof kg === "object" ? "" : String(kg);
}
/* codul-model fără NL: 760H2500S → 760H___S (NL × 10, NL + "1" la hook and peg, sau NL) */
function artPattern(p) {
  var nl = p.nl, a = p.art; if (typeof nl !== "number") return a;
  var cands = [String(nl * 10), String(nl) + "1", String(nl)];
  for (var i = 0; i < cands.length; i++) if (a.indexOf(cands[i]) > 0) return a.replace(cands[i], "___");
  return a;
}
function hwIdOf(key) { return "blums_" + key; }
function keyOfHw(id) { return /^blums_/.test(id || "") ? String(id).slice(6) : null; }
function system(key) { return SYS[key] || null; }
function systemOfHw(id) { var k = keyOfHw(id); return k && SYS[k] ? SYS[k] : null; }
function list(kind) { return Object.keys(SYS).filter(function (k) { return !kind || SYS[k].kind === kind; }).map(function (k) { return SYS[k]; }); }

/* lățimea cu care se strânge un sertar din lemn față de lățimea interioară (SKW = LW − x): din formula de tăiere din catalog */
function widthOff(key) {
  var s = SYS[key]; if (!s) return null;
  var c = s.cutting && s.cutting.constants && s.cutting.constants.widthOff; if (typeof c === "number") return -c;
  var f = ((s.cutting && s.cutting.formulas) || []).filter(function (x) { return /SKW|lățime|latime|width/i.test(x.piece || "") && /LW\s*[-–−]\s*(\d+)/.test(x.expr || ""); })[0];
  if (f) return +f.expr.match(/LW\s*[-–−]\s*(\d+)/)[1];
  return null;
}
/* poziții de fixare pe lateral după NL, numai când catalogul le dă fără echivoc: { NL: [mm de la fața dulapului] } */
function holesByNL(key) {
  var s = SYS[key], d = s && s.drill, out = null; if (!d) return null;
  Object.keys(d).forEach(function (k) {
    var o = d[k]; if (!/^byNL/.test(k) || !o || typeof o !== "object" || Array.isArray(o)) return;
    var ok = Object.keys(o).length && Object.keys(o).every(function (nl) { return /^\d+$/.test(nl) && Array.isArray(o[nl]) && o[nl].length && o[nl].every(function (v) { return typeof v === "number" && isFinite(v); }); });
    if (ok) out = o;
  });
  return out;
}
/* lungimile nominale: din `lengths`, altfel din NL-urile codurilor */
function lengthsOf(s) {
  if (s.lengths && s.lengths.length) return s.lengths.slice();
  var u = {}; (s.parts || []).forEach(function (p) { if (typeof p.nl === "number") u[p.nl] = 1; });
  return Object.keys(u).map(Number).sort(function (a, b) { return a - b; });
}
function nearestNL(s, NL) {
  var L = lengthsOf(s); if (!L.length) return null; var best = L[0];
  L.forEach(function (x) { if (Math.abs(x - NL) < Math.abs(best - NL)) best = x; }); return best;
}

/* articole pentru HWDB.guida: câte unul pe serie (codul concret se compune din NL la comandă) */
/* textul din catalogul Blum în limba cerută: vocabularul e în ebanist-hwtext.js; fără el rămâne textul sursei */
function tx(v, lang) { return root.EBHwText ? root.EBHwText.tx(v, lang) : v == null ? "" : String(v); }
function nameL(s, lang) { return tx(s.name, lang); }
var LNG = ["it", "ro", "en", "fr", "de", "pl", "es"];
function catalogEntries(known) {
  var seen = {}, out = []; (known || []).forEach(function (i) { seen[i] = 1; });
  Object.keys(RUNNERS).forEach(function (k) {
    var s = SYS[k], id = hwIdOf(k); if (!s || seen[id]) return;
    var L = lengthsOf(s), nl = L.length ? "NL " + L[0] + "–" + L[L.length - 1] : "", kg = loadText(s, "/");
    var nm = {}, p0 = (s.parts || [])[0];
    LNG.forEach(function (l) { nm[l] = nameL(s, l) + (kg ? " · " + kg : "") + (nl ? " · " + nl : "") + " (" + tx("pair", l) + ")"; });
    out.push({ id: id, brand: "Blum", n: nm, art: p0 ? artPattern(p0) : "", price: RUNNERS[k].price, chk: 1, slides: k });
  });
  return out;
}

/* ---- text în 7 limbi, numai etichetele fișei ------------------------------------------------------------------------ */
var L = {
  ro: { src: "Sursa", load: "Sarcină", lengths: "Lungimi nominale NL (mm)", cab: "Cote de dulap (cu etichetă în catalog)", cut: "Tăiere (formule din catalog)", drill: "Găurire pe lateral (de la fața dulapului)", front: "față", parts: "Coduri de comandă", tables: "Tabele", notes: "Note", nl: "NL", pick: "pentru NL", noHoles: "Catalogul dă lanțuri de cote, fără poziții pe NL: nu se folosesc la găurire.", piece: "piesă", formula: "formulă", page: "pagina", more: "coduri", kind: { runner: "Glisieră", box: "Casetă metalică", accessory: "Accesorii", drill: "Găurire" } },
  it: { src: "Fonte", load: "Portata", lengths: "Lunghezze nominali NL (mm)", cab: "Quote del mobile (con etichetta nel catalogo)", cut: "Taglio (formule dal catalogo)", drill: "Foratura sul fianco (dal filo anteriore)", front: "fronte", parts: "Codici d'ordine", tables: "Tabelle", notes: "Note", nl: "NL", pick: "per NL", noHoles: "Il catalogo dà catene di quote, senza posizioni per NL: non si usano per forare.", piece: "pezzo", formula: "formula", page: "pagina", more: "codici", kind: { runner: "Guida", box: "Cassetto metallico", accessory: "Accessori", drill: "Foratura" } },
  en: { src: "Source", load: "Load", lengths: "Nominal lengths NL (mm)", cab: "Cabinet dimensions (labelled in the catalogue)", cut: "Cutting (formulas from the catalogue)", drill: "Side drilling (from the cabinet front)", front: "front", parts: "Order information", tables: "Tables", notes: "Notes", nl: "NL", pick: "for NL", noHoles: "The catalogue gives dimension chains, not positions per NL: they are not used for drilling.", piece: "piece", formula: "formula", page: "page", more: "codes", kind: { runner: "Runner", box: "Metal drawer box", accessory: "Accessories", drill: "Drilling" } },
  fr: { src: "Source", load: "Charge", lengths: "Longueurs nominales NL (mm)", cab: "Cotes du meuble (étiquetées dans le catalogue)", cut: "Débit (formules du catalogue)", drill: "Perçage latéral (depuis la façade du meuble)", front: "façade", parts: "Références", tables: "Tableaux", notes: "Notes", nl: "NL", pick: "pour NL", noHoles: "Le catalogue donne des chaînes de cotes, sans positions par NL : elles ne servent pas au perçage.", piece: "pièce", formula: "formule", page: "page", more: "références", kind: { runner: "Coulisse", box: "Tiroir métallique", accessory: "Accessoires", drill: "Perçage" } },
  de: { src: "Quelle", load: "Tragkraft", lengths: "Nennlängen NL (mm)", cab: "Korpusmaße (im Katalog beschriftet)", cut: "Zuschnitt (Formeln aus dem Katalog)", drill: "Seitenbohrung (ab Korpusvorderkante)", front: "Front", parts: "Bestelldaten", tables: "Tabellen", notes: "Hinweise", nl: "NL", pick: "für NL", noHoles: "Der Katalog gibt Maßketten, keine Positionen je NL: Sie werden nicht zum Bohren verwendet.", piece: "Teil", formula: "Formel", page: "Seite", more: "Nummern", kind: { runner: "Auszug", box: "Metallschubkasten", accessory: "Zubehör", drill: "Bohrung" } },
  pl: { src: "Źródło", load: "Nośność", lengths: "Długości nominalne NL (mm)", cab: "Wymiary korpusu (opisane w katalogu)", cut: "Krojenie (wzory z katalogu)", drill: "Wiercenie boku (od frontu korpusu)", front: "front", parts: "Numery zamówieniowe", tables: "Tabele", notes: "Uwagi", nl: "NL", pick: "dla NL", noHoles: "Katalog podaje łańcuchy wymiarów, bez pozycji dla NL: nie służą do wiercenia.", piece: "element", formula: "wzór", page: "strona", more: "numerów", kind: { runner: "Prowadnica", box: "Szuflada metalowa", accessory: "Akcesoria", drill: "Wiercenie" } },
  es: { src: "Fuente", load: "Carga", lengths: "Longitudes nominales NL (mm)", cab: "Cotas del mueble (rotuladas en el catálogo)", cut: "Despiece (fórmulas del catálogo)", drill: "Taladrado lateral (desde el frente del mueble)", front: "frente", parts: "Referencias", tables: "Tablas", notes: "Notas", nl: "NL", pick: "para NL", noHoles: "El catálogo da cadenas de cotas, sin posiciones por NL: no se usan para taladrar.", piece: "pieza", formula: "fórmula", page: "página", more: "referencias", kind: { runner: "Guía", box: "Cajón metálico", accessory: "Accesorios", drill: "Taladrado" } }
};
function tr(lang, k) { return (L[lang] && L[lang][k]) || L.en[k] || k; }
function esc(s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
function cell(v) { return esc(v != null && typeof v === "object" ? JSON.stringify(v) : v); }
function kv(o, lang) { return (root.EBHwText ? root.EBHwText.pairs(o, lang) : Object.keys(o).map(function (k) { return [k, cell(o[k])]; })).map(function (r) { return "<tr><th>" + esc(r[0]) + "</th><td>" + esc(r[1]) + "</td></tr>"; }).join(""); }

/* desen: lateralul văzut din lateral, fața dulapului la stânga; găurile pe un rând, cotate de la față */
function svgSide(pos, NL, lang) {
  var k = 0.9, S = function (v) { return Math.round(v * k * 10) / 10; }, len = NL + 20, w = S(len), h = 70;
  var out = '<svg class="hs-svg" viewBox="-20 -30 ' + (w + 60) + " " + (h + 70) + '" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="' + esc(tr(lang, "drill")) + '">' +
    '<style>.hs-svg text{font:10px sans-serif;fill:currentColor}.hs-svg .p{fill:none;stroke:currentColor;stroke-width:1.2}.hs-svg .d{stroke:currentColor;stroke-width:.6;fill:none}</style>' +
    '<rect class="p" x="0" y="0" width="' + w + '" height="' + h + '"/><text x="2" y="-8">' + esc(tr(lang, "front")) + "</text><text x=\"" + w + '" y="-8" text-anchor="end">NL ' + NL + "</text>";
  pos.forEach(function (x, i) {
    out += '<circle class="p" cx="' + S(x) + '" cy="' + (h / 2) + '" r="' + S(2.5) + '"/><path class="d" d="M' + S(x) + " " + (h / 2 + 6) + " V" + (h + 8 + (i % 2) * 12) + '"/><text x="' + S(x) + '" y="' + (h + 20 + (i % 2) * 12) + '" text-anchor="middle">' + x + "</text>";
  });
  return out + "</svg>";
}
/* tabelele care se pot citi: au coloane sau rânduri cu nume. Listele de numere fără etichetă și trimiterile la alte câmpuri nu se arată. */
function tableGeneric(t, lang) {
  var cols = t.cols || [], rows = t.rows || {}, T = function (v) { return Array.isArray(v) ? v.join(" / ") : typeof v === "string" ? tx(v, lang) : v; };
  if (!Object.keys(rows).length) return "";
  var cells = function (r) { return Array.isArray(r) ? r : (r && typeof r === "object" ? (cols.length ? cols.map(function (c) { return r[c]; }) : Object.keys(r).map(function (k) { return k + ": " + r[k]; })) : (r == null ? [] : [r])); };
  if (rows.template || (cols.length && !Array.isArray(rows) && cells(rows[Object.keys(rows)[0]]).length < 1)) return "";
  var lead = cols.length && cells(rows[Object.keys(rows)[0]]).length === cols.length - 1;   // prima coloană e chiar numele rândului (NL)
  return '<table class="hs-t"><caption>' + esc(tx(String(t.title || "").replace(/ \(page \d+\)/, ""), lang)) + (t.page ? " (p. " + esc(t.page) + ")" : "") + "</caption>" +
    (cols.length ? "<tr>" + (lead ? "" : "<th>" + esc(tx(t.rowLabel || "", lang)) + "</th>") + cols.map(function (c) { return "<th>" + esc(tx(c, lang)) + "</th>"; }).join("") + "</tr>" : "") +
    (Array.isArray(rows) ? rows.map(function (r) { return "<tr>" + cells(r).map(function (v) { return "<td>" + esc(T(v)) + "</td>"; }).join("") + "</tr>"; }).join("")
      : Object.keys(rows).map(function (r) { return "<tr><th>" + esc(r) + "</th>" + cells(rows[r]).map(function (v) { return "<td>" + esc(T(v)) + "</td>"; }).join("") + "</tr>"; }).join("")) + "</table>";
}
/* piesele de tăiat: numele tradus, formula rămâne cea din catalog; fără formulă nu e rând de tăiere */
function formulaRow(f, lang) {
  var bits = ["expr", "width", "length", "height", "tol"].filter(function (k) { return f[k] != null; }).map(function (k) { return (k === "expr" || k === "tol" ? "" : tx(k, lang) + ": ") + tx(f[k], lang); }), nm = tx(String(f.piece).replace(/_/g, " "), lang);
  return bits.length && nm ? "<tr><td>" + esc(nm) + "</td><td>" + esc(bits.join(" · ")) + "</td><td>" + esc(f.page != null ? f.page : "") + "</td></tr>" : "";
}

/* fișa unui sistem (cheie, sau id-ul articolului din catalogul aplicației); `NL` alege rândul de găuri; null dacă nu există date */
function sheetHtml(ref, opts) {
  opts = opts || {}; var lang = opts.lang || "en", s = typeof ref === "string" ? (SYS[ref] || systemOfHw(ref)) : ref; if (!s) return null;
  var kg = loadText(s, " / ");
  var h = '<div class="hs"><h4>' + esc(nameL(s, lang)) + '</h4><p class="mini">' + esc(tr(lang, "kind")[s.kind] || s.kind) + (kg ? " · " + esc(tr(lang, "load")) + " " + esc(kg) : "") +
    (s.extension ? " · " + esc(tx(s.extension + " extension", lang)) : "") + " · " + esc(tr(lang, "src")) + ": " + esc(SRC) + ", " + esc(tr(lang, "page")) + " " + esc((s.pages || []).length > 3 ? s.pages[0] + "–" + s.pages[s.pages.length - 1] : (s.pages || []).join(", ")) +
    (s.webCode || s.webcode ? " · web " + esc(s.webCode || s.webcode) : "") + "</p>";
  var LN = lengthsOf(s); if (LN.length) h += "<p class=\"mini\"><b>" + esc(tr(lang, "lengths")) + ":</b> " + esc(LN.join(" · ")) + "</p>";
  var byNL = holesByNL(s.key);
  if (byNL) {
    var NL = opts.NL != null ? nearestNL(s, opts.NL) : nearestNL(s, 450), row = byNL[String(NL)] || byNL[NL], front = s.drill && Array.isArray(s.drill.front) ? s.drill.front : [37];
    if (row) h += '<h5>' + esc(tr(lang, "drill")) + " " + esc(tr(lang, "pick")) + " " + NL + '</h5><div class="hs-draw">' + svgSide(front.filter(function (x) { return x <= 40; }).concat(row).filter(function (v, i, a) { return a.indexOf(v) === i; }), NL, lang) + "</div>";
  } else if (s.drill) h += '<p class="mini">' + esc(tr(lang, "noHoles")) + "</p>";
  var cab = s.cabinet && s.cabinet.labeled ? kv(s.cabinet.labeled, lang) : ""; if (cab) h += "<h5>" + esc(tr(lang, "cab")) + '</h5><table class="hs-t">' + cab + "</table>";
  var fm = (s.cutting && s.cutting.formulas) || [];
  if (fm.length) h += "<h5>" + esc(tr(lang, "cut")) + '</h5><table class="hs-t"><tr><th>' + esc(tr(lang, "piece")) + "</th><th>" + esc(tr(lang, "formula")) + "</th><th>" + esc(tr(lang, "page")) + "</th></tr>" + fm.map(function (f) { return formulaRow(f, lang); }).join("") + "</table>";
  /* `cutting.constants` (aceleași formule, ca numere pentru calcul) și `unreadable` (ce nu s-a citit din catalog) rămân în date */
  var dm = kv(s.dims || {}, lang); if (dm) h += '<table class="hs-t">' + dm + "</table>";
  var tb = (Array.isArray(s.tables) ? s.tables : []).map(function (t) { return tableGeneric(t, lang); }).join(""); if (tb) h += "<h5>" + esc(tr(lang, "tables")) + "</h5>" + tb;
  var parts = s.parts || [];
  if (parts.length) {
    var cols = ["art", "nl", "load", "fn", "side", "part", "colour", "height"].filter(function (c) { return parts.some(function (p) { return p[c] != null && p[c] !== "unread" && !(Array.isArray(p[c]) && !p[c].length); }); });
    var rows = parts.map(function (p) { return "<tr>" + cols.map(function (c) { return "<td>" + esc(Array.isArray(p[c]) && typeof p[c][0] !== "object" ? p[c].join("/") : c === "height" && p[c] === "unread" ? "" : typeof p[c] === "string" && c !== "art" ? tx(p[c], lang) : p[c] && typeof p[c] === "object" ? (root.EBHwText ? root.EBHwText.valText(p[c], lang) : JSON.stringify(p[c])) : p[c]) + "</td>"; }).join("") + "</tr>"; }).join("");
    h += "<h5>" + esc(tr(lang, "parts")) + "</h5>" + (parts.length > 40 ? "<details><summary>" + parts.length + " " + esc(tr(lang, "more")) + '</summary><table class="hs-t">' + rows + "</table></details>" : '<table class="hs-t">' + rows + "</table>");
  }
  (s.notes || []).map(function (n) { return typeof n === "string" ? tx(n, lang) : ""; }).filter(function (n, i, a) { return n && a.indexOf(n) === i; }).forEach(function (n) { h += '<p class="mini">• ' + esc(n) + "</p>"; });
  return h + "</div>";
}

var API = { SRC: SRC, SYSTEMS: SYS, RUNNERS: RUNNERS, hwIdOf: hwIdOf, keyOfHw: keyOfHw, system: system, systemOfHw: systemOfHw, list: list, widthOff: widthOff, holesByNL: holesByNL, lengthsOf: lengthsOf, nearestNL: nearestNL, catalogEntries: catalogEntries, nameL: nameL, sheetHtml: sheetHtml };
if (typeof module !== "undefined" && module.exports) module.exports = API;
root.EBSlides = API;

})(typeof globalThis !== "undefined" ? globalThis : this);
