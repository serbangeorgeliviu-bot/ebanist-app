/* =====================================================================
   Ebanist — conectare cu Google / Apple (D-256)
   ---------------------------------------------------------------------
   Modul pur: nu atinge DOM-ul, rețeaua sau Supabase. index.html face
   cererile; aici se decide numai CE furnizori se arată și încotro se
   întoarce utilizatorul.

   Regula: un buton apare numai dacă Supabase are furnizorul activat
   (`/auth/v1/settings` → `external.<furnizor>`), deci nu există buton
   care duce la eroarea «provider is not enabled». Un furnizor activat
   mai târziu în Supabase apare singur, fără versiune nouă.
   ===================================================================== */
(function (global) {
  "use strict";

  /* ordinea în care se arată; numai ce are rost pe telefon / PC în Ebanist */
  var PROVIDERS = ["google", "apple"];

  /* din răspunsul `/auth/v1/settings`: lista furnizorilor ACTIVI, în ordinea PROVIDERS.
     Orice altceva decât `true` (lipsă, null, șir) înseamnă oprit. */
  function enabledProviders(settings) {
    var ext = settings && typeof settings === "object" ? settings.external : null;
    if (!ext || typeof ext !== "object") return [];
    return PROVIDERS.filter(function (p) { return ext[p] === true; });
  }

  function isProvider(p) { return PROVIDERS.indexOf(p) >= 0; }

  /* Adresa de întoarcere: aceeași aplicație, fără query și fără hash (jetoanele
     de la o conectare veche nu se repetă). Pe Android, `ebanist.com/app/` e
     deschisă de aplicație prin App Link (AndroidManifest), deci omul revine în
     aplicație, nu în browser. Supabase o primește numai dacă e în «Redirect URLs». */
  function redirectTo(loc) {
    if (!loc || !loc.origin || loc.origin === "null") return "";
    return loc.origin + (loc.pathname || "/");
  }

  /* opțiunile pentru `signInWithOAuth`. `prompt=select_account` la Google: cine
     are două conturi Google pe telefon alege, nu primește unul la întâmplare. */
  function oauthOptions(provider, loc) {
    if (!isProvider(provider)) return null;
    var o = { redirectTo: redirectTo(loc), skipBrowserRedirect: true };
    if (provider === "google") o.queryParams = { prompt: "select_account" };
    return o;
  }

  /* Apple dă o adresă privată (…@privaterelay.appleid.com) dacă omul alege
     «ascunde emailul». Acea adresă nu e a Stripe: Pro plătit cu altă adresă nu se leagă singur. */
  function isRelayEmail(email) {
    return /@privaterelay\.appleid\.com$/i.test(String(email || "").trim());
  }

  global.EBAuth = {
    PROVIDERS: PROVIDERS,
    enabledProviders: enabledProviders,
    isProvider: isProvider,
    redirectTo: redirectTo,
    oauthOptions: oauthOptions,
    isRelayEmail: isRelayEmail
  };
})(typeof globalThis !== "undefined" ? globalThis : this);
