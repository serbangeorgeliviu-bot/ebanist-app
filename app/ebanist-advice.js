/* =====================================================================
   Ebanist — asistentul de inginerie (consultativ, nu blochează nimic).

   Regulile sunt DATE (ca aserțiunile, D-38): o linie nouă = o regulă nouă.
   Evaluarea e pură: primește rândurile distinctei și grosimea fiecăruia,
   întoarce avertismente. Valorile (modul de elasticitate, sarcina, limita
   de săgeată) sunt ipoteze marcate `verificat:false` până la confirmarea cu
   furnizorul plăcii — avertismentul spune asta, nu pretinde certificare.
   ===================================================================== */
(function (root, factory) {
  if (typeof module === "object" && module.exports) module.exports = factory();
  else root.EBAdvice = factory();
})(typeof self !== "undefined" ? self : this, function () {
  "use strict";

  /* E în N/mm² pe familie de material; q în N/mm² (1 kPa = 0,001); limita = L / lim */
  var DATA = {
    verificat: false,
    E: { pal: 2800, mdf: 2600, multiplex: 5000, masiv: 9000, default: 2600 },
    shelf: { q: 0.0015, lim: 300 },      // ~150 kg/m²: cărți pe raft, deflexie maximă L/300
    worktop: { q: 0.0030, lim: 400, spanMm: 1000 }, // blat: 300 kg/m² punctual-echivalent, L/400
    door: { minHmm: 1800, maxSlender: 3.2 }, // ușă înaltă și îngustă: tendință de curbare
    heavyDoor: { kg: 12 },                     // peste atât, verifică balamalele (capacitatea lor o știe furnizorul)
    density: { pal: 650, mdf: 750, multiplex: 680, masiv: 700, default: 700 }, // kg/m³
    rod: { spanMm: 1000 }                      // bară de haine fără sprijin la mijloc
  };

  function famOf(name) {
    var s = String(name || "").toLowerCase();
    if (/mdf|lacc|laccato|lacuit|vopsit/.test(s)) return "mdf";
    if (/multiplex|plywood|multistrat/.test(s)) return "multiplex";
    if (/masiv|massello|solid|stejar|nuc|oak|walnut/.test(s)) return "masiv";
    if (/pal|chip|truciolare|melamin|egger/.test(s)) return "pal";
    return "default";
  }

  /* săgeata unui raft simplu sprijinit, sarcină distribuită q pe aria L × adâncime:
     δ = 5 w L^4 / (384 E I), cu w = q · adâncime și I = adâncime · t³ / 12  =>  δ = 0,15625 · q · L⁴ / (E · t³) */
  function deflection(L, t, E, q) {
    if (!(L > 0 && t > 0 && E > 0 && q >= 0)) return null;
    return 0.15625 * q * Math.pow(L, 4) / (E * Math.pow(t, 3));
  }

  /* densitatea unui material (kg/m³): cea scrisă de om pe material (`dens`), altfel valoarea orientativă a familiei. Un singur răspuns pentru toată aplicația (D-307) */
  function densOf(m) {
    if (m && typeof m === "object") { if (+m.dens > 0) return +m.dens; m = m.label; }
    return DATA.density[famOf(m)] || DATA.density.default;
  }

  /* D-307 — cât duce un raft. L = deschiderea dintre laterale, D = adâncimea, t = grosimea (mm), mat = {label, dens} sau numele materialului.
     Aceeași formulă ca la SHELF_SAG (reazem simplu la capete, sarcină uniformă), cu greutatea proprie a plăcii pusă la socoteală. Orientativ: E e ipoteza familiei,
     iar sub sarcină permanentă săgeata crește în timp (fluaj), ceea ce formula NU cuprinde.
     → { own, kg (sarcina utilă la L/lim), sag, ratio, ok, needT, maxL } ; sag/ratio/ok/needT/maxL numai cu `load` (kg) */
  var G9 = 9.81;
  function shelfCap(L, D, t, E, dens) {
    var I = D * t * t * t / 12, W = 384 * E * I / (5 * L * L * DATA.shelf.lim);
    return W / G9 - L * D * t * dens / 1e9;
  }
  function shelfLoad(L, D, t, mat, load) {
    if (!(L > 0 && D > 0 && t > 0)) return null;
    var lb = mat && typeof mat === "object" ? mat.label : mat, E = DATA.E[famOf(lb)] || DATA.E.default, dens = densOf(mat), r1 = function (v) { return Math.round(v * 10) / 10; };
    var own = L * D * t * dens / 1e9, o = { own: r1(own), kg: Math.max(0, Math.floor(shelfCap(L, D, t, E, dens))) };
    if (!(+load > 0)) return o;
    var sag = deflection(L, t, E, (+load + own) * G9 / (L * D)), k;
    o.sag = r1(sag); o.ratio = Math.round(L / sag); o.ok = shelfCap(L, D, t, E, dens) >= +load - 1e-6;
    o.needT = null; for (k = Math.ceil(t); k <= 60; k++) if (shelfCap(L, D, k, E, dens) >= +load) { o.needT = k; break; }
    o.maxL = null; for (k = Math.floor(L); k >= 200; k--) if (shelfCap(k, D, t, E, dens) >= +load * k / L) { o.maxL = k; break; }   // aceeași încărcare pe metru, pe un raft mai scurt
    return o;
  }

  /* D-307 — numărul de balamale după greutatea ușii, din graficul Blum „Number of hinges” (catalog, p. 117; ușă de 600 mm lățime): 2 până la 6 kg, 3 până la 12,
     4 până la 17, 5 până la 22. Numai o recomandare pe ecran: numărul din deviz nu se schimbă singur. Peste 22 kg graficul nu mai dă un număr → null. */
  var BLUM_KG = [[6, 2], [12, 3], [17, 4], [22, 5]];
  function hingesByKg(kg) { for (var i = 0; i < BLUM_KG.length; i++) if (kg <= BLUM_KG[i][0]) return BLUM_KG[i][1]; return null; }

  /* rule: { id, check(row, ctx) -> null | { values } } ; ctx = { th(row), mat(row), data } */
  var RULES = [
    { id: "SHELF_SAG", roles: ["ripiano"],
      check: function (r, c) {
        var t = c.th(r), L = r.lung; if (!(t > 0)) return null;
        var E = c.data.E[famOf(c.mat(r))] || c.data.E.default;
        /* D-307: omul a scris câte kg pune pe raft → se verifică sarcina lui, nu cele 150 kg/m² presupuse */
        var kg = c.load ? +c.load(r) || 0 : 0;
        if (kg > 0 && r.larg > 0) { var S = shelfLoad(L, r.larg, t, c.obj ? c.obj(r) : c.mat(r), kg); return !S || S.ok ? null : { span: L, th: t, sag: S.sag, ratio: S.ratio, kg: kg }; }
        var d = deflection(L, t, E, c.data.shelf.q); if (d == null) return null;
        if (d <= L / c.data.shelf.lim) return null;
        return { span: L, th: t, sag: Math.round(d * 10) / 10, ratio: Math.round(L / d) };
      } },
    { id: "WORKTOP_SPAN", roles: ["blat"],
      check: function (r, c) {
        var t = c.th(r), L = r.lung; if (!(t > 0) || L <= c.data.worktop.spanMm) return null;
        var E = c.data.E[famOf(c.mat(r))] || c.data.E.default;
        var d = deflection(L, t, E, c.data.worktop.q); if (d == null) return null;
        if (d <= L / c.data.worktop.lim) return null;
        return { span: L, th: t, sag: Math.round(d * 10) / 10, ratio: Math.round(L / d) };
      } },
    /* ușile din proiect au rolul „frontale” și numele „Anta…”; un front de sertar are alt rol */
    { id: "TALL_DOOR", roles: ["frontale"], match: function (r) { return /^anta/i.test(r.elemento || ""); },
      check: function (r, c) {
        if (c.aw && c.aw[r.gen || r.modulo || ""]) return null;   // corpul are deja profilul anti-curbare
        var H = Math.max(r.lung, r.larg), W = Math.min(r.lung, r.larg);
        if (!(W > 0) || H < c.data.door.minHmm || H / W < c.data.door.maxSlender) return null;
        return { h: H, w: W, ratio: Math.round(H / W * 10) / 10 };
      } },
    { id: "HEAVY_DOOR", roles: ["frontale"], match: function (r) { return /^anta/i.test(r.elemento || ""); },
      check: function (r, c) {
        var t = c.th(r); if (!(t > 0)) return null;
        var d = c.dens(r);
        var kg = r.lung * r.larg * t * d / 1e9;       // mm³ → m³ cu 1e-9
        if (kg <= c.data.heavyDoor.kg) return null;
        return { kg: Math.round(kg * 10) / 10, h: Math.max(r.lung, r.larg), w: Math.min(r.lung, r.larg) };
      } },
    { id: "ROD_SPAN", roles: ["accessorio"], match: function (r) { return /^asta/i.test(String(r.elemento || "")) || /asta/i.test(String(r.materiale || r.mat || "")); },
      check: function (r, c) {
        var L = Math.max(r.lung, r.larg);
        if (!(L > c.data.rod.spanMm)) return null;
        return { span: Math.round(L), max: c.data.rod.spanMm };
      } }
  ];

  /* rows: [{ elemento, role, lung, larg, pz, ... }]; opt: { th(row), mat(row), data }.
     Întoarce [{ id, role, elemento, modulo, values, n }] grupate pe (regulă, modul, element, valori). */
  function advise(rows, opt) {
    opt = opt || {};
    var c = { th: opt.th || function (r) { return +r.sp || 0; }, mat: opt.mat || function (r) { return r.materiale || r.mat || ""; }, data: opt.data || DATA, load: opt.load || null, obj: opt.obj || null };
    c.dens = opt.obj ? function (r) { return densOf(opt.obj(r) || c.mat(r)); } : function (r) { return c.data.density[famOf(c.mat(r))] || c.data.density.default; };
    var out = [], idx = {};
    c.aw = {};                                        // corpurile care au deja profilul anti-curbare (rând „Profilo anticurvatura”)
    (rows || []).forEach(function (r) { if (/anticurvatura/i.test(r.elemento || "")) c.aw[r.gen || r.modulo || ""] = 1; });
    (rows || []).forEach(function (r) {
      var role = r.role || "";
      RULES.forEach(function (rule) {
        if (rule.roles.indexOf(role) < 0) return;
        if (rule.match && !rule.match(r)) return;
        var v = rule.check(r, c); if (!v) return;
        var key = [rule.id, r.modulo || "", r.elemento || "", JSON.stringify(v)].join("|");
        if (idx[key] != null) { out[idx[key]].n += (r.pz > 0 ? r.pz : 1); return; }
        idx[key] = out.length;
        out.push({ id: rule.id, role: role, gen: r.gen || "", modulo: r.modulo || "", elemento: r.elemento || "", values: v, n: r.pz > 0 ? r.pz : 1 });
      });
    });
    return out;
  }

  /* cheia stabilă a unui sfat: „Păstrăm cum e” se reține pe ea (în proiect, `adviceKeep`).
     Cuprinde valorile: dacă măsurile se schimbă, e altă situație și sfatul reapare. */
  function keyOf(a) { return [a.id, a.gen || a.modulo || "", a.elemento || "", JSON.stringify(a.values || {})].join("|"); }

  var TXT = {
    it: { title: "Consigli tecnici", note: "Indicazioni orientative con valori da verificare col fornitore della lastra: non sono una certificazione.",
      SHELF_SAG: "Ripiano di {span} mm in {th} mm: si flette circa {sag} mm sotto carico (1 : {ratio}). Aggiungi un montante o un rinforzo, oppure usa uno spessore maggiore.",
      SHELF_SAG_KG: "Ripiano di {span} mm in {th} mm con {kg} kg: si flette circa {sag} mm (1 : {ratio}). Aggiungi un montante o un rinforzo, oppure usa uno spessore maggiore.",
      WORKTOP_SPAN: "Piano di {span} mm in {th} mm: freccia stimata {sag} mm (1 : {ratio}). Prevedi un appoggio intermedio o un rinforzo sotto.",
      TALL_DOOR: "Anta {h}×{w} mm (rapporto {ratio}): alta e stretta, tende a imbarcarsi. Valuta il profilo anti-imbarcamento.", HEAVY_DOOR: "Ante da circa {kg} kg ({h}×{w} mm): controlla la portata delle cerniere e il loro numero.",
      ROD_SPAN: "Asta di {span} mm senza appoggio centrale (oltre {max} mm): si piega sotto i vestiti. Aggiungi un supporto al centro.", none: "Nessun avviso.",
      keep: "Teniamo com'è", apply: "Applica il consiglio", kept: "Tenuti così", undo: "Riconsidera", applied: "Consiglio applicato", noFix: "Nessuna modifica automatica sicura per questo avviso.", openGen: "Apri nel Generatore", fixTram: "Aggiunge un tramezzo: {o} → {n}", fixThick: "Ripiani in {m}", fixAW: "Aggiunge il profilo anti-imbarcamento alle ante", fixDoors: "Ante: {o} → {n}" },
    ro: { title: "Sfaturi tehnice", note: "Indicații orientative, cu valori de confirmat la furnizorul plăcii: nu sunt o certificare.",
      SHELF_SAG: "Raft de {span} mm în {th} mm: se îndoaie cam {sag} mm sub sarcină (1 : {ratio}). Adaugă un montant sau o întărire, ori folosește o grosime mai mare.",
      SHELF_SAG_KG: "Raft de {span} mm în {th} mm cu {kg} kg: se îndoaie cam {sag} mm (1 : {ratio}). Adaugă un montant sau o întărire, ori folosește o grosime mai mare.",
      WORKTOP_SPAN: "Blat de {span} mm în {th} mm: săgeată estimată {sag} mm (1 : {ratio}). Prevede un reazem intermediar sau o întărire dedesubt.",
      TALL_DOOR: "Ușă {h}×{w} mm (raport {ratio}): înaltă și îngustă, tinde să se curbeze. Ia în calcul profilul anti-curbare.", HEAVY_DOOR: "Ușă de ~{kg} kg ({h}×{w} mm): verifică capacitatea balamalelor și numărul lor.",
      ROD_SPAN: "Bară de {span} mm fără sprijin la mijloc (peste {max} mm): se îndoaie sub haine. Adaugă un suport central.", none: "Niciun avertisment.",
      keep: "Păstrăm cum e", apply: "Aplicăm sfatul", kept: "Păstrate cum sunt", undo: "Reanalizează", applied: "Sfat aplicat", noFix: "Nicio modificare automată sigură pentru acest sfat.", openGen: "Deschide în Generator", fixTram: "Adaugă un montant: {o} → {n}", fixThick: "Rafturi din {m}", fixAW: "Adaugă profilul anti-curbare la uși", fixDoors: "Uși: {o} → {n}" },
    en: { title: "Technical advice", note: "Orientative guidance with values to be confirmed with the board supplier: not a certification.",
      SHELF_SAG: "Shelf {span} mm in {th} mm board: sags about {sag} mm under load (1 : {ratio}). Add an upright or a stiffener, or use a thicker board.",
      SHELF_SAG_KG: "Shelf {span} mm in {th} mm board with {kg} kg: sags about {sag} mm (1 : {ratio}). Add an upright or a stiffener, or use a thicker board.",
      WORKTOP_SPAN: "Worktop {span} mm in {th} mm board: estimated deflection {sag} mm (1 : {ratio}). Plan an intermediate support or a stiffener underneath.",
      TALL_DOOR: "Door {h}×{w} mm (ratio {ratio}): tall and narrow, prone to warping. Consider the anti-warp profile.", HEAVY_DOOR: "Door of about {kg} kg ({h}×{w} mm): check the hinge load rating and their number.",
      ROD_SPAN: "Rail of {span} mm without a centre support (over {max} mm): it bends under clothes. Add a support in the middle.", none: "No warnings.",
      keep: "Keep as is", apply: "Apply the advice", kept: "Kept as is", undo: "Reconsider", applied: "Advice applied", noFix: "No safe automatic change for this advice.", openGen: "Open in Generator", fixTram: "Adds an upright: {o} → {n}", fixThick: "Shelves in {m}", fixAW: "Adds the anti-warp profile to the doors", fixDoors: "Doors: {o} → {n}" },
    fr: { title: "Conseils techniques", note: "Indications à titre d'orientation, valeurs à confirmer auprès du fournisseur de panneaux : pas une certification.",
      SHELF_SAG: "Étagère de {span} mm en {th} mm : fléchit d'environ {sag} mm sous charge (1 : {ratio}). Ajoutez un montant ou un renfort, ou une épaisseur supérieure.",
      SHELF_SAG_KG: "Étagère de {span} mm en {th} mm avec {kg} kg : fléchit d'environ {sag} mm (1 : {ratio}). Ajoutez un montant ou un renfort, ou une épaisseur supérieure.",
      WORKTOP_SPAN: "Plan de {span} mm en {th} mm : flèche estimée {sag} mm (1 : {ratio}). Prévoyez un appui intermédiaire ou un renfort dessous.",
      TALL_DOOR: "Porte {h}×{w} mm (rapport {ratio}) : haute et étroite, risque de voilage. Envisagez le profil anti-voilage.", HEAVY_DOOR: "Porte d'environ {kg} kg ({h}×{w} mm) : vérifiez la charge admissible des charnières et leur nombre.",
      ROD_SPAN: "Tringle de {span} mm sans appui central (au-delà de {max} mm) : elle plie sous les vêtements. Ajoutez un support au milieu.", none: "Aucun avertissement.",
      keep: "Garder tel quel", apply: "Appliquer le conseil", kept: "Gardés tels quels", undo: "Reconsidérer", applied: "Conseil appliqué", noFix: "Aucune modification automatique sûre pour ce conseil.", openGen: "Ouvrir dans le Générateur", fixTram: "Ajoute un montant : {o} → {n}", fixThick: "Étagères en {m}", fixAW: "Ajoute le profil anti-voilage aux portes", fixDoors: "Portes : {o} → {n}" },
    de: { title: "Technische Hinweise", note: "Orientierungswerte, mit dem Plattenlieferanten zu bestätigen: keine Zertifizierung.",
      SHELF_SAG: "Regal {span} mm in {th} mm: biegt sich unter Last um ca. {sag} mm durch (1 : {ratio}). Mittelstütze oder Verstärkung ergänzen oder dickere Platte wählen.",
      SHELF_SAG_KG: "Regal {span} mm in {th} mm mit {kg} kg: biegt sich um ca. {sag} mm durch (1 : {ratio}). Mittelstütze oder Verstärkung ergänzen oder dickere Platte wählen.",
      WORKTOP_SPAN: "Arbeitsplatte {span} mm in {th} mm: geschätzte Durchbiegung {sag} mm (1 : {ratio}). Zwischenauflage oder Verstärkung darunter vorsehen.",
      TALL_DOOR: "Tür {h}×{w} mm (Verhältnis {ratio}): hoch und schmal, neigt zum Verziehen. Verzugsschutzprofil erwägen.", HEAVY_DOOR: "Tür von etwa {kg} kg ({h}×{w} mm): Tragfähigkeit der Scharniere und deren Anzahl prüfen.",
      ROD_SPAN: "Kleiderstange von {span} mm ohne Mittelstütze (über {max} mm): biegt sich unter Kleidung. Mittelträger ergänzen.", none: "Keine Hinweise.",
      keep: "So lassen", apply: "Rat anwenden", kept: "So belassen", undo: "Neu bewerten", applied: "Rat angewendet", noFix: "Keine sichere automatische Änderung für diesen Hinweis.", openGen: "Im Generator öffnen", fixTram: "Fügt eine Trennwand hinzu: {o} → {n}", fixThick: "Böden aus {m}", fixAW: "Fügt den Verzugsschutz zu den Türen hinzu", fixDoors: "Türen: {o} → {n}" },
    pl: { title: "Wskazówki techniczne", note: "Wartości orientacyjne, do potwierdzenia u dostawcy płyt: to nie certyfikacja.",
      SHELF_SAG: "Półka {span} mm z płyty {th} mm: ugina się ok. {sag} mm pod obciążeniem (1 : {ratio}). Dodaj przegrodę lub wzmocnienie albo grubszą płytę.",
      SHELF_SAG_KG: "Półka {span} mm z płyty {th} mm z obciążeniem {kg} kg: ugina się ok. {sag} mm (1 : {ratio}). Dodaj przegrodę lub wzmocnienie albo grubszą płytę.",
      WORKTOP_SPAN: "Blat {span} mm z płyty {th} mm: szacowane ugięcie {sag} mm (1 : {ratio}). Przewidź podporę pośrednią lub wzmocnienie od spodu.",
      TALL_DOOR: "Front {h}×{w} mm (stosunek {ratio}): wysoki i wąski, skłonny do paczenia. Rozważ profil przeciw paczeniu.", HEAVY_DOOR: "Drzwi ok. {kg} kg ({h}×{w} mm): sprawdź nośność zawiasów i ich liczbę.",
      ROD_SPAN: "Drążek {span} mm bez podpory pośrodku (powyżej {max} mm): ugina się pod ubraniami. Dodaj wspornik na środku.", none: "Brak uwag.",
      keep: "Zostaw tak", apply: "Zastosuj radę", kept: "Zostawione bez zmian", undo: "Rozważ ponownie", applied: "Rada zastosowana", noFix: "Brak bezpiecznej zmiany automatycznej dla tej wskazówki.", openGen: "Otwórz w Generatorze", fixTram: "Dodaje przegrodę: {o} → {n}", fixThick: "Półki z {m}", fixAW: "Dodaje profil przeciw paczeniu do frontów", fixDoors: "Drzwi: {o} → {n}" },
    es: { title: "Consejos técnicos", note: "Valores orientativos, a confirmar con el proveedor de tableros: no es una certificación.",
      SHELF_SAG: "Estante de {span} mm en {th} mm: se flexiona unos {sag} mm bajo carga (1 : {ratio}). Añade un montante o un refuerzo, o usa un grosor mayor.",
      SHELF_SAG_KG: "Estante de {span} mm en {th} mm con {kg} kg: se flexiona unos {sag} mm (1 : {ratio}). Añade un montante o un refuerzo, o usa un grosor mayor.",
      WORKTOP_SPAN: "Encimera de {span} mm en {th} mm: flecha estimada {sag} mm (1 : {ratio}). Prevé un apoyo intermedio o un refuerzo debajo.",
      TALL_DOOR: "Puerta {h}×{w} mm (relación {ratio}): alta y estrecha, tiende a alabearse. Valora el perfil antialabeo.", HEAVY_DOOR: "Puerta de unos {kg} kg ({h}×{w} mm): comprueba la carga admisible de las bisagras y su número.",
      ROD_SPAN: "Barra de {span} mm sin soporte central (más de {max} mm): se dobla con la ropa. Añade un soporte en el medio.", none: "Sin avisos.",
      keep: "Dejar así", apply: "Aplicar el consejo", kept: "Dejados así", undo: "Reconsiderar", applied: "Consejo aplicado", noFix: "Ningún cambio automático seguro para este aviso.", openGen: "Abrir en el Generador", fixTram: "Añade un montante: {o} → {n}", fixThick: "Baldas en {m}", fixAW: "Añade el perfil antialabeo a las puertas", fixDoors: "Puertas: {o} → {n}" }
  };
  function t(lang, key) { return (TXT[lang] && TXT[lang][key]) || TXT.it[key] || key; }
  function text(lang, a) {
    var v = a.values || {}, s = t(lang, a.id === "SHELF_SAG" && v.kg > 0 ? "SHELF_SAG_KG" : a.id);
    return s.replace(/\{(\w+)\}/g, function (m, k) { return v[k] != null ? String(v[k]) : m; });
  }

  return { DATA: DATA, RULES: RULES, advise: advise, deflection: deflection, famOf: famOf, densOf: densOf, shelfLoad: shelfLoad, hingesByKg: hingesByKg, BLUM_KG: BLUM_KG, TXT: TXT, t: t, text: text, keyOf: keyOf };
});
