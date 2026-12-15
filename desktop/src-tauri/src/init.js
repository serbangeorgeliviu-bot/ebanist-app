/* Spike E0 — rulează înaintea paginii, în fiecare încărcare. Nu face parte din app/.
   1) /api/… -> https://ebanist.com/api/… (în shell originea e http://tauri.localhost, fără funcții Netlify).
      CORS-ul funcțiilor pentru această origine e de verificat (constatare, nu soluție finală).
   2) Panou de probe E0 (Ctrl+Shift+E) pentru criteriile din Arhitectura §8. */
(function () {
  "use strict";
  var T = window.__TAURI__ || {};
  var inv = T.core && T.core.invoke ? T.core.invoke.bind(T.core) : null;
  var errors = [];
  var report = { origin: location.origin, startedAt: new Date().toISOString(), checks: {} };

  var _f = window.fetch;
  window.fetch = function (u, o) {
    try {
      if (typeof u === "string" && u.indexOf("/api/") === 0) u = "https://ebanist.com" + u;
    } catch (e) {}
    return _f.call(this, u, o);
  };

  window.addEventListener("error", function (e) { errors.push((e.message || "eroare") + " @" + (e.filename || "") + ":" + (e.lineno || 0)); });
  window.addEventListener("unhandledrejection", function (e) { errors.push("promisiune respinsă: " + (e.reason && e.reason.message || e.reason)); });
  document.addEventListener("webglcontextlost", function () { errors.push("WEBGL CONTEXT LOST"); report.checks.webglContextLost = true; }, true);

  var logEl;
  function log(msg) {
    var line = new Date().toLocaleTimeString() + "  " + msg;
    if (logEl) { logEl.textContent = line + "\n" + logEl.textContent; }
    try { console.log("[E0] " + msg); } catch (e) {}
  }

  var fps = { frames: 0, t0: performance.now(), last: 0, min: 1e9 };
  function tick(t) {
    fps.frames++;
    if (t - fps.t0 >= 1000) {
      fps.last = Math.round(fps.frames * 1000 / (t - fps.t0));
      if (fps.last < fps.min) fps.min = fps.last;
      fps.frames = 0; fps.t0 = t;
      var el = document.getElementById("e0fps"); if (el) el.textContent = fps.last + " fps (min " + fps.min + ")";
    }
    requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);

  function sample(bytes) {
    var s = '{"format":"ebanist-spike","v":1,"pad":"';
    var pad = new Array(1025).join("x");
    var n = Math.max(0, Math.floor((bytes - s.length - 3) / 1024));
    var out = [s];
    for (var i = 0; i < n; i++) out.push(pad);
    out.push('"}');
    return out.join("");
  }

  async function swCount() {
    try { var r = await navigator.serviceWorker.getRegistrations(); return r.length; } catch (e) { return "n/a"; }
  }

  async function doOpen() {
    var t0 = performance.now();
    var r = await inv("pick_open");
    if (!r) return log("Open anulat");
    var obj = JSON.parse(r.text);
    report.checks.open = { path: r.path, bytes: r.text.length, ms: Math.round(performance.now() - t0), keys: Object.keys(obj).slice(0, 8) };
    log("Open OK: " + r.path + " (" + r.text.length + " B)");
  }

  async function doSave() {
    var raw = null;
    try { raw = localStorage.getItem("tagliapro"); } catch (e) {}
    var body = raw || sample(2048);
    var f = await inv("pick_save", { suggested: "spike.ebanist" });
    if (!f) return log("Save anulat");
    var n = await inv("write_atomic", { path: f, contents: body, keepBak: true });
    report.checks.save = { path: f, bytes: n, fromLocalStorage: !!raw };
    log("Save OK: " + f + " (" + n + " B" + (raw ? ", din tagliapro" : ", eșantion") + "). Salvează de 4 ori ca să vezi .bak1..3");
  }

  async function doBig() {
    var f = await inv("pick_save", { suggested: "spike-20mb.ebanist" });
    if (!f) return log("Test 20 MB anulat (alege un director OneDrive pentru criteriul 5)");
    var body = sample(20 * 1024 * 1024);
    var t0 = performance.now();
    var n = await inv("write_atomic", { path: f, contents: body, keepBak: true });
    var ms = Math.round(performance.now() - t0);
    var t1 = performance.now();
    var back = await inv("read_text", { path: f });
    report.checks.big20mb = { path: f, bytes: n, writeMs: ms, readMs: Math.round(performance.now() - t1), roundTripOk: back.length === body.length };
    log("20 MB: scriere " + ms + " ms, citire " + report.checks.big20mb.readMs + " ms, identic=" + report.checks.big20mb.roundTripOk);
  }

  async function doDenied() {
    var res = [];
    for (var i = 0; i < 2; i++) {
      var path = i ? "C:\\Windows\\win.ini" : "/etc/hosts";
      try { await inv("read_text", { path: path }); res.push(path + ": CITIT (GREȘIT)"); } catch (e) { res.push(path + ": refuzat (corect)"); }
    }
    report.checks.deniedPaths = res; log(res.join(" | "));
  }

  async function doUpdate() {
    var u = await T.updater.check();
    report.checks.update = u ? { available: true, version: u.version } : { available: false };
    if (!u) return log("Updater: nicio versiune nouă (sau endpoint-ul nu există încă)");
    log("Updater: găsit " + u.version + ", descarc…");
    await u.downloadAndInstall();
    log("Instalat. Repornesc.");
    await T.process.relaunch();
  }

  async function doInfo() {
    var gl = null;
    try { var c = document.createElement("canvas"); var g = c.getContext("webgl2") || c.getContext("webgl"); if (g) { var e = g.getExtension("WEBGL_debug_renderer_info"); gl = e ? g.getParameter(e.UNMASKED_RENDERER_WEBGL) : "webgl ok"; } } catch (e) {}
    report.checks.info = {
      origin: location.origin, ua: navigator.userAgent, serviceWorkerRegistrations: await swCount(),
      localStorageKeys: (function () { try { return Object.keys(localStorage).length; } catch (e) { return "n/a"; } })(),
      indexedDB: typeof indexedDB !== "undefined", webgl: gl, errors: errors.slice(0, 20), fps: fps.last, fpsMin: fps.min === 1e9 ? null : fps.min
    };
    log("Info: " + JSON.stringify(report.checks.info));
  }

  function btn(label, fn) {
    var b = document.createElement("button");
    b.textContent = label;
    b.style.cssText = "margin:2px;padding:4px 8px;font:12px system-ui;cursor:pointer";
    b.onclick = function () { Promise.resolve().then(fn).catch(function (e) { errors.push(String(e)); log("EROARE: " + (e && e.message || e)); }); };
    return b;
  }

  function mount() {
    if (document.getElementById("e0panel")) return;
    var p = document.createElement("div");
    p.id = "e0panel";
    p.style.cssText = "position:fixed;right:8px;bottom:8px;z-index:2147483647;width:340px;background:#111c;color:#fff;border:1px solid #888;border-radius:6px;padding:6px;font:11px/1.35 ui-monospace,monospace;display:none;backdrop-filter:blur(4px)";
    p.innerHTML = '<div style="display:flex;justify-content:space-between"><b>Spike E0</b><span id="e0fps"></span></div>';
    var row = document.createElement("div");
    [["Info", doInfo], ["Refuz", doDenied], ["Open", doOpen], ["Save", doSave], ["20 MB", doBig], ["Print", function () { window.print(); }], ["Update", doUpdate],
     ["Raport", function () { var t = JSON.stringify(report, null, 2); try { navigator.clipboard.writeText(t); log("Raport copiat în clipboard"); } catch (e) { log(t); } }]
    ].forEach(function (x) { row.appendChild(btn(x[0], x[1])); });
    p.appendChild(row);
    logEl = document.createElement("pre");
    logEl.style.cssText = "margin:4px 0 0;max-height:180px;overflow:auto;white-space:pre-wrap";
    p.appendChild(logEl);
    document.body.appendChild(p);
    document.addEventListener("keydown", function (e) {
      if (e.ctrlKey && e.shiftKey && (e.key === "E" || e.key === "e")) p.style.display = p.style.display === "none" ? "block" : "none";
    });
    if (T.event && T.event.listen) {
      T.event.listen("ebanist://open-files", function (ev) { report.checks.singleInstance = { files: ev.payload, at: new Date().toISOString() }; log("single-instance: " + JSON.stringify(ev.payload)); p.style.display = "block"; });
    }
    if (inv) inv("launch_args").then(function (a) { if (a && a.length) { report.checks.launchArgs = a; log("Pornit cu: " + JSON.stringify(a)); p.style.display = "block"; } });
    log("Ctrl+Shift+E ascunde/arată panoul. Origine: " + location.origin);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", mount); else mount();
})();
