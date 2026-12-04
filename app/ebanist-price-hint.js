/* Ebanist — prețuri orientative pentru feroneria nouă din documente oficiale (D-198).
 *
 * Articolele generate din cataloagele producătorilor (balamale Hettich/Salice/Grass/Häfele, sertare, push, suspendare, uși glisante,
 * colțuri) nu au preț în catalogul oficial (producătorii nu publică prețuri). Până acum intrau cu 0 și devizul ieșea sub preț.
 * Aici fiecare primește un preț **orientativ**, pe clasă de articol (cat + marcă + tip), în euro **cu TVA**, pe unitatea din nume
 * (bucată / pereche / set), și e marcat `est:1` — aplicația îl arată ca „estimat”, iar utilizatorul îl poate suprascrie în Catalog.
 *
 * Sursa cifrelor: listări publice ale distribuitorilor, citite pe 03.12.2026 (Würth, Ostermann, Blazic, Galaxus, Gamma Fittings,
 * Quest Hardware, Rockler, SFS, Build.com); rotunjite la o clasă de preț, nu la un cod. Nu sunt prețuri de listă ale producătorului
 * și nu înlocuiesc oferta furnizorului.
 *
 *   EBPriceHint.hint(cat, entry)  → număr (€ cu TVA) sau null
 *   EBPriceHint.apply(HWDB)       → numărul de articole completate; sare peste cele cu preț, proprii sau fără marcajul de generat
 *
 * Pur: fără DOM, fără stare.
 */
(function (root, factory) {
  if (typeof module === "object" && module.exports) module.exports = factory();
  else root.EBPriceHint = factory();
})(typeof window !== "undefined" ? window : globalThis, function () {
  "use strict";

  /* [expresie pe „marcă + nume”, preț] — prima potrivire câștigă; ultima regulă a fiecărei categorii e valoarea implicită */
  var RULES = {
    cern: [
      [/plate|base plate|embase|basetta|mounting plate/i, 1.2],
      [/corner|pie-cut|pivot|thin door|vetro|glass/i, 7.5],
      [/Metalla 310/i, 1.9],
      [/Metalla 540/i, 5],
      [/Metalla/i, 4.2],
      [/Intermat/i, 2.6],
      [/Avosys/i, 5],
      [/Sensys/i, 5.5],
      [/Silentia|Air\b/i, 5.5],
      [/Nexis/i, 6.5],
      [/Tiomos/i, 6],
      [/M BLUMOTION/i, 4.5],
      [/BLUMOTION/i, 5.5],
      [/./, 4]
    ],
    guida: [
      [/Actro 5D/i, 38], [/Actro/i, 32], [/Quadro/i, 27], [/Nova Pro/i, 30], [/Dynapro/i, 33],
      [/Matrix Runner/i, 18], [/Accuride/i, 30], [/./, 25]
    ],
    zarga: [
      [/AvanTech/i, 36], [/ArciTech/i, 24], [/Atira/i, 14], [/Scala/i, 34], [/V13/i, 30], [/V8/i, 30], [/PLICOBOX/i, 15], [/./, 28]
    ],
    push: [
      [/TIP-ON/i, 8], [/Silent/i, 11], [/Magnet/i, 6], [/Lock/i, 8], [/soft close/i, 9], [/Tipmatic/i, 4], [/Maxi Touch/i, 4.5],
      [/catch/i, 2.5], [/PUSH/i, 4.5], [/./, 6]
    ],
    pushd: [
      [/SERVO-DRIVE.*uno/i, 140], [/SERVO-DRIVE/i, 120], [/Easys/i, 85], [/Push to open Silent/i, 14],
      [/TIP-ON LEGRABOX/i, 22], [/TIP-ON BLUMOTION/i, 18], [/./, 18]
    ],
    pushpsu: [[/Easys/i, 45], [/./, 60]],
    conn: [
      [/Toolex|VB 54/i, 0.8], [/Maxifix|Tofix/i, 0.5], [/DUO|UNO/i, 1.2], [/RV clip/i, 0.5], [/Rastex|VB \d|Alfa|Beta|TAB|Rafix|OneFix|Turn/i, 0.4],
      [/./, 0.4]
    ],
    susp: [
      [/SAH 500/i, 8], [/SAH/i, 5], [/pair/i, 6], [/bracket/i, 3.5], [/./, 5]
    ],
    suprail: [
      [/Rail L|Rail B/i, 17], [/./, 8]
    ],
    corner: [
      [/LeMans/i, 480], [/Magic Corner/i, 330], [/Carousel|rotating tray|ComfortSpin|FurnSpin|Ninka/i, 150],
      [/SPACE TOWER/i, 520], [/SPACE TWIN/i, 280], [/SPACE CORNER/i, 380], [/Dispensa/i, 330], [/Base basket/i, 70],
      [/Comfort II/i, 120], [/Tandem/i, 150], [/Revo/i, 360], [/Extendo/i, 95], [/Pinello|Hochschrank|Pleno/i, 280],
      [/Salso|Orta|Goro|Olona|Iseo|Lario|Naro/i, 260], [/pull-out shelving|Swing out/i, 290], [/VS COR|Cornerstone/i, 320],
      [/Utensio|Quaturis/i, 220], [/pull-down|iMove|Easy Down/i, 180], [/TV lift/i, 230], [/DB Lift|Dresscode/i, 130],
      [/Hebgo heavy/i, 28], [/Hebgo|Tikla|Folding bracket/i, 20], [/./, 250]
    ],
    slide: [
      [/Hinge bracket set/i, 12], [/Pocket profile set/i, 65], [/Cabinet connector/i, 3],
      [/Folding pocket door set/i, 190], [/Retractable door set/i, 140], [/Slide-in set/i, 120], [/Track set for flush doors/i, 85],
      [/Front track set/i, 70], [/Wing running set/i, 60], [/SlideLine M/i, 70], [/Basic set/i, 150],
      [/Hawa.*Sliding hardware set/i, 240], [/Hettich.*Sliding hardware set/i, 95], [/Sliding hardware set/i, 110],
      [/Running track|Guide track/i, 25], [/Guide set/i, 22], [/Guide component/i, 6], [/Silent System/i, 25],
      [/Pull to move|Push to move/i, 15], [/Decorative tape/i, 6], [/Soft close|Soft open/i, 18], [/Stay-closed|Stay-open/i, 6],
      [/Centre hinge set/i, 22], [/Centering/i, 40], [/Upright profile/i, 30], [/Door fixing set/i, 15], [/Screws/i, 5],
      [/Aluminium clip-on panel/i, 25], [/Cover profile|Profile set/i, 10], [/Adjustment fitting/i, 8], [/Door damper/i, 12],
      [/./, 60]
    ]
  };
  var CATS = Object.keys(RULES);

  function textOf(e) { var n = (e && e.n) || {}; return String(e && e.brand || "") + " " + String(n.en || n.it || ""); }

  function hint(cat, e) {
    var rules = RULES[cat]; if (!rules || !e) return null;
    var s = textOf(e), p = null;
    for (var i = 0; i < rules.length; i++) if (rules[i][0].test(s)) { p = rules[i][1]; break; }
    if (p == null) return null;
    /* balamale cu unghi mare (155–180°) costă mai mult decât clasa lor */
    if (cat === "cern" && /1[5-8]\d\s*°/.test(s) && p < 8 && p > 1.2) p = 8;
    return p;
  }

  /* glisierele: prețul estimat e pentru lungimea de referință de 450 mm; în sursele de distribuitori perechea de 600 mm costă cu ~30–40 % mai mult
     decât cea de 300 mm. Factor liniar 0,75 (250 mm) … 1,25 (650 mm), numai pentru prețuri estimate (est:1). */
  var NL_REF = 450;
  function lengthFactor(nl) {
    var v = +nl; if (!(v > 0)) return 1;
    v = Math.max(250, Math.min(650, v));
    return Math.round((0.75 + 0.5 * (v - 250) / 400) * 1000) / 1000;
  }
  /* lungimea nominală a glisierei unui corp: adâncimea corpului minus ~60 mm (fața, spatele, jocul), în intervalul 250–650 */
  function nlOfDepth(depth) { var d = +depth; if (!(d > 0)) return NL_REF; return Math.max(250, Math.min(650, Math.floor((d - 60) / 50) * 50)); }

  function generated(e) { return !!(e && (e.more || e.open || e.slide || e.corner) && !e.custom); }

  function apply(db) {
    var n = 0; if (!db) return 0;
    CATS.forEach(function (c) {
      (db[c] || []).forEach(function (e) {
        if (!generated(e) || e.price > 0) return;
        var p = hint(c, e); if (p == null) return;
        e.price = p; e.est = 1; n++;
      });
    });
    return n;
  }

  return { RULES: RULES, CATS: CATS, hint: hint, apply: apply, generated: generated, lengthFactor: lengthFactor, nlOfDepth: nlOfDepth, NL_REF: NL_REF };
});
