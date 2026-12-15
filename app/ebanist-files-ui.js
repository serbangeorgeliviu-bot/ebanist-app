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
   - legăturile (numai în shell, unde calea e acordată de Rust) se păstrează
     după repornire în `localStorage["ebanist_filelinks"]`.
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

var LS = "ebanist_filelinks";
var links = {};               // projectId -> { handle, name, saver, lastKey, nextKey, st, err, at }

function lsRead() { try { return JSON.parse(localStorage.getItem(LS) || "{}") || {}; } catch (e) { return {}; } }
function lsWrite() {
  if (files.kind !== "tauri") return;            // mânerele FSA nu se pun în localStorage
  var o = {};
  Object.keys(links).forEach(function (pid) { if (links[pid].handle && links[pid].handle.path) o[pid] = links[pid].handle.path; });
  try { localStorage.setItem(LS, JSON.stringify(o)); } catch (e) {}
}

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

function link(pid, handle, quiet) {
  if (links[pid] && links[pid].saver) links[pid].saver.cancel();
  var e = { handle: handle, name: baseName(handle), lastKey: null, nextKey: null, st: "saved", err: null, at: Date.now() };
  e.saver = EBProjectFile.createAutosaver({
    delay: 2000,
    write: function (text) {
      return files.save(e.handle, text).then(function (h) { e.handle = h || e.handle; e.lastKey = e.nextKey; e.at = Date.now(); });
    },
    onState: function (s, err) { e.st = s; e.err = err; paint(); }
  });
  links[pid] = e;
  lsWrite();
  if (!quiet) paint();
  return e;
}

function unlink(pid) {
  if (links[pid]) { links[pid].saver.cancel(); delete links[pid]; lsWrite(); paint(); }
}

function touch(pid) {
  var e = links[pid]; if (!e) return;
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
  textFor(p).then(function (r) {
    return files.saveAs(p.name || "proiect", r.text).then(function (h) {
      if (!h) return;
      var e = link(p.id, h); e.lastKey = r.key; e.nextKey = r.key;
      toast(tx("flToastSaved")); paint();
    });
  }).catch(function (e) { toast(tx("flErrSave", { err: errMsg(e) })); });
}

function importParsed(r, handle) {
  var o = r.project; if (!o.id) o.id = uid();
  delete o.demo;
  var idx = -1; for (var i = 0; i < state.projects.length; i++) if (state.projects[i].id === o.id) { idx = i; break; }
  var finish = function (replace) {
    if (typeof svPhRestore === "function" && o.svPhotos) svPhRestore(o.svPhotos);
    delete o.svPhotos;
    if (replace) state.projects[idx] = o; else state.projects.unshift(o);
    state.activeId = o.id;
    persist();
    if (!r.legacy && handle) link(o.id, handle);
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
  return importParsed(r, res.handle);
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
  var s;
  if (!e) s = tx("flNone");
  else if (e.st === "error") s = tx("flError", { err: errMsg(e.err) });
  else if (e.st === "saving") s = tx("flSaving", { name: e.name });
  else if (e.st === "pending") s = tx("flPending", { name: e.name });
  else s = tx("flSaved", { time: new Date(e.at).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }), name: e.name });
  q("flStatus").textContent = s;
  q("flStatus").style.color = e && e.st === "error" ? "var(--danger,#e5534b)" : "";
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
      '<button type="button" class="btn ghost" id="flStop" hidden style="margin-top:4px"></button>';
    anchor.insertAdjacentElement("afterend", c);
    document.getElementById("flSaveAs").addEventListener("click", saveAs);
    document.getElementById("flOpen").addEventListener("click", openFile);
    document.getElementById("flStop").addEventListener("click", function () { var p = proj(); if (p) unlink(p.id); });
  }
  /* legăturile din sesiunea trecută (numai shell: calea e acordată de Rust) */
  if (files.kind === "tauri") {
    var saved = lsRead();
    Object.keys(saved).forEach(function (pid) { if (findProject(pid) && typeof saved[pid] === "string") link(pid, { path: saved[pid] }, true); });
    var Tz = window.__TAURI__;
    try { if (Tz.event && Tz.event.listen) Tz.event.listen("ebanist://open-files", function (ev) { (ev.payload || []).forEach(openPath); }); } catch (e) {}
    try { Tz.core.invoke("launch_args").then(function (a) { (a || []).forEach(openPath); }, function () {}); } catch (e) {}
  }
  paint();
  document.addEventListener("click", function () { setTimeout(paint, 80); }, true);
  document.addEventListener("visibilitychange", function () { if (document.hidden) flushAll(); });
  window.addEventListener("pagehide", flushAll);
}

window.EBFilesUI = { kind: files.kind, onPersist: onPersist, flushAll: flushAll, saveAs: saveAs, openFile: openFile, openPath: openPath, link: link, unlink: unlink, links: links, T: T, tx: tx };
if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot); else boot();
})();
