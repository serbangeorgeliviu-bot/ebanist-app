/* Ebanist — camera din Releveu în 3D (D-330): pereții cu golurile tăiate și obstacolele ca volume, și fără nicio mobilă așezată.
 * Pur: primește releveul, lungimile pereților și `place(i,s,z)` (perete → cameră), întoarce cutii pentru vizor. Numai desen: nu intră în piese, distinctă sau ciocniri.
 * test/room3d.test.js */
(function (root) {
  "use strict";
  const TH = 80;                                             /* grosimea desenată a peretelui */
  const TYPES = ["presa", "interr", "tubo", "calorifero", "porta", "finestra", "vano", "nicchia", "colonna", "trave", "altro"];
  const OPEN = { porta: 1, finestra: 1, vano: 1, nicchia: 1 };
  /* adâncimea presupusă când nu e scrisă: se spune pe ecran (`guess`), nu se scrie în releveu */
  const DEPTH = { tubo: 60, calorifero: 100, colonna: 300, trave: 200, nicchia: 150, altro: 100 };
  const SIZE = { presa: 80, interr: 80, tubo: 60 };
  const MAT = { presa: "__whitemetal", interr: "__whitemetal", tubo: "__zinc", calorifero: "__whitemetal", colonna: "__plastic", trave: "__plastic", altro: "__nylongrey" };
  const num = v => (v == null || v === "" || !isFinite(+v) ? null : +v);
  const hasDepth = t => t in DEPTH;

  /* cotele unui obstacol, sau ce lipsește ca să se poată desena */
  function solve(o, L, H) {
    const type = TYPES.indexOf(o.type) >= 0 ? o.type : "altro", miss = [];
    const s = num(o.fromCorner), w = num(o.w) > 0 ? +o.w : SIZE[type] || null;
    let h = num(o.h) > 0 ? +o.h : SIZE[type] || null, y = num(o.fromFloor);
    if (type === "colonna") { if (y == null) y = 0; if (h == null) h = H - y; }
    if (type === "porta" && y == null) y = 0;
    if (type === "trave" && y == null && h != null) y = H - h;
    if (s == null) miss.push("fromCorner"); if (w == null) miss.push("w"); if (h == null) miss.push("h"); if (y == null) miss.push("fromFloor");
    if (miss.length) return { type, miss };
    const s0 = Math.max(0, s), s1 = Math.min(L, s + w), y0 = Math.max(0, y), y1 = Math.min(H, y + h);
    if (s1 - s0 < 1 || y1 - y0 < 1) return { type, miss: ["out"] };
    const d = num(o.d) > 0 ? +o.d : DEPTH[type] || 12;
    return { type, miss, s0, s1, y0, y1, d, guess: hasDepth(type) && !(num(o.d) > 0) };
  }

  /* peretele L×H fără goluri: dreptunghiuri care nu se suprapun, fâșiile vecine identice se unesc */
  function wallRects(L, H, holes) {
    const xs = [...new Set([0, L].concat(...holes.map(q => [q.s0, q.s1])))].sort((a, b) => a - b), out = [];
    let prev = null;
    for (let i = 0; i < xs.length - 1; i++) {
      const a = xs[i], b = xs[i + 1], m = (a + b) / 2, hs = holes.filter(q => q.s0 < m && q.s1 > m).sort((p, q) => p.y0 - q.y0), seg = [];
      let y = 0; hs.forEach(q => { if (q.y0 > y) seg.push([y, q.y0]); y = Math.max(y, q.y1); }); if (y < H) seg.push([y, H]);
      const k = JSON.stringify(seg);
      if (prev && prev.k === k) { prev.r.forEach(r => { r.s1 = b; }); continue; }
      prev = { k, r: seg.map(q => ({ s0: a, s1: b, y0: q[0], y1: q[1] })) }; out.push(...prev.r);
    }
    return out;
  }

  /* walls: [{id,L}], place(i,s,z) → {x,y}; z > 0 = spre cameră */
  function build(walls, H, obstacles, place) {
    const boxes = [], todo = [], guess = []; let drawn = 0;
    const put = (i, s0, s1, y0, y1, z0, z1, kind, matId, cut) => {
      const pc = [[s0, z1], [s1, z1], [s1, z0], [s0, z0]].map(q => { const p = place(i, q[0], q[1]); return [p.x, p.y]; }), X = pc.map(q => q[0]), Z = pc.map(q => q[1]);
      const b = { x0: Math.min(...X), x1: Math.max(...X), y0, y1, z0: Math.min(...Z), z1: Math.max(...Z), kind, pc }; if (matId) b.matId = matId;
      /* o bucată de perete tăiat e prismă, nu cutie: fără muchii teșite, rosturile dintre bucăți nu se văd */
      if (cut) b.prism3 = { A: [[pc[0], y0], [pc[1], y0], [pc[1], y1], [pc[0], y1]].map(q => [q[0][0], q[1], q[0][1]]), B: [[pc[3], y0], [pc[2], y0], [pc[2], y1], [pc[3], y1]].map(q => [q[0][0], q[1], q[0][1]]) };
      boxes.push(b);
    };
    (obstacles || []).forEach(o => { if (!walls.some(w => w.id === o.wall && w.L >= 50)) todo.push(o); });
    walls.forEach((w, i) => {
      if (!(w.L >= 50)) return;
      const list = [];
      (obstacles || []).forEach(o => { if (o.wall !== w.id) return; const q = solve(o, w.L, H); if (q.miss.length) { todo.push(o); return; } if (q.guess) guess.push(o); drawn++; list.push(q); });
      const rc = wallRects(w.L, H, list.filter(q => OPEN[q.type])); rc.forEach(r => put(i, r.s0, r.s1, r.y0, r.y1, -TH, 0, "w", null, rc.length > 1));
      list.forEach(q => {
        const { s0, s1, y0, y1, d } = q, f = Math.min(50, (s1 - s0) / 4, (y1 - y0) / 4);
        if (q.type === "vano") return;
        if (q.type === "nicchia") {
          put(i, s0, s1, y0, y1, -d - 20, -d, "w");
          if (d > TH) { put(i, s0 - 20, s0, y0, y1, -d, -TH, "w"); put(i, s1, s1 + 20, y0, y1, -d, -TH, "w"); put(i, s0, s1, y1, y1 + 20, -d, -TH, "w"); if (y0 > 0) put(i, s0, s1, y0 - 20, y0, -d, -TH, "w"); }
          return;
        }
        if (q.type === "porta" || q.type === "finestra") {
          const win = q.type === "finestra", F = (a, b, c, e) => put(i, a, b, c, e, -TH, 10, "p", "__whitemetal");
          F(s0, s0 + f, y0, y1); F(s1 - f, s1, y0, y1); F(s0 + f, s1 - f, y1 - f, y1); if (win) F(s0 + f, s1 - f, y0, y0 + f);
          if (win) put(i, s0 + f, s1 - f, y0 + f, y1 - f, -45, -37, "g"); else put(i, s0 + f, s1 - f, y0, y1 - f, -60, -20, "p", "__beech");
          return;
        }
        put(i, s0, s1, y0, y1, 0, d, "p", MAT[q.type]);
      });
    });
    return { boxes, todo, guess, drawn };
  }

  const API = { TH, TYPES, DEPTH, hasDepth, solve, wallRects, build };
  if (typeof module !== "undefined" && module.exports) module.exports = API;
  root.EBRoom3D = API;
})(typeof window !== "undefined" ? window : globalThis);
