/* Ebanist — «Se deschide tot?» (D-302): verificarea camerei. Pur, fără DOM; nu scrie în proiect, nu atinge distinta, nu blochează nimic.
 * Ușile și sertarele față de corpuri și pereți le verifică deja `roomLayout()` (index.html); aici: obiectele de decor, trecerile rămase și perechile care nu se deschid în același timp.
 * check({mods,frames,decor,catalog,passMin}) — coordonate de cameră (mm), planul = x,y:
 *   mods: [{name,yLo,yHi,foot:[{x,y}],n:{x,y}|null (spre unde e fața),wall (nr. peretelui),off,aisle (se stă în fața lui),swings:[{kind,poly,yLo,yHi}]}]
 *   frames: [{i,a,b}]; decor = p.decor; catalog = EBDecor.CATALOG
 *   leaves: [{id,name,wall,poly,yLo,yHi}] canaturile ușilor și ferestrelor camerei (D-336); solids: [{name,foot,yLo,yHi}] ce iese din perete (calorifer, stâlp)
 *     → în hits: {t:"leaf",o:id,a:nume, b|d|wall}; în both: {a,b,o}
 * → { hits:[{t:"door"|"drawer",a,d}], pass:[{a,b|wall|d,mm,open}], both:[{a,b}] }  (d = tipul obiectului de decor)
 * test/clear.test.js */
(function (root) {
  "use strict";
  const PASS_DEF = 900, PASS_LO = 500, PASS_HI = 2000;   /* trecerea minimă: prag de practică, îl schimbă omul (settings.passMin) */
  const TOL = 10;          /* mm: sub atât nu e lovitură */
  const JOINED = 300;      /* mm: sub atât corpurile sunt alipite sau fac un colț mort, nu e o trecere (o ușă care n-are loc iese la lovituri) */
  const LOW = 1200;        /* mm: ce începe mai sus (corp suspendat) nu îngustează trecerea */
  /* decor plat, prins pe ceva, atârnat de tavan sau care cedează: nu oprește o ușă */
  const SOFT = ["rug", "mattress", "curtain", "glazing", "wallart", "sconce", "wreath", "pendant", "pendantshort", "pendantbar", "lighttrack", "oven", "coffeemachine", "hob", "hood", "sink", "basin", "dryrail"];
  /* decor mare, care rămâne pe loc: îngustează trecerea (scaunele se trag) */
  const FIXED = ["sofa", "coffee", "farmtable", "washer", "dryer"];
  const passMin = v => { v = Math.round(+v); return v >= PASS_LO && v <= PASS_HI ? v : PASS_DEF; };

  /* poligoane convexe care se pătrund cu mai mult de `tol` mm (SAT, axe normate) */
  function hit(A, B, tol) {
    for (const P of [A, B]) for (let i = 0; i < P.length; i++) {
      const a = P[i], b = P[(i + 1) % P.length], L = Math.hypot(b.x - a.x, b.y - a.y); if (L < 0.5) continue;
      const nx = -(b.y - a.y) / L, ny = (b.x - a.x) / L, r = Q => { let m = Infinity, M = -Infinity; Q.forEach(q => { const v = q.x * nx + q.y * ny; m = Math.min(m, v); M = Math.max(M, v); }); return [m, M]; };
      const p = r(A), q = r(B); if (Math.min(p[1], q[1]) - Math.max(p[0], q[0]) <= tol) return false;
    }
    return true;
  }
  const vOver = (a, b) => Math.min(a.yHi, b.yHi) - Math.max(a.yLo, b.yLo) > TOL;
  /* amprenta rotită a unui obiect de decor; același sens de rotire ca în vizor */
  function decorBox(it, cat) {
    const c = cat[it.t]; if (!c) return null;
    const s = +it.s || 1, a = (+it.r || 0) * Math.PI / 180, ca = Math.cos(a), sa = Math.sin(a), w = c.w * s / 2, d = c.d * s / 2;
    return { t: it.t, yLo: +it.y || 0, yHi: (+it.y || 0) + c.h * s,
      foot: [[-w, -d], [w, -d], [w, d], [-w, d]].map(q => ({ x: +it.x + q[0] * ca + q[1] * sa, y: +it.z - q[0] * sa + q[1] * ca })) };
  }
  /* cea mai apropiată cotă v a conturului P, numai pe fâșia u0..u1 (null = nu e în dreptul ei) */
  function nearest(P, u0, u1, U, V) {
    let v = Infinity, n = P.length; const add = q => { if (q[0] >= u0 && q[0] <= u1) v = Math.min(v, q[1]); };
    const Q = P.map(q => [q.x * U.x + q.y * U.y, q.x * V.x + q.y * V.y]);
    Q.forEach(add);
    for (let i = 0; i < (n === 2 ? 1 : n); i++) { const a = Q[i], b = Q[(i + 1) % n];
      [u0, u1].forEach(u => { if ((a[0] - u) * (b[0] - u) < 0) v = Math.min(v, a[1] + (b[1] - a[1]) * (u - a[0]) / (b[0] - a[0])); }); }
    return v === Infinity ? null : v;
  }
  function check(o) {
    const mods = o.mods || [], frames = o.frames || [], cat = o.catalog || {}, min = passMin(o.passMin);
    const dec = (o.decor || []).filter(it => it && SOFT.indexOf(it.t) < 0).map(it => decorBox(it, cat)).filter(Boolean);
    const hits = [], both = [], seen = {}, once = (k, f) => { if (!seen[k]) { seen[k] = 1; f(); } };
    mods.forEach(m => m.swings.forEach(sw => dec.forEach(d => {
      if (vOver(sw, d) && hit(sw.poly, d.foot, TOL)) once("h|" + sw.kind + "|" + m.name + "|" + d.t, () => hits.push({ t: sw.kind, a: m.name, d: d.t }));
    })));
    for (let i = 0; i < mods.length; i++) for (let j = i + 1; j < mods.length; j++)
      if (mods[i].swings.some(a => mods[j].swings.some(b => vOver(a, b) && hit(a.poly, b.poly, TOL)))) both.push({ a: mods[i].name, b: mods[j].name });
    /* D-336: canatul deschis al ușii sau ferestrei camerei față de corpuri, decor, ce iese din perete și ceilalți pereți (80 mm grosime, în afară) */
    const LV = o.leaves || [], SD = o.solids || [];
    LV.forEach(l => { const say = (k, w) => once("l|" + l.id + "|" + k, () => hits.push(Object.assign({ t: "leaf", o: l.id, a: l.name }, w))), at = (P, v) => vOver(l, v) && hit(l.poly, P, TOL);
      mods.forEach(m => { if (at(m.foot, m)) say("m" + m.name, { b: m.name }); else if (m.swings.some(sw => at(sw.poly, sw))) once("b|" + l.id + "|" + m.name, () => both.push({ a: l.name, b: m.name, o: l.id })); });
      dec.forEach(d => { if (at(d.foot, d)) say("d" + d.t, { d: d.t }); });
      SD.forEach(q => { if (at(q.foot, q)) say("s" + q.name, { b: q.name }); });
      frames.forEach(f => { if (f.i === l.wall || !f.n) return; const e = p => ({ x: p.x - f.n.x * 80, y: p.y - f.n.y * 80 }); if (hit(l.poly, [f.a, f.b, e(f.b), e(f.a)], TOL)) say("w" + f.i, { wall: f.i + 1 }); });
    });
    for (let i = 0; i < LV.length; i++) for (let j = i + 1; j < LV.length; j++) { const a = LV[i], b = LV[j]; if (a.id !== b.id && vOver(a, b) && hit(a.poly, b.poly, TOL)) once("b|" + a.id + "|" + b.id, () => both.push({ a: a.name, b: b.name, o: a.id })); }
    /* trecerile: din fața fiecărui corp de jos, drept înainte, până la primul lucru care stă pe loc */
    const low = q => q.yLo < LOW && q.yHi > 100, best = {};
    mods.filter(m => m.aisle && m.n && low(m)).forEach(m => {
      const V = m.n, U = { x: V.y, y: -V.x }, us = m.foot.map(q => q.x * U.x + q.y * U.y), v0 = Math.max.apply(null, m.foot.map(q => q.x * V.x + q.y * V.y));
      const u0 = Math.min.apply(null, us) + 20, u1 = Math.max.apply(null, us) - 20; if (u1 <= u0) return;
      let near = null; const see = (P, w) => { const v = nearest(P, u0, u1, U, V); if (v == null) return; const g = v - v0; if (g >= JOINED && (!near || g < near.mm)) near = Object.assign({ mm: g }, w); };
      mods.forEach(q => { if (q !== m && low(q)) see(q.foot, { b: q.name, k: "w" + q.wall + (q.off > 500 ? "i" : "") }); });
      dec.forEach(d => { if (FIXED.indexOf(d.t) >= 0 && low(d)) see(d.foot, { d: d.t, k: "d" + d.t }); });
      frames.forEach(f => see([f.a, f.b], { wall: f.i + 1, k: "w" + f.i }));
      if (!near || near.mm >= min - 0.5) return;
      let reach = 0; m.swings.forEach(sw => { if (low(sw)) reach = Math.max(reach, Math.max.apply(null, sw.poly.map(q => q.x * V.x + q.y * V.y)) - v0); });
      /* un șir de corpuri dă o singură trecere, cea mai strâmtă */
      const k = ["w" + m.wall + (m.off > 500 ? "i" : ""), near.k].sort().join("|"), r = { a: m.name, mm: Math.round(near.mm), open: reach > 0 ? Math.max(0, Math.round(near.mm - reach)) : null };
      ["b", "d", "wall"].forEach(x => { if (near[x] != null) r[x] = near[x]; });
      if (!best[k] || r.mm < best[k].mm) best[k] = r;
    });
    return { hits: hits, pass: Object.keys(best).map(k => best[k]).sort((a, b) => a.mm - b.mm), both: both };
  }

  const K = ["clearTitle", "clearHint",   /* nu clTitle/clHint: acelea sunt ale foii de închidere (D-317) */ "clHits", "clPass", "clPassRow", "clPassOpen", "clWall", "clBoth", "clBothRow", "clOk", "clNote", "clMin", "clShow", "cl3d", "clLeaf", "clAsk"];
  const T = {
    ro: ["Se deschide tot?", "Cu ușile și sertarele deschise complet, în camera din Releveu.", "Se lovesc", "Treceri înguste", "Între {a} și {b} rămân {mm} mm.", "Cu {a} deschis: {mm} mm.", "peretele {n}", "Nu se deschid în același timp", "{a} și {b}", "Totul se deschide, iar trecerile sunt suficiente.", "Orientativ. Sertarele sunt socotite cu ieșire completă, decorul la mărimea lui aproximativă. Mânerele și tavanul nu sunt verificate.", "Trecere minimă (mm)", "Arată pe plan", "Vezi deschis în 3D", "{a}: canatul deschis se lovește de {b}", "Neverificate, fără deschidere aleasă în Releveu: {list}"],
    it: ["Si apre tutto?", "Con ante e cassetti completamente aperti, nella stanza del Rilievo.", "Si urtano", "Passaggi stretti", "Tra {a} e {b} restano {mm} mm.", "Con {a} aperto: {mm} mm.", "la parete {n}", "Non si aprono insieme", "{a} e {b}", "Si apre tutto e i passaggi sono sufficienti.", "Indicativo. I cassetti sono considerati a estrazione totale, gli oggetti di arredo alla loro misura approssimativa. Maniglie e soffitto non sono controllati.", "Passaggio minimo (mm)", "Mostra in pianta", "Vedi aperto in 3D", "{a}: l’anta aperta urta {b}", "Non controllate, senza apertura scelta nel Rilievo: {list}"],
    en: ["Does it all open?", "With doors and drawers fully open, in the room from Survey.", "They collide", "Narrow passages", "{mm} mm left between {a} and {b}.", "With {a} open: {mm} mm.", "wall {n}", "Cannot be open at the same time", "{a} and {b}", "Everything opens and the passages are wide enough.", "For guidance only. Drawers are taken as fully extending, decor objects at their approximate size. Handles and the ceiling are not checked.", "Minimum passage (mm)", "Show on plan", "See it open in 3D", "{a}: the open leaf hits {b}", "Not checked, no opening chosen in Survey: {list}"],
    fr: ["Tout s’ouvre ?", "Portes et tiroirs entièrement ouverts, dans la pièce du Relevé.", "Ils se heurtent", "Passages étroits", "Il reste {mm} mm entre {a} et {b}.", "Avec {a} ouvert : {mm} mm.", "le mur {n}", "Ne s’ouvrent pas en même temps", "{a} et {b}", "Tout s’ouvre et les passages sont suffisants.", "À titre indicatif. Les tiroirs sont comptés en sortie totale, les objets de décor à leur taille approximative. Les poignées et le plafond ne sont pas vérifiés.", "Passage minimal (mm)", "Montrer sur le plan", "Voir ouvert en 3D", "{a} : le vantail ouvert heurte {b}", "Non vérifiées, sans ouverture choisie dans le Relevé : {list}"],
    de: ["Geht alles auf?", "Mit ganz geöffneten Türen und Schubladen, im Raum aus dem Aufmaß.", "Stoßen zusammen", "Enge Durchgänge", "Zwischen {a} und {b} bleiben {mm} mm.", "Mit {a} geöffnet: {mm} mm.", "Wand {n}", "Nicht gleichzeitig zu öffnen", "{a} und {b}", "Alles lässt sich öffnen, und die Durchgänge sind breit genug.", "Nur zur Orientierung. Schubladen gelten als Vollauszug, Dekoobjekte haben ihre ungefähre Größe. Griffe und Decke werden nicht geprüft.", "Mindestdurchgang (mm)", "Im Plan zeigen", "Geöffnet in 3D ansehen", "{a}: Der offene Flügel stößt an {b}", "Nicht geprüft, keine Öffnung im Aufmaß gewählt: {list}"],
    pl: ["Czy wszystko się otwiera?", "Z całkowicie otwartymi drzwiami i szufladami, w pokoju z Pomiaru.", "Zderzają się", "Wąskie przejścia", "Między {a} a {b} zostaje {mm} mm.", "Po otwarciu {a}: {mm} mm.", "ściana {n}", "Nie otworzą się jednocześnie", "{a} i {b}", "Wszystko się otwiera, a przejścia są wystarczające.", "Orientacyjnie. Szuflady liczone są z pełnym wysuwem, dekoracje w przybliżonym rozmiarze. Uchwyty i sufit nie są sprawdzane.", "Minimalne przejście (mm)", "Pokaż na planie", "Zobacz otwarte w 3D", "{a}: otwarte skrzydło uderza w: {b}", "Niesprawdzone, bez wybranego otwierania w Pomiarze: {list}"],
    es: ["¿Se abre todo?", "Con puertas y cajones abiertos del todo, en la habitación de Medición.", "Chocan", "Pasos estrechos", "Entre {a} y {b} quedan {mm} mm.", "Con {a} abierto: {mm} mm.", "la pared {n}", "No se abren a la vez", "{a} y {b}", "Todo se abre y los pasos son suficientes.", "Orientativo. Los cajones se cuentan con extracción total y los objetos de decoración con su tamaño aproximado. Los tiradores y el techo no se comprueban.", "Paso mínimo (mm)", "Mostrar en el plano", "Ver abierto en 3D", "{a}: la hoja abierta choca con {b}", "Sin comprobar, sin apertura elegida en Medición: {list}"]
  };
  const I18N = {}; Object.keys(T).forEach(l => { I18N[l] = {}; K.forEach((k, i) => { I18N[l][k] = T[l][i]; }); });
  const API = { PASS_DEF, SOFT, FIXED, I18N, passMin, hit, decorBox, check };
  root.EBClear = API;
  if (typeof module !== "undefined" && module.exports) module.exports = API;
})(typeof globalThis !== "undefined" ? globalThis : this);
