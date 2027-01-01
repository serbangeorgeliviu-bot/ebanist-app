/* Ebanist — lupa (D-338): o ferestruică mărită lângă cursor, în plan și în 3D. Cu mouse-ul: la trecere; pe telefon: apăsare lungă, apoi degetul caută.
 * Numai prezentare: nu schimbă vederea, selecția sau proiectul. 3D-ul e randat mai aproape (GL3D.loupe), nu o poză întinsă; planul e același SVG, decupat.
 * Partea pură (`place`, `crop`) e testată în test/loupe.test.js. */
(function (root) {
  "use strict";
  const SIZE = 190, ZOOM = 3, HOLD = 380, SLOP = 10, GAP = 22;
  const T = { ro: "Lupă", it: "Lente", en: "Magnifier", fr: "Loupe", de: "Lupe", pl: "Lupa", es: "Lupa" };
  const TIP = {
    ro: "Lupa e pornită: treci cu mouse-ul peste desen sau ține apăsat cu degetul.", it: "Lente attiva: passa il mouse sul disegno oppure tieni premuto con il dito.",
    en: "Magnifier on: move the mouse over the drawing, or press and hold with a finger.", fr: "Loupe active : passez la souris sur le dessin ou maintenez le doigt appuyé.",
    de: "Lupe an: Maus über die Zeichnung bewegen oder den Finger gedrückt halten.", pl: "Lupa włączona: przesuń mysz nad rysunkiem albo przytrzymaj palec.",
    es: "Lupa activada: pasa el ratón por el dibujo o mantén pulsado con el dedo."
  };
  /* colțul ferestruicii s×s: dreapta-sus față de cursor (deasupra degetului, la atingere); nu iese din ecran și nu acoperă punctul */
  function place(x, y, s, vw, vh, touch) {
    const g = touch ? 48 : GAP; let l = touch ? x - s / 2 : x + g, t = y - s - g;
    if (!touch && l + s > vw - 4) l = x - s - g;
    if (t < 4) {   /* sus nu încape: la atingere, lângă deget dacă e loc, altfel sub el */
      const left = x - s - g, right = x + g;
      if (touch && left >= 4) { l = left; t = 4; } else if (touch && right + s <= vw - 4) { l = right; t = 4; } else t = y + g;
    }
    return { l: Math.max(4, Math.min(vw - s - 4, l)), t: Math.max(4, Math.min(vh - s - 4, t)) };
  }
  /* viewBox-ul care arată punctul (ux,uy) la mijloc, de `z` ori mai mare decât pe ecran; k = pixeli de ecran pe o unitate a desenului */
  const crop = (ux, uy, k, s, z) => { const w = s / (k * z); return [ux - w / 2, uy - w / 2, w, w]; };
  const API = { SIZE, ZOOM, T, TIP, place, crop };

  if (typeof document !== "undefined") {
    const SEL = "#gl3d,#svg3d,#svgRoom3D,#svgPlan", stop = e => { e.stopPropagation(); if (e.cancelable) e.preventDefault(); };
    let on = false, el = null, cur = null, raf = 0, tick = 0, press = null, live = false, skip = false;
    API.isOn = () => on; API.visible = () => !!(el && !el.hidden);
    const lang = () => (typeof state === "object" && state && T[state.lang] ? state.lang : "en");
    function hide() { cur = null; if (el) el.hidden = true; if (tick) { clearInterval(tick); tick = 0; } }
    function box() {
      if (!el) { el = document.createElement("div"); el.className = "loupe"; el.hidden = true; el.setAttribute("aria-hidden", "true"); el.innerHTML = '<canvas></canvas><svg class="svp"></svg><i></i>'; document.body.appendChild(el); }
      return el;
    }
    function paint() {
      raf = 0; if (!cur) return; const src = cur.src; if (!src.isConnected || !on) { hide(); return; }
      const r = src.getBoundingClientRect(), b = box(), cv = b.children[0], sv = b.children[1], is3 = src.tagName === "CANVAS";
      cv.style.display = is3 ? "" : "none"; sv.style.display = is3 ? "none" : "";
      if (is3) {
        const d = Math.min(2, window.devicePixelRatio || 1); if (cv.width !== SIZE * d) cv.width = cv.height = SIZE * d;
        if (!(window.GL3D && GL3D.loupe && GL3D.loupe(cv, cur.x - r.left, cur.y - r.top, SIZE, ZOOM))) { hide(); return; }
      } else {
        const m = src.getScreenCTM(); if (!m || !m.a) { hide(); return; }
        const p = new DOMPoint(cur.x, cur.y).matrixTransform(m.inverse());
        if (sv._src !== src || sv._html !== src.innerHTML) { sv._src = src; sv._html = src.innerHTML; sv.innerHTML = sv._html; }
        sv.setAttribute("viewBox", crop(p.x, p.y, Math.hypot(m.a, m.b), SIZE, ZOOM).join(" "));
      }
      const q = place(cur.x, cur.y, SIZE, innerWidth, innerHeight, cur.touch); b.style.left = q.l + "px"; b.style.top = q.t + "px"; b.hidden = false;
    }
    const ask = () => { if (!raf) raf = requestAnimationFrame(paint); };
    function show(src, e, touch) { cur = { src, x: e.clientX, y: e.clientY, touch }; if (!tick) tick = setInterval(ask, 250); ask(); }   /* 250 ms: desenul se poate schimba și cu mouse-ul pe loc */
    const over = e => (e.target && e.target.closest ? e.target.closest(SEL) : null);
    const drop = () => { if (press) { clearTimeout(press.t); press = null; } };

    document.addEventListener("pointermove", e => {
      if (!on || skip) return;
      if (e.pointerType === "mouse") { const s = e.buttons ? null : over(e); if (s) show(s, e, false); else if (cur) hide(); return; }
      if (!press || e.pointerId !== press.id) return;
      if (live) { stop(e); show(press.src, e, true); } else if (Math.hypot(e.clientX - press.x, e.clientY - press.y) > SLOP) drop();
    }, true);
    document.addEventListener("pointerdown", e => {
      if (!on) return;
      if (e.pointerType === "mouse") { hide(); return; }
      if (live) { stop(e); return; }   /* al doilea deget, cât lupa e deschisă: nu pornește mărirea vederii */
      if (press) { drop(); return; }
      const s = over(e); if (!s) return;
      const P = press = { id: e.pointerId, src: s, x: e.clientX, y: e.clientY };
      P.t = setTimeout(() => {
        if (press !== P) return; live = true;
        /* gestul început de desen (rotire, tragerea unui corp) se încheie aici: de acum degetul mută lupa */
        skip = true; try { s.dispatchEvent(new PointerEvent("pointercancel", { pointerId: P.id, pointerType: "touch", bubbles: true })); } finally { skip = false; }
        show(s, { clientX: P.x, clientY: P.y }, true);
      }, HOLD);
    }, true);
    const end = e => { if (skip || !press || e.pointerId !== press.id) return; drop(); if (live) { live = false; hide(); if (e.type === "pointerup") { stop(e); quiet = performance.now(); } } };
    let quiet = -1e9;
    document.addEventListener("pointerup", end, true); document.addEventListener("pointercancel", end, true);
    document.addEventListener("click", e => { if (performance.now() - quiet < 400 && over(e)) stop(e); }, true);
    document.addEventListener("contextmenu", e => { if (on && (press || live) && over(e)) e.preventDefault(); }, true);
    document.addEventListener("touchmove", e => { if (live && e.cancelable) e.preventDefault(); }, { capture: true, passive: false });
    window.addEventListener("scroll", () => { if (!live) hide(); }, true); window.addEventListener("blur", hide);
    document.documentElement.addEventListener("pointerleave", hide);

    /* butoanele lupei: oriunde e un [data-loupe]; starea e una singură, pe sesiune */
    API.sync = function () { document.querySelectorAll("[data-loupe]").forEach(b => { b.classList.toggle("on", on); b.setAttribute("aria-pressed", on ? "true" : "false"); if (b.dataset.loupe === "txt") b.textContent = T[lang()]; else { b.title = T[lang()]; b.setAttribute("aria-label", T[lang()]); } }); };
    API.set = function (v) { on = !!v; drop(); live = false; hide(); API.sync(); };
    document.addEventListener("click", e => { const b = e.target.closest && e.target.closest("[data-loupe]"); if (!b) return; API.set(!on); if (on && typeof toast === "function") toast(TIP[lang()]); });
  }
  root.EBLoupe = API;
  if (typeof module !== "undefined" && module.exports) module.exports = API;
})(typeof window !== "undefined" ? window : globalThis);
