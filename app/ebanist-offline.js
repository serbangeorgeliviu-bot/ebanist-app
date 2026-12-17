/* ebanist-offline.js — indicator vizibil «lucrezi fără semnal» + ce așteaptă sincronizarea + copie rapidă de siguranță (5.151.0)
   Partea pură (`describe`) decide textele; partea de ecran doar le pune într-un chip fix, vizibil numai cât lipsește semnalul.
   Nu schimbă niciun flux de salvare: localStorage + IndexedDB rămân ca înainte, chipul doar spune adevărul despre ele. */
(function (root) {
"use strict";

var T = {
  off:     { en: "Offline", ro: "Fără semnal", it: "Senza rete", fr: "Hors ligne", de: "Offline", pl: "Brak sieci", es: "Sin conexión" },
  saved:   { en: "Everything is saved on this device.", ro: "Tot ce faci se salvează pe acest dispozitiv.", it: "Tutto viene salvato su questo dispositivo.", fr: "Tout est enregistré sur cet appareil.", de: "Alles wird auf diesem Gerät gespeichert.", pl: "Wszystko zapisuje się na tym urządzeniu.", es: "Todo se guarda en este dispositivo." },
  pending: { en: "{n} project(s) will sync when the signal is back.", ro: "{n} proiect(e) se sincronizează când revine semnalul.", it: "{n} progetto/i si sincronizzano al ritorno della rete.", fr: "{n} projet(s) se synchroniseront au retour du réseau.", de: "{n} Projekt(e) werden bei Netz synchronisiert.", pl: "{n} projekt(ów) zsynchronizuje się po powrocie sieci.", es: "{n} proyecto(s) se sincronizarán al volver la conexión." },
  nosync:  { en: "Not signed in: nothing to sync, your data stays here.", ro: "Fără cont: nu e nimic de sincronizat, datele rămân aici.", it: "Senza account: niente da sincronizzare, i dati restano qui.", fr: "Sans compte : rien à synchroniser, vos données restent ici.", de: "Ohne Konto: nichts zu synchronisieren, die Daten bleiben hier.", pl: "Bez konta: nic do synchronizacji, dane zostają tutaj.", es: "Sin cuenta: nada que sincronizar, los datos se quedan aquí." },
  warn:    { en: "Saving on this device is failing — make a backup copy now.", ro: "Salvarea pe acest dispozitiv nu reușește — fă acum o copie de siguranță.", it: "Il salvataggio su questo dispositivo non riesce — fai subito una copia di sicurezza.", fr: "L’enregistrement sur cet appareil échoue — faites une copie de sauvegarde maintenant.", de: "Speichern auf diesem Gerät schlägt fehl — jetzt Sicherungskopie anlegen.", pl: "Zapis na tym urządzeniu nie działa — zrób teraz kopię zapasową.", es: "Falla el guardado en este dispositivo — haz ahora una copia de seguridad." },
  backup:  { en: "Backup copy", ro: "Copie de siguranță", it: "Copia di sicurezza", fr: "Copie de sauvegarde", de: "Sicherungskopie", pl: "Kopia zapasowa", es: "Copia de seguridad" },
  back:    { en: "Back online", ro: "Semnal revenit", it: "Rete tornata", fr: "Réseau rétabli", de: "Wieder online", pl: "Sieć wróciła", es: "Conexión restablecida" }
};
function tr(lang, k, n) { var o = T[k] || {}, s = o[lang] || o.en || k; return n != null ? s.replace("{n}", n) : s; }

/* in: {online, lang, pending (nr. proiecte nesincronizate sau null), loggedIn, storageOk}
   out: {visible, title, lines[], warn, canBackup} */
function describe(i) {
  var lang = i.lang || "en";
  if (i.online !== false) return { visible: false, title: "", lines: [], warn: false, canBackup: false };
  var lines = [tr(lang, "saved")];
  if (!i.loggedIn) lines.push(tr(lang, "nosync"));
  else if (i.pending > 0) lines.push(tr(lang, "pending", i.pending));
  var warn = i.storageOk === false;
  if (warn) lines = [tr(lang, "warn")];
  return { visible: true, title: tr(lang, "off"), lines: lines, warn: warn, canBackup: true };
}

var chip = null, timer = null, cfg = null, wasOffline = false;
function paint() {
  if (!cfg || typeof document === "undefined") return;
  var d = describe({ online: navigator.onLine, lang: cfg.lang(), pending: cfg.pending(), loggedIn: cfg.loggedIn(), storageOk: cfg.storageOk() });
  if (!d.visible) { if (chip) chip.style.display = "none"; return; }
  if (!chip) {
    chip = document.createElement("div");
    chip.setAttribute("role", "status"); chip.setAttribute("aria-live", "polite"); chip.id = "ebOffline";
    chip.style.cssText = "position:fixed;left:8px;right:8px;bottom:calc(8px + env(safe-area-inset-bottom,0px));z-index:9000;max-width:520px;margin:0 auto;padding:10px 12px;border-radius:12px;background:#1a1d21;color:#fff;border:2px solid #e0a800;font:600 14px/1.35 system-ui,Arial,sans-serif;display:flex;gap:10px;align-items:center;box-shadow:0 4px 18px rgba(0,0,0,.4)";
    document.body.appendChild(chip);
  }
  chip.textContent = "";
  chip.style.borderColor = d.warn ? "#e5484d" : "#e0a800";
  var tx = document.createElement("div"); tx.style.cssText = "flex:1;min-width:0";
  var h = document.createElement("div"); h.style.cssText = "font-weight:800"; h.textContent = "● " + d.title; tx.appendChild(h);
  d.lines.forEach(function (l) { var p = document.createElement("div"); p.style.cssText = "font-weight:500;opacity:.92"; p.textContent = l; tx.appendChild(p); });
  chip.appendChild(tx);
  if (d.canBackup && cfg.backup) {
    var b = document.createElement("button"); b.type = "button"; b.textContent = tr(cfg.lang(), "backup");
    b.style.cssText = "min-height:48px;padding:0 12px;border:0;border-radius:10px;background:#e0a800;color:#111;font:800 14px system-ui,Arial,sans-serif;cursor:pointer";
    b.addEventListener("click", function () { cfg.backup(); });
    chip.appendChild(b);
  }
  chip.style.display = "flex";
}
function tick() {
  var off = navigator.onLine === false;
  if (wasOffline && !off && cfg.toast) cfg.toast(tr(cfg.lang(), "back"));
  wasOffline = off; paint();
  if (off && !timer) timer = setInterval(paint, 20000);
  if (!off && timer) { clearInterval(timer); timer = null; }
}
/* cfg: {lang(), pending(), loggedIn(), storageOk(), backup(), toast(msg)} */
function init(c) {
  cfg = c;
  if (typeof window === "undefined") return;
  window.addEventListener("online", tick); window.addEventListener("offline", tick);
  tick();
}

root.EBOffline = { init: init, describe: describe, refresh: function () { if (cfg) paint(); } };
})(typeof globalThis !== "undefined" ? globalThis : this);
