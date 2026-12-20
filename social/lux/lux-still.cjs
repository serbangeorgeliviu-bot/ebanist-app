/* Cadre-test gratuite ale unui set de lux, direct din camera 3D a aplicației (GL3D.capture), fără AI.
 *   node social/lux/lux-still.cjs <id> '[{"n":"a","yaw":-.4,"pitch":.2,"zoom":1,"led":true}, …]'   → vid-lux/stills/<id>/<n>.jpg
 * <id> = fișierul vid-lux/<id>.proj.json produs de lux-build.cjs. Camera: yaw, pitch, zoom; led: true/false (banda LED a corpurilor). */
const http = require("http"), fs = require("fs"), path = require("path");
let chromium; try { ({ chromium } = require("playwright")); } catch (e) { ({ chromium } = require("/opt/node-tools/node_modules/playwright")); }
const ROOT = path.resolve(__dirname, "../.."), id = process.argv[2], shots = JSON.parse(process.argv[3] || "[]");
const W = +(process.env.W || 540), H = +(process.env.H || 960);
const proj = JSON.parse(fs.readFileSync(path.join(ROOT, "vid-lux", id + ".proj.json"), "utf8"));
const out = path.join(ROOT, "vid-lux", "stills", id); fs.mkdirSync(out, { recursive: true });
const srv = http.createServer((q, r) => { let f = path.join(ROOT, decodeURIComponent(q.url.split("?")[0])); if (fs.existsSync(f) && fs.statSync(f).isDirectory()) f = path.join(f, "index.html");
  if (!fs.existsSync(f)) { r.statusCode = 404; return r.end(); } r.setHeader("content-type", { ".html": "text/html", ".js": "text/javascript", ".json": "application/json", ".css": "text/css", ".svg": "image/svg+xml", ".woff2": "font/woff2", ".webp": "image/webp", ".png": "image/png" }[path.extname(f)] || "application/octet-stream"); r.end(fs.readFileSync(f)); }).listen(0, async () => {
  const exe = process.env.CHROME_PATH || ["/usr/bin/google-chrome", "/opt/pw-browsers/chromium"].find(p => fs.existsSync(p));
  const b = await chromium.launch({ executablePath: exe, args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--no-sandbox"] });
  const ctx = await b.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 1 });
  await ctx.addInitScript(() => { try { localStorage.setItem("ebanist_lic", JSON.stringify({ kind: "stripe", key: "comp_TESTTESTTESTTESTTESTTEST", status: "active", activated: true, checkedAt: Date.now() })); } catch (e) {} });
  const pg = await ctx.newPage(); pg.on("pageerror", e => console.log("ERR", String(e).slice(0, 200))); pg.setDefaultTimeout(300000);
  await pg.goto(`http://127.0.0.1:${srv.address().port}/app/index.html?lang=en`); await pg.waitForFunction(() => window.MAT_LOADED === true); await pg.waitForTimeout(2500);
  await pg.locator("#btnIntroGo").click({ timeout: 1500 }).catch(() => {});
  await pg.evaluate(P => { closeSheets(); P.id = uid(); state.projects.unshift(P); state.activeId = P.id; Object.assign(state.settings, { matBody: P.pieces[0] && P.configs[Object.keys(P.configs)[0]].matBody, matFront: P.configs[Object.keys(P.configs)[0]].matFront, matBack: P.configs[Object.keys(P.configs)[0]].matBack });
    setView("build"); document.body.classList.add("vp-full"); $("bldView").classList.add("full"); GL3D.resize();
    const bx = roomBoxes(), RL = roomLayout(), fr = RL.frames, floor = fr.map(f => { const q = toRoom(f, 0, 0, 0); return [q.x, q.y]; });
    const sv = proj().survey.walls, last = fr[fr.length - 1], lw = +sv[sv.length - 1].len; if (fr.length === sv.length && lw > 0) { const e = toRoom(last, lw, 0, 0); floor.push([e.x, e.y]); }
    GL3D.set({ mode: "real", hw: false, holes: false, dims: false, edges: false, open: false, explode: 0 });
    const r0 = GL3D.render; GL3D.render = function (cfg, o) { return r0.call(this, cfg, Object.assign({}, o, { boxes: bx, room: { floor, tone: proj().floorTone }, leds: roomLeds() })); };
    window.__cfg = { matBody: state.settings.matBody, matFront: state.settings.matFront };
  }, proj);
  /* texturile decorurilor se încarcă asincron: primele capturi ies întunecate; încălzim și așteptăm să se stabilizeze */
  for (let k = 0; k < 3; k++) { await pg.evaluate(o => GL3D.capture(window.__cfg, Object.assign({ w: 270, h: 480, edges: false, warm: true }, o)).img, { yaw: 0, pitch: .1, zoom: 1.2, led: true }); await pg.waitForTimeout(3000); }
  for (const s of shots) {
    const src = await pg.evaluate(o => GL3D.capture(window.__cfg, Object.assign({ w: o.w, h: o.h, edges: false, warm: true }, o)).img, Object.assign({ w: W, h: H }, s, { led: s.led !== false }));
    fs.writeFileSync(path.join(out, s.n + ".jpg"), Buffer.from(src.split(",")[1], "base64")); console.log("ok", s.n);
  }
  await b.close(); srv.close();
});
