/* =====================================================================
   Ebanist — „Din poză, cu AI-ul tău” (D-226). Modul pur: fără DOM, fără stare.
   ---------------------------------------------------------------------
   Utilizatorul are deja un asistent AI (ChatGPT, Claude, Gemini). Aplicația îi
   scrie promptul (schema Ebanist + cotele lui + materialele din catalogul lui);
   el îl dă asistentului împreună cu poza și lipește răspunsul înapoi. Poza nu
   ajunge niciodată la noi, iar noi nu plătim niciun apel.

   NU există aici o a doua validare. Fiecare corp trece prin `ctx.normCfg` (în
   aplicație: `aiNormCfg`, aceeași poartă ca la Asistentul AI): câmp necunoscut,
   enum greșit sau număr în afara intervalului = scos, cu avertisment. Ce nu
   încape pe perete e eroare, nu piesă mutată (ca D-103).

   Format de schimb („spec”, versiunea 1):
     { "ebanist_spec": 1, "name": "…",
       "room": { "walls": [ { "len": 4200 } ], "height": 2700 },      // opțional
       "bodies": [ { "cfg": { …câmpurile Constructorului… },
                     "at":  { "wall": "w1", "from": 0, "off": 0, "lift": 0, "rot": 0 } } ],
       "notes": "…", "questions": [ "…" ] }
   ===================================================================== */
(function (root) {
  "use strict";

  var MAX_BODIES = 40;
  var ROTS = [0, 90, 180, 270];

  function num(v) { var n = typeof v === "number" ? v : parseFloat(v); return isFinite(n) ? n : null; }
  function int(v, lo, hi) { var n = num(v); if (n == null) return null; n = Math.round(n); return n >= lo && n <= hi ? n : NaN; }

  /* ---------------- prompt ---------------- */
  var KINDS = {
    kitchen: "a fitted kitchen (base units, tall units, wall units, island if shown)",
    wardrobe: "a wardrobe / walk-in closet / storage wall",
    other: "a piece or a wall of furniture"
  };

  /* o: { kind, W, H, D, place, notes, langName, mats:[{id,label}], fields:string (referința câmpurilor, din aplicație) } */
  function buildPrompt(o) {
    o = o || {};
    var kind = KINDS[o.kind] ? o.kind : "other";
    var mats = (o.mats || []).map(function (m) { return "  " + m.id + " = " + m.label; }).join("\n");
    var units = o.units ? String(o.units) : "";
    var wmats = (o.wmats || []).map(function (m) { return "  " + m.id + " = " + m.label; }).join("\n");
    var P = [];
    P.push(
      "You are the design translator for Ebanist, a cabinetmaking app used in real production. " +
      "I attach a photo. Turn what the photo shows into ONE JSON object that Ebanist can import and build into real cut lists. " +
      "The photo is only inspiration for the layout, fronts and proportions; every NUMBER comes from my measurements below, never from the photo."
    );
    P.push(
      "MY MEASUREMENTS (millimetres)\n" +
      "- Subject: " + KINDS[kind] + "\n" +
      "- Total width of the wall / run: " + (o.W || "?") + "\n" +
      "- Total height available (floor to ceiling or top): " + (o.H || "?") + "\n" +
      "- Depth of base / main units: " + (o.D || "?") + "\n" +
      (o.place ? "- Where it stands: " + o.place + "\n" : "") +
      (o.notes ? "- Other requirements: " + o.notes + "\n" : "") +
      "Write any text for me (notes, questions) in " + (o.langName || "English") + "."
    );
    P.push(
      "RULES\n" +
      "1. Millimetres, integers. y = 0 is the floor; x = 0 is the left end of the wall.\n" +
      "2. Break the design into separate bodies (carcasses), each one a real box the carpenter builds: a base unit, a tall unit, a wall unit, a shelf column… One entry in \"bodies\" per body. Typical widths 300–1200 mm; no body wider than 1200 mm unless the photo clearly shows one.\n" +
      "3. Place bodies side by side along the wall with \"at\".from (mm from the left end). Bodies that stand on the floor have lift 0 (or the plinth is part of the body); wall units hang: set lift to their bottom height from the floor. Base units are P deep (my depth), wall units about 300–350 deep, tall units as deep as base units.\n" +
      "4. The widths of the bodies on a wall MUST add up to the wall width, within 0 mm (leave gaps only if I asked for fillers or gaps). Check the sum before answering.\n" +
      "5. Use ONLY the field names and values listed in FIELDS. Never invent a field or an id. If something in the photo has no field (a special profile, a custom shape), leave it out and add a line to \"questions\".\n" +
      "6. Materials: use ONLY these ids, copied exactly, for matBody / matFront / matBack. Pick the one closest to the colours in the photo:\n" + mats + "\n" +
      "7. A body must never be deeper than it is wide AND tall (for example 500 wide, 500 tall, 600 deep is rejected): for shallow loft cabinets over a 600 deep wardrobe, merge neighbours into wider bodies (e.g. 1000+ wide) instead of many narrow ones.\n" +
      "8. If a measurement I need is missing or something is impossible, do NOT guess it: put a short question in \"questions\" and build the rest. Whenever a question has a few sensible answers, give 2–4 \"options\" and make each one APPLICABLE: its \"set\" lists the changes to your answer if I pick it (see OUTPUT FORMAT). The first option is what you already built, with an empty set. I tap an option and Ebanist applies it for me.\n" +
      "9. Tall units (columns, wardrobes) that in the photo reach the ceiling use my ceiling height: H = ceiling height minus the lift of the body. Do not stop them short.\n" +
      "10. Special details have real fields, use them instead of a question: LED strip = cfg.led (\"top\" inside the top of the body, or \"manual\" with ledLen in mm, e.g. the width of a wall unit for an under-cabinet strip); mirror glued on every plain door = cfg.mirror 1; fluted (ribbed) doors = cfg.flute 1 with fluteW (groove width) and fluteP (pitch) in mm; aluminium handle profiles on drawer or door edges = handles \"gola\" with golaType \"J\".\n" +
      (units ? "11. Built-in appliances (oven, microwave, fridge, dishwasher, washer, hob, range, hood, sink) use the APPLIANCE UNITS below, not a plain cfg: the niche gets the real appliance size.\n" : "") +
      (wmats ? (units ? "12" : "11") + ". Kitchens and vanities: if the photo shows a worktop over the base units, add \"worktop\" with one of these ids (the app calculates the slab, the overhang and the corner joints itself, so do not make a body for it):\n" + wmats + "\n" : "") +
      String((wmats ? 1 : 0) + (units ? 1 : 0) + 11) + ". Answer with the JSON object only, in one code block, no text before or after it."
    );
    P.push(
      "OUTPUT FORMAT\n" +
      "{\n" +
      "  \"ebanist_spec\": 1,\n" +
      "  \"name\": \"short project name\",\n" +
      "  \"room\": { \"walls\": [ { \"len\": <wall width> } ], \"height\": <ceiling height> },\n" +
      "  \"bodies\": [\n" +
      "    { \"cfg\": { \"name\": \"B1 Base drawers\", \"type\": \"standard\", \"L\": 800, \"H\": 720, \"P\": 560, \"drawers\": 3, \"matBody\": \"<id>\", \"matFront\": \"<id>\" },\n" +
      "      \"at\": { \"wall\": \"w1\", \"from\": 0, \"off\": 0, \"lift\": 0 } }\n" +
      "  ],\n" +
      (wmats ? "  \"worktop\": { \"mat\": \"<worktop id>\" },   (optional, only if the photo shows one)\n" : "") +
      (units ? "  (an appliance body looks like { \"unit\": \"t_oven\", \"opts\": { \"oven\": \"oven60\" }, \"cfg\": { \"name\": \"T2 Oven tower\", \"matBody\": \"<id>\", \"matFront\": \"<id>\" }, \"at\": { \"wall\": \"w1\", \"from\": 650 } })\n" : "") +
      "  \"notes\": \"one sentence\",\n" +
      "  \"questions\": [\n" +
      "    \"a plain question with no options (only when no answer can be applied)\",\n" +
      "    { \"q\": \"Door style on B1?\", \"options\": [\n" +
      "        { \"label\": \"Plain doors\", \"set\": [] },\n" +
      "        { \"label\": \"Fluted doors\", \"set\": [ { \"body\": \"B1 Base doors\", \"cfg\": { \"flute\": 1, \"fluteW\": 12, \"fluteP\": 30 } } ] },\n" +
      "        { \"label\": \"Mirror doors\", \"set\": [ { \"body\": \"B1 Base doors\", \"cfg\": { \"mirror\": 1 } } ] } ] }\n" +
      "  ]\n" +
      "}\n" +
      "A \"set\" is a list of changes: { \"body\": <name of a body>, \"cfg\": {fields to set; null removes one}, \"opts\": {unit options}, \"at\": {placement}, \"K\": {unit sizes} }, or " + (wmats ? "{ \"worktop\": { \"mat\": \"<worktop id>\" } } (null = no worktop), or " : "") + "{ \"room\": { \"height\": <mm> } }. Use only valid fields and ids, exactly as in FIELDS and the lists above.\n" +
      "Each body needs a unique \"name\". L = width, H = height, P = depth (outside, mm). \"at\".off = distance from the wall (0 = against it)."
    );
    if (units) P.push("APPLIANCE UNITS (kitchens)\n" + units);
    if (o.fields) P.push("FIELDS (body \"cfg\"; copy names and values exactly)\n" + o.fields);
    return P.join("\n\n");
  }

  /* ---------------- extragerea JSON-ului din răspuns ---------------- */
  function extractJson(text) {
    var s = String(text == null ? "" : text).replace(/^﻿/, "");
    var m = s.match(/```(?:json|JSON)?\s*([\s\S]*?)```/);
    var cand = m ? m[1] : s;
    var a = cand.indexOf("{"), b = cand.lastIndexOf("}");
    if (a < 0 || b <= a) return { ok: false, err: "nojson" };
    cand = cand.slice(a, b + 1)
      .replace(/[“”]/g, "\"").replace(/[‘’]/g, "'")
      .replace(/,\s*([}\]])/g, "$1");
    try { return { ok: true, obj: JSON.parse(cand) }; }
    catch (e) { return { ok: false, err: "parse", detail: String(e && e.message || e).slice(0, 160) }; }
  }

  /* ---------------- verificarea spec-ului ----------------
     ctx = { normCfg(raw, warn) → cfg curat, matOk(id) → bool, defaultWall: lungimea peretelui din formular (mm) } */
  /* întrebări: text simplu sau { q, options: [{ label, set: [...] }] }; „set” = ce se schimbă în răspunsul AI-ului dacă omul alege varianta */
  function cleanSet(set) {
    var out = [];
    (Array.isArray(set) ? set : []).slice(0, 8).forEach(function (it) {
      if (!it || typeof it !== "object") return;
      if (it.worktop !== undefined) { out.push({ worktop: it.worktop && typeof it.worktop === "object" ? { mat: String(it.worktop.mat || "").slice(0, 60) } : null }); return; }
      if (it.room && typeof it.room === "object") { var h = int(it.room.height, 1500, 4500); if (h != null && !isNaN(h)) out.push({ room: { height: h } }); return; }
      if (typeof it.body === "string" && it.body) {
        var o = { body: it.body.slice(0, 60) };
        ["cfg", "opts", "at", "K"].forEach(function (k) { if (it[k] && typeof it[k] === "object" && !Array.isArray(it[k])) o[k] = JSON.parse(JSON.stringify(it[k])); });
        out.push(o);
      }
    });
    return out;
  }
  function questionsOf(obj) {
    return (obj && Array.isArray(obj.questions) ? obj.questions : []).slice(0, 12).map(function (q) {
      if (q && typeof q === "object") {
        var opts = (Array.isArray(q.options) ? q.options : []).slice(0, 5).map(function (o) {
          return o && typeof o === "object" && o.label ? { label: String(o.label).slice(0, 80), set: cleanSet(o.set) } : null;
        }).filter(Boolean);
        return { q: String(q.q || q.question || "").slice(0, 300), opts: opts };
      }
      return { q: String(q == null ? "" : q).slice(0, 300), opts: [] };
    }).filter(function (q) { return q.q; });
  }
  /* aplică variantele alese peste răspunsul original (copie): corpurile se găsesc după nume */
  function applyChoices(obj, sets) {
    var o = JSON.parse(JSON.stringify(obj || {})), applied = 0, skipped = [];
    (sets || []).forEach(function (set) {
      (set || []).forEach(function (it) {
        if (it.worktop !== undefined) { if (it.worktop && it.worktop.mat) o.worktop = it.worktop; else delete o.worktop; applied++; return; }
        if (it.room) { o.room = Object.assign({}, o.room || {}, it.room); applied++; return; }
        var nm = String(it.body || "").trim().toLowerCase();
        var b = (Array.isArray(o.bodies) ? o.bodies : []).filter(function (x) { return x && x.cfg && String(x.cfg.name || "").trim().toLowerCase() === nm; })[0];
        if (!b) { skipped.push(it.body); return; }
        ["cfg", "opts", "at", "K"].forEach(function (k) {
          if (!it[k]) return;
          b[k] = b[k] && typeof b[k] === "object" ? b[k] : {};
          Object.keys(it[k]).forEach(function (f) { if (it[k][f] === null) delete b[k][f]; else b[k][f] = it[k][f]; });
        });
        applied++;
      });
    });
    return { obj: o, applied: applied, skipped: skipped };
  }

  function checkSpec(obj, ctx) {
    ctx = ctx || {};
    var R = { ok: false, name: "", room: null, bodies: [], errors: [], warnings: [], questions: [], notes: "" };
    if (!obj || typeof obj !== "object" || Array.isArray(obj)) { R.errors.push("The answer is not a JSON object."); return R; }
    if (obj.ebanist_spec !== 1) R.warnings.push("Missing \"ebanist_spec\": 1 (accepted anyway).");
    R.name = String(obj.name || "").trim().slice(0, 60);
    R.notes = String(obj.notes || "").slice(0, 400);
    R.questions = questionsOf(obj);

    /* camera: pereți (lungimi), înălțime */
    var walls = [];
    var rw = obj.room && Array.isArray(obj.room.walls) ? obj.room.walls : [];
    rw.slice(0, 8).forEach(function (w, i) {
      var len = int(w && w.len, 300, 20000);
      if (len == null || isNaN(len)) R.errors.push("room.walls[" + i + "].len must be 300–20000 mm.");
      else walls.push({ id: "w" + (i + 1), len: len, angle: 90, bow: null });
    });
    if (!walls.length) {
      var dw = int(ctx.defaultWall, 300, 20000);
      if (dw == null || isNaN(dw)) R.errors.push("No wall width: give room.walls[0].len.");
      else walls.push({ id: "w1", len: dw, angle: 90, bow: null });
    }
    R.worktop = null;
    if (obj.worktop && typeof obj.worktop === "object") {
      var wm = String(obj.worktop.mat || "");
      if (ctx.worktopIds && ctx.worktopIds.indexOf(wm) >= 0) R.worktop = { mat: wm };
      else R.warnings.push("worktop.mat \"" + wm.slice(0, 40) + "\" is not one of the listed worktop ids: no worktop was added.");
    }
    var rh = int(obj.room && obj.room.height, 1500, 4500);
    R.room = { walls: walls, height: (rh == null || isNaN(rh)) ? null : rh };

    var arr = Array.isArray(obj.bodies) ? obj.bodies : [];
    if (!arr.length) R.errors.push("\"bodies\" is missing or empty.");
    if (arr.length > MAX_BODIES) { R.errors.push("Too many bodies (" + arr.length + "); the limit is " + MAX_BODIES + ". Merge identical neighbours."); arr = arr.slice(0, MAX_BODIES); }

    var used = {};
    arr.forEach(function (b, i) {
      var tag = "bodies[" + i + "]";
      var unitId = b && typeof b.unit === "string" && b.unit ? b.unit : null;
      if (!b || typeof b !== "object" || (!unitId && (!b.cfg || typeof b.cfg !== "object"))) { R.errors.push(tag + ": needs a \"cfg\" object (or a \"unit\")."); return; }
      if (!b.cfg || typeof b.cfg !== "object") b.cfg = {};
      var warn = [];
      var cfg = ctx.normCfg ? ctx.normCfg(b.cfg, warn) : Object.assign({}, b.cfg);
      var unitLift = null;
      if (unitId) {
        /* corp de aparat: cotele vin din modulul de bucătărie (nișa cu mărimea aparatului); din cfg se iau doar numele și materialele */
        var ub = ctx.buildUnit ? ctx.buildUnit(unitId, b.opts && typeof b.opts === "object" ? b.opts : {}, b.K && typeof b.K === "object" ? b.K : {}) : null;
        if (!ub || !ub.ok) { R.errors.push(tag + " (unit " + unitId.slice(0, 20) + "): " + ((ub && ub.errors && ub.errors.length) ? ub.errors.join("; ") : "this unit is not available") + "."); return; }
        (ub.warnings || []).forEach(function (w) { R.warnings.push(tag + " (unit " + unitId.slice(0, 20) + "): " + w); });
        var keep = {}; ["name", "matBody", "matFront", "matBack"].forEach(function (k) { if (cfg[k] != null) keep[k] = cfg[k]; });
        cfg = Object.assign({}, ub.cfg, keep); unitLift = ub.lift || 0;
        warn = []; b.cfg = Object.assign({}, keep);
      }
      warn.forEach(function (w) { R.warnings.push(tag + " (" + (b.cfg.name || "?") + "): " + w + " — dropped"); });
      var drop = Object.keys(b.cfg).filter(function (k) { return !(k in cfg) && !/^(matBody|matFront|matBack)$/.test(k) && warn.join("|").indexOf(k + ":") < 0; });
      if (drop.length) R.warnings.push(tag + " (" + (b.cfg.name || "?") + "): unknown or unsupported field(s) ignored: " + drop.slice(0, 8).join(", "));
      ["L", "H", "P"].forEach(function (k) { if (!(cfg[k] > 0)) R.errors.push(tag + ": \"" + k + "\" (mm) is missing or out of range."); });
      /* auditul aplicației (A9) blochează exportul unui corp „standard” mai adânc decât lat și decât înalt: se prinde aici, cu soluția în text */
      if ((!cfg.type || cfg.type === "standard") && cfg.P > Math.max(cfg.L, cfg.H))
        R.errors.push(tag + " (" + (cfg.name || b.cfg.name || "?") + "): depth P=" + cfg.P + " is larger than both width L=" + cfg.L + " and height H=" + cfg.H + ", which Ebanist rejects. Make the body wider (merge it with its neighbours into one wider body) or taller, or make it less deep.");
      var nm = String(cfg.name || "Body " + (i + 1)).slice(0, 52), base = nm, n = 2;
      while (used[nm]) nm = base + " " + (n++);
      used[nm] = 1; cfg.name = nm;
      var at = b.at && typeof b.at === "object" ? b.at : {};
      var wallId = typeof at.wall === "string" && at.wall ? at.wall : "w1";
      var wall = walls.filter(function (w) { return w.id === wallId; })[0];
      if (!wall) { R.errors.push(tag + " (" + nm + "): wall \"" + wallId + "\" does not exist (walls: " + walls.map(function (w) { return w.id; }).join(", ") + ")."); return; }
      var from = int(at.from == null ? 0 : at.from, 0, 20000), off = int(at.off == null ? 0 : at.off, 0, 3000), lift = int(at.lift == null ? (unitLift || 0) : at.lift, 0, 4000);
      var rot = at.rot == null ? 0 : num(at.rot);
      if (from == null || isNaN(from)) R.errors.push(tag + " (" + nm + "): at.from must be 0–20000 mm.");
      if (isNaN(off)) R.errors.push(tag + " (" + nm + "): at.off must be 0–3000 mm.");
      if (isNaN(lift)) R.errors.push(tag + " (" + nm + "): at.lift must be 0–4000 mm.");
      if (rot == null || ROTS.indexOf(rot) < 0) { R.warnings.push(tag + " (" + nm + "): at.rot must be 0, 90, 180 or 270; using 0."); rot = 0; }
      R.bodies.push({ cfg: cfg, unit: unitId || null, at: { wall: wallId, from: from || 0, off: off || 0, lift: lift || 0, rot: rot } });
    });

    /* geometrie: încape pe perete? (corpurile rotite sunt lăsate pe seama utilizatorului) */
    R.bodies.forEach(function (b) {
      if (b.at.rot) return;
      var wall = walls.filter(function (w) { return w.id === b.at.wall; })[0]; if (!wall) return;
      if (b.at.from + b.cfg.L > wall.len + 1)
        R.errors.push(b.cfg.name + ": ends at " + (b.at.from + b.cfg.L) + " mm but wall " + wall.id + " is " + wall.len + " mm long.");
      if (R.room.height && b.at.lift + b.cfg.H > R.room.height + 1)
        R.errors.push(b.cfg.name + ": top at " + (b.at.lift + b.cfg.H) + " mm is above the ceiling (" + R.room.height + " mm).");
    });
    /* suprapuneri: două corpuri care ocupă același volum */
    for (var i = 0; i < R.bodies.length; i++) for (var j = i + 1; j < R.bodies.length; j++) {
      var A = R.bodies[i], B = R.bodies[j];
      if (A.at.wall !== B.at.wall || A.at.rot || B.at.rot) continue;
      var ox = Math.min(A.at.from + A.cfg.L, B.at.from + B.cfg.L) - Math.max(A.at.from, B.at.from);
      var oy = Math.min(A.at.lift + A.cfg.H, B.at.lift + B.cfg.H) - Math.max(A.at.lift, B.at.lift);
      var oz = Math.min(A.at.off + A.cfg.P, B.at.off + B.cfg.P) - Math.max(A.at.off, B.at.off);
      if (ox > 1 && oy > 1 && oz > 1) R.errors.push(A.cfg.name + " and " + B.cfg.name + " overlap by " + ox + " × " + oy + " × " + oz + " mm.");
    }
    R.ok = R.errors.length === 0 && R.bodies.length > 0;
    return R;
  }

  /* textul care se lipește înapoi în chatul AI-ului ca să corecteze (în engleză: asistentul îl înțelege oriunde) */
  function errorText(R, parseErr) {
    if (parseErr) {
      return "Ebanist could not read your answer as JSON (" + (parseErr.err === "nojson" ? "no JSON object found" : parseErr.detail || "syntax error") + "). " +
        "Send the corrected answer again: ONE JSON object only, in one code block, double quotes, no comments, no trailing commas.";
    }
    var L = ["Ebanist checked your JSON and found problems. Fix ONLY these and send the complete corrected JSON again (same format, one code block):", ""];
    R.errors.forEach(function (e, i) { L.push((i + 1) + ". " + e); });
    if (R.warnings.length) { L.push("", "Also (not blocking, but these fields were ignored):"); R.warnings.slice(0, 12).forEach(function (w) { L.push("- " + w); }); }
    return L.join("\n");
  }

  var api = { buildPrompt: buildPrompt, extractJson: extractJson, checkSpec: checkSpec, questionsOf: questionsOf, applyChoices: applyChoices, errorText: errorText, MAX_BODIES: MAX_BODIES };
  root.EBPhotoAI = api;
  if (typeof module !== "undefined" && module.exports) module.exports = api;
})(typeof self !== "undefined" ? self : this);
