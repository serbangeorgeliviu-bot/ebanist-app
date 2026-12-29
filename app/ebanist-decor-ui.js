/* =====================================================================
   Ebanist — Panoul «Decor și ambient» (D-269)
   ---------------------------------------------------------------------
   Panou fixat (nu foaie modală: vizorul 3D rămâne vizibil în timpul editării),
   deschis din «Camera în 3D» și din Constructor (mobila întreagă). Lucrează pe
   `p.decor` (obiecte) și `p.look` (ambient); logica stă în `EBDecor` (pur),
   aici e numai ecranul. Tot ce are nevoie de la aplicație intră prin `init(ctx)`:
     t, esc, proj, persist, toast,
     gl()            → vizorul 3D (GL3D) sau null: tragerea obiectelor cu degetul/mouse-ul (D-322)
     surfaces()      → suprafețele de ancorare (rafturi, blaturi, podea) în coordonatele camerei
     glDecor(l, s)   → desenează lista (fără refacerea modelului)
     glLook(look)    → aplică ambientul
     setRender(on)   → pornește/oprește stilul Render (și îl ține minte în proiect)
     renderOn()      → stilul curent
     shelf()         → { n: corpuri cu rafturi, on: câte au LED sub rafturi }
     setShelfLed(on) → pornește/oprește LED-ul sub rafturi pe corpurile cu rafturi
     fire()          → true dacă proiectul are un șemineu (se arată setarea flăcării)
   Pe telefon (≤ 640 px) panoul e o foaie jos, cu mâner: 3 trepte (închisă = numai antetul, la mijloc, mare); mânerul se trage sau se atinge, iar 3D-ul rămâne vizibil.
   ===================================================================== */
(function (global) {
  "use strict";
  var D = global.EBDecor, X = null, sel = [], hist = null, tab = "decor", step = 50, el = null, collapsed = false, styled = false, sheet = "mid", drag = null, mv = null;
  var SHEETS = ["min", "mid", "max"];
  function phone() { try { return !!(global.matchMedia && global.matchMedia("(max-width:640px)").matches); } catch (e) { return false; } }

  var CSS = "#decorPanel{position:fixed;z-index:60;right:12px;top:72px;width:344px;max-width:calc(100vw - 24px);max-height:calc(100vh - 96px);display:none;flex-direction:column;" +
    "background:var(--surface);color:var(--text);border:1px solid var(--line);border-radius:14px;box-shadow:var(--sh-3);font:13px/1.35 var(--font-body)}" +
    "#decorPanel.on{display:flex}" +
    "#decorPanel .dc-h{display:flex;align-items:center;gap:8px;padding:10px 12px;border-bottom:1px solid var(--line-soft);cursor:pointer}" +
    "#decorPanel .dc-h h3{margin:0;font:600 15px var(--font-disp);flex:1;letter-spacing:.2px}" +
    "#decorPanel .dc-x{border:0;background:none;color:var(--muted);font-size:18px;line-height:1;padding:4px 8px;cursor:pointer;border-radius:8px}" +
    "#decorPanel .dc-b{overflow:auto;padding:10px 12px 14px}" +
    "#decorPanel.min .dc-b{display:none}" +
    "#decorPanel .dc-sub{margin:0 0 8px;color:var(--muted);font-size:12px}#decorPanel .dc-drag{color:var(--text)}" +
    "#decorPanel .dc-seg{display:flex;gap:6px;margin:0 0 10px}" +
    "#decorPanel .dc-seg button{flex:1;padding:7px 8px;border:1px solid var(--line);background:var(--field);border-radius:10px;font:inherit;color:var(--text);cursor:pointer}" +
    "#decorPanel .dc-seg button.on,#decorPanel .dc-grid button.on{background:var(--red-soft);border-color:var(--red-line);color:var(--red)}" +
    "#decorPanel h4{margin:12px 0 6px;font:600 12px var(--font-body);color:var(--muted);text-transform:uppercase;letter-spacing:.5px}" +
    "#decorPanel .dc-grid{display:flex;flex-wrap:wrap;gap:6px}" +
    "#decorPanel .dc-grid button,#decorPanel .dc-act button{padding:6px 10px;border:1px solid var(--line);background:var(--field);border-radius:99px;font:inherit;color:var(--text);cursor:pointer}" +
    "#decorPanel .dc-grid button:disabled,#decorPanel .dc-act button:disabled{opacity:.4;cursor:default}" +
    "#decorPanel .dc-sw{display:flex;flex-wrap:wrap;gap:6px}" +
    "#decorPanel .dc-sw button{width:26px;height:26px;border-radius:50%;border:2px solid var(--line);padding:0;cursor:pointer}" +
    "#decorPanel .dc-sw button.on{border-color:var(--red);box-shadow:0 0 0 2px var(--red-soft)}" +
    "#decorPanel .dc-move{display:grid;grid-template-columns:repeat(3,1fr);gap:6px}" +
    "#decorPanel .dc-move button{padding:7px 4px;border:1px solid var(--line);background:var(--field);border-radius:10px;font:inherit;color:var(--text);cursor:pointer}" +
    "#decorPanel .dc-row{display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin:6px 0}" +
    "#decorPanel select,#decorPanel input[type=range]{font:inherit;color:var(--text);background:var(--field);border:1px solid var(--line);border-radius:8px;padding:5px 6px}" +
    "#decorPanel input[type=range]{padding:0;flex:1}" +
    "#decorPanel .dc-list button{display:flex;align-items:center;gap:6px}" +
    "#decorPanel .dc-dot{width:10px;height:10px;border-radius:50%;border:1px solid var(--ink-b);display:inline-block}" +
    "#decorPanel .dc-info{margin:6px 0 0;padding:0;list-style:none;color:var(--muted);font-size:12px}" +
    "#decorPanel .dc-grip{display:none}" +
    "@media (max-width:640px){#decorPanel{left:0;right:0;top:auto;bottom:0;width:auto;max-width:none;max-height:none;border-radius:18px 18px 0 0;border-width:1px 0 0;box-shadow:0 -8px 28px rgba(0,0,0,.3);transition:height .22s ease;touch-action:pan-y}" +
    "#decorPanel.sz-min{height:auto}#decorPanel.sz-mid{height:34vh}#decorPanel.sz-max{height:68vh}" +
    "#decorPanel.sz-min .dc-b{display:none}" +
    "#decorPanel .dc-h{position:relative;padding:18px 12px 8px;touch-action:none;user-select:none;-webkit-user-select:none}" +
    "#decorPanel .dc-grip{display:block;position:absolute;left:50%;top:4px;width:64px;height:20px;margin-left:-32px;background:none;border:0;padding:0;cursor:pointer}#decorPanel .dc-grip::after{content:\"\";position:absolute;left:10px;right:10px;top:7px;height:5px;border-radius:3px;background:var(--muted);opacity:.55}" +
    "#decorPanel .dc-b{flex:1;min-height:0;padding:8px 12px calc(12px + env(safe-area-inset-bottom))}" +
    "#decorPanel .dc-grid button,#decorPanel .dc-act button{padding:5px 9px}" +
    "#decorPanel .dc-x{padding:8px 12px}}";

  function T(k) { return X.t(k); }
  function nm(t) { return T("dcT_" + t); }
  function cn(c) { return D.palHex(c) ? T("dcC_" + c) : c; }
  function P() { return X.proj(); }
  function list() { var p = P(); return p && Array.isArray(p.decor) ? p.decor : []; }
  function look() { var p = P(); return (p && p.look) || null; }

  function commit(next, ids, keepSel) {
    var p = P(); if (!p) return;
    if (!hist) hist = D.makeHistory(30);
    hist.push(list());
    if (next.length) p.decor = next; else delete p.decor;
    if (!keepSel) sel = ids || sel;
    sel = sel.filter(function (id) { return next.some(function (it) { return it.id === id; }); });
    X.persist(); X.glDecor(next, sel); paint();
  }
  function sf() { try { return X.surfaces() || []; } catch (e) { return []; } }
  function commitLook(patch, keepPreset) {
    var p = P(); if (!p) return;
    var cur = Object.assign({}, p.look || D.defaultLook(), patch); if (!keepPreset) delete cur.preset;
    p.look = D.sanitizeLook(cur); X.persist(); X.glLook(p.look); paint();
  }

  /* ---------------------------------------------------------------- ecranul */
  function sw(cols, cur, attr, auto) {
    return '<div class="dc-sw">' + (auto ? '<button type="button" data-' + attr + '="" class="' + (cur ? "" : "on") + '" title="' + X.esc(T("lkAuto")) + '" aria-label="' + X.esc(T("lkAuto")) + '" style="background:linear-gradient(135deg,#fff 48%,#cfc8b8 50%)"></button>' : "") +
      cols.map(function (c) { var hex = typeof c === "string" ? c : c.hex, id = typeof c === "string" ? c : c.id, lab = typeof c === "string" ? c : T("dcC_" + c.id);
        return '<button type="button" data-' + attr + '="' + X.esc(id) + '" class="' + (String(cur || "").toLowerCase() === String(id).toLowerCase() ? "on" : "") + '" title="' + X.esc(lab) + '" aria-label="' + X.esc(lab) + '" style="background:' + hex + '"></button>'; }).join("") + "</div>";
  }
  function decorTab() {
    var L = list(), sh = "";
    var selItems = L.filter(function (it) { return sel.indexOf(it.id) >= 0; }), one = selItems[0];
    var h = '<p class="dc-sub">' + X.esc(T("dcSub")) + "</p>";
    if (L.length) h += '<p class="dc-sub dc-drag">' + X.esc(T("dcDrag")) + "</p>";
    h += "<h4>" + X.esc(T("dcAdd")) + '</h4><div class="dc-grid">' + D.TYPES.map(function (t) { return '<button type="button" data-add="' + t + '">' + X.esc(nm(t)) + "</button>"; }).join("") + "</div>";
    h += "<h4>" + X.esc(T("dcPlaced")) + " · " + X.esc(T("dcCount").replace("{n}", L.length)) + '</h4>';
    if (!L.length) h += '<p class="dc-sub">' + X.esc(T("dcNone")) + "</p>";
    else h += '<div class="dc-grid dc-list">' + L.map(function (it) {
      return '<button type="button" data-pick="' + it.id + '" class="' + (sel.indexOf(it.id) >= 0 ? "on" : "") + '"><span class="dc-dot" style="background:' + D.hexOf(it.c) + '"></span>' + X.esc(nm(it.t)) + (it.g ? ' <small>· ' + X.esc(T("dcGrouped")) + "</small>" : "") + "</button>"; }).join("") + "</div>";
    if (selItems.length) {
      h += "<h4>" + X.esc(T("dcSelected")) + " · " + X.esc(selItems.length > 1 ? T("dcCount").replace("{n}", selItems.length) : nm(one.t)) + "</h4>";
      h += '<div class="dc-row"><b>' + X.esc(T("dcColor")) + "</b></div>" + sw(D.PALETTE, one.c, "col", false);
      h += '<div class="dc-row"><b>' + X.esc(T("dcOn")) + '</b><span class="dc-grid">' + D.ON.map(function (o) {
        return '<button type="button" data-on="' + o + '" class="' + (one.on === o ? "on" : "") + '">' + X.esc(T(o === "floor" ? "dcOnFloor" : o === "shelf" ? "dcOnShelf" : "dcOnTop")) + "</button>"; }).join("") + "</span></div>";
      h += '<div class="dc-row"><label for="dcStep"><b>' + X.esc(T("dcStep")) + '</b></label><select id="dcStep">' + D.STEPS.map(function (s) { return '<option value="' + s + '"' + (s === step ? " selected" : "") + ">" + s + "</option>"; }).join("") + "</select></div>";
      h += '<div class="dc-move">' +
        '<button type="button" data-mv="y:1">' + X.esc(T("dcUp")) + '</button><button type="button" data-mv="z:-1">' + X.esc(T("dcBack")) + '</button><button type="button" data-mv="y:-1">' + X.esc(T("dcDown")) + "</button>" +
        '<button type="button" data-mv="x:-1">' + X.esc(T("dcLeft")) + '</button><button type="button" data-mv="z:1">' + X.esc(T("dcFront")) + '</button><button type="button" data-mv="x:1">' + X.esc(T("dcRight")) + "</button></div>";
      h += '<div class="dc-row dc-act"><b>' + X.esc(T("dcRotate")) + '</b><button type="button" data-rot="-15" aria-label="' + X.esc(T("dcRotate")) + ' −15°">↺ 15°</button><button type="button" data-rot="15" aria-label="' + X.esc(T("dcRotate")) + ' +15°">↻ 15°</button>' +
        "<b>" + X.esc(T("dcScale")) + '</b><button type="button" data-sc="-0.1" aria-label="' + X.esc(T("dcScale")) + ' −">−</button><button type="button" data-sc="0.1" aria-label="' + X.esc(T("dcScale")) + ' +">+</button>' +
        "<small>" + Math.round(one.s * 100) + "%</small></div>";
      h += '<div class="dc-row dc-act"><button type="button" data-do="dup">' + X.esc(T("dcDup")) + '</button><button type="button" data-do="del">' + X.esc(T("dcDel")) + '</button><button type="button" data-do="snap">' + X.esc(T("dcSnap")) + "</button>" +
        '<button type="button" data-do="grp"' + (selItems.length < 2 && !one.g ? " disabled" : "") + ">" + X.esc(one.g ? T("dcUngroup") : T("dcGroup")) + "</button></div>";
    }
    h += '<div class="dc-row dc-act"><button type="button" data-do="undo"' + (hist && hist.size() ? "" : " disabled") + ">" + X.esc(T("dcUndo")) + "</button></div>";
    var rows = D.infoRows(L);
    if (rows.length) h += "<h4>" + X.esc(T("dcRows")) + '</h4><ul class="dc-info">' + rows.map(function (r) { return "<li>" + r.qty + " × " + X.esc(nm(r.t)) + " (" + X.esc(cn(r.c)) + ") — " + X.esc(T("dcEst")) + "</li>"; }).join("") + "</ul>";
    return h;
  }
  function lookTab() {
    var lk = look() || D.defaultLook(), sh = X.shelf ? X.shelf() : { n: 0, on: 0 }, h = "";
    h += '<p class="dc-sub">' + X.esc(T("lkIntro")) + "</p>";
    h += '<div class="dc-row"><button type="button" class="chip sm' + (X.renderOn() ? " on" : "") + '" data-lkrender="1" aria-pressed="' + (X.renderOn() ? "true" : "false") + '">' + X.esc(T("lkRender")) + '</button><button type="button" class="chip sm' + (lk.grade === "cine" ? " on" : "") + '" data-lkcine="1" aria-pressed="' + (lk.grade === "cine" ? "true" : "false") + '">' + X.esc(T("lkCine")) + '</button><button type="button" class="chip sm' + (lk.mirror === "room" ? " on" : "") + '" data-lkmirror="1" aria-pressed="' + (lk.mirror === "room" ? "true" : "false") + '">' + X.esc(T("lkMirror")) + "</button></div>";
    if (lk.grade === "cine") h += '<p class="dc-sub">' + X.esc(T("lkCineHint")) + "</p>";
    h += '<p class="dc-sub">' + X.esc(X.renderOn() ? T("lkRenderHint") : T("lkNeedRender")) + "</p>";
    h += "<h4>" + X.esc(T("lkPresets")) + '</h4><div class="dc-grid">' + D.PRESET_IDS.map(function (id) { return '<button type="button" data-preset="' + id + '" class="' + (lk.preset === id ? "on" : "") + '">' + X.esc(T("lkP_" + id)) + "</button>"; }).join("") + "</div>";
    h += "<h4>" + X.esc(T("lkFloor")) + '</h4><div class="dc-grid">' + D.FLOORS.map(function (f) { return '<button type="button" data-floor="' + f + '" class="' + (lk.floor === f ? "on" : "") + '">' + X.esc(T("lkF_" + f)) + "</button>"; }).join("") + "</div>";
    h += '<div class="dc-row"><b>' + X.esc(T("lkFloorTone")) + "</b></div>" + sw(D.FLOOR_TONES, lk.floorTone, "ftone", true);
    h += '<div class="dc-row"><b>' + X.esc(T("lkWall")) + "</b></div>" + sw(D.WALL_TONES, lk.wall, "wtone", true);
    h += '<div class="dc-row"><b>' + X.esc(T("lkCeil")) + "</b></div>" + sw(D.CEIL_TONES, lk.ceil, "ctone", true);
    h += "<h4>" + X.esc(T("lkLight")) + '</h4><div class="dc-grid">' + D.LIGHTS.map(function (l) { return '<button type="button" data-light="' + l + '" class="' + (lk.light === l ? "on" : "") + '">' + X.esc(T(l === "day" ? "lkDay" : "lkEvening")) + "</button>"; }).join("") + "</div>";
    h += '<div class="dc-row"><label for="dcLed"><b>' + X.esc(T("lkLed")) + '</b></label><input id="dcLed" type="range" min="0.3" max="2" step="0.1" value="' + lk.led + '" aria-valuetext="' + lk.led + '"><small>' + lk.led + "×</small></div>";
    h += '<div class="dc-row"><label for="dcVein"><b>' + X.esc(T("lkVein")) + '</b></label><input id="dcVein" type="range" min="0" max="2" step="0.1" value="' + lk.vein + '" aria-valuetext="' + lk.vein + '"><small>' + lk.vein + "×</small></div>";
    if (X.fire && X.fire()) h += "<h4>" + X.esc(T("lkFlame")) + '</h4><div class="dc-grid">' + D.FLAMES.map(function (f) { return '<button type="button" data-flame="' + f + '" class="' + (lk.flame === f ? "on" : "") + '">' + X.esc(T(f === "anim" ? "lkFlameAnim" : "lkFlameStill")) + "</button>"; }).join("") + "</div>";
    h += "<h4>" + X.esc(T("lkWin")) + '</h4><div class="dc-grid">' + D.WINS.map(function (w) { return '<button type="button" data-win="' + w + '" class="' + (lk.win === w ? "on" : "") + '">' + X.esc(T(w === "left" ? "lkLeft" : w === "right" ? "lkRight" : "lkOff")) + "</button>"; }).join("") + "</div>";
    h += "<h4>" + X.esc(T("lkShelfLed")) + "</h4>";
    if (!sh.n) h += '<p class="dc-sub">' + X.esc(T("lkShelfLedNo")) + "</p>";
    else h += '<div class="dc-row dc-act"><span>' + X.esc(T("lkShelfLedN").replace("{n}", sh.n)) + '</span><button type="button" data-shled="' + (sh.on >= sh.n ? 0 : 1) + '">' + X.esc(T(sh.on >= sh.n ? "lkShelfLedOff" : "lkShelfLedOn")) + '</button></div><p class="dc-sub">' + X.esc(T("lkShelfLedNote")) + "</p>";
    return h;
  }
  function paint() {
    if (!el) return;
    var h = '<div class="dc-h" data-min="1"><button type="button" class="dc-grip" data-min="1" aria-label="' + X.esc(T("dcToggle")) + '"></button><h3 id="dcTitleH">' + X.esc(T("dcTitle")) + '</h3><button type="button" class="dc-x" data-close="1" aria-label="' + X.esc(T("dcClose")) + '">✕</button></div>' +
      '<div class="dc-b"><div class="dc-seg" role="tablist"><button type="button" role="tab" data-tab="decor" class="' + (tab === "decor" ? "on" : "") + '" aria-selected="' + (tab === "decor") + '">' + X.esc(T("dcTabDecor")) +
      '</button><button type="button" role="tab" data-tab="look" class="' + (tab === "look" ? "on" : "") + '" aria-selected="' + (tab === "look") + '">' + X.esc(T("dcTabLook")) + "</button></div>" + (tab === "decor" ? decorTab() : lookTab()) + "</div>";
    var scr = el.querySelector(".dc-b"), top = scr ? scr.scrollTop : 0;
    el.innerHTML = h; el.classList.toggle("min", collapsed && !phone());
    SHEETS.forEach(function (z) { el.classList.toggle("sz-" + z, z === sheet); });
    var gp = el.querySelector(".dc-grip"); if (gp) gp.setAttribute("aria-expanded", String(sheet !== "min"));
    var b = el.querySelector(".dc-b"); if (b) b.scrollTop = top;
  }

  function act(e) {
    if (e.target.closest("[data-min]") && !e.target.closest("[data-close]")) {
      if (drag && drag.moved) { drag = null; return; }   /* un gest de tragere nu e și un clic */
      if (phone()) sheet = sheet === "min" ? "mid" : "min"; else collapsed = !collapsed;
      paint(); return;
    }
    var b = e.target.closest("button,select,input"); if (!b || !el.contains(b)) return;
    var d = b.dataset, L = list(), S = sel.slice();
    if (d.close) { close(); return; }
    if (d.tab) { tab = d.tab; paint(); return; }
    if (d.add) {
      var r = D.add(L, d.add, null, sf());
      if (!r.id) { X.toast(T("dcLimit").replace("{n}", D.MAX_ITEMS)); return; }
      commit(r.list, [r.id]); return;
    }
    if (d.pick) { var multi = e.shiftKey || e.ctrlKey || e.metaKey, i = sel.indexOf(d.pick);
      sel = multi ? (i >= 0 ? sel.filter(function (x) { return x !== d.pick; }) : sel.concat(d.pick)) : [d.pick]; X.glDecor(L, sel); paint(); return; }
    if (d.col != null && b.closest("[data-col]")) { commit(D.setColor(L, S, d.col), null, true); return; }
    if (d.on) { commit(D.setOn(L, S, d.on, sf()), null, true); return; }
    if (d.mv) { var q = d.mv.split(":"); commit(D.move(L, S, q[0], (+q[1]) * step, sf()), null, true); return; }
    if (d.rot) { commit(D.rotate(L, S, +d.rot, sf()), null, true); return; }
    if (d.sc) { commit(D.scale(L, S, +d.sc, sf()), null, true); return; }
    if (d.do === "dup") { var r2 = D.duplicate(L, S, sf()); commit(r2.list, r2.ids); return; }
    if (d.do === "del") { commit(D.remove(L, S), []); return; }
    if (d.do === "snap") { commit(D.resnap(L, S, sf()), null, true); return; }
    if (d.do === "grp") { var g = L.filter(function (it) { return S.indexOf(it.id) >= 0 && it.g; }).length; commit(g ? D.ungroup(L, S) : D.group(L, S), null, true); return; }
    if (d.do === "undo") { if (!hist) return; var prev = hist.undo(); if (!prev) return; var p = P(); if (prev.length) p.decor = prev; else delete p.decor;
      sel = sel.filter(function (id) { return prev.some(function (it) { return it.id === id; }); }); X.persist(); X.glDecor(prev, sel); paint(); return; }
    if (b.hasAttribute("data-lkrender")) { X.setRender(!X.renderOn()); paint(); return; }
    if (b.hasAttribute("data-lkmirror")) { commitLook({ mirror: (look() || {}).mirror === "room" ? null : "room" }, true); return; }
    if (b.hasAttribute("data-lkcine")) { commitLook({ grade: (look() || {}).grade === "cine" ? null : "cine" }, true); return; }
    if (d.preset) { var p2 = P(); p2.look = D.applyPreset(p2.look || D.defaultLook(), d.preset); X.persist(); X.glLook(p2.look); paint(); return; }
    if (d.floor) { commitLook({ floor: d.floor }); return; }
    if (b.hasAttribute("data-ftone")) { commitLook({ floorTone: d.ftone || null }); return; }
    if (b.hasAttribute("data-wtone")) { commitLook({ wall: d.wtone || null }); return; }
    if (b.hasAttribute("data-ctone")) { commitLook({ ceil: d.ctone || null }); return; }
    if (d.light) { commitLook({ light: d.light }); return; }
    if (d.win) { commitLook({ win: d.win }); return; }
    if (d.flame) { commitLook({ flame: d.flame }); return; }
    if (d.shled != null) { X.setShelfLed(d.shled === "1"); paint(); return; }
  }
  function onInput(e) {
    var b = e.target;
    if (b.id === "dcStep") { step = +b.value || 50; return; }
    if (b.id === "dcVein") { var pv = P(); if (!pv) return; var cv = Object.assign({}, pv.look || D.defaultLook(), { vein: +b.value }); delete cv.preset; pv.look = D.sanitizeLook(cv); var sv = b.parentNode.querySelector("small"); if (sv) sv.textContent = pv.look.vein + "×"; b.dataset.pending = "1"; return; }
    if (b.id === "dcLed") { var p = P(); if (!p) return; var cur = Object.assign({}, p.look || D.defaultLook(), { led: +b.value }); delete cur.preset; p.look = D.sanitizeLook(cur); X.glLook(p.look); var sm = b.parentNode.querySelector("small"); if (sm) sm.textContent = p.look.led + "×"; }
  }
  function onChange(e) {
    if (e.target.id === "dcStep") { step = +e.target.value || 50; return; }
    if (e.target.id === "dcLed") { X.persist(); paint(); return; }
    if (e.target.id === "dcVein") { var p = P(); if (p && p.look) { X.persist(); X.glLook(p.look); paint(); } }   /* textura travertinului se face din nou numai la sfârșitul gestului, nu la fiecare pas */
  }

  /* ---------------------------------------------------------------- tragerea în 3D (D-322)
     Cât panoul e deschis, un obiect atins se alege, iar tras se mută după deget; lângă un raft, un blat sau podea se lipește. În afara obiectelor, gestul rotește camera ca înainte.
     grab → (move…) → drop | cancel; grab întoarce true dacă gestul e al decorului. */
  function gl() { try { return X && X.gl ? X.gl() : null; } catch (e) { return null; } }
  function grab(x, y, touch) {
    var G = isOpen() ? gl() : null; if (!G || !G.decorPick || tab !== "decor") return false;
    var id = G.decorPick(x, y, touch ? 14 : 3), it = id && list().filter(function (q) { return q.id === id; })[0];
    if (!it) return false;
    mv = { id: id, x: x, y: y, touch: touch, on: false, back: !!D.BACKDROP[it.t] && sel.indexOf(id) < 0, it: it, base: list(), next: null, lead: null };
    if (mv.back) { var m = mv; mv = null; pend = m; return false; }   /* fundal mare neales: gestul rotește camera; o simplă atingere îl alege (tap) */
    return true;
  }
  var pend = null;
  /* atingere scurtă pe un fundal (covor, perdea…) nealese: numai îl alege */
  function tap() { var m = pend; pend = null; if (!m || !isOpen()) return false; sel = [m.id]; X.glDecor(list(), sel); paint(); return true; }
  /* obiectul rămâne sub deget la pornire? (o pernă sau o muchie îl poate acoperi puțin) */
  function near(t, it) { return !!t && Math.hypot(t.x - it.x, t.z - it.z) < 250 && Math.abs(t.y - it.y) < 130; }
  function start(G) {
    var it = mv.it, skip = D.withRiders(mv.base, [mv.id]), s = sf().concat(D.decorTops(mv.base, skip)), a = G.decorProject(it.x, it.y, it.z), r, t;
    var home = D.hostOf(mv.base, it); mv.home = home && home.id;
    mv.skip = D.floorOnly(it) ? null : skip;   /* raza se oprește și pe măsuțe, cărți, canapea (D-324), nu și pe ce se trage */
    r = a && G.decorRay(a[0], a[1], mv.skip);
    mv.sf = s; mv.on = true; mv.off = a ? [a[0] - mv.x, a[1] - mv.y] : [0, 0];
    if (sel.indexOf(mv.id) < 0) { sel = [mv.id]; X.glDecor(mv.base, sel); }
    /* baza obiectului e ascunsă de o piesă: la cele de podea nu se ține cont de piese, la celelalte raza trece prin deget */
    if (r) { r.home = mv.home; t = D.dragTo(it, r, s); if (!near(t, it)) { mv.free = true; t = D.dragTo(it, Object.assign({ free: true }, r), s); if (!near(t, it)) { mv.free = false; mv.off = [0, 0]; } } }
  }
  function moveTo(x, y) {
    if (!mv) return; var G = gl(); if (!G) return;
    if (!mv.on) { if (Math.hypot(x - mv.x, y - mv.y) < (mv.touch ? 8 : 4)) return; if (G.state.explode > 0) { mv = null; return; } start(G); }
    var r = G.decorRay(x + mv.off[0], y + mv.off[1], mv.skip); if (!r) return; r.free = mv.free; r.home = mv.home;
    var was = mv.lead, lead = D.dragTo(Object.assign({}, mv.it, was || {}, { r: mv.it.r }), r, mv.sf); if (!lead) return;
    mv.lead = lead; show(G, lead);
    if (lead.sn !== 0 && was && (was.sn === 0 || was.y !== lead.y) && X.haptic) X.haptic();
  }
  function show(G, lead) {
    mv.next = D.applyDrag(mv.base, [mv.id], lead, mv.sf); var by = {}, i;
    for (i = 0; i < mv.base.length; i++) { var a = mv.base[i], b = mv.next[i]; if (b && (a.x !== b.x || a.y !== b.y || a.z !== b.z || a.r !== b.r)) by[a.id] = [b.x - a.x, b.y - a.y, b.z - a.z, b.r - a.r, a.x, a.z]; else by[a.id] = [0, 0, 0]; }
    G.decorShift(by, lead.sn !== 0);
  }
  function drop() {
    var m = mv; mv = null; if (!m) return;
    if (!m.on) { sel = [m.id]; X.glDecor(list(), sel); paint(); return; }
    var end = m.lead && D.dropTo(m.lead, m.sf);
    if (!end) { undoShift(m); paint(); X.toast(T("dcNoFit")); return; }
    commit(D.applyDrag(m.base, [m.id], end, m.sf), null, true);
  }
  function undoShift(m) { var G = gl(), by = {}; if (G && m.on) { m.base.forEach(function (it) { by[it.id] = [0, 0, 0]; }); G.decorShift(by, false); } }
  function cancel() { var m = mv; mv = null; pend = null; if (m) undoShift(m); }
  /* mouse peste un obiect: cursorul arată că se poate lua */
  function over(x, y) { var G = isOpen() && tab === "decor" ? gl() : null; return !!(G && G.decorPick && G.decorPick(x, y, 3)); }

  function ensure() {
    if (el) return;
    if (!styled) { var st = document.createElement("style"); st.textContent = CSS; document.head.appendChild(st); styled = true; }
    el = document.createElement("div"); el.id = "decorPanel"; el.setAttribute("role", "dialog"); el.setAttribute("aria-modal", "false"); el.setAttribute("aria-labelledby", "dcTitleH");
    document.body.appendChild(el);
    el.addEventListener("click", act); el.addEventListener("input", onInput); el.addEventListener("change", onChange);
    el.addEventListener("keydown", function (e) {
      if (e.key === "Escape") close();
    });
    /* foaia de pe telefon: mânerul (antetul) se trage în sus/jos între cele 3 trepte; un gest scurt rămâne un simplu clic */
    el.addEventListener("pointerdown", function (e) {
      if (!phone() || !e.target.closest(".dc-h") || e.target.closest("[data-close]")) return;
      drag = { y: e.clientY, moved: false, id: e.pointerId }; try { e.target.setPointerCapture(e.pointerId); } catch (x) {}
    });
    el.addEventListener("pointermove", function (e) { if (drag && Math.abs(e.clientY - drag.y) > 10) drag.moved = true; });
    el.addEventListener("pointerup", function (e) {
      if (!drag) return;
      var dy = e.clientY - drag.y, i = SHEETS.indexOf(sheet);
      if (drag.moved) { if (dy < -34 && i < SHEETS.length - 1) sheet = SHEETS[i + 1]; else if (dy > 34 && i > 0) sheet = SHEETS[i - 1]; paint(); var d0 = drag; setTimeout(function () { if (drag === d0) drag = null; }, 350); }
      else drag = null;
    });
    el.addEventListener("pointercancel", function () { drag = null; });
  }
  function open(startTab) {
    if (!X) return; ensure(); if (startTab) tab = startTab;
    hist = D.makeHistory(30); sel = []; collapsed = false; sheet = "mid"; drag = null; paint(); el.classList.add("on");
    X.glDecor(list(), sel);
  }
  function close() { cancel(); if (!el) return; el.classList.remove("on"); sel = []; try { X.glDecor(list(), []); } catch (e) {} }
  function isOpen() { return !!(el && el.classList.contains("on")); }
  function refresh() { if (isOpen()) paint(); }
  /* decorul a fost mutat din afara panoului (patul, D-325): pașii vechi din «Anulează» l-ar pune unde nu mai e patul */
  function moved() { cancel(); hist = D.makeHistory(30); if (isOpen()) { X.glDecor(list(), sel); paint(); } }
  function init(ctx) { X = ctx; }

  global.EBDecorUI = { init: init, open: open, close: close, isOpen: isOpen, refresh: refresh, moved: moved, grab: grab, moveTo: moveTo, drop: drop, cancel: cancel, tap: tap, over: over, selection: function () { return isOpen() ? sel.slice() : null; } };
})(typeof self !== "undefined" ? self : this);
