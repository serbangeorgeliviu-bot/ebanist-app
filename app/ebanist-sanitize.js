/* =====================================================================
   Ebanist — igienizarea datelor care intră din afară (D-236)
   ---------------------------------------------------------------------
   Un proiect poate veni dintr-un fișier JSON primit de la altcineva, dintr-un
   backup, de pe server (proiect partajat, unde un editor scrie în JSON-ul
   tău) sau dintr-o setare sincronizată. Aplicația are sute de locuri care
   scriu cote și nume în HTML (`innerHTML`); cele mai multe trec prin `esc()`,
   dar o cotă care vine ca text, un nume de perete sau un `sig` de ofertă nu
   trebuie să ajungă niciodată acolo ca marcaj.

   Două straturi, ambele AICI, la graniță (nu în fiecare loc de randare):
     1. `scrub`   — curăță orice structură JSON: taie cheile de poluare a
        prototipului, limitează adâncimea și dimensiunea și NEUTRALIZEAZĂ
        șirurile care arată a marcaj sau a ieșire dintr-un atribut
        (`<`, `>`, ghilimele → semne tipografice echivalente). Un text obișnuit
        nu se atinge: „Ø<10” rămâne, „<img onerror=…>” devine inofensiv.
     2. `project` / `settings` — tipuri sigure pentru câmpurile care se scriu
        direct în atribute sau în text de cotă: cotele sunt numere finite,
        imaginile sunt `data:image/(png|jpeg|webp|gif);base64,…` sau nimic.

   Ce NU face: nu recalculează nimic, nu rotunjește, nu schimbă geometria.
   O piesă fără cote valide se omite și se numără (`dropped`), niciodată
   „reparată” cu o cotă inventată. PURĂ: intră JSON, iese JSON.
   ===================================================================== */
(function (global) {
  "use strict";

  var MAX_DEPTH = 40;
  var MAX_NODES = 2000000;           // un backup plin de poze are mult sub asta
  var MAX_STR = 12 * 1024 * 1024;    // poze în base64: câțiva MB
  var BAD_KEYS = { "__proto__": 1, "constructor": 1, "prototype": 1 };

  /* Un șir „arată a atac” dacă poate deschide un tag (`<` urmat direct de o literă, `!`, `/` sau `?`:
     „a < b” și „Ø<10” nu sunt tag-uri), poate ieși dintr-un atribut cu ghilimele ca să pună un atribut
     care face ceva (`on…=`, `style=`, `src=`, `href=`…) sau poartă o schemă executabilă. La o potrivire
     se schimbă doar câteva caractere speciale în cele tipografice echivalente. */
  var SUSPECT = /<[a-z!/?]|["'`][\s/]*(?:on[a-z]+|style|srcdoc|src|href|xlink:href|formaction|action|autofocus)\s*=|(?:java|vb)script\s*:|data\s*:\s*text\/html/i;
  var MAP = { "<": "\uFF1C", ">": "\uFF1E", "\"": "\u201D", "'": "\u2019", "`": "\u00B4" };

  function neutral(s) {
    if (typeof s !== "string" || s.length > MAX_STR) return s;
    if (s.length > 4096 && /^data:image\//.test(s)) return s;     // poze: nu conțin niciodată caractere de marcaj
    if (!SUSPECT.test(s)) return s;
    return s.replace(/[<>"'`]/g, function (c) { return MAP[c]; })
            .replace(/(java|vb)script\s*:/ig, function (m) { return m.replace(/:\s*$/, "\uFF1A"); })
            .replace(/data\s*:\s*text\/html/ig, "data\uFF1Atext/html");
  }

  /* cloneză adânc, fără chei periculoase, cu șirurile neutralizate */
  function scrub(v, st, depth) {
    st = st || { n: 0 }; depth = depth || 0;
    if (v === null || typeof v === "boolean") return v;
    if (typeof v === "number") return isFinite(v) ? v : null;
    if (typeof v === "string") return neutral(v);
    if (typeof v !== "object" || depth > MAX_DEPTH || ++st.n > MAX_NODES) return undefined;
    var out, i;
    if (Array.isArray(v)) {
      out = [];
      for (i = 0; i < v.length; i++) { var a = scrub(v[i], st, depth + 1); out.push(a === undefined ? null : a); }
      return out;
    }
    out = {};
    for (var k in v) {
      if (!Object.prototype.hasOwnProperty.call(v, k) || BAD_KEYS[k]) continue;
      var x = scrub(v[k], st, depth + 1);
      if (x !== undefined) out[neutral(k)] = x;
    }
    return out;
  }

  var IMG = /^data:image\/(?:png|jpe?g|webp|gif);base64,[A-Za-z0-9+/]+={0,2}$/;
  /* o poză e fie un data URL de imagine rasterizată, fie nimic: nici SVG, nici http, nici javascript: */
  function dataImage(s) { return typeof s === "string" && s.length < MAX_STR && IMG.test(s) ? s : ""; }
  function finite(v) { var n = typeof v === "number" ? v : (typeof v === "string" && v.trim() !== "" ? +v : NaN); return isFinite(n) ? n : null; }
  function text(v) { return v == null ? "" : typeof v === "string" ? v : (typeof v === "number" || typeof v === "boolean") ? String(v) : ""; }
  function isObj(v) { return v && typeof v === "object" && !Array.isArray(v); }

  /* câmpuri numerice ale unui rând de distintă; lung/larg/pz sunt obligatorii */
  var PIECE_REQ = ["lung", "larg", "pz"];
  var PIECE_NUM = ["sp", "angL", "angR", "xc", "n"];
  var PIECE_TXT = ["modulo", "elemento", "bordo", "materiale", "mat", "joint", "role", "wing", "name"];
  /* cotele unui releveu (Rilievo): scrise direct în câmpuri `value="…"` */
  var SURVEY_NUM = ["len", "angle", "bow", "fromCorner", "fromFloor", "w", "h", "d", "a", "b", "lv", "lw"];

  function piece(x) {
    if (!isObj(x)) return null;
    var o = x, i, k;
    for (i = 0; i < PIECE_REQ.length; i++) {
      k = PIECE_REQ[i]; var n = finite(o[k]);
      if (n == null) return null;
      o[k] = n;
    }
    for (i = 0; i < PIECE_NUM.length; i++) { k = PIECE_NUM[i]; if (o[k] != null) { var m = finite(o[k]); if (m == null) delete o[k]; else o[k] = m; } }   // null rămâne null: rândurile de accesoriu n-au grosime
    for (i = 0; i < PIECE_TXT.length; i++) { k = PIECE_TXT[i]; if (o[k] != null) o[k] = text(o[k]); }
    if (o.id != null) o.id = text(o.id);
    return o;
  }

  /* în releveu, orice cheie numerică cunoscută trebuie să fie număr sau null, oriunde ar sta în arbore */
  function surveyNums(v, depth) {
    if (depth > 12 || !v || typeof v !== "object") return;
    if (Array.isArray(v)) { v.forEach(function (e) { surveyNums(e, depth + 1); }); return; }
    Object.keys(v).forEach(function (k) {
      var e = v[k];
      if (SURVEY_NUM.indexOf(k) >= 0 && (typeof e === "string" || typeof e === "number")) v[k] = finite(e);
      else if (k === "heights" && Array.isArray(e)) v[k] = e.map(finite);
      else if (e && typeof e === "object") surveyNums(e, depth + 1);
    });
  }

  function offer(o) {
    if (!isObj(o)) return null;
    ["net", "vat", "total", "iva"].forEach(function (k) { if (k in o) { var n = finite(o[k]); o[k] = n == null ? 0 : n; } });
    if ("sig" in o) o.sig = dataImage(o.sig);
    ["client", "date"].forEach(function (k) { if (k in o) o[k] = text(o[k]); });
    if (Array.isArray(o.mods)) o.mods = o.mods.filter(isObj).map(function (m) {
      if ("price" in m) { var pr = finite(m.price); m.price = pr == null ? 0 : pr; }
      ["name", "dims", "type", "body", "front"].forEach(function (k) { if (k in m) m[k] = text(m[k]); });
      ["hw", "extras"].forEach(function (k) { if (Array.isArray(m[k])) m[k] = m[k].map(text); });
      return m;
    });
    return o;
  }

  /* D-340: forma unui proiect (fișier de la altcineva, server, memorie stricată). O listă care nu e listă sau un obiect care nu e obiect
     lăsa ecrane moarte («.map is not a function»), iar un număr uriaș de rafturi sau de bucăți îngheța pagina. Ce are forma bună rămâne neatins. */
  var SHAPE_LIST = ["defects", "grainSets", "worktops", "offers", "decor"], SHAPE_OBJ = ["survey", "saw", "cutDays", "site", "work", "look", "bedAt"];
  var CFG_LIST = ["partitions", "fronts", "appliances", "drawerBlocks", "cutouts", "customCuts", "pockets", "ledRuns", "shelfAt", "wineShelfAt", "slatAt", "backCols", "backCutouts", "backRails", "fillers"];
  var CFG_OBJ = ["mitre", "mat", "hwSel", "splash", "wfMitre", "wf", "depthProfile"];
  var CFG_COUNT = ["tram", "shelves", "drawers", "doors", "openDr", "deskPedDr", "bedBoxN", "rfRows", "wineCols", "wineRows", "hooks", "hngN", "contPz"];
  var SURVEY_LIST = ["walls", "obstacles", "photos", "heights"];
  var COUNT_MAX = 60, MM_MAX = 20000, QTY_MAX = 9999;
  function keepList(o, k, any) { if (!(k in o)) return; if (!Array.isArray(o[k])) delete o[k]; else if (!any && !o[k].every(isObj)) o[k] = o[k].filter(isObj); }
  function keepObj(o, k) { if (k in o && !isObj(o[k])) delete o[k]; }
  function shape(p) {
    if (!isObj(p)) return p;
    SHAPE_LIST.forEach(function (k) { keepList(p, k); });
    SHAPE_OBJ.forEach(function (k) { keepObj(p, k); });
    ["configs", "layout"].forEach(function (k) {
      if (!(k in p)) return;
      if (!isObj(p[k])) { p[k] = {}; return; }
      Object.keys(p[k]).forEach(function (n) { if (!isObj(p[k][n])) delete p[k][n]; });
    });
    Object.keys(p.configs || {}).forEach(function (n) {
      var c = p.configs[n];
      CFG_LIST.forEach(function (k) { if (k in c && c[k] != null && !Array.isArray(c[k]) && !isObj(c[k])) delete c[k]; });
      CFG_OBJ.forEach(function (k) { if (k in c && c[k] != null && typeof c[k] !== "object") delete c[k]; });
      Object.keys(c).forEach(function (k) {
        if (typeof c[k] !== "number") return;
        if (CFG_COUNT.indexOf(k) >= 0) { if (c[k] > COUNT_MAX) c[k] = COUNT_MAX; }
        else if (Math.abs(c[k]) > MM_MAX) c[k] = c[k] < 0 ? -MM_MAX : MM_MAX;
      });
    });
    if (isObj(p.survey)) SURVEY_LIST.forEach(function (k) {
      var must = k === "walls" || k === "obstacles";
      if (k in p.survey) keepList(p.survey, k, !must);
      if (must && !p.survey[k]) p.survey[k] = [];
    });
    (Array.isArray(p.pieces) ? p.pieces : []).forEach(function (x) { if (x && x.pz > QTY_MAX) x.pz = QTY_MAX; });
    return p;
  }

  /* Un proiect. `null` = nu e un proiect. `dropped` = câte rânduri de distintă n-aveau cote valide. */
  function project(p) {
    var c = scrub(p);
    if (!isObj(c) || !Array.isArray(c.pieces)) return { value: null, dropped: 0 };
    shape(c);
    var before = c.pieces.length;
    c.pieces = c.pieces.map(piece).filter(Boolean);
    ["id", "name", "client", "date", "deadline", "phone", "notes", "address"].forEach(function (k) { if (k in c) c[k] = text(c[k]); });
    if (c.hours != null) { var h = finite(c.hours); if (h == null) delete c.hours; else c.hours = h; }
    /* D-304: orele lucrate pe etapă: etape cunoscute, minute și zile valide */
    if ("work" in c) { var wk = global.EBHours ? global.EBHours.norm(c.work) : (isObj(c.work) ? c.work : null); if (wk) c.work = wk; else delete c.work; }
    /* D-266: colecție/folder (organizare): id simplu + nume text, altfel se scot; un folder fără colecție nu există */
    var cid = function (v) { return typeof v === "string" && /^[A-Za-z0-9_-]{1,64}$/.test(v); };
    if (!isObj(c.coll) || !cid(c.coll.id) || !text(c.coll.name).trim()) { delete c.coll; delete c.folder; }
    else {
      c.coll = { id: c.coll.id, name: text(c.coll.name).trim().slice(0, 80) };
      if (isObj(c.folder) && cid(c.folder.id) && text(c.folder.name).trim()) { var fo = finite(c.folder.ord); c.folder = { id: c.folder.id, name: text(c.folder.name).trim().slice(0, 80), ord: fo == null ? 1e6 : fo }; }
      else delete c.folder;
    }
    /* D-269: decorul și ambientul camerei (numai desen): tipuri sigure, limite, ce nu se cunoaște se scoate */
    var DK = global.EBDecor;
    if ("decor" in c) { if (DK) { c.decor = DK.sanitize(c.decor); if (!c.decor.length) delete c.decor; } else if (!Array.isArray(c.decor)) delete c.decor; }
    if ("bedAt" in c) { var ba = DK && c.decor ? DK.sanitizeBeds(c.bedAt) : null; if (ba) c.bedAt = ba; else delete c.bedAt; }
    if ("look" in c) { var lk = DK ? DK.sanitizeLook(c.look) : (isObj(c.look) ? c.look : null); if (lk) c.look = lk; else delete c.look; }
    if (Array.isArray(c.offers)) c.offers = c.offers.map(offer).filter(Boolean);
    if (c.survey && typeof c.survey === "object") surveyNums(c.survey, 0);
    if (isObj(c.svPhotos)) {
      var ph = {}; Object.keys(c.svPhotos).forEach(function (k) { var u = dataImage(c.svPhotos[k]); if (u) ph[k] = u; });
      c.svPhotos = ph;
    }
    return { value: c, dropped: before - c.pieces.length };
  }

  /* Setările: sigla și pozele articolelor proprii sunt imagini sau nimic; prețurile și cotele articolelor proprii, numere. */
  function settings(s) {
    var c = scrub(s);
    if (!isObj(c)) return {};
    if ("logo" in c) c.logo = dataImage(c.logo);
    if (isObj(c.photos)) Object.keys(c.photos).forEach(function (kind) {
      if (!isObj(c.photos[kind])) { delete c.photos[kind]; return; }
      Object.keys(c.photos[kind]).forEach(function (id) { var u = dataImage(c.photos[kind][id]); if (u) c.photos[kind][id] = u; else delete c.photos[kind][id]; });
    });
    ["hwAdd", "matAdd"].forEach(function (k) {
      if (!Array.isArray(c[k])) return;
      c[k] = c[k].filter(isObj).map(function (m) {
        if ("img" in m) m.img = dataImage(m.img);
        ["price", "th", "pw", "ph", "spessore", "prezzo_mq", "dens"].forEach(function (f) { if (f in m && m[f] != null) { var n = finite(m[f]); m[f] = n; } });
        if ("id" in m) m.id = text(m.id);
        return m;
      });
    });
    return c;
  }

  /* D-339: o setare numerică stricată (null = un NaN trecut prin JSON, text, negativ) bloca «Documente»; revine la valoarea implicită. `def` = setările implicite. */
  function settingsNums(s, def) {
    Object.keys(def).forEach(function (k) {
      if (typeof def[k] !== "number") return;
      var v = s[k], n = finite(typeof v === "string" ? v.trim().replace(",", ".") : v);
      s[k] = n == null || n < 0 || (n === 0 && (k === "panelL" || k === "panelW")) ? def[k] : n;
    });
    return s;
  }

  /* un backup întreg: { state:{projects,settings,stock}, photos } */
  function backup(o) {
    if (!isObj(o) || !isObj(o.state) || !Array.isArray(o.state.projects)) return null;
    var dropped = 0, projects = [];
    o.state.projects.forEach(function (p) { var r = project(p); if (r.value) { projects.push(r.value); dropped += r.dropped; } else dropped++; });
    var out = Object.assign({}, o, { state: Object.assign({}, o.state, { projects: projects, settings: settings(o.state.settings || {}) }) });
    if (Array.isArray(o.state.stock)) out.state.stock = scrub(o.state.stock);
    if (isObj(o.photos)) {
      out.photos = {}; Object.keys(o.photos).forEach(function (k) { var u = dataImage(o.photos[k]); if (u) out.photos[k] = u; });
    }
    return { value: out, dropped: dropped };
  }

  var EBSanitize = { scrub: scrub, neutral: neutral, dataImage: dataImage, project: project, settings: settings, settingsNums: settingsNums, shape: shape, backup: backup, finite: finite };
  global.EBSanitize = EBSanitize;
  if (typeof module !== "undefined" && module.exports) module.exports = EBSanitize;
})(typeof window !== "undefined" ? window : globalThis);
