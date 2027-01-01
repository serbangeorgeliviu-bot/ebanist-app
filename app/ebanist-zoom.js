/* Ebanist — desenul mărit (D-295): planul de tăiere și desenul piesei se deschid pe tot ecranul; rotița, două degete sau +/− măresc, tragerea mută.
 * Numai prezentare: copiază SVG-ul de pe ecran, nu atinge planul, piesele sau tiparul. Partea pură (`at`, `fit`) e testată în test/zoom.test.js. */
(function (root) {
  "use strict";
  const MAX = 12;
  const T = {
    ro: { open: "Mărește desenul", hint: "Rotiță sau două degete: mărești · trage: muți", zin: "Mărește", zout: "Micșorează", rot: "Rotește", fit: "Tot desenul", close: "Închide", tab: "Cote și găuri" },
    it: { open: "Ingrandisci il disegno", hint: "Rotella o due dita: ingrandisci · trascina: sposti", zin: "Ingrandisci", zout: "Riduci", rot: "Ruota", fit: "Tutto il disegno", close: "Chiudi", tab: "Misure e fori" },
    en: { open: "Enlarge the drawing", hint: "Wheel or two fingers: zoom · drag: move", zin: "Zoom in", zout: "Zoom out", rot: "Rotate", fit: "Whole drawing", close: "Close", tab: "Sizes and holes" },
    fr: { open: "Agrandir le dessin", hint: "Molette ou deux doigts : zoomer · glisser : déplacer", zin: "Agrandir", zout: "Réduire", rot: "Pivoter", fit: "Tout le dessin", close: "Fermer", tab: "Cotes et perçages" },
    de: { open: "Zeichnung vergrößern", hint: "Mausrad oder zwei Finger: zoomen · ziehen: verschieben", zin: "Vergrößern", zout: "Verkleinern", rot: "Drehen", fit: "Ganze Zeichnung", close: "Schließen", tab: "Maße und Bohrungen" },
    es: { open: "Ampliar el dibujo", hint: "Rueda o dos dedos: ampliar · arrastrar: mover", zin: "Ampliar", zout: "Reducir", rot: "Girar", fit: "Todo el dibujo", close: "Cerrar", tab: "Medidas y taladros" },
    pl: { open: "Powiększ rysunek", hint: "Kółko lub dwa palce: powiększanie · przeciąganie: przesuwanie", zin: "Powiększ", zout: "Pomniejsz", rot: "Obróć", fit: "Cały rysunek", close: "Zamknij", tab: "Wymiary i otwory" }
  };
  const fit = () => ({ s: 1, x: 0, y: 0 });
  /* desenul umple cutia w×h la s = 1: marginea lui nu trece niciodată de marginea cutiei */
  const clamp = (v, w, h) => ({ s: v.s, x: Math.min(0, Math.max(w - w * v.s, v.x)), y: Math.min(0, Math.max(h - h * v.s, v.y)) });
  /* mărire de f ori în jurul punctului (px,py): punctul de sub cursor rămâne sub cursor */
  function at(v, px, py, f, w, h) {
    const s = Math.min(MAX, Math.max(1, v.s * f)), k = s / v.s;
    return clamp({ s, x: px - (px - v.x) * k, y: py - (py - v.y) * k }, w, h);
  }
  /* desenul rotit cu q sferturi de tură (în sensul acelor de ceas): cutia lui nouă, din viewBox-ul vechi */
  function turn(b, q) {
    const [x, y, w, h] = b; q = ((q % 4) + 4) % 4;
    return q === 1 ? [-y - h, x, h, w] : q === 2 ? [-x - w, -y - h, w, h] : q === 3 ? [y, -x - w, h, w] : [x, y, w, h];
  }
  /* un punct din desen, după q sferturi de tură */
  const spin = (x, y, q) => q === 1 ? [-y, x] : q === 2 ? [-x, -y] : q === 3 ? [y, -x] : [x, y];
  /* D-330: textele de lângă găuri, în pixeli de ecran. Întâi numărul fiecăreia, apoi cota întreagă unde încape; ce s-ar suprapune nu se scrie (e în tabel).
     pts: [{n,t,x,y}] lim: cutia în care trebuie să încapă → [{i,s,x,y}] cu x,y = colțul stânga-jos al textului */
  function place(pts, fs, lim) {
    const cw = fs * 0.56, h = fs * 1.05, R = new Array(pts.length).fill(null), dots = pts.map(p => [p.x - 3, p.y - 3, p.x + 3, p.y + 3]);
    const hit = (a, b) => a[0] < b[2] && a[2] > b[0] && a[1] < b[3] && a[3] > b[1];
    const put = (i, s) => {
      const p = pts[i], w = s.length * cw, c = [[p.x + 7, p.y - h / 2], [p.x - 7 - w, p.y - h / 2], [p.x - w / 2, p.y - 7 - h], [p.x - w / 2, p.y + 7]];
      for (const [x, y] of c) { const r = [x, y, x + w, y + h]; if (lim && (r[0] < lim[0] || r[1] < lim[1] || r[2] > lim[2] || r[3] > lim[3])) continue; if (!R.some((q, j) => q && j !== i && hit(r, q.r)) && !dots.some((d, j) => j !== i && hit(r, d))) { R[i] = { i, s, x, y: y + h * 0.8, r }; return; } }
    };
    pts.forEach((p, i) => put(i, p.n)); pts.forEach((p, i) => { if (R[i]) put(i, p.n + ") " + p.t); });
    return R.filter(Boolean);
  }
  const API = { MAX, T, fit, clamp, at, turn, spin, place };

  if (typeof document !== "undefined") {
    let cur = null;
    API.isOpen = () => !!cur;
    API.close = function () {
      if (!cur) return; const c = cur; cur = null;
      document.removeEventListener("keydown", c.key, true); window.removeEventListener("resize", c.reset);
      c.el.remove(); if (c.back && c.back.isConnected) c.back.focus();
    };
    API.open = function (svg, lang, back, info, extra) {
      API.close();
      const L = T[lang] || T.en, el = document.createElement("div");
      el.className = "zoomview"; el.setAttribute("role", "dialog"); el.setAttribute("aria-modal", "true"); el.setAttribute("aria-label", L.open);
      el.innerHTML = '<div class="zv-bar"><span class="zv-txt"><b class="zv-info"></b><span class="zv-hint"></span></span><button type="button" data-z="out">−</button><button type="button" data-z="in">+</button><button type="button" data-z="rot">⟳</button><button type="button" data-z="fit">⤢</button><button type="button" data-z="close">✕</button></div><div class="zv-body"><div class="zv-box"></div></div>';
      el.querySelector(".zv-hint").textContent = L.hint;
      /* cotele piesei / plăcii stau în bară: la mărire mare, cele de pe desen ies din ecran */
      el.querySelector(".zv-info").textContent = (typeof info === "function" ? info(svg) : info) || "";
      const lab = { out: L.zout, in: L.zin, rot: L.rot, fit: L.fit, close: L.close };
      el.querySelectorAll("[data-z]").forEach(b => { b.setAttribute("aria-label", lab[b.dataset.z]); b.title = lab[b.dataset.z]; });
      /* D-330: tabelul găurilor rămâne lângă desen; rândul atins se caută pe desen și invers */
      const X = (typeof extra === "function" ? extra() : extra) || {}, marks = X.marks || []; let tab = null, selN = null;
      if (X.table) {
        tab = document.createElement("div"); tab.className = "zv-tab";
        tab.innerHTML = '<button type="button" aria-expanded="true"></button><div class="zv-rows">' + X.table + "</div>";
        const tb = tab.firstChild, rw = tab.lastChild, cap = () => { tb.textContent = (rw.hidden ? "▸ " : "▾ ") + L.tab; tb.setAttribute("aria-expanded", rw.hidden ? "false" : "true"); tab.classList.toggle("off", rw.hidden); };
        cap(); tb.addEventListener("click", () => { rw.hidden = !rw.hidden; cap(); reset(); });
        rw.addEventListener("click", e => { const r = e.target.closest("[data-mark]"); if (r) pick(r.dataset.mark, true); });
        el.querySelector(".zv-body").appendChild(tab);
      }
      const box = el.querySelector(".zv-box"), g = svg.cloneNode(true);
      g.removeAttribute("style"); g.removeAttribute("role"); g.removeAttribute("tabindex"); g.setAttribute("width", "100%"); g.setAttribute("height", "100%"); g.setAttribute("preserveAspectRatio", "xMidYMid meet");
      box.appendChild(g); document.body.appendChild(el);
      /* conținutul stă într-un grup rotit; cota de pe desen se rotește odată cu el, ca o foaie întoarsă */
      const G = document.createElementNS("http://www.w3.org/2000/svg", "g"); while (g.firstChild) G.appendChild(g.firstChild); g.appendChild(G);
      const NS = "http://www.w3.org/2000/svg", Lb = document.createElementNS(NS, "g"); Lb.setAttribute("class", "zv-lb"); if (marks.length) g.appendChild(Lb);
      /* textele au mărime fixă pe ecran și stau drepte; se reașază numai când se schimbă scara, rotirea sau alegerea */
      let lbSig = ""; const PX = () => { const r = box.getBoundingClientRect(); return (Math.min(r.width / base[2], r.height / base[3]) || 1) * v.s; };
      const labels = () => {
        if (!marks.length) return; const k = PX(), sig = [k.toFixed(5), q, selN].join(); if (sig === lbSig) return; lbSig = sig;
        const pts = marks.map(m => { const p = spin(m.x, m.y, q); return { n: m.n, t: m.t, x: p[0] * k, y: p[1] * k }; }).sort((a, b) => (b.n === selN) - (a.n === selN));
        const r = box.getBoundingClientRect(), cx = (base[0] + base[2] / 2) * k, cy = (base[1] + base[3] / 2) * k, hw = r.width * v.s / 2, hh = r.height * v.s / 2;
        Lb.textContent = "";
        place(pts, 12.5, [cx - hw, cy - hh, cx + hw, cy + hh]).forEach(o => { const t = document.createElementNS(NS, "text"); t.setAttribute("x", o.x / k); t.setAttribute("y", o.y / k); t.setAttribute("font-size", 12.5 / k); t.setAttribute("stroke-width", 3 / k); if (pts[o.i].n === selN) t.setAttribute("class", "on"); t.textContent = o.s; Lb.appendChild(t); });
        const s = pts.find(p => p.n === selN); if (s) { const c = document.createElementNS(NS, "circle"); c.setAttribute("cx", s.x / k); c.setAttribute("cy", s.y / k); c.setAttribute("r", 11 / k); c.setAttribute("fill", "none"); c.setAttribute("stroke", "#a32020"); c.setAttribute("stroke-width", 2.5 / k); Lb.appendChild(c); }
      };
      const pick = (n, go) => {
        selN = n; if (tab) tab.querySelectorAll("[data-mark]").forEach(r => { const on = r.dataset.mark === n; r.classList.toggle("on", on); if (on && !go) r.scrollIntoView({ block: "nearest" }); });
        const m = marks.find(a => a.n === n);
        if (m && go) { const r = box.getBoundingClientRect(), s = Math.max(v.s, 4), p = spin(m.x, m.y, q), k0 = Math.min(r.width / base[2], r.height / base[3]) || 1;
          const px = (p[0] - base[0] - base[2] / 2) * k0 + r.width / 2, py = (p[1] - base[1] - base[3] / 2) * k0 + r.height / 2; v = clamp({ s, x: r.width / 2 - px * s, y: r.height / 2 - py * s }, r.width, r.height); }
        show();
      };
      const near = (cx, cy) => { const M = g.getScreenCTM(); let b = null, d = 24; if (M) marks.forEach(m => { const p = spin(m.x, m.y, q), e = Math.hypot(p[0] * M.a + M.e - cx, p[1] * M.d + M.f - cy); if (e < d) { d = e; b = m; } }); return b; };
      let v = fit(), q = 0; const base0 = g.getAttribute("viewBox").trim().split(/[\s,]+/).map(Number); let base = base0; const P = new Map(); let last = null, tap = null;
      /* viewBox, nu transform CSS: liniile și cotele rămân clare la orice mărire */
      const show = () => { const r = box.getBoundingClientRect(), k = Math.min(r.width / base[2], r.height / base[3]) || 1, W = r.width / k, H = r.height / k, X = base[0] - (W - base[2]) / 2, Y = base[1] - (H - base[3]) / 2;
        g.setAttribute("viewBox", [X - v.x / k / v.s, Y - v.y / k / v.s, W / v.s, H / v.s].join(" ")); el.dataset.zoom = v.s.toFixed(2); labels(); };
      const zoom = (f, cx, cy) => { const r = box.getBoundingClientRect(); v = at(v, cx == null ? r.width / 2 : cx - r.left, cy == null ? r.height / 2 : cy - r.top, f, r.width, r.height); show(); };
      const reset = () => { v = fit(); show(); };
      const rotate = () => { q = (q + 1) % 4; base = turn(base0, q); if (q) G.setAttribute("transform", "rotate(" + q * 90 + ")"); else G.removeAttribute("transform"); el.dataset.turn = q; reset(); };
      box.addEventListener("wheel", e => { e.preventDefault(); zoom(Math.exp(-(e.deltaMode ? e.deltaY * 30 : e.deltaY) * 0.0018), e.clientX, e.clientY); }, { passive: false });
      const mid = () => { const a = [...P.values()]; return a.length > 1 ? { x: (a[0].x + a[1].x) / 2, y: (a[0].y + a[1].y) / 2, d: Math.hypot(a[0].x - a[1].x, a[0].y - a[1].y) } : { x: a[0].x, y: a[0].y, d: 0 }; };
      box.addEventListener("pointerdown", e => { P.set(e.pointerId, { x: e.clientX, y: e.clientY }); try { box.setPointerCapture(e.pointerId); } catch (x) {} last = mid(); tap = P.size === 1 ? { x: e.clientX, y: e.clientY } : null; });
      box.addEventListener("pointermove", e => { if (!P.has(e.pointerId)) return; P.set(e.pointerId, { x: e.clientX, y: e.clientY }); const m = mid(), r = box.getBoundingClientRect();
        v = clamp({ s: v.s, x: v.x + m.x - last.x, y: v.y + m.y - last.y }, r.width, r.height); if (m.d && last.d) zoom(m.d / last.d, m.x, m.y); else show(); last = m; });
      const up = e => { if (tap && e.type === "pointerup" && Math.hypot(e.clientX - tap.x, e.clientY - tap.y) < 6) { const m = near(e.clientX, e.clientY); if (m) pick(m.n, false); } tap = null; P.delete(e.pointerId); last = P.size ? mid() : null; };
      box.addEventListener("pointerup", up); box.addEventListener("pointercancel", up);
      box.addEventListener("dblclick", e => { if (v.s > 1.01) reset(); else zoom(3, e.clientX, e.clientY); });
      el.addEventListener("click", e => { const b = e.target.closest("[data-z]"); if (!b) return; const z = b.dataset.z; if (z === "close") API.close(); else if (z === "fit") reset(); else if (z === "rot") rotate(); else zoom(z === "in" ? 1.5 : 1 / 1.5); });
      const key = e => { if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); API.close(); } else if (e.key === "+" || e.key === "=") zoom(1.5); else if (e.key === "-") zoom(1 / 1.5); else if (e.key === "r" || e.key === "R") rotate();
        else if (e.key === "Tab") { const bs = [...el.querySelectorAll("button")], i = bs.indexOf(document.activeElement); e.preventDefault(); bs[(i + (e.shiftKey ? -1 : 1) + bs.length) % bs.length].focus(); } };
      document.addEventListener("keydown", key, true); window.addEventListener("resize", reset);
      cur = { el, key, reset, back }; show(); el.querySelector('[data-z="close"]').focus();
    };
    /* face un desen de pe ecran deschizabil: atingere, clic, Enter */
    API.wire = function (host, sel, lang, info, extra) {
      host.querySelectorAll(sel).forEach(s => { if (s.dataset.zoomable) return; s.dataset.zoomable = "1"; s.style.cursor = "zoom-in";
        const L = T[lang] || T.en; s.setAttribute("role", "button"); s.setAttribute("tabindex", "0"); s.setAttribute("aria-label", L.open);
        s.addEventListener("click", () => API.open(s, lang, s, info, extra));
        s.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); API.open(s, lang, s, info, extra); } }); });
    };
  }
  if (typeof module !== "undefined" && module.exports) module.exports = API;
  root.EBZoom = API;
})(typeof window !== "undefined" ? window : globalThis);
