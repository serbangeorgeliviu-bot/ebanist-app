/* Ebanist service worker — offline-first app shell */
const CACHE = "ebanist-v455";
const SHELL = ["./index.html","./ebanist-core.js","./ebanist-nest.js","./ebanist-import.js","./ebanist-offline.js","./ebanist-saw.js","./ebanist-bodies.js","./ebanist-clear.js","./ebanist-matswap.js","./ebanist-hours.js","./ebanist-cutdays.js","./ebanist-grain.js","./ebanist-grain-i18n.js","./ebanist-zoom.js","./ebanist-loupe.js","./ebanist-room3d.js","./ebanist-a11y.js","./ebanist-labelroll.js","./ebanist-tools.js","./ebanist-simple.js","./ebanist-tilt.js","./ebanist-home.js","./img/intro-kitchen.webp","./ebanist-wine.js","./ebanist-table.js","./ebanist-cushion.js","./ebanist-hall.js","./ebanist-bar.js","./ebanist-classic.js","./ebanist-media.js","./ebanist-walkcam.js","./ebanist-render.js","./ebanist-glassshelf.js","./ebanist-saw-i18n.js","./ebanist-defects.js","./ebanist-defects-i18n.js","./ebanist-decor.js","./ebanist-decor-i18n.js","./ebanist-decor-ui.js","./ebanist-csv.js","./ebanist-scan.js","./ebanist-csv-i18n.js","./ebanist-ops.js","./ebanist-hinges-data.js","./ebanist-hwtext.js","./ebanist-hwindex.js","./ebanist-price-hint.js","./ebanist-hwindex-i18n.js","./ebanist-lift-data.js","./ebanist-liftfit.js","./ebanist-open-data.js","./ebanist-open-i18n.js","./ebanist-open.js","./ebanist-hinges.js","./ebanist-slides-data.js","./ebanist-slides.js","./ebanist-hwgeom.js","./ebanist-festool-d8.js","./ebanist-jig.js","./ebanist-cncread.js","./ebanist-cncsim.js","./ebanist-cncwrite.js","./ebanist-cncplan.js","./ebanist-cncnest.js","./ebanist-cnc-i18n.js","./cncview.js","./ebanist-lift.js","./ebanist-suppliers.js","./ebanist-order.js","./ebanist-sync.js","./ebanist-share.js","./ebanist-auth.js","./ebanist-piececode.js","./ebanist-partrev.js","./ebanist-partcut.js","./ebanist-worktop.js","./ebanist-baseframe.js","./ebanist-kitchen-data.js","./ebanist-kitchen.js","./ebanist-kitchen-i18n.js","./ebanist-vanity-data.js","./ebanist-vanity.js","./ebanist-vanity-i18n.js","./ebanist-present.js","./ebanist-present-i18n.js","./ebanist-kitchen-ui.js","./ebanist-vanity-ui.js","./ebanist-survey.js","./ebanist-survey-view.js","./ebanist-survey-view-i18n.js","./ebanist-sheet.js","./ebanist-elab.js","./ebanist-asm.js","./ebanist-doc.js","./ebanist-au-i18n.js","./ebanist-store.js","./ebanist-sanitize.js","./config/billing.js","./config/license-keys.js","./ebanist-license.js","./ebanist-funnel.js","./ebanist-review.js","./ebanist-site.js","./ebanist-site-ui.js","./ebanist-backup.js","./ebanist-atelier.js","./ebanist-qr.js","./ebanist-passport.js","./ebanist-commerce.js","./ebanist-advice.js","./ebanist-lambriu.js","./ebanist-contour.js","./ebanist-help.js","./ebanist-whatsnew.js","./ebanist-thanks.js","./viewer3d.js","./geo3d.js","./hwmesh.js","./vendor/three.module.min.js","./vendor/RoomEnvironment.js","./arexport.js","./vendor/GLTFExporter.js","./vendor/USDZExporter.js","./vendor/TextureUtils.js","./vendor/fflate.module.js","./vendor/supabase.js","./data/materials-centro-legno.json","./data/materials-egger.json","./data/materials-legacy.json","./data/materials-worktops.json","./data/materials-glass.json","./data/prices-generic.json","./manifest.webmanifest","./icons/icon-192.png","./icons/icon-512.png","./icons/icon-maskable-512.png","./icons/favicon.ico","./img/grain/ash.jpg","./img/grain/oak.jpg","./img/grain/walnut.jpg","./img/grain/pine.jpg","./img/grain/beech.jpg","./img/grain/cherry.jpg","./img/grain/maple.jpg","./img/grain/wenge.jpg","./img/grain/concrete.jpg","./img/grain/stone.jpg","./img/grain/linen.jpg","./img/grain/metal.jpg","./icons/favicon-32.png","./icons/favicon-16.png","./icons/apple-touch-icon-180.png","./icons/ebanist-mark.svg","./ebanist-corner-data.js","./ebanist-cornerfit.js","./ebanist-corner.js","./ebanist-corner-i18n.js","./ebanist-corner-ui.js","./ebanist-hinges-more-data.js","./ebanist-hinges-more-i18n.js","./ebanist-hinges-more.js","./ebanist-sliding-data.js","./ebanist-sliding-i18n.js","./ebanist-sliding.js","./ebanist-drawers-more-data.js","./ebanist-drawers-more.js","./ebanist-drawers-more-i18n.js","./ebanist-hwfit.js","./ebanist-hwfit-i18n.js","./ebanist-hwui-i18n.js","./ebanist-hwui.js","./ebanist-demo-i18n.js","./ebanist-demo.js","./ebanist-collections-i18n.js","./ebanist-collections.js","./ebanist-drawcalc-i18n.js","./ebanist-drawcalc.js","./ebanist-photoai-i18n.js","./ebanist-photoai.js","./ebanist-slope-i18n.js","./ebanist-slope.js","./ebanist-transport-i18n.js","./ebanist-transport.js"];
/* D-342: în afara lui /app/, dar cerute de index.html; fără ele, după o actualizare, fără internet lipseau fonturile și comenzile.
   Un fișier care nu se descarcă nu oprește instalarea. */
const EXTRA = ["/order-rail/price.js", "/order-rail/atelier.js", "/order-rail/order.js", "/fonts/fonts.css", "/fonts/barlow-condensed-latin-500-normal.woff2", "/fonts/barlow-condensed-latin-600-normal.woff2", "/fonts/barlow-condensed-latin-700-normal.woff2", "/fonts/barlow-condensed-latin-ext-500-normal.woff2", "/fonts/barlow-condensed-latin-ext-600-normal.woff2", "/fonts/barlow-condensed-latin-ext-700-normal.woff2", "/fonts/barlow-latin-400-normal.woff2", "/fonts/barlow-latin-500-normal.woff2", "/fonts/barlow-latin-600-normal.woff2", "/fonts/barlow-latin-ext-400-normal.woff2", "/fonts/barlow-latin-ext-500-normal.woff2", "/fonts/barlow-latin-ext-600-normal.woff2"];

self.addEventListener("install", e => {
  /* `cache:"reload"`: il guscio si scarica DAL SERVER, non dalla cache HTTP del
     browser. Senza, un aggiornamento poteva mettere insieme l'index.html nuovo
     e un ebanist-core.js vecchio rimasto nella cache del browser — ed e quello
     che e successo con la 4.29.0 («reading 'back_y0'»). */
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL.map(u => new Request(u, { cache: "reload" })))).then(() => caches.open(CACHE)).then(c => Promise.all(EXTRA.map(u => c.add(new Request(u, { cache: "reload" })).catch(() => {})))).then(() => self.skipWaiting()));
});
self.addEventListener("activate", e => {
  e.waitUntil(
    caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});
self.addEventListener("fetch", e => {
  // la cache accetta solo GET: l'upload del modello AR e un POST e qui non entra
  if (e.request.method !== "GET") return;
  const url = new URL(e.request.url);
  /* Le due domande «sono aggiornato?» — la versione dell'app (?upd=) e quella
     del motore geometrico (?gv=) — devono arrivare al SERVER, sempre, e non
     devono lasciare traccia: ogni controllo ha un timestamp diverso, quindi
     ogni risposta messa in cache sarebbe una voce nuova che non serve piu a
     nessuno. Rete diretta, niente cache, in nessuna delle due direzioni. */
  if (url.searchParams.has("upd") || url.searchParams.has("gv")) return;
  if (e.request.mode === "navigate") {
    /* app shell: cache-first. index.html NON si rinfresca da solo in
       background: finiva nella cache VECCHIA accanto a un ebanist-core.js
       vecchio, e alla riapertura partiva una pagina nuova con un motore
       vecchio (4.37.0: «validateLayout is not defined»). Il guscio si
       aggiorna TUTTO INSIEME, quando si installa il service worker nuovo —
       ed ogni rilascio ne porta uno, perche CACHE cambia nome. */
    e.respondWith(
      caches.match("./index.html").then(hit => hit || fetch(e.request))
    );
    return;
  }
  // static + fonts: cache-first with runtime fill
  e.respondWith(
    caches.match(e.request).then(hit => hit || fetch(e.request).then(r => {
      if (r.ok && (url.origin === location.origin || url.hostname.includes("gstatic") || url.hostname.includes("googleapis"))) {
        const cl = r.clone();
        caches.open(CACHE).then(c => c.put(e.request, cl));
      }
      return r;
    }).catch(() => hit))
  );
});
