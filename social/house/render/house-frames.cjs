/* Cadre din casa 3D pentru un episod (camera de plimbare, D-262): GL3D.capture(cfg, {cam}) pe scena casei (pereți, tavane, podea, mobilier din proiectele de set).
 *   node social/house/render/house-frames.cjs EP01 <W> <H> <outDir> [--fps 30] [--rooms hall,living] [--stride N --offset K] [--only t0-t1] [--flutes 0|1] [--stills t1,t2,…]
 * Scrie <outDir>/f<NNNNN>.jpg, N = cadrul global (t·fps); sare ferestrele „app” ale episodului (cadrele acelea vin din interfața reală).
 * Tastele pot fi recadrate în <EP>-keys.json (același id și t ca în tour-path.json); acolo și `openAt` (corpuri deschise, cu dizolvare) și `flutes` (fereastra de timp a lamelelor).
 * Cere vid-lux/<spec>.proj.json (node social/lux/lux-build.cjs <spec>). Fără AI, fără rețea. */
"use strict";
const http = require("http"), fs = require("fs"), path = require("path");
let chromium; try { ({ chromium } = require("playwright")); } catch (e) { ({ chromium } = require("/opt/node-tools/node_modules/playwright")); }
const ROOT = path.resolve(__dirname, "../../.."), HP = require("../house-plan.cjs");
const WC = (() => { const ctx = {}; ctx.self = ctx; require("vm").createContext(ctx); require("vm").runInContext(fs.readFileSync(path.join(ROOT, "app/ebanist-walkcam.js"), "utf8"), ctx); return ctx.EBWalkCam; })();
const PLAN = JSON.parse(fs.readFileSync(path.join(__dirname, "../house-plan.json"), "utf8")), SCENE = JSON.parse(fs.readFileSync(path.join(__dirname, "../house-scene.json"), "utf8"));
const TOUR = JSON.parse(fs.readFileSync(path.join(__dirname, "../tour-path.json"), "utf8"));
const arg = (k, d) => { const i = process.argv.indexOf("--" + k); return i > 0 ? process.argv[i + 1] : d; };
const epId = process.argv[2], W = +process.argv[3], H = +process.argv[4], OUT = process.argv[5], FPS = +arg("fps", 30);
const ROOMS = arg("rooms", "hall,living").split(","), STRIDE = +arg("stride", 1), OFFSET = +arg("offset", 0), ONLY = arg("only", null), STILLS = arg("stills", null), FLUTES_ON = arg("flutes", "1") === "1";
const EP = TOUR.episodes.find(e => e.id === epId); if (!EP) throw new Error("episod necunoscut " + epId);
const ADJ = path.join(__dirname, epId + "-keys.json"), ADJJ = fs.existsSync(ADJ) ? JSON.parse(fs.readFileSync(ADJ, "utf8")) : {};
if (ADJJ.keys) EP.keys = EP.keys.map(k => { const a = ADJJ.keys.find(x => x.id === k.id); return a ? Object.assign({}, k, a) : k; });
const OPENAT = ADJJ.openAt || [];

/* ---- camera: taste → rulări separate la fiecare „cut” ---- */
function runs(keys) { const out = []; keys.forEach(k => { if (k.cut || !out.length) out.push([]); out[out.length - 1].push({ t: k.t, eye: k.eye, target: k.target, fov: k.fov, ease: k.ease }); }); return out; }
const RUNS = runs(EP.keys);
const PORTRAIT = H > W, WIDEN = +arg("widen", PORTRAIT ? 1.4 : 1);   /* fov-ul din taste e vertical, gândit pe 16:9; pe portret îl lărgim (tan½ × WIDEN, max 96°) ca să încapă un modul întreg */
function camAt(t) { let r = RUNS[0]; for (const q of RUNS) if (t >= q[0].t) r = q; const c = WC.sample(r, t);
  if (WIDEN !== 1) c.fov = Math.min(96, 2 * Math.atan(Math.tan(c.fov * Math.PI / 360) * WIDEN) * 180 / Math.PI); return c; }
const inInsert = t => (EP.inserts || []).some(i => t >= i.t0 && t < i.t1);
const endHouse = Math.max.apply(null, EP.events.filter(e => e.kind !== "endcard").map(e => e.t1));
const sstep = u => { u = Math.max(0, Math.min(1, u)); return u * u * (3 - 2 * u); };
/* corpurile deschise la t: { open:[nume], mix:{nume: a} } — în fereastra [t−d, t+d] starea se dizolvă (a ∈ (0,1)) */
function openState(t) { const open = [], mix = {}; OPENAT.forEach(o => { let a = sstep((t - (o.t - o.d)) / (2 * o.d)); if (o.until != null) a *= 1 - sstep((t - (o.until - o.untilD)) / (2 * o.untilD)); if (a >= 1) open.push(o.mod); else if (a > 0) mix[o.mod] = a; }); return { open, mix }; }

/* ---- scena ---- */
function wallBox(b, camBox) {
  const cx = (b.x0 + b.x1) / 2, cz = (b.z0 + b.z1) / 2; let n;
  if (cx >= camBox.x1) n = [1, 0]; else if (cx <= camBox.x0) n = [-1, 0]; else if (cz >= camBox.z1) n = [0, 1]; else n = [0, -1];
  const pc = n[0] === 1 ? [[b.x0, b.z0], [b.x0, b.z1], [b.x1, b.z1], [b.x1, b.z0]] : n[0] === -1 ? [[b.x1, b.z0], [b.x1, b.z1], [b.x0, b.z1], [b.x0, b.z0]]
    : n[1] === 1 ? [[b.x0, b.z0], [b.x1, b.z0], [b.x1, b.z1], [b.x0, b.z1]] : [[b.x0, b.z1], [b.x1, b.z1], [b.x1, b.z0], [b.x0, b.z0]];
  return { kind: "w", x0: b.x0, x1: b.x1, y0: b.y0, y1: b.y1, z0: b.z0, z1: b.z1, pc, mat: null };
}
async function main() {
  const srv = http.createServer((q, r) => { let f = path.join(ROOT, decodeURIComponent(q.url.split("?")[0])); if (fs.existsSync(f) && fs.statSync(f).isDirectory()) f = path.join(f, "index.html");
    if (!fs.existsSync(f)) { r.statusCode = 404; return r.end(); } r.setHeader("content-type", { ".html": "text/html", ".js": "text/javascript", ".json": "application/json", ".css": "text/css", ".svg": "image/svg+xml", ".woff2": "font/woff2", ".webp": "image/webp", ".png": "image/png" }[path.extname(f)] || "application/octet-stream"); r.end(fs.readFileSync(f)); });
  await new Promise(r => srv.listen(0, r));
  const exe = process.env.CHROME_PATH || ["/usr/bin/google-chrome", "/opt/pw-browsers/chromium"].find(p => fs.existsSync(p));
  const b = await chromium.launch({ executablePath: exe, args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--no-sandbox"] });
  const ctx = await b.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 1 });
  await ctx.addInitScript(() => { try { localStorage.setItem("ebanist_lic", JSON.stringify({ kind: "stripe", key: "comp_TESTTESTTESTTESTTESTTEST", status: "active", activated: true, checkedAt: Date.now() })); } catch (e) {} });
  const pg = await ctx.newPage(); pg.on("pageerror", e => console.log("ERR", String(e).slice(0, 200))); pg.setDefaultTimeout(900000);
  await pg.goto(`http://127.0.0.1:${srv.address().port}/app/index.html?lang=en`); await pg.waitForFunction(() => window.MAT_LOADED === true); await pg.waitForTimeout(2500);
  await pg.locator("#btnIntroGo").click({ timeout: 1500 }).catch(() => {});
  /* mobilier + LED per cameră, în coordonate de casă; fiecare corp în stare închisă și deschisă („Ante aperte” din Camera în 3D) */
  const mods = {}, staticBoxes = [], leds = [], FH = PLAN.floorHeight, FLUTED = new Set(), MIRROR = new Set();
  for (const rid of ROOMS) {
    const r = HP.roomById(PLAN, rid), spec = HP.loadSpec(r.spec), proj = JSON.parse(fs.readFileSync(path.join(ROOT, "vid-lux", spec.id + ".proj.json"), "utf8"));
    const got = await pg.evaluate(P => { closeSheets(); P.id = uid(); state.projects.unshift(P); state.activeId = P.id; setView("build"); roomOpen = 0; const c = JSON.parse(JSON.stringify(roomBoxes() || [])); roomOpen = 1; let o = []; try { o = JSON.parse(JSON.stringify(roomBoxes() || [])); } finally { roomOpen = 0; }
      return { c, o, leds: JSON.parse(JSON.stringify(roomLeds() || [])) }; }, proj);
    Object.keys(proj.configs || {}).forEach(nm => { const c = proj.configs[nm]; if (c.flute) FLUTED.add(nm); if (c.mirror) MIRROR.add(nm); });
    const T = (x, z) => HP.localToHouse(r, x, z);
    const conv = list => list.map(q => { const p = T(q.x0, q.z0), s = T(q.x1, q.z1), o = Object.assign({}, q, { x0: Math.min(p[0], s[0]), x1: Math.max(p[0], s[0]), z0: Math.min(p[1], s[1]), z1: Math.max(p[1], s[1]) });
      if (q.pc) o.pc = q.pc.map(t => T(t[0], t[1]));
      if (q.prism3) { const tr = P => P.map(v => { const h = T(v[0], v[2]); return [h[0], v[1], h[1]]; }); const A = tr(q.prism3.A), B = tr(q.prism3.B), all = A.concat(B); o.prism3 = { A, B };
        o.x0 = Math.min.apply(null, all.map(v => v[0])); o.x1 = Math.max.apply(null, all.map(v => v[0])); o.z0 = Math.min.apply(null, all.map(v => v[2])); o.z1 = Math.max.apply(null, all.map(v => v[2])); }
      return o; });
    const cc = conv(got.c), oo = conv(got.o);
    cc.forEach(q => { const k = q.rmMod || "_"; (mods[k] = mods[k] || { c: [], o: [] }).c.push(q); });
    oo.forEach(q => { const k = q.rmMod || "_"; (mods[k] = mods[k] || { c: [], o: [] }).o.push(q); });
    got.leds.forEach(l => { const a = T(l.a[0], l.a[1]), bb = T(l.b[0], l.b[1]), n0 = T(l.a[0] + (l.n ? l.n[0] : 0), l.a[1] + (l.n ? l.n[1] : 1)), n1 = T(l.a[0], l.a[1]);
      leds.push(Object.assign({}, l, { a, b: bb, n: [n0[0] - n1[0], n0[1] - n1[1]] })); });
  }
  /* modul lux (D-242) desenează lamele pe TOATE ușile pline; rigarea din model e `cfg.flute`: celelalte uși (flute:0, oglinda) și toate cadrele din afara ferestrei de timp rămân netede */
  /* oglinda pe ușă (cfg.mirror, D-202): 3D-ul camerei desenează ușa cu materialul frontului; pentru cadru o desenăm ca ce e în model, oglinda argintată 4 mm (specchio_4) */
  Object.keys(mods).forEach(k => ["c", "o"].forEach(s => mods[k][s].forEach(q => {
    if (q.rmRole === "frontale" && q.kind === "f" && !q.sub && (!FLUTES_ON || !FLUTED.has(q.rmMod))) q.sub = "plain";
    if (MIRROR.has(q.rmMod) && q.rmRole === "frontale") { q.matId = "specchio_4"; q.mat = "specchio_4"; q.sub = "plain"; } })));
  const camBox = { x0: 2000, x1: 5300, z0: 100, z1: 1600 };   /* unde poate sta camera: orientarea „normalei” a fiecărui perete îl ține neșters (WALL_FADE) */
  const sel = SCENE.boxes.filter(q => q.floor === 0 && q.kind === "wall" && ROOMS.some(id => { const r = HP.roomById(PLAN, id), c = HP.roomRect(r); return q.x1 > c.x0 - 260 && q.x0 < c.x1 + 260 && q.z1 > c.z0 - 260 && q.z0 < c.z1 + 260; }));
  const walls = sel.map(q => wallBox(q, camBox));
  /* tavane: de la înălțimea camerei la fața inferioară a planșeului de deasupra */
  const ceil = ROOMS.map(id => { const r = HP.roomById(PLAN, id), c = HP.roomRect(r); const w = wallBox({ x0: c.x0, x1: c.x1, z0: c.z0, z1: c.z1, y0: r.h, y1: FH }, { x0: -1e9, x1: 1e9, z0: -1e9, z1: -1e9 }); w.pc = [[c.x0, c.z0], [c.x1, c.z0], [c.x1, c.z1], [c.x0, c.z1]]; return w; });
  const rects = ROOMS.map(id => HP.roomRect(HP.roomById(PLAN, id)));
  const z0 = Math.min.apply(null, rects.map(c => c.z0));
  const hall = HP.loadSpec(HP.roomById(PLAN, ROOMS[0]).spec);
  const floor = ROOMS.length === 1 ? [[rects[0].x0, rects[0].z0], [rects[0].x1, rects[0].z0], [rects[0].x1, rects[0].z1], [rects[0].x0, rects[0].z1]] : (() => { const hr = rects[0], o = rects.slice(1); const ox1 = Math.max.apply(null, o.map(c => c.x1)), oz1 = Math.max.apply(null, o.map(c => c.z1)), ox0 = Math.min.apply(null, o.map(c => c.x0));
    return [[hr.x0, z0], [ox1, z0], [ox1, oz1], [ox0, oz1], [ox0, hr.z1], [hr.x0, hr.z1]]; })();
  await pg.evaluate(S => { window.__V = S; const cfg0 = proj().configs ? Object.values(proj().configs)[0] : {}; window.__cfg = { matBody: cfg0.matBody || state.settings.matBody, matFront: cfg0.matFront || state.settings.matFront, handles: "push" };   /* push-to-open: fără mânere inventate de viewer pe fronturile camerei */
    Object.assign(state.settings, window.__cfg); document.body.classList.add("vp-full"); $("bldView").classList.add("full");
    const st = document.createElement("style"); st.textContent = "#vp3d{position:fixed!important;left:0;top:0;width:" + innerWidth + "px!important;height:" + innerHeight + "px!important;margin:0!important}"; document.head.appendChild(st); GL3D.resize();
    GL3D.set({ mode: "real", hw: false, holes: false, dims: false, edges: false, open: false, explode: 0, lux: true });
    window.__open = new Set(); window.__boxes = () => S.stat.concat([].concat.apply([], Object.keys(S.mods).map(k => window.__open.has(k) ? S.mods[k].o : S.mods[k].c)));
    const r0 = GL3D.render; GL3D.render = function (cfg, o) { return r0.call(this, cfg, Object.assign({}, o, { boxes: window.__boxes(), room: { floor: S.floor, tone: S.tone }, leds: S.leds })); }; },
  { stat: walls.concat(ceil), mods, floor, tone: hall.floorTone, leds });
  /* un cadru: starea corpurilor deschise + dizolvare (două capturi amestecate pe canvas) */
  const shot = (cam, w, h, st) => pg.evaluate(async o => {
    const cap = open => { window.__open = new Set(open); return GL3D.capture(window.__cfg, { w: o.w, h: o.h, edges: false, warm: true, led: true, cam: o.cam }).img; };
    const mixK = Object.keys(o.mix);
    if (!mixK.length) return cap(o.open);
    const A = cap(o.open), B = cap(o.open.concat(mixK)), im = s => new Promise(r => { const i = new Image(); i.onload = () => r(i); i.src = s; });
    const [ia, ib] = [await im(A), await im(B)], cv = document.createElement("canvas"); cv.width = o.w; cv.height = o.h; const g = cv.getContext("2d");
    g.drawImage(ia, 0, 0); g.globalAlpha = o.mix[mixK[0]]; g.drawImage(ib, 0, 0); return cv.toDataURL("image/jpeg", 0.92);
  }, { w, h, cam, open: st.open, mix: st.mix });
  /* încălzire: texturile se încarcă asincron */
  for (let k = 0; k < 3; k++) { await shot(camAt(0), 480, 270, { open: [], mix: {} }); await pg.waitForTimeout(3000); }
  await shot(camAt(0), W, H, { open: [], mix: {} });
  fs.mkdirSync(OUT, { recursive: true });
  const save = (name, src) => fs.writeFileSync(path.join(OUT, name), Buffer.from(src.split(",")[1], "base64"));
  if (STILLS) { for (const t of STILLS.split(",").map(Number)) { save("s" + String(Math.round(t * 100)).padStart(5, "0") + ".jpg", await shot(camAt(t), W, H, openState(t))); console.log("still", t); } }
  else {
    const [a0, a1] = ONLY ? ONLY.split("-").map(Number) : [0, endHouse];
    const total = Math.round(endHouse * FPS); let n = 0; const t0 = Date.now();
    for (let i = 0; i < total; i++) { const t = i / FPS; if (t < a0 || t >= a1 || inInsert(t)) continue; if ((i % STRIDE) !== OFFSET) continue;
      save("f" + String(i).padStart(5, "0") + ".jpg", await shot(camAt(t), W, H, openState(t))); n++; if (n % 20 === 0) console.log("frames", n, "i=" + i, ((Date.now() - t0) / n / 1000).toFixed(2) + " s/cadru"); }
    console.log("gata", n, "cadre");
  }
  await b.close(); srv.close();
}
main().catch(e => { console.error(e); process.exit(1); });
