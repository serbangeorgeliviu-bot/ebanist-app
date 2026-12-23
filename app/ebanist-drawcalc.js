/* =====================================================================
   Ebanist — Calculator de sertare (D-222). Modul pur: fără DOM, fără stare.
   ---------------------------------------------------------------------
   Idee din clipul @rozrys_pl („Kalkulator szuflad”): ai deja corpurile și
   vrei doar piesele sertarelor — fund, spate (și lateralele la lemn),
   cu cotele de debitare. Aici NU există o a doua formulă: fiecare grup de
   sertare trece prin motorul aplicației (`build` = buildModule), pe un corp
   `standard` fără uși, iar piesele sertarelor se citesc din rândurile lui.
   Deci cotele sunt identice cu cele din proiect (un singur loc de cotă,
   drawerPlan), la 0,1 mm.

   ctx = { build(cfg) → rezultatul lui buildModule, drawSys(id) → sistemul,
           ids: [id sisteme], t: grosimea corpului pentru estimarea înălțimii (mm) }
   rând  = { w: lățimea EXTERIOARĂ a corpului (mm), d: adâncimea (mm), sys: id,
             nl?: lungimea nominală dorită, sets: [{ n: număr sertare, h: cod înălțime
             (metal: «N», «M», «K»…) sau înălțimea frontului în mm (lemn) }] }
   ===================================================================== */
(function (root) {
  "use strict";

  var GAP = 3;           // rostul dintre fronturi (DRAW_GAP din aplicație)
  var BODY_T = 19;       // grosimea implicită a proiectului nou (D-42); numai pentru estimarea înălțimii corpului

  function r1(x) { return Math.round(x * 10) / 10; }

  /* sistemele care se pot calcula: cele cu cutie (nu «numai frontal») */
  function systems(ctx) {
    var out = [];
    (ctx.ids || []).forEach(function (id) {
      var s = ctx.drawSys(id);
      if (!s || s.none) return;
      var codes = [];
      if (s.metal && s.hs) Object.keys(s.hs).forEach(function (c) { codes.push({ code: c, h: s.hs[c] }); });
      codes.sort(function (a, b) { return a.h - b.h; });
      out.push({ id: id, metal: !!s.metal, brand: s.brand || "", codes: codes, nl: (s.nl || []).slice(), headroom: s.headroom || 0 });
    });
    return out;
  }

  /* numele rândului din distinta aplicației → rolul piesei în sertar */
  function kindOf(name) {
    name = String(name || "");
    if (/^Frontale cassetto/i.test(name)) return "front";
    if (/^Fondo cassetto/i.test(name)) return "base";
    if (/^Retro cassetto/i.test(name)) return "back";
    if (/^Fronte\/Retro cassetto/i.test(name)) return "fb";
    if (/^Fianco cassetto/i.test(name)) return "side";
    return null;
  }

  function baseCfg(row, set, H) {
    var c = { name: "calc", type: "standard", L: row.w, H: H, P: row.d, plinth: 0, tram: 0, shelves: 0, doors: 0,
              drawers: set.n, back: 1, hang: 0, drawerSys: row.sys, drawerDist: "uguali" };
    if (row.nl > 0) c.secDrawerNL = [row.nl];
    return c;
  }

  /* un grup de sertare identice dintr-un corp */
  function calcSet(ctx, row, set) {
    var s = ctx.drawSys(row.sys), n = Math.max(1, Math.min(8, set.n | 0));
    var res = { n: n, code: null, parts: [], warn: [], ok: false };
    if (!s || s.none) { res.warn.push({ k: "dcNoSys" }); return res; }
    var want;                                   // înălțimea frontului pe care o vrem
    if (s.metal) {
      var hv = s.hs && s.hs[set.h];
      if (!hv) { res.warn.push({ k: "dcNoCode" }); return res; }
      want = Math.ceil(hv + (s.headroom || 0)) + 1;
    } else {
      want = Math.max(+set.h || 0, s.minFront || 0, 80);
    }
    var t = ctx.t || BODY_T;
    var H = n * want + (n - 1) * GAP + 4 + 2 * t + 4, b = null, plan = null;
    for (var i = 0; i < 6; i++) {
      var cfg = baseCfg(row, set, H);
      if (s.metal) cfg.drawerH = set.h;
      try { b = ctx.build(cfg); } catch (e) { res.warn.push({ k: "dcFail" }); return res; }   // ex.: catalogul de materiale încă neîncărcat
      plan = b && b.draws && b.draws[0] && b.draws[0].plan;
      if (!plan || !plan.fronts || !plan.fronts.length) break;
      var got = plan.fronts[0].h;
      if (s.metal ? got >= want - 0.01 : Math.abs(got - want) < 0.6) break;
      H += (want - got) * n + (s.metal ? 0.5 : 0);
    }
    if (!plan) { res.warn.push({ k: "dcFail" }); return res; }
    (plan.warn || []).forEach(function (w) { res.warn.push(w); });
    if (!plan.ok) return res;
    res.ok = true; res.code = plan.hcode || null; res.nl = plan.nl; res.sideH = plan.sideH || null;
    res.frontH = r1(plan.fronts[0].h); res.clear = plan.clear;
    (b.pieces || []).forEach(function (p) {
      var k = kindOf(p.elemento);
      if (!k) return;
      res.parts.push({ k: k, name: p.elemento, lung: p.lung, larg: p.larg, pz: p.pz, bordo: p.bordo || "", mat: p.mat || null, sp: p.sp });
    });
    return res;
  }

  /* toate rândurile → grupuri calculate + lista de piese însumată */
  function calc(ctx, rows, opt) {
    opt = opt || {};
    var groups = [], parts = [];
    (rows || []).forEach(function (row, ri) {
      (row.sets || []).forEach(function (set, si) {
        if (!(set.n > 0)) return;
        var g = calcSet(ctx, row, set);
        g.row = ri; g.set = si; g.sys = row.sys; g.w = row.w; g.d = row.d;
        groups.push(g);
        if (!g.ok) return;
        g.parts.forEach(function (p) {
          if (p.k === "front" && !opt.fronts) return;
          parts.push(Object.assign({ row: ri, set: si }, p));
        });
      });
    });
    return { groups: groups, parts: merge(parts) };
  }

  /* piese identice (același rol, aceleași cote, același cant) se adună */
  function merge(parts) {
    var map = {}, out = [];
    parts.forEach(function (p) {
      var key = [p.k, r1(p.lung), r1(p.larg), p.bordo, p.mat || "", p.sp || ""].join("|");
      if (!map[key]) { map[key] = Object.assign({}, p, { pz: 0 }); out.push(map[key]); }
      map[key].pz += p.pz;
    });
    var order = { front: 0, base: 1, back: 2, fb: 3, side: 4 };
    out.sort(function (a, b) { return (order[a.k] - order[b.k]) || (b.lung * b.larg - a.lung * a.larg); });
    return out;
  }

  /* "2L+2C" → { nL, nC } (capete lungi / scurte) — același sens ca bandCount din aplicație */
  function bands(bordo) {
    var s = String(bordo || ""), nl = 0, nc = 0, m;
    var re = /(\d)\s*([LC])/gi;
    while ((m = re.exec(s))) { if (m[2].toUpperCase() === "L") nl += +m[1]; else nc += +m[1]; }
    return { nL: nl, nC: nc };
  }

  /* suprafața (m²) și cantul (ml) ale pieselor tăiate din placă */
  function totals(parts) {
    var area = 0, edge = 0, pcs = 0;
    parts.forEach(function (p) {
      area += p.lung * p.larg * p.pz / 1e6;
      var b = bands(p.bordo);
      edge += (b.nL * p.lung + b.nC * p.larg) * p.pz / 1000;
      pcs += p.pz;
    });
    return { area: Math.round(area * 1000) / 1000, edge: Math.round(edge * 100) / 100, pcs: pcs };
  }

  /* CSV pentru debitare: un rând pe piesă */
  /* `lab` = {head:[6 titluri], kind:fn(k), mat:fn(m)} în limba aleasă; fără el, coloanele tehnice de dinainte */
  function csv(parts, sep, lab) {
    sep = sep || ";"; lab = lab || {};
    var kn = lab.kind || String, mn = lab.mat || String;
    var rows = [(lab.head || ["tip", "lungime", "latime", "buc", "cant", "material"]).join(sep)];
    parts.forEach(function (p) { rows.push([kn(p.k), r1(p.lung), r1(p.larg), p.pz, p.bordo, p.mat ? mn(p.mat) : ""].join(sep)); });
    return rows.join("\n");
  }

  var api = { systems: systems, calc: calc, calcSet: calcSet, merge: merge, totals: totals, bands: bands, csv: csv, kindOf: kindOf };
  root.EBDrawCalc = api;
  if (typeof module !== "undefined" && module.exports) module.exports = api;
})(typeof self !== "undefined" ? self : this);
