/* Ebanist — Corpurile mele (D-300): biblioteca de corpuri salvate de om. Partea pură + textele (7 limbi); foaia și butoanele sunt în index.html.
 * NU e o a doua listă: intrările stau în `settings.presetAdd` (tipurile proprii de până acum), deci backup-ul, restaurarea și sincronizarea le poartă deja.
 * Intrare: { id, name, cfg, mats?, hw? } — `mats`/`hw` = materialele și articolele proprii folosite, ca un corp să se poată pune și după ce au fost șterse sau pe alt aparat.
 * Fișier: { ebanist_bodies:1, ver, items:[{name,cfg,mats?,hw?}] }. test/bodies.test.js */
(function (root) {
  "use strict";
  const MAX = 300, STRIP = 4;
  const copy = o => JSON.parse(JSON.stringify(o));
  const isObj = o => !!o && typeof o === "object" && !Array.isArray(o);
  /* ce ține de șantier sau de o distinctă anume nu intră în corpul salvat */
  const SITE = ["obstacles", "matStamp", "feetOk"];
  /* tipuri care nu sunt corpuri: se calculează din Releveu */
  const NOT_BODY = ["blat", "cadru"];
  function clean(cfg, name) { const c = copy(cfg || {}); SITE.forEach(k => { delete c[k]; }); if (name) c.name = name; return c; }
  const okCfg = c => isObj(c) && (c.type == null || typeof c.type === "string") && NOT_BODY.indexOf(c.type) < 0
    && ["L", "H", "P"].every(k => c[k] == null || (typeof c[k] === "number" && isFinite(c[k]) && c[k] > 0 && c[k] <= 20000)) && +c.L > 0;
  const okName = n => typeof n === "string" && n.trim().length > 0;
  /* o listă stricată (backup vechi, sincronizare) nu oprește ecranul: intrările fără nume sau configurație se sar */
  function list(arr) { return Array.isArray(arr) ? arr.filter(e => isObj(e) && okName(e.name) && isObj(e.cfg)) : []; }
  function uniqueName(name, has) {
    const n0 = String(name).trim(); if (!has(n0)) return n0;
    const base = n0.replace(/ \(\d+\)$/, ""); let k = 2; while (has(base + " (" + k + ")")) k++; return base + " (" + k + ")";
  }
  /* din `add` (articole cu id), cele la care se referă configurația */
  function used(cfg, add) {
    const ids = new Set(), walk = v => { if (typeof v === "string") ids.add(v); else if (v && typeof v === "object") Object.keys(v).forEach(k => walk(v[k])); };
    walk(cfg); return (add || []).filter(m => m && m.id && ids.has(m.id));
  }
  /* materialele cerute de corp care nu există: motorul ar cădea pe altul fără să spună */
  function missing(cfg, has) {
    const out = [], see = v => { if (typeof v === "string" && v && !has(v) && out.indexOf(v) < 0) out.push(v); };
    Object.keys(cfg || {}).forEach(k => { if (/^mat[A-Z]/.test(k) && k !== "matStamp") see(cfg[k]); });
    if (isObj(cfg && cfg.mat)) Object.keys(cfg.mat).forEach(k => see(cfg.mat[k]));
    return out;
  }
  function entry(id, name, cfg, mats, hw) {
    const e = { id: id, name: name, cfg: clean(cfg, name) };
    if (mats && mats.length) e.mats = copy(mats);
    if (hw && hw.length) e.hw = hw.map(h => { const x = copy(h); delete x.img; return x; });   /* fără poze: setările se sincronizează */
    return e;
  }
  function pack(arr, ver) { return { ebanist_bodies: 1, ver: ver, items: list(arr).map(e => { const o = copy(e); delete o.id; return o; }) }; }
  /* fișier venit de oriunde → intrări curate; `scrub` = EBSanitize.scrub */
  function unpack(o, scrub) {
    if (!isObj(o) || !o.ebanist_bodies || !Array.isArray(o.items)) return null;
    const out = []; let dropped = 0;
    o.items.forEach(x0 => {
      const x = scrub(x0);
      if (out.length >= MAX || !isObj(x) || !okName(x.name) || !okCfg(x.cfg)) { dropped++; return; }
      const name = x.name.trim().slice(0, 80);
      out.push(entry(null, name, x.cfg, Array.isArray(x.mats) ? x.mats.filter(isObj).slice(0, 50) : null, Array.isArray(x.hw) ? x.hw.filter(isObj).slice(0, 50) : null));
    });
    return { items: out, dropped: dropped };
  }
  const same = (a, b) => { const s = v => isObj(v) ? "{" + Object.keys(v).sort().map(k => k + ":" + s(v[k])).join() + "}" : Array.isArray(v) ? "[" + v.map(s).join() + "]" : JSON.stringify(v); return s(a) === s(b); };
  /* un corp existent nu se rescrie: identic = sărit, același nume cu alt conținut = nume nou */
  function merge(have, inc, newId) {
    const out = list(have).slice(); let added = 0, skipped = 0;
    inc.forEach(e => {
      const eq = out.find(x => x.name.toLowerCase() === e.name.toLowerCase());
      if (eq && same(eq.cfg, e.cfg)) { skipped++; return; }
      const name = uniqueName(e.name, n => out.some(x => x.name.toLowerCase() === n.toLowerCase()));
      out.push(entry(newId(), name, e.cfg, e.mats, e.hw)); added++;
    });
    return { list: out, added: added, skipped: skipped };
  }
  /* banda de tipuri arată numai ultimele salvate; restul sunt în foaie */
  const strip = arr => list(arr).slice(-STRIP).reverse();
  const dims = c => c.type === "tondo" || c.type === "ovale" || !(+c.P > 0) ? c.L + "×" + c.H : c.L + "×" + c.H + "×" + c.P;

  const K = ["mbTitle", "mbHint", "mbEmpty", "mbInsert", "mbOpen", "mbRename", "mbDelete", "mbExport", "mbImport", "mbAdded", "mbNoMat", "mbImported", "mbSkipped", "mbBadItems", "mbSaveMod", "mbMatsBack", "mbErr"];
  const T = {
    ro: ["Corpurile mele", "Corpuri reglate de tine, gata de pus în orice proiect, cu materialele și feroneria lor.", "Încă nu ai niciun corp salvat. Reglează un corp și apasă „Salvează corpul”, sau apasă semnul de carte de lângă un corp din Piese.", "Pune în proiect", "Deschide în Proiectează", "Redenumește", "Șterge", "Salvează în fișier", "Adaugă din fișier", "„{n}” e în proiect", "Materialul acestui corp nu mai există: alege altul, apoi generează.", "Corpuri adăugate: {n}", "deja existente: {n}", "nevalide, lăsate afară: {n}", "Salvează în Corpurile mele", "Materiale proprii aduse înapoi: {n}", "Acest corp nu se poate calcula aici: {e}"],
    it: ["I miei mobili", "Mobili regolati da te, pronti per qualsiasi progetto, con i loro materiali e la ferramenta.", "Non hai ancora mobili salvati. Regola un mobile e tocca «Salva il mobile», oppure tocca il segnalibro accanto a un mobile in Pezzi.", "Metti nel progetto", "Apri in Progetta", "Rinomina", "Elimina", "Salva in un file", "Aggiungi da file", "«{n}» è nel progetto", "Il materiale di questo mobile non esiste più: scegline un altro, poi genera.", "Mobili aggiunti: {n}", "già presenti: {n}", "non validi, esclusi: {n}", "Salva tra i miei mobili", "Materiali propri ripristinati: {n}", "Questo mobile non si può calcolare qui: {e}"],
    en: ["My cabinets", "Cabinets you have set up, ready for any project, with their materials and hardware.", "No saved cabinets yet. Set up a cabinet and tap “Save cabinet”, or tap the bookmark next to a cabinet in Parts.", "Add to project", "Open in Design", "Rename", "Delete", "Save to a file", "Add from a file", "“{n}” is in the project", "This cabinet’s material no longer exists: choose another one, then generate.", "Cabinets added: {n}", "already there: {n}", "not valid, left out: {n}", "Save to My cabinets", "Own materials restored: {n}", "This cabinet cannot be calculated here: {e}"],
    fr: ["Mes meubles", "Des meubles réglés par vous, prêts pour tout projet, avec leurs matériaux et leur quincaillerie.", "Aucun meuble enregistré. Réglez un meuble et touchez « Enregistrer le meuble », ou touchez le signet à côté d’un meuble dans Pièces.", "Mettre dans le projet", "Ouvrir dans Concevoir", "Renommer", "Supprimer", "Enregistrer dans un fichier", "Ajouter depuis un fichier", "« {n} » est dans le projet", "Le matériau de ce meuble n’existe plus : choisissez-en un autre, puis générez.", "Meubles ajoutés : {n}", "déjà présents : {n}", "non valides, écartés : {n}", "Enregistrer dans Mes meubles", "Matériaux personnels rétablis : {n}", "Ce meuble ne peut pas être calculé ici : {e}"],
    de: ["Meine Möbel", "Von Ihnen eingestellte Möbel, bereit für jedes Projekt, mit Materialien und Beschlägen.", "Noch keine gespeicherten Möbel. Stellen Sie ein Möbel ein und tippen Sie auf „Möbel speichern“, oder tippen Sie unter Teile auf das Lesezeichen neben einem Möbel.", "Ins Projekt einfügen", "In Entwerfen öffnen", "Umbenennen", "Löschen", "In Datei speichern", "Aus Datei hinzufügen", "„{n}“ ist im Projekt", "Das Material dieses Möbels gibt es nicht mehr: Wählen Sie ein anderes und generieren Sie dann.", "Möbel hinzugefügt: {n}", "bereits vorhanden: {n}", "ungültig, ausgelassen: {n}", "In Meine Möbel speichern", "Eigene Materialien wiederhergestellt: {n}", "Dieses Möbel kann hier nicht berechnet werden: {e}"],
    pl: ["Moje meble", "Meble ustawione przez Ciebie, gotowe do każdego projektu, z materiałami i okuciami.", "Nie masz jeszcze zapisanych mebli. Ustaw mebel i dotknij „Zapisz mebel” albo dotknij zakładki obok mebla w Części.", "Wstaw do projektu", "Otwórz w Projektuj", "Zmień nazwę", "Usuń", "Zapisz do pliku", "Dodaj z pliku", "„{n}” jest w projekcie", "Materiał tego mebla już nie istnieje: wybierz inny, a potem wygeneruj.", "Dodane meble: {n}", "już istniejące: {n}", "nieprawidłowe, pominięte: {n}", "Zapisz w Moich meblach", "Przywrócone własne materiały: {n}", "Tego mebla nie da się tu obliczyć: {e}"],
    es: ["Mis muebles", "Muebles ajustados por ti, listos para cualquier proyecto, con sus materiales y herrajes.", "Aún no tienes muebles guardados. Ajusta un mueble y toca «Guardar el mueble», o toca el marcador junto a un mueble en Piezas.", "Poner en el proyecto", "Abrir en Diseñar", "Cambiar nombre", "Eliminar", "Guardar en un archivo", "Añadir desde un archivo", "«{n}» está en el proyecto", "El material de este mueble ya no existe: elige otro y luego genera.", "Muebles añadidos: {n}", "ya existentes: {n}", "no válidos, excluidos: {n}", "Guardar en Mis muebles", "Materiales propios recuperados: {n}", "Este mueble no se puede calcular aquí: {e}"]
  };
  const I18N = {}; Object.keys(T).forEach(l => { I18N[l] = {}; K.forEach((k, i) => { I18N[l][k] = T[l][i]; }); });
  const API = { MAX, STRIP, NOT_BODY, I18N, clean, list, okCfg, uniqueName, used, missing, entry, pack, unpack, merge, strip, dims };
  root.EBBodies = API;
  if (typeof module !== "undefined" && module.exports) module.exports = API;
})(typeof globalThis !== "undefined" ? globalThis : this);
