/* Ebanist — imaginile și clipurile secțiunii „How to” (D-315).
   Totul iese din aplicația din acest repo: nimic desenat de mână. Rețetele stau în site-src/howto/cap/<categorie>.cjs:
     module.exports = { <id>: { demo:"bedroom", wide:false, go: async (p,h)=>{…}, ring:"#btnX", clip: async (p,h)=>{…} } }
   demo  = kitchen | living | bedroom | null (null = exemplul de la prima pornire); wide = ecran de PC (1280×800) în loc de telefon
   go    = aduce aplicația în starea de fotografiat; ring = selectorul încercuit (opțional)
   clip  = gesturile filmate după go (opțional, 5–12 secunde); posterul e imaginea
   h     = { L, tap(sel), show(sel), wait(ms), fill(sel,val), view(name) }
   Rulare: NODE_PATH=test/node_modules node site-src/tools/howto-capture.cjs [--lang ro,en] [--cat cut] [--id btnSaw] [--out dir] [--jobs 2]
   Ieșire: site/howto/<lang>/<id>.webp + <id>.mp4 (fără sunet).                                                          */
const { chromium } = require("playwright"), http = require("http"), fs = require("fs"), path = require("path"), os = require("os"), { execFileSync } = require("child_process");
const ROOT = path.resolve(__dirname, "../.."), arg = (k, d) => { const i = process.argv.indexOf("--" + k); return i < 0 ? d : process.argv[i + 1]; };
const LANGS = arg("lang", "en,ro,it,fr,de,pl,es").split(","), CAT = arg("cat", ""), ID = arg("id", ""), OUT = path.resolve(arg("out", path.join(ROOT, "site/howto"))), JOBS = +arg("jobs", 2);
const DIR = path.join(ROOT, "site-src/howto/cap");
const MIME = { ".js": "text/javascript", ".html": "text/html", ".json": "application/json", ".css": "text/css", ".woff2": "font/woff2", ".webp": "image/webp", ".avif": "image/avif", ".png": "image/png", ".svg": "image/svg+xml" };
const RING = "position:fixed;z-index:99999;pointer-events:none;border:3px solid #ff5a1f;border-radius:14px;box-shadow:0 0 0 4px rgba(255,255,255,.9),0 0 0 8px rgba(255,90,31,.35)";
function helpers(p, L) {
  const wait = ms => p.waitForTimeout(ms);
  const show = async sel => { await p.evaluate(s => { const e = document.querySelector(s); if (!e) throw new Error("fără element: " + s); for (let d = e.closest("details"); d; d = d.parentElement && d.parentElement.closest("details")) d.open = true; e.scrollIntoView({ block: "center" }); }, sel); await wait(350); };
  /* atingere vizibilă în clip: un cerc unde apasă degetul, apoi clicul adevărat */
  const tap = async sel => { await show(sel); await p.evaluate(s => { const r = document.querySelector(s).getBoundingClientRect(), d = document.createElement("div"); d.className = "howto-tap"; d.style.cssText = `position:fixed;z-index:99999;pointer-events:none;left:${r.left + r.width / 2 - 22}px;top:${r.top + r.height / 2 - 22}px;width:44px;height:44px;border-radius:50%;background:rgba(255,90,31,.45);border:2px solid #fff`; document.body.appendChild(d); setTimeout(() => d.remove(), 650); }, sel); await wait(450); await p.evaluate(s => document.querySelector(s).click(), sel); await wait(700); };
  const fill = async (sel, v) => { await show(sel); await p.evaluate(([s, v]) => { const e = document.querySelector(s); e.value = v; e.dispatchEvent(new Event("input", { bubbles: true })); e.dispatchEvent(new Event("change", { bubbles: true })); }, [sel, String(v)]); await wait(500); };
  const view = async v => { await p.evaluate(v => { closeSheets(); setView(v); }, v); await wait(900); };
  return { L, tap, show, wait, fill, view };
}
async function one(b, base, L, id, r) {
  const wide = !!r.wide, c = await b.newContext({ viewport: wide ? { width: 1280, height: 800 } : { width: 390, height: 844 }, deviceScaleFactor: wide ? 1.25 : 2, isMobile: !wide, hasTouch: !wide });
  await c.addInitScript(() => { try { localStorage.setItem("ebanist_ui", "full"); localStorage.setItem("ebanist_lic", JSON.stringify({ kind: "stripe", key: "comp_TESTTESTTESTTESTTESTTEST", status: "active", activated: true, checkedAt: Date.now() })); } catch (e) {} window.print = () => {}; });
  const p = await c.newPage(), errs = []; p.on("pageerror", e => errs.push(String(e).slice(0, 160)));
  const dir = path.join(OUT, L); fs.mkdirSync(dir, { recursive: true });
  try {
    await p.goto(`${base}/app/index.html?lang=${L}`); await p.waitForFunction(() => window.MAT_LOADED === true && state.seenIntro, null, { timeout: 30000 });
    await p.evaluate(async d => { if (d) await demoLoad(d); closeSheets(); }, r.demo || null); await p.waitForTimeout(700);
    const h = helpers(p, L); await r.go(p, h); await p.waitForTimeout(2800);   // notificările scurte dispar
    if (r.ring) await p.evaluate(([s, css]) => { const e = document.querySelector(s); if (!e) throw new Error("inel fără element: " + s); const q = e.getBoundingClientRect(); if (!q.width || q.bottom < 0 || q.top > innerHeight) throw new Error("inel în afara ecranului: " + s); const d = document.createElement("div"); d.id = "howtoRing"; d.style.cssText = css + `;left:${q.left - 6}px;top:${q.top - 6}px;width:${q.width + 12}px;height:${q.height + 12}px`; document.body.appendChild(d); }, [r.ring, RING]);
    const png = path.join(os.tmpdir(), `howto-${process.pid}-${L}-${id}.png`); await p.screenshot({ path: png });
    execFileSync("ffmpeg", ["-y", "-loglevel", "error", "-i", png, "-vf", `scale=${wide ? 1280 : 640}:-2`, "-c:v", "libwebp", "-quality", "74", path.join(dir, id + ".webp")]); fs.unlinkSync(png);
    if (r.clip) {
      await p.evaluate(() => { const d = document.getElementById("howtoRing"); if (d) d.remove(); });
      const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "howto-")), fr = [], cdp = await c.newCDPSession(p);
      cdp.on("Page.screencastFrame", f => { const n = path.join(tmp, fr.length + ".jpg"); fs.writeFileSync(n, Buffer.from(f.data, "base64")); fr.push([n, f.metadata.timestamp]); cdp.send("Page.screencastFrameAck", { sessionId: f.sessionId }).catch(() => {}); });
      await cdp.send("Page.startScreencast", { format: "jpeg", quality: 85, maxWidth: wide ? 1280 : 780, maxHeight: 1688, everyNthFrame: 2 });
      await p.waitForTimeout(500); await r.clip(p, h); await p.waitForTimeout(900); await cdp.send("Page.stopScreencast"); const end = Date.now() / 1000;
      if (fr.length < 2) throw new Error("clip fără cadre");
      const list = path.join(tmp, "l.txt"); fs.writeFileSync(list, fr.map((f, i) => `file '${f[0]}'\nduration ${Math.max(.02, (i + 1 < fr.length ? fr[i + 1][1] : end) - f[1]).toFixed(3)}`).join("\n") + `\nfile '${fr[fr.length - 1][0]}'\n`);
      execFileSync("ffmpeg", ["-y", "-loglevel", "error", "-f", "concat", "-safe", "0", "-i", list, "-vf", `fps=15,scale=${wide ? 960 : 480}:-2`, "-c:v", "libx264", "-crf", "29", "-preset", "slow", "-pix_fmt", "yuv420p", "-movflags", "+faststart", "-an", path.join(dir, id + ".mp4")]); fs.rmSync(tmp, { recursive: true });
    }
    console.log("✓", L, id, errs.length ? "ERORI JS " + errs.join("|") : ""); return !errs.length;
  } catch (e) { console.log("✗", L, id, String(e.message).split("\n")[0]); return false; } finally { await c.close(); }
}
(async () => {
  const s = http.createServer((q, r) => { const f = path.resolve(ROOT, "." + path.posix.normalize("/" + decodeURIComponent(q.url.split("?")[0]))); if (!f.startsWith(ROOT + path.sep)) { r.writeHead(404); return r.end(); } fs.readFile(f, (e, d) => { r.writeHead(e ? 404 : 200, { "content-type": MIME[path.extname(f)] || "application/octet-stream" }); r.end(d); }); }).listen(0); await new Promise(z => s.on("listening", z));
  const b = await chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"] }), base = `http://127.0.0.1:${s.address().port}`, q = [];
  for (const f of fs.readdirSync(DIR).filter(f => f.endsWith(".cjs") && (!CAT || f === CAT + ".cjs"))) { const R = require(path.join(DIR, f)); for (const id in R) if (!ID || ID.split(",").includes(id)) for (const L of LANGS) q.push([L, id, R[id]]); }
  let bad = 0; await Promise.all(Array.from({ length: JOBS }, async () => { while (q.length) { const x = q.shift(); if (!await one(b, base, ...x)) bad++; } }));
  await b.close(); s.close(); console.log(bad ? `${bad} nereușite` : "toate reușite"); process.exit(bad ? 1 : 0);
})();
