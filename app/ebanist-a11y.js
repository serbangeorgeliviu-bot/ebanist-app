/* D-311 — numele câmpurilor pentru cititorul de ecran. În aplicație eticheta stă deasupra câmpului
   (`<div class="f"><label>…</label><câmp>`), dar fără legătură între ele; aici legătura se face singură,
   și pentru foile desenate mai târziu. Nu schimbă nimic pe ecran și nu atinge un câmp care are deja nume. */
(function (root) {
  "use strict";
  var SEL = "select,textarea,input:not([type=hidden]):not([type=button]):not([type=submit]):not([type=file])", N = 0;
  /* nume scurte pe care ecranul nu le scrie: butoanele-pictogramă din Listă, filtrul din Catalog, câmpurile dintr-un rând fără etichetă */
  var T = {
    it: { edit: "Modifica nel generatore", sup: "Fornitore", drw: "numero di cassetti", kind: "Cosa va nel top", seg: "Pezzo di top" },
    ro: { edit: "Modifică în Generator", sup: "Furnizor", drw: "număr de sertare", kind: "Ce intră în blat", seg: "Bucata de blat" },
    en: { edit: "Edit in the builder", sup: "Supplier", drw: "number of drawers", kind: "What goes into the worktop", seg: "Worktop piece" },
    fr: { edit: "Modifier dans le générateur", sup: "Fournisseur", drw: "nombre de tiroirs", kind: "Ce qui va dans le plan", seg: "Morceau de plan" },
    de: { edit: "Im Konfigurator bearbeiten", sup: "Lieferant", drw: "Anzahl Schubladen", kind: "Einbau in der Arbeitsplatte", seg: "Teil der Arbeitsplatte" },
    pl: { edit: "Edytuj w konfiguratorze", sup: "Dostawca", drw: "liczba szuflad", kind: "Co wchodzi w blat", seg: "Część blatu" },
    es: { edit: "Editar en el configurador", sup: "Proveedor", drw: "número de cajones", kind: "Qué va en la encimera", seg: "Pieza de encimera" }
  };
  function t(lang, k) { return (T[lang] || T.en)[k] || T.en[k]; }
  /* numele unui câmp dintr-un grup cu o singură etichetă: eticheta + indicația din câmp («Scasso — X mm»); o indicație fără litere nu spune nimic, deci poziția */
  function groupName(label, ph, i, n) {
    label = String(label || "").replace(/\s+/g, " ").trim(); ph = String(ph || "").replace(/[🔍…]/gu, "").trim();
    var tail = /\p{L}/u.test(ph) && ph !== label ? ph : (n > 1 ? (i + 1) + "/" + n : "");
    return label && tail ? label + " — " + tail : label || tail;
  }
  function own(c) {   // are deja un nume, pus de aplicație
    if (c.dataset.a11y) return false;
    return !!((c.getAttribute("aria-label") || "").trim() || c.getAttribute("aria-labelledby") || (c.title || "").trim() || (c.labels && c.labels.length));
  }
  function labelOf(c) {
    for (var f = c.closest(".f"); f; f = f.parentElement && f.parentElement.closest(".f")) {
      var l = Array.prototype.find.call(f.children, function (x) { return x.tagName === "LABEL" && !x.htmlFor && !x.querySelector(SEL); });
      if (l) return { f: f, l: l };
    }
    return null;
  }
  function name(c) {
    if (own(c)) return;
    var at = labelOf(c);
    if (at) {
      var g = Array.prototype.filter.call(at.f.querySelectorAll(SEL), function (x) { var q = !own(x) && labelOf(x); return q && q.l === at.l; });
      if (g.length === 1) {
        if (!at.l.id) at.l.id = "a11yL" + (++N);
        c.removeAttribute("aria-label"); c.setAttribute("aria-labelledby", at.l.id); c.dataset.a11y = "l"; return;
      }
      c.removeAttribute("aria-labelledby"); c.setAttribute("aria-label", groupName(at.l.textContent, c.placeholder, g.indexOf(c), g.length)); c.dataset.a11y = "g"; return;
    }
    var p = groupName("", c.placeholder, 0, 1);
    if (p) { c.setAttribute("aria-label", p); c.dataset.a11y = "p"; }
  }
  function run(el) {
    if (!el || !el.querySelectorAll) return;
    if (el.matches && el.matches(SEL)) name(el);
    el.querySelectorAll(SEL).forEach(name);
  }
  /* foile și listele se redesenează des: se strâng părțile noi și se numesc o singură dată, înainte de următorul cadru */
  function watch(doc) {
    var q = [], on = false;
    run(doc.body);
    new MutationObserver(function (ms) {
      ms.forEach(function (m) { m.addedNodes.forEach(function (n) { if (n.nodeType === 1) q.push(n); }); });
      if (!q.length || on) return; on = true;
      setTimeout(function () { var l = q; q = []; on = false; l.forEach(function (n) { if (n.isConnected) run(n); }); }, 0);
    }).observe(doc.body, { childList: true, subtree: true });
  }
  root.EBA11y = { T: T, t: t, groupName: groupName, run: run, watch: watch };
})(typeof globalThis !== "undefined" ? globalThis : this);
