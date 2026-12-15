/* =====================================================================
   Ebanist — fișiere de proiect `.ebanist`: ecranul și autosalvarea (E1, D-223)
   ---------------------------------------------------------------------
   Se încarcă DUPĂ scriptul principal și după `ebanist-files.js`: folosește
   `state`, `proj`, `persist`, `toast`, `confirmDlg`, `gateNewProject`,
   `setView`, `svPhMap`, `svPhRestore`, `uid`, `APP_VER`. Nu calculează nicio
   cotă și nu atinge distinta: citește/scrie numai obiectul proiectului.

   Apare numai unde se poate scrie într-un fișier (shell-ul de PC, sau Chrome/
   Edge cu File System Access API). Pe telefon și în browserele fără API
   nu apare nimic și aplicația rămâne exact ca înainte.

   Reguli:
   - „Salvează în fișier…” leagă proiectul de fișier; de atunci fiecare
     `persist()` pune în coadă scrierea (debounce 2 s, fără scrieri suprapuse);
   - un fișier din exportul vechi (fără antet) se deschide, dar NU se leagă
     (altfel autosalvarea i-ar rescrie formatul sub același nume);
   - același `id` deja pe dispozitiv → întrebare înainte să fie înlocuit;
   - lista „Recente” (cel mult 10) și legăturile proiect → fișier se păstrează
     după repornire în IndexedDB (`EBStore`, cheia `filerecents`): în shell
     mânerul e calea (acordată de Rust), în Chrome/Edge e `FileSystemFileHandle`
     (se poate stoca în IndexedDB). La repornire browserul poate cere din nou
     permisiunea de scriere: legătura rămâne, autosalvarea stă în pauză până la
     „Reconectează fișierul” (cere gest). Lista NU intră în backup (mânerele
     nu se pot muta pe alt dispozitiv).
   - Pro (D-226): „Salvează în fișier…” (legarea + autosalvarea) cere Pro, la începutul
     butonului, ca orice export; „Deschide fișier…”, Recente, reconectarea și
     «Încarcă din fișier» rămân gratuite, iar exportul JSON nu se blochează
     niciodată. Dacă Pro se închide cu proiectul legat, autosalvarea stă în
     pauză (nimic nu se șterge, legătura rămâne) și reia când Pro revine;
   - fișier schimbat din afară (alt program, sincronizare, alt dispozitiv):
     înainte de FIECARE scriere fișierul se citește și se compară cu amprenta
     ultimului text scris/citit de noi; dacă diferă, NU se scrie și autosalvarea
     stă în pauză cu alegerea „Încarcă din fișier” / „Păstrează versiunea mea”
     (sau „Salvează în fișier…” = copie nouă). Aceeași verificare, fără scriere,
     la întoarcerea în fereastră. Amprenta se păstrează și în Recente (`dh`),
     deci se vede și o schimbare făcută cât aplicația era închisă.
   ===================================================================== */
(function () {
"use strict";
if (typeof EBFiles === "undefined" || typeof EBProjectFile === "undefined") return;

var LANGS = ["it", "ro", "en", "fr", "de", "pl", "es"];
var T = {
  flTitle: ["File su disco", "Fișier pe disc", "File on disk", "Fichier sur le disque", "Datei auf dem Datenträger", "Plik na dysku", "Archivo en el disco"],
  flHint: ["Salva il progetto in un file .ebanist. Dopo il primo salvataggio le modifiche si scrivono da sole.", "Salvează proiectul într-un fișier .ebanist. După prima salvare, modificările se scriu singure.", "Save the project to an .ebanist file. After the first save, changes are written automatically.", "Enregistrez le projet dans un fichier .ebanist. Après la première sauvegarde, les modifications s'écrivent automatiquement.", "Speichere das Projekt in einer .ebanist-Datei. Nach dem ersten Speichern werden Änderungen automatisch geschrieben.", "Zapisz projekt w pliku .ebanist. Po pierwszym zapisie zmiany zapisują się automatycznie.", "Guarda el proyecto en un archivo .ebanist. Tras el primer guardado, los cambios se escriben solos."],
  flSaveAs: ["Salva in un file…", "Salvează în fișier…", "Save to file…", "Enregistrer dans un fichier…", "In Datei speichern…", "Zapisz do pliku…", "Guardar en un archivo…"],
  flOpen: ["Apri file…", "Deschide fișier…", "Open file…", "Ouvrir un fichier…", "Datei öffnen…", "Otwórz plik…", "Abrir archivo…"],
  flStop: ["Disattiva il salvataggio automatico", "Oprește autosalvarea", "Stop autosave", "Arrêter l'enregistrement automatique", "Automatisches Speichern beenden", "Wyłącz autozapis", "Detener el guardado automático"],
  flNone: ["Questo progetto non è collegato a un file.", "Acest proiect nu e legat de un fișier.", "This project isn't linked to a file.", "Ce projet n'est lié à aucun fichier.", "Dieses Projekt ist mit keiner Datei verknüpft.", "Ten projekt nie jest powiązany z plikiem.", "Este proyecto no está vinculado a un archivo."],
  flPending: ["Modifiche in attesa · {name}", "Modificări în așteptare · {name}", "Changes pending · {name}", "Modifications en attente · {name}", "Änderungen ausstehend · {name}", "Zmiany oczekują · {name}", "Cambios pendientes · {name}"],
  flSaving: ["Salvataggio… · {name}", "Se salvează… · {name}", "Saving… · {name}", "Enregistrement… · {name}", "Speichern… · {name}", "Zapisywanie… · {name}", "Guardando… · {name}"],
  flSaved: ["Salvato alle {time} · {name}", "Salvat la {time} · {name}", "Saved at {time} · {name}", "Enregistré à {time} · {name}", "Gespeichert um {time} · {name}", "Zapisano o {time} · {name}", "Guardado a las {time} · {name}"],
  flError: ["Scrittura non riuscita ({err}). Riprovo alla prossima modifica.", "Scrierea a eșuat ({err}). Reîncerc la următoarea modificare.", "Write failed ({err}). Retrying on the next change.", "Échec de l'écriture ({err}). Nouvel essai à la prochaine modification.", "Schreiben fehlgeschlagen ({err}). Neuer Versuch bei der nächsten Änderung.", "Zapis nie powiódł się ({err}). Ponowię przy następnej zmianie.", "Error al escribir ({err}). Se reintentará en el próximo cambio."],
  flToastSaved: ["Progetto salvato nel file", "Proiect salvat în fișier", "Project saved to file", "Projet enregistré dans le fichier", "Projekt in Datei gespeichert", "Projekt zapisany w pliku", "Proyecto guardado en el archivo"],
  flToastOpened: ["Progetto aperto dal file", "Proiect deschis din fișier", "Project opened from file", "Projet ouvert depuis le fichier", "Projekt aus Datei geöffnet", "Projekt otwarty z pliku", "Proyecto abierto desde el archivo"],
  flReplace: ["Questo progetto è già su questo dispositivo. Sostituirlo con quello del file?", "Acest proiect există deja pe acest dispozitiv. Îl înlocuiești cu cel din fișier?", "This project is already on this device. Replace it with the one from the file?", "Ce projet existe déjà sur cet appareil. Le remplacer par celui du fichier ?", "Dieses Projekt ist bereits auf diesem Gerät. Durch das aus der Datei ersetzen?", "Ten projekt już jest na tym urządzeniu. Zastąpić go projektem z pliku?", "Este proyecto ya está en este dispositivo. ¿Reemplazarlo por el del archivo?"],
  flErrEmpty: ["Il file è vuoto.", "Fișierul e gol.", "The file is empty.", "Le fichier est vide.", "Die Datei ist leer.", "Plik jest pusty.", "El archivo está vacío."],
  flErrJson: ["Il file non è valido (JSON rovinato).", "Fișierul nu e valid (JSON stricat).", "The file isn't valid (broken JSON).", "Le fichier n'est pas valide (JSON endommagé).", "Die Datei ist ungültig (defektes JSON).", "Plik jest nieprawidłowy (uszkodzony JSON).", "El archivo no es válido (JSON dañado)."],
  flErrBackup: ["È un backup completo, non un progetto. Ripristinalo con «Importa».", "E un backup complet, nu un proiect. Restaurează-l cu «Importă».", "This is a full backup, not a project. Restore it with “Import”.", "C'est une sauvegarde complète, pas un projet. Restaurez-la avec « Importer ».", "Das ist ein vollständiges Backup, kein Projekt. Stelle es mit „Importieren“ wieder her.", "To pełna kopia zapasowa, nie projekt. Przywróć ją przez „Importuj”.", "Es una copia de seguridad completa, no un proyecto. Restáurala con «Importar»."],
  flErrNewer: ["Il file viene da una versione più recente di Ebanist. Aggiorna l'app.", "Fișierul vine de la o versiune mai nouă de Ebanist. Actualizează aplicația.", "The file comes from a newer version of Ebanist. Update the app.", "Le fichier provient d'une version plus récente d'Ebanist. Mettez l'application à jour.", "Die Datei stammt aus einer neueren Ebanist-Version. Aktualisiere die App.", "Plik pochodzi z nowszej wersji Ebanist. Zaktualizuj aplikację.", "El archivo viene de una versión más reciente de Ebanist. Actualiza la app."],
  flErrUnknown: ["Non è un file di progetto Ebanist.", "Nu e un fișier de proiect Ebanist.", "This isn't an Ebanist project file.", "Ce n'est pas un fichier de projet Ebanist.", "Das ist keine Ebanist-Projektdatei.", "To nie jest plik projektu Ebanist.", "No es un archivo de proyecto de Ebanist."],
  flErrOpen: ["Impossibile aprire il file: {err}", "Nu pot deschide fișierul: {err}", "Couldn't open the file: {err}", "Impossible d'ouvrir le fichier : {err}", "Datei konnte nicht geöffnet werden: {err}", "Nie można otworzyć pliku: {err}", "No se pudo abrir el archivo: {err}"],
  flErrSave: ["Impossibile salvare: {err}", "Nu pot salva: {err}", "Couldn't save: {err}", "Impossible d'enregistrer : {err}", "Speichern nicht möglich: {err}", "Nie można zapisać: {err}", "No se pudo guardar: {err}"],
  flRecent: ["Recenti", "Recente", "Recent", "Récents", "Zuletzt", "Ostatnie", "Recientes"],
  flReconnect: ["Riconnetti il file", "Reconectează fișierul", "Reconnect the file", "Reconnecter le fichier", "Datei erneut verbinden", "Połącz plik ponownie", "Reconectar el archivo"],
  flReconnectHint: ["Il browser chiede di nuovo il permesso di scrivere in {name}. Il salvataggio automatico è in pausa.", "Browserul cere din nou permisiunea de a scrie în {name}. Autosalvarea e în pauză.", "The browser asks again for permission to write to {name}. Autosave is paused.", "Le navigateur redemande l'autorisation d'écrire dans {name}. L'enregistrement automatique est en pause.", "Der Browser fragt erneut nach der Schreibberechtigung für {name}. Automatisches Speichern ist pausiert.", "Przeglądarka ponownie prosi o zgodę na zapis do {name}. Autozapis jest wstrzymany.", "El navegador vuelve a pedir permiso para escribir en {name}. El guardado automático está en pausa."],
  flForget: ["Rimuovi dai recenti", "Elimină din recente", "Remove from recent", "Retirer des récents", "Aus „Zuletzt“ entfernen", "Usuń z ostatnich", "Quitar de recientes"],
  flConflict: ["«{name}» è stato modificato fuori da Ebanist (un altro programma, la sincronizzazione o un altro dispositivo). Il salvataggio automatico è in pausa per non sovrascrivere quella versione. Con «{save}» puoi anche creare una copia.", "„{name}” a fost modificat în afara Ebanist (alt program, sincronizare sau alt dispozitiv). Autosalvarea e în pauză, ca să nu suprascrie acea versiune. Cu „{save}” poți face și o copie.", "“{name}” was changed outside Ebanist (another program, sync, or another device). Autosave is paused so it doesn't overwrite that version. You can also make a copy with “{save}”.", "« {name} » a été modifié en dehors d'Ebanist (autre programme, synchronisation ou autre appareil). L'enregistrement automatique est en pause pour ne pas écraser cette version. Avec « {save} » vous pouvez aussi faire une copie.", "„{name}“ wurde außerhalb von Ebanist geändert (anderes Programm, Synchronisierung oder anderes Gerät). Das automatische Speichern ist pausiert, damit diese Version nicht überschrieben wird. Mit „{save}“ kannst du auch eine Kopie anlegen.", "„{name}” został zmieniony poza Ebanist (inny program, synchronizacja lub inne urządzenie). Autozapis jest wstrzymany, żeby nie nadpisać tej wersji. Przyciskiem „{save}” możesz też zrobić kopię.", "«{name}» se modificó fuera de Ebanist (otro programa, la sincronización u otro dispositivo). El guardado automático está en pausa para no sobrescribir esa versión. Con «{save}» también puedes hacer una copia."],
  flReloadBtn: ["Carica dal file", "Încarcă din fișier", "Load from the file", "Charger depuis le fichier", "Aus der Datei laden", "Wczytaj z pliku", "Cargar desde el archivo"],
  flKeepBtn: ["Mantieni la mia versione", "Păstrează versiunea mea", "Keep my version", "Garder ma version", "Meine Version behalten", "Zachowaj moją wersję", "Conservar mi versión"],
  flReloadAsk: ["Caricando dal file perdi le modifiche di questo progetto non ancora scritte nel file. Continuare?", "Dacă încarci din fișier, pierzi modificările acestui proiect care nu au ajuns încă în fișier. Continui?", "Loading from the file discards this project's changes that haven't reached the file yet. Continue?", "Charger depuis le fichier supprime les modifications de ce projet qui ne sont pas encore dans le fichier. Continuer ?", "Beim Laden aus der Datei gehen Änderungen dieses Projekts verloren, die noch nicht in der Datei stehen. Fortfahren?", "Wczytanie z pliku odrzuci zmiany tego projektu, które nie trafiły jeszcze do pliku. Kontynuować?", "Al cargar desde el archivo se pierden los cambios de este proyecto que aún no están en el archivo. ¿Continuar?"],
  flToastReloaded: ["Progetto ricaricato dal file", "Proiect reîncărcat din fișier", "Project reloaded from the file", "Projet rechargé depuis le fichier", "Projekt aus der Datei neu geladen", "Projekt wczytany ponownie z pliku", "Proyecto recargado desde el archivo"],
  flNoPro: ["Il salvataggio automatico su file è in Pro. Il progetto resta qui, intero; l'esportazione JSON è gratuita.", "Autosalvarea în fișier e în Pro. Proiectul rămâne aici, întreg; exportul JSON e gratuit.", "Autosave to file is in Pro. Your project stays here, complete; the JSON export is free.", "L'enregistrement automatique dans un fichier est dans Pro. Votre projet reste ici, complet ; l'export JSON est gratuit.", "Automatisches Speichern in eine Datei ist in Pro. Dein Projekt bleibt hier vollständig; der JSON-Export ist kostenlos.", "Autozapis do pliku jest w Pro. Projekt zostaje tu w całości; eksport JSON jest bezpłatny.", "El guardado automático en archivo está en Pro. Tu proyecto se queda aquí, completo; la exportación JSON es gratuita."],
  flNoProj: ["Apri o crea prima un progetto.", "Deschide sau creează întâi un proiect.", "Open or create a project first.", "Ouvrez ou créez d'abord un projet.", "Öffne oder erstelle zuerst ein Projekt.", "Najpierw otwórz lub utwórz projekt.", "Abre o crea primero un proyecto."]
};

function lang() { try { var l = state.lang; return LANGS.indexOf(l) >= 0 ? l : "it"; } catch (e) { return "it"; } }
function tx(key, vars) {
  var row = T[key]; var s = row ? row[LANGS.indexOf(lang())] : key;
  if (vars) for (var k in vars) s = s.split("{" + k + "}").join(vars[k]);
  return s;
}
function errMsg(e) { return String(e && e.message || e || "?").slice(0, 160); }
function baseName(h) {
  if (h && h.path) return String(h.path).split(/[\\\/]/).pop();
  return (h && h.name) || "";
}

var files = EBFiles.make({
  tauri: window.__TAURI__ || null,
  window: window,
  download: null
});
if (files.kind === "download") {
  window.EBFilesUI = { kind: "download", onPersist: function () {}, T: T, tx: tx };
  return;
}

var KEY = "filerecents", MAX_RECENT = 10;
var links = {};               // projectId -> { handle, name, saver, lastKey, nextKey, st, err, at, needsPerm }
var recents = [];             // [{ name, at, handle, pid|null }], cea mai nouă prima
var recentsReady = Promise.resolve();   // addRecent așteaptă încărcarea listei, ca să nu o suprascrie

function proOk() { return typeof isPro === "function" ? isPro() : false; }
function store() { return typeof EBStore !== "undefined" ? EBStore : null; }
function saveRecents() {
  var st = store(); if (!st) return Promise.resolve();
  return Promise.resolve().then(function () { return st.set(KEY, { v: 1, items: recents }); }).catch(function () {});
}
function loadRecents() {
  var st = store(); if (!st) return Promise.resolve([]);
  return Promise.resolve().then(function () { return st.get(KEY); }).then(function (r) {
    return r && Array.isArray(r.items) ? r.items.filter(function (x) { return x && x.handle; }).slice(0, MAX_RECENT) : [];
  }, function () { return []; });
}
function sameHandle(a, b) {
  if (a && b && a.path != null && b.path != null) return Promise.resolve(a.path === b.path);
  if (a && b && typeof a.isSameEntry === "function") return Promise.resolve(a.isSameEntry(b)).catch(function () { return false; });
  return Promise.resolve(false);
}
/* pune fișierul în capul listei (dedupe pe aceeași intrare), cu proiectul legat, dacă e cazul */
function addRecent(handle, pid) {
  return recentsReady.then(function () { return addRecentNow(handle, pid); });
}
function addRecentNow(handle, pid) {
  var i = 0, found = -1;
  var next = function () {
    if (i >= recents.length) return Promise.resolve();
    var idx = i++;
    return sameHandle(recents[idx].handle, handle).then(function (same) { if (same && found < 0) found = idx; return next(); });
  };
  return next().then(function () {
    var rec = { name: baseName(handle), at: Date.now(), handle: handle, pid: pid || null };
    if (found >= 0) { if (!pid) rec.pid = recents[found].pid || null; recents.splice(found, 1); }
    if (pid) recents.forEach(function (r) { if (r.pid === pid) r.pid = null; });   // un proiect = un singur fișier legat
    recents.unshift(rec);
    recents = recents.slice(0, MAX_RECENT);
    return saveRecents();
  }).then(paint);
}
function clearPid(pid) { var ch = false; recents.forEach(function (r) { if (r.pid === pid) { r.pid = null; ch = true; } }); if (ch) saveRecents(); }
function forget(i) { if (i < 0 || i >= recents.length) return; var r = recents[i]; if (r.pid && links[r.pid]) unlink(r.pid); recents.splice(i, 1); saveRecents().then(paint); }

function findProject(pid) { for (var i = 0; i < state.projects.length; i++) if (state.projects[i].id === pid) return state.projects[i]; return null; }

function photosOf(p) { return p.survey && (p.survey.photos || []).length && typeof svPhMap === "function"; }

/* textul fișierului pentru un proiect: poze incluse ca în exportul JSON */
function textFor(p) {
  var mk = function (phs) {
    var o = phs && Object.keys(phs).length ? Object.assign({}, p, { svPhotos: phs }) : p;
    return { text: EBProjectFile.build(o, { appVer: typeof APP_VER !== "undefined" ? APP_VER : null }), key: JSON.stringify(o) };
  };
  if (photosOf(p)) return svPhMap([p]).then(mk, function () { return mk(null); });
  return Promise.resolve(mk(null));
}

/* amprenta fișierului în Recente: o schimbare făcută cât aplicația era închisă se vede la repornire */
function setDh(pid, h) { var ch = false; recents.forEach(function (r) { if (r.pid === pid && r.dh !== h) { r.dh = h; ch = true; } }); if (ch) saveRecents(); }

/* fișierul s-a schimbat în afara noastră: nu se mai scrie până la alegerea omului */
function setConflict(pid, e, v) { e.conflict = { hash: v.hash }; e.saver.cancel(); paint(); }
function verify(e) { return EBProjectFile.verifyDisk(function () { return files.read(e.handle); }, e.diskHash); }

function link(pid, handle, quiet, diskHash) {
  if (links[pid] && links[pid].saver) links[pid].saver.cancel();
  var e = { handle: handle, name: baseName(handle), lastKey: null, nextKey: null, st: "saved", err: null, at: Date.now(), diskHash: diskHash == null ? null : diskHash, conflict: null, checking: false };
  e.saver = EBProjectFile.createAutosaver({
    delay: 2000,
    write: function (text) {
      if (!proOk()) { e.noPro = true; var np = new Error("pro"); np.code = "nopro"; return Promise.reject(np); }
      /* nu se suprascrie niciodată un fișier schimbat din afară */
      return verify(e).then(function (v) {
        if (v.changed) { e.conflict = { hash: v.hash }; var c = new Error("conflict"); c.code = "conflict"; throw c; }
        return files.save(e.handle, text);
      }).then(function (h) { e.handle = h || e.handle; e.lastKey = e.nextKey; e.at = Date.now(); e.diskHash = EBProjectFile.hashText(text); setDh(pid, e.diskHash); });
    },
    onState: function (s, err) { e.st = s; e.err = err; if (err && err.code === "nopro") { e.st = "saved"; e.err = null; } paint(); }
  });
  links[pid] = e;
  if (!quiet) addRecent(handle, pid).then(function () { if (e.diskHash) setDh(pid, e.diskHash); });
  else if (e.diskHash) setDh(pid, e.diskHash);
  return e;
}

/* verificare fără scriere (la întoarcerea în fereastră, la reconectare): schimbat pe disc → conflict */
var lastCheck = 0;
function checkAll(force) {
  var now = Date.now(); if (!force && now - lastCheck < 3000) return; lastCheck = now;
  Object.keys(links).forEach(function (pid) {
    var e = links[pid]; if (!e || e.needsPerm || e.conflict || e.noPro || e.checking || e.st === "saving") return;
    e.checking = true;
    verify(e).then(function (v) { e.checking = false; if (v.changed && !e.conflict && links[pid] === e) setConflict(pid, e, v); },
                   function () { e.checking = false; });
  });
}

/* „Păstrează versiunea mea”: se acceptă starea de pe disc ca bază și se rescrie cu proiectul de aici */
function keepMine() {
  var p = null; try { p = proj(); } catch (x) {}
  var e = p && links[p.id]; if (!e || !e.conflict) return;
  e.diskHash = e.conflict.hash; e.conflict = null; e.lastKey = null;
  paint(); touch(p.id);
}

/* „Încarcă din fișier”: proiectul de aici devine cel din fișier */
function reloadFromFile() {
  var p = null; try { p = proj(); } catch (x) {}
  var e = p && links[p.id]; if (!e || !e.conflict) return;
  var unsaved = e.st !== "saved";
  var go = function () {
    return Promise.resolve(files.read(e.handle)).then(function (text) {
      var r = EBProjectFile.parse(text);
      if (!r.ok) { toast(tx(ERR[r.code] || "flErrUnknown")); return; }
      var o = r.project; if (o.id && o.id !== p.id) { toast(tx("flErrUnknown")); return; }
      o.id = p.id; delete o.demo;
      if (typeof svPhRestore === "function" && o.svPhotos) svPhRestore(o.svPhotos);
      delete o.svPhotos;
      for (var i = 0; i < state.projects.length; i++) if (state.projects[i].id === p.id) state.projects[i] = o;
      return textFor(o).then(function (t) {
        e.lastKey = t.key; e.nextKey = t.key; e.diskHash = EBProjectFile.hashText(text); setDh(p.id, e.diskHash);
        e.conflict = null; e.st = "saved"; e.err = null; e.at = Date.now();
        persist();
        try { setView("list"); } catch (x) {}
        toast(tx("flToastReloaded")); paint();
      });
    }).catch(function (x) { toast(tx("flErrOpen", { err: errMsg(x) })); });
  };
  if (unsaved) return confirmDlg(tx("flReloadAsk")).then(function (ok) { if (ok) return go(); });
  return go();
}

function unlink(pid) {
  if (links[pid]) { links[pid].saver.cancel(); delete links[pid]; clearPid(pid); paint(); }
}

function touch(pid) {
  var e = links[pid]; if (!e || e.needsPerm || e.conflict) return;
  if (!proOk()) { e.noPro = true; e.saver.cancel(); e.st = "saved"; paint(); return; }   // fără Pro nu se scrie; proiectul rămâne întreg în aplicație
  if (e.noPro) { e.noPro = false; e.lastKey = null; }                                   // Pro a revenit: se rescrie ce s-a schimbat între timp
  e.saver.touch(function () {
    var p = findProject(pid); if (!p) return null;
    return textFor(p).then(function (r) {
      if (r.key === e.lastKey) return null;      // nimic nou de scris
      e.nextKey = r.key; return r.text;
    });
  });
}

function onPersist() {
  var ids = Object.keys(links); if (!ids.length) return;
  ids.forEach(touch);
}

function flushAll() { Object.keys(links).forEach(function (pid) { try { links[pid].saver.flush(); } catch (e) {} }); }

/* ---------- salvare / deschidere ---------- */
function saveAs() {
  var p = proj(); if (!p) { toast(tx("flNoProj")); return; }
  if (typeof proGate === "function" && !proGate("file")) return;   // D-226: legarea de fișier + autosalvarea sunt Pro
  textFor(p).then(function (r) {
    return files.saveAs(p.name || "proiect", r.text).then(function (h) {
      if (!h) return;
      var e = link(p.id, h, false, EBProjectFile.hashText(r.text)); e.lastKey = r.key; e.nextKey = r.key;
      toast(tx("flToastSaved")); paint();
    });
  }).catch(function (e) { toast(tx("flErrSave", { err: errMsg(e) })); });
}

function importParsed(r, handle, text) {
  var o = r.project; if (!o.id) o.id = uid();
  delete o.demo;
  var idx = -1; for (var i = 0; i < state.projects.length; i++) if (state.projects[i].id === o.id) { idx = i; break; }
  var finish = function (replace) {
    if (typeof svPhRestore === "function" && o.svPhotos) svPhRestore(o.svPhotos);
    delete o.svPhotos;
    if (replace) state.projects[idx] = o; else state.projects.unshift(o);
    state.activeId = o.id;
    persist();
    if (!r.legacy && handle) link(o.id, handle, false, text != null ? EBProjectFile.hashText(text) : null);
    else if (handle) addRecent(handle, null);       // exportul vechi: în Recente, dar nelegat
    try { setView("list"); } catch (e) {}
    toast(tx("flToastOpened")); paint();
  };
  if (idx >= 0) return confirmDlg(tx("flReplace")).then(function (ok) { if (ok) finish(true); });
  if (typeof gateNewProject === "function" && !gateNewProject()) return;
  finish(false);
}

var ERR = { empty: "flErrEmpty", json: "flErrJson", backup: "flErrBackup", newer: "flErrNewer", unknown: "flErrUnknown" };
function handleOpened(res) {
  if (!res) return;
  var r = EBProjectFile.parse(res.text);
  if (!r.ok) { toast(tx(ERR[r.code] || "flErrUnknown")); return; }
  return importParsed(r, res.handle, res.text);
}
function openFile() { files.openProject().then(handleOpened).catch(function (e) { toast(tx("flErrOpen", { err: errMsg(e) })); }); }
function openPath(path) { if (files.readPath) files.readPath(path).then(handleOpened).catch(function (e) { toast(tx("flErrOpen", { err: errMsg(e) })); }); }

/* ---------- card ---------- */
function paint() {
  var card = document.getElementById("flCard"); if (!card) return;
  var q = function (id) { return document.getElementById(id); };
  q("flTitle").textContent = tx("flTitle"); q("flHint").textContent = tx("flHint");
  q("flSaveAs").lastChild.textContent = " " + tx("flSaveAs"); q("flOpen").lastChild.textContent = " " + tx("flOpen"); q("flStop").textContent = tx("flStop");
  var p = null; try { p = proj(); } catch (e) {}
  var e = p && links[p.id];
  q("flStop").hidden = !e;
  q("flReconnect").hidden = !(e && e.needsPerm); q("flReconnect").textContent = tx("flReconnect");
  var cf = !!(e && e.conflict && !e.needsPerm);
  q("flReload").hidden = !cf; q("flKeep").hidden = !cf; q("flReload").textContent = tx("flReloadBtn"); q("flKeep").textContent = tx("flKeepBtn");
  var s;
  if (!e) s = tx("flNone");
  else if (e.needsPerm) s = tx("flReconnectHint", { name: e.name });
  else if (e.noPro || !proOk()) s = tx("flNoPro");
  else if (e.conflict) s = tx("flConflict", { name: e.name, save: tx("flSaveAs").replace(/…$/, "") });
  else if (e.st === "error") s = tx("flError", { err: errMsg(e.err) });
  else if (e.st === "saving") s = tx("flSaving", { name: e.name });
  else if (e.st === "pending") s = tx("flPending", { name: e.name });
  else s = tx("flSaved", { time: new Date(e.at).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }), name: e.name });
  q("flStatus").textContent = s;
  q("flStatus").style.color = e && (e.conflict || e.st === "error") ? "var(--danger,#e5534b)" : "";
  paintRecents();
}

/* rândurile se construiesc cu DOM, nu cu innerHTML: numele fișierului vine din exterior */
function paintRecents() {
  var box = document.getElementById("flRecentBox"), list = document.getElementById("flRecent"); if (!box || !list) return;
  box.hidden = !recents.length;
  document.getElementById("flRecentT").textContent = tx("flRecent");
  while (list.firstChild) list.removeChild(list.firstChild);
  recents.forEach(function (r, i) {
    var row = document.createElement("div"); row.style.cssText = "display:flex;gap:4px;align-items:center;margin:2px 0";
    var b = document.createElement("button"); b.type = "button"; b.className = "btn ghost"; b.dataset.flRecent = String(i);
    b.style.cssText = "flex:1;justify-content:flex-start;text-align:left;min-height:40px;overflow:hidden";
    var n = document.createElement("span"); n.textContent = r.name || "?"; n.style.cssText = "overflow:hidden;text-overflow:ellipsis;white-space:nowrap";
    var t = document.createElement("span"); t.className = "mini"; t.style.cssText = "margin-left:8px;white-space:nowrap";
    t.textContent = (r.pid && links[r.pid] ? "● " : "") + new Date(r.at).toLocaleDateString([], { day: "2-digit", month: "2-digit" });
    b.appendChild(n); b.appendChild(t);
    b.addEventListener("click", function () { openRecent(i); });
    var x = document.createElement("button"); x.type = "button"; x.className = "btn ghost"; x.dataset.flForget = String(i);
    x.textContent = "×"; x.title = tx("flForget"); x.setAttribute("aria-label", tx("flForget")); x.style.cssText = "min-width:40px;min-height:40px";
    x.addEventListener("click", function () { forget(i); });
    row.appendChild(b); row.appendChild(x); list.appendChild(row);
  });
}

/* fișier din „Recente”: în shell calea e deja acordată; în browser trebuie permisiune de citire (gest = acest click) */
function openRecent(i) {
  var r = recents[i]; if (!r) return;
  var h = r.handle;
  if (h.path != null && files.readPath) { openPath(h.path); return; }
  var perm = typeof h.requestPermission === "function" ? h.requestPermission({ mode: "readwrite" }) : Promise.resolve("granted");
  Promise.resolve(perm).then(function (st) {
    if (st !== "granted") return;
    return h.getFile().then(function (f) { return f.text(); }).then(function (text) { return handleOpened({ text: text, handle: h, name: r.name }); });
  }).catch(function (e) { toast(tx("flErrOpen", { err: errMsg(e) })); });
}

/* după repornire: permisiunea de scriere a mânerului FSA poate fi „prompt”; se cere la un gest */
function reconnect() {
  var p = null; try { p = proj(); } catch (e) {}
  var e = p && links[p.id]; if (!e || !e.needsPerm) return;
  Promise.resolve(e.handle.requestPermission({ mode: "readwrite" })).then(function (st) {
    if (st === "granted") { e.needsPerm = false; touch(p.id); checkAll(true); }
    paint();
  }).catch(function (err) { toast(tx("flErrOpen", { err: errMsg(err) })); });
}

function boot() {
  var anchor = document.getElementById("btnJson");
  if (anchor && !document.getElementById("flCard")) {
    var c = document.createElement("div");
    c.id = "flCard"; c.style.cssText = "margin:10px 0 6px;padding:10px 12px;border:1px solid var(--line,#2a3a33);border-radius:10px";
    c.innerHTML = '<div id="flTitle" style="font-weight:600"></div><p class="mini" id="flHint" style="margin:4px 0 8px"></p>' +
      '<div style="display:flex;gap:6px;flex-wrap:wrap">' +
      '<button type="button" class="btn" id="flSaveAs"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="18" height="18"><path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2zM17 21v-8H7v8M7 3v5h8"/></svg><span> </span></button>' +
      '<button type="button" class="btn ghost" id="flOpen"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="18" height="18"><path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/></svg><span> </span></button>' +
      '</div><p class="mini" id="flStatus" style="margin:8px 0 2px"></p>' +
      '<div style="display:flex;gap:6px;flex-wrap:wrap"><button type="button" class="btn" id="flReconnect" hidden></button>' +
      '<button type="button" class="btn" id="flReload" hidden></button><button type="button" class="btn ghost" id="flKeep" hidden></button>' +
      '<button type="button" class="btn ghost" id="flStop" hidden></button></div>' +
      '<div id="flRecentBox" hidden style="margin-top:10px"><div class="mini" id="flRecentT" style="margin-bottom:4px;font-weight:600"></div><div id="flRecent"></div></div>';
    anchor.insertAdjacentElement("afterend", c);
    document.getElementById("flSaveAs").addEventListener("click", saveAs);
    document.getElementById("flOpen").addEventListener("click", openFile);
    document.getElementById("flStop").addEventListener("click", function () { var p = proj(); if (p) unlink(p.id); });
    document.getElementById("flReconnect").addEventListener("click", reconnect);
    document.getElementById("flReload").addEventListener("click", reloadFromFile);
    document.getElementById("flKeep").addEventListener("click", keepMine);
  }
  /* lista „Recente” și legăturile din sesiunea trecută */
  recentsReady = loadRecents().then(function (items) {
    recents = items;
    var chain = Promise.resolve();
    recents.forEach(function (r) {
      if (!r.pid || !findProject(r.pid) || links[r.pid]) return;
      chain = chain.then(function () {
        var e = link(r.pid, r.handle, true, r.dh || null);
        if (r.handle.path == null && typeof r.handle.queryPermission === "function") {
          return Promise.resolve(r.handle.queryPermission({ mode: "readwrite" })).then(function (st) { if (st !== "granted") e.needsPerm = true; }, function () { e.needsPerm = true; });
        }
      });
    });
    return chain;
  }).then(function () { paint(); checkAll(true); });
  if (files.kind === "tauri") {
    var Tz = window.__TAURI__;
    try { if (Tz.event && Tz.event.listen) Tz.event.listen("ebanist://open-files", function (ev) { (ev.payload || []).forEach(openPath); }); } catch (e) {}
    try { Tz.core.invoke("launch_args").then(function (a) { (a || []).forEach(openPath); }, function () {}); } catch (e) {}
  }
  paint();
  document.addEventListener("click", function () { setTimeout(paint, 80); }, true);
  document.addEventListener("visibilitychange", function () { if (document.hidden) flushAll(); else checkAll(); });
  window.addEventListener("focus", function () { checkAll(); });
  window.addEventListener("pagehide", flushAll);
}

window.EBFilesUI = { kind: files.kind, onPersist: onPersist, flushAll: flushAll, saveAs: saveAs, openFile: openFile, openPath: openPath, link: link, unlink: unlink, links: links, recents: function () { return recents; }, openRecent: openRecent, forget: forget, reconnect: reconnect, check: checkAll, keepMine: keepMine, reload: reloadFromFile, T: T, tx: tx };
if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot); else boot();
})();
