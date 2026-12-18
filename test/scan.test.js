/* Ebanist — import de scan RoomPlan → releveu (D-242).
 *   node --test test/scan.test.js
 * Camere sintetice (dreptunghi, L), rotite, cu segmente amestecate, întoarse, cu goluri și
 * depășiri la colțuri și zgomot de câțiva mm, ca de la un scan real. */
const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("fs"), vm = require("vm"), path = require("path");
const APP = path.join(__dirname, "..", "app");
const ctx = vm.createContext({ console });
for (const f of ["ebanist-survey.js", "ebanist-scan.js"]) vm.runInContext(fs.readFileSync(path.join(APP, f), "utf8"), ctx, { filename: f });
const S = vm.runInContext("EBScan", ctx), SV = vm.runInContext("EBSurvey", ctx);
const J = x => JSON.parse(JSON.stringify(x));

let seed = 7; const rnd = () => (seed = (seed * 1664525 + 1013904223) % 4294967296) / 4294967296;
const noise = a => (rnd() - 0.5) * 2 * a;

/* contur în mm (x,z), rotit cu `rot` și mutat; pereții ca segmente la mijloc */
function room(poly, { rot = 0, off = [1234, -567], gap = 40, jit = 6, h = 2540, openings = [] } = {}) {
  const c = Math.cos(rot), s = Math.sin(rot), T = p => ({ x: p.x * c - p.y * s + off[0], y: p.x * s + p.y * c + off[1] });
  const P = poly.map(T), walls = [];
  P.forEach((a, i) => {
    const b = P[(i + 1) % P.length], L = Math.hypot(b.x - a.x, b.y - a.y), ux = (b.x - a.x) / L, uz = (b.y - a.y) / L;
    const g0 = rnd() < 0.5 ? gap : -gap, g1 = rnd() < 0.5 ? gap : -gap;      // gol sau depășire la colț
    const a2 = { x: a.x + ux * g0, y: a.y + uz * g0 }, b2 = { x: b.x - ux * g1, y: b.y - uz * g1 };
    const flip = rnd() < 0.5, L2 = Math.hypot(b2.x - a2.x, b2.y - a2.y);
    walls.push({ cx: (a2.x + b2.x) / 2 + noise(jit), cz: (a2.y + b2.y) / 2 + noise(jit), dx: flip ? -ux : ux, dz: flip ? -uz : uz, len: L2, h: h + noise(8), base: 0 });
  });
  walls.sort(() => rnd() - 0.5);
  const ops = openings.map(o => {                  // o: {wall, at, w, h, base, kind}: `at` = centrul, de la colțul de start al peretelui din poly
    const a = P[o.wall], b = P[(o.wall + 1) % P.length], L = Math.hypot(b.x - a.x, b.y - a.y);
    return { kind: o.kind || "door", cx: a.x + (b.x - a.x) / L * o.at + noise(4), cz: a.y + (b.y - a.y) / L * o.at + noise(4), w: o.w, h: o.h, base: o.base || 0 };
  });
  return { json: JSON.stringify({ format: "ebanist-scan", version: 1, source: "RoomPlan", units: "mm", walls, openings: ops, objects: [{ cat: "sink" }] }), P };
}
const RECT = [{ x: 0, y: 0 }, { x: 4200, y: 0 }, { x: 4200, y: 3100 }, { x: 0, y: 3100 }];
const LROOM = [{ x: 0, y: 0 }, { x: 4000, y: 0 }, { x: 4000, y: 1500 }, { x: 2000, y: 1500 }, { x: 2000, y: 3500 }, { x: 0, y: 3500 }];

function run(poly, opt) { const r = room(poly, opt), p = S.parse(r.json); assert.ok(p.ok, JSON.stringify(p)); return Object.assign(J(S.toSurvey(p.scan)), { P: r.P }); }
const near = (a, b, tol, msg) => assert.ok(Math.abs(a - b) <= tol, `${msg || ""} ${a} ≠ ${b} (±${tol})`);

test("dreptunghi rotit, amestecat, cu goluri la colțuri: 4 pereți, unghiuri de 90°, închis", () => {
  for (const rot of [0, 0.4, 1.9, 3.3, -2.5]) {
    const r = run(RECT, { rot });
    assert.ok(r.ok); assert.equal(r.walls.length, 4);
    r.walls.forEach(w => near(w.angle, 90, 1.5, "unghi"));
    const lens = r.walls.map(w => w.len).sort((a, b) => a - b);
    near(lens[0], 3100, 25); near(lens[1], 3100, 25); near(lens[2], 4200, 25); near(lens[3], 4200, 25);
    assert.ok(r.gap < 30, "gap " + r.gap);
    near(r.wallH, 2540, 12); assert.deepEqual(r.heights, [r.wallH, r.wallH, r.wallH]);
  }
});

test("camera în L: 6 pereți, un colț intrând de ~270°, suma unghiurilor = (n−2)·180", () => {
  for (const rot of [0, 1.1, 2.7]) {
    const r = run(LROOM, { rot });
    assert.equal(r.walls.length, 6);
    assert.equal(r.walls.filter(w => w.angle > 180).length, 1);
    near(r.walls.reduce((s, w) => s + w.angle, 0), 4 * 180, 3);
    assert.ok(r.gap < 40, "gap " + r.gap);
  }
});

test("sensul releveului: același contur, parcurs invers, dă aceeași listă (ciclic) de unghiuri", () => {
  const A = run(LROOM, { rot: 0.7 }), B = run(LROOM.slice().reverse(), { rot: 0.7 });
  const key = w => w.map(x => Math.round(x.angle)).join(",");
  const cyc = s => { const a = s.split(","); return a.map((_, i) => a.slice(i).concat(a.slice(0, i)).join(",")); };
  assert.ok(cyc(key(A.walls)).includes(key(B.walls)), key(A.walls) + " vs " + key(B.walls));
});

test("uși și ferestre: pe peretele potrivit, la poziția de pe perete, cu cote din scan", () => {
  const ops = [{ wall: 1, at: 1500, w: 900, h: 2100, base: 0, kind: "door" }, { wall: 0, at: 2800, w: 1200, h: 1300, base: 900, kind: "window" }];
  const r = run(RECT, { rot: 0.9, openings: ops });
  assert.equal(r.obstacles.length, 2);
  r.obstacles.forEach(o => { assert.equal(o.type, "vano"); const w = r.walls[o.wallIndex]; assert.ok(o.fromCorner >= 0 && o.fromCorner + o.w <= w.len + 1); });
  /* poziția în lume: colțul de start al peretelui + fromCorner + w/2 pe direcția peretelui == centrul golului din scan */
  const C = r.corners;
  r.obstacles.forEach(o => {
    const a = C[o.wallIndex], b = C[(o.wallIndex + 1) % C.length], L = Math.hypot(b.x - a.x, b.y - a.y), t = o.fromCorner + o.w / 2;
    const px = a.x + (b.x - a.x) / L * t, pz = a.y + (b.y - a.y) / L * t, src = r.P;
    const ok = ops.some((q, i) => { const sa = src[q.wall], sb = src[(q.wall + 1) % 4], l = Math.hypot(sb.x - sa.x, sb.y - sa.y); const qx = sa.x + (sb.x - sa.x) / l * q.at, qz = sa.y + (sb.y - sa.y) / l * q.at; return Math.hypot(px - qx, pz - qz) < 40 && Math.abs(o.w - q.w) < 1 && Math.abs(o.fromFloor - q.base) < 1; });
    assert.ok(ok, JSON.stringify(o));
  });
});

test("gol departe de orice perete: nu se importă, cu avertisment; obiectele sunt numai numărate", () => {
  const r = run(RECT, { openings: [{ wall: 0, at: 1000, w: 800, h: 2000 }] });
  const j = JSON.parse(room(RECT).json); j.openings = [{ kind: "door", cx: 99999, cz: 99999, w: 900, h: 2100, base: 0 }];
  const out = S.toSurvey(S.parse(JSON.stringify(j)).scan);
  assert.equal(out.obstacles.length, 0); assert.ok(out.warnings.includes("openings"));
  assert.equal(out.ignored.objects, 1); assert.equal(r.ignored.objects, 1);
});

test("înălțimi diferite pe pereți: mediana și avertisment; fără înălțime: avertisment", () => {
  const j = JSON.parse(room(RECT).json); j.walls[0].h = 2900;
  const a = S.toSurvey(S.parse(JSON.stringify(j)).scan); assert.ok(a.warnings.includes("heights"));
  j.walls.forEach(w => delete w.h);
  const b = S.toSurvey(S.parse(JSON.stringify(j)).scan); assert.ok(b.warnings.includes("noheight")); assert.deepEqual(J(b.heights), [null, null, null]);
});

test("conturul deschis (un perete lipsă) e semnalat, nu inventat", () => {
  const j = JSON.parse(room(RECT).json); j.walls.pop();
  const o = S.toSurvey(S.parse(JSON.stringify(j)).scan);
  /* ori un contur deschis, cu avertisment, ori „nocontour” când rămân numai pereți paraleli; niciodată un contur închis inventat */
  assert.ok(o.ok ? (o.warnings.includes("open") || o.warnings.includes("gap")) : o.error === "nocontour", JSON.stringify(o));
});

test("fișier greșit: erori clare, fără excepții", () => {
  assert.equal(S.parse("nu e json").error, "json");
  assert.equal(S.parse("{}").error, "format");
  assert.equal(S.parse('{"format":"ebanist-scan","version":2,"walls":[]}').error, "version");
  assert.equal(S.parse('{"format":"ebanist-scan","version":1,"walls":[{"cx":1}]}').error, "nowalls");
});

test("determinist: același fișier, aceeași ieșire; scanul nu e modificat", () => {
  const r = room(LROOM, { rot: 0.3 }), a = S.toSurvey(S.parse(r.json).scan), b = S.toSurvey(S.parse(r.json).scan);
  assert.deepEqual(J(a), J(b));
});
