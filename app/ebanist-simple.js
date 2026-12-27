/* D-314 — «Simplu / Complet» în Proiectează. Partea pură: ce câmpuri sunt esențiale, când e un câmp «schimbat», cu ce mod se pornește.
   Numai prezentare: un câmp ascuns își păstrează valoarea și ajunge în distinctă ca înainte. De aceea un câmp cu altă valoare decât
   cea de pornire se vede ÎNTOTDEAUNA, și în modul Simplu. Preferința e a dispozitivului (localStorage), nu a proiectului. */
(function (root) {
  "use strict";
  var KEY = "ebanist_ui";
  /* esențiale: câmpurile care țin de un anumit tip (birou, pat, masă, colț…) sunt aici; aplicația le arată oricum numai la tipul lor */
  var CORE = ("bMatBody bMatFront bMatBack bCorner bCornerKind bTram bShelves bHang bDrawers bDoors bFront bHandles bSupport bPlinth " +
    "bBedStor bTblExt bDeskPed bDeskPedW bDeskPedDr bDeskRet bDeskRetL bDeskRetW bDeskDrw bRc bOpen bOpenDoor").split(" ");
  /* valorile cu care pornește formularul, unde nu sunt cele din HTML */
  var DEF = { bHang: "1", bHangGap: "1000", bShelfStep: "320", bDrawZone: "640", bDrawInset: "35", bBedBoxN: "2", bAngL: "90", bAngR: "90" };
  var CORE_SET = {}; CORE.forEach(function (k) { CORE_SET[k] = 1; });
  function isCore(id) { return !!CORE_SET[id]; }
  function isSet(id, value, htmlDefault) {
    var v = value == null ? "" : String(value), d = DEF.hasOwnProperty(id) ? DEF[id] : (htmlDefault == null ? "" : String(htmlDefault));
    return v !== d && v !== "";
  }
  /* grupele fără câmpuri de citit: se văd dacă au ceva în ele */
  function has(x) { return Array.isArray(x) ? x.some(has) : x && typeof x === "object" ? Object.keys(x).some(function (k) { return has(x[k]); }) : x !== undefined && x !== null && x !== "" && x !== 0 && x !== false; }
  function groupSet(id, c) {
    c = c || {};
    var K = { grpHw: ["hwSel", "led", "ledShelves", "suspKg", "lift", "cu", "slide"], grpMatRoles: ["mat"],
      grpAbs: ["partitions", "depthProfile", "fronts", "customCuts", "drawerBlocks", "backCols", "backCutouts", "backRails", "fillers"],
      secPullWrap: ["secPull"], secDrawWrap: ["secDrawers", "secDrawerH", "secDrawerNL"], doorHingeWrap: ["doorHinge"] }[id];
    return !!K && K.some(function (k) { return has(c[k]); });
  }
  /* alegerea omului câștigă; altfel Simplu numai la prima pornire a aplicației, fără proiecte. Testele automate văd totul. */
  function start(o) { return o.stored === "simple" || o.stored === "full" ? o.stored : (!o.seen && !o.auto ? "simple" : "full"); }
  var T = {
    ro: { simple: "Simplu", full: "Complet", more: "Arată toate opțiunile", hint: "Vezi esențialul. Ce ai schimbat rămâne mereu la vedere.", aria: "Câte opțiuni se văd" },
    en: { simple: "Simple", full: "Full", more: "Show all options", hint: "You see the essentials. Anything you have changed always stays visible.", aria: "How many options are shown" },
    it: { simple: "Semplice", full: "Completo", more: "Mostra tutte le opzioni", hint: "Vedi l’essenziale. Quello che hai cambiato resta sempre visibile.", aria: "Quante opzioni si vedono" },
    fr: { simple: "Simple", full: "Complet", more: "Afficher toutes les options", hint: "Vous voyez l’essentiel. Ce que vous avez modifié reste toujours visible.", aria: "Nombre d’options affichées" },
    de: { simple: "Einfach", full: "Vollständig", more: "Alle Optionen anzeigen", hint: "Sie sehen das Wesentliche. Was Sie geändert haben, bleibt immer sichtbar.", aria: "Wie viele Optionen angezeigt werden" },
    pl: { simple: "Prosty", full: "Pełny", more: "Pokaż wszystkie opcje", hint: "Widzisz to, co najważniejsze. To, co zmienisz, zawsze pozostaje widoczne.", aria: "Ile opcji jest widocznych" },
    es: { simple: "Sencillo", full: "Completo", more: "Mostrar todas las opciones", hint: "Ves lo esencial. Lo que hayas cambiado siempre queda a la vista.", aria: "Cuántas opciones se ven" }
  };
  function t(l, k) { return (T[l] || T.en)[k] || T.en[k]; }
  root.EBSimple = { KEY: KEY, CORE: CORE, DEF: DEF, isCore: isCore, isSet: isSet, groupSet: groupSet, start: start, T: T, t: t };
})(typeof globalThis !== "undefined" ? globalThis : this);
