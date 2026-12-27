/* Ebanist — «Schimbă materialul în tot proiectul» (D-303). Partea pură + textele (7 limbi); încercarea pe copie, foaia și scrierea sunt în index.html (ms*).
 * patch(cfg, o)  → configurația cu materialul schimbat, sau null dacă nu se schimbă nimic
 *     o = { from, to, scope: "all"|"front"|"rest", keys: rol→câmp (ROLE_MAT_KEY), S: setările, th: grosimea noului material }
 *     Un rol fără material propriu moștenește structura (D-41): la schimbare parțială moștenirea se fixează, ca restul să rămână cum era.
 * inScope(role, el, scope); diff(vechi, noi) → rândurile cu alte cote: [{el, a:[L,W,pz]|null, b:…}]
 * carry(vechi, bază, noi, o) → materialele puse de mână pe rânduri rămân; cele cu materialul schimbat îl primesc pe cel nou
 * test/matswap.test.js */
(function (root) {
  "use strict";
  const FRONT = ["frontale", "zoccolo"];
  const FRONT_EL = /^(anta|pannello fisso|frontale|fronte estraibile|piano ribaltabile|montante anta|traversa anta|zoccolo|filler)/i;
  const FRONT_ROLE = ["frontale", "cassetto_frontale", "cutie_front", "zoccolo", "filler"];
  const copy = o => JSON.parse(JSON.stringify(o));
  const scopeOk = (front, scope) => scope === "front" ? front : scope === "rest" ? !front : true;
  const inScope = (role, el, scope) => scopeOk(FRONT_ROLE.indexOf(role) >= 0 || FRONT_EL.test(el || ""), scope);
  function eff(cfg, S, keys) {
    const struct = cfg.matBody || (+cfg.t > 0 ? null : S.matBody) || null, out = {};
    Object.keys(keys).forEach(r => { const own = (cfg.mat || {})[r] || cfg[keys[r]] || S[keys[r]] || null; out[r] = { own: own, id: own || (r === "schienale" ? null : struct) }; });
    return { struct: struct, roles: out };
  }
  function patch(cfg, o) {
    if (!o.from || !o.to || o.from === o.to) return null;
    const S = o.S || {}, e = eff(cfg, S, o.keys), c = copy(cfg); let n = 0;
    const put = (r, id) => { if (c.mat && c.mat[r]) c.mat[r] = id; else c[o.keys[r]] = id; };
    const structMoves = e.struct === o.from && scopeOk(false, o.scope);
    Object.keys(o.keys).forEach(r => {
      const x = e.roles[r], hit = scopeOk(FRONT.indexOf(r) >= 0, o.scope);
      if (x.id !== o.from) return;
      if (hit) { if (x.own || !structMoves) { put(r, o.to); n++; } }
      else if (!x.own && structMoves) put(r, o.from);          /* moștenea structura, care se schimbă: rămâne cum era */
    });
    if (structMoves && (c.matBody || S.matBody) === o.from) { c.matBody = o.to; n++; }
    if (c.matCross === o.from && scopeOk(false, o.scope)) { c.matCross = o.to; n++; }
    if (!n) return null;
    if (c.matBody === o.to && cfg.matBody !== o.to && +c.t > 0 && +o.th > 0) c.t = +o.th;
    return c;
  }
  const rk = x => (x.modulo || "") + "|" + (x.elemento || "");
  /* rândul de același fel: întâi cu aceleași cote, apoi cel mai apropiat; fiecare se folosește o dată */
  function take(list, x) {
    let bi = -1, bd = Infinity;
    list.forEach((q, i) => { if (rk(q) !== rk(x)) return; const d = Math.abs(q.lung - x.lung) + Math.abs(q.larg - x.larg) + (q.pz === x.pz ? 0 : .5); if (d < bd) { bd = d; bi = i; } });
    return bi < 0 ? null : list.splice(bi, 1)[0];
  }
  function diff(old, neu) {
    const left = neu.slice(), v = x => [x.lung, x.larg, x.pz], out = [], rest = [];
    const same = (a, b) => rk(a) === rk(b) && Math.abs(a.lung - b.lung) < .05 && Math.abs(a.larg - b.larg) < .05 && a.pz === b.pz;
    old.forEach(o => { const i = left.findIndex(n => same(o, n)); if (i >= 0) left.splice(i, 1); else rest.push(o); });
    rest.forEach(o => { const n = take(left, o); out.push({ el: o.elemento, a: v(o), b: n ? v(n) : null }); });
    left.forEach(n => out.push({ el: n.elemento, a: null, b: v(n) }));
    return out;
  }
  function carry(old, base, neu, o) {
    const b = base.slice(), hand = [];
    old.forEach(x => { const q = take(b, x); if (q && o.key(q.materiale) !== o.key(x.materiale)) hand.push(x); });
    const left = neu.slice();
    hand.forEach(x => { const n = take(left, x); if (n) n.materiale = o.key(x.materiale) === o.fromKey && inScope(x.role, x.elemento, o.scope) ? o.toLabel : x.materiale; });
    return hand.length;
  }

  const K = ["msTitle", "msBtn", "msHint", "msFrom", "msTo", "msPick", "msAll", "msFront", "msRest", "msBefore", "msAfter", "msNoPrice", "msUnits", "msPcs", "msDims", "msSame", "msCut", "msBlocked", "msHand", "msHandTh", "msThick", "msBig", "msOffer", "msLeft", "msNone", "msApply", "msApplyBk", "msDone", "msNotes"];
  const T = {
    ro: ["Schimbă materialul în tot proiectul", "Schimbă materialul", "Vezi întâi ce se schimbă la piese și la preț. Nimic nu se scrie până nu confirmi.", "Materialul de acum", "Materialul nou", "Alege materialul", "Peste tot", "Fronturi și soclu", "Restul corpului", "Cost acum", "Cost după", "Unul dintre materiale nu are preț pus: costul e calculat cu prețul general.", "Ce se schimbă", "{n} buc.", "{n} cote noi", "aceleași cote", "Are piese bifate ca tăiate în materialul vechi. E lăsat deoparte; bifează-l dacă vrei să-l schimbi și pe el.", "Nu se poate schimba aici: {e}", "Piese adăugate de mână", "La piesele adăugate de mână se schimbă numai materialul; cotele le verifici tu.", "Altă grosime: {a} mm → {b} mm. Cotele marcate se recalculează. Înainte de scriere se salvează o copie de siguranță.", "{n} piese nu încap pe placa materialului nou.", "Există o ofertă semnată cu materialul vechi. Ea nu se schimbă.", "{n} buc. rămân în materialul vechi: sunt lăsate deoparte sau materialul lor vine din construcția corpului.", "Nicio piesă nu folosește materialul acesta aici.", "Schimbă materialul", "Salvează o copie și schimbă", "Material schimbat: {b}", "Avertismente noi"],
    it: ["Cambia il materiale in tutto il progetto", "Cambia materiale", "Prima vedi cosa cambia nei pezzi e nel prezzo. Niente viene scritto finché non confermi.", "Materiale attuale", "Materiale nuovo", "Scegli il materiale", "Ovunque", "Frontali e zoccolo", "Resto del mobile", "Costo ora", "Costo dopo", "Uno dei materiali non ha un prezzo impostato: il costo usa il prezzo generale.", "Cosa cambia", "{n} pz", "{n} misure nuove", "stesse misure", "Ha pezzi segnati come tagliati nel materiale vecchio. È lasciato da parte; spuntalo se vuoi cambiare anche questo.", "Non si può cambiare qui: {e}", "Pezzi aggiunti a mano", "Nei pezzi aggiunti a mano cambia solo il materiale; le misure le verifichi tu.", "Spessore diverso: {a} mm → {b} mm. Le misure segnate vengono ricalcolate. Prima di scrivere si salva una copia di sicurezza.", "{n} pezzi non entrano nel pannello del nuovo materiale.", "Esiste un'offerta firmata con il materiale vecchio. Quella non cambia.", "{n} pz restano nel materiale vecchio: sono lasciati da parte o il loro materiale dipende dalla costruzione del mobile.", "Nessun pezzo usa questo materiale qui.", "Cambia materiale", "Salva una copia e cambia", "Materiale cambiato: {b}", "Nuovi avvisi"],
    en: ["Change the material across the project", "Change material", "First see what changes in the parts and the price. Nothing is written until you confirm.", "Current material", "New material", "Choose the material", "Everywhere", "Fronts and plinth", "Rest of the unit", "Cost now", "Cost after", "One of the materials has no price set: the cost uses the general price.", "What changes", "{n} pcs", "{n} new sizes", "same sizes", "Has parts ticked as cut in the old material. It is left out; tick it if you want to change it too.", "Cannot be changed here: {e}", "Parts added by hand", "For parts added by hand only the material changes; check their sizes yourself.", "Different thickness: {a} mm → {b} mm. The marked sizes are recalculated. A backup is saved before anything is written.", "{n} parts do not fit on the new material's sheet.", "There is a signed offer with the old material. It does not change.", "{n} pcs stay in the old material: they were left out, or their material comes from how the unit is built.", "No part uses this material here.", "Change material", "Save a backup and change", "Material changed: {b}", "New warnings"],
    fr: ["Changer le matériau dans tout le projet", "Changer le matériau", "Voyez d’abord ce qui change dans les pièces et le prix. Rien n’est écrit avant votre confirmation.", "Matériau actuel", "Nouveau matériau", "Choisir le matériau", "Partout", "Façades et plinthe", "Reste du meuble", "Coût actuel", "Coût après", "L’un des matériaux n’a pas de prix : le coût utilise le prix général.", "Ce qui change", "{n} pcs", "{n} nouvelles cotes", "mêmes cotes", "Contient des pièces cochées comme coupées dans l’ancien matériau. Il est laissé de côté ; cochez-le pour le changer aussi.", "Impossible à changer ici : {e}", "Pièces ajoutées à la main", "Pour les pièces ajoutées à la main, seul le matériau change ; vérifiez vous-même leurs cotes.", "Épaisseur différente : {a} mm → {b} mm. Les cotes indiquées sont recalculées. Une sauvegarde est faite avant l’écriture.", "{n} pièces ne tiennent pas sur le panneau du nouveau matériau.", "Il existe une offre signée avec l’ancien matériau. Elle ne change pas.", "{n} pcs restent dans l’ancien matériau : laissées de côté, ou leur matériau dépend de la construction du meuble.", "Aucune pièce n’utilise ce matériau ici.", "Changer le matériau", "Sauvegarder et changer", "Matériau changé : {b}", "Nouveaux avertissements"],
    de: ["Material im ganzen Projekt ändern", "Material ändern", "Sehen Sie zuerst, was sich bei Teilen und Preis ändert. Geschrieben wird erst nach Ihrer Bestätigung.", "Jetziges Material", "Neues Material", "Material wählen", "Überall", "Fronten und Sockel", "Rest des Möbels", "Kosten jetzt", "Kosten danach", "Für eines der Materialien ist kein Preis hinterlegt: Es gilt der allgemeine Preis.", "Was sich ändert", "{n} Stk.", "{n} neue Maße", "gleiche Maße", "Enthält Teile, die im alten Material als zugeschnitten markiert sind. Es bleibt außen vor; haken Sie es an, um es ebenfalls zu ändern.", "Hier nicht änderbar: {e}", "Von Hand hinzugefügte Teile", "Bei von Hand hinzugefügten Teilen ändert sich nur das Material; die Maße prüfen Sie selbst.", "Andere Dicke: {a} mm → {b} mm. Die markierten Maße werden neu berechnet. Vor dem Schreiben wird eine Sicherung gespeichert.", "{n} Teile passen nicht auf die Platte des neuen Materials.", "Es gibt ein unterschriebenes Angebot mit dem alten Material. Es ändert sich nicht.", "{n} Stk. bleiben im alten Material: ausgelassen, oder ihr Material ergibt sich aus der Bauweise des Möbels.", "Kein Teil verwendet hier dieses Material.", "Material ändern", "Sichern und ändern", "Material geändert: {b}", "Neue Hinweise"],
    pl: ["Zmień materiał w całym projekcie", "Zmień materiał", "Najpierw zobacz, co zmieni się w elementach i cenie. Nic nie zostanie zapisane bez potwierdzenia.", "Obecny materiał", "Nowy materiał", "Wybierz materiał", "Wszędzie", "Fronty i cokół", "Reszta mebla", "Koszt teraz", "Koszt po zmianie", "Jeden z materiałów nie ma ceny: koszt liczony jest według ceny ogólnej.", "Co się zmienia", "{n} szt.", "nowe wymiary: {n}", "te same wymiary", "Ma elementy oznaczone jako pocięte w starym materiale. Został pominięty; zaznacz go, jeśli też ma się zmienić.", "Nie można tu zmienić: {e}", "Elementy dodane ręcznie", "W elementach dodanych ręcznie zmienia się tylko materiał; wymiary sprawdź samodzielnie.", "Inna grubość: {a} mm → {b} mm. Zaznaczone wymiary zostaną przeliczone. Przed zapisem powstanie kopia zapasowa.", "Elementy, które nie mieszczą się na płycie nowego materiału: {n}.", "Istnieje podpisana oferta ze starym materiałem. Ona się nie zmienia.", "W starym materiale zostaje {n} szt.: pominięte albo ich materiał wynika z konstrukcji mebla.", "Żaden element nie używa tu tego materiału.", "Zmień materiał", "Zapisz kopię i zmień", "Zmieniono materiał: {b}", "Nowe ostrzeżenia"],
    es: ["Cambiar el material en todo el proyecto", "Cambiar material", "Primero ves qué cambia en las piezas y en el precio. No se escribe nada hasta que confirmes.", "Material actual", "Material nuevo", "Elige el material", "En todas partes", "Frentes y zócalo", "Resto del mueble", "Coste ahora", "Coste después", "Uno de los materiales no tiene precio: el coste usa el precio general.", "Qué cambia", "{n} pzs", "{n} medidas nuevas", "mismas medidas", "Tiene piezas marcadas como cortadas en el material antiguo. Queda fuera; márcalo si también quieres cambiarlo.", "No se puede cambiar aquí: {e}", "Piezas añadidas a mano", "En las piezas añadidas a mano solo cambia el material; las medidas las compruebas tú.", "Otro grosor: {a} mm → {b} mm. Las medidas indicadas se recalculan. Antes de escribir se guarda una copia de seguridad.", "{n} piezas no caben en el tablero del material nuevo.", "Hay una oferta firmada con el material antiguo. Esa no cambia.", "{n} pzs siguen en el material antiguo: quedaron fuera o su material depende de la construcción del mueble.", "Ninguna pieza usa este material aquí.", "Cambiar material", "Guardar copia y cambiar", "Material cambiado: {b}", "Avisos nuevos"]
  };
  const I18N = {}; Object.keys(T).forEach(l => { I18N[l] = {}; K.forEach((k, i) => { I18N[l][k] = T[l][i]; }); });
  const API = { I18N, patch, inScope, diff, carry };
  root.EBMatSwap = API;
  if (typeof module !== "undefined" && module.exports) module.exports = API;
})(typeof globalThis !== "undefined" ? globalThis : this);
