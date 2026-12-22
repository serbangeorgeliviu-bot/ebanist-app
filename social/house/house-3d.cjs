/* Scena 3D a vilei: compune cele 12 proiecte de set (vid-lux/<set>.proj.json) la offseturile din house-plan.json, cu pereți, podele, goluri de uși/ferestre, scară și gol de scară.
 *   node social/house/house-3d.cjs scene        → social/house/house-scene.json  (pereți/podele/goluri/scară, fără mobilier; pur, fără browser)
 *   node social/house/house-3d.cjs furniture    → vid-house/house-furniture.json (corpurile fiecărui set, din roomBoxes() al aplicației, mutate în coordonate de casă; cere Chromium + vid-lux/*.proj.json)
 *   node social/house/house-3d.cjs stills [EP…] → vid-house/stills/EPxx/*.jpg   (cadre statice per cameră cu lux-still.cjs, orbită aproximată din tastele traseului)
 * Starea: vizualizatorul (GL3D) randează o singură cameră odată și nu are încă camera de plimbare (cam:{eye,target,fov}, ramura feat-walk): scena întreagă e DATE aici,
 * iar cadrele sunt statice, per cameră. Cadrele de plimbare din tour-path.json se randează când vizualizatorul primește camera de plimbare. */
"use strict";
const fs = require("fs"), path = require("path"), cp = require("child_process");
const HP = require("./house-plan.cjs");
const ROOT = path.resolve(__dirname, "../.."), PLAN = JSON.parse(fs.readFileSync(path.join(__dirname, "house-plan.json"), "utf8"));
const FH = PLAN.floorHeight, SLAB = 200;
const rects = (a, b) => { /* a − b → până la 4 dreptunghiuri */
  const ix0 = Math.max(a.x0, b.x0), ix1 = Math.min(a.x1, b.x1), iz0 = Math.max(a.z0, b.z0), iz1 = Math.min(a.z1, b.z1);
  if (ix1 <= ix0 || iz1 <= iz0) return [a]; const o = [];
  if (iz0 > a.z0) o.push({ x0: a.x0, x1: a.x1, z0: a.z0, z1: iz0 }); if (iz1 < a.z1) o.push({ x0: a.x0, x1: a.x1, z0: iz1, z1: a.z1 });
  if (ix0 > a.x0) o.push({ x0: a.x0, x1: ix0, z0: iz0, z1: iz1 }); if (ix1 < a.x1) o.push({ x0: ix1, x1: a.x1, z0: iz0, z1: iz1 });
  return o;
};
const ceilOf = (w) => { const r = HP.roomById(PLAN, w.room); let h = r.h; HP.SIDES.forEach(s => HP.neighbours(PLAN, r, s).forEach(n => { h = Math.max(h, n.room.h); })); return h; };

function buildScene() {
  const rooms = PLAN.rooms.map(r => { const c = HP.roomRect(r), proj = r.spec ? HP.loadSpec(r.spec).id : null;
    return { id: r.id, name: r.name, set: r.set, spec: r.spec, floor: r.floor, rot: r.rot, origin: [c.x0, r.floor * FH, c.z0], size: [c.x1 - c.x0, r.h, c.z1 - c.z0], local: { w: r.w, d: r.d },
      proj: proj ? `vid-lux/${proj}.proj.json` : null, provisional: !!r.provisional }; });
  const boxes = [], add = (kind, floor, x0, x1, y0, y1, z0, z1, extra) => boxes.push(Object.assign({ kind, floor, x0: Math.round(x0), x1: Math.round(x1), y0: Math.round(y0 + floor * FH), y1: Math.round(y1 + floor * FH), z0: Math.round(z0), z1: Math.round(z1) }, extra || {}));
  /* podele / planșeu: sub fiecare cameră (+ golurile dintre camere se acoperă cu pereții), fără golul scării la etaj */
  for (const r of PLAN.rooms) { const c = HP.roomRect(r); let parts = [{ x0: c.x0, x1: c.x1, z0: c.z0, z1: c.z1 }];
    if (r.floor === 1) PLAN.voids.forEach(v => { parts = [].concat.apply([], parts.map(p => rects(p, v))); });
    parts.forEach(p => add("floor", r.floor, p.x0, p.x1, -SLAB, 0, p.z0, p.z1, { room: r.id })); }
  /* pereți cu goluri */
  const openingsOf = w => { const out = [], horiz = w.side === "N" || w.side === "S";
    const along = (px, pz) => horiz ? px : pz, plane = (px, pz) => horiz ? pz : px;
    PLAN.doors.forEach(d => { const a = HP.roomById(PLAN, d.a); if (a.floor !== w.floor) return; const p = HP.doorPoint(PLAN, d);
      if (p.x >= w.x0 - 1 && p.x <= w.x1 + 1 && p.z >= w.z0 - 1 && p.z <= w.z1 + 1) out.push({ id: d.id, kind: "door", a0: along(p.x, p.z) - d.w / 2, a1: along(p.x, p.z) + d.w / 2, y0: 0, y1: d.h }); });
    PLAN.windows.forEach(x => { const r = HP.roomById(PLAN, x.room); if (r.floor !== w.floor || w.kind === "int") return; const e = HP.edge(HP.roomRect(r), x.wall), o = HP.OUT[x.wall];
      const px = e.axis === "x" ? x.c : e.p + o[0] * 50, pz = e.axis === "x" ? e.p + o[1] * 50 : x.c;
      if (px >= w.x0 && px <= w.x1 && pz >= w.z0 && pz <= w.z1) out.push({ id: x.id, kind: "window", a0: x.c - x.w / 2, a1: x.c + x.w / 2, y0: x.sill, y1: x.sill + x.h }); });
    return { out, horiz, along, plane }; };
  const openings = [];
  PLAN.walls.forEach(w => {
    const H = w.kind === "rail" ? 1100 : ceilOf(w), { out, horiz } = openingsOf(w), lo = horiz ? w.x0 : w.z0, hi = horiz ? w.x1 : w.z1;
    const put = (a0, a1, y0, y1, k) => { if (a1 - a0 < 1 || y1 - y0 < 1) return; if (horiz) add("wall", w.floor, a0, a1, y0, y1, w.z0, w.z1, { wall: w.kind, room: w.room, part: k }); else add("wall", w.floor, w.x0, w.x1, y0, y1, a0, a1, { wall: w.kind, room: w.room, part: k }); };
    out.sort((p, q) => p.a0 - q.a0); let cur = lo;
    out.forEach(o => { put(cur, o.a0, 0, H, "pier"); if (o.y1 < H) put(o.a0, o.a1, o.y1, H, "lintel"); if (o.y0 > 0) put(o.a0, o.a1, 0, o.y0, "sill"); cur = Math.max(cur, o.a1); openings.push({ id: o.id, kind: o.kind, floor: w.floor, wall: w.kind, a0: o.a0, a1: o.a1, y0: o.y0, y1: o.y1 }); });
    put(cur, hi, 0, H, "pier");
  });
  /* scara: trepte pline (15 trepte × 260, contratreaptă 200), ultima treaptă atinge planșeul de sus */
  PLAN.stairs.forEach(s => { for (let k = 1; k <= s.treads; k++) add("stair", 0, s.x0, s.x1, 0, k * s.riser, s.z0 + (k - 1) * s.tread, s.z0 + k * s.tread, { stair: s.id, step: k }); });
  const dedup = new Map(); openings.forEach(o => dedup.set(o.id + o.floor, o));
  return { name: PLAN.name, units: "mm", axes: PLAN.axes, floorHeight: FH, source: "social/house/house-plan.json", rooms, boxes, openings: [...dedup.values()],
    stairs: PLAN.stairs.map(s => ({ id: s.id, x0: s.x0, z0: s.z0, x1: s.x1, z1: s.z1, risers: s.risers, riser: s.riser })), voids: PLAN.voids,
    transform: "local (x along w1, z into room) → house: rot 0: (x,z); 90: (d−z, x); 180: (w−x, d−z); 270: (z, w−x); then + origin. y of floor 1 += floorHeight.",
    furniture: "vid-house/house-furniture.json (node social/house/house-3d.cjs furniture)" };
}

/* ---------- mobilier (browser) ---------- */
async function furniture() {
  const http = require("http"); let chromium; try { ({ chromium } = require("playwright")); } catch (e) { ({ chromium } = require("/opt/node-tools/node_modules/playwright")); }
  const srv = http.createServer((q, r) => { let f = path.join(ROOT, decodeURIComponent(q.url.split("?")[0])); if (fs.existsSync(f) && fs.statSync(f).isDirectory()) f = path.join(f, "index.html");
    if (!fs.existsSync(f)) { r.statusCode = 404; return r.end(); } r.setHeader("content-type", { ".html": "text/html", ".js": "text/javascript", ".json": "application/json", ".css": "text/css", ".svg": "image/svg+xml", ".woff2": "font/woff2", ".webp": "image/webp", ".png": "image/png" }[path.extname(f)] || "application/octet-stream"); r.end(fs.readFileSync(f)); });
  await new Promise(r => srv.listen(0, r));
  const exe = process.env.CHROME_PATH || ["/usr/bin/google-chrome", "/opt/pw-browsers/chromium"].find(p => fs.existsSync(p));
  const b = await chromium.launch({ executablePath: exe, args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--no-sandbox"] });
  const out = { units: "mm", rooms: {} };
  for (const r of PLAN.rooms.filter(r => r.spec)) {
    const spec = HP.loadSpec(r.spec), pf = path.join(ROOT, "vid-lux", spec.id + ".proj.json"); if (!fs.existsSync(pf)) throw new Error("lipsește " + pf + " (node social/lux/lux-build.cjs " + r.spec.replace(/\.cjs$/, "") + ")");
    const proj = JSON.parse(fs.readFileSync(pf, "utf8")), ctx = await b.newContext({ viewport: { width: 640, height: 360 } });
    await ctx.addInitScript(() => { try { localStorage.setItem("ebanist_lic", JSON.stringify({ kind: "stripe", key: "comp_TESTTESTTESTTESTTESTTEST", status: "active", activated: true, checkedAt: Date.now() })); } catch (e) {} });
    const pg = await ctx.newPage(); pg.setDefaultTimeout(300000); await pg.goto(`http://127.0.0.1:${srv.address().port}/app/index.html?lang=en`); await pg.waitForFunction(() => window.MAT_LOADED === true); await pg.waitForTimeout(1500);
    await pg.locator("#btnIntroGo").click({ timeout: 1500 }).catch(() => {});
    const bx = await pg.evaluate(P => { closeSheets(); P.id = uid(); state.projects.unshift(P); state.activeId = P.id; setView("build"); return JSON.parse(JSON.stringify(roomBoxes() || [])); }, proj);
    await ctx.close();
    out.rooms[r.id] = { spec: spec.id, floor: r.floor, boxes: bx.map(q => {
      const p = HP.localToHouse(r, q.x0, q.z0), s = HP.localToHouse(r, q.x1, q.z1), pc = (q.pc || []).map(t => { const h = HP.localToHouse(r, t[0], t[1]); return [Math.round(h[0]), Math.round(h[1])]; });
      const o = { x0: Math.round(Math.min(p[0], s[0])), x1: Math.round(Math.max(p[0], s[0])), z0: Math.round(Math.min(p[1], s[1])), z1: Math.round(Math.max(p[1], s[1])), y0: Math.round(q.y0 + r.floor * FH), y1: Math.round(q.y1 + r.floor * FH), kind: q.kind, mat: q.mat, pc };
      if (q.matId) o.matId = q.matId; return o; }) };
    console.log("ok", r.id, out.rooms[r.id].boxes.length, "corpuri");
  }
  await b.close(); srv.close();
  fs.mkdirSync(path.join(ROOT, "vid-house"), { recursive: true }); fs.writeFileSync(path.join(ROOT, "vid-house", "house-furniture.json"), JSON.stringify(out));
}

/* ---------- cadre statice per cameră (orbită aproximată) ---------- */
function stills(which) {
  const TOUR = JSON.parse(fs.readFileSync(path.join(__dirname, "tour-path.json"), "utf8"));
  for (const e of TOUR.episodes.filter(e => !which.length || which.includes(e.id))) {
    const r = HP.roomById(PLAN, e.room), spec = HP.loadSpec(r.spec), cx = r.w / 2, cz = r.d / 2, cy = 1200;
    const shots = e.keys.filter(k => k.kind === "hook" && k.t === 0 || k.kind === "detail").slice(0, 4).map((k, i) => {
      const [lx, lz] = HP.houseToLocal(r, k.eye[0], k.eye[2]), dx = lx - cx, dz = lz - cz, dy = (k.eye[1] - r.floor * FH) - cy, dist = Math.hypot(dx, dz, dy) || 1;
      return { n: (i ? "d" + i : "hero") + "-" + k.id, yaw: +Math.atan2(dx, dz).toFixed(3), pitch: +Math.max(0.04, Math.min(0.35, Math.asin(dy / dist))).toFixed(3), zoom: i ? 1.5 : 1.2, led: true };
    });
    const res = cp.spawnSync("node", [path.join(ROOT, "social/lux/lux-still.cjs"), spec.id, JSON.stringify(shots)], { cwd: ROOT, encoding: "utf8", env: Object.assign({}, process.env, { W: "540", H: "960" }) });
    console.log(e.id, res.status === 0 ? "ok " + shots.length : "EROARE " + (res.stderr || "").slice(0, 200));
    const src = path.join(ROOT, "vid-lux", "stills", spec.id), dst = path.join(ROOT, "vid-house", "stills", e.id); fs.mkdirSync(dst, { recursive: true });
    shots.forEach(s => { const f = path.join(src, s.n + ".jpg"); if (fs.existsSync(f)) fs.copyFileSync(f, path.join(dst, s.n + ".jpg")); });
  }
}

const mode = process.argv[2] || "scene";
if (mode === "scene") { const sc = buildScene(); fs.writeFileSync(path.join(__dirname, "house-scene.json"), JSON.stringify(sc) + "\n"); console.log("ok: %d cutii (%d pereți), %d goluri", sc.boxes.length, sc.boxes.filter(b => b.kind === "wall").length, sc.openings.length); }
else if (mode === "furniture") furniture().catch(e => { console.error(e); process.exit(1); });
else if (mode === "stills") stills(process.argv.slice(3));
else { console.error("mod necunoscut"); process.exit(1); }
module.exports = { buildScene };
