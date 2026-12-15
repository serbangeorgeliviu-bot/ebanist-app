/* =====================================================================
   Ebanist Enterprise — biletul de licență cu posturi (E2, D-224)
   ---------------------------------------------------------------------
   Pur, fără rețea. Verifică local biletul semnat de /api/ent (ECDSA P-256,
   SHA-256, WebCrypto) și ține identificatorul calculatorului (`device_id`).

   Bilet = base64url(JSON) "." base64url(semnătură r‖s); semnătura e pe textul
   base64url al încărcăturii. Fără cheia publică (PUBKEY = null, până la
   generarea perechii cu tools/ent-keygen.mjs) niciun bilet nu e acceptat:
   codul `ent_` din D-212 (fără contract, fără bilet) merge ca până acum.

   Două date, două sensuri:
   - `leaseUntil`: cât timp merge Enterprise fără să mai întrebe serverul
     (30 de zile, reînnoit la fiecare conectare);
   - `contractUntil`: sfârșitul contractului.
   Oricare trecută → modulele Enterprise se opresc; proiectele rămân
   accesibile și exportabile, iar Pro urmează regula Pro de azi (D-224).

   Nu e anti-piraterie: oglinda licenței rămâne în localStorage și cine o
   editează cu mâna se oprește la semnătură, dar nu se pretinde mai mult.
   ===================================================================== */
(function (global) {
  "use strict";

  var BAKED = null;                  // JWK public {kty,crv,x,y}; se pune după tools/ent-keygen.mjs
  var PUBKEY = BAKED;
  /* Cât timp cheia nu e pusă în cod (BAKED null) se poate seta una pentru probe; după aceea, nu mai poate fi înlocuită. */
  function usePubKey(jwk) { if (BAKED) return false; PUBKEY = jwk || null; return true; }
  var DEV_KEY = "ebanist_device";
  var UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;

  function b64uToBytes(s) {
    s = String(s).replace(/-/g, "+").replace(/_/g, "/");
    while (s.length % 4) s += "=";
    var bin = (typeof atob === "function") ? atob(s) : Buffer.from(s, "base64").toString("binary");
    var a = new Uint8Array(bin.length);
    for (var i = 0; i < bin.length; i++) a[i] = bin.charCodeAt(i);
    return a;
  }
  function bytesToText(a) {
    if (typeof TextDecoder !== "undefined") return new TextDecoder().decode(a);
    return Buffer.from(a).toString("utf8");
  }
  function utf8(s) { return typeof TextEncoder !== "undefined" ? new TextEncoder().encode(s) : new Uint8Array(Buffer.from(s, "utf8")); }

  function uuid() {
    var c = global.crypto;
    if (c && typeof c.randomUUID === "function") return c.randomUUID();
    var b = new Uint8Array(16); c.getRandomValues(b);
    b[6] = (b[6] & 0x0f) | 0x40; b[8] = (b[8] & 0x3f) | 0x80;
    var h = Array.prototype.map.call(b, function (x) { return ("0" + x.toString(16)).slice(-2); }).join("");
    return h.slice(0, 8) + "-" + h.slice(8, 12) + "-" + h.slice(12, 16) + "-" + h.slice(16, 20) + "-" + h.slice(20);
  }

  /* Identificatorul calculatorului: UUID aleatoriu, generat la prima nevoie. Nu e amprentă hardware (D-224). */
  function deviceId(storage) {
    var st = storage || (global.localStorage || null), id = null;
    try { id = st && st.getItem(DEV_KEY); } catch (e) {}
    if (id && UUID.test(id)) return id;
    id = uuid();
    try { st && st.setItem(DEV_KEY, id); } catch (e) {}
    return id;
  }

  function parse(ticket) {
    var parts = String(ticket || "").split(".");
    if (parts.length !== 2 || !parts[0] || !parts[1]) return null;
    try {
      var payload = JSON.parse(bytesToText(b64uToBytes(parts[0])));
      if (!payload || typeof payload !== "object") return null;
      return { p64: parts[0], sig: b64uToBytes(parts[1]), payload: payload };
    } catch (e) { return null; }
  }

  /* opts: { jwk (implicit PUBKEY), deviceId, now }.
     → { ok:true, org, seats, contractUntil, leaseUntil, leaseDaysLeft }
       { ok:false, reason: "nokey"|"format"|"signature"|"device"|"contract"|"lease", …datele, când se știu } */
  function verify(ticket, opts) {
    opts = opts || {};
    var jwk = opts.jwk || PUBKEY, now = opts.now == null ? Date.now() : opts.now;
    if (!jwk) return Promise.resolve({ ok: false, reason: "nokey" });
    var t = parse(ticket);
    if (!t) return Promise.resolve({ ok: false, reason: "format" });
    var subtle = global.crypto && global.crypto.subtle;
    if (!subtle) return Promise.resolve({ ok: false, reason: "signature" });
    return subtle.importKey("jwk", jwk, { name: "ECDSA", namedCurve: "P-256" }, false, ["verify"]).then(function (key) {
      return subtle.verify({ name: "ECDSA", hash: "SHA-256" }, key, t.sig, utf8(t.p64));
    }).then(function (good) {
      if (!good) return { ok: false, reason: "signature" };
      var p = t.payload;
      if (p.v !== 1 || p.plan !== "enterprise") return { ok: false, reason: "format" };
      var contractUntil = Date.parse(p.until), leaseUntil = Date.parse(p.lease);
      if (!isFinite(contractUntil) || !isFinite(leaseUntil)) return { ok: false, reason: "format" };
      var info = { org: String(p.org || ""), seats: p.seats, contractUntil: contractUntil, leaseUntil: leaseUntil,
        leaseDaysLeft: Math.ceil((leaseUntil - now) / 864e5), ticket: ticket };
      if (opts.deviceId && String(p.d) !== String(opts.deviceId)) return Object.assign({ ok: false, reason: "device" }, info);
      if (now >= contractUntil) return Object.assign({ ok: false, reason: "contract" }, info);
      if (now >= leaseUntil) return Object.assign({ ok: false, reason: "lease" }, info);
      return Object.assign({ ok: true }, info);
    }, function () { return { ok: false, reason: "signature" }; });
  }

  /* Textele ecranului (7 limbi, ordinea [it, ro, en, fr, de, pl, es]); {nume} se substituie. */
  var LANGS = ["it", "ro", "en", "fr", "de", "pl", "es"];
  var T = {
    entHead: ["Enterprise · {org}", "Enterprise · {org}", "Enterprise · {org}", "Enterprise · {org}", "Enterprise · {org}", "Enterprise · {org}", "Enterprise · {org}"],
    entSeat: ["Postazione {used}/{max} · valida offline fino al {date}", "Post {used}/{max} · valabil offline până la {date}", "Seat {used}/{max} · works offline until {date}", "Poste {used}/{max} · valable hors ligne jusqu'au {date}", "Platz {used}/{max} · offline gültig bis {date}", "Stanowisko {used}/{max} · działa offline do {date}", "Puesto {used}/{max} · válido sin conexión hasta {date}"],
    entRelease: ["Libera questa postazione", "Eliberează acest post", "Release this seat", "Libérer ce poste", "Diesen Platz freigeben", "Zwolnij to stanowisko", "Liberar este puesto"],
    entReleased: ["Postazione liberata. Enterprise è spento su questo computer.", "Post eliberat. Enterprise e oprit pe acest calculator.", "Seat released. Enterprise is off on this computer.", "Poste libéré. Enterprise est désactivé sur cet ordinateur.", "Platz freigegeben. Enterprise ist auf diesem Computer aus.", "Stanowisko zwolnione. Enterprise jest wyłączony na tym komputerze.", "Puesto liberado. Enterprise está apagado en este ordenador."],
    entNoSeats: ["Tutte le {max} postazioni del contratto sono in uso ({names}). Libera una postazione su uno di quei computer o chiedi più postazioni.", "Toate cele {max} posturi ale contractului sunt ocupate ({names}). Eliberează un post pe unul dintre acele calculatoare sau cere mai multe posturi.", "All {max} seats of the contract are in use ({names}). Release a seat on one of those computers, or ask for more seats.", "Les {max} postes du contrat sont tous utilisés ({names}). Libérez un poste sur l'un de ces ordinateurs ou demandez-en davantage.", "Alle {max} Plätze des Vertrags sind belegt ({names}). Gib auf einem dieser Computer einen Platz frei oder bitte um mehr Plätze.", "Wszystkie {max} stanowiska umowy są zajęte ({names}). Zwolnij stanowisko na jednym z tych komputerów albo poproś o więcej.", "Los {max} puestos del contrato están ocupados ({names}). Libera un puesto en uno de esos ordenadores o pide más."],
    entLease: ["Il periodo offline di questo computer è finito: collegati a internet per rinnovarlo. I progetti restano aperti ed esportabili.", "Perioada offline a acestui calculator s-a încheiat: conectează-te la internet ca s-o reînnoiești. Proiectele rămân accesibile și exportabile.", "This computer's offline period has ended: connect to the internet to renew it. Your projects stay open and exportable.", "La période hors ligne de cet ordinateur est terminée : connectez-vous à internet pour la renouveler. Vos projets restent ouverts et exportables.", "Die Offline-Zeit dieses Computers ist abgelaufen: Verbinde dich mit dem Internet, um sie zu erneuern. Deine Projekte bleiben offen und exportierbar.", "Okres offline tego komputera minął: połącz się z internetem, aby go odnowić. Projekty pozostają dostępne i można je eksportować.", "El periodo sin conexión de este ordenador ha terminado: conéctate a internet para renovarlo. Tus proyectos siguen abiertos y exportables."],
    entContract: ["Il contratto Enterprise è scaduto. I progetti restano aperti ed esportabili.", "Contractul Enterprise a expirat. Proiectele rămân accesibile și exportabile.", "The Enterprise contract has ended. Your projects stay open and exportable.", "Le contrat Enterprise est terminé. Vos projets restent ouverts et exportables.", "Der Enterprise-Vertrag ist abgelaufen. Deine Projekte bleiben offen und exportierbar.", "Umowa Enterprise wygasła. Projekty pozostają dostępne i można je eksportować.", "El contrato Enterprise ha terminado. Tus proyectos siguen abiertos y exportables."],
    entOff: ["Il contratto Enterprise è stato disattivato dal fornitore.", "Contractul Enterprise a fost dezactivat de furnizor.", "The Enterprise contract was deactivated by the provider.", "Le contrat Enterprise a été désactivé par le fournisseur.", "Der Enterprise-Vertrag wurde vom Anbieter deaktiviert.", "Umowa Enterprise została dezaktywowana przez dostawcę.", "El contrato Enterprise fue desactivado por el proveedor."]
  };
  function tx(key, vars, lang) {
    var row = T[key]; var i = LANGS.indexOf(lang); if (i < 0) i = 2;
    var s = row ? row[i] : key;
    if (vars) for (var k in vars) s = s.split("{" + k + "}").join(vars[k]);
    return s;
  }

  global.EBTicket = { LANGS: LANGS, T: T, tx: tx, get PUBKEY() { return PUBKEY; }, usePubKey: usePubKey, deviceId: deviceId, parse: parse, verify: verify, DEV_KEY: DEV_KEY };
})(typeof window !== "undefined" ? window : globalThis);
