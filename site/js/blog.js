/* D-313: filtrul din blog. Fără JavaScript rămân toate articolele, fără butoane. */
(function () {
  "use strict";
  var box = document.querySelector(".blog-f"), cards = document.querySelectorAll(".blog-grid .blog-card"); if (!box) return;
  box.hidden = false;
  box.addEventListener("click", function (e) {
    var b = e.target.closest("button"); if (!b) return;
    Array.prototype.forEach.call(box.children, function (x) { x.setAttribute("aria-pressed", String(x === b)); });
    Array.prototype.forEach.call(cards, function (c) { c.hidden = !!b.dataset.f && c.dataset.kind !== b.dataset.f; });
  });
})();
