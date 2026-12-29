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

     first_project / first_3d / first_doc / first_gen   (D-262, D-315) prima dată pe dispozitiv: primul proiect; first_gen = primul corp generat din Constructor, și într-un exemplu
               creat sau importat, primul 3D afișat, primul document tipărit. Poartă `src`.
     open      poartă acum și `src` (direct, tiktok, instagram, youtube, facebook, site, play, app, other).

     first_open / ret_d1 / ret_d7 / ret_d30   (D-262) prima deschidere a dispozitivului și prima
               întoarcere după ≥ 1, 7, 30 de zile; fără id persistent (data primei deschideri stă local).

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

  var EVENTS = ["open", "pw_shown", "pw_buy", "pro_on", "rv_ask", "pw_unavail", "pw_fail", "hw_use", "doc_sample", "rv_btn", "rv_yes", "first_project", "first_3d", "first_doc", "first_gen", "first_open", "ret_d1", "ret_d7", "ret_d30"];
  var SRCEV = ["open", "first_project", "first_3d", "first_doc", "first_gen", "first_open", "ret_d1", "ret_d7", "ret_d30"];   // evenimentele care poartă sursa (D-262)
  var SRC = ["direct", "tiktok", "instagram", "youtube", "facebook", "site", "play", "app", "other"];   // sursa primei vizite: categorie, nu id
  var SRC_KEY = "ebanist_src", ONCE_PREFIX = "ebanist_fx_";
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
    if (SRCEV.indexOf(name) >= 0) rec.src = pick(SRC, x.src) || "direct";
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

  /* D-262: de unde a venit omul la PRIMA vizită. Se citește `utm_source` din
     adresă, se ține minte prima valoare (nu se rescrie), iar în evenimente
     pleacă numai categoria din listă — nu adresa, nu parametrii, nu un id. */
  function srcFrom(v) {
    v = String(v == null ? "" : v).toLowerCase().replace(/[^a-z0-9_-]/g, "");
    if (!v) return undefined;
    if (v === "tiktok" || v === "tt") return "tiktok";
    if (v === "instagram" || v === "ig") return "instagram";
    if (v === "youtube" || v === "yt") return "youtube";
    if (v === "facebook" || v === "fb") return "facebook";
    if (v === "site" || v === "ebanist" || v === "web" || v === "blog") return "site";
    if (v === "play" || v === "googleplay") return "play";
    if (v === "app") return "app";
    return "other";
  }
  function srcOf() {
    var stored;
    try { stored = pick(SRC, global.localStorage.getItem(SRC_KEY)); } catch (e) {}
    if (stored) return stored;
    var cur;
    try { cur = srcFrom(new global.URLSearchParams(global.location.search).get("utm_source")); } catch (e) {}
    if (cur) { try { global.localStorage.setItem(SRC_KEY, cur); } catch (e) {} return cur; }
    return "direct";
  }

  function send(name, extra) {
    if (off()) return false;
    var x = Object.assign({ plat: platform() }, extra || {});
    if (SRCEV.indexOf(name) >= 0 && !x.src) x.src = srcOf();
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

  /* O singură dată pe dispozitiv: steagul din localStorage e doar „făcut",
     nu un identificator. Fără localStorage nu se trimite (n-am ști că a mai fost). */
  function once(name) {
    try {
      if (global.localStorage.getItem(ONCE_PREFIX + name)) return false;
      if (!send(name)) return false;
      global.localStorage.setItem(ONCE_PREFIX + name, "1");
      return true;
    } catch (e) { return false; }
  }

  /* D-262: retenția fără id persistent. Dispozitivul ține minte local data
     primei deschideri (nu pleacă nicăieri); la fiecare deschidere trimite
     «ret_dN» o singură dată, prima oară când s-au scurs ≥ N zile de la
     prima deschidere (N = 1, 7, 30). Cohorta = `first_open`. `existing` =
     dispozitivul avea deja date înainte de acest cod: nu e o primă
     deschidere, deci nu se numără nici ca întoarcere. */
  var T0_KEY = "ebanist_t0", RET = [["ret_d1", 1], ["ret_d7", 7], ["ret_d30", 30]];
  function retention(existing, now) {
    try {
      var ls = global.localStorage, t = now || Date.now(), t0 = parseInt(ls.getItem(T0_KEY) || "", 10);
      if (!isFinite(t0)) {
        ls.setItem(T0_KEY, String(t));
        if (existing) { RET.forEach(function (r) { ls.setItem(ONCE_PREFIX + r[0], "1"); }); return false; }
        return send("first_open");
      }
      var days = Math.floor((t - t0) / 864e5), sent = false;
      RET.forEach(function (r) {
        if (days >= r[1] && !ls.getItem(ONCE_PREFIX + r[0]) && send(r[0])) { ls.setItem(ONCE_PREFIX + r[0], "1"); sent = true; }
      });
      return sent;
    } catch (e) { return false; }
  }

  global.EBFunnel = { retention: retention, SRC: SRC, srcFrom: srcFrom, once: once, EVENTS: EVENTS, WHY: WHY, PLAT: PLAT, PLAN: PLAN, KIND: KIND, CODE: CODE, FAILCODE: FAILCODE, RC: RC, BRAND: BRAND, clean: clean, send: send };
})(typeof globalThis !== "undefined" ? globalThis : this);
