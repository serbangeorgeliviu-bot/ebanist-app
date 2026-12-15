/* =====================================================================
   Ebanist — fișiere de proiect `.ebanist`, autosalvare, adaptor EBFiles (E1, D-223)
   ---------------------------------------------------------------------
   Parte pură, fără DOM la încărcare (testabilă în node). Nu e încă legată de
   interfață: modulul dă formatul, numele sigure, autosalvarea cu debounce și
   trei variante de acces la disc (Tauri, File System Access API, descărcare).

   1. build()/parse() — antet `{format:"ebanist-project", schema, app, savedAt,
      geomVersion, id}` + `project` (obiectul `p` de azi, neschimbat). parse()
      primește și exportul JSON vechi (un `p` gol de antet) și refuză, cu cod,
      backup-ul complet, un fișier dintr-o schemă mai nouă sau un JSON străin.
   2. safeName() — nume de fișier sigure pe Windows/macOS (caractere interzise,
      nume rezervate, `desktop.ini`, `.lock`, `~$…`).
   3. createAutosaver() — scrierea e pusă în coadă cu debounce; niciodată două
      scrieri deodată; o modificare în timpul scrierii declanșează încă una; o
      eroare lasă proiectul „murdar” și se reîncearcă la următoarea atingere.
   4. EBFiles.make(env) — alege backend-ul: `tauri` (comenzile `pick_open`,
      `pick_save`, `read_text`, `write_atomic` din shell), `fsa` (showOpenFilePicker
      / showSaveFilePicker) sau `download` (rezerva de azi, fără „Salvează”).
   ===================================================================== */
(function (global) {
  "use strict";

  var FORMAT = "ebanist-project";
  var SCHEMA = 1;
  var EXT = ".ebanist";

  function build(project, meta) {
    meta = meta || {};
    var header = {
      format: FORMAT,
      schema: SCHEMA,
      app: meta.appVer || null,
      savedAt: meta.savedAt || new Date().toISOString(),
      geomVersion: project && project.geomVersion != null ? project.geomVersion : null,
      id: project && project.id != null ? project.id : null
    };
    return JSON.stringify({ format: header.format, schema: header.schema, app: header.app, savedAt: header.savedAt,
      geomVersion: header.geomVersion, id: header.id, project: project }, null, 1);
  }

  function fail(code) { return { ok: false, code: code }; }

  function parse(text) {
    if (typeof text !== "string" || !text.trim()) return fail("empty");
    var o;
    try { o = JSON.parse(text.charCodeAt(0) === 0xFEFF ? text.slice(1) : text); } catch (e) { return fail("json"); }
    if (!o || typeof o !== "object" || Array.isArray(o)) return fail("unknown");
    if (o.ebanist_backup) return fail("backup");
    if (o.format === FORMAT) {
      if (typeof o.schema !== "number" || o.schema > SCHEMA) return fail("newer");
      if (!o.project || !Array.isArray(o.project.pieces) || !o.project.name) return fail("unknown");
      return { ok: true, legacy: false, project: o.project,
        header: { format: o.format, schema: o.schema, app: o.app || null, savedAt: o.savedAt || null,
                  geomVersion: o.geomVersion == null ? null : o.geomVersion, id: o.id == null ? null : o.id } };
    }
    if (Array.isArray(o.pieces) && o.name) return { ok: true, legacy: true, project: o, header: null };
    return fail("unknown");
  }

  var RESERVED = /^(con|prn|aux|nul|com[1-9]|lpt[1-9])$/i;
  function safeName(name, ext) {
    ext = ext == null ? EXT : ext;
    var s = String(name == null ? "" : name)
      .replace(/[\u0000-\u001f<>:"\/\\|?*]/g, " ")
      .replace(/\s+/g, " ").replace(/^[\s.]+|[\s.]+$/g, "");
    s = s.replace(/^~\$/, "");
    if (s.length > 120) s = s.slice(0, 120).replace(/[\s.]+$/, "");
    var low = s.toLowerCase();
    if (!s || RESERVED.test(s) || low === "desktop.ini" || low === "thumbs.db" || /\.lock$/.test(low)) s = "proiect" + (s && !RESERVED.test(s) ? "-" + s.replace(/\./g, "") : "");
    return s + ext;
  }

  /* amprentă ieftină a textului fișierului (FNV-1a pe unități UTF-16 + lungime): pentru a vedea dacă s-a schimbat pe disc, nu criptografic */
  function hashText(text) {
    var t = String(text == null ? "" : text), h = 0x811c9dc5;
    for (var i = 0; i < t.length; i++) { h ^= t.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; }
    return h.toString(16) + ":" + t.length;
  }
  /* fișierul nu mai există (șters/mutat): se recreează la scriere, nu e conflict */
  function isMissing(err) {
    var m = String(err && (err.name || "") + " " + (err && err.message || err || ""));
    return /NotFoundError|ENOENT|No such file|not found|os error 2\b|nu a fost g[ăa]sit/i.test(m);
  }
  /* citește fișierul și îl compară cu amprenta știută: { changed:false } | { changed:true, hash, text } | { missing:true }.
     Fără amprentă știută (hash == null) nu se poate judeca: nu se blochează. Eroarea de citire (alta decât „lipsește”) se propagă. */
  function verifyDisk(read, expected) {
    if (expected == null) return Promise.resolve({ changed: false, unknown: true });
    return Promise.resolve().then(read).then(function (text) {
      var h = hashText(text);
      return h === expected ? { changed: false, hash: h } : { changed: true, hash: h, text: text };
    }, function (err) { if (isMissing(err)) return { changed: false, missing: true }; throw err; });
  }

  function createAutosaver(opts) {
    var write = opts.write;
    var delay = opts.delay == null ? 2000 : opts.delay;
    var st = opts.setTimeout || setTimeout, ct = opts.clearTimeout || clearTimeout;
    var onState = opts.onState || function () {};
    var timer = null, getText = null, dirty = false, writing = null, state = "idle", lastError = null;

    function set(s) { state = s; onState(s, lastError); }

    function run() {
      timer = null;
      if (writing) return writing;
      if (!dirty || !getText) { return Promise.resolve(); }
      dirty = false;
      set("saving");
      /* getText poate întoarce text, o promisiune de text sau null (= nimic de scris) */
      writing = Promise.resolve().then(getText).then(function (text) {
        if (text == null) return;
        return write(text);
      }).then(function () {
        lastError = null;
      }, function (e) {
        dirty = true; lastError = e;
      }).then(function () {
        writing = null;
        if (lastError) { set("error"); return; }
        if (dirty) { return run(); }
        set("saved");
      });
      return writing;
    }

    return {
      touch: function (fn) {
        getText = fn; dirty = true;
        if (timer) ct(timer);
        timer = st(run, delay);
        if (state !== "saving") set("pending");
      },
      flush: function () {
        if (timer) { ct(timer); timer = null; }
        return run().then(function () { return writing; });
      },
      cancel: function () { if (timer) { ct(timer); timer = null; } dirty = false; },
      get state() { return state; },
      get error() { return lastError; }
    };
  }

  function make(env) {
    env = env || {};
    var T = env.tauri;                       // window.__TAURI__ (cu withGlobalTauri)
    var inv = T && T.core && T.core.invoke ? T.core.invoke.bind(T.core) : null;
    var win = env.window || null;

    var kind = inv ? "tauri" : (win && typeof win.showSaveFilePicker === "function" && typeof win.showOpenFilePicker === "function") ? "fsa" : "download";

    var api = { kind: kind, canSaveInPlace: kind !== "download" };

    if (kind === "tauri") {
      api.openProject = function () {
        return inv("pick_open").then(function (r) { return r ? { text: r.text, handle: { path: r.path }, name: r.path } : null; });
      };
      api.saveAs = function (suggested, text) {
        return inv("pick_save", { suggested: safeName(suggested) }).then(function (path) {
          if (!path) return null;
          return inv("write_atomic", { path: path, contents: text, keepBak: true }).then(function () { return { path: path }; });
        });
      };
      api.save = function (handle, text) {
        return inv("write_atomic", { path: handle.path, contents: text, keepBak: true }).then(function () { return handle; });
      };
      /* o cale dată de sistemul de operare (dublu-clic): shell-ul a acordat-o deja */
      api.read = function (handle) { return inv("read_text", { path: handle.path }); };
      api.readPath = function (path) {
        return inv("read_text", { path: path }).then(function (text) { return { text: text, handle: { path: path }, name: path }; });
      };
    } else if (kind === "fsa") {
      var types = [{ description: "Proiect Ebanist", accept: { "application/json": [EXT, ".json"] } }];
      api.openProject = function () {
        return win.showOpenFilePicker({ types: types, multiple: false }).then(function (hs) {
          var h = hs[0];
          return h.getFile().then(function (f) { return f.text(); }).then(function (text) { return { text: text, handle: h, name: h.name }; });
        }, function (e) { if (e && e.name === "AbortError") return null; throw e; });
      };
      var put = function (h, text) {
        return h.createWritable().then(function (w) { return w.write(text).then(function () { return w.close(); }); }).then(function () { return h; });
      };
      api.saveAs = function (suggested, text) {
        return win.showSaveFilePicker({ suggestedName: safeName(suggested), types: types }).then(function (h) { return put(h, text); },
          function (e) { if (e && e.name === "AbortError") return null; throw e; });
      };
      api.save = put;
      api.read = function (h) { return h.getFile().then(function (f) { return f.text(); }); };
    } else {
      api.openProject = function () { return Promise.resolve(null); };   // importul existent (input file) rămâne
      api.saveAs = function (suggested, text) {
        if (env.download) env.download(safeName(suggested), text, "application/json");
        return Promise.resolve(null);
      };
      api.save = function () { return Promise.reject(new Error("fără acces la fișier")); };
      api.read = function () { return Promise.reject(new Error("fără acces la fișier")); };
    }
    return api;
  }

  var API = { FORMAT: FORMAT, SCHEMA: SCHEMA, EXT: EXT, build: build, parse: parse, safeName: safeName, hashText: hashText, isMissing: isMissing, verifyDisk: verifyDisk, createAutosaver: createAutosaver };
  var EBFiles = { make: make };
  global.EBProjectFile = API; global.EBFiles = EBFiles;
})(typeof window !== "undefined" ? window : globalThis);
