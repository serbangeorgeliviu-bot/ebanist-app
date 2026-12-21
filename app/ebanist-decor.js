/* =====================================================================
   Ebanist — Decor și ambient (D-269), modul PUR
   ---------------------------------------------------------------------
   Două lucruri pe care proiectul le păstrează pentru ca randarea să arate
   ca în clipurile «Calma Materica», dar sub controlul omului:

     p.decor : lista obiectelor de decor (vază, cărți, canapea, covor…),
               puse pe un raft, pe un blat sau pe podea;
     p.look  : ambientul camerei (podea, culoare perete/tavan, lumina de
               zi sau de seară, intensitatea LED-urilor, fereastra) +
               alegerea stilului Render pentru proiect.

   Nimic de aici nu intră în piese, distinctă, deviz sau geometrie: obiectele
   sunt doar desen și rânduri informative (`est:1`). Un proiect fără `decor`
   și fără `look` se comportă exact ca înainte.

   Totul e date + funcții pure (fără DOM, fără Math.random, fără eval):
     catalogul (`CATALOG`, `prims`), paleta, igienizarea la graniță (D-252),
     ancorarea pe suprafețe (`surfacesFromBoxes`, `snap`), operațiile de
     editare (`add`, `move`, `rotate`, `scale`, `duplicate`, `remove`,
     `group`, `ungroup`), istoricul pentru «Anulează» și presetările de ambient.
   ===================================================================== */
(function (root, factory) {
  if (typeof module === "object" && module.exports) module.exports = factory();
  else root.EBDecor = factory();
})(typeof self !== "undefined" ? self : this, function () {
  "use strict";

  var MAX_ITEMS = 200;
  var SCALE_MIN = 0.5, SCALE_MAX = 1.5;
  var STEPS = [10, 50, 100, 250];
  var ON = ["floor", "shelf", "top"];

  /* ------------------------------------------------------------------ paleta (alegerea culorii/materialului) */
  var PALETTE = [
    { id: "cream",      hex: "#e9e1d2" },
    { id: "white",      hex: "#f3f0ea" },
    { id: "sand",       hex: "#cdbba0" },
    { id: "stone",      hex: "#b9ab94" },
    { id: "terracotta", hex: "#b9714f" },
    { id: "sage",       hex: "#8c9a7c" },
    { id: "olive",      hex: "#6d6b45" },
    { id: "bronze",     hex: "#8a6a45" },
    { id: "walnut",     hex: "#5d4a3f" },
    { id: "charcoal",   hex: "#46433f" },
    { id: "blue",       hex: "#7b8a96" },
    { id: "ink",        hex: "#2f3135" }
  ];
  function palHex(id) { for (var i = 0; i < PALETTE.length; i++) if (PALETTE[i].id === id) return PALETTE[i].hex; return null; }

  /* ------------------------------------------------------------------ catalogul
     w × d × h = amprenta și înălțimea la scara 1 (mm). `on` = suprafața implicită.
     `m` = felul materialului (cer, fab, wood, leaf, metal, paper, stone): îl alege vizorul. */
  var CATALOG = {
    vase:     { w: 130, d: 130, h: 270, on: "shelf", c: "cream" },
    branch:   { w: 300, d: 300, h: 600, on: "shelf", c: "cream" },
    books:    { w: 260, d: 190, h: 100, on: "shelf", c: "terracotta" },
    bowl:     { w: 240, d: 240, h: 70,  on: "shelf", c: "sand" },
    ceramic:  { w: 150, d: 130, h: 200, on: "shelf", c: "stone" },
    sofa:     { w: 2200, d: 950, h: 780, on: "floor", c: "cream" },
    coffee:   { w: 1100, d: 600, h: 350, on: "floor", c: "stone" },
    rug:      { w: 2400, d: 1700, h: 15, on: "floor", c: "sand" },
    plant:    { w: 420, d: 420, h: 1150, on: "floor", c: "terracotta" },
    lamp:     { w: 350, d: 350, h: 1500, on: "floor", c: "cream" },
    tlamp:    { w: 250, d: 250, h: 450, on: "top", c: "cream" },
    cushion:  { w: 450, d: 130, h: 450, on: "top", c: "sage" },
    blanket:  { w: 1300, d: 500, h: 110, on: "top", c: "sand" },
    chair:    { w: 480, d: 540, h: 880, on: "floor", c: "sand" },
    pendant:  { w: 1800, d: 80, h: 2700, on: "floor", c: "bronze" }
  };
  var TYPES = Object.keys(CATALOG);

  /* primitive locale: s = box|cyl|sph, p = centrul (x,z față de ancoră, y de la suprafață), d = dimensiuni:
     box [lățime, înălțime, adâncime] (rd = rotunjire), cyl [rază sus, rază jos, înălțime], sph [rx, ry, rz]; rot = grade [x,y,z];
     c = "main" (culoarea aleasă) | "acc" (a doua, fixă) | "#rrggbb" fix */
  function B(p, d, m, c, rd, rot) { return { s: "box", p: p, d: d, m: m, c: c || "main", rd: rd || 0, rot: rot || null }; }
  function C(p, d, m, c, rot) { return { s: "cyl", p: p, d: d, m: m, c: c || "main", rot: rot || null }; }
  function S(p, d, m, c, rot) { return { s: "sph", p: p, d: d, m: m, c: c || "main", rot: rot || null }; }
  /* tonuri fixe, ca în clipuri */
  var OAKL = "#a98a63", LEAF = "#5f6f48", LEAF2 = "#76845a", PAPER = "#f1e6d0", BARK = "#6b5440", METAL = "#6f5a3d", BOOK2 = "#d9cdb6", BOOK3 = "#3d3a36";

  function prims(t) {
    switch (t) {
      case "vase": return [
        S([0, 100, 0], [64, 100, 64], "cer"), C([0, 232, 0], [30, 42, 76], "cer")];
      case "branch": {
        var o = [S([0, 78, 0], [58, 78, 58], "cer"), C([0, 190, 0], [26, 40, 70], "cer")];
        var st = [[-14, 0, 9, 420], [2, 0, -3, 480], [16, 0, -12, 380], [-6, 0, 22, 330]];
        st.forEach(function (q, i) {
          var y = 215 + q[3] / 2 * Math.cos(q[2] * Math.PI / 180), x = q[2] * 0 + Math.sin(-q[0] * Math.PI / 180) * q[3] / 2, z = Math.sin(q[2] * Math.PI / 180) * q[3] / 2;
          o.push(C([x, y, z], [3.5, 4.5, q[3]], "wood", BARK, [q[2], 0, q[0]]));
          o.push(S([x * 2, y + q[3] / 2 * 0.95, z * 2], [26, 38, 12], "leaf", i % 2 ? LEAF : LEAF2));
          o.push(S([x * 1.5, y + q[3] / 2 * 0.55, z * 1.5], [22, 32, 10], "leaf", i % 2 ? LEAF2 : LEAF));
        });
        return o;
      }
      case "books": return [
        B([0, 16, 0], [260, 32, 190], "paper", "main", 3),
        B([8, 46, -4], [240, 28, 176], "paper", BOOK2, 3, [0, 5, 0]),
        B([-6, 74, 2], [225, 26, 168], "paper", BOOK3, 3, [0, -4, 0])];
      case "bowl": return [
        C([0, 32, 0], [118, 54, 62], "cer"),
        C([0, 63, 0], [104, 104, 3], "cer", "#2f2a26")];
      case "ceramic": return [
        C([0, 6, 0], [40, 44, 12], "cer", "acc"), S([0, 105, 0], [72, 98, 62], "cer")];
      case "sofa": return [
        C([-1020, 30, -380], [24, 24, 60], "wood", BARK), C([1020, 30, -380], [24, 24, 60], "wood", BARK),
        C([-1020, 30, 380], [24, 24, 60], "wood", BARK), C([1020, 30, 380], [24, 24, 60], "wood", BARK),
        B([0, 210, 0], [2200, 300, 950], "fab", "main", 26),
        B([-620, 425, 70], [610, 130, 780], "fab", "main", 40), B([0, 425, 70], [610, 130, 780], "fab", "main", 40), B([620, 425, 70], [610, 130, 780], "fab", "main", 40),
        B([-620, 570, -330], [610, 340, 190], "fab", "main", 50, [-9, 0, 0]), B([0, 570, -330], [610, 340, 190], "fab", "main", 50, [-9, 0, 0]), B([620, 570, -330], [610, 340, 190], "fab", "main", 50, [-9, 0, 0]),
        B([-1015, 330, 20], [170, 540, 900], "fab", "main", 40), B([1015, 330, 20], [170, 540, 900], "fab", "main", 40)];
      case "coffee": return [
        B([0, 165, 0], [1100, 330, 600], "stone", "main", 6), B([0, 345, 0], [1100, 30, 600], "stone", "acc", 6)];
      case "rug": return [B([0, 7, 0], [2400, 14, 1700], "fab", "main", 4)];
      case "plant": return [
        C([0, 130, 0], [150, 118, 260], "cer", "acc"), C([0, 480, 0], [11, 13, 440], "wood", BARK),
        S([0, 640, 0], [150, 120, 140], "leaf", LEAF), S([-90, 840, 40], [120, 110, 110], "leaf", LEAF2), S([80, 900, -50], [130, 120, 120], "leaf", LEAF),
        S([10, 1020, 30], [110, 110, 100], "leaf", LEAF2), S([-30, 780, -90], [110, 100, 100], "leaf", LEAF)];
      case "lamp": return [
        C([0, 10, 0], [140, 140, 20], "metal", METAL), C([0, 670, 0], [11, 11, 1300], "metal", METAL),
        C([0, 1380, 0], [140, 175, 240], "paper", PAPER)];
      case "tlamp": return [
        S([0, 62, 0], [60, 62, 60], "cer"), C([0, 190, 0], [12, 12, 140], "metal", METAL),
        C([0, 330, 0], [78, 118, 150], "paper", PAPER)];
      case "cushion": return [B([0, 225, 0], [450, 450, 120], "fab", "main", 44, [-12, 0, 0])];
      case "chair": return [
        C([-195, 225, -205], [10, 8, 450], "wood", OAKL), C([195, 225, -205], [10, 8, 450], "wood", OAKL),
        C([-195, 225, 200], [10, 8, 450], "wood", OAKL), C([195, 225, 200], [10, 8, 450], "wood", OAKL),
        B([0, 492, 0], [470, 84, 500], "fab", "main", 32),
        B([0, 710, -228], [450, 380, 62], "fab", "main", 34, [-9, 0, 0])];
      /* lustră liniară: bară 1800 × 70 la 1700 mm de la pardoseală (≈ 950 mm peste blatul unei mese), două tije până la tavanul de 2700 mm; la alt tavan tijele rămân cele de aici (estimare) */
      case "pendant": return [
        C([-700, 2225, 0], [3, 3, 950], "metal", METAL), C([700, 2225, 0], [3, 3, 950], "metal", METAL),
        B([0, 1740, 0], [1800, 40, 76], "metal", "main", 8),
        B([0, 1716, 0], [1760, 8, 58], "paper", PAPER)];
      case "blanket": return [
        B([0, 28, 0], [1300, 56, 500], "fab", "main", 18), B([40, 80, 6], [1160, 46, 440], "fab", "acc", 16, [0, 3, 0])];
    }
    return [];
  }
  /* a doua culoare fixă a tipurilor care o cer (`acc`) */
  var ACC = { ceramic: "#cfc3ae", plant: "#cdbba0", coffee: "#d4c7b0", blanket: "#e9e1d2", bowl: "#2f2a26", books: "#d9cdb6" };

  /* ------------------------------------------------------------------ igienizare (D-252): intră orice, iese o listă curată */
  function num(v, lo, hi, dflt) { v = +v; if (!isFinite(v)) return dflt; return v < lo ? lo : v > hi ? hi : v; }
  function okId(s) { return typeof s === "string" && /^[A-Za-z0-9_-]{1,16}$/.test(s); }
  function okHex(s) { return typeof s === "string" && /^#[0-9a-fA-F]{6}$/.test(s); }
  function okColor(c) { return typeof c === "string" && (palHex(c) || okHex(c)) ? c : null; }
  function hexOf(c) { return palHex(c) || (okHex(c) ? c : "#cccccc"); }
  function nextId(list) {
    var used = {}, n = 1; (list || []).forEach(function (it) { used[it.id] = 1; });
    while (used["d" + n]) n++;
    return "d" + n;
  }
  /* o listă de elemente; elementele fără tip cunoscut se omit (se numără în `dropped`) */
  function sanitize(list, stat) {
    var out = [], used = {}, dropped = 0;
    if (!Array.isArray(list)) list = [];
    list.forEach(function (it) {
      if (out.length >= MAX_ITEMS) { dropped++; return; }
      if (!it || typeof it !== "object" || !Object.prototype.hasOwnProperty.call(CATALOG, it.t)) { dropped++; return; }
      var d = CATALOG[it.t], id = okId(it.id) && !used[it.id] ? it.id : null;
      if (!id) { var n = 1; while (used["d" + n]) n++; id = "d" + n; }
      used[id] = 1;
      var o = {
        id: id, t: it.t, c: okColor(it.c) || d.c,
        x: Math.round(num(it.x, -200000, 200000, 0) * 10) / 10, y: Math.round(num(it.y, -2000, 12000, 0) * 10) / 10, z: Math.round(num(it.z, -200000, 200000, 0) * 10) / 10,
        r: ((Math.round(num(it.r, -3600, 3600, 0)) % 360) + 360) % 360,
        s: Math.round(num(it.s, SCALE_MIN, SCALE_MAX, 1) * 100) / 100,
        on: ON.indexOf(it.on) >= 0 ? it.on : d.on, sn: it.sn === 0 || it.sn === false ? 0 : 1
      };
      if (okId(it.g)) o.g = it.g;
      out.push(o);
    });
    if (stat) stat.dropped = dropped;
    return out;
  }

  /* ------------------------------------------------------------------ suprafețe și ancorare */
  /* boxes = cutiile camerei (`roomBoxes()`): rafturile, capacele corpurilor și blaturile au fața de sus orizontală */
  function surfacesFromBoxes(boxes, floorPoly) {
    var out = [];
    (boxes || []).forEach(function (b) {
      if (!b || b.kind === "w") return;
      var r = b.rmRole;
      if (r !== "ripiano" && r !== "blat" && r !== "cielo") return;
      var x0 = +b.x0, x1 = +b.x1, z0 = +b.z0, z1 = +b.z1, y = +b.y1;
      if (!(isFinite(x0 + x1 + z0 + z1 + y)) || x1 - x0 < 80 || z1 - z0 < 80) return;
      out.push({ k: r === "ripiano" ? "shelf" : "top", x0: x0, x1: x1, z0: z0, z1: z1, y: y, mod: b.rmMod || null, src: r });
    });
    /* fața de sus a corpului de sub un blat nu e o suprafață de lucru: obiectul ar dispărea sub blat */
    var tops = out.filter(function (q) { return q.src === "blat"; });
    out = out.filter(function (q) { return !(q.src === "cielo" && tops.some(function (w) { return q.x1 > w.x0 && q.x0 < w.x1 && q.z1 > w.z0 && q.z0 < w.z1 && w.y > q.y - 5 && w.y < q.y + 150; })); });
    out.forEach(function (q) { delete q.src; });
    if (floorPoly && floorPoly.length >= 3) {
      var X0 = 1e12, X1 = -1e12, Z0 = 1e12, Z1 = -1e12;
      floorPoly.forEach(function (p) { X0 = Math.min(X0, p[0]); X1 = Math.max(X1, p[0]); Z0 = Math.min(Z0, p[1]); Z1 = Math.max(Z1, p[1]); });
      out.push({ k: "floor", x0: X0, x1: X1, z0: Z0, z1: Z1, y: 0, mod: null });
    }
    return out;
  }
  function footprint(it) { var d = CATALOG[it.t] || { w: 100, d: 100 }, s = it.s || 1, a = (it.r || 0) * Math.PI / 180;
    var w = d.w * s, h = d.d * s; return { w: Math.abs(w * Math.cos(a)) + Math.abs(h * Math.sin(a)), d: Math.abs(w * Math.sin(a)) + Math.abs(h * Math.cos(a)) }; }
  /* mută obiectul pe suprafața cea mai potrivită din categoria lui `on`: cea care îl conține (sau cea mai apropiată), la înălțimea cea mai apropiată; apoi îl ține în ea */
  function snap(it, surfaces) {
    var cand = (surfaces || []).filter(function (s) { return s.k === it.on; });
    if (!cand.length) return it;
    var best = null, bd = 1e18;
    cand.forEach(function (s) {
      var dx = it.x < s.x0 ? s.x0 - it.x : it.x > s.x1 ? it.x - s.x1 : 0, dz = it.z < s.z0 ? s.z0 - it.z : it.z > s.z1 ? it.z - s.z1 : 0;
      var dd = Math.hypot(dx, dz) * 4 + Math.abs(s.y - it.y) * 0.05;   /* mai întâi poziția în plan, apoi înălțimea */
      if (dd < bd) { bd = dd; best = s; }
    });
    var f = footprint(it), hw = f.w / 2, hd = f.d / 2, o = Object.assign({}, it);
    var cx = (best.x0 + best.x1) / 2, cz = (best.z0 + best.z1) / 2;
    o.x = best.x1 - best.x0 <= f.w ? cx : Math.max(best.x0 + hw, Math.min(best.x1 - hw, it.x));
    o.z = best.z1 - best.z0 <= f.d ? cz : Math.max(best.z0 + hd, Math.min(best.z1 - hd, it.z));
    o.y = best.y; o.sn = 1;
    return o;
  }

  /* ------------------------------------------------------------------ operațiile de editare (întorc liste noi; nu modifică intrarea) */
  function clone(list) { return JSON.parse(JSON.stringify(list || [])); }
  function find(list, id) { for (var i = 0; i < list.length; i++) if (list[i].id === id) return i; return -1; }
  /* id-urile cu tot cu grupul lor */
  function expand(list, ids) {
    var set = {}, grp = {};
    (ids || []).forEach(function (id) { var i = find(list, id); if (i >= 0) { set[id] = 1; if (list[i].g) grp[list[i].g] = 1; } });
    list.forEach(function (it) { if (it.g && grp[it.g]) set[it.id] = 1; });
    return Object.keys(set);
  }
  /* primul loc liber pentru `it`: pe suprafețele categoriei lui (în ordine: mijloc, apoi din pas în pas pe x), fără suprapunere cu obiectele de la aceeași înălțime */
  function freeSpot(it, list, surfaces) {
    var f = footprint(it), hw = f.w / 2, hd = f.d / 2;
    var order = [it.on].concat(ON.filter(function (o) { return o !== it.on; }));
    for (var oi = 0; oi < order.length; oi++) {
      var cand = surfaces.filter(function (s) { return s.k === order[oi]; });
      for (var ci = 0; ci < cand.length; ci++) {
        var s = cand[ci], z = (s.z0 + s.z1) / 2, W = s.x1 - s.x0;
        var xs = W <= f.w ? [(s.x0 + s.x1) / 2] : [], x;
        if (W > f.w) { xs.push((s.x0 + s.x1) / 2); for (x = s.x0 + hw; x <= s.x1 - hw + 0.1; x += 60) xs.push(x); }
        for (var xi = 0; xi < xs.length; xi++) {
          var ok = true;
          for (var li = 0; li < list.length && ok; li++) {
            var o = list[li]; if (Math.abs(o.y - s.y) > 60) continue;
            var g = footprint(o);
            if (Math.abs(o.x - xs[xi]) < (g.w + f.w) / 2 && Math.abs(o.z - z) < (g.d + f.d) / 2) ok = false;
          }
          if (ok) return { on: order[oi], x: xs[xi], z: z, y: s.y };
        }
      }
    }
    return null;
  }
  function add(list, t, opt, surfaces) {
    list = clone(list); opt = opt || {};
    if (!CATALOG[t] || list.length >= MAX_ITEMS) return { list: list, id: null };
    var d = CATALOG[t];
    var it = { id: nextId(list), t: t, c: okColor(opt.c) || d.c, x: +opt.x || 0, y: +opt.y || 0, z: +opt.z || 0, r: 0, s: 1, on: ON.indexOf(opt.on) >= 0 ? opt.on : d.on, sn: 1 };
    if (surfaces && surfaces.length && opt.x == null) {   /* fără poziție dată: primul loc liber de pe o suprafață din categorie (apoi din celelalte) */
      var spot = freeSpot(it, list, surfaces);
      if (spot) { it.on = spot.on; it.x = spot.x; it.z = spot.z; it.y = spot.y; }
    }
    if (surfaces && surfaces.length) it = snap(it, surfaces);
    list.push(it);
    return { list: list, id: it.id };
  }
  function patch(list, ids, fn, surfaces) {
    list = clone(list);
    expand(list, ids).forEach(function (id) {
      var i = find(list, id); if (i < 0) return;
      var o = fn(list[i]); if (surfaces && surfaces.length && o.sn !== 0) o = snap(o, surfaces); list[i] = o;
    });
    return sanitize(list);
  }
  /* axa: "x" | "y" | "z"; pasul în mm (cu semn). Pe y se renunță la ancorare (înălțime liberă) până la «Lipește» */
  function move(list, ids, axis, step, surfaces) {
    if (axis !== "x" && axis !== "y" && axis !== "z") return clone(list);
    step = +step; if (!isFinite(step)) return clone(list);
    return patch(list, ids, function (it) {
      var o = Object.assign({}, it); o[axis] = it[axis] + step; if (axis === "y") o.sn = 0; return o;
    }, surfaces);
  }
  function rotate(list, ids, deg, surfaces) {
    deg = +deg; if (!isFinite(deg)) return clone(list);
    return patch(list, ids, function (it) { return Object.assign({}, it, { r: it.r + deg }); }, surfaces);
  }
  function scale(list, ids, delta, surfaces) {
    delta = +delta; if (!isFinite(delta)) return clone(list);
    return patch(list, ids, function (it) { return Object.assign({}, it, { s: Math.max(SCALE_MIN, Math.min(SCALE_MAX, Math.round((it.s + delta) * 100) / 100)) }); }, surfaces);
  }
  function setColor(list, ids, c) {
    if (!okColor(c)) return clone(list);
    return patch(list, ids, function (it) { return Object.assign({}, it, { c: c }); });
  }
  function setOn(list, ids, on, surfaces) {
    if (ON.indexOf(on) < 0) return clone(list);
    return patch(list, ids, function (it) { return Object.assign({}, it, { on: on, sn: 1 }); }, surfaces);
  }
  function resnap(list, ids, surfaces) { return patch(list, ids, function (it) { return Object.assign({}, it, { sn: 1 }); }, surfaces); }
  function remove(list, ids) {
    list = clone(list); var del = {}; expand(list, ids).forEach(function (id) { del[id] = 1; });
    return list.filter(function (it) { return !del[it.id]; });
  }
  /* copiile se pun alături (deplasate pe x cu lățimea obiectului + 40 mm); un grup se copiază ca grup nou */
  function duplicate(list, ids, surfaces) {
    list = clone(list);
    var src = expand(list, ids), gmap = {}, newIds = [];
    src.forEach(function (id) {
      if (list.length >= MAX_ITEMS) return;
      var i = find(list, id); if (i < 0) return;
      var it = Object.assign({}, list[i]), w = (CATALOG[it.t].w || 100) * (it.s || 1);
      it.id = nextId(list); it.x = it.x + w + 40;
      if (it.g) { gmap[it.g] = gmap[it.g] || ("g" + (Object.keys(gmap).length + 1) + "_" + it.id); it.g = gmap[it.g]; }
      if (surfaces && surfaces.length && it.sn !== 0) it = snap(it, surfaces);
      list.push(it); newIds.push(it.id);
    });
    return { list: sanitize(list), ids: newIds };
  }
  function group(list, ids) {
    list = clone(list); var set = expand(list, ids);
    if (set.length < 2) return list;
    var g = "g" + set.join("").replace(/[^A-Za-z0-9]/g, "").slice(0, 12);
    set.forEach(function (id) { list[find(list, id)].g = g; });
    return sanitize(list);
  }
  function ungroup(list, ids) {
    list = clone(list);
    expand(list, ids).forEach(function (id) { delete list[find(list, id)].g; });
    return sanitize(list);
  }

  /* ------------------------------------------------------------------ istoric pentru «Anulează» (instantanee JSON, cel mult `max`) */
  function makeHistory(max) {
    max = max || 30; var stack = [];
    return {
      push: function (list) { var s = JSON.stringify(list || []); if (stack.length && stack[stack.length - 1] === s) return; stack.push(s); if (stack.length > max) stack.shift(); },
      undo: function () { var s = stack.pop(); return s == null ? null : JSON.parse(s); },
      size: function () { return stack.length; },
      clear: function () { stack.length = 0; }
    };
  }

  /* ------------------------------------------------------------------ rânduri informative (nu intră în distinctă, deviz sau piese) */
  function infoRows(list) {
    var by = {}, order = [];
    (list || []).forEach(function (it) {
      var k = it.t + "|" + it.c; if (!by[k]) { by[k] = { t: it.t, c: it.c, qty: 0, est: 1, info: 1 }; order.push(k); } by[k].qty++;
    });
    return order.map(function (k) { return by[k]; });
  }

  /* ------------------------------------------------------------------ transformarea unui obiect în primitive de lume (pentru vizor și teste) */
  function resolveColor(it, pc) { return pc === "main" ? hexOf(it.c) : pc === "acc" ? (ACC[it.t] || "#cdbba0") : (okHex(pc) ? pc : "#cccccc"); }
  function worldPrims(it) {
    var a = (it.r || 0) * Math.PI / 180, ca = Math.cos(a), sa = Math.sin(a), s = it.s || 1;
    return prims(it.t).map(function (q) {
      var x = q.p[0] * s, y = q.p[1] * s, z = q.p[2] * s;
      return { s: q.s, m: q.m, col: resolveColor(it, q.c), rd: (q.rd || 0) * s,
        pos: [it.x + x * ca + z * sa, it.y + y, it.z - x * sa + z * ca],
        d: q.d.map(function (v) { return v * s; }), rot: q.rot || null, ry: it.r || 0 };
    });
  }

  /* ------------------------------------------------------------------ ambientul camerei (p.look) */
  var FLOORS = ["herring", "straight", "tile", "concrete", "carpet"];
  var LIGHTS = ["day", "evening"];
  var WINS = ["left", "right", "off"];
  var WALL_TONES = ["#ddd7cb", "#e6e3dc", "#d6cfc0", "#c9c0ae", "#eae4d6", "#bcb8ad"];
  var CEIL_TONES = ["#f0ebe0", "#f6f3ec", "#e8e2d4"];
  var FLOOR_TONES = ["#a89272", "#b79f7c", "#8d7a66", "#c9b99a", "#6d5a48", "#b5ac9a"];
  var PRESETS = {
    riviera: { floor: "herring", floorTone: null, wall: null, ceil: null, light: "day", led: 1, win: "left" },
    neutral: { floor: "straight", floorTone: "#b5ac9a", wall: "#e6e3dc", ceil: "#f6f3ec", light: "day", led: 0.8, win: "left" },
    evening: { floor: "herring", floorTone: null, wall: "#d6cfc0", ceil: null, light: "evening", led: 1.5, win: "off" }
  };
  var PRESET_IDS = Object.keys(PRESETS);
  function sanitizeLook(l) {
    if (!l || typeof l !== "object" || Array.isArray(l)) return null;
    var o = {};
    o.floor = FLOORS.indexOf(l.floor) >= 0 ? l.floor : "herring";
    o.floorTone = okHex(l.floorTone) ? l.floorTone.toLowerCase() : null;
    o.wall = okHex(l.wall) ? l.wall.toLowerCase() : null;
    o.ceil = okHex(l.ceil) ? l.ceil.toLowerCase() : null;
    o.light = LIGHTS.indexOf(l.light) >= 0 ? l.light : "day";
    o.led = Math.round(num(l.led, 0.3, 2, 1) * 10) / 10;
    o.win = WINS.indexOf(l.win) >= 0 ? l.win : "left";
    if (typeof l.render === "boolean") o.render = l.render;
    if (PRESET_IDS.indexOf(l.preset) >= 0) o.preset = l.preset;
    return o;
  }
  function applyPreset(look, id) {
    if (!PRESETS[id]) return sanitizeLook(look) || defaultLook();
    var o = Object.assign({}, PRESETS[id], { preset: id });
    if (look && typeof look.render === "boolean") o.render = look.render;
    return sanitizeLook(o);
  }
  function defaultLook() { return sanitizeLook(PRESETS.riviera); }

  return {
    MAX_ITEMS: MAX_ITEMS, SCALE_MIN: SCALE_MIN, SCALE_MAX: SCALE_MAX, STEPS: STEPS, ON: ON,
    PALETTE: PALETTE, CATALOG: CATALOG, TYPES: TYPES, ACC: ACC,
    FLOORS: FLOORS, LIGHTS: LIGHTS, WINS: WINS, PRESETS: PRESETS, PRESET_IDS: PRESET_IDS,
    WALL_TONES: WALL_TONES, CEIL_TONES: CEIL_TONES, FLOOR_TONES: FLOOR_TONES,
    palHex: palHex, hexOf: hexOf, prims: prims, worldPrims: worldPrims, footprint: footprint,
    sanitize: sanitize, sanitizeLook: sanitizeLook, applyPreset: applyPreset, defaultLook: defaultLook,
    surfacesFromBoxes: surfacesFromBoxes, snap: snap, expand: expand,
    add: add, move: move, rotate: rotate, scale: scale, setColor: setColor, setOn: setOn, resnap: resnap,
    remove: remove, duplicate: duplicate, group: group, ungroup: ungroup,
    makeHistory: makeHistory, infoRows: infoRows
  };
});
