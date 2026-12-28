/* D-313 — «Toate funcțiile»: harta aplicației în șase categorii. Partea pură: lista, căutarea, textele.
   `el` = id-ul butonului adevărat (numele se ia de pe el, nu se scrie a doua oară), `v` = ecranul lui, `proj` = cere un proiect,
   `show` = numai duce acolo, fără să apese. O funcție nouă cu buton propriu se adaugă aici, într-o singură categorie. */
(function (root) {
  "use strict";
  var CATS = ["measure", "design", "hw", "cut", "client", "site"], ALL = CATS.concat("app");   // «app» = ajutor, cont, setări: apare numai în foaie, fără dală
  function g(cat, v, ids, o) { return ids.map(function (id) { var x = { el: id, cat: cat }; if (v) x.v = v; for (var k in o) x[k] = o[k]; return x; }); }
  var P = { proj: 1 };
  var ITEMS = [].concat(
    g("measure", "survey", ["btnSvAddWall"], { proj: 1, show: 1, lb: "svAddWall" }), g("measure", "survey", ["btnSvAddObst"], { proj: 1, show: 1, lb: "svAddObst" }), g("measure", "survey", ["btnSvDxf"], { proj: 1, lb: "svImportDxf" }), g("measure", "survey", ["btnSvScan"], { proj: 1, lb: "svImportScan" }),
    g("measure", "survey", ["btnRoom3D"], P), g("measure", "survey", ["btnClear"], { proj: 1, lb: "clearTitle" }),
    g("design", "projects", ["btnNewProject", "btnDemo", "btnPhotoAI", "btnImport", "btnNewColl"]),
    g("design", "build", ["btnBodies"], { proj: 1, lb: "mbTitle" }), g("design", "build", ["btnVanity"], { proj: 1, lb: "vnChip" }), g("design", "build", ["btnMirror"], { proj: 1, lb: "vmChip" }), g("design", "build", ["btnColumn"], { proj: 1, lb: "vcChip" }), g("design", "build", ["btnSlopeCalc", "btnRender3d", "btnExplode"], P), g("design", "build", ["btnDecor3d"], { proj: 1, lb: "dcBtn" }), g("design", "build", ["btnRoom", "btnAR"], P),
    g("hw", null, ["btnCatalog"]), g("hw", "projects", ["btnDrawCalc"]), g("hw", "build", ["btnHw3d", "btnHoles3d"], P), g("hw", "list", ["btnMatSwap"], P), g("hw", "summary", ["btnOrderSend"], P),
    g("cut", "nest", ["btnSaw", "btnCutDays", "btnDef", "btnGs"], P), g("cut", "summary", ["btnStations", "btnPdf", "btnLabels", "btnLabelsRoll", "btnLab", "btnOrder", "btnCsv", "btnShare"], P),
    g("client", null, ["btnClient"], P), g("client", "summary", ["btnQuote", "btnPassport", "btnSummary"], P), g("client", "build", ["btnAsm3d", "btnRec3d"], P),
    g("site", "build", ["btnDraw", "btnElab", "btnAsmA3", "btnPack", "btnJig"], P), g("site", "projects", ["btnSiteMode"]), g("site", "summary", ["btnMont", "btnHandover", "btnTransp"], P), g("site", "list", ["btnWork"], { proj: 1, lb: "wkTitle" }),
    g("app", null, ["btnHelp", "btnAccount", "btnSettings"]), g("app", "summary", ["btnJson"], P));
  var IC = {
    measure: '<path d="M3 16 16 3l5 5L8 21z"/><path d="m7 12 2 2M10 9l2 2M13 6l2 2"/>',
    design: '<path d="M21 16V8l-9-5-9 5v8l9 5z"/><path d="M3.3 7.3 12 12l8.7-4.7M12 22V12"/>',
    hw: '<rect x="3" y="4" width="8" height="16" rx="2"/><path d="M11 12h10M17 8v8"/><path d="M7 8h.01M7 16h.01"/>',
    cut: '<circle cx="6" cy="6" r="3"/><circle cx="6" cy="18" r="3"/><path d="M20 4 8.1 15.9M14.5 14.5 20 20M8.1 8.1 12 12"/>',
    client: '<path d="M21 3 3 10.5l7 3 3 7z"/><path d="m10 13.5 4-4"/>',
    site: '<path d="M4 21V9l8-6 8 6v12"/><path d="M9 21v-7h6v7"/>'
    , app: '<circle cx="12" cy="12" r="3"/><path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2.1 2.1M16.3 16.3l2.1 2.1M18.4 5.6l-2.1 2.1M7.7 16.3l-2.1 2.1"/>'
  };
  function icon(c) { return '<svg class="tl-ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (IC[c] || "") + "</svg>"; }
  function norm(s) { return String(s || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/ł/g, "l").replace(/ß/g, "ss"); }
  /* toate cuvintele căutate, în numele funcției sau al categoriei; întâi cele găsite în nume */
  function search(list, q) {
    var w = norm(q).split(/\s+/).filter(Boolean); if (!w.length) return list.slice();
    var a = [], b = [];
    list.forEach(function (x) { var n = norm(x.name), c = n + " " + norm(x.catName);
      if (w.every(function (k) { return n.indexOf(k) >= 0; })) a.push(x); else if (w.every(function (k) { return c.indexOf(k) >= 0; })) b.push(x); });
    return a.concat(b);
  }
  var T = {
    ro: { how: "Cum se face, cu imagini", howSee: "Vezi cum se face", title: "Toate funcțiile", search: "Caută o funcție…", all: "Toate", none: "Nicio funcție cu numele ăsta. Încearcă un cuvânt mai scurt.", fold: "Strânge toate corpurile", unfold: "Deschide toate corpurile",
      c_measure: "Măsoară", d_measure: "Pereți, înălțimi, obstacole, camera în 3D", c_design: "Proiectează", d_design: "Proiecte, corpuri, aspect 3D", c_hw: "Materiale și feronerie", d_hw: "Catalog, sertare, găuri, materiale",
      c_cut: "Taie", d_cut: "Plan de tăiere, liste, etichete, furnizor", c_client: "Arată clientului", d_client: "Prezentare, ofertă, animație", c_site: "Montaj și atelier", d_site: "Desene, montaj, recepție, ore lucrate", c_app: "Aplicația", d_app: "Ajutor, cont, setări, copie de siguranță" },
    en: { how: "How to, with pictures", howSee: "See how to", title: "All functions", search: "Find a function…", all: "All", none: "No function with that name. Try a shorter word.", fold: "Collapse all units", unfold: "Expand all units",
      c_measure: "Measure", d_measure: "Walls, heights, obstacles, room in 3D", c_design: "Design", d_design: "Projects, units, 3D look", c_hw: "Materials and hardware", d_hw: "Catalog, drawers, drilling, materials",
      c_cut: "Cut", d_cut: "Cutting plan, lists, labels, supplier", c_client: "Show the client", d_client: "Presentation, quote, animation", c_site: "Assembly and workshop", d_site: "Drawings, assembly, handover, hours worked", c_app: "The app", d_app: "Help, account, settings, backup" },
    it: { how: "Come si fa, con immagini", howSee: "Guarda come si fa", title: "Tutte le funzioni", search: "Cerca una funzione…", all: "Tutte", none: "Nessuna funzione con questo nome. Prova una parola più corta.", fold: "Chiudi tutti i mobili", unfold: "Apri tutti i mobili",
      c_measure: "Misura", d_measure: "Pareti, altezze, ostacoli, stanza in 3D", c_design: "Progetta", d_design: "Progetti, mobili, aspetto 3D", c_hw: "Materiali e ferramenta", d_hw: "Catalogo, cassetti, fori, materiali",
      c_cut: "Taglia", d_cut: "Piano di taglio, distinte, etichette, fornitore", c_client: "Mostra al cliente", d_client: "Presentazione, preventivo, animazione", c_site: "Montaggio e laboratorio", d_site: "Disegni, montaggio, consegna, ore lavorate", c_app: "L’app", d_app: "Aiuto, account, impostazioni, backup" },
    fr: { how: "Mode d’emploi en images", howSee: "Voir comment faire", title: "Toutes les fonctions", search: "Chercher une fonction…", all: "Toutes", none: "Aucune fonction de ce nom. Essayez un mot plus court.", fold: "Replier tous les meubles", unfold: "Déplier tous les meubles",
      c_measure: "Mesurer", d_measure: "Murs, hauteurs, obstacles, pièce en 3D", c_design: "Concevoir", d_design: "Projets, meubles, aspect 3D", c_hw: "Matériaux et quincaillerie", d_hw: "Catalogue, tiroirs, perçages, matériaux",
      c_cut: "Débiter", d_cut: "Plan de coupe, listes, étiquettes, fournisseur", c_client: "Montrer au client", d_client: "Présentation, devis, animation", c_site: "Montage et atelier", d_site: "Dessins, montage, réception, heures", c_app: "L’application", d_app: "Aide, compte, réglages, sauvegarde" },
    de: { how: "So geht’s, mit Bildern", howSee: "Anleitung ansehen", title: "Alle Funktionen", search: "Funktion suchen…", all: "Alle", none: "Keine Funktion mit diesem Namen. Versuchen Sie ein kürzeres Wort.", fold: "Alle Möbel einklappen", unfold: "Alle Möbel ausklappen",
      c_measure: "Messen", d_measure: "Wände, Höhen, Hindernisse, Raum in 3D", c_design: "Entwerfen", d_design: "Projekte, Möbel, 3D-Ansicht", c_hw: "Material und Beschläge", d_hw: "Katalog, Schubladen, Bohrungen, Material",
      c_cut: "Zuschneiden", d_cut: "Schnittplan, Listen, Etiketten, Lieferant", c_client: "Dem Kunden zeigen", d_client: "Präsentation, Angebot, Animation", c_site: "Montage und Werkstatt", d_site: "Zeichnungen, Montage, Abnahme, Stunden", c_app: "Die App", d_app: "Hilfe, Konto, Einstellungen, Sicherung" },
    pl: { how: "Jak to zrobić, z obrazami", howSee: "Zobacz, jak to zrobić", title: "Wszystkie funkcje", search: "Szukaj funkcji…", all: "Wszystkie", none: "Brak funkcji o tej nazwie. Spróbuj krótszego słowa.", fold: "Zwiń wszystkie meble", unfold: "Rozwiń wszystkie meble",
      c_measure: "Zmierz", d_measure: "Ściany, wysokości, przeszkody, pokój w 3D", c_design: "Zaprojektuj", d_design: "Projekty, meble, wygląd 3D", c_hw: "Materiały i okucia", d_hw: "Katalog, szuflady, otwory, materiały",
      c_cut: "Potnij", d_cut: "Plan cięcia, listy, etykiety, dostawca", c_client: "Pokaż klientowi", d_client: "Prezentacja, oferta, animacja", c_site: "Montaż i warsztat", d_site: "Rysunki, montaż, odbiór, godziny pracy", c_app: "Aplikacja", d_app: "Pomoc, konto, ustawienia, kopia zapasowa" },
    es: { how: "Cómo se hace, con imágenes", howSee: "Ver cómo se hace", title: "Todas las funciones", search: "Buscar una función…", all: "Todas", none: "Ninguna función con ese nombre. Prueba una palabra más corta.", fold: "Plegar todos los muebles", unfold: "Desplegar todos los muebles",
      c_measure: "Medir", d_measure: "Paredes, alturas, obstáculos, habitación en 3D", c_design: "Diseñar", d_design: "Proyectos, muebles, aspecto 3D", c_hw: "Materiales y herrajes", d_hw: "Catálogo, cajones, taladros, materiales",
      c_cut: "Cortar", d_cut: "Plan de corte, listas, etiquetas, proveedor", c_client: "Mostrar al cliente", d_client: "Presentación, presupuesto, animación", c_site: "Montaje y taller", d_site: "Planos, montaje, entrega, horas", c_app: "La aplicación", d_app: "Ayuda, cuenta, ajustes, copia de seguridad" }
  };
  /* D-315: ghidul cu imagini al funcției, pe site; ancora e id-ul butonului */
  function howUrl(l, it) { return "/" + (l === "en" || !T[l] ? "" : l + "/") + "howto/" + (it ? it.cat + "/#" + it.el : ""); }
  function t(l, k) { return (T[l] || T.en)[k] || T.en[k] || k; }
  root.EBTools = { howUrl: howUrl, CATS: CATS, ALL: ALL, ITEMS: ITEMS, T: T, t: t, icon: icon, norm: norm, search: search };
})(typeof globalThis !== "undefined" ? globalThis : this);
