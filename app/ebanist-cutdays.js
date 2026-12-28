/* Ebanist — «Program de tăiere» (D-319): plăcile proiectului împărțite pe zile. Partea pură + textele (7 limbi); foaia e în index.html (cd*).
 * Placa nu se împarte: o zi are plăci întregi, în ordinea planului de debitare. Nu calculează cote și nu atinge piesele.
 * p.cutDays = { per: plăci pe zi, set: { cheia plăcii: ziua } }   (opțional, pe proiect; `set` = numai plăcile mutate de om)
 * Cheia plăcii vine din piesele ei: dacă planul se schimbă, mutarea ei nu mai e valabilă și placa revine la împărțirea automată.
 * sheets(units) → plăcile, din unitățile lui EBSaw.buildSeq; build(units, cfg, { edge, holes, unit, over }) → { sheets, days, stale, per }
 * move(cfg, sheets, key, zi), setPer(cfg, n), reset(cfg), ofDay(plan, zi) → cheile unităților zilei
 * test/cutdays.test.js */
(function (root) {
  "use strict";
  const DEF = 10, MAX_PER = 200, MAX_DAY = 366, isObj = x => !!x && typeof x === "object" && !Array.isArray(x);
  const int = (v, max) => { const n = typeof v === "string" && v.trim() ? +v : v; return typeof n === "number" && isFinite(n) && Math.floor(n) >= 1 ? Math.min(max, Math.floor(n)) : 0; };
  function norm(c, def) {
    const set = {}, s = isObj(c) && isObj(c.set) ? c.set : {};
    Object.keys(s).slice(0, 5000).forEach(k => { const d = int(s[k], MAX_DAY); if (/^s[0-9a-z]{1,16}$/.test(k) && d) set[k] = d; });
    return { per: int(isObj(c) && c.per, MAX_PER) || int(def, MAX_PER) || DEF, set };
  }
  const hash = s => { let a = 5381, b = 52711; for (let i = 0; i < s.length; i++) { const c = s.charCodeAt(i); a = (a * 33 ^ c) >>> 0; b = (b * 31 + c) >>> 0; } return "s" + a.toString(36) + b.toString(36); };
  function sheets(units) {
    const out = []; let cur = null;
    (units || []).forEach(u => {
      if (!cur || cur.mat !== u.mat || cur.panel !== u.panel) out.push(cur = { mat: u.mat, panel: u.panel, panels: u.panels, L: u.sheetL, W: u.sheetW, stock: u.stock, units: [] });
      cur.units.push(u);
    });
    out.forEach((s, i) => { s.i = i; s.key = hash(s.L + "x" + s.W + "|" + s.units.map(u => u.key).sort().join("|")); });
    return out;
  }
  function build(units, cfg, o) {
    o = o || {}; const c = norm(cfg, o.per), S = sheets(units), has = {}, by = {}, left = {}, seen = new Map(), last = {}, bad = {};
    S.forEach(s => { has[s.key] = 1; s.auto = Math.floor(s.i / c.per) + 1; s.day = c.set[s.key] || s.auto; });
    (o.over || []).forEach(r => { const m = o.unit ? o.unit(r) : ""; if (m) bad[m] = 1; });
    S.slice().sort((a, b) => a.day - b.day || a.i - b.i).forEach(s => {
      const d = by[s.day] = by[s.day] || { n: s.day, sheets: [], pieces: 0, edge: 0, edgeMm: 0, holes: 0, ready: [] };
      d.sheets.push(s);
      s.units.forEach(u => {
        d.pieces++; const mm = o.edge ? o.edge(u.ref) : 0; if (mm > 0) { d.edge++; d.edgeMm += mm; }
        /* un rând ×2 poate avea o singură piesă găurită: primele bucăți tăiate, atâtea câte sunt cu găuri, deci suma e exactă */
        const k = seen.get(u.ref) || 0; seen.set(u.ref, k + 1); if (o.holes && k < o.holes(u.ref)) d.holes++;
        const m = o.unit ? o.unit(u.ref) : ""; if (m) last[m] = Math.max(last[m] || 0, s.day);
      });
    });
    Object.keys(last).forEach(m => { if (!bad[m]) by[last[m]].ready.push(m); });
    return { per: c.per, sheets: S, days: Object.keys(by).map(Number).sort((a, b) => a - b).map(n => by[n]), stale: Object.keys(c.set).filter(k => !has[k]).length, moved: S.filter(s => s.day !== s.auto).length };
  }
  function move(cfg, plan, key, day) {
    const c = norm(cfg), s = plan.sheets.find(x => x.key === key), d = int(day, MAX_DAY), set = {};
    plan.sheets.forEach(x => { if (c.set[x.key]) set[x.key] = c.set[x.key]; });
    if (s && d) { if (d === s.auto) delete set[key]; else set[key] = d; }
    return { per: plan.per, set };
  }
  const setPer = (cfg, n) => ({ per: int(n, MAX_PER) || norm(cfg).per, set: {} });
  const ofDay = (plan, day) => { const d = plan.days.find(x => x.n === day), o = {}; if (d) d.sheets.forEach(s => s.units.forEach(u => { o[u.key] = 1; })); return o; };
  const K = ["cdBtn", "cdTitle", "cdHint", "cdPer", "cdDay", "cdSheets", "cdSaw", "cdEdge", "cdHoles", "cdCut", "cdReady", "cdStart", "cdList", "cdMove", "cdAuto", "cdMoved", "cdPrint", "cdStale", "cdSkip", "cdNone", "cdDayDone", "cdDayReset"];
  const T = {
    ro: ["Program pe zile", "Program de tăiere pe zile", "Spui câte plăci tai pe zi. Vezi ce merge în fiecare zi la circular, la cant și la găurit și ce corpuri au toate piesele tăiate.", "Plăci pe zi", "Ziua {n}", "Plăci: {n}", "Piese: {n}", "La cant: {n} ({m} m)", "La găurit: {n}", "Tăiate: {d} din {n}", "Au toate piesele tăiate după ziua {n}: {x}", "Taie ziua {n}", "Plăcile zilei", "Ziua pentru {x}", "Împarte din nou", "Plăci mutate de tine: {n}", "Tipărește programul", "Planul de tăiere s-a schimbat, iar plăcile mutate de tine au revenit la împărțirea automată: {n}.", "Piese care nu încap pe placă, neprinse în program: {n}.", "Nu sunt piese de tăiat în proiect.", "Ziua {n} e gata: toate piesele ei sunt tăiate.", "Ștergi marcajele de tăiere pentru ziua {n}?"],
    it: ["Programma a giorni", "Programma di taglio a giorni", "Indichi quanti pannelli tagli al giorno. Vedi cosa va ogni giorno alla sega, alla bordatura e alla foratura e quali mobili hanno tutti i pezzi tagliati.", "Pannelli al giorno", "Giorno {n}", "Pannelli: {n}", "Pezzi: {n}", "Da bordare: {n} ({m} m)", "Da forare: {n}", "Tagliati: {d} di {n}", "Con tutti i pezzi tagliati dopo il giorno {n}: {x}", "Taglia il giorno {n}", "Pannelli del giorno", "Giorno per {x}", "Ridistribuisci", "Pannelli spostati da te: {n}", "Stampa il programma", "Il piano di taglio è cambiato e i pannelli spostati da te sono tornati alla divisione automatica: {n}.", "Pezzi che non entrano nel pannello, esclusi dal programma: {n}.", "Nel progetto non ci sono pezzi da tagliare.", "Il giorno {n} è finito: tutti i suoi pezzi sono tagliati.", "Cancellare i segni di taglio del giorno {n}?"],
    en: ["Plan by day", "Cutting plan by day", "Say how many boards you cut per day. You see what goes to the saw, the edge bander and drilling each day, and which cabinets have all their pieces cut.", "Boards per day", "Day {n}", "Boards: {n}", "Pieces: {n}", "To edge: {n} ({m} m)", "To drill: {n}", "Cut: {d} of {n}", "All pieces cut after day {n}: {x}", "Cut day {n}", "Boards of the day", "Day for {x}", "Split again", "Boards you moved: {n}", "Print the plan", "The cutting layout has changed, so boards you moved are back to the automatic split: {n}.", "Pieces that do not fit on a board, left out of the plan: {n}.", "There are no pieces to cut in this project.", "Day {n} is done: all its pieces are cut.", "Clear the cutting marks for day {n}?"],
    fr: ["Programme par jour", "Programme de découpe par jour", "Indiquez combien de panneaux vous coupez par jour. Vous voyez ce qui part chaque jour à la scie, au chant et au perçage, et quels meubles ont toutes leurs pièces coupées.", "Panneaux par jour", "Jour {n}", "Panneaux : {n}", "Pièces : {n}", "À plaquer : {n} ({m} m)", "À percer : {n}", "Coupées : {d} sur {n}", "Toutes les pièces coupées après le jour {n} : {x}", "Couper le jour {n}", "Panneaux du jour", "Jour pour {x}", "Répartir de nouveau", "Panneaux déplacés par vous : {n}", "Imprimer le programme", "Le plan de découpe a changé ; panneaux que vous aviez déplacés, revenus à la répartition automatique : {n}.", "Pièces qui ne tiennent pas sur un panneau, absentes du programme : {n}.", "Il n’y a aucune pièce à couper dans ce projet.", "Le jour {n} est terminé : toutes ses pièces sont coupées.", "Effacer les marques de coupe du jour {n} ?"],
    de: ["Plan nach Tagen", "Sägeplan nach Tagen", "Geben Sie an, wie viele Platten Sie pro Tag sägen. Sie sehen, was an welchem Tag zur Säge, zur Kante und zum Bohren geht und bei welchen Möbeln alle Teile gesägt sind.", "Platten pro Tag", "Tag {n}", "Platten: {n}", "Teile: {n}", "Zu bekanten: {n} ({m} m)", "Zu bohren: {n}", "Gesägt: {d} von {n}", "Alle Teile gesägt nach Tag {n}: {x}", "Tag {n} sägen", "Platten des Tages", "Tag für {x}", "Neu verteilen", "Von Ihnen verschobene Platten: {n}", "Plan drucken", "Der Zuschnittplan hat sich geändert. Von Ihnen verschobene Platten, die wieder automatisch verteilt sind: {n}.", "Teile, die auf keine Platte passen und im Plan fehlen: {n}.", "In diesem Projekt gibt es keine Teile zum Sägen.", "Tag {n} ist fertig: Alle Teile sind gesägt.", "Sägemarkierungen für Tag {n} löschen?"],
    pl: ["Plan na dni", "Plan cięcia na dni", "Podaj, ile płyt tniesz dziennie. Widzisz, co każdego dnia idzie na piłę, do okleinowania i do wiercenia oraz które meble mają wszystkie elementy pocięte.", "Płyt dziennie", "Dzień {n}", "Płyty: {n}", "Elementy: {n}", "Do okleinowania: {n} ({m} m)", "Do wiercenia: {n}", "Pocięte: {d} z {n}", "Wszystkie elementy pocięte po dniu {n}: {x}", "Tnij dzień {n}", "Płyty tego dnia", "Dzień dla: {x}", "Podziel od nowa", "Płyty przeniesione przez Ciebie: {n}", "Drukuj plan", "Rozkrój się zmienił. Przeniesione przez Ciebie płyty, które wróciły do podziału automatycznego: {n}.", "Elementy, które nie mieszczą się na płycie i nie weszły do planu: {n}.", "W tym projekcie nie ma elementów do cięcia.", "Dzień {n} gotowy: wszystkie jego elementy są pocięte.", "Usunąć oznaczenia cięcia dla dnia {n}?"],
    es: ["Plan por días", "Plan de corte por días", "Indica cuántos tableros cortas al día. Ves qué va cada día a la sierra, al canteado y al taladrado, y qué muebles tienen todas las piezas cortadas.", "Tableros por día", "Día {n}", "Tableros: {n}", "Piezas: {n}", "Para cantear: {n} ({m} m)", "Para taladrar: {n}", "Cortadas: {d} de {n}", "Con todas las piezas cortadas tras el día {n}: {x}", "Cortar el día {n}", "Tableros del día", "Día para {x}", "Repartir de nuevo", "Tableros movidos por ti: {n}", "Imprimir el plan", "El plan de corte ha cambiado y los tableros que habías movido han vuelto al reparto automático: {n}.", "Piezas que no caben en el tablero, fuera del plan: {n}.", "No hay piezas que cortar en este proyecto.", "El día {n} está terminado: todas sus piezas están cortadas.", "¿Borrar las marcas de corte del día {n}?"]
  };
  const I18N = {}; Object.keys(T).forEach(l => { I18N[l] = {}; K.forEach((k, i) => { I18N[l][k] = T[l][i]; }); });
  const API = { DEF, MAX_PER, I18N, K, T, norm, sheets, build, move, setPer, ofDay };
  root.EBCutDays = API;
  if (typeof module !== "undefined" && module.exports) module.exports = API;
})(typeof globalThis !== "undefined" ? globalThis : this);
