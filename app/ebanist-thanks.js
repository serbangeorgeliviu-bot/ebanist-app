/* =====================================================================
   Ebanist — mulțumirea pentru cine plătește (D-283)
   ---------------------------------------------------------------------
   Modul pur: decide DACĂ se mulțumește și cu ce text. index.html arată
   foaia (prima dată) sau un mesaj scurt (reînnoire).

   Reguli:
     • numai licențe plătite: Play, Stripe (sub_, cs_), Lemon Squeezy.
       Codurile gratuite (comp_) și Enterprise (ent_) nu primesc nimic;
     • prima dată = foaia; abonament nou sau dată de reînnoire mutată
       cu cel puțin 20 de zile = mesajul scurt; altfel tăcere;
     • proba gratuită din Play e tot o licență activă, deci textele
       vorbesc despre alegerea Pro și sprijin, nu despre „plata primită”;
     • nicio promisiune, niciun link de plată (în aplicația Android plata
       e numai prin Play). Din licență se ține minte numai coada codului.
   ===================================================================== */
(function (global) {
  "use strict";

  var KEY = "ebanist_thanks", DAY = 864e5, RENEW_MIN = 20 * DAY;
  var LANGS = ["en", "ro", "it", "fr", "de", "pl", "es"];

  var UI = {
    en: { title: "Thank you!", lead: "Ebanist Pro is active, and that means a lot to me.",
      why: "Ebanist is made by someone from the trade, not by a big company. Your support is what lets me keep improving it, version after version.",
      now: "What you can do now:", items: ["as many projects as you like", "cut lists, drawings and quotes without a watermark", "cutting plans and assembly sheets for the workshop"],
      write: "Missing something, or something not right? Write to me:", sign: "George, creator of Ebanist", news: "What's new", go: "Let's work",
      again: "Thank you for staying with Ebanist Pro!" },
    ro: { title: "Mulțumesc!", lead: "Ebanist Pro e activ, iar asta înseamnă mult pentru mine.",
      why: "Ebanist e făcut de un om din meserie, nu de o companie mare. Sprijinul tău mă ajută să-l fac mai bun, versiune după versiune.",
      now: "Ce poți face acum:", items: ["câte proiecte vrei", "distincte, desene și devize fără filigran", "planuri de tăiere și fișe de montaj pentru atelier"],
      write: "Îți lipsește ceva sau nu merge ceva bine? Scrie-mi:", sign: "George, creatorul Ebanist", news: "Noutăți", go: "La treabă",
      again: "Mulțumesc că rămâi cu Ebanist Pro!" },
    it: { title: "Grazie!", lead: "Ebanist Pro è attivo, e per me significa molto.",
      why: "Ebanist è fatto da una persona del mestiere, non da una grande azienda. Il tuo sostegno mi permette di migliorarlo, versione dopo versione.",
      now: "Cosa puoi fare adesso:", items: ["tutti i progetti che vuoi", "distinte, disegni e preventivi senza filigrana", "piani di taglio e schede di montaggio per il laboratorio"],
      write: "Ti manca qualcosa o qualcosa non va? Scrivimi:", sign: "George, creatore di Ebanist", news: "Novità", go: "Al lavoro",
      again: "Grazie di restare con Ebanist Pro!" },
    fr: { title: "Merci !", lead: "Ebanist Pro est actif, et cela compte beaucoup pour moi.",
      why: "Ebanist est fait par quelqu'un du métier, pas par une grande entreprise. Votre soutien me permet de l'améliorer, version après version.",
      now: "Ce que vous pouvez faire maintenant :", items: ["autant de projets que vous voulez", "listes de débit, dessins et devis sans filigrane", "plans de coupe et fiches de montage pour l'atelier"],
      write: "Il vous manque quelque chose, ou quelque chose ne va pas ? Écrivez-moi :", sign: "George, créateur d'Ebanist", news: "Nouveautés", go: "Au travail",
      again: "Merci de rester avec Ebanist Pro !" },
    de: { title: "Danke!", lead: "Ebanist Pro ist aktiv, und das bedeutet mir viel.",
      why: "Ebanist kommt von jemandem aus dem Handwerk, nicht von einem großen Unternehmen. Dank Ihrer Unterstützung kann ich es Version für Version verbessern.",
      now: "Das können Sie jetzt tun:", items: ["so viele Projekte, wie Sie möchten", "Stücklisten, Zeichnungen und Angebote ohne Wasserzeichen", "Zuschnittpläne und Montageblätter für die Werkstatt"],
      write: "Fehlt Ihnen etwas oder stimmt etwas nicht? Schreiben Sie mir:", sign: "George, Entwickler von Ebanist", news: "Neuigkeiten", go: "An die Arbeit",
      again: "Danke, dass Sie bei Ebanist Pro bleiben!" },
    pl: { title: "Dziękuję!", lead: "Ebanist Pro jest aktywny, a to wiele dla mnie znaczy.",
      why: "Ebanist tworzy człowiek z branży, a nie wielka firma. Dzięki Twojemu wsparciu mogę go ulepszać, wersja po wersji.",
      now: "Co możesz teraz robić:", items: ["dowolna liczba projektów", "listy cięcia, rysunki i wyceny bez znaku wodnego", "plany cięcia i karty montażu dla warsztatu"],
      write: "Czegoś brakuje albo coś nie działa? Napisz do mnie:", sign: "George, twórca Ebanist", news: "Nowości", go: "Do pracy",
      again: "Dziękuję, że zostajesz z Ebanist Pro!" },
    es: { title: "¡Gracias!", lead: "Ebanist Pro está activo, y eso significa mucho para mí.",
      why: "Ebanist lo hace alguien del oficio, no una gran empresa. Tu apoyo me permite mejorarlo, versión tras versión.",
      now: "Lo que puedes hacer ahora:", items: ["todos los proyectos que quieras", "despieces, dibujos y presupuestos sin marca de agua", "planos de corte y fichas de montaje para el taller"],
      write: "¿Te falta algo o algo no funciona bien? Escríbeme:", sign: "George, creador de Ebanist", news: "Novedades", go: "A trabajar",
      again: "¡Gracias por seguir con Ebanist Pro!" }
  };
  function ui(lang) { return UI[lang] || UI.en; }

  /* plătită? codurile oferite (comp_, ent_) sunt tot kind:"stripe" */
  function paid(lic) {
    if (!lic || !lic.key) return false;
    if (lic.kind === "play" || lic.kind === "ls") return true;
    return lic.kind === "stripe" && lic.plan !== "enterprise" && /^(sub|cs)_/.test(lic.key);
  }
  function mark(lic) {
    return { id: String(lic.key).slice(-8), exp: (lic.expiresAt && Date.parse(lic.expiresAt)) || 0 };
  }
  /* "first" | "again" | null */
  function due(lic, st, pro) {
    if (!pro || !paid(lic)) return null;
    if (!st || !st.id) return "first";
    var m = mark(lic);
    if (m.id !== st.id) return "again";
    return st.exp && m.exp - st.exp >= RENEW_MIN ? "again" : null;
  }

  function load() { try { return JSON.parse(localStorage.getItem(KEY) || "null"); } catch (e) { return null; } }
  function save(lic) { try { localStorage.setItem(KEY, JSON.stringify(mark(lic))); } catch (e) {} }

  /* numai constante de mai sus: nimic de la utilizator nu intră în HTML */
  function html(lang) {
    var u = ui(lang);
    return '<p class="thx-lead">' + u.lead + "</p><p>" + u.why + "</p>" +
      '<p class="thx-now">' + u.now + '</p><ul class="thx-list">' +
      u.items.map(function (s) { return "<li>" + s + "</li>"; }).join("") + "</ul>" +
      "<p>" + u.write + ' <a href="mailto:info@ebanist.com">info@ebanist.com</a></p>' +
      '<p class="thx-sign">' + u.sign + "</p>";
  }

  global.EBThanks = { KEY: KEY, LANGS: LANGS, UI: UI, ui: ui, paid: paid, mark: mark, due: due, load: load, save: save, html: html };
})(typeof window !== "undefined" ? window : globalThis);
