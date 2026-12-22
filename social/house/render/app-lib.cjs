/* Bază comună pentru capturile din aplicația REALĂ (Playwright pe app/index.html), proiectul holului încărcat din vid-lux/hol-calma.proj.json. */
const http = require("http"), fs = require("fs"), path = require("path");
let chromium; try { ({ chromium } = require("playwright")); } catch (e) { ({ chromium } = require("/opt/node-tools/node_modules/playwright")); }
const ROOT = path.resolve(__dirname, "../../..");
const MIME = { ".html": "text/html", ".js": "text/javascript", ".json": "application/json", ".css": "text/css", ".svg": "image/svg+xml", ".woff2": "font/woff2", ".png": "image/png", ".jpg": "image/jpeg", ".webmanifest": "application/json" };
function serve() {
  return new Promise(res => {
    const srv = http.createServer((q, r) => { let f = path.join(ROOT, decodeURIComponent(q.url.split("?")[0])); if (fs.existsSync(f) && fs.statSync(f).isDirectory()) f = path.join(f, "index.html");
      if (!fs.existsSync(f)) { r.statusCode = 404; return r.end(); } r.setHeader("content-type", MIME[path.extname(f)] || "application/octet-stream"); fs.createReadStream(f).pipe(r); });
    srv.listen(0, "127.0.0.1", () => res(srv));
  });
}
async function open({ w, h, dpr = 1, video = null, lang = "en" }) {
  const srv = await serve();
  const exe = process.env.CHROME_PATH || ["/usr/bin/google-chrome", "/opt/pw-browsers/chromium"].find(p => fs.existsSync(p));
  const b = await chromium.launch({ executablePath: exe, args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--no-sandbox"] });
  const opts = { viewport: { width: w, height: h }, deviceScaleFactor: dpr };
  if (video) opts.recordVideo = { dir: video, size: { width: w, height: h } };
  const ctx = await b.newContext(opts);
  await ctx.addInitScript(() => { try { localStorage.setItem("ebanist_lic", JSON.stringify({ kind: "stripe", key: "comp_TESTTESTTESTTESTTESTTEST", status: "active", activated: true, checkedAt: Date.now() })); localStorage.setItem("ebanist_intro_seen", "1"); } catch (e) {} });
  const pg = await ctx.newPage(); pg.on("pageerror", e => console.log("ERR", String(e).slice(0, 200))); pg.setDefaultTimeout(120000);
  await pg.goto(`http://127.0.0.1:${srv.address().port}/app/index.html?lang=${lang}`); await pg.waitForFunction(() => window.MAT_LOADED === true); await pg.waitForTimeout(1500);
  await pg.locator("#btnIntroGo").click({ timeout: 1500 }).catch(() => {});
  return { b, ctx, pg, srv, close: async () => { await ctx.close(); await b.close(); srv.close(); } };
}
async function loadProject(pg, name) {
  const proj = JSON.parse(fs.readFileSync(path.join(ROOT, "vid-lux", name + ".proj.json"), "utf8"));
  await pg.evaluate(P => { closeSheets(); P.id = uid(); state.projects.unshift(P); state.activeId = P.id; }, proj);
  return proj;
}
const loadHall = pg => loadProject(pg, "hol-calma");
module.exports = { open, loadHall, loadProject, ROOT };
