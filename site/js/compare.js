/* =====================================================================
   Ebanist — glisorul „înainte/după” (D-296). Fără dependențe.
   Valoarea stă în <input type=range> (tastatură, cititor de ecran);
   tragerea merge pe toată imaginea. Pe verticală pagina se derulează
   normal (touch-action: pan-y). La prima apariție glisorul se mișcă o
   dată singur, ca să se vadă că se poate trage; nu la reduced-motion
   și nu după ce omul l-a atins.
   ===================================================================== */
(function () {
  "use strict";
  var reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  Array.prototype.forEach.call(document.querySelectorAll("[data-ba]"), function (box) {
    var r = box.querySelector(".ba-r"), on = false, live = false, x0 = 0, y0 = 0, touched = false, raf = 0;
    function set(v) { v = Math.max(0, Math.min(100, v)); r.value = v; box.style.setProperty("--p", v + "%"); box.classList.toggle("at-a", v > 88); box.classList.toggle("at-b", v < 12); }
    function stop() { touched = true; cancelAnimationFrame(raf); }
    function at(e) { var b = box.getBoundingClientRect(); set((e.clientX - b.left) / b.width * 100); }
    r.addEventListener("input", function () { stop(); set(+r.value); });
    box.addEventListener("pointerdown", function (e) { if (e.button) return; stop(); on = true; try { box.setPointerCapture(e.pointerId); } catch (x) {} x0 = e.clientX; y0 = e.clientY; live = e.pointerType === "mouse"; if (live) at(e); });
    box.addEventListener("pointermove", function (e) {
      if (!on) return;
      /* cu degetul: mânerul pornește numai după o mișcare clar orizontală */
      if (!live && Math.abs(e.clientX - x0) > 6 && Math.abs(e.clientX - x0) > Math.abs(e.clientY - y0)) live = true;
      if (live) at(e);
    });
    /* o atingere scurtă mută mânerul; dacă browserul preia gestul pentru derulare, vine pointercancel și rămâne unde era */
    box.addEventListener("pointerup", function (e) { if (on && (live || Math.abs(e.clientY - y0) < 6)) at(e); on = false; });
    box.addEventListener("pointercancel", function () { on = false; });
    set(50);
    if (reduce || !("IntersectionObserver" in window)) return;
    var io = new IntersectionObserver(function (es) {
      if (!es[0].isIntersecting) return; io.disconnect(); if (touched) return;
      var t0 = null;
      raf = requestAnimationFrame(function f(now) {
        if (touched) return; if (t0 === null) t0 = now;
        var p = Math.min(1, (now - t0) / 2600), e = p < .5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2;
        set(50 + 34 * Math.sin(e * Math.PI * 2)); if (p < 1) raf = requestAnimationFrame(f); else set(50);
      });
    }, { threshold: .55 });
    io.observe(box);
  });
})();
