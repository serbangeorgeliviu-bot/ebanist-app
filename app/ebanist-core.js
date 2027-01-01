/* Ebanist — nucleo geometrico condiviso.
 *
 * Una distinta e andata a debitare con cote sbagliate. Non per un errore di
 * conto: perche le cote derivate di un corpo si calcolavano in undici punti
 * diversi del codice, ognuno con le sue costanti scritte a mano. Bastava che
 * uno non sapesse che lo schienale era da 19 e non da 18.
 *
 * Qui c'e UNA funzione. Tutte le tipologie a cassa passano di qui. Chi ha
 * bisogno di una cota derivata la chiede, non se la ricalcola.
 *
 * Regole, non negoziabili:
 *   - millimetri, sempre e solo `number`;
 *   - funzione PURA: stesse entrate, stesse uscite, nessuna lettura di stato
 *     globale, nessun effetto laterale;
 *   - nessun valore implicito NASCOSTO: i predefiniti stanno fuori, in
 *     CARCASS_DEFAULTS, e il chiamante li fonde e li vede;
 *   - precisione piena dentro, arrotondamento a 1 mm UNA VOLTA SOLA in uscita.
 *     Mai arrotondamenti in catena.
 *
 * Gira uguale nel browser (<script src>) e in Node (require): in fondo al file
 * c'e la coda che lo pubblica nei due mondi.
 */
(function (root) {
"use strict";

/* La versione del motore viaggia col progetto. Un progetto calcolato col
   motore vecchio NON si ricalcola da solo: l'utente puo avere gia debitato. */
var CORE_REV = "5.222.0";
var GEOM_VERSION = 7; /* GEOM_VERSION-MARKER — il verificatore di aggiornamenti
   legge questa riga dal file sul server. Se il numero e piu alto di quello
   caricato qui, il motore locale e vecchio e l'esportazione si blocca: una
   distinta calcolata da un motore superato e esattamente il guasto che questo
   rilascio ripara. Non cambiare la forma della riga senza cambiare il regex. */

/* Predefiniti di progetto. Stanno QUI, visibili, non dentro la funzione.
   Sono i valori della Rev. C Jacquin, quelli verificati in produzione. */
var CARCASS_DEFAULTS = {
  backMode: "incassato",   // 'incassato' | 'applicato' | 'in_cava'
  /* La luce che resta a vista accanto all'anta. E' QUESTA la costante di
     mestiere, non la sovrapposizione: `overlay = t_fianco - reveal`. Scritta
     al contrario (overlay fisso a 16) un corpo in pannello da 16 dava reveal
     zero e uno da 12 lo dava NEGATIVO — ante piu larghe del corpo. */
  reveal: 3,
  overlay: null,           // null = ricavata dal fianco: t_fianco - reveal
  gap_ante: 4,             // rost fra due ante
  gap_sup: 3,              // gioco in alto
  gap_inf: 3,              // gioco in basso
  setback_ripiano: 20,     // arretramento del ripiano dal filo anteriore
  clearance_ripiano: 2,    // gioco totale in larghezza del ripiano
  edge_offset: 100,        // prima e ultima cerniera, dai capi dell'anta
  nut_d: 8,                // profondita della cava per lo schienale sottile
  nut_off: 10,             // arretramento della cava dal filo posteriore
  setback_zoccolo: 50,     // arretramento dello zoccolo dal filo anteriore
  foratura_prof: 12.5,     // tazza cerniera: profondita
  foratura_dist_cant: 5,   // tazza cerniera: distanza dal cant. UNA cota, non "3-6"
  top: "plin",             // tavanul: 'plin' | 'traverse' (fata + spate) | 'none'
  top_rail_W: 100,         // latimea unei traverse de tavan (D-72), mm
  /* GOLA (U.7, D-75): profil din aluminiu in loc de maner. Cotele sunt ale
     profilului ales, NU de catalog verificat: se iau de pe profilul cumparat si
     se scriu in formular. `gola_h` = cat acopera profilul L in sus (inlocuieste
     jocul de sus al frontalelor); `gola_c` = rostul dintre doua frontale unde
     sta profilul C; `gola_depth` = cat intra profilul C in lateral (decupare). */
  gola_h: 40,
  gola_c: 60,
  gola_depth: 20
};
/* Cum se inchide sus un corp (D-72). `plin` = un pannello (il cielo di
   sempre); `traverse` = due traverse, davanti e dietro, dello stesso
   materiale e della stessa grossezza del cielo (sotto un lavello, sotto una
   piastra); `none` = nessun cielo, i fianchi finiscono liberi. */
var TOP_MODES = ["plin", "traverse", "none"];
/* La grossezza di quello che chiude il corpo in alto: 0 senza cielo. UN
   posto solo: la usano la luce interna, lo schienale in cava, la chiusura e
   le cote assolute. Un G senza `top` (distinta vecchia) e un cielo pieno. */
function topSp(G) {
  var inp = G && G.in || {};
  var sp = (G && G.sp) || (inp.sp) || {};
  if (G && G.sp_top != null) return +G.sp_top;
  return inp.top === "none" ? 0 : (+sp.cielo || +(G && G.sp_cielo) || 0);
}

/* Formato della lastra: serve ad A10 (un pezzo piu grande della lastra non e
   un pezzo, e un errore che si scopre in segheria). */
var PANEL_DEFAULTS = { panelL: 2800, panelW: 2070, decor_directional: false };

/* --- I RUOLI ------------------------------------------------------------
 * Il `role` di un pezzo e l'unico modo che ha il controllo di chiusura
 * (Fase 2) di sapere che cosa sta rimontando. Il NOME del pezzo non serve:
 * "Ripiano mobile sez.2" e "Ripiano fisso" sono lo stesso ruolo, e il nome
 * cambia con la lingua. Il ruolo no.
 */
var ROLES = ["fianco", "fianco_sx", "fianco_dx", "base", "cielo", "base_cielo", "traversa_cielo",
             "schienale", "ripiano", "frontale", "cassetto_fianco", "cassetto_fondo",
             "cassetto_frontale", "divisorio", "zoccolo", "traversa", "blat", "accessorio",
             "traversa_spate", "filler", "raft_tast", "raft_sub", "somiera_lat", "somiera_cap", "somiera_pan", "cutie_front", "cutie_lat", "cutie_fond", "pannello_anta", "portabottiglie_o", "portabottiglie_v"];

/* Perche esiste `fianco` accanto a `fianco_sx`/`fianco_dx`, e `base_cielo`
   accanto a `base`/`cielo`: una RIGA di distinta non e un pezzo, e un
   pezzo per `pz` volte. Il falegname taglia "Fianco — 2 pz", non due righe
   da uno; spezzarle per far tornare un'enumerazione cambierebbe il foglio
   che va in segheria. Il ruolo di riga porta il paio, e `pz` dice quanti
   sono: chi rimonta il gabarito legge tutti e due. */

/* Quale dimensione del pezzo corre lungo quale asse del corpo.
 *   lung = la prima cota in distinta, larg = la seconda, sp = la grossezza.
 *   "L" = larghezza del corpo, "H" = altezza, "P" = profondita.
 * Senza questa tabella il bounding box del corpo assemblato non si puo
 * ricomporre: 2078x398 e un fianco o un'anta a seconda di dove sta.
 */
var ROLE_AXES = {
  fianco:            { lung: "H", larg: "P", sp: "L" },
  base_cielo:        { lung: "L", larg: "P", sp: "H" },
  fianco_sx:         { lung: "H", larg: "P", sp: "L" },
  fianco_dx:         { lung: "H", larg: "P", sp: "L" },
  base:              { lung: "L", larg: "P", sp: "H" },
  cielo:             { lung: "L", larg: "P", sp: "H" },
  traversa_cielo:    { lung: "L", larg: "P", sp: "H" },
  blat:              { lung: "L", larg: "P", sp: "H" },
  schienale:         { lung: "L", larg: "H", sp: "P" },
  pannello_anta:     { lung: "H", larg: "L", sp: "P" },   /* panoul ușii cu ramă (D-210): din materialul spatelui */
  ripiano:           { lung: "L", larg: "P", sp: "H" },
  portabottiglie_o:  { lung: "L", larg: "P", sp: "H" },   /* portsticlă (D-257): separator orizontal */
  portabottiglie_v:  { lung: "H", larg: "P", sp: "L" },   /* portsticlă: despărțitor vertical între celule */
  lamela:            { lung: "H", larg: "L", sp: "P" },
  rama_montant:      { lung: "H", larg: "L", sp: "P" },   /* boiserie: montant vertical al ramei */
  rama_traversa:     { lung: "L", larg: "H", sp: "P" },
  rama_camp:         { lung: "H", larg: "L", sp: "P" },
  contur:            { lung: "H", larg: "L", sp: "P" },   /* piesă cu contur liber: în plan vertical; la cele culcate rândul își poartă axis_mapping */   /* boiserie: panou încastrat în ramă */   /* boiserie: traversă orizontală între montanți */   /* lambriu: lamelă verticală; la cele orizontale rândul își poartă propriul axis_mapping */
  frontale:          { lung: "H", larg: "L", sp: "P" },
  divisorio:         { lung: "H", larg: "P", sp: "L" },
  zoccolo:           { lung: "L", larg: "H", sp: "P" },
  traversa:          { lung: "L", larg: "H", sp: "P" },
  traversa_spate:    { lung: "L", larg: "H", sp: "P" },   /* rinforzo în spate, între laterale/despărțitoare (D-103) */
  raft_tast:         { lung: "L", larg: "P", sp: "H" },
  raft_sub:          { lung: "L", larg: "P", sp: "H" },
  somiera_lat:       { lung: "P", larg: "H", sp: "L" },   /* somiera ridicabilă a patului (D-126): longeron, traversă de capăt și panou */
  somiera_cap:       { lung: "L", larg: "H", sp: "P" },
  somiera_pan:       { lung: "L", larg: "P", sp: "H" },   /* raftul fix de sub blatul biroului (D-124) */
  cutie_front:       { lung: "P", larg: "H", sp: "L" },   /* scatola sotto il letto (D-120): frontale/retro, spessore pe x */
  cutie_lat:         { lung: "L", larg: "H", sp: "P" },
  cutie_fond:        { lung: "L", larg: "P", sp: "H" },   /* raftul culisant pentru tastatură (D-118): panou orizontal sub blat */
  filler:            { lung: "H", larg: "L", sp: "P" },   /* fâșie în planul frontului; cea de sus își poartă propriul axis_mapping */
  cassetto_fianco:   { lung: "P", larg: "H", sp: "L" },
  cassetto_fondo:    { lung: "L", larg: "P", sp: "H" },
  cassetto_frontale: { lung: "H", larg: "L", sp: "P" },
  accessorio:        null   /* un'asta o un piedino non e un pannello del corpo */
};
function axesFor(role) { return ROLE_AXES[role] || null; }

/* --- le guide ------------------------------------------------------------
 * `rezerva_glisiera` NON e una costante. E' quanto la guida SCELTA si mangia
 * in fondo al vano, e cambia da modello a modello: 12 mm su TANDEM/LEGRABOX,
 * 10 su una guida a sfere, 12,5 su una a rulli. Scritta a mano una volta
 * sola valeva per una guida sola.
 *
 *   rear    = riserva in PROFONDITA, dietro la cassa del cassetto
 *   ded_lat = quanto si stringe la cassa in LARGHEZZA, TOTALE (due lati)
 *   sotto   = guida sotto-montata: la deduzione dà la larghezza INTERNA della
 *             cassa (SKW = LW − 42 / − 49, Blum KA-150 p. 419), non quella
 *             esterna. Sulle guide laterali (sfere, rulli) è l'esterna.
 *   maxSide = spessore massimo del fianco del cassetto (KA-150: TANDEM 11–16 e MOVENTO 16, TANDEM 19 mm 17–19)
 *
 * Gli id sono gli stessi del catalogo ferramenta dell'app (HWDB.guida): una
 * tabella sola, due file che la leggono.
 */
var SLIDE_CATALOG = {
  blum_tandem:  { brand: "Blum",   rear: 12,   ded_lat: 42, sotto: 1, maxSide: 16 },
  blum_movento: { brand: "Blum",   rear: 12,   ded_lat: 42, sotto: 1, maxSide: 16 },
  blum_230m:    { brand: "Blum",   rear: 12.5, ded_lat: 25 },
  haf_ball:     { brand: "Hafele", rear: 10,   ded_lat: 26 },
  /* seriile Blum din catalogul 2022/23 (ebanist-slides.js; ded_lat = x din SKW = LW − x, verificat de slides-blum.test.js pe catalog):
     MOVENTO și TANDEM 11–16 mm: 42; TANDEM 19 mm: 49. Rezerva din spate rămâne cea de la TANDEM/MOVENTO (12). */
  blums_movento_blumotion_s:     { brand: "Blum", rear: 12, ded_lat: 42, sotto: 1, maxSide: 16 },
  blums_movento_tipon_blumotion: { brand: "Blum", rear: 12, ded_lat: 42, sotto: 1, maxSide: 16 },
  blums_movento_tipon:           { brand: "Blum", rear: 12, ded_lat: 42, sotto: 1, maxSide: 16 },
  blums_tandem_locking:          { brand: "Blum", rear: 12, ded_lat: 42, sotto: 1, maxSide: 16 },
  blums_tandem_hook_peg:         { brand: "Blum", rear: 12, ded_lat: 42, sotto: 1, maxSide: 16 },
  blums_tandem19_locking:        { brand: "Blum", rear: 12, ded_lat: 49, sotto: 1, maxSide: 19 },
  blums_tandem19_hook_peg:       { brand: "Blum", rear: 12, ded_lat: 49, sotto: 1, maxSide: 19 },
  /* Matrix Box P: catalogo Häfele DGH-M 2021, MB 9.8–9.9 — profondita minima
     del vano NL + 3, fondo largo luce interna − 62 (31 mm per lato) */
  haf_matrix:   { brand: "Hafele", rear: 3,    ded_lat: 62 },
  nessuno:      { brand: "-",      rear: 0,    ded_lat: 0 }
};
function slideById(id) { return SLIDE_CATALOG[id] || SLIDE_CATALOG.blum_tandem; }

/* backMode (come lo scrive il progetto) -> tip_schienale (come lo chiede la
   specifica). Una parola sola per costruzione, non due. */
var BACK_KIND = { incassato: "incassato", applicato: "applicato", in_cava: "scanalato" };

/* --- utensili ------------------------------------------------------------ */

/* Arrotondamento UNICO, in uscita. `null` resta `null`: una cota che non
   esiste (l'anta di un corpo senza ante) non e zero, e assente. */
function mm(v) { return v == null ? null : Math.round(v); }

function num(p, k) {
  var v = p[k];
  if (typeof v !== "number" || !isFinite(v))
    throw new Error("deriveCarcass: `" + k + "` deve essere un numero finito in mm, ricevuto " + JSON.stringify(v));
  return v;
}

/* Quante cerniere porta un'anta, dalla sua altezza. Questa scala stava
   scritta in TRE punti diversi dell'app — la distinta, il conteggio della
   ferramenta e la scheda di montaggio — e i tre non erano d'accordo fra loro.
   Adesso e una sola, e le tre la chiamano. */
/* Keku (prindere filler): un set la ~500 mm, minimum 3 pe filler; primul și ultimul la `edge` de capete.
   Cotele sunt ale atelierului, nevalidate pe un set real. O singură sursă pentru deviz, fișa de montaj și găurire. */
var KEKU = { step: 500, min: 3, edge: 150, hole_dia: 2, hole_depth: 10, hole_pitch: 32, front: 37, plate_len: 48, verificat: false };
function kekuN(L) { return Math.max(KEKU.min, Math.ceil(L / KEKU.step)); }
function kekuPos(L) { var n = kekuN(L), a = Math.min(KEKU.edge, L / 2), st = n > 1 ? (L - 2 * a) / (n - 1) : 0, o = [];
  for (var i = 0; i < n; i++) o.push(Math.round(a + i * st)); return o; }
function hingeCount(anta_H) {
  if (!(anta_H > 0)) return 0;
  return anta_H < 900 ? 2 : anta_H < 1600 ? 3 : anta_H < 2000 ? 4 : 5;
}

/* D-307 — balamalele alese de om. Pe corp: `hngN` (câte), `hngTop` / `hngBot` (prima cupă de la marginea de sus / de jos a ușii), `hngYs` (înălțimile exacte,
   de la marginea de JOS a ușii; au prioritate). Pe o ușă cu cote absolute: `fronts[].hgs`, în cotele corpului; ajunge aici ca `hgs`, de la marginea ei de jos.
   O singură funcție pentru găurire, fișa de montaj, etichetă și numărătoare. Cupa Ø35 cere 40 mm până la margini și 80 mm între cupe: ce nu are loc NU se
   mută pe ascuns, rămân pozițiile automate și se spune (`bad`). Câmpuri goale = exact pozițiile de dinainte. */
var HNG = { sep: 80, edge: 40, max: 8 };
function hingeOpt(cfg, hgs) {
  var c = cfg || {}, L = Array.isArray(hgs) && hgs.length ? hgs : Array.isArray(c.hngYs) && c.hngYs.length ? c.hngYs : null;
  if (!L && !(+c.hngN > 0) && !(+c.hngTop > 0) && !(+c.hngBot > 0)) return null;
  return { ys: L, n: +c.hngN || 0, top: +c.hngTop || 0, bot: +c.hngBot || 0 };
}
function hingeLayout(h, nAuto, edge, opt) {
  var auto = positionsHinges(h, nAuto, edge), out = { ys: auto, n: nAuto, custom: false, bad: false }, ys, i;
  if (!opt || !(h > 0) || !(nAuto > 0)) return out;
  if (opt.ys) ys = opt.ys.map(function (v) { return Math.round(+v * 10) / 10; }).sort(function (x, y) { return x - y; });
  else {
    var n = opt.n > 0 ? Math.round(opt.n) : nAuto;
    if (!(opt.top > 0) && !(opt.bot > 0)) ys = positionsHinges(h, n, edge);
    else { var b = opt.bot > 0 ? opt.bot : edge, t = h - (opt.top > 0 ? opt.top : edge); ys = [];
      for (i = 0; i < n; i++) ys.push(Math.round((n > 1 ? b + (t - b) * i / (n - 1) : b) * 10) / 10); }
    if (ys.length < n) ys = [];
  }
  var ok = ys.length > 1 && ys.length <= HNG.max && ys.every(function (y, k) { return y >= HNG.edge && y <= h - HNG.edge && (!k || y - ys[k - 1] >= HNG.sep); });
  if (!ok) { out.bad = true; return out; }
  return { ys: ys, n: ys.length, custom: true, bad: false };
}

/* Posizioni delle tazze delle cerniere, dal bordo INFERIORE dell'anta.
   La prima e l'ultima a `edge_offset` dai capi, le altre distribuite
   uniformemente in mezzo. Arrotondate al mm intero. */
function positionsHinges(anta_H, n, edge_offset) {
  n = Math.max(0, Math.round(n || 0));
  if (!n || !(anta_H > 0)) return [];
  if (n === 1) return [Math.round(anta_H / 2)];
  var span = anta_H - 2 * edge_offset;
  /* Fra due tazze (Ø35) ci vuole spazio: sotto MIN_SEP fra prima e ultima le
     tazze si sovrappongono (anta di 209 con arretramento 100 = 9 mm fra le due).
     Si avvicinano ai capi (non meno di 40 mm); se nemmeno cosi stanno, una sola. */
  var MIN_SEP = 80, MIN_OFF = 40;
  if (span > 0 && span < MIN_SEP) {
    edge_offset = Math.max(MIN_OFF, (anta_H - MIN_SEP) / 2);
    span = anta_H - 2 * edge_offset;
    if (span < MIN_SEP) return [Math.round(anta_H / 2)];
  }
  /* Anta troppo corta per l'arretramento chiesto: si stringe invece di
     produrre cote negative o cerniere fuori dall'anta. */
  if (span <= 0) {
    var off = Math.max(0, anta_H / 4);
    span = anta_H - 2 * off;
    edge_offset = off;
  }
  var out = [];
  for (var i = 0; i < n; i++) out.push(Math.round(edge_offset + span * i / (n - 1)));
  return out;
}

/* --- le grossezze, una per ruolo ------------------------------------------
 * UNA grossezza per corpo era la seconda causa radice: il fianco da 19, il
 * cielo da 25 e il fondo da 3 finivano tutti e tre nello stesso numero.
 *
 * Il chiamante passa `sp: { fianco, base, cielo, schienale, ripiano,
 * frontale, zoccolo, divisorio }`. Quello che non c'e EREDITA dalla
 * struttura — `sp.fianco`, o il vecchio `t_fianco`. Quello che non ha
 * nemmeno quello e un errore, non un 18 silenzioso.
 */
var SP_ROLES = ["fianco", "base", "cielo", "schienale", "ripiano",
                "frontale", "zoccolo", "divisorio"];

function readThickness(p) {
  var sp = p.sp || {};
  /* la grossezza di struttura: `sp.fianco`, o il vecchio nome piatto */
  var base = (typeof sp.fianco === "number") ? sp.fianco
           : (typeof p.t_fianco === "number") ? p.t_fianco : null;
  /* lo schienale ha il suo nome piatto storico, e non eredita dalla
     struttura: un fondo in HDF da 3 non e mai spesso come un fianco. */
  var back = (typeof sp.schienale === "number") ? sp.schienale
           : (typeof p.t_back === "number") ? p.t_back : null;
  var out = {}, i, r, v;
  for (i = 0; i < SP_ROLES.length; i++) {
    r = SP_ROLES[i];
    v = (typeof sp[r] === "number") ? sp[r] : (r === "schienale" ? back : base);
    if (typeof v !== "number" || !isFinite(v))
      throw new Error("deriveCarcass: manca la grossezza del ruolo `" + r +
        "` e non c'e una grossezza di struttura da cui ereditarla. " +
        "Assegna un materiale: NON esiste un valore predefinito.");
    if (r !== "schienale" && !(v > 0))
      throw new Error("deriveCarcass: la grossezza del ruolo `" + r + "` deve essere > 0, ricevuto " + v);
    out[r] = v;
  }
  return out;
}

/* --- TAVAN ÎNCLINAT (D-86) ---------------------------------------------------
   `topProfile` = {axis, h0, h1}: tavanul urmează o dreaptă între două înălțimi, de la
   pardoseală, la fața DE SUS a tavanului. `axis:"x"` = panta pe lățime (h0 la lateralul
   stâng, h1 la cel drept); `axis:"z"` = panta pe adâncime (h0 în față, h1 în spate).
   Limitele sunt DATE, nu cod. `tol` = jumătate de milimetru (plus 0,05 pentru poziția rotunjită la 0,1):
   rândurile distinctei sunt întregi, iar lanțurile care trec prin tavanul înclinat conțin t/cos θ,
   care nu e întreg. */
var TOPPROFILE = { min_diff: 20, max_deg: 60, min_int: 150, tol: 0.5 };

/* Înălțimea feței de sus a tavanului în punctul (x, z) al corpului: x de la fața exterioară
   stângă, z de la spate (fața din față e z = D). Fără pantă, nu există: întoarce null. */
function topLineY(G, x, z) {
  var S = G && G.slope;
  if (!S) return null;
  if (S.axis === "x") return S.h0 + (S.h1 - S.h0) * (x - G.sp_fianco) / S.run;
  return S.h0 + (S.h1 - S.h0) * (G.in.D - z) / S.run;
}
/* Înălțimea ușii (anta_H) pentru un deschis între x0 și x1 la planul din față: tavanul înclinat o
   limitează la punctul cel mai jos al deschiderii (x0 = x1 dă înălțimea într-un punct, pentru ușa trapezoidală).
   UN loc pentru formula (D-37). */
function frontHeightAt(G, x0, x1) {
  var S = G && G.slope;
  if (!S) return G.anta_H;
  /* ușa acoperă și grosimea laterală (overlay): linia tavanului nu continuă dincolo de colțurile de sus interioare,
     acolo laterala se oprește la înălțimea ei plană */
  var lo = G.sp_fianco, hi = G.in.W - G.sp_fianco;
  var cl = function (x) { return Math.min(hi, Math.max(lo, x)); };
  var top = S.axis === "x" ? Math.min(topLineY(G, cl(x0), G.in.D), topLineY(G, cl(x1), G.in.D)) : S.h0;
  return G.anta_H + (top - S.H_lo);
}

/* --- la funzione ---------------------------------------------------------- */

function deriveCarcass(params) {
  var p = params || {};

  /* entrate, tutte esplicite */
  var W = num(p, "W"), H = num(p, "H"), D = num(p, "D");
  /* le grossezze arrivano PER RUOLO. `t_fianco` e `t_back` restano i nomi
     della struttura e dello schienale: sono quelli che scrivono le regole
     e i progetti gia salvati. */
  var SP = readThickness(p);
  var t_fianco = SP.fianco;
  /* t_back NON e una costante: e la grossezza del materiale assegnato allo
     schienale. Se lo schienale e truciolare 19, t_back vale 19. */
  var t_back = SP.schienale;
  var backMode = p.backMode;
  if (backMode !== "incassato" && backMode !== "applicato" && backMode !== "in_cava")
    throw new Error("deriveCarcass: `backMode` deve essere 'incassato', 'applicato' o 'in_cava', ricevuto " + JSON.stringify(backMode));
  var h_zoccolo = num(p, "h_zoccolo");
  var n_ante = Math.max(0, Math.round(num(p, "n_ante")));
  /* la sovrapposizione si puo dichiarare; se non lo e, la si ricava dalla
     luce a vista, che e la cota che il falegname tiene fissa */
  var overlay = (p.overlay == null) ? (t_fianco - num(p, "reveal")) : num(p, "overlay");
  var gap_ante = num(p, "gap_ante");
  var gap_sup = num(p, "gap_sup");
  var gap_inf = num(p, "gap_inf");
  var setback_ripiano = num(p, "setback_ripiano");
  var clearance_ripiano = num(p, "clearance_ripiano");
  /* n_cerniere = 0 vuol dire "decidila tu dall'altezza": e l'unico valore
     dedotto, e il numero scelto torna in uscita, cosi la scheda lo stampa. */
  var n_cerniere = Math.max(0, Math.round(num(p, "n_cerniere")));
  var piedini = Math.max(0, Math.round(num(p, "piedini")));
  var h_picior = num(p, "h_picior");
  var edge_offset = num(p, "edge_offset");
  var nut_d = num(p, "nut_d"), nut_off = num(p, "nut_off");
  var setback_zoccolo = p.setback_zoccolo == null ? 50 : num(p, "setback_zoccolo");
  /* i tramezzi entrano qui perche la larghezza di una sezione — e quindi
     quella di un cassetto — si ricava da loro. Calcolata fuori, in quattro
     posti diversi, era gia quattro volte l'occasione di sbagliarla. */
  var n_divisorio = Math.max(0, Math.round(p.n_divisorio == null ? 0 : num(p, "n_divisorio")));
  /* il modello di guida SCELTO, non una costante: `rezerva_glisiera` esce
     da lui. `glisiera: null` vuol dire "nessun cassetto" e da riserva 0. */
  var glisieraId = p.glisiera == null ? null : String(p.glisiera);
  var GL = glisieraId ? slideById(glisieraId) : SLIDE_CATALOG.nessuno;
  var cassetto_interno = !!p.cassetto_interno;
  var inset_cassetto = p.inset_cassetto == null ? 0 : num(p, "inset_cassetto");
  var foratura_prof = num(p, "foratura_prof");
  var foratura_dist_cant = num(p, "foratura_dist_cant");
  /* il tavan (D-72): senza `top` e il cielo pieno di sempre */
  var top = p.top == null ? "plin" : String(p.top);
  if (TOP_MODES.indexOf(top) < 0)
    throw new Error("deriveCarcass: `top` trebuie să fie 'plin', 'traverse' sau 'none', primit " + JSON.stringify(p.top));
  var top_rail_W = top === "traverse" ? num(p, "top_rail_W") : 0;
  /* gola (D-75): profilul L de sus ia locul jocului de sus al frontalelor, deci
     `gap_sup` devine inaltimea lui; tot ce citeste `gap_sup` (usi, asertiuni,
     fisa de montaj) ramane coerent fara sa stie de gola */
  var gola = !!p.gola;
  var gola_h = gola ? num(p, "gola_h") : 0, gola_c = gola ? num(p, "gola_c") : 0, gola_depth = gola ? num(p, "gola_depth") : 0;
  if (gola && !(gola_h >= 5 && gola_h <= 200))
    throw new Error("deriveCarcass: înălțimea golului de sus trebuie să fie între 5 și 200 mm, primit " + gola_h);
  if (gola && !(gola_c >= 5 && gola_c <= 200))
    throw new Error("deriveCarcass: rostul golului C trebuie să fie între 5 și 200 mm, primit " + gola_c);
  if (gola) gap_sup = gola_h;
  /* tavan înclinat (D-86): cotele PLATE derivate mai jos sunt ale corpului la înălțimea capătului
     scund (`H = H_lo`), cu un tavan gros pe verticală cât t / cos θ. Profilul în sine, cu cele două
     înălțimi, iese în `slope`. Cine desenează partea de sus citește `slope`, nu recalculează. */
  var slope = null;
  if (p.topProfile != null) {
    var tp = p.topProfile;
    if (typeof tp !== "object" || (tp.axis !== "x" && tp.axis !== "z"))
      throw new Error("deriveCarcass: topProfile.axis trebuie să fie 'x' sau 'z', primit " + JSON.stringify(tp && tp.axis));
    var th0 = +tp.h0, th1 = +tp.h1;
    if (!(th0 > 0 && th1 > 0))
      throw new Error("deriveCarcass: topProfile.h0 și h1 trebuie să fie > 0, primit " + JSON.stringify([tp.h0, tp.h1]));
    if (Math.abs(Math.max(th0, th1) - H) > 0.05)
      throw new Error("deriveCarcass: H (" + H + ") trebuie să fie cota cea mai înaltă a profilului (" + Math.max(th0, th1) + ")");
    if (backMode === "applicato")
      throw new Error("deriveCarcass: panta nu se combină cu spatele aplicat; alege spate în cava sau încastrat");
    if (top === "traverse")
      throw new Error("deriveCarcass: panta nu se combină cu tavanul din două traverse");
    if (p.treapta_H > 0 || p.treapta_P > 0 || p.depthProfile != null)
      throw new Error("deriveCarcass: panta nu se combină cu treapta din perete");
    if (gola)
      throw new Error("deriveCarcass: panta nu se combină cu gola");
    var sRun = tp.axis === "x" ? (W - 2 * t_fianco) : D;
    var sDh = Math.abs(th0 - th1), sTan = sDh / sRun, sDeg = Math.atan(sTan) * 180 / Math.PI;
    if (sDh < TOPPROFILE.min_diff)
      throw new Error("deriveCarcass: diferența dintre cele două înălțimi (" + fmt01(sDh) + " mm) e sub " + TOPPROFILE.min_diff + " mm: folosește un corp drept");
    if (sDeg > TOPPROFILE.max_deg)
      throw new Error("deriveCarcass: panta (" + fmt01(sDeg) + "°) depășește " + TOPPROFILE.max_deg + "°");
    slope = { axis: tp.axis, h0: th0, h1: th1, H_hi: Math.max(th0, th1), H_lo: Math.min(th0, th1),
              tan: sTan, sec: Math.sqrt(1 + sTan * sTan), deg: sDeg, run: sRun, dh: sDh };
    H = slope.H_lo;
  }
  var sp_top = top === "none" ? 0 : SP.cielo * (slope ? slope.sec : 1);

  /* luce interna */
  var Wi = W - 2 * t_fianco;

  /* piedini: o il corpo sta sui piedini, o i fianchi arrivano a pavimento.
     Tutti e due insieme e il mobile che dondola. */
  var H_fianco = piedini > 0 ? H - h_picior : H;
  /* quanto il corpo e sollevato da terra, da zoccolo o da piedini: uno solo
     dei due puo esserci, ma la cassa comincia sopra tutti e due. */
  var h_base = h_zoccolo + (piedini > 0 ? h_picior : 0);

  /* profondita, secondo il modo dello schienale.
     `piano_interno` = quanto la cassa perde in profondita per via dello
     schienale; e l'unico posto dove t_back entra nella catena. */
  var D_fianco, D_bc, back_W, back_H, piano_interno;
  if (backMode === "incassato") {
    /* schienale FRA i fianchi, a filo del piano posteriore */
    D_fianco = D;
    D_bc = D - t_back;
    back_W = Wi;
    /* la specifica dice back_H = H. Con i piedini pero il fianco e alto
       H - h_picior, e uno schienale alto H arriverebbe a toccare il
       pavimento sotto la cassa. Senza piedini le due cose coincidono, ed e
       il caso della Rev. C; con i piedini vince il fianco. */
    back_H = H_fianco;
    piano_interno = t_back;
  } else if (backMode === "applicato") {
    /* schienale APPLICATO sopra tutto, dietro */
    D_fianco = D - t_back;
    D_bc = D - t_back;
    back_W = W;
    back_H = H_fianco;
    piano_interno = t_back;
  } else {
    /* IN CAVA — lo schienale sottile corre in una cava fresata e non ruba
       profondita a base e cielo, che restano interi. E' la costruzione
       normale con l'HDF da 3 mm ed e quella che l'app ha sempre fatto: senza
       questo modo, ogni progetto gia salvato col fondo sottile cambierebbe
       cote da solo. Non e nella specifica — e segnalato. */
    D_fianco = D;
    D_bc = D;
    back_W = Wi + 2 * nut_d;
    /* lo schienale in cava corre fra base e cielo, e entra di `nut_d` per
       lato. `2 * t_fianco` era giusto finche base, cielo e fianco avevano la
       stessa grossezza: con un cielo da 25 su struttura da 19 lo schienale
       usciva 6 mm troppo lungo e non entrava nella cava. Sono la base e il
       cielo a togliergli altezza, non i fianchi. */
    back_H = (H - h_base - SP.base - sp_top) + (top === "none" ? 1 : 2) * nut_d;
    piano_interno = nut_off + t_back;
  }

  /* --- LA TREAPTA DEL MURO ---------------------------------------------
     Un muro che in basso sporge — il gradino del tubo in un bagno, il bordo
     di una vasca murata. Il corpo non si arretra: si intaglia. I fianchi
     prendono un intaglio a L in basso dietro, lo schienale si fa in DUE —
     quello sopra resta sul piano di sempre, quello sotto scende davanti al
     gradino — e la base, se sta piu in basso del gradino, si accorcia di
     quanto il gradino sporge. Cote misurate dal fondo del corpo (y = 0) e
     dal muro (z = 0). Zero e zero = nessun gradino: tutto come prima. */
  var treapta_H = p.treapta_H == null ? 0 : num(p, "treapta_H");
  var treapta_P = p.treapta_P == null ? 0 : num(p, "treapta_P");
  /* IL PROFILO DI PROFONDITA e un altro modo di dire lo stesso gradino:
     «250 sotto la cota 620, 360 sopra». Non e una seconda geometria: si
     risolve QUI nelle stesse due cote, e tutto quello che la treapta sa gia
     fare (intaglio a L, schienale in due, base accorciata) vale uguale.
     Profilo e gradino dichiarati insieme e diversi = errore, non una scelta
     silenziosa fra i due. */
  if (p.depthProfile != null) {
    var DP = depthProfileStep(p.depthProfile, H, D);
    if (DP.errors.length) throw new Error("deriveCarcass: depthProfile — " + DP.errors.join(" · "));
    if ((treapta_H > 0 || treapta_P > 0) && (treapta_H !== DP.stepH || treapta_P !== DP.stepP))
      throw new Error("deriveCarcass: depthProfile (treaptă " + DP.stepH + "×" + DP.stepP +
        ") contrazice stepH/stepP (" + treapta_H + "×" + treapta_P + "). Păstrează unul singur.");
    treapta_H = DP.stepH; treapta_P = DP.stepP;
  }
  var treapta = treapta_H > 0 && treapta_P > 0;
  /* dove comincia lo schienale intero, dal fondo: e da qui che si misura
     quanto ne resta sotto il gradino */
  var back_y0 = backMode === "in_cava" ? h_base + SP.base - nut_d
              : (piedini > 0 ? h_picior : 0);
  var back_split = treapta && t_back > 0 && treapta_H > back_y0;
  var back_jos_H = back_split ? treapta_H - back_y0 : 0;
  var back_sus_H = back_split ? back_H - back_jos_H : back_H;
  /* la base sta sotto il gradino quando il suo fondo e piu basso del gradino */
  var base_scurtata = treapta && treapta_H > h_base;
  var D_base = base_scurtata ? D_bc - treapta_P : D_bc;
  /* il fianco si intaglia dal suo fondo */
  var fianco_y0 = piedini > 0 ? h_picior : 0;
  var intaglio_fianco_H = treapta ? Math.max(0, treapta_H - fianco_y0) : 0;
  /* profondo quanto il gradino in tutti e tre i modi: lo schienale basso
     sta davanti al gradino e il fianco, sotto, comincia davanti a lui */
  var intaglio_fianco_P = treapta ? treapta_P : 0;
  /* il tramezzo poggia sulla base: si intaglia solo la parte sotto il gradino */
  var intaglio_div_H = treapta ? Math.max(0, treapta_H - (h_base + SP.base)) : 0;

  /* ripiani */
  var ripiano_W = Wi - clearance_ripiano;
  var ripiano_D = (backMode === "in_cava" ? D - piano_interno : D_bc) - setback_ripiano;

  /* zoccolo / traversa frontale */
  var zoccolo_W = Wi;
  var zoccolo_H = h_zoccolo;
  /* lo zoccolo sta arretrato dal filo anteriore: la sua posizione in
     profondita e una cota derivata come le altre, non un 50 scritto dentro
     il generatore. */
  var zoccolo_Z = D - setback_zoccolo;

  /* ante. `reveal` e la parte di fianco che resta a vista accanto all'anta:
     e la differenza fra la grossezza del fianco e la sovrapposizione. Senza
     il termine (n-1)*gap_ante le ante si toccano. */
  var reveal = t_fianco - overlay;
  var anta_W = null, anta_H = null, anta_y0 = null, anta_y1 = null, cerniere = [];
  if (n_ante > 0) {
    anta_W = (W - 2 * reveal - (n_ante - 1) * gap_ante) / n_ante;
    /* `h_base`, non `h_zoccolo`: la cassa comincia sopra lo zoccolo O sopra i
       piedini, e l'anta si posa su di lei. Con h_zoccolo l'anta di un mobile
       sui piedini partiva da terra e sporgeva di tutta l'altezza dei piedini
       oltre il cielo — nessuna regola lo prendeva. */
    anta_H = H - h_base - gap_inf - gap_sup;
    anta_y0 = h_base + gap_inf;
    anta_y1 = anta_y0 + anta_H;
    if (!n_cerniere) n_cerniere = hingeCount(anta_H);
    cerniere = positionsHinges(anta_H, n_cerniere, edge_offset);
  }

  /* --- le cote interne, per nome di specifica --------------------------
     P_int / L_int / H_int sono le tre luci interne del corpo. Ogni pezzo che
     sta DENTRO la cassa si misura su queste, e nessun generatore le
     ricalcola piu per conto suo. */
  var P_int = D - piano_interno;
  var L_int = Wi;
  var H_int = H - h_base - SP.base - sp_top;
  if (slope && H_int < TOPPROFILE.min_int)
    throw new Error("deriveCarcass: la capătul scund rămân " + fmt01(H_int) + " mm de lumină interioară (minim " + TOPPROFILE.min_int + " mm)");
  /* due traverse non pot ocupa toata adancimea: ramane o deschidere, sau nu
     mai sunt traverse. 30 mm e il minimo che tiene un minifix. */
  if (top === "traverse") {
    if (!(top_rail_W >= 30))
      throw new Error("deriveCarcass: traversa de tavan trebuie să aibă cel puțin 30 mm, primit " + top_rail_W);
    if (!(2 * top_rail_W + 30 <= D_bc))
      throw new Error("deriveCarcass: două traverse de " + top_rail_W + " mm nu încap în adâncimea " + mm(D_bc) +
        " (rămâne sub 30 mm între ele)");
  }

  /* la larghezza di una sezione fra due tramezzi: la cota da cui escono il
     ripiano e la cassa del cassetto. */
  var sectiune_W = (L_int - n_divisorio * SP.divisorio) / (n_divisorio + 1);

  /* la riserva della guida, dal modello scelto in catalogo */
  var rezerva_glisiera = GL.rear;
  /* profondita massima della cassa del cassetto: la luce interna meno la
     riserva della guida. E' la cota che controlla l'invariante di Fase 3. */
  var P_cassetto_max = P_int - rezerva_glisiera;
  /* il cassetto INTERNO sta dietro l'anta e arretra ancora del suo inset */
  var P_cassetto_max_interno = P_cassetto_max - inset_cassetto;
  /* larghezza della cassa in LEGNO: la sezione meno quanto si mangia la guida
     sui due lati. Le casse METALLICHE (LEGRABOX, TANDEMBOX) hanno la loro
     tabella di deduzione nel catalogo cassetti dell'app, che e un catalogo di
     CASSE, non di guide: quella resta la sorgente per loro, e legge da qui
     `sectiune_W`. Due tabelle diverse per due cose diverse, non due verita
     sulla stessa cosa. */
  var L_cassetto = sectiune_W - GL.ded_lat + (GL.sotto ? 2 * t_fianco : 0);
  /* il cassetto interno ha le stesse guide sugli stessi fianchi: stessa cassa.
     Il gioco verso l'anta lo lascia il suo frontale, non la cassa. */
  var L_cassetto_interno = L_cassetto;

  /* --- uscita: arrotondamento UNA volta sola ---------------------------
     `Object.freeze`: le cote derivate si LEGGONO. Un generatore che le
     ritoccava per farsi tornare un conto e esattamente come nasce la
     seconda sorgente di verita. Adesso il tentativo fallisce. */
  var res = {
    geomVersion: GEOM_VERSION,
    /* le entrate viaggiano con le uscite: la scheda di officina deve poter
       ristampare con che numeri e stato calcolato quel pezzo */
    in: {
      W: W, H: H, D: D, t_fianco: t_fianco, t_back: t_back, backMode: backMode,
      h_zoccolo: h_zoccolo, h_base: h_base, n_ante: n_ante, overlay: overlay, gap_ante: gap_ante,
      gap_sup: gap_sup, gap_inf: gap_inf, setback_ripiano: setback_ripiano,
      clearance_ripiano: clearance_ripiano, n_cerniere: n_cerniere,
      piedini: piedini, h_picior: h_picior, edge_offset: edge_offset,
      nut_d: nut_d, nut_off: nut_off, setback_zoccolo: setback_zoccolo,
      foratura_prof: foratura_prof, foratura_dist_cant: foratura_dist_cant,
      n_divisorio: n_divisorio, glisiera: glisieraId,
      gola: gola, gola_h: gola_h, gola_c: gola_c, gola_depth: gola_depth,
      cassetto_interno: cassetto_interno, inset_cassetto: inset_cassetto,
      treapta_H: treapta_H, treapta_P: treapta_P,
      top: top, top_rail_W: top_rail_W,
      sp: { fianco: SP.fianco, base: SP.base, cielo: SP.cielo, schienale: SP.schienale,
            ripiano: SP.ripiano, frontale: SP.frontale, zoccolo: SP.zoccolo,
            divisorio: SP.divisorio }
    },
    Wi: mm(Wi),
    D_fianco: mm(D_fianco),
    H_fianco: mm(H_fianco),
    D_bc: mm(D_bc),
    piano_interno: mm(piano_interno),
    back_W: mm(back_W),
    back_H: mm(back_H),
    ripiano_W: mm(ripiano_W),
    ripiano_D: mm(ripiano_D),
    zoccolo_W: mm(zoccolo_W),
    zoccolo_H: mm(zoccolo_H),
    zoccolo_Z: mm(zoccolo_Z),
    reveal: mm(reveal),
    anta_W: mm(anta_W),
    anta_H: mm(anta_H),
    anta_y0: mm(anta_y0),
    anta_y1: mm(anta_y1),
    n_cerniere: n_cerniere,
    cerniere: cerniere,
    /* cote di foratura: numeri, non intervalli. "3-6 mm" non e una quota che
       una macchina possa eseguire, ed e quello che prende A8. */
    foratura: Object.freeze({ prof: foratura_prof, dist_cant: foratura_dist_cant, diam: 35 }),

    /* ===== NOMI DI SPECIFICA =============================================
       Gli stessi numeri, con i nomi che usano la specifica e i controlli.
       Non sono un secondo calcolo: sono lo stesso, con un altro nome. Chi
       scrive una regola nuova usa questi. */
    P_int: mm(P_int),
    L_int: mm(L_int),
    H_int: mm(H_int),

    sp_fianco:    SP.fianco,
    sp_base:      SP.base,
    sp_cielo:     SP.cielo,
    /* ce inchide corpul sus: grosimea cerului, sau 0 fara tavan (D-72) */
    sp_top:       sp_top,
    top:          top,
    rail_W:       top === "traverse" ? mm(top_rail_W) : null,
    sp_schienale: SP.schienale,
    sp_ripiano:   SP.ripiano,
    sp_frontale:  SP.frontale,
    sp_zoccolo:   SP.zoccolo,
    sp_divisorio: SP.divisorio,
    sp: Object.freeze({
      fianco: SP.fianco, base: SP.base, cielo: SP.cielo, schienale: SP.schienale,
      ripiano: SP.ripiano, frontale: SP.frontale, zoccolo: SP.zoccolo,
      divisorio: SP.divisorio
    }),

    /* gola: null fara profil; altfel cotele lui (D-75) */
    gola: gola ? Object.freeze({ h: mm(gola_h), c: mm(gola_c), depth: mm(gola_depth) }) : null,

    tip_schienale: BACK_KIND[backMode],

    /* le profondita FINITE, quelle che vanno in distinta */
    P_fianco_finita:  mm(D_fianco),
    P_base_finita:    mm(D_base),
    P_cielo_finita:   mm(D_bc),
    P_ripiano_finita: mm(ripiano_D),

    /* gli arretramenti: quanto un pezzo sta indietro dal filo del corpo */
    retrasare_ripiano:   mm(setback_ripiano),
    /* lo schienale arretra solo quando corre in cava: incassato e applicato
       stanno a filo del piano posteriore. */
    retrasare_schienale: mm(backMode === "in_cava" ? nut_off : 0),

    /* i giochi di montaggio: costanti di mestiere, indipendenti dalla
       grossezza. Restano quelli anche quando il pannello cambia. */
    jocuri: Object.freeze({
      joc_frontale_laterale: mm(gap_ante),
      joc_frontale_verticale: mm(gap_sup + gap_inf),
      joc_frontale_sus: mm(gap_sup),
      joc_frontale_jos: mm(gap_inf),
      joc_ripiano: mm(clearance_ripiano),
      reveal: mm(reveal)
    }),

    /* cassetti: la riserva viene dal MODELLO di guida, non da una costante */
    glisiera: glisieraId,
    glisiera_brand: GL.brand,
    rezerva_glisiera: rezerva_glisiera,
    P_cassetto_max: mm(P_cassetto_max),
    P_cassetto_max_interno: mm(P_cassetto_max_interno),
    L_cassetto: mm(L_cassetto),
    L_cassetto_interno: mm(L_cassetto_interno),

    /* la larghezza di una sezione fra i tramezzi */
    n_divisorio: n_divisorio,
    sectiune_W: mm(sectiune_W),

    /* --- PRECISIONE PIENA, per chi deve ancora calcolarci sopra ---------
       Le cote qui sopra sono arrotondate al mm: sono quelle che vanno in
       distinta. Ma una sezione da 602,67 mm arrotondata a 603 e poi
       diminuita del gioco del ripiano da 601 invece di 600 — un
       arrotondamento in catena, che la regola del progetto vieta.
       Chi usa una cota derivata per calcolarne un'altra legge DA QUI, e
       arrotonda una volta sola, alla fine. */
    exact: Object.freeze({
      P_int: P_int, L_int: L_int, H_int: H_int,
      sectiune_W: sectiune_W,
      D_fianco: D_fianco, D_bc: D_bc, piano_interno: piano_interno,
      ripiano_W: ripiano_W, ripiano_D: ripiano_D,
      anta_W: anta_W, anta_H: anta_H, reveal: reveal,
      P_cassetto_max: P_cassetto_max, L_cassetto: L_cassetto
    }),

    /* il gradino del muro, gia risolto in cote di pezzo. `activa: false`
       e il caso di sempre: nessun chiamante deve controllare altro. */
    treapta: Object.freeze({
      activa: treapta, H: treapta_H, P: treapta_P,
      back_split: back_split, back_y0: mm(back_y0),
      back_sus_H: mm(back_sus_H), back_jos_H: mm(back_jos_H),
      /* lo schienale basso sta avanti di tanto rispetto a quello alto */
      back_jos_Z: back_split ? treapta_P : 0,
      base_scurtata: base_scurtata, D_base: mm(D_base),
      /* la profondita che la base cede al gradino: entra nella catena P */
      P_cedat_base: base_scurtata ? treapta_P : 0,
      intaglio_fianco: Object.freeze({ H: mm(intaglio_fianco_H), P: mm(intaglio_fianco_P) }),
      intaglio_divisorio: Object.freeze({ H: mm(intaglio_div_H), P: treapta ? treapta_P : 0 })
    }),

    /* la tabella degli assi viaggia con le cote: chi rimonta il gabarito
       (Fase 2) non deve andarsela a cercare altrove. */
    ROLE_AXES: ROLE_AXES
  };
  /* numai cu pantă: fără ea, G rămâne exact ce era (goldenele, proiectele vechi) */
  if (slope) res.slope = Object.freeze({
    axis: slope.axis, h0: slope.h0, h1: slope.h1, H_hi: slope.H_hi, H_lo: slope.H_lo,
    tan: slope.tan, sec: slope.sec, deg: slope.deg, run: slope.run,
    /* ce închide sus pe verticală: t / cos θ, precizie plină (D-86, pct. 4) */
    t_vert: sp_top
  });
  return Object.freeze(res);
}

/* --- LA RICOSTRUZIONE INVERSA DEL GABARITO --------------------------------
 *
 * Questo e il controllo che avrebbe preso il guasto della libreria SENZA che
 * nessuno sapesse del guasto.
 *
 * L'idea: la distinta non e una lista di numeri, e un mobile smontato. Se si
 * rimettono insieme i pezzi — ognuno con la SUA grossezza e con gli assi che
 * porta scritti addosso — si deve riottenere il gabarito che il cliente ha
 * ordinato. Se non torna, la distinta descrive un altro mobile.
 *
 * Tolleranza: ZERO millimetri. Non e severita per gusto. Le cote in distinta
 * sono intere e il gabarito e intero: se la somma non torna esatta, manca
 * qualcosa — non e rumore di arrotondamento. Il guasto della libreria era di
 * 18 mm, ma quello successivo potrebbe essere di 1, e un millimetro di
 * tolleranza lo lascerebbe passare.
 *
 * Non si misura una catena sola: se ne misurano SEI, che partono da pezzi
 * diversi e devono arrivare allo stesso numero. Una sola catena verifica che
 * il generatore sia d'accordo con se stesso; sei catene verificano che i
 * pezzi stiano davvero insieme.
 *
 * PURA: entra un corpo, dei pezzi e le cote derivate; esce una lista di
 * scostamenti. Nessuno stato, nessun effetto.
 */

/* I tronconi di un pezzo spezzato tornano un pezzo solo. Un fianco da 2800
   tagliato in due da 1400 e ALTO 2800: misurare il primo troncone e
   dichiarare il corpo alto la meta. */
function closureRow(pieces, role) {
  var rows = [], i, p;
  for (i = 0; i < (pieces || []).length; i++) {
    p = pieces[i];
    /* `part` = la seconda meta di un pezzo diviso da un gradino (lo
       schienale basso). Non e un troncone: e un pezzo intero, uguale in
       larghezza al primo, e non va sommato a lui. */
    if (!p || p.role !== role || p.part) continue;
    /* `partial` = un pezzo che NON attraversa il corpo di proposito: un
       setto che si ferma a meta altezza, un ripiano di una sola colonna.
       La catena del gabarito misura i pezzi che vanno da parete a parete;
       questi li controlla `validateLayout`, colonna per colonna. */
    if (p.partial) continue;
    rows.push(p);
  }
  if (!rows.length) return null;
  var segs = rows.filter(function (r) { return r.seg && r.seg.n > 1; });
  if (segs.length) {
    var lung = 0;
    for (i = 0; i < segs.length; i++) lung += +segs[i].lung || 0;
    return { lung: lung, larg: +segs[0].larg || 0, sp: segs[0].sp,
             pz: +segs[0].pz || 0, axes: segs[0].axis_mapping,
             nomi: segs.map(function (r) { return r.elemento; }) };
  }
  return { lung: +rows[0].lung || 0, larg: +rows[0].larg || 0, sp: rows[0].sp,
           pz: +rows[0].pz || 0, axes: rows[0].axis_mapping,
           /* `backPart` = spate pe coloane (D-103): nu trece de la o laterală la cealaltă, lățimea lui nu închide gabaritul */
           backPart: !!rows[0].backPart,
           nomi: [rows[0].elemento] };
}
/* base e cielo escono in una riga sola quando sono lo stesso pezzo, e in due
   quando le grossezze si separano: chi cerca la base le trova in tutti e due
   i casi. */
function closureBC(pieces, which) {
  var r = closureRow(pieces, which) || closureRow(pieces, "base_cielo");
  /* tavanul din doua traverse (D-72): o singura linie, `pz` 2, aceeasi grosime */
  if (!r && which === "cielo") r = closureRow(pieces, "traversa_cielo");
  return r;
}
/* Quale cota del pezzo corre lungo l'asse chiesto. Lo dice `axis_mapping`,
   che il generatore ha scritto sul pezzo: NON si indovina dall'ordine. */
function alongAxis(row, axis) {
  var ax = row && (row.axes || row.axis_mapping);
  if (!ax) return null;
  if (ax.lung === axis) return row.lung;
  if (ax.larg === axis) return row.larg;
  return null;
}

/* Ricostruisce il corpo dai pezzi e torna TUTTE le catene, quelle che
   tornano e quelle che no. `validateCarcassClosure` e il filtro di questa:
   due funzioni che ricostruiscono il corpo sarebbero due verita, ed e
   esattamente quello che questo file esiste per impedire. */
function reconstructCarcass(corpo, pieces, geometry) {
  var out = [];
  var c = corpo || {}, G = geometry || {};
  var W = +(c.W != null ? c.W : c.L);
  var H = +c.H;
  var D = +(c.D != null ? c.D : c.P);
  if (!(W > 0 && H > 0 && D > 0)) return out;   /* non e un corpo: niente da chiudere */

  var fianco = closureRow(pieces, "fianco") || closureRow(pieces, "fianco_sx");
  /* nessun fianco = non e una cassa (un tavolo, un letto). Non si inventa un
     corpo che non c'e. */
  if (!fianco) return out;

  var base = closureBC(pieces, "base"), cielo = closureBC(pieces, "cielo");
  var back = closureRow(pieces, "schienale");
  var divis = closureRow(pieces, "divisorio");

  var tip = G.tip_schienale || "incassato";
  /* LA GROSSEZZA DI UN PEZZO NON SI SUPPONE MAI A ZERO. Una riga senza `sp`
     e una riga vecchia, emessa prima che questo controllo esistesse: si usa
     la grossezza che il motore assegna al suo ruolo — lo stesso numero con
     cui e stata tagliata — e si SEGNALA che la distinta va rigenerata.
     Leggere zero al posto suo dichiarerebbe rotto ogni corpo sano, e un
     giorno dichiarerebbe sano un corpo rotto. */
  var presunte = [];
  function spOf(row, fallbackKey) {
    if (row && row.sp != null && +row.sp > 0) return +row.sp;
    if (row) presunte.push(row.nomi.join(", "));
    return +G[fallbackKey] || 0;
  }
  var spBack = back ? spOf(back, "sp_schienale") : 0;
  var spF = spOf(fianco, "sp_fianco") || +G.sp_fianco || 0;
  var spB = base ? spOf(base, "sp_base") : (+G.sp_base || 0);
  var spC = cielo ? spOf(cielo, "sp_cielo") : topSp(G);
  var topMode = (G.in && G.in.top) || G.top || "plin";
  var inp = G.in || {};
  var h_base = +inp.h_base || 0;
  var h_picior = (inp.piedini > 0) ? (+inp.h_picior || 0) : 0;
  var nut_d = +inp.nut_d || 0;

  function add(axa, chain, nominal, calc, piese, why) {
    if (calc == null) return;
    /* la catena si registra SEMPRE, anche quando torna: la foglia di
       chiusura stampa il gabarito ricostruito, e non puo stamparlo solo
       quando e sbagliato. */
    out.push({ axa: axa, chain: chain, valoare_nominala: nominal,
               valoare_calculata: calc, delta: +(calc - nominal).toFixed(3),
               piese_implicate: piese, why: why });
  }

  /* ---- PROFONDITA -------------------------------------------------------
     applicato  -> P = P_fianco + sp_schienale   (lo schienale sta DIETRO)
     incassato  -> P = P_fianco                  (sta fra i fianchi)
     scanalato  -> P = P_fianco                  (corre in una cava) */
  var dietro = (tip === "applicato") ? spBack : 0;
  var pF = alongAxis(fianco, "P");
  add("P", "fianco+schienale", D, (pF == null ? null : pF + dietro),
      fianco.nomi.concat(back && dietro ? back.nomi : []),
      "Adâncimea recompusă din laterală (plus spatele, dacă e aplicat) nu dă adâncimea nominală a corpului.");

  if (base) {
    /* base e cielo arretrano di quanto lo schienale ruba in profondita: in
       cava non ruba niente, negli altri due modi ruba la sua grossezza. */
    var pB = alongAxis(base, "P");
    add("P", "base+schienale", D,
        (pB == null ? null : pB + (tip === "scanalato" ? 0 : spBack)
                               + (+(G.treapta && G.treapta.P_cedat_base) || 0)),
        base.nomi.concat(back ? back.nomi : []),
        "Adâncimea recompusă din bază/tavan nu dă adâncimea nominală: fie baza e prea scurtă, fie spatele nu se scade coerent.");
  }

  /* ---- LARGHEZZA --------------------------------------------------------
     Su un corpo FUORI SQUADRO la riga di base porta il rettangolo di sbozzo
     di un trapezio, non la luce interna: la catena non chiude e non deve
     chiudere. Si dichiara saltata invece di dare un falso allarme — o, peggio,
     di essere allentata per tutti. */
  var squadro = !(isAngle(inp.angL) || isAngle(inp.angR) ||
                  isAngle(c.angL) || isAngle(c.angR));
  /* Saltata in silenzio sarebbe un falso «a posto»: si dice, come per le
     righe senza grossezza. Avviso, non blocco: il corpo non e sbagliato,
     la catena non si puo chiudere. */
  if (!squadro && (base || back || (topMode === "traverse" && cielo)))
    out.push({ axa: "L", chain: "fuori-squadro", severity: "warn",
               valoare_nominala: null, valoare_calculata: null, delta: null,
               piese_implicate: (base || back || cielo).nomi,
               why: "Corp în afara echerului: lățimea nu se verifică, pentru că rândul bazei poartă dreptunghiul de debitare al unui trapez, nu lumina interioară. Adâncimea și înălțimea se verifică în continuare." });
  if (base && squadro)
    add("L", "base+2×fianco", W, alongAxis(base, "L") + 2 * spF,
        base.nomi.concat(fianco.nomi),
        "Lățimea recompusă din bază plus cele două laterale nu dă lățimea nominală.");

  /* traversele de tavan se intind de la o laterala la cealalta: lungimea lor
     plus doua laterale da latimea corpului (D-72) */
  if (topMode === "traverse" && cielo && squadro)
    add("L", "traversa-tavan+2×fianco", W, alongAxis(cielo, "L") + 2 * spF,
        cielo.nomi.concat(fianco.nomi),
        "Lățimea recompusă din traversele de tavan plus cele două laterale nu dă lățimea nominală.");

  if (back && squadro && !back.backPart) {
    var bl = alongAxis(back, "L");
    /* incassato: fra i fianchi. applicato: largo quanto il corpo.
       scanalato: entra di `nut_d` per lato nella cava. */
    var calcL = (bl == null) ? null
      : (tip === "applicato") ? bl
      : (tip === "scanalato") ? bl + 2 * spF - 2 * nut_d
      : bl + 2 * spF;
    add("L", "schienale(" + tip + ")", W, calcL,
        back.nomi.concat(fianco.nomi),
        "Lățimea recompusă din spate nu dă lățimea nominală: spatele nu se potrivește între laterale.");
  }

  /* ---- ALTEZZA ----------------------------------------------------------
     Sui piedini il fianco si ferma sopra di loro; sullo zoccolo arriva a
     terra. In tutti e due i casi il corpo e alto H. */
  var SL = G.slope || null;
  if (SL && SL.axis === "x") {
    /* panta pe lățime: două laterale de înălțimi diferite, câte un rând fiecare (D-86) */
    var fiRows = (pieces || []).filter(function (r) { return r && r.role === "fianco" && !r.part; });
    fiRows.forEach(function (r) {
      var left = r.xc != null ? +r.xc < W / 2 : (r === fiRows[0]);
      add("H", left ? "fianco-stg+piedini" : "fianco-dr+piedini", left ? SL.h0 : SL.h1, (+r.lung || 0) + h_picior,
          [r.elemento],
          "Înălțimea recompusă dintr-o laterală (plus picioarele) nu dă înălțimea profilului în acel punct.");
    });
  } else {
    add("H", "fianco+piedini", H, alongAxis(fianco, "H") + h_picior,
        fianco.nomi,
        "Înălțimea recompusă din laterală (plus picioarele) nu dă înălțimea nominală.");
  }
  if (SL) {
    /* tavanul înclinat contribuie pe verticală cu t / cos θ (D-86, pct. 4): lanțurile care îl
       traversează se compară pe valorile exacte, cu toleranța de jumătate de milimetru, fiindcă
       rândurile distinctei sunt întregi. Celelalte lanțuri rămân la 0 mm. */
    var tolS = TOPPROFILE.tol;
    /* `extra` = ce se adaugă toleranței când lanțul compară cu o poziție emisă rotunjită: rândul distinctei poartă poziția
       despărțitorului la 0,1 mm (±0,05), iar linia tavanului urcă cu tan θ pe milimetru, deci înălțimea nominală se mișcă cu tan θ · 0,05
       (la 53,6° aproape 0,07 mm), peste jumătatea de milimetru de la rotunjirea lungimii la întreg. */
    function addTol(axa, chain, nominal, calc, piese, why, extra) {
      if (calc == null) return;
      var d = calc - nominal, tolC = tolS + (extra || 0);
      out.push({ axa: axa, chain: chain, valoare_nominala: +nominal.toFixed(3), valoare_calculata: +calc.toFixed(3),
                 delta: Math.abs(d) <= tolC + 0.05 ? 0 : +d.toFixed(3), piese_implicate: piese, why: why,
                 toleranta: +tolC.toFixed(3) });
    }
    /* lungimea tavanului pe pantă = ipotenuza: lățimea (x) sau adâncimea (z) a tavanului × sec θ */
    if (cielo && topMode !== "none") {
      var runC = SL.axis === "x" ? alongAxis(cielo, "L") : alongAxis(cielo, "P");
      var slopeLen = SL.axis === "x" ? alongAxis(cielo, "L") : alongAxis(cielo, "P");
      var runFlat = SL.axis === "x" ? (W - 2 * spF) : (+(G.D_bc) || D);
      if (slopeLen != null) addTol(SL.axis === "x" ? "L" : "P", "tavan-pe-panta", runFlat * SL.sec, slopeLen, cielo.nomi,
        "Lungimea tavanului pe pantă nu dă ipotenuza (lungime × sec θ): tavanul nu se potrivește profilului.");
    }
    /* despărțitoarele: înălțimea fiecărui rând, față de linia tavanului la poziția lui */
    (pieces || []).forEach(function (r) {
      if (!r || r.role !== "divisorio" || r.partial) return;
      var yBot = h_base + spB, lung = +r.lung || 0;
      if (SL.axis === "x" && r.xc != null) {
        addTol("H", "despartitor@" + Math.round(r.xc), topLineY(G, +r.xc, 0), yBot + lung + SL.t_vert, [r.elemento],
          "Înălțimea unui despărțitor (soclu + bază + înălțime + tavan) nu ajunge sub linia tavanului la poziția lui.",
          Math.abs(+SL.tan || 0) * 0.05);
      } else if (SL.axis === "z") {
        /* trapez: dreptunghiul de gabarit se oprește la capătul înalt al tavanului */
        var top = Math.max(topLineY(G, 0, +(G.in.D)), topLineY(G, 0, 0));
        var lowTop = SL.H_lo;
        var ok = yBot + lung + SL.t_vert <= top + tolS + 0.05 && yBot + lung + SL.t_vert >= lowTop - tolS - 0.05;
        out.push({ axa: "H", chain: "despartitor-trapez", valoare_nominala: +top.toFixed(3), valoare_calculata: +(yBot + lung + SL.t_vert).toFixed(3),
                   delta: ok ? 0 : +((yBot + lung + SL.t_vert) - top).toFixed(3), piese_implicate: [r.elemento],
                   why: "Despărțitorul trapezoidal iese în afara profilului tavanului.", toleranta: tolS });
      }
    });
  }

  /* La catena che entra DENTRO il corpo: zoccolo/piedini, base, luce interna,
     cielo. E' quella che si accorge di una base o di un cielo tagliati con la
     grossezza sbagliata — il tramezzo e lungo esattamente la luce interna. */
  if (divis && !SL) {
    var hi = alongAxis(divis, "H");
    add("H", "zoccolo+base+interno+cielo", H,
        (hi == null ? null : h_base + spB + hi + spC),
        divis.nomi.concat(base ? base.nomi : []).concat(cielo ? cielo.nomi : []),
        "Înălțimea recompusă dinăuntru (soclu + bază + lumina interioară + tavan) nu dă înălțimea nominală.");
  }

  /* La distinta vecchia si controlla lo stesso, ma si dice che e vecchia:
     chi la esporta deve sapere che la grossezza dei pezzi non e stata
     verificata contro quella scritta sulla riga, perche sulla riga non
     c'era. Avviso, non blocco: nessun progetto gia salvato e sbagliato
     per questo. */
  if (presunte.length)
    out.push({ axa: "—", chain: "sp-assente", severity: "warn",
               valoare_nominala: null, valoare_calculata: null, delta: null,
               piese_implicate: presunte.filter(function (v, i, a) { return a.indexOf(v) === i; }),
               why: "Distinta e generată înainte de controlul de închidere: piesele nu poartă grosimea lor. S-a folosit grosimea materialului rolului. Regenerează distinta." });

  /* lo stesso pezzo nominato due volte (base e cielo nella stessa riga) si
     dice una volta sola: in officina si legge un elenco, non un'eco */
  for (var k = 0; k < out.length; k++)
    out[k].piese_implicate = (out[k].piese_implicate || [])
      .filter(function (v, i, a) { return v && a.indexOf(v) === i; });

  return out;
}

/* Gli SCOSTAMENTI: le catene che non tornano, piu gli avvisi. E' quello che
   guarda il cancello di esportazione. */
function validateCarcassClosure(corpo, pieces, geometry) {
  return reconstructCarcass(corpo, pieces, geometry).filter(function (e) {
    return e.delta !== 0;
  });
}

/* Il GABARITO ricostruito, un numero per asse: quello che la foglia di
   chiusura mette accanto al nominale. Si prende la prima catena di ogni
   asse — quella che parte dal fianco, il pezzo che piu somiglia al corpo. */
function reconstructedBBox(corpo, pieces, geometry) {
  var ch = reconstructCarcass(corpo, pieces, geometry), out = {}, i, e;
  for (i = 0; i < ch.length; i++) {
    e = ch[i];
    if (e.valoare_calculata == null) continue;
    if (out[e.axa] == null) out[e.axa] = e.valoare_calculata;
  }
  return { L: out.L, H: out.H, P: out.P };
}
/* un angolo e "fuori squadro" solo se e dichiarato e diverso da 90 */
function wallCot(v) { return isAngle(v) ? 1 / Math.tan(Math.max(45, Math.min(135, v)) * Math.PI / 180) : 0; }
function isAngle(v) { return typeof v === "number" && isFinite(v) && Math.abs(v - 90) > 0.01; }

/* --- GLI INVARIANTI PER RUOLO (Fase 3) -----------------------------------
 *
 * La chiusura di Fase 2 controlla il GABARITO: che i pezzi, rimessi insieme,
 * facciano il mobile ordinato. Non controlla che ogni pezzo sia quello
 * giusto per il suo posto. Un ripiano lungo quanto la luce interna INTERA
 * chiude il gabarito e non entra: il gioco se l'e mangiato nessuno.
 *
 * Qui c'e l'altra meta. Ogni regola dice tre cose: se e passata, con che
 * numeri, e quali pezzi riguarda. Torna la lista COMPLETA, non solo le
 * cadute: chi stampa la foglia di chiusura deve poter far vedere anche
 * quelle che tornano.
 *
 * `opts`:
 *   materials  { ruolo: {id,label,th} }  per dire QUALE materiale non torna
 *   thicknesses [n, ...]                 le grossezze che il progetto ha
 *   maxDim     n                         la cota oltre la quale un pezzo non
 *                                        e un pezzo (2800 di serie)
 * PURA: nessuno stato, nessun effetto.
 */
function validateInvariants(corpo, pieces, geometry, opts) {
  var out = [], o = opts || {}, G = geometry || {}, c = corpo || {};
  var W = +(c.W != null ? c.W : c.L), H = +c.H, D = +(c.D != null ? c.D : c.P);
  /* cu tavan înclinat, pila verticală se verifică pe corpul plat de la capătul scund (D-86) */
  if (G.slope) H = G.slope.H_lo;
  var rows = pieces || [];
  var maxDim = +o.maxDim > 0 ? +o.maxDim : 2800;

  /* `ok` ha TRE stati: true, false, e `null` = non applicabile. Una regola
     che non si puo applicare non e una regola passata: dirlo passata
     vorrebbe dire contare come verificato qualcosa che nessuno ha guardato.
     `failedInvariants` scarta solo i `false`. */
  function rule(id, regola, ok, valori, why, piese) {
    out.push({ id: id, regola: regola, ok: (ok === null ? null : !!ok),
               valori: valori || {}, why: why || "", piese_implicate: piese || [] });
  }
  /* le cote sono intere: uguale vuol dire uguale */
  function eq(a, b) { return a != null && b != null && Math.round(a) === Math.round(b); }

  var fianco = closureRow(rows, "fianco") || closureRow(rows, "fianco_sx");
  if (!fianco || !(W > 0 && H > 0 && D > 0)) return out;   /* non e una cassa */

  var base = closureBC(rows, "base"), cielo = closureBC(rows, "cielo");
  var back = closureRow(rows, "schienale");
  var tip = G.tip_schienale || "incassato";
  var spBack = back ? (back.sp != null ? +back.sp : +G.sp_schienale || 0) : 0;
  var spF = +G.sp_fianco || 0, spB = +G.sp_base || 0, spC = topSp(G);
  var inp = G.in || {};
  var h_base = +inp.h_base || 0;
  var P_fianco = alongAxis(fianco, "P");

  /* --- lo schienale e la profondita ------------------------------------ */
  if (tip === "applicato")
    rule("I1", "P_fianco == P_nom - sp_schienale",
      eq(P_fianco, D - spBack), { P_fianco: P_fianco, P_nom: D, sp_schienale: spBack },
      "Spate aplicat: laterala trebuie scurtata cu grosimea spatelui, altfel corpul iese mai adânc decât nominalul.",
      fianco.nomi);
  if (tip === "incassato") {
    rule("I2a", "P_fianco == P_nom",
      eq(P_fianco, D), { P_fianco: P_fianco, P_nom: D },
      "Spate încastrat: laterala merge până la planul din spate, nu se scurtează.",
      fianco.nomi);
    if (back && !back.backPart)
      rule("I2b", "L_schienale == L_nom - 2*sp_fianco",
        eq(alongAxis(back, "L"), W - 2 * spF),
        { L_schienale: alongAxis(back, "L"), L_nom: W, sp_fianco: spF },
        "Spate încastrat: intră între laterale, deci e mai îngust cu două grosimi de laterală.",
        back.nomi);
  }

  /* --- la pila verticale: zoccolo, base, ripiani, cielo -----------------
     Non e una tautologia: le quote dei ripiani vengono dal generatore, e
     la pila deve arrivare ESATTAMENTE sotto il cielo. */
  var rip = null, i, j;
  for (i = 0; i < rows.length; i++)
    if (rows[i].role === "ripiano" && rows[i].ys && rows[i].ys.length && !rows[i].partial) { rip = rows[i]; break; }
  var spRip = +G.sp_ripiano || 0;
  if (rip) {
    var ys = rip.ys.slice().sort(function (a, b) { return a - b; });
    var sumSp = ys.length * spRip;
    /* Le luci fra base, ripiani e cielo, una per una.
       NOTA sulla regola: «Σ H_interne + Σ sp_ripiani + sp_base + sp_cielo ==
       H_nom», presa alla lettera, e una TAUTOLOGIA — le luci interne sono
       DEFINITE come quello che resta, quindi la somma torna per qualunque
       quota dei ripiani, anche per un ripiano piazzato dentro il cielo.
       Quello che la regola vuole prendere davvero e una luce che sparisce:
       un ripiano fuori dal vano, o due alla stessa quota. Si controlla la
       somma E che ogni luce sia positiva; e la seconda che lavora. */
    var luci = 0, y0 = h_base + spB, minLuce = Infinity, l1;
    for (j = 0; j < ys.length; j++) {
      l1 = (ys[j] - spRip / 2) - y0;
      luci += l1; if (l1 < minLuce) minLuce = l1;
      y0 = ys[j] + spRip / 2;
    }
    l1 = (H - spC) - y0;
    luci += l1; if (l1 < minLuce) minLuce = l1;
    rule("I3", "Σ H_interne + Σ sp_ripiani + h_base + sp_base + sp_cielo == H_nom, si toate luminile > 0",
      eq(luci + sumSp + h_base + spB + spC, H) && minLuce > 0,
      { H_interne: Math.round(luci), sp_ripiani: Math.round(sumSp), h_base: h_base,
        sp_base: spB, sp_cielo: spC, H_nom: H, n_ripiani: ys.length,
        lumina_minima: Math.round(minLuce),
        total: Math.round(luci + sumSp + h_base + spB + spC) },
      minLuce <= 0
        ? "O poliță cade în afara golului sau peste alta: una dintre luminile interioare e nulă sau negativă."
        : "Pila verticală — soclu, bază, polițe, tavan — nu închide înălțimea corpului.",
      [rip.elemento].concat(base ? base.nomi : []).concat(cielo ? cielo.nomi : []));
  }

  /* --- i frontali e la larghezza --------------------------------------- */
  /* clapa de jos a unui front în două piese («Anta basculante (2/2)», D-174) are aceeași lățime ca cea de sus: lățimea se numără o singură dată */
  var fronts = rows.filter(function (r) { return r.role === "frontale" && !/basculante[^()]*\(2\/2\)\s*$/i.test(String(r.elemento || "")); });
  /* Due costruzioni a cui questa regola NON si applica, e si dice invece di
     farla cadere a vuoto:
       - le ante SCORREVOLI si sovrappongono, non si accostano: la somma
         delle larghezze e piu grande dell'apertura, ed e giusto cosi;
       - l'anta a TELAIO E VETRO non esce come un pezzo: escono i montanti e
         le traverse, che sono larghi 70, non quanto l'anta.
     Allentare la regola per farle passare vorrebbe dire non controllare piu
     nemmeno le ante normali. */
  var scorrevole = (c.type === "scorrevole" && +c.doors > 0);
  var telaio = (c.front === "vetro" || c.front === "shaker");
  /* ușa ESCAMOTABILĂ (pocket, U.17): intră în corp (inset) și are lățimea din formula producătorului (deschiderea interioară minus rosturile ei), nu din
     suma lățimilor + jocurile de ușă pe balamale: regula I4 de mai jos n-are ce măsura. Ce se verifică în schimb: nicio ușă mai lată decât deschiderea. */
  var pocket = fronts.length > 0 && fronts.every(function (r) { return /scomparsa/i.test(String(r.elemento || "")); });
  /* ante a COTE ASSOLUTE: due in basso e due in alto non si sommano sulla
     larghezza — la somma farebbe il doppio dell'apertura. Le controlla
     `validateLayout` (dentro il gabarito, nessuna sovrapposizione). */
  var esplicite = !!(c.fronts && c.fronts.length);
  var nA = 0, sumL = 0;
  for (i = 0; i < fronts.length; i++) {
    /* su un'anta curva la larghezza dell'ANTA e la corda; in distinta va lo
       sviluppo, che e piu lungo perche il pannello si piega dopo. */
    var l = (fronts[i].curve && fronts[i].curve.corda > 0)
      ? +fronts[i].curve.corda : alongAxis(fronts[i], "L");
    if (l == null) continue;
    nA += +fronts[i].pz || 0; sumL += l * (+fronts[i].pz || 0);
  }
  if (esplicite) {
    rule("I4", "Σ L_fronturi + Σ jocuri == L_nom", null,
      { motiv: "ante a cote assolute" },
      "Ușile au cote absolute (x, y, l, h): se verifică în validateLayout, nu prin suma lățimilor.",
      fronts.map(function (r) { return r.elemento; }));
  } else if (c.cuPartial) {
    /* U.17: unitate de colț cu parte oarbă — ușa acoperă numai deschiderea liberă; restul frontului îl închide corpul vecin */
    rule("I4", "Σ L_fronturi + Σ jocuri == L_nom", null,
      { motiv: "unita d angolo, parte cieca" },
      "Unitatea de colț: ușa acoperă numai deschiderea liberă; restul frontului e partea oarbă a colțului (o închide corpul vecin).",
      fronts.map(function (r) { return r.elemento; }));
  } else if (pocket) {
    var wMax = 0;
    fronts.forEach(function (r) { var l2 = alongAxis(r, "L"); if (l2 != null && l2 > wMax) wMax = l2; });
    rule("I4", "Σ L_fronturi + Σ jocuri == L_nom", wMax <= +G.L_int + 0.05,
      { motiv: "anta a scomparsa", L_usa_max: Math.round(wMax), L_int: G.L_int },
      "Ușa escamotabilă e mai lată decât deschiderea interioară a corpului.",
      fronts.map(function (r) { return r.elemento; }));
  } else if (scorrevole || telaio) {
    rule("I4", "Σ L_fronturi + Σ jocuri == L_nom", null,
      { motiv: scorrevole ? "ante scorrevoli" : "anta a telaio e vetro" },
      scorrevole
        ? "Ușile glisante se suprapun, nu se acostează: suma lățimilor e mai mare decât deschiderea, și e corect așa."
        : "Ușa cu ramă și sticlă nu iese ca o piesă: ies montanții și traversele, late de 70 mm, nu cât ușa.",
      fronts.map(function (r) { return r.elemento; }));
  } else if (nA > 0 && G.jocuri) {
    var gap = +G.jocuri.joc_frontale_laterale || 0, rev = +G.jocuri.reveal || 0;
    /* ante pieghevoli (D-87): ogni anta e un pacchetto di `fold` fogli, con FOLD_GAP_LEAF tra un foglio e l'altro
       (stessa costante di FOLD.gap_leaf in index.html, provata nel test) */
    var nf = ((c.front === "piena" || !c.front) && [2, 3, 4].indexOf(+c.fold) >= 0) ? +c.fold : 0;
    if (nf && nA !== (+c.doors || 0) * nf) nf = 0;   // fogli prea stretti: l'anta e rimasta normale (con avviso)
    var nPack = nf ? Math.round(nA / nf) : nA;
    var tot = sumL + (nPack - 1) * gap + 2 * rev + (nf ? nPack * (nf - 1) * FOLD_GAP_LEAF : 0);
    /* D-293: coloana de sertare LA VEDERE lângă uși. Ușile acoperă numai secțiunile rămase; fronturile de sertar închid restul.
       Fiecare coloană intră o singură dată în lățime (fronturile ei stau unul peste altul), cu rostul ei față de vecin. O coloană
       prinsă ÎNTRE uși rămâne eroare: fâșia ușilor o înghite, deci suma depășește lățimea. */
    var colS = facadeDrawerCols(c, rows), sumS = 0;
    if (colS.n) { sumS = colS.n * (colS.w + DRAW_GAP_COL); tot += sumS; }
    /* le ante escono arrotondate al mm: su una larghezza che non si divide
       esatta la somma non torna MAI al millesimo. Mezzo millimetro per anta
       e l'arrotondamento, non un errore. */
    /* D-330: pe un perete oblic L e măsurat la spate; fronturile închid lățimea din FAȚĂ (aceeași formulă ca `frontW` din generator) */
    var Wf = W - (+c.P || 0) * (wallCot(c.angL) + wallCot(c.angR));
    rule("I4", "Σ L_fronturi + Σ jocuri == L_nom",
      Math.abs(tot - Wf) <= (nA + colS.n) * 0.5 + 0.05,
      Object.assign({ L_fronturi: Math.round(sumL), n_fronturi: nA, joc: gap, reveal: rev,
        total: Math.round(tot), L_nom: Math.round(Wf * 10) / 10 }, colS.n ? { L_sertare: Math.round(sumS), n_coloane_sertare: colS.n } : {}),
      "Fronturile plus jocurile nu acoperă exact deschiderea: fie se ating, fie lasă un gol.",
      fronts.map(function (r) { return r.elemento; }));
  }

  /* --- i cassetti ------------------------------------------------------- */
  var cas = closureRow(rows, "cassetto_fianco");
  /* il sistema metallico non ha fianchi in pannello: l'unica riga «cassetto_fianco» e il
     retro, largo quanto la cassa (684 su un cassetto largo 747). Leggerla come profondita
     dava un falso I5 su ogni cassetto largo; la profondita sta nel fondo. */
  if (cas && cas.axis_mapping && cas.axis_mapping.lung && cas.axis_mapping.lung !== "P") cas = closureRow(rows, "cassetto_fondo");
  if (cas && G.P_cassetto_max != null) {
    var Pc = alongAxis(cas, "P");
    if (Pc != null)
      rule("I5", "P_cassetto <= P_int - rezerva_glisiera",
        Pc <= +G.P_cassetto_max + 0.05,
        { P_cassetto: Pc, P_int: G.P_int, rezerva_glisiera: G.rezerva_glisiera,
          max: G.P_cassetto_max },
        "Sertarul e mai adânc decât lasă ghidajul ales: nu intră până la capăt.",
        cas.nomi);
  }

  /* --- i ripiani -------------------------------------------------------- */
  /* un ripiano `flush` (quello che chiude il gradino) va a filo di
     proposito: la retrasare non lo riguarda. */
  /* D-256: il ripiano INCLINATO ha `larg` = profondità lungo la pendenza (d/cosθ,
     più lungo di P_int): non passa da I6/I7, ha la sua regola I6t qui sotto. */
  var ripAny = closureRow(rows.filter(function (r) { return !r.flush && !r.tilt; }), "ripiano");
  if (ripAny) {
    var Pr = alongAxis(ripAny, "P"), Lr = alongAxis(ripAny, "L");
    if (Pr != null)
      rule("I6", "P_ripiano <= P_fianco - retrasare_ripiano",
        Pr <= P_fianco - (+G.retrasare_ripiano || 0) + 0.05,
        { P_ripiano: Pr, P_fianco: P_fianco, retrasare: G.retrasare_ripiano },
        "Polița e mai adâncă decât lasă retrasarea: ajunge la fața corpului.",
        ripAny.nomi);
    /* su un corpo con tramezzi il ripiano e largo una SEZIONE, non tutta la
       luce interna: la regola si applica alla cota giusta. */
    /* un ripiano FISSO (`shelfType:"fisso"`, quello che la cucina mette fra le nicchie)
       sta incastrato a misura: il gioco dichiarato e 0, come in `derivePartitions`
       (`play`) e in `buildModule`. Pretendere `L_int - joc` su di lui segnava rosso
       un corpo giusto, senza che l'utente avesse niente da correggere. */
    var fixSh = c.shelfType === "fisso";
    var jocR = fixSh ? 0 : (+(G.jocuri && G.jocuri.joc_ripiano) || 0);
    var attesa = (inp.n_divisorio > 0 ? +G.sectiune_W : +G.L_int) - jocR;
    if (Lr != null)
      rule("I7", inp.n_divisorio > 0 ? "L_ripiano == sectiune_W - joc_ripiano"
                                     : "L_ripiano == L_int - joc_ripiano",
        Math.abs(Lr - attesa) <= 1,
        { L_ripiano: Lr, asteptat: Math.round(attesa),
          L_int: G.L_int, sectiune_W: G.sectiune_W,
          joc_ripiano: jocR, ripiano_fisso: fixSh,
          joc_mobil: G.jocuri && G.jocuri.joc_ripiano },
        "Polița nu are jocul declarat: fie freacă în laterale, fie joacă în gol.",
        ripAny.nomi);
  }

  /* D-256: ripiano inclinato — la proiezione orizzontale della pendenza
     (larg·cosθ) deve essere la profondità del ripiano, `ripiano_D`. */
  var tiltRows = rows.filter(function (r) { return r.role === "ripiano" && r.tilt && !r.flush; });
  if (tiltRows.length) {
    var tr0 = tiltRows[0], thr = +tr0.tilt.deg * Math.PI / 180;
    var proj = (+tr0.larg) * Math.cos(thr);
    rule("I6t", "larg_ripiano_inclinato * cos(θ) == ripiano_D",
      Math.abs(proj - (+G.ripiano_D)) <= 1,
      { larg: +tr0.larg, deg: +tr0.tilt.deg, proiezione: Math.round(proj * 10) / 10, ripiano_D: G.ripiano_D },
      "Polița înclinată nu are adâncimea declarată: proiecția pantei nu e adâncimea poliței.",
      tr0.nomi);
  }

  /* --- ogni pezzo: cote possibili, e grossezza = quella del suo materiale */
  var fuori = [], grossezze = [], estranee = [];
  var permesse = o.thicknesses || null;
  for (i = 0; i < rows.length; i++) {
    var r = rows[i];
    if (!r.role || r.role === "accessorio") continue;
    var L1 = +r.lung, L2 = +r.larg;
    if (!(L1 > 0) || !(L2 > 0) || L1 > maxDim || L2 > maxDim)
      fuori.push(r.elemento + " " + L1 + "×" + L2);
    /* la grossezza SCRITTA sul pezzo deve essere quella del materiale del
       suo ruolo. Se non lo e, uno dei due mente — e in segheria si taglia
       dalla lastra sbagliata. */
    /* un pezzo che porta un materiale SUO (il fondo del cassetto in HDF da
       5) ha gia la grossezza di quel materiale: confrontarla con quella del
       ruolo accuserebbe il pezzo giusto. */
    var key = (r.spSrc === "mat") ? null : ROLE_SP_KEY[r.role];
    if (key && r.sp != null && G[key] != null && !eq(r.sp, G[key])) {
      var m = (o.materials || {})[ROLE_MAT_OF[r.role] || ""] || null;
      grossezze.push({ pezzo: r.elemento, sp_pezzo: +r.sp, sp_material: +G[key],
                       material: (m && (m.label || m.id)) || "?" });
    }
    /* RESIDUO SCRITTO A MANO: una grossezza che non sta fra i materiali del
       progetto non viene da nessun materiale. Viene dal codice. */
    if (permesse && r.sp != null && permesse.indexOf(+r.sp) < 0)
      estranee.push(r.elemento + " " + r.sp + " mm");
  }
  rule("I8", "0 < cota <= " + maxDim, fuori.length === 0,
    { fuori: fuori.length },
    "Piese cu o cotă nulă, negativă sau mai mare decât placa: nu se pot tăia.",
    fuori);
  rule("I9", "sp_pezzo == sp_material(rol)", grossezze.length === 0,
    { discrepante: grossezze },
    grossezze.length
      ? ("Grosimea scrisă pe piesă nu e cea a materialului rolului: " +
         grossezze.map(function (g) {
           return g.pezzo + " " + g.sp_pezzo + " mm ≠ " + g.material + " " + g.sp_material + " mm";
         }).join(" · "))
      : "Grosimea fiecărei piese e cea a materialului alocat rolului ei.",
    grossezze.map(function (g) { return g.pezzo; }));
  if (permesse)
    rule("I10", "sp ∈ materialele proiectului", estranee.length === 0,
      { estranee: estranee, permesse: permesse },
      "O grosime care nu apare în niciun material al proiectului nu vine dintr-un material: vine din cod.",
      estranee);

  return out;
}
/* da che ruolo di pezzo si legge quale grossezza, e di quale materiale */
var ROLE_SP_KEY = {
  fianco: "sp_fianco", fianco_sx: "sp_fianco", fianco_dx: "sp_fianco",
  base: "sp_base", cielo: "sp_cielo", base_cielo: "sp_base", traversa_cielo: "sp_cielo",
  schienale: "sp_schienale", pannello_anta: "sp_schienale", ripiano: "sp_ripiano", portabottiglie_o: "sp_ripiano", portabottiglie_v: "sp_ripiano", divisorio: "sp_divisorio",
  zoccolo: "sp_zoccolo", frontale: "sp_frontale", traversa: "sp_frontale", blat: "sp_fianco",
  traversa_spate: "sp_fianco", filler: "sp_frontale", raft_tast: "sp_ripiano", raft_sub: "sp_ripiano", somiera_lat: "sp_fianco", somiera_cap: "sp_fianco", somiera_pan: "sp_ripiano", cutie_front: "sp_frontale", cutie_lat: "sp_fianco", cutie_fond: "sp_fianco",
  cassetto_frontale: "sp_frontale", cassetto_fianco: "sp_fianco",
  cassetto_fondo: "sp_fianco"
};
var ROLE_MAT_OF = {
  fianco: "fianco", fianco_sx: "fianco", fianco_dx: "fianco",
  base: "base", cielo: "cielo", base_cielo: "base", traversa_cielo: "cielo", schienale: "schienale", pannello_anta: "schienale",
  ripiano: "ripiano", portabottiglie_o: "ripiano", portabottiglie_v: "ripiano", divisorio: "divisorio", zoccolo: "zoccolo",
  frontale: "frontale", traversa: "frontale", cassetto_frontale: "frontale", blat: "fianco",
  traversa_spate: "fianco", filler: "frontale", raft_tast: "ripiano", raft_sub: "ripiano", somiera_lat: "fianco", somiera_cap: "fianco", somiera_pan: "ripiano", cutie_front: "frontale", cutie_lat: "fianco", cutie_fond: "fianco",
  cassetto_fianco: "fianco", cassetto_fondo: "fianco"
};
/* solo quelle cadute: e quello che guarda il cancello */
function failedInvariants(corpo, pieces, geometry, opts) {
  return validateInvariants(corpo, pieces, geometry, opts)
    .filter(function (r) { return r.ok === false; });
}

/* --- COTE ASSOLUTE: profilo di profondita, partizioni, ante, decupaje ----
 *
 * Il guasto che questo blocco ripara: un prompt con cote assolute («setto che
 * si ferma a 1539, tre ripiani a destra a 620, 926, 1232») non aveva un campo
 * dove atterrare. Il corpo sapeva solo «n sezioni uguali» e «n ripiani
 * equidistanti»: le cote venivano scartate in silenzio e usciva un altro
 * mobile, con due pezzi in meno.
 *
 * Qui le cote assolute diventano pezzi, con le stesse regole del resto:
 *   - le misure derivate escono da `deriveCarcass` (spessori, P_int,
 *     ripiano_D, treapta) — questo blocco decide solo DOVE stanno i pezzi;
 *   - riferimento unico: y = 0 al pavimento (il fondo del corpo, piedini
 *     compresi), x = 0 alla faccia esterna del fianco sinistro. La y di un
 *     ripiano e quella della sua faccia INFERIORE;
 *   - nessuna correzione silenziosa: una cota che non torna e un errore con
 *     il suo perche, mai un pezzo spostato per farla tornare.
 * PURE: entrano cote, escono cote ed errori.
 */
var LAYOUT_EPS = 0.05;
function nearMm(a, b) { return Math.abs(a - b) <= LAYOUT_EPS; }
/* una cota da stampare: precisione piena dentro, 0,1 mm solo in uscita */
function fmt01(v) { var r = Math.round(v * 10) / 10; return String(r).replace(/\.0$/, ""); }
function finiteNum(v) { return typeof v === "number" ? isFinite(v) : (v != null && v !== "" && isFinite(+v)); }

/* depthProfile: [{yFrom, yTo, depth}] -> il gradino che deriveCarcass sa
   gia costruire. Supportati: una zona sola (nessun gradino) e DUE zone con
   quella di sotto meno profonda — il gradino del muro in basso. Qualunque
   altro profilo e un errore dichiarato: un fianco a tre gradini non e un
   rettangolo con un decupaj d'angolo, e la fabbrica taglia solo a 90°. */
function depthProfileStep(profile, H, D) {
  var errors = [], out = { errors: errors, zones: [], D: null, stepH: 0, stepP: 0 };
  if (!Array.isArray(profile) || !profile.length) { errors.push("profilul de adâncime e gol"); return out; }
  var z = [], i, q;
  for (i = 0; i < profile.length; i++) {
    q = profile[i] || {};
    if (!finiteNum(q.yFrom) || !finiteNum(q.yTo) || !finiteNum(q.depth)) {
      errors.push("zona " + (i + 1) + ": yFrom, yTo și depth trebuie să fie numere"); continue; }
    if (!(+q.yTo > +q.yFrom)) { errors.push("zona " + (i + 1) + ": yTo (" + q.yTo + ") ≤ yFrom (" + q.yFrom + ")"); continue; }
    if (!(+q.depth > 0)) { errors.push("zona " + (i + 1) + ": adâncime " + q.depth + " ≤ 0"); continue; }
    z.push({ yFrom: +q.yFrom, yTo: +q.yTo, depth: +q.depth });
  }
  if (errors.length) return out;
  z.sort(function (a, b) { return a.yFrom - b.yFrom; });
  if (!nearMm(z[0].yFrom, 0))
    errors.push("prima zonă începe la " + z[0].yFrom + ", nu la 0 (pardoseala)");
  for (i = 1; i < z.length; i++)
    if (!nearMm(z[i].yFrom, z[i - 1].yTo))
      errors.push("zonele " + i + " și " + (i + 1) + " nu se ating: " + z[i - 1].yTo + " ≠ " + z[i].yFrom);
  if (H != null && !nearMm(z[z.length - 1].yTo, +H))
    errors.push("ultima zonă se termină la " + z[z.length - 1].yTo + ", nu la H = " + H);
  /* due zone consecutive con la stessa profondita sono una zona sola */
  var m = [z[0]];
  for (i = 1; i < z.length; i++) {
    if (nearMm(z[i].depth, m[m.length - 1].depth)) m[m.length - 1] = { yFrom: m[m.length - 1].yFrom, yTo: z[i].yTo, depth: z[i].depth };
    else m.push(z[i]);
  }
  out.zones = m;
  var Dmax = 0;
  for (i = 0; i < m.length; i++) if (m[i].depth > Dmax) Dmax = m[i].depth;
  out.D = Dmax;
  if (D != null && !nearMm(+D, Dmax))
    errors.push("P = " + D + " dar adâncimea maximă din profil e " + Dmax);
  if (m.length === 2 && m[0].depth < m[1].depth) {
    out.stepH = m[1].yFrom; out.stepP = m[1].depth - m[0].depth;
  } else if (m.length > 1) {
    errors.push("profil nesuportat: e acceptată o singură treaptă, jos (zona de jos mai puțin adâncă). " +
      "Profilul are " + m.length + " zone: " + m.map(function (r) { return r.yFrom + "–" + r.yTo + ":" + r.depth; }).join(", "));
  }
  return out;
}

/* Le partizioni a cote assolute.
     { type:'setto',   x:'center'|mm, yStart, yEnd, depth? }
     { type:'ripiano', y, span:'full'|'left'|'right'|[xFrom,xTo], depth? }
   x di un setto = la sua faccia SINISTRA; 'center' = in mezzo al corpo.
   Un setto che non parte dalla base o non arriva al cielo deve poggiare su un
   ripiano (o reggerne uno): altrimenti galleggia, ed e un errore. */
function derivePartitions(G, partitions, opts) {
  var o = opts || {}, errors = [], setti = [], ripiani = [];
  var inp = G.in, W = inp.W, H = inp.H, sp = G.sp, ex = G.exact;
  var tF = sp.fianco, tD = sp.divisorio, tR = sp.ripiano;
  var xIn0 = tF, xIn1 = W - tF;
  var yIn0 = inp.h_base + sp.base, yIn1 = H - topSp(G);
  var TR = G.treapta, stepOn = !!(TR && TR.activa);
  /* la profondita utile: dal piano interno (davanti allo schienale) al
     filo anteriore. In cava include l'arretramento della cava. */
  var Pint = ex.P_int, ripD = ex.ripiano_D;
  var play = o.shelfFix ? 0 : inp.clearance_ripiano;
  var list = Array.isArray(partitions) ? partitions : [];
  var i, j, q, tag;

  for (i = 0; i < list.length; i++) {
    q = list[i];
    if (!q || (q.type !== "setto" && q.type !== "ripiano"))
      errors.push("partiția " + (i + 1) + ": tip necunoscut " + JSON.stringify(q && q.type));
  }

  for (i = 0; i < list.length; i++) {
    q = list[i]; if (!q || q.type !== "setto") continue;
    tag = "setto " + (i + 1);
    var sx0 = (q.x == null || q.x === "center") ? (W - tD) / 2 : +q.x;
    var sy0 = q.yStart == null ? yIn0 : +q.yStart, sy1 = q.yEnd == null ? yIn1 : +q.yEnd;
    if (!isFinite(sx0) || !isFinite(sy0) || !isFinite(sy1)) { errors.push(tag + ": x / yStart / yEnd nu sunt numere"); continue; }
    if (sx0 < xIn0 + 1 || sx0 + tD > xIn1 - 1)
      errors.push(tag + ": x = " + fmt01(sx0) + " iese din lumina interioară (" + fmt01(xIn0) + "–" + fmt01(xIn1 - tD) + ")");
    if (sy0 < yIn0 - LAYOUT_EPS) errors.push(tag + ": pornește la " + fmt01(sy0) + ", sub fața bazei (" + fmt01(yIn0) + ")");
    if (sy1 > yIn1 + LAYOUT_EPS) errors.push(tag + ": se oprește la " + fmt01(sy1) + ", peste fața tavanului (" + fmt01(yIn1) + ")");
    if (!(sy1 - sy0 > 0)) { errors.push(tag + ": yEnd ≤ yStart"); continue; }
    var sd = q.depth != null ? +q.depth : Pint;
    if (!(sd > 0) || sd > Pint + LAYOUT_EPS) errors.push(tag + ": adâncime " + fmt01(sd) + " (maxim " + fmt01(Pint) + ")");
    var notch = null;
    if (stepOn && sy0 < TR.H - LAYOUT_EPS) {
      /* tutto sotto il gradino: il setto e semplicemente meno profondo */
      var cut = TR.P - (Pint - sd);
      if (sy1 <= TR.H + LAYOUT_EPS) { if (cut > 0) sd -= cut; }
      else if (cut > 0) notch = { h: TR.H - sy0, w: cut, corner: "back-bottom", derived: true };
    }
    setti.push({ n: i + 1, x0: sx0, x1: sx0 + tD, y0: sy0, y1: sy1, H: sy1 - sy0, D: sd, notch: notch,
                 partial: !(nearMm(sy0, yIn0) && nearMm(sy1, yIn1)) });
  }
  for (i = 0; i < setti.length; i++) for (j = i + 1; j < setti.length; j++) {
    var a = setti[i], b = setti[j];
    if (a.x0 < b.x1 - LAYOUT_EPS && b.x0 < a.x1 - LAYOUT_EPS && a.y0 < b.y1 - LAYOUT_EPS && b.y0 < a.y1 - LAYOUT_EPS)
      errors.push("setto " + a.n + " și setto " + b.n + " se suprapun");
  }

  for (i = 0; i < list.length; i++) {
    q = list[i]; if (!q || q.type !== "ripiano") continue;
    tag = "ripiano " + (i + 1);
    if (!finiteNum(q.y)) { errors.push(tag + ": lipsește cota y"); continue; }
    var ya = +q.y, yb = ya + tR;
    tag += " @" + fmt01(ya);
    if (ya < yIn0 - LAYOUT_EPS || yb > yIn1 + LAYOUT_EPS) {
      errors.push(tag + ": în afara golului interior (" + fmt01(yIn0) + "–" + fmt01(yIn1 - tR) + ")"); continue; }
    /* i setti che ATTRAVERSANO la fascia del ripiano: quelli che la toccano
       solo (finiscono esattamente sotto di lui) lo reggono, non lo tagliano */
    var cross = setti.filter(function (s) { return s.y0 < yb - LAYOUT_EPS && s.y1 > ya + LAYOUT_EPS; })
                     .sort(function (s1, s2) { return s1.x0 - s2.x0; });
    var span = q.span == null ? "full" : q.span, rx0, rx1, lbl;
    if (span === "full") {
      if (cross.length) { errors.push(tag + ": traversant, dar setto " + cross[0].n + " (" + fmt01(cross[0].y0) + "–" + fmt01(cross[0].y1) + ") trece prin el"); continue; }
      rx0 = xIn0; rx1 = xIn1; lbl = "full";
    } else if (span === "left" || span === "right") {
      if (!cross.length) { errors.push(tag + ": '" + span + "' cere un setto activ la această cotă, și nu există niciunul"); continue; }
      if (span === "left") { rx0 = xIn0; rx1 = cross[0].x0; } else { rx0 = cross[cross.length - 1].x1; rx1 = xIn1; }
      lbl = span;
    } else if (Array.isArray(span) && span.length === 2 && finiteNum(span[0]) && finiteNum(span[1])) {
      rx0 = +span[0]; rx1 = +span[1]; lbl = "x";
      var lefts = [xIn0].concat(cross.map(function (s) { return s.x1; }));
      var rights = [xIn1].concat(cross.map(function (s) { return s.x0; }));
      var okL = lefts.some(function (v) { return nearMm(v, rx0); }), okR = rights.some(function (v) { return nearMm(v, rx1); });
      var inside = cross.some(function (s) { return s.x0 > rx0 + LAYOUT_EPS && s.x1 < rx1 - LAYOUT_EPS; });
      if (!(rx1 > rx0) || !okL || !okR || inside) {
        errors.push(tag + ": [" + fmt01(rx0) + ", " + fmt01(rx1) + "] nu se sprijină pe o laterală sau pe un setto la ambele capete"); continue; }
    } else { errors.push(tag + ": span necunoscut " + JSON.stringify(span)); continue; }

    var rd, flush = false, avail = Pint;
    if (stepOn && yb <= TR.H + LAYOUT_EPS) avail = Pint - TR.P;
    if (stepOn && ya < TR.H - LAYOUT_EPS && yb > TR.H + LAYOUT_EPS) {
      errors.push(tag + ": taie treapta de la " + fmt01(TR.H) + " (fâșia " + fmt01(ya) + "–" + fmt01(yb) + ")"); continue; }
    if (q.depth != null) {
      rd = +q.depth;
      if (!(rd > 0) || rd > avail + LAYOUT_EPS) { errors.push(tag + ": adâncime " + fmt01(rd) + " (maxim " + fmt01(avail) + ")"); continue; }
      flush = nearMm(rd, avail);
    } else if (stepOn && nearMm(ya, TR.H)) {
      /* IL RIPIANO SUL GRADINO lo chiude: va dal piano dello schienale alto
         fino al filo, senza arretramento — copre la battuta dello schienale
         basso, che altrimenti resta a vista. */
      rd = Pint; flush = true;
    } else {
      rd = (stepOn && yb <= TR.H + LAYOUT_EPS) ? ripD - TR.P : ripD;
    }
    ripiani.push({ n: i + 1, y: ya, y1: yb, x0: rx0, x1: rx1, W: (rx1 - rx0) - play, D: rd, span: lbl, flush: flush,
                   partial: !(nearMm(rx0, xIn0) && nearMm(rx1, xIn1)) });
  }
  for (i = 0; i < ripiani.length; i++) for (j = i + 1; j < ripiani.length; j++) {
    var r1 = ripiani[i], r2 = ripiani[j];
    if (r1.x0 < r2.x1 - LAYOUT_EPS && r2.x0 < r1.x1 - LAYOUT_EPS && r1.y < r2.y1 - LAYOUT_EPS && r2.y < r1.y1 - LAYOUT_EPS)
      errors.push("ripiano " + r1.n + " și ripiano " + r2.n + " se suprapun (" + fmt01(r1.y) + " / " + fmt01(r2.y) + ")");
  }
  /* un setto che non tocca base e cielo deve poggiare su qualcosa e reggere
     qualcosa: sotto, la faccia superiore di un ripiano; sopra, quella
     inferiore. Un setto sospeso nel vuoto e una cota letta male. */
  setti.forEach(function (s) {
    function covers(r) { return r.x0 <= s.x0 + LAYOUT_EPS && r.x1 >= s.x1 - LAYOUT_EPS; }
    if (!nearMm(s.y1, yIn1) && !ripiani.some(function (r) { return nearMm(r.y, s.y1) && covers(r); }))
      errors.push("setto " + s.n + " se oprește la " + fmt01(s.y1) + " și nu e niciun ripiano (sau tavanul) deasupra lui");
    if (!nearMm(s.y0, yIn0) && !ripiani.some(function (r) { return nearMm(r.y1, s.y0) && covers(r); }))
      errors.push("setto " + s.n + " pornește de la " + fmt01(s.y0) + " și nu stă nici pe bază, nici pe un ripiano");
  });
  return { errors: errors, setti: setti, ripiani: ripiani,
           box: { xIn0: xIn0, xIn1: xIn1, yIn0: yIn0, yIn1: yIn1 } };
}

/* `fixed:true` (D-297) = panou frontal fix: aceleași cote și aceleași controale ca o ușă, dar fără balama, mâner sau mișcare.
   Le ante a cote assolute: {x, y, w, h, hinge}. x dalla faccia esterna del
   fianco sinistro, y dal pavimento. Dentro il gabarito, nessuna
   sovrapposizione. L'anta puo arrivare fino al filo del corpo, non oltre. */
function validateFronts(fronts, W, H) {
  var errors = [], out = [], i, j, f;
  if (!Array.isArray(fronts)) return { errors: errors, fronts: out };
  for (i = 0; i < fronts.length; i++) {
    f = fronts[i] || {};
    var tag = "anta " + (i + 1);
    if (!finiteNum(f.x) || !finiteNum(f.y) || !finiteNum(f.w) || !finiteNum(f.h)) { errors.push(tag + ": x, y, w, h trebuie să fie numere"); continue; }
    var o = { n: i + 1, x: +f.x, y: +f.y, w: +f.w, h: +f.h, hinge: (f.hinge === "left" || f.hinge === "right") ? f.hinge : null, handle: f.handle === "none" ? "none" : null };
    if (f.fixed === true) { o.fixed = true; o.hinge = null; o.handle = "none"; }
    /* D-298: înălțimea centrului mânerului acestei uși, în cotele corpului */
    if (f.hy != null && !o.fixed) { if (finiteNum(f.hy) && +f.hy >= o.y + 15 && +f.hy <= o.y + o.h - 15) o.hy = +f.hy; else errors.push(tag + ": mânerul la " + f.hy + " mm iese din ușă (" + fmt01(o.y) + "–" + fmt01(o.y + o.h) + ")"); }
    /* D-307: balamalele acestei uși, în cotele corpului; `hgs` iese de la marginea de jos a ușii */
    if (Array.isArray(f.hgs) && f.hgs.length && !o.fixed) {
      var hl = f.hgs.map(function (v) { return Math.round((+v - o.y) * 10) / 10; }).sort(function (x, y) { return x - y; });
      if (hl.length < 2 || hl.length > HNG.max || hl.some(function (y, q) { return !(y >= HNG.edge && y <= o.h - HNG.edge) || (q && y - hl[q - 1] < HNG.sep); }))
        errors.push(tag + ": balamalele la " + f.hgs.join(" / ") + " mm nu au loc pe ușă (" + fmt01(o.y) + "–" + fmt01(o.y + o.h) + "; minimum " + HNG.edge + " mm până la margine și " + HNG.sep + " mm între ele)");
      else o.hgs = hl;
    }
    if (!(o.w >= 60 && o.h >= 60)) errors.push(tag + ": " + fmt01(o.w) + "×" + fmt01(o.h) + " e sub 60 mm");
    if (o.x < -LAYOUT_EPS || o.y < -LAYOUT_EPS || o.x + o.w > W + LAYOUT_EPS || o.y + o.h > H + LAYOUT_EPS)
      errors.push(tag + ": " + fmt01(o.w) + "×" + fmt01(o.h) + " la (" + fmt01(o.x) + ", " + fmt01(o.y) + ") iese din gabaritul " + W + "×" + H);
    if (f.hinge != null && !o.hinge && !o.fixed) errors.push(tag + ": balama '" + f.hinge + "' — doar left / right");
    /* grilele de aerisire (D-103): decupaje prin ușă, în cotele ușii. Numai la ușile cu cote absolute. */
    if (f.vents != null) { var vr = resolveVents(f.vents, o, tag, errors); if (vr.length) o.vents = vr; }
    out.push(o);
  }
  for (i = 0; i < out.length; i++) for (j = i + 1; j < out.length; j++) {
    var a = out[i], b = out[j];
    if (a.x < b.x + b.w - LAYOUT_EPS && b.x < a.x + a.w - LAYOUT_EPS && a.y < b.y + b.h - LAYOUT_EPS && b.y < a.y + a.h - LAYOUT_EPS)
      errors.push("anta " + a.n + " și anta " + b.n + " se suprapun");
  }
  return { errors: errors, fronts: out };
}

/* I decupaje d'angolo sui pezzi verticali (fianchi, setti). Il pezzo resta in
   distinta al suo RETTANGOLO pieno: la fabbrica taglia a 90°, il decupaj va
   sul PDF e sull'etichetta come linea guida, nella stessa forma dell'intaglio
   del gradino (`scasso`, x lungo la lunghezza dal basso, y lungo la larghezza
   dal filo posteriore). w = lungo la profondita, h = lungo l'altezza. */
var CUT_CORNERS = { "back-bottom": "jos-spate", "front-bottom": "jos-fata",
                    "back-top": "sus-spate", "front-top": "sus-fata" };
var CUT_TARGETS = ["fianchi", "setti"];
function cutToScasso(c, lung, larg) {
  var top = /top$/.test(c.corner), front = /^front/.test(c.corner);
  return { l: Math.round(c.h), w: Math.round(c.w),
           x: Math.round(top ? lung - c.h : 0), y: Math.round(front ? larg - c.w : 0),
           forma: "L", rif: CUT_CORNERS[c.corner] };
}
/* derivati (dal gradino) + espliciti (dal testo) per UN pezzo. Lo stesso
   angolo detto due volte con due misure diverse e un errore: vuol dire che il
   testo e il profilo di profondita descrivono due mobili diversi. */
function mergeCuts(tag, derived, explicit, lung, larg, errors) {
  var byCorner = {}, out = [], i, c;
  for (i = 0; i < derived.length; i++) byCorner[derived[i].corner] = derived[i];
  for (i = 0; i < explicit.length; i++) {
    c = explicit[i];
    if (!(c.w > 0 && c.h > 0) || c.w >= larg || c.h >= lung) {
      errors.push(tag + ": decupaj înălțime " + fmt01(c.h) + " × adâncime " + fmt01(c.w) + " nu încape în piesa " +
        fmt01(lung) + " (înălțime) × " + fmt01(larg) + " (adâncime)"); continue; }
    var d = byCorner[c.corner];
    if (d && d.derived) {
      if (!nearMm(Math.round(d.h), Math.round(c.h)) || !nearMm(Math.round(d.w), Math.round(c.w)))
        errors.push(tag + ": decupaj " + c.corner + " " + fmt01(c.h) + "×" + fmt01(c.w) +
          " (înălțime × adâncime) din text ≠ " + fmt01(d.h) + "×" + fmt01(d.w) + " cerut de profilul de adâncime");
      continue;   /* uguale: e lo stesso decupaj, una volta sola */
    }
    if (d) { errors.push(tag + ": două decupaje pe colțul " + c.corner); continue; }
    byCorner[c.corner] = c;
  }
  for (var k in CUT_CORNERS) if (byCorner[k]) out.push(cutToScasso(byCorner[k], lung, larg));
  return out;
}
function normCustomCuts(list, errors) {
  var out = [];
  (Array.isArray(list) ? list : []).forEach(function (c, i) {
    c = c || {};
    var tag = "decupaj " + (i + 1);
    if (CUT_TARGETS.indexOf(c.on) < 0) { errors.push(tag + ": piesa '" + c.on + "' — doar " + CUT_TARGETS.join(" / ")); return; }
    if (!CUT_CORNERS[c.corner]) { errors.push(tag + ": colțul '" + c.corner + "' necunoscut"); return; }
    if (!finiteNum(c.w) || !finiteNum(c.h)) { errors.push(tag + ": w și h trebuie să fie numere"); return; }
    out.push({ on: c.on, corner: c.corner, w: +c.w, h: +c.h });
  });
  return out;
}

/* I BLOCCHI DI CASSETTI a cote assolute (U.4). Un blocco = una colonna di
   cassetti IN una colonna del corpo, fra due setti (o fra un setto e un
   fianco), alta fra due quote: `{ col, yStart, yEnd, n | heights, nl, inner }`.
   `col` si conta da sinistra fra i setti che tagliano la zona (un setto
   parziale conta solo dove c'e). Il blocco non e un pannello: non cambia la
   chiusura del gabarito; deve pero stare in una luce reale — fra la base, un
   ripiano e il cielo — senza che un ripiano o un setto gli passi dentro.
   Ritorna `{ errors, blocks }`, con ogni blocco gia in cote finite. */
function deriveDrawerBlocks(G, blocks, parts) {
  var errors = [], out = [];
  if (!Array.isArray(blocks) || !blocks.length) return { errors: errors, blocks: out };
  var inp = G.in, W = inp.W, H = inp.H, sp = G.sp, tF = sp.fianco;
  var yIn0 = inp.h_base + sp.base, yIn1 = H - topSp(G);
  var setti = parts ? parts.setti : [], rip = parts ? parts.ripiani : [];
  var TR = G.treapta, stepOn = !!(TR && TR.activa);
  blocks.forEach(function (q, i) {
    q = q || {};
    var tag = "sertare " + (i + 1);
    var col = Math.round(+q.col);
    var ys = +q.yStart, ye = +q.yEnd;
    var hs = Array.isArray(q.heights) && q.heights.length ? q.heights.map(Number) : null;
    var N = q.n != null ? Math.round(+q.n) : (hs ? hs.length : NaN);
    if (!(col >= 1)) { errors.push(tag + ": coloana (col) trebuie să fie ≥ 1"); return; }
    if (!finiteNum(ys) || !finiteNum(ye)) { errors.push(tag + ": yStart și yEnd trebuie să fie numere"); return; }
    if (!(N >= 1 && N <= 8)) { errors.push(tag + ": numărul de sertare trebuie să fie între 1 și 8"); return; }
    if (hs && hs.some(function (h) { return !(h >= 20); })) { errors.push(tag + ": fiecare înălțime de front trebuie să fie ≥ 20 mm"); return; }
    if (hs && hs.length > N) { errors.push(tag + ": " + hs.length + " înălțimi pentru " + N + " sertare"); return; }
    if (ye - ys < 40) { errors.push(tag + ": zona " + fmt01(ys) + "–" + fmt01(ye) + " e sub 40 mm"); return; }
    if (ys < yIn0 - LAYOUT_EPS || ye > yIn1 + LAYOUT_EPS) {
      errors.push(tag + ": zona " + fmt01(ys) + "–" + fmt01(ye) + " iese din lumina interioară (" + fmt01(yIn0) + "–" + fmt01(yIn1) + ")");
      return;
    }
    if (stepOn && ys < TR.H - LAYOUT_EPS) { errors.push(tag + ": sertarele sub treapta din perete nu sunt suportate încă"); return; }
    /* coloana: fetele setturilor care taie zona */
    var ym = (ys + ye) / 2;
    var cut = setti.filter(function (st) { return st.y0 < ym && st.y1 > ym; }).sort(function (a, b) { return a.x0 - b.x0; });
    var faces = [tF]; cut.forEach(function (st) { faces.push(st.x0, st.x1); }); faces.push(W - tF);
    var ncol = cut.length + 1;
    if (col > ncol) { errors.push(tag + ": coloana " + col + ", dar la această înălțime sunt doar " + ncol); return; }
    var x0 = faces[2 * (col - 1)], x1 = faces[2 * (col - 1) + 1];
    /* un setto care incepe sau se opreste IN zona taie blocul */
    setti.forEach(function (st) {
      var touches = st.x1 > x0 - LAYOUT_EPS && st.x0 < x1 + LAYOUT_EPS;
      var starts = st.y0 > ys + LAYOUT_EPS && st.y0 < ye - LAYOUT_EPS, ends = st.y1 > ys + LAYOUT_EPS && st.y1 < ye - LAYOUT_EPS;
      if (touches && (starts || ends)) errors.push(tag + ": setto " + st.n + " se oprește în zona sertarelor");
    });
    /* un ripiano care trece prin zona */
    rip.forEach(function (r) {
      if (r.x0 < x1 - LAYOUT_EPS && r.x1 > x0 + LAYOUT_EPS && r.y < ye - LAYOUT_EPS && r.y1 > ys + LAYOUT_EPS)
        errors.push(tag + ": ripiano " + r.n + " (" + fmt01(r.y) + "–" + fmt01(r.y1) + ") trece prin zona sertarelor " + fmt01(ys) + "–" + fmt01(ye));
    });
    out.push({ n: i + 1, col: col, x0: x0, x1: x1, w: x1 - x0, yStart: ys, yEnd: ye, N: N,
               hs: hs, nl: q.nl != null ? Math.round(+q.nl) : 0, inner: !!q.inner,
               outerL: nearMm(x0, tF), outerR: nearMm(x1, W - tF) });
  });
  /* due blocchi nella stessa luce non si sovrappongono */
  for (var a = 0; a < out.length; a++) for (var b = a + 1; b < out.length; b++) {
    var A = out[a], B = out[b];
    if (A.x0 < B.x1 - LAYOUT_EPS && B.x0 < A.x1 - LAYOUT_EPS && A.yStart < B.yEnd - LAYOUT_EPS && B.yStart < A.yEnd - LAYOUT_EPS)
      errors.push("sertarele " + A.n + " și sertarele " + B.n + " se suprapun");
  }
  return { errors: errors, blocks: out };
}

/* IL CONTROLLO PRIMA DI GENERARE. Dice, per un corpo con cote assolute:
     - gli errori (bloccanti): una cota che non ha dove stare, un pezzo che
       galleggia, due pezzi che si sovrappongono;
     - le CATENE: la pila verticale di ogni colonna e quella orizzontale di
       ogni fascia, scritte come le scrive il falegname
       («20 + 19 + 1500 + 19 + 342 + 19 + 342 + 19 = 2280»);
     - le partizioni, le ante e i decupaje gia risolti in cote di pezzo.
   `G` e l'uscita di deriveCarcass sullo stesso corpo. */
/* Cota liberă dintre două rafturi, editată ca număr (D-148). Mută UN raft de
   pe `partitions` (cote absolute): cel de deasupra golului, iar dacă golul se
   oprește în tavan, cel de dedesubt. `gap` = {y0,y1} din dimensionSpec (mm de la
   pardoseală), `tR` = grosimea raftului. Nu valideză nimic: apelantul trece
   rezultatul prin validateLayout. */
function retargetGap(partitions, gap, newH, tR) {
  var list = Array.isArray(partitions) ? partitions : [];
  var h = Math.round(+newH * 10) / 10;
  if (!(h > 0) || !isFinite(h)) return { error: "bad" };
  var full = function (q) { return q && q.type === "ripiano" && (q.span == null || q.span === "full") && isFinite(+q.y); };
  var up = -1, lo = -1, i;
  for (i = 0; i < list.length; i++) if (full(list[i]) && Math.abs(+list[i].y - gap.y1) < 0.6) up = i;
  for (i = 0; i < list.length; i++) if (full(list[i]) && Math.abs(+list[i].y + tR - gap.y0) < 0.6) lo = i;
  var idx = up >= 0 ? up : lo;
  if (idx < 0) return { error: "noShelf" };
  var y = up >= 0 ? gap.y0 + h : gap.y1 - h - tR;
  var out = list.map(function (q, k) { return k === idx ? Object.assign({}, q, { y: Math.round(y * 10) / 10 }) : q; });
  return { partitions: out, moved: idx };
}

function validateLayout(cfg, G, opts) {
  var c = cfg || {}, o = opts || {}, errors = [], warnings = [];
  var hasP = Array.isArray(c.partitions) && c.partitions.length > 0;
  var hasF = Array.isArray(c.fronts) && c.fronts.length > 0;
  var hasC = Array.isArray(c.customCuts) && c.customCuts.length > 0;
  var hasD = Array.isArray(c.depthProfile) && c.depthProfile.length > 0;
  var hasB = Array.isArray(c.drawerBlocks) && c.drawerBlocks.length > 0;
  var out = { errors: errors, warnings: warnings, active: hasP || hasF || hasC || hasD || hasB,
              parts: null, fronts: [], drawers: [], cuts: { fianchi: [], setti: [] }, chains: { V: [], H: [] } };
  if (!out.active) return out;
  var type = c.type || "standard";
  if (type !== "standard") {
    errors.push("cotele absolute (partitions / fronts / depthProfile / customCuts) sunt suportate doar pe tipologia standard, nu pe '" + type + "'");
    return out;
  }
  var inp = G.in, W = inp.W, H = inp.H, sp = G.sp;
  if (hasP) {
    if (+c.drawers > 0) errors.push("«Cassetti/sez.» nu se combină cu partiții la cote absolute: pune sertarele în `drawerBlocks`, pe coloană, la cotă");
    out.parts = derivePartitions(G, c.partitions, { shelfFix: c.shelfType === "fisso" });
    errors.push.apply(errors, out.parts.errors);
  }
  if (hasB) {
    if (+c.drawers > 0 && !hasP) errors.push("«Cassetti/sez.» nu se combină cu `drawerBlocks`: scoate unul dintre ele");
    var DB = deriveDrawerBlocks(G, c.drawerBlocks, out.parts);
    out.drawers = DB.blocks; errors.push.apply(errors, DB.errors);
  }
  if (hasF) {
    if (c.front === "vetro" || c.front === "shaker" || c.front === "curvo")
      errors.push("ușile cu cote absolute sunt doar panouri pline (front '" + c.front + "' nu e suportat)");
    var VF = validateFronts(c.fronts, W, H);
    out.fronts = VF.fronts; errors.push.apply(errors, VF.errors);
  }
  /* i decupaje, pezzo per pezzo: fianchi e setti */
  var cuts = normCustomCuts(c.customCuts, errors);
  var TR = G.treapta;
  var fDerived = (TR && TR.activa && TR.intaglio_fianco.H > 0 && TR.intaglio_fianco.P > 0)
    ? [{ corner: "back-bottom", h: TR.intaglio_fianco.H, w: TR.intaglio_fianco.P, derived: true }] : [];
  out.cuts.fianchi = mergeCuts("fianchi", fDerived, cuts.filter(function (x) { return x.on === "fianchi"; }),
                               G.H_fianco, G.D_fianco, errors);
  var sCuts = cuts.filter(function (x) { return x.on === "setti"; });
  var setti = out.parts ? out.parts.setti : [];
  if (sCuts.length && !setti.length) errors.push("decupaj pe setti, dar corpul nu are niciun setto");
  out.cuts.setti = setti.map(function (s) {
    return mergeCuts("setto " + s.n, s.notch ? [s.notch] : [], sCuts, s.H, s.D, errors);
  });

  /* --- le catene -------------------------------------------------------- */
  var yIn0 = inp.h_base + sp.base, rip = out.parts ? out.parts.ripiani : [];
  var faces = [sp.fianco, W - sp.fianco];
  setti.forEach(function (s) { faces.push(s.x0, s.x1); });
  faces = faces.sort(function (a, b) { return a - b; });
  var cols = [];
  for (var i = 0; i + 1 < faces.length; i += 2) if (faces[i + 1] - faces[i] > LAYOUT_EPS) cols.push((faces[i] + faces[i + 1]) / 2);
  cols.forEach(function (xm, ci) {
    var slabs = [{ y0: inp.h_base, y1: yIn0, what: "base" }];
    rip.forEach(function (r) { if (r.x0 < xm && r.x1 > xm) slabs.push({ y0: r.y, y1: r.y1, what: "ripiano " + r.n }); });
    if (topSp(G) > 0) slabs.push({ y0: H - topSp(G), y1: H, what: "cielo" });
    slabs.sort(function (a, b) { return a.y0 - b.y0; });
    var terms = [], y = 0, ok = true;
    if (inp.h_base > 0) { terms.push(inp.h_base); y = inp.h_base; }
    slabs.forEach(function (sl) {
      var gap = sl.y0 - y;
      if (gap < -LAYOUT_EPS) { ok = false; errors.push("coloana " + (ci + 1) + ": " + sl.what + " intră în piesa de dedesubt (" + fmt01(gap) + " mm)"); }
      else if (gap > LAYOUT_EPS) terms.push(gap);
      else if (y > 0 && sl.what !== "base") { ok = false; errors.push("coloana " + (ci + 1) + ": " + sl.what + " nu lasă nicio lumină sub el"); }
      terms.push(sl.y1 - sl.y0); y = sl.y1;
    });
    /* fara tavan (D-72) stiva se opreste la ultimul pannello: ce ramane pana
       la marginea de sus e luce libera, nu o piesa care lipseste */
    if (H - y > LAYOUT_EPS) { terms.push(H - y); y = H; }
    var tot = terms.reduce(function (s, v) { return s + v; }, 0);
    if (!nearMm(tot, H)) { ok = false; errors.push("coloana " + (ci + 1) + ": suma verticală " + fmt01(tot) + " ≠ H " + H); }
    out.chains.V.push({ col: ci + 1, x: xm, ok: ok, total: tot, nominal: H, terms: terms.slice(),
                        text: terms.map(fmt01).join(" + ") + " = " + fmt01(tot) });
  });
  var ev = [yIn0, H - topSp(G)];
  setti.forEach(function (s) { ev.push(s.y0, s.y1); });
  ev = ev.filter(function (v, k, a) { return a.findIndex(function (u) { return nearMm(u, v); }) === k; })
         .sort(function (a, b) { return a - b; });
  for (var e = 0; e + 1 < ev.length; e++) {
    var ym = (ev[e] + ev[e + 1]) / 2;
    var xs = setti.filter(function (s) { return s.y0 < ym && s.y1 > ym; }).sort(function (a, b) { return a.x0 - b.x0; });
    var terms2 = [sp.fianco], x = sp.fianco, ok2 = true;
    xs.forEach(function (s) {
      var gap = s.x0 - x;
      if (gap <= LAYOUT_EPS) ok2 = false;
      terms2.push(gap, s.x1 - s.x0); x = s.x1;
    });
    terms2.push(W - sp.fianco - x, sp.fianco);
    var tot2 = terms2.reduce(function (s, v) { return s + v; }, 0);
    if (!nearMm(tot2, W)) ok2 = false;
    out.chains.H.push({ y0: ev[e], y1: ev[e + 1], ok: ok2, total: tot2, nominal: W, terms: terms2.slice(),
                        text: terms2.map(fmt01).join(" + ") + " = " + fmt01(tot2) });
  }
  return out;
}

/* --- SPATE PE COLOANE, RINFORZO, FILLER, GRILE DE AERISIRE (D-103) ---------
 *
 * Cazul care a cerut-o: un dulap de 1600 în fața unei centrale pe gaz și a unui
 * tablou electric. Coloana din stânga ține tabloul: are spate, cu decupaj numai
 * în dreptul lui. Coloana din dreapta ține centrala: nu are spate (țevile, contorul
 * de gaz) și se înțepenește cu două traverse în spate, ca să nu se deformeze. Ușile
 * ei au grile de aerisire sus și jos. Pereții nu sunt drepți: între dulap și perete
 * rămân 3–4 cm sus și în dreapta, închiși cu filler din același material cu ușile.
 *
 * Cotele sunt ale piesei și nu se calculează în altă parte:
 *   - coloanele sunt luminile dintre laterale și despărțitoarele care urcă de la
 *     bază la tavan (cele parțiale nu taie spatele);
 *   - un spate acoperă un șir de coloane vecine, de la capătul dulapului până la
 *     FAȚA FAȚĂ-DE-CEALALTĂ a despărțitorului care îl desparte de coloana deschisă:
 *     astfel se sprijină pe toată grosimea lui;
 *   - decupajul spatelui, rinforzo-ul și grila sunt cote absolute (x de la fața
 *     exterioară stângă, y de la pardoseală), ca la restul cotelor absolute;
 *   - o cotă care nu are loc e o eroare cu motivul ei, niciodată o piesă mutată.
 * Cotele implicite de mai jos sunt DATE nevalidate (verificat:false).
 * PURE: intră cote, ies cote și erori.
 */
var FIT = {
  verificat: false,
  rail_h: 100, rail_h_min: 30, rail_h_max: 400,   /* înălțimea unui rinforzo, mm */
  cutout_min: 10,                                  /* decupaj în spate: latura minimă */
  vent_min: 20,                                    /* grilă: latura minimă și materialul rămas sus/jos */
  vent_edge: 40,                                   /* distanța implicită a grilei de marginea de sus/jos a ușii */
  vent_keep: 50,                                   /* ce rămâne între grilă și marginea laterală: cuvele balamalelor */
  vent_max: 4,                                     /* grile pe o ușă */
  filler_scribe: 10,                               /* surplus de potrivit pe șantier, pe latura dinspre perete */
  filler_min: 10, filler_max: 150
};
function resolveVents(list, o, tag, errors) {
  var out = [], k, a, b;
  if (!Array.isArray(list)) { errors.push(tag + ": `vents` trebuie să fie o listă"); return out; }
  if (list.length > FIT.vent_max) errors.push(tag + ": cel mult " + FIT.vent_max + " grile pe ușă, primit " + list.length);
  list.slice(0, FIT.vent_max).forEach(function (q, i) {
    var vt = tag + ", grila " + (i + 1);
    q = q || {};
    if (q.at !== "top" && q.at !== "bottom") { errors.push(vt + ": `at` = top / bottom, primit " + JSON.stringify(q.at)); return; }
    if (!finiteNum(q.w) || !finiteNum(q.h)) { errors.push(vt + ": w și h trebuie să fie numere"); return; }
    var w = +q.w, h = +q.h, off = finiteNum(q.off) ? +q.off : FIT.vent_edge;
    if (!(w >= FIT.vent_min && h >= FIT.vent_min)) { errors.push(vt + ": " + fmt01(w) + "×" + fmt01(h) + " e sub " + FIT.vent_min + " mm"); return; }
    var x = finiteNum(q.x) ? +q.x : (o.w - w) / 2;
    var y = q.at === "bottom" ? off : o.h - off - h;
    if (x < FIT.vent_keep - LAYOUT_EPS || x + w > o.w - FIT.vent_keep + LAYOUT_EPS) {
      errors.push(vt + ": " + fmt01(w) + " mm lățime la x " + fmt01(x) + " nu lasă " + FIT.vent_keep +
        " mm până la marginile ușii (" + fmt01(o.w) + " mm) — acolo stau cuvele balamalelor"); return; }
    if (y < FIT.vent_min - LAYOUT_EPS || y + h > o.h - FIT.vent_min + LAYOUT_EPS) {
      errors.push(vt + ": " + fmt01(h) + " mm înălțime la y " + fmt01(y) + " nu lasă " + FIT.vent_min +
        " mm până la marginea ușii (" + fmt01(o.h) + " mm)"); return; }
    out.push({ n: i + 1, at: q.at, x: x, y: y, w: w, h: h, ax: o.x + x, ay: o.y + y });
  });
  for (a = 0; a < out.length; a++) for (b = a + 1; b < out.length; b++) {
    var A = out[a], B = out[b];
    if (A.x < B.x + B.w - LAYOUT_EPS && B.x < A.x + A.w - LAYOUT_EPS && A.y < B.y + B.h - LAYOUT_EPS && B.y < A.y + A.h - LAYOUT_EPS)
      errors.push(tag + ": grila " + A.n + " și grila " + B.n + " se suprapun");
  }
  return out;
}

/* Coloanele unui corp: luminile dintre laterale și despărțitoarele de toată înălțimea.
   `divs` = despărțitoarele (x0, x1, de la fața exterioară stângă). */
function bodyColumns(G, LY) {
  var inp = G.in, W = inp.W, H = inp.H, tF = G.sp.fianco, i;
  var yIn0 = inp.h_base + G.sp.base, yIn1 = H - topSp(G);
  var divs = [];
  if (LY && LY.parts && LY.parts.setti.length) {
    LY.parts.setti.forEach(function (s) {
      if (nearMm(s.y0, yIn0) && nearMm(s.y1, yIn1)) divs.push({ x0: s.x0, x1: s.x1 });
    });
    divs.sort(function (a, b) { return a.x0 - b.x0; });
  } else {
    var n = inp.n_divisorio | 0, secW = G.exact.sectiune_W, tD = G.sp.divisorio;
    for (i = 1; i <= n; i++) { var x0 = tF + i * secW + (i - 1) * tD; divs.push({ x0: x0, x1: x0 + tD }); }
  }
  var cols = [], prev = tF;
  for (i = 0; i < divs.length; i++) { cols.push({ n: i + 1, x0: prev, x1: divs[i].x0 }); prev = divs[i].x1; }
  cols.push({ n: divs.length + 1, x0: prev, x1: W - tF });
  return { cols: cols, divs: divs, yIn0: yIn0, yIn1: yIn1 };
}
/* Un spate acoperă un șir de coloane vecine. Capătul dinspre o coloană deschisă e FAȚA
   despărțitorului din partea opusă (se sprijină pe toată grosimea lui); capătul dinspre
   marginea dulapului e al spatelui obișnuit (`xa`, `xb`). */
function backRuns(B, backCols, xa, xb) {
  var n = B.cols.length, sel = [], runs = [], cur = null, i;
  for (i = 0; i < n; i++) sel[i] = !backCols || backCols.indexOf(i + 1) >= 0;
  for (i = 0; i < n; i++) {
    if (sel[i]) { if (!cur) { cur = { a: i, b: i }; runs.push(cur); } else cur.b = i; } else cur = null;
  }
  runs.forEach(function (r) {
    r.x0 = r.a === 0 ? xa : B.divs[r.a - 1].x0;
    r.x1 = r.b === n - 1 ? xb : B.divs[r.b].x1;
    r.cols = []; for (i = r.a; i <= r.b; i++) r.cols.push(i + 1);
  });
  var open = []; for (i = 0; i < n; i++) if (!sel[i]) open.push(B.cols[i]);
  return { runs: runs, open: open };
}
/* `geo` = { xa, xb (capetele spatelui întreg), y0, h (jos și înălțimea spatelui) }, din buildCore.
   Întoarce { errors, warnings, active, cols, divs, runs, open, partialBack, cutouts, rails, fillers }. */
function validateFit(cfg, G, LY, geo) {
  var c = cfg || {}, errors = [], warnings = [], g = geo || {}, i, j;
  var hasCols = Array.isArray(c.backCols) && c.backCols.length > 0;
  var hasCut = Array.isArray(c.backCutouts) && c.backCutouts.length > 0;
  var hasRail = Array.isArray(c.backRails) && c.backRails.length > 0;
  var hasFill = Array.isArray(c.fillers) && c.fillers.length > 0;
  var out = { errors: errors, warnings: warnings, active: hasCols || hasCut || hasRail || hasFill,
              cols: [], divs: [], runs: [], open: [], partialBack: false, cutouts: [], rails: [], fillers: [] };
  if (!out.active) return out;
  var type = c.type || "standard";
  if (type !== "standard") {
    errors.push("spatele pe coloane, rinforzo-ul, filler-ele și decupajele din spate sunt suportate doar pe tipologia standard, nu pe '" + type + "'");
    return out;
  }
  var inp = G.in, W = inp.W, H = inp.H;
  var B = bodyColumns(G, LY);
  out.cols = B.cols; out.divs = B.divs;
  var ncol = B.cols.length;

  /* --- spatele: care coloane îl poartă --- */
  var cols = null;
  if (hasCols) {
    cols = [];
    c.backCols.forEach(function (v) {
      var n = Math.round(+v);
      if (!finiteNum(v) || n < 1 || n > ncol) { errors.push("spate: coloana " + JSON.stringify(v) + " nu există (corpul are " + ncol + " coloane)"); return; }
      if (cols.indexOf(n) >= 0) { errors.push("spate: coloana " + n + " e scrisă de două ori"); return; }
      cols.push(n);
    });
    if (!c.back) errors.push("spate: `backCols` cere spate (Spate = Da)");
    if (G.slope || (G.treapta && G.treapta.back_split))
      errors.push("spate pe coloane: nu se combină cu panta sau cu treapta din perete (spatele ar trebui tăiat în două direcții)");
    if (cols.length === ncol) cols = null;   /* toate coloanele = spatele obișnuit */
  }
  var RN = c.back ? backRuns(B, cols, g.xa != null ? g.xa : G.sp.fianco, g.xb != null ? g.xb : W - G.sp.fianco) : { runs: [], open: B.cols.slice() };
  out.runs = RN.runs; out.open = RN.open;
  out.partialBack = !!(c.back && cols && cols.length > 0 && cols.length < ncol);
  if (c.back && cols && cols.length === 0 && hasCols) errors.push("spate: `backCols` nu conține nicio coloană validă");

  /* --- decupaje în spate: în coloanele care au spate --- */
  var y0b = g.y0 != null ? g.y0 : 0, hb = g.h != null ? g.h : H;
  if (hasCut) {
    if (!c.back) errors.push("decupaj în spate: corpul nu are spate (Spate = Da)");
    if (G.slope || (G.treapta && G.treapta.back_split))
      errors.push("decupaj în spate: nu se combină cu panta sau cu treapta din perete (spatele e tăiat în două piese)");
    c.backCutouts.forEach(function (q, k) {
      var tag = "decupaj spate " + (k + 1);
      q = q || {};
      if (!finiteNum(q.x) || !finiteNum(q.y) || !finiteNum(q.w) || !finiteNum(q.h)) { errors.push(tag + ": x, y, w, h trebuie să fie numere"); return; }
      var o = { n: k + 1, x: +q.x, y: +q.y, w: +q.w, h: +q.h, run: -1 };
      if (!(o.w >= FIT.cutout_min && o.h >= FIT.cutout_min)) { errors.push(tag + ": " + fmt01(o.w) + "×" + fmt01(o.h) + " e sub " + FIT.cutout_min + " mm"); return; }
      if (!c.back) return;
      for (j = 0; j < RN.runs.length; j++) {
        var r = RN.runs[j];
        if (o.x >= r.x0 - LAYOUT_EPS && o.x + o.w <= r.x1 + LAYOUT_EPS) { o.run = j; break; }
      }
      if (o.run < 0) {
        var inOpen = RN.open.filter(function (cl) { return o.x < cl.x1 && o.x + o.w > cl.x0; });
        errors.push(tag + ": " + fmt01(o.w) + "×" + fmt01(o.h) + " la x " + fmt01(o.x) + (inOpen.length
          ? " cade în coloana " + inOpen.map(function (cl) { return cl.n; }).join(", ") + ", care nu are spate"
          : " nu încape într-un singur spate (iese peste capătul lui sau trece peste un despărțitor care îi desparte)"));
        return;
      }
      if (o.y < y0b - LAYOUT_EPS || o.y + o.h > y0b + hb + LAYOUT_EPS) {
        errors.push(tag + ": y " + fmt01(o.y) + "–" + fmt01(o.y + o.h) + " iese din spate (" + fmt01(y0b) + "–" + fmt01(y0b + hb) + ")"); return; }
      out.cutouts.push(o);
    });
    for (i = 0; i < out.cutouts.length; i++) for (j = i + 1; j < out.cutouts.length; j++) {
      var A = out.cutouts[i], D2 = out.cutouts[j];
      if (A.run === D2.run && A.x < D2.x + D2.w - LAYOUT_EPS && D2.x < A.x + A.w - LAYOUT_EPS && A.y < D2.y + D2.h - LAYOUT_EPS && D2.y < A.y + A.h - LAYOUT_EPS)
        errors.push("decupajele " + A.n + " și " + D2.n + " din spate se suprapun");
    }
  }

  /* --- rinforzo: traverse în spate, între laterale/despărțitoare --- */
  if (hasRail) {
    var ripiani = (LY && LY.parts) ? LY.parts.ripiani : [];
    c.backRails.forEach(function (q, k) {
      var tag = "rinforzo " + (k + 1);
      q = q || {};
      if (!finiteNum(q.y)) { errors.push(tag + ": y (fața de jos, de la pardoseală) trebuie să fie număr"); return; }
      var h = finiteNum(q.h) ? +q.h : FIT.rail_h, y = +q.y;
      if (!(h >= FIT.rail_h_min && h <= FIT.rail_h_max)) { errors.push(tag + ": înălțimea " + fmt01(h) + " mm trebuie să fie între " + FIT.rail_h_min + " și " + FIT.rail_h_max); return; }
      if (y < B.yIn0 - LAYOUT_EPS || y + h > B.yIn1 + LAYOUT_EPS) {
        errors.push(tag + ": " + fmt01(y) + "–" + fmt01(y + h) + " iese din lumina interioară (" + fmt01(B.yIn0) + "–" + fmt01(B.yIn1) + ")"); return; }
      var want;
      if (q.cols != null) {
        if (!Array.isArray(q.cols) || !q.cols.length) { errors.push(tag + ": `cols` trebuie să fie o listă de coloane"); return; }
        want = [];
        for (var z = 0; z < q.cols.length; z++) {
          var n = Math.round(+q.cols[z]);
          if (!finiteNum(q.cols[z]) || n < 1 || n > ncol) { errors.push(tag + ": coloana " + JSON.stringify(q.cols[z]) + " nu există (corpul are " + ncol + ")"); return; }
          want.push(n);
        }
      } else want = RN.open.map(function (cl) { return cl.n; });
      if (!want.length) { errors.push(tag + ": nu există nicio coloană fără spate; dă `cols` ca să-l pui totuși"); return; }
      want.forEach(function (n) {
        var cl = B.cols[n - 1];
        ripiani.forEach(function (r) {
          if (r.x0 < cl.x1 - LAYOUT_EPS && r.x1 > cl.x0 + LAYOUT_EPS && r.y < y + h - LAYOUT_EPS && r.y1 > y + LAYOUT_EPS)
            errors.push(tag + ": în coloana " + n + " trece prin polița " + r.n + " (" + fmt01(r.y) + "–" + fmt01(r.y1) + ")");
        });
        out.rails.push({ n: k + 1, col: n, x0: cl.x0, x1: cl.x1, y: y, h: h, lung: cl.x1 - cl.x0 });
      });
    });
    for (i = 0; i < out.rails.length; i++) for (j = i + 1; j < out.rails.length; j++) {
      var R1 = out.rails[i], R2 = out.rails[j];
      if (R1.col === R2.col && R1.y < R2.y + R2.h - LAYOUT_EPS && R2.y < R1.y + R1.h - LAYOUT_EPS)
        errors.push("rinforzo " + R1.n + " și rinforzo " + R2.n + " se suprapun în coloana " + R1.col);
    }
  }

  /* --- filler: fâșii în planul frontului, lângă dulap (dreapta, stânga) și deasupra --- */
  if (hasFill) {
    var seen = {}, sizeOf = {};
    c.fillers.forEach(function (q, k) {
      var tag = "filler " + (k + 1);
      q = q || {};
      if (["top", "right", "left", "capL", "capR"].indexOf(q.side) < 0) { errors.push(tag + ": `side` = top / right / left / capL / capR, primit " + JSON.stringify(q.side)); return; }
      if (seen[q.side]) { errors.push(tag + ": două filler-e pe " + q.side); return; }
      seen[q.side] = 1;
      if (!finiteNum(q.size)) { errors.push(tag + ": `size` (cât se vede, mm) trebuie să fie număr"); return; }
      var size = +q.size, scribe = finiteNum(q.scribe) ? +q.scribe : FIT.filler_scribe;
      if (!(size >= FIT.filler_min && size <= FIT.filler_max)) { errors.push(tag + ": " + fmt01(size) + " mm trebuie să fie între " + FIT.filler_min + " și " + FIT.filler_max); return; }
      if (!(scribe >= 0 && scribe <= 50)) { errors.push(tag + ": surplusul de potrivire " + fmt01(scribe) + " mm trebuie să fie între 0 și 50"); return; }
      var ext = finiteNum(q.extend) ? +q.extend : 0;
      if (!(ext >= 0 && ext <= 6000)) { errors.push(tag + ": `extend` (mm de prelungire spre alt corp, în stânga) trebuie să fie între 0 și 6000"); return; }
      if (ext > 0 && q.side !== "top") { errors.push(tag + ": `extend` e doar pentru filler-ul de sus"); return; }
      if (q.side !== "capL" && q.side !== "capR") sizeOf[q.side] = size + scribe;
      out.fillers.push({ n: k + 1, side: q.side, size: size, scribe: scribe, ext: ext });
    });
    /* fâșia de sus acoperă și colțurile: lățimea ei = L + filler-ul din stânga + cel din dreapta (cu tot cu surplus) */
    out.fillers.forEach(function (f) {
      if (f.side === "capL" || f.side === "capR") {
        /* capac lateral (D-103): panou în planul lateralei, deasupra corpului, pe toată adâncimea; închide golul de sub filler la capătul vizibil.
           `size` = înălțimea lui (cât filler-ul de sus). Din materialul structurii, ca lateralele. */
        var tCap = G.sp.fianco;
        f.cap = true; f.x0 = f.side === "capL" ? 0 : W - tCap; f.x1 = f.side === "capL" ? tCap : W;
        f.y0 = H; f.y1 = H + f.size + f.scribe; f.z0 = 0; f.z1 = G.in.D;
        f.lung = f.z1 - f.z0; f.larg = f.y1 - f.y0;
        f.axes = { lung: "P", larg: "H", sp: "L" };
      } else if (f.side === "top") {
        /* `ext`: un singur filler de sus peste mai multe corpuri — se prelungește spre stânga cu lățimile corpurilor vecine */
        f.x0 = -(sizeOf.left || 0) - (f.ext || 0); f.x1 = W + (sizeOf.right || 0);
        f.y0 = H; f.y1 = H + f.size + f.scribe;
        f.lung = f.x1 - f.x0; f.larg = f.y1 - f.y0;
        f.axes = { lung: "L", larg: "H", sp: "P" };
      } else {
        f.x0 = f.side === "right" ? W : -(f.size + f.scribe);
        f.x1 = f.side === "right" ? W + f.size + f.scribe : 0;
        f.y0 = 0; f.y1 = H;
        f.lung = f.y1 - f.y0; f.larg = f.x1 - f.x0;
        f.axes = { lung: "H", larg: "L", sp: "P" };
      }
    });
  }
  return out;
}

/* Tutte le cote DERIVATE di un corpo a cote assolute, quelle che il
   falegname scrive nel testo come verifica: la faccia superiore di un
   ripiano (1539 + 19 = 1558), il bordo alto di un'anta (1561 + 717 = 2278),
   il rost fra due ante (3), le luci della pila (287, 342), la faccia sotto
   il cielo (2261). Non sono entrate: sono conti che devono tornare, e se
   tornano la cota e «consumata». */
function layoutNumbers(LY, G) {
  var k = [], i, j;
  if (!LY || !G) return k;
  var sp = G.sp, inp = G.in;
  k.push(inp.h_base, inp.h_base + sp.base, inp.H - topSp(G), G.Wi, G.H_int, G.P_int);
  for (var r in sp) k.push(sp[r]);
  (LY.chains.V || []).concat(LY.chains.H || []).forEach(function (c) { (c.terms || []).forEach(function (v) { k.push(v); }); k.push(c.total); });
  (LY.drawers || []).forEach(function (d) { k.push(d.yStart, d.yEnd, d.x0, d.x1, d.w, d.yEnd - d.yStart);
    (d.hs || []).forEach(function (h) { k.push(h); }); if (d.nl) k.push(d.nl); });
  var P = LY.parts;
  if (P) {
    P.setti.forEach(function (s) { k.push(s.x0, s.x1, s.y0, s.y1, s.H, s.D); if (s.notch) k.push(s.notch.h, s.notch.w); });
    P.ripiani.forEach(function (q) { k.push(q.y, q.y1, q.x0, q.x1, q.W, q.D, q.x1 - q.x0); });
  }
  var F = LY.fronts || [];
  for (i = 0; i < F.length; i++) {
    k.push(F[i].x + F[i].w, F[i].y + F[i].h, inp.W - (F[i].x + F[i].w), inp.H - (F[i].y + F[i].h));
    for (j = 0; j < F.length; j++) if (i !== j) {
      var dx = F[j].x - (F[i].x + F[i].w), dy = F[j].y - (F[i].y + F[i].h);
      if (dx >= 0) k.push(dx);
      if (dy >= 0) k.push(dy);
    }
  }
  return k.filter(function (v) { return typeof v === "number" && isFinite(v); });
}

/* --- LE COTE DEL TESTO: nessuna si perde in silenzio ----------------------
 * Il testo libero del falegname contiene cote. Ognuna deve finire da qualche
 * parte: in un campo della patch, in una cota di un pezzo, in una posizione.
 * Quella che non finisce da nessuna parte e stata ignorata — ed e
 * esattamente il guasto che ha fatto uscire 13 pezzi invece di 16.
 *
 * `extractCotas` legge i numeri del testo. Non sono cote:
 *   - i codici (H1145, ST10: un numero attaccato a una lettera davanti);
 *   - i CONTEGGI: un numero sotto 30 seguito da una parola («2 ripiani»,
 *     «3 decupaje») o da un moltiplicatore aperto («2 × (433×1538)»).
 * Le unita: mm = 1, cm = 10, m = 1000. «1.539» con il punto delle migliaia
 * e 1539; «2,26 m» e 2260.
 */
function extractCotas(text) {
  /* le lettere, SENZA × e ÷ (U+00D7, U+00F7), che stanno nel mezzo di À-ÿ */
  var LET = "A-Za-zÀ-ÖØ-öø-ÿĂÂÎȘȚăâîșț";
  var reLet = new RegExp("[" + LET + "_]"), reUnit = new RegExp("^\\s*(mm|cm|m)(?![" + LET + "])", "i");
  var reWord = new RegExp("^\\s*[" + LET + "]"), rePrep = /^\s*(de|da|di|dal|dalla|dallo|from|du|des)\b/i;
  var s = String(text || ""), out = [], re = /\d+(?:[.,]\d+)?/g, m;
  while ((m = re.exec(s)) !== null) {
    var raw = m[0], a = m.index, b = a + raw.length;
    var prev = a > 0 ? s[a - 1] : "";
    if (reLet.test(prev) && !/[xX]/.test(prev)) continue;     // codice
    if (/[xX]/.test(prev) && a > 1 && /[A-Za-z]/.test(s[a - 2])) continue;          // «ST10x», «Hx12»
    var rest = s.slice(b), unit = 1, mu;
    if ((mu = reUnit.exec(rest))) unit = { mm: 1, cm: 10, m: 1000 }[mu[1].toLowerCase()];
    var v;
    if (/^\d{1,3}\.\d{3}$/.test(raw) && unit === 1) v = +raw.replace(".", "");
    else v = parseFloat(raw.replace(",", "."));
    if (!isFinite(v)) continue;
    v = v * unit;
    if (!mu && v < 30) {
      /* conteggio: «2 ripiani», «3 decupaje», «2 × (433×1538)», «2x(» */
      /* «10 de la față», «20 dal filo»: dopo una preposizione e una cota */
      if (reWord.test(rest) && !/^\s*[xX]\s*\d/.test(rest) && !rePrep.test(rest)) continue;
      if (/^\s*[x×*]\s*\(/.test(rest)) continue;
    }
    out.push({ raw: raw + (mu ? mu[0] : ""), value: v, index: a });
  }
  return out;
}
/* Le cote del testo che nessun numero noto giustifica. `known` = tutti i
   numeri che la patch e i pezzi generati contengono. */
function unconsumedCotas(text, known) {
  var k = (known || []).filter(function (v) { return typeof v === "number" && isFinite(v); });
  return extractCotas(text).filter(function (c) {
    for (var i = 0; i < k.length; i++) if (Math.abs(k[i] - c.value) <= 0.5) return false;
    return true;
  });
}

/* --- asserzioni ----------------------------------------------------------
 * LE ASSERZIONI SONO DATI, NON CODICE. Un array di oggetti: si aggiunge una
 * regola scrivendo una riga, non ricompilando il motore. `when` e `then` sono
 * espressioni valutate su un ambiente CHIUSO — solo le cote derivate, niente
 * altro — da un piccolo valutatore senza eval.
 *
 * Ogni riga porta il perche e da dove viene: quando una regola scatta in
 * officina, il montatore deve leggere il motivo, non un codice di errore.
 */
var ASSERTIONS = [
  { id: "A1", severity: "blocking", confidence: "alta",
    when: 'backMode == "incassato"',
    then: "D_bc + t_back == D",
    why: "Falțul pentru spate trebuie să fie exact grosimea spatelui, altfel spatele iese din planul lateralei.",
    source: "Jacquin rev.B — falț 18 mm, spate 19 mm" },

  { id: "A2", severity: "blocking", confidence: "alta",
    when: "1", then: "back_H <= H",
    why: "Spatele e mai lung decât corpul: nu intră între laterale.",
    source: "Jacquin rev.B" },

  { id: "A3", severity: "blocking", confidence: "alta",
    when: "n_ante > 0",
    then: "abs(anta_sum - W) <= tol_ante",
    why: "Ușile nu acoperă exact deschiderea: fie se ating între ele, fie lasă un gol pe o parte.",
    source: "Jacquin rev.C — două uși de 495 cu rost de 4" },

  { id: "A4", severity: "blocking", confidence: "alta",
    when: "n_ante > 0",
    then: "anta_H + h_base + gap_inf + gap_sup == H && anta_y0 >= h_base",
    why: "Ușa freacă zoccolo-ul, picioarele sau tavanul corpului: înălțimea ei nu se închide cu jocurile declarate.",
    source: "Jacquin rev.C — ușă 1993 pe corp 2078, zoccolo 79" },

  { id: "A5", severity: "blocking", confidence: "alta",
    when: "n_ante > 0",
    then: "gap_ante >= 3 && gap_sup >= 2 && gap_inf >= 2",
    why: "Joc zero între fronturi: la prima variație de umiditate ușile se blochează una în alta.",
    source: "Blum — joc minim de montaj" },

  { id: "A6", severity: "blocking", confidence: "alta",
    when: "n_ante > 0", then: "overlay < t_fianco",
    why: "Suprapunerea ușii e mai mare decât grosimea lateralei: ușa nu are pe ce să se așeze.",
    source: "Blum CLIP top — suprapunere maximă" },

  { id: "A7", severity: "blocking", confidence: "alta",
    when: "piedini > 0", then: "H_fianco == H - h_picior",
    why: "Picioare și laterale până la pardoseală în același timp: corpul se sprijină pe laterale, iar picioarele nu ating solul.",
    source: "regulă de montaj" },

  { id: "A8", severity: "blocking", confidence: "alta",
    when: "n_ante > 0",
    then: "finite(foratura_prof) && finite(foratura_dist_cant) && finite(cerniere)",
    why: "O cotă de găurire nu poate fi un interval („3–6 mm\"): mașina trebuie să primească un singur număr.",
    source: "Jacquin rev.C — prof. 12,5 mm, distanță de la cant 5,0 mm" },

  { id: "A9", severity: "blocking", confidence: "medie",
    when: "1", then: "piesa_max <= max(W, H_tot, L_panta) + tol",
    why: "O piesă are o cotă mai mare decât corpul din care provine: nu e legată de niciun gabarit.",
    source: "auditul v4.24" },

  { id: "A10", severity: "blocking", confidence: "alta",
    when: "panelL > 0", then: "piesa_L <= panelL && piesa_W <= panelW",
    why: "O piesă e mai mare decât placa din care se debitează: nu se poate tăia.",
    source: "format placă din setările proiectului" },

  { id: "A11", severity: "blocking", confidence: "alta",
    when: "1", then: "aria_per_material == 1",
    why: "Aria netă amestecă materiale diferite: metrii pătrați trebuie raportați grupat pe material.",
    source: "auditul v4.24" },

  /* --- cote care pot deveni negative cand se schimba materialul ---------
     Retrasarile, jocurile si rezerva de glisiera sunt constante de montaj:
     raman aceleasi cand placa trece de la 18 la 25. Corpul insa se strange,
     si o cota interna poate trece prin zero fara ca nimic sa o observe.
     Astea sunt strajile. Fiecare spune ce material sa fie schimbat. */

  { id: "A12", severity: "blocking", confidence: "alta",
    when: "1", then: "L_int > 0",
    why: "Cele două laterale sunt împreună mai groase decât lățimea corpului: nu mai rămâne lumină interioară.",
    source: "grosime derivată din material (v4.27)" },

  { id: "A13", severity: "blocking", confidence: "alta",
    when: "1", then: "H_int > 0",
    why: "Baza, tavanul și zoccolo-ul ocupă toată înălțimea corpului: nu mai rămâne nimic înăuntru.",
    source: "grosime derivată din material (v4.27)" },

  { id: "A14", severity: "blocking", confidence: "alta",
    when: "1", then: "P_int > 0",
    why: "Spatele ocupă toată adâncimea corpului: nu mai rămâne adâncime utilă.",
    source: "grosime derivată din material (v4.27)" },

  { id: "A15", severity: "blocking", confidence: "alta",
    when: "1", then: "ripiano_D > 0 && ripiano_W > 0",
    why: "Retrasarea poliței depășește adâncimea utilă, sau jocul depășește lățimea: polița iese cu cotă negativă.",
    source: "grosime derivată din material (v4.27)" },

  { id: "A16", severity: "blocking", confidence: "alta",
    when: "n_ante > 0", then: "anta_W > 0 && anta_H > 0",
    why: "Jocurile declarate depășesc gabaritul: ușa iese cu cotă zero sau negativă.",
    source: "grosime derivată din material (v4.27)" },

  { id: "A17", severity: "blocking", confidence: "alta",
    when: "n_divisorio > 0", then: "sectiune_W > 0",
    why: "Tramezzii sunt împreună mai groși decât lumina interioară: nu mai rămâne nicio secțiune.",
    source: "grosime derivată din material (v4.27)" },

  { id: "A18", severity: "blocking", confidence: "alta",
    when: "rezerva_glisiera > 0", then: "P_cassetto_max > 0",
    why: "Rezerva glisierei depășește adâncimea utilă: sertarul nu are unde să intre.",
    source: "catalog glisiere (v4.27)" }
];

/* Valutatore minimo: numeri, identificatori, confronti, && || !, + - * / e
   due funzioni. NIENTE eval — un'espressione scritta nei dati non deve poter
   eseguire codice, e la regola del progetto lo vieta esplicitamente. */
function evalExpr(src, env) {
  var i = 0, s = String(src);
  function ws() { while (i < s.length && /\s/.test(s[i])) i++; }
  function peek(tok) { ws(); return s.substr(i, tok.length) === tok; }
  function eat(tok) { if (peek(tok)) { i += tok.length; return true; } return false; }
  function primary() {
    ws();
    if (eat("(")) { var v = or(); ws(); if (!eat(")")) throw new Error("manca )"); return v; }
    if (eat("!")) return !primary();
    if (eat("-")) return -primary();
    var m = /^\d+(\.\d+)?/.exec(s.slice(i));
    if (m) { i += m[0].length; return parseFloat(m[0]); }
    m = /^"([^"]*)"/.exec(s.slice(i));
    if (m) { i += m[0].length; return m[1]; }
    m = /^[A-Za-z_][A-Za-z0-9_]*/.exec(s.slice(i));
    if (!m) throw new Error("token inatteso in `" + src + "` a " + i);
    i += m[0].length;
    var name = m[0];
    if (peek("(")) {                       // finite(x), max(a,b), abs(x)
      eat("("); var args = [];
      if (!peek(")")) { do { args.push(or()); } while (eat(",")); }
      ws(); if (!eat(")")) throw new Error("manca ) dopo " + name);
      if (name === "finite") return args.every(function (a) {
        return Array.isArray(a) ? a.every(function (v) { return typeof v === "number" && isFinite(v); })
                                : typeof a === "number" && isFinite(a); });
      if (name === "max") return Math.max.apply(Math, args);
      if (name === "min") return Math.min.apply(Math, args);
      if (name === "abs") return Math.abs(args[0]);
      throw new Error("funzione sconosciuta: " + name);
    }
    /* `in` avrebbe pescato anche i membri di Object.prototype: una regola che
       nomina `constructor` avrebbe ricevuto una funzione invece dell'errore. */
    if (!Object.prototype.hasOwnProperty.call(env, name)) throw new Error("quota assente: " + name);
    return env[name];
  }
  function mul() { var v = primary(); for (;;) { ws();
    if (eat("*")) v = v * primary(); else if (eat("/")) v = v / primary(); else return v; } }
  function add() { var v = mul(); for (;;) { ws();
    if (eat("+")) v = v + mul(); else if (peek("-") && s.substr(i, 2) !== "->") { eat("-"); v = v - mul(); } else return v; } }
  function cmp() { var v = add(); ws();
    if (eat("<=")) return v <= add(); if (eat(">=")) return v >= add();
    if (eat("==")) return eq(v, add());  if (eat("!=")) return !eq(v, add());
    if (eat("<"))  return v < add();     if (eat(">"))  return v > add();
    return v; }
  function and() { var v = cmp(); while (eat("&&")) { var r = cmp(); v = v && r; } return v; }
  function or()  { var v = and(); while (eat("||")) { var r = and(); v = v || r; } return v; }
  /* le cote sono in mm con precisione piena: due valori che differiscono di un
     millesimo sono la stessa cota, non due. */
  function eq(a, b) { return (typeof a === "number" && typeof b === "number") ? Math.abs(a - b) < 0.05 : a === b; }
  var out = or(); ws();
  if (i < s.length) throw new Error("resto non letto in `" + src + "`: " + s.slice(i));
  return out;
}

/* Spazio tra i fogli di un'anta pieghevole (mm). Deve coincidere con FOLD.gap_leaf di index.html. */
var FOLD_GAP_LEAF = 3;
var DRAW_GAP_COL = 3;   // rostul dintre coloana de sertare și vecinul ei = DRAW_GAP din index.html (probat în exportgate.test.js)
/* D-293: câte coloane de sertare la vedere stau LÂNGĂ uși (nu sub ele) și cât de late sunt fronturile lor. Aceeași regulă ca `dBeside` din
   buildModule: poziția «a vista», secțiuni declarate cu sertare, dar nu toate. n = 0 = regula de dinainte. */
function facadeDrawerCols(c, rows) {
  var none = { n: 0, w: 0 };
  if (!(+c.drawers > 0) || c.drawerPos !== "vista" || !Array.isArray(c.secMode)) return none;
  if ((c.partitions && c.partitions.length) || (c.drawerBlocks && c.drawerBlocks.length)) return none;
  var n = (+c.tram || 0) + 1, flagged = 0, k = 0, i;
  for (i = 0; i < n; i++) {
    if (c.secMode[i] !== "drawers" && c.secMode[i] !== "drawerShelf") continue;
    flagged++;
    var own = Array.isArray(c.secDrawerH) && Array.isArray(c.secDrawerH[i]) ? c.secDrawerH[i].length : 0;
    var v = Array.isArray(c.secDrawers) ? c.secDrawers[i] : null, nd = (v == null || v === "") ? +c.drawers : +v;
    if (Math.max(own, Math.round(nd) || 0) > 0) k++;
  }
  if (!k || flagged >= n) return none;
  var fr = closureRow(rows, "cassetto_frontale"), w = fr ? alongAxis(fr, "L") : null;
  return w > 0 ? { n: k, w: w } : none;
}

/* L'ambiente e CHIUSO: solo le cote derivate, le entrate, e i pochi valori che
   riguardano i pezzi gia emessi. Un'asserzione non puo leggere altro. */
function assertionEnv(d, ctx) {
  var e = {}, k;
  for (k in d.in) if (Object.prototype.hasOwnProperty.call(d.in, k)) e[k] = d.in[k];
  var outs = ["Wi", "D_fianco", "H_fianco", "D_bc", "piano_interno", "back_W", "back_H",
              "ripiano_W", "ripiano_D", "zoccolo_W", "zoccolo_H", "reveal",
              "anta_W", "anta_H", "anta_y0", "anta_y1", "n_cerniere",
              /* le cote con i nomi di specifica: le regole nuove usano queste */
              "P_int", "L_int", "H_int", "sectiune_W", "rezerva_glisiera",
              "P_cassetto_max", "L_cassetto",
              "sp_fianco", "sp_base", "sp_cielo", "sp_schienale", "sp_ripiano",
              "sp_frontale", "sp_zoccolo", "sp_divisorio", "sp_top", "top"];
  for (var j = 0; j < outs.length; j++) if (d[outs[j]] != null) e[outs[j]] = d[outs[j]];
  /* corp cu tavan înclinat: H e înălțimea interiorului plat (cel mai jos capăt); piesele se compară cu cea mai înaltă cotă */
  e.H_tot = d.slope ? d.slope.H_hi : e.H;
  /* tavanul înclinat se taie pe pantă: sqrt(rulare² + diferență²) poate depăși și L, și H (L 1250, 1450 → 605).
     Fără pantă, L_panta = 0 și regula rămâne cea de dinainte. */
  e.L_panta = d.slope ? d.slope.run * d.slope.sec : 0;
  /* le cote che possono valere zero (un corpo senza ante, senza cassetti)
     devono comunque ESISTERE nell'ambiente, o la regola cade per "cota
     assente" invece di dire la verita. */
  var zeros = ["rezerva_glisiera", "n_divisorio"];
  for (var z = 0; z < zeros.length; z++)
    if (e[zeros[z]] == null) e[zeros[z]] = (d[zeros[z]] != null ? d[zeros[z]] : (d.in[zeros[z]] || 0));
  e.cerniere = d.cerniere || [];
  e.h_base = (d.in.h_zoccolo || 0) + (d.in.piedini > 0 ? (d.in.h_picior || 0) : 0);
  /* Le ante escono arrotondate al mm: su una larghezza che non si divide
     esattamente, la somma non torna MAI al millesimo. Si controlla quello che
     conta davvero — che non si tocchino e non lascino un buco — con la
     tolleranza dell'arrotondamento, mezzo millimetro per anta. */
  e.anta_sum = (d.anta_W != null)
    ? d.in.n_ante * d.anta_W + (d.in.n_ante - 1) * d.in.gap_ante + 2 * (d.reveal || 0)
    : 0;
  e.tol_ante = (d.in.n_ante || 0) * 0.5 + 0.05;
  e.tol = 1;
  ctx = ctx || {};
  e.panelL = ctx.panelL || 0; e.panelW = ctx.panelW || 0;
  /* le tre cote che riguardano i pezzi emessi, non il corpo: chi non passa i
     pezzi non fa scattare A9/A10/A11, invece di farle cadere a vuoto. */
  e.piesa_max = ctx.piesa_max != null ? ctx.piesa_max : 0;
  e.piesa_L = ctx.piesa_L != null ? ctx.piesa_L : 0;
  e.piesa_W = ctx.piesa_W != null ? ctx.piesa_W : 0;
  e.aria_per_material = ctx.aria_per_material != null ? ctx.aria_per_material : 1;
  return e;
}

/* Torna SOLO le asserzioni cadute. Lista vuota = tutto a posto.
   Una regola che non si riesce nemmeno a valutare e essa stessa un guasto:
   si segnala, non si ingoia. */
function checkAssertions(derived, ctx, rules) {
  var list = rules || ASSERTIONS, out = [], env;
  try { env = assertionEnv(derived, ctx); }
  catch (e) { return [{ id: "ENV", severity: "blocking", why: "Nu se pot citi cotele pentru verificare: " + e.message }]; }
  for (var i = 0; i < list.length; i++) {
    var a = list[i];
    try {
      if (!evalExpr(a.when, env)) continue;
      if (!evalExpr(a.then, env)) out.push(a);
    } catch (e) {
      out.push({ id: a.id, severity: "blocking", confidence: a.confidence, why: a.why,
                 source: a.source, error: "regola non valutabile: " + e.message });
    }
  }
  return out;
}
function blocking(failed) {
  return (failed || []).filter(function (a) { return a.severity === "blocking"; });
}

/* Impronta del set di asserzioni attivo: 8 caratteri, stampata sul PDF.
   Da li si risale a CON QUALI regole e stata calcolata quella distinta. */
function assertionsHash(rules) {
  var src = JSON.stringify((rules || ASSERTIONS).map(function (a) {
    return [a.id, a.when, a.then, a.severity];
  }));
  var h1 = 0x811c9dc5, h2 = 0x01000193;
  for (var i = 0; i < src.length; i++) {
    h1 = (h1 ^ src.charCodeAt(i)) >>> 0; h1 = (h1 * 0x01000193) >>> 0;
    h2 = (h2 + src.charCodeAt(i) * (i + 1)) >>> 0;
  }
  return (("0000000" + h1.toString(16)).slice(-8).slice(0, 4) +
          ("0000000" + h2.toString(16)).slice(-8).slice(0, 4));
}

/* --- pubblicazione -------------------------------------------------------- */
var API = {
  GEOM_VERSION: GEOM_VERSION,
  /* la revisione del FILE, non del motore: index.html la confronta con quella
     che si aspetta e, se il telefono ha tenuto un nucleo vecchio in cache, se
     lo riscarica prima di partire. Si alza quando il nucleo guadagna una
     funzione che index.html chiama. */
  CORE_REV: CORE_REV,
  CARCASS_DEFAULTS: CARCASS_DEFAULTS,
  PANEL_DEFAULTS: PANEL_DEFAULTS,
  ROLES: ROLES,
  ROLE_AXES: ROLE_AXES,
  axesFor: axesFor,
  topSp: topSp,
  TOPPROFILE: TOPPROFILE,
  FOLD_GAP_LEAF: FOLD_GAP_LEAF,
  topLineY: topLineY,
  frontHeightAt: frontHeightAt,
  TOP_MODES: TOP_MODES,
  SLIDE_CATALOG: SLIDE_CATALOG,
  slideById: slideById,
  BACK_KIND: BACK_KIND,
  /* IL NOME CANONICO. `deriveCarcass` resta come alias perche lo chiamano
     index.html, le prove golden e i progetti gia in giro — ma e LA STESSA
     funzione, non una seconda. Una seconda funzione di cote derivate sarebbe
     esattamente il guasto che questo file esiste per impedire. */
  computeCarcassGeometry: deriveCarcass,
  deriveCarcass: deriveCarcass,
  deriveDrawerBlocks: deriveDrawerBlocks,
  validateCarcassClosure: validateCarcassClosure,
  validateInvariants: validateInvariants,
  failedInvariants: failedInvariants,
  reconstructCarcass: reconstructCarcass,
  reconstructedBBox: reconstructedBBox,
  positionsHinges: positionsHinges,
  hingeCount: hingeCount,
  HNG: HNG, hingeOpt: hingeOpt, hingeLayout: hingeLayout,
  KEKU: KEKU, kekuN: kekuN, kekuPos: kekuPos,
  ASSERTIONS: ASSERTIONS,
  evalExpr: evalExpr,
  checkAssertions: checkAssertions,
  blocking: blocking,
  assertionsHash: assertionsHash,
  depthProfileStep: depthProfileStep,
  derivePartitions: derivePartitions,
  validateFronts: validateFronts,
  validateLayout: validateLayout,
  retargetGap: retargetGap,
  FIT: FIT,
  bodyColumns: bodyColumns,
  backRuns: backRuns,
  validateFit: validateFit,
  CUT_CORNERS: CUT_CORNERS,
  extractCotas: extractCotas,
  unconsumedCotas: unconsumedCotas,
  layoutNumbers: layoutNumbers
};
if (typeof module !== "undefined" && module.exports) module.exports = API;
for (var k in API) if (Object.prototype.hasOwnProperty.call(API, k)) root[k] = API[k];

})(typeof globalThis !== "undefined" ? globalThis : this);
