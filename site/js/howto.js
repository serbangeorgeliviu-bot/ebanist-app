/* D-315: căutarea din „How to”. Fără JavaScript rămâne toată lista, fără câmp de căutare. */
(function () {
  "use strict";
  var q = document.getElementById("howQ"), none = document.getElementById("howNone"); if (!q) return;
  var norm = function (s) { return String(s).toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/ł/g, "l").replace(/ß/g, "ss"); };
  q.hidden = false;
  q.addEventListener("input", function () {
    var w = norm(q.value).split(/\s+/).filter(Boolean), any = false;
    Array.prototype.forEach.call(document.querySelectorAll(".how-cats .cat"), function (c) {
      var head = norm(c.querySelector("h2").textContent), n = 0;
      Array.prototype.forEach.call(c.querySelectorAll("li"), function (li) { var s = norm(li.textContent) + " " + head, hit = w.every(function (k) { return s.indexOf(k) >= 0; }); li.hidden = !hit; if (hit) n++; });
      c.hidden = !n; if (n) any = true;
    });
    none.hidden = any;
  });
})();
