/* =====================================================================
   Ebanist — ecranul Proiecte (D-296)
   ---------------------------------------------------------------------
   Regulile, fără DOM: încotro alunecă o filă, când are voie aplicația să
   fotografieze proiectul, cheia fotografiei din memorie, cum crește o
   cifră și dacă exemplul de pornire a rămas neatins. Desenul și
   evenimentele sunt în index.html. Nimic de aici nu atinge distinta.
   ===================================================================== */
(function (global) {
  "use strict";
  var ORDER = ["projects", "survey", "kitchen", "build", "list", "nest", "summary", "cnc"];

  /* 1 = spre dreapta în bara de jos, -1 = spre stânga, 0 = același loc sau necunoscut */
  function direction(from, to) {
    var a = ORDER.indexOf(from), b = ORDER.indexOf(to);
    return a < 0 || b < 0 || a === b ? 0 : b > a ? 1 : -1;
  }

  /* mișcarea e oprită pentru cine a cerut-o din sistem și în browserele conduse de teste */
  function motionOn(env) { return !!env && !env.reduced && !env.webdriver; }

  /* fotografia 3D: numai unde nu încurcă; pe rest rămâne desenul izometric */
  function photoOn(env) {
    if (!env || !env.gl || env.webdriver) return false;
    if (env.saveData) return false;
    if (env.memory && env.memory <= 2) return false;
    if (env.cores && env.cores <= 2) return false;
    return true;
  }

  function hash(s) { var h = 5381, i = s.length; while (i) h = (h * 33) ^ s.charCodeAt(--i); return (h >>> 0).toString(36); }
  /* se schimbă corpul, camera, decorul sau tema → altă fotografie; bifele „tăiat” nu contează */
  function photoKey(p, dark) {
    var s;
    try { s = JSON.stringify([p.configs || {}, p.layout || null, p.survey || null, p.worktops || null, p.decor || null, p.look || null, p.floorTone || null]); } catch (e) { return ""; }
    return p.id + "|" + (dark ? "d" : "l") + "|" + s.length + "|" + hash(s);
  }

  /* 0..1 → 0..1, repede la început, lin la sfârșit */
  function ease(t) { t = t < 0 ? 0 : t > 1 ? 1 : t; return 1 - Math.pow(1 - t, 3); }
  /* valoarea arătată la momentul t; la capăt, exact valoarea */
  function countAt(v, t, dec) { if (t >= 1) return v; var k = Math.pow(10, dec || 0); return Math.floor(v * ease(t) * k) / k; }

  /* exemplul de pornire, exact cum l-a scris defaultState(): orice atingere (bifă, cotă, piesă, corp) îl scoate de aici */
  function seedUntouched(p, seed) {
    if (!p || p.demo !== 1 || p.orSeeded || p.client || p.survey || p.layout || p.coll) return false;
    if (Object.keys(p.configs || {}).length) return false;
    var q = p.pieces || [];
    if (q.length !== seed.length) return false;
    return q.every(function (x, i) {
      var r = seed[i];
      return !x.done && !x.grain && !x.man && x.modulo === r[0] && x.elemento === r[1] && x.lung === r[2] && x.larg === r[3] && x.pz === r[4] && x.bordo === r[5] && x.materiale === r[6];
    });
  }

  var api = { ORDER: ORDER, direction: direction, motionOn: motionOn, photoOn: photoOn, photoKey: photoKey, ease: ease, countAt: countAt, seedUntouched: seedUntouched };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  global.EBHome = api;
})(typeof window !== "undefined" ? window : globalThis);
