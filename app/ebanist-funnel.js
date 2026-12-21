/* =====================================================================
   Ebanist — pâlnia de conversie (D-nn)
   ---------------------------------------------------------------------
   Șapte evenimente anonime, ca să știm unde se pierde omul între
   „a deschis aplicația" și „a plătit":

     open      aplicația s-a deschis (o dată pe încărcare)
     pw_shown  s-a arătat ecranul Pro        { why }
     pw_buy    a apăsat „cumpără"            { why, plan }
     pro_on    plata a trecut, Pro e activ   { why, plan, kind }
     rv_ask    am cerut recenzia în Google Play
     pw_unavail  ecranul Pro n-a avut ce vinde: Google Play n-a dat planuri { code }
               (D-129: 0 apăsări pe „cumpără" putea însemna și „nu se poate cumpăra")
     pw_fail   „cumpără" n-a ajuns la plată (numai Play)    { code, rc }
    rv_yes    «Evaluează» apăsat în cartea de după un proiect terminat (D-259)
    rv_btn    butonul „Evaluează Ebanist în Google Play" din Setări a fost apăsat (D-181)
    doc_sample  documentul de probă gratuit, cu filigran, a fost tipărit (D-180)    { why }
               code: canceled (omul a renunțat) / error / unavailable; rc: codul numeric Play
     hw_use    un articol din catalogul producătorului a intrat într-un proiect (D-170)
               { brand, fam, art }: marca (listă închisă), familia (balamale, glisiere …)
               și codul articolului din catalog. O singură dată pe sesiune și articol.
               Nu pleacă: cantitatea, cotele, numele proiectului, articolele adăugate de om.

   Ce NU pleacă niciodată: IP, user agent, id de dispozitiv, e-mail,
   cheia de licență, numele proiectului, nicio cifră din proiect. Singurul
   lucru care leagă două evenimente e un id aleator de 8 caractere,
   născut la deschidere și mort la închidere — nu se scrie nicăieri.

   Lista de valori e închisă (vezi netlify/functions/_funnel.js, care o
   oglindește; testul funnel.test.js le ține identice): o valoare din
   afara listei nu pleacă, iar serverul o respinge oricum.

   Nu trimite din atelier (clientul unui atelier nu e treaba noastră) și
   nu trimite din browsere automate (testele).
   ===================================================================== */
(function (global) {
  "use strict";

  var EVENTS = ["open", "pw_shown", "pw_buy", "pro_on", "rv_ask", "pw_unavail", "pw_fail", "hw_use", "doc_sample", "rv_btn", "rv_yes"];
  var WHY = ["projects", "pdf", "lab", "jpg", "doc", "offer", "client", "part", "nest", "export", "room", "photo", "saw", "plain"];
  var PLAT = ["play", "web"];
  var PLAN = ["monthly", "yearly", "founders"];
  var KIND = ["play", "stripe"];
  var BRAND = ["blum", "hafele", "hettich", "lamello", "festool", "grass", "salice", "wurth", "emuca", "fav", "other"];   // hw_use: marca articolului din catalog
  var SLUG = /^[a-z0-9_]{2,40}$/;            // hw_use: familia și codul articolului din catalog (nu text liber)
  var CODE = ["unavailable", "error", "empty"];   // pw_unavail: Play indisponibil / eroare / răspuns fără planuri
  var FAILCODE = ["canceled", "error", "unavailable"];   // pw_fail: renunțare / eroare / Play indisponibil
  var RC = ["m3", "m2", "m1", "1", "2", "3", "4", "5", "6", "7", "8", "12"];   // codul numeric BillingResponseCode (m = minus): ce a spus Play, nu text liber
  var LAST_KEY = "ebanist_pw_last";
  var LAST_TTL = 864e5;               // 24 h: de la „cumpără" până la întoarcerea din checkout

  function pick(list, v) { return list.indexOf(v) >= 0 ? v : undefined; }

  /* „2 Service unavailable" / 2 / "-1 …" → "2" / "m1"; orice altceva → undefined. */
  function rcOf(v) {
    var n = typeof v === "number" ? v : parseInt(String(v == null ? "" : v), 10);
    if (!isFinite(n)) return undefined;
    return pick(RC, n < 0 ? "m" + (-n) : String(n));
  }

  function platform() {
    try {
      var a = global.EbanistAndroid;
      return a && a.billingAvailable && a.billingAvailable() === "1" ? "play" : "web";
    } catch (e) { return "web"; }
  }

  /* Curăță un eveniment la forma lui scrisă; null dacă nu e al nostru.
     `why` lipsă pe un ecran Pro fără motiv devine „plain". */
  function clean(name, extra) {
    if (EVENTS.indexOf(name) < 0) return null;
    var x = extra || {};
    var rec = { e: name, plat: pick(PLAT, x.plat) || "web" };
    if (name === "pw_shown" || name === "pw_buy" || name === "pro_on" || name === "doc_sample") rec.why = pick(WHY, x.why) || "plain";
    if (name === "pw_buy" || name === "pro_on") { var p = pick(PLAN, x.plan); if (p) rec.plan = p; }
    if (name === "pro_on") { var k = pick(KIND, x.kind); if (k) rec.kind = k; }
    if (name === "pw_unavail") rec.code = pick(CODE, x.code) || "empty";
    if (name === "pw_fail") rec.code = pick(FAILCODE, x.code) || "error";
    if (name === "pw_unavail" || name === "pw_fail") { var rc = rcOf(x.rc); if (rc) rec.rc = rc; }
    if (name === "hw_use") {
      var b = pick(BRAND, x.brand), f = typeof x.fam === "string" && SLUG.test(x.fam) ? x.fam : null, a = typeof x.art === "string" && SLUG.test(x.art) ? x.art : null;
      if (!b || !f || !a) return null;
      rec.brand = b; rec.fam = f; rec.art = a;
    }
    return rec;
  }

  var SID = null;
  function sid() {
    if (!SID) {
      try { SID = Math.random().toString(36).slice(2, 10) || "x"; } catch (e) { SID = "x"; }
    }
    return SID;
  }

  /* Ultimul „cumpără": pe web plata se face în altă filă și aplicația se
     redeschide la întoarcere, deci motivul și planul trebuie ținute minte
     între cele două încărcări. */
  function remember(rec) {
    try { global.localStorage.setItem(LAST_KEY, JSON.stringify({ why: rec.why, plan: rec.plan, t: Date.now() })); } catch (e) {}
  }
  function recall() {
    try {
      var o = JSON.parse(global.localStorage.getItem(LAST_KEY) || "null");
      if (o && Date.now() - (o.t || 0) < LAST_TTL) return o;
    } catch (e) {}
    return null;
  }

  function off() {
    try {
      if (global.__ebFunnelOff) return true;
      if (global.__ebStatsOff) return true;      // omul a debifat «Statistici anonime» în Setări
      if (global.navigator && global.navigator.webdriver) return true;
      if (global.OrderRail && global.OrderRail.active && global.OrderRail.active()) return true;
    } catch (e) {}
    return false;
  }

  function send(name, extra) {
    if (off()) return false;
    var x = Object.assign({ plat: platform() }, extra || {});
    if (name === "pro_on" && !(x.why && x.plan)) {
      var last = recall();
      if (last) { x.why = x.why || last.why; x.plan = x.plan || last.plan; }
    }
    var rec = clean(name, x);
    if (!rec) return false;
    if (name === "pw_buy") remember(rec);
    rec.s = sid();
    try {
      var body = JSON.stringify(rec);
      if (global.navigator && global.navigator.sendBeacon) {
        global.navigator.sendBeacon("/api/funnel", new global.Blob([body], { type: "application/json" }));
      } else if (global.fetch) {
        global.fetch("/api/funnel", { method: "POST", headers: { "Content-Type": "application/json" }, body: body, keepalive: true }).catch(function () {});
      }
      return true;
    } catch (e) { return false; }
  }

  global.EBFunnel = { EVENTS: EVENTS, WHY: WHY, PLAT: PLAT, PLAN: PLAN, KIND: KIND, CODE: CODE, FAILCODE: FAILCODE, RC: RC, BRAND: BRAND, clean: clean, send: send };
})(typeof globalThis !== "undefined" ? globalThis : this);
