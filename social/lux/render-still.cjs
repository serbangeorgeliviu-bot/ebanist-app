/* Cadre din camera 3D a unui set de lux, cu CAMERĂ LIBERĂ (eye/target/fov) și, la cerere, stilul «Render» (D-267): GL3D.capture(cfg,{cam,style}).
 *   node social/lux/render-still.cjs <id> '[{"n":"A","cam":{"eye":[x,y,z],"target":[x,y,z],"fov":40}}, …]' [--style render|schematic] [--out dir] [--w 1280 --h 720]
 * <id> = vid-lux/<id>.proj.json (node social/lux/lux-build.cjs <id>). Coordonate în mm, în sistemul camerei (ca roomBoxes()). `--info` tipărește peretii/podeaua. Fără AI, fără rețea. */
const http = require("http"), fs = require("fs"), path = require("path");
let chromium; try { ({ chromium } = require("playwright")); } catch (e) { ({ chromium } = require("/opt/node-tools/node_modules/playwright")); }
const ROOT = path.resolve(__dirname, "../..");
const arg = (k, d) => { const i = process.argv.indexOf("--" + k); return i > 0 ? process.argv[i + 1] : d; };
const id = process.argv[2], shots = JSON.parse(process.argv[3] && !process.argv[3].startsWith("--") ? process.argv[3] : "[]");
const STYLE = arg("style", "render"), W = +arg("w", 1280), H = +arg("h", 720), INFO = process.argv.includes("--info");
const PRE = arg("pre", null);
const BEFORE = arg("before", null);   /* JS rulat ÎNAINTE de roomBoxes(), ex. "roomOpen=1; roomOpenOnly=['I03|b0_1'];" */
const OUT = arg("out", path.join(ROOT, "vid-lux", "stills", id));
const proj = JSON.parse(fs.readFileSync(path.join(ROOT, "vid-lux", id + ".proj.json"), "utf8"));
fs.mkdirSync(OUT, { recursive: true });
const MIME = { ".html": "text/html", ".js": "text/javascript", ".json": "application/json", ".css": "text/css", ".svg": "image/svg+xml", ".woff2": "font/woff2", ".webp": "image/webp", ".png": "image/png", ".jpg": "image/jpeg" };
const srv = http.createServer((q, r) => { let f = path.join(ROOT, decodeURIComponent(q.url.split("?")[0])); if (fs.existsSync(f) && fs.statSync(f).isDirectory()) f = path.join(f, "index.html");
  if (!fs.existsSync(f)) { r.statusCode = 404; return r.end(); } r.setHeader("content-type", MIME[path.extname(f)] || "application/octet-stream"); r.end(fs.readFileSync(f)); }).listen(0, async () => {
  const exe = process.env.CHROME_PATH || ["/usr/bin/google-chrome", "/opt/pw-browsers/chromium"].find(p => fs.existsSync(p));
  const b = await chromium.launch({ executablePath: exe, args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--no-sandbox"] });
  const ctx = await b.newContext({ viewport: { width: 1000, height: 700 }, deviceScaleFactor: 1 });
  await ctx.addInitScript(() => { try { localStorage.setItem("ebanist_lic", JSON.stringify({ kind: "stripe", key: "comp_TESTTESTTESTTESTTESTTEST", status: "active", activated: true, checkedAt: Date.now() })); } catch (e) {} });
  const pg = await ctx.newPage(); pg.on("pageerror", e => console.log("ERR", String(e).slice(0, 300))); pg.on("console", m => { if (m.type() === "error" || /render/i.test(m.text())) console.log("console:", m.text().slice(0, 200)); }); pg.setDefaultTimeout(600000);
  await pg.goto(`http://127.0.0.1:${srv.address().port}/app/index.html?lang=en`); await pg.waitForFunction(() => window.MAT_LOADED === true); await pg.waitForTimeout(2500);
  await pg.locator("#btnIntroGo").click({ timeout: 1500 }).catch(() => {});
  if (BEFORE) await pg.evaluate(BEFORE);
  const info = await pg.evaluate(P => { closeSheets(); P.id = uid(); state.projects.unshift(P); state.activeId = P.id; const k0 = P.configs[Object.keys(P.configs)[0]]; Object.assign(state.settings, { matBody: k0.matBody, matFront: k0.matFront, matBack: k0.matBack });
    setView("build"); document.body.classList.add("vp-full"); $("bldView").classList.add("full"); GL3D.resize();
    const bx = roomBoxes(), RL = roomLayout(), fr = RL.frames, floor = fr.map(f => { const q = toRoom(f, 0, 0, 0); return [q.x, q.y]; });
    const sv = proj().survey.walls, last = fr[fr.length - 1], lw = +sv[sv.length - 1].len; if (fr.length === sv.length && lw > 0) { const e = toRoom(last, lw, 0, 0); floor.push([e.x, e.y]); }
    GL3D.set({ mode: "real", hw: false, holes: false, dims: false, edges: false, open: false, explode: 0 });
    const r0 = GL3D.render; GL3D.render = function (cfg, o) { return r0.call(this, cfg, Object.assign({}, o, { boxes: bx, room: { floor, tone: proj().floorTone }, leds: roomLeds() }, gl3dExtras())); };
    window.__cfg = { matBody: state.settings.matBody, matFront: state.settings.matFront };
    return { floor, wallsBox: bx.filter(b => b.kind === "w").map(b => [b.x0, b.x1, b.z0, b.z1, b.y1]), leds: roomLeds().length };
  }, proj);
  if (INFO) console.log(JSON.stringify(info));
  if (PRE) await pg.evaluate(PRE);
  const cap = o => pg.evaluate(o => { const r = GL3D.capture(window.__cfg, o); return r && r.img; }, o);
  for (let k = 0; k < 3; k++) { await cap({ w: 320, h: 180, edges: false, warm: true, led: true, style: STYLE === "render" ? "render" : undefined, cam: { eye: [3000, 1300, 4000], target: [3000, 1300, 0], fov: 50 } }); await pg.waitForTimeout(3000); }
  for (const s of shots) {
    const o = Object.assign({ w: W, h: H, edges: false, warm: STYLE !== "render", led: true }, s, STYLE === "render" ? { style: "render" } : {});
    const t0 = Date.now(), src = await cap(o);
    fs.writeFileSync(path.join(OUT, s.n + ".jpg"), Buffer.from(src.split(",")[1], "base64")); console.log("ok", s.n, (Date.now() - t0) + "ms");
  }
  await b.close(); srv.close();
});
