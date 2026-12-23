/* D-284: îndreptarea colii (10 mm pe latură) și 6 picioare de la 900 mm. `node --test trim.test.js` */
const test = require("node:test"), assert = require("node:assert/strict"), vm = require("vm"), fs = require("fs"), path = require("path");
const { appEngine } = require("./engine.js");
const ctx = { console, Math, Map, Set }; ctx.globalThis = ctx; vm.createContext(ctx);
vm.runInContext(fs.readFileSync(path.join(__dirname, "../app/ebanist-nest.js"), "utf8"), ctx);
const N = ctx.EBNest, P = (l, w, n, x) => Object.assign({ lung: l, larg: w, pz: n }, x);
const nest = (ps, trim, o) => { o = o || {}; return N.nest(ps, 2800, 2070, 4, o.stock || null, null, o.defects || [], o.groups || [], !!o.norot, trim); };
/* piesele stau în conturul util, nu se suprapun și au lama între ele */
function check(r, T) {
  for (const b of r.panels) {
    const t = b.trim; assert.ok(b.stock ? !t.x && !t.y : (t.x === T || t.x === 0) && (t.y === T || t.y === 0));
    b.rects.forEach((a, i) => {
      assert.ok(a.x >= t.x - 1e-6 && a.y >= t.y - 1e-6 && a.x + a.w <= b.L - t.x + 1e-6 && a.y + a.h <= b.W - t.y + 1e-6, "piesă în fâșia îndreptată");
      for (const c of b.rects.slice(i + 1)) assert.ok(a.x + a.w + 4 <= c.x + 1e-6 || c.x + c.w + 4 <= a.x + 1e-6 || a.y + a.h + 4 <= c.y + 1e-6 || c.y + c.h + 4 <= a.y + 1e-6, "lama între piese");
    });
    b.free.forEach(f => assert.ok(f.x >= t.x - 1 && f.y >= t.y - 1 && f.x + f.w <= b.L - t.x + 1 && f.y + f.h <= b.W - t.y + 1, "restul e fără marginea scoasă"));
  }
}
const cnt = r => r.panels.reduce((n, b) => n + b.rects.length, 0);
test("fără îndreptare planul e cel de dinainte", () => {
  const ps = [P(720, 560, 9), P(1900, 400, 5), P(962, 379, 7)];
  const a = nest(ps, 0), b = N.nest(ps, 2800, 2070, 4, null, null, [], [], false);
  assert.equal(JSON.stringify(a), JSON.stringify(b)); assert.equal(a.panels[0].trim.x, 0);
});
test("10 mm pe latură: nicio piesă în margine, niciuna pierdută", () => {
  let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (let k = 0; k < 60; k++) {
    const ps = Array.from({ length: 6 }, () => P(Math.round(100 + rnd() * 2700), Math.round(60 + rnd() * 1990), 1 + Math.floor(rnd() * 4), rnd() < .3 ? { grain: 1 } : {}));
    const tot = ps.reduce((n, x) => n + x.pz, 0), a = nest(ps, 0), r = nest(ps, 10); check(r, 10);
    assert.equal(r.skipped.length, a.skipped.length); assert.equal(cnt(r) + r.skipped.length, tot);
  }
});
test("piesa cât placa primește placa neîndreptată, numai pe direcția aceea", () => {
  const T = (l, w, x) => { const t = nest([P(l, w, 1, x)], 10).panels[0].trim; return [t.x, t.y]; };
  assert.deepEqual(T(2780, 2050), [10, 10]); assert.deepEqual(T(2790, 600), [0, 10]);
  assert.deepEqual(T(500, 2065, { grain: 1 }), [10, 0]); assert.deepEqual(T(2800, 2070), [0, 0]);
  assert.equal(nest([P(2801, 500, 1)], 10).skipped.length, 1);
});
test("restul din stoc nu se îndreaptă încă o dată", () => {
  const r = nest([P(900, 400, 1)], 10, { stock: [{ L: 900, W: 400, id: "s" }] }); assert.ok(r.panels[0].stock); check(r, 10); assert.equal(cnt(r), 1);
});
test("cu zone de defect: piesa le ocolește și pe coala îndreptată", () => {
  const D = [{ id: "d", sheet: 0, x: 0, y: 0, w: 300, h: 300 }], r = nest([P(700, 500, 8)], 10, { defects: D }); check(r, 10); assert.equal(cnt(r), 8);
  r.panels.forEach(b => b.rects.forEach(a => assert.ok(a.x >= 300 || a.y >= 300)));
});
const E = appEngine(); E.state.settings = { matOvr: {}, matAdd: require("./golden/cases.js").CAT, panelL: 2800, panelW: 2070, kerf: 4, trim: 10 };
const J = x => JSON.parse(JSON.stringify(x));
test("6 picioare de la 900 mm, 8 de la 1800, egal distanțate în 3D", () => {
  const base = { type: "standard", H: 720, P: 560, plinth: 100, support: "piedini", tram: 0, shelves: 1, drawers: 0, doors: 0, back: 1, matBody: "m19", matFront: "m19", matBack: "hdf3", front: "piena", shelfType: "mobile" };
  for (const [L, n] of [[600, 4], [899, 4], [900, 6], [1200, 6], [1799, 6], [1800, 8], [2600, 8]]) {
    const r = J(E.buildModule({ ...base, L })), row = r.pieces.find(x => x.elemento === "Piedino regolabile"), b = r.boxes.filter(x => x.role === "piedino");
    assert.equal(row.pz, n, L); assert.equal(b.length, n);
    const xs = [...new Set(b.map(x => +((x.x0 + x.x1) / 2).toFixed(3)))].sort((p, q) => p - q); assert.equal(xs.length, n / 2);
    assert.ok(Math.abs(xs[0] - 64) < .01 && Math.abs(xs[xs.length - 1] - (L - 64)) < .01);
    xs.slice(1).forEach((x, i) => assert.ok(Math.abs(x - xs[i] - (L - 128) / (n / 2 - 1)) < .01, "distanțe egale"));
  }
});
test("piesa care oricum se taie în două încape pe placa îndreptată", () => {
  const s = E.splitSegments(3600, 560, [], 2800, 2070, 10); assert.equal(s[0].len, 2780); assert.equal(s[0].len + s[1].len, 3600);
  assert.equal(E.splitSegments(3600, 560, [], 2800, 2070)[0].len, 2800); assert.equal(E.splitSegments(2795, 560, [], 2800, 2070, 10), null);
});
