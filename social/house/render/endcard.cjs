/* Banner final (end card) comun tuturor episoadelor: node social/house/render/endcard.cjs <next-teaser> [tag] [imagine-teaser] → vid-house/endcard/end_{16x9,9x16}.mp4 (5 s, fade + zoom lent) */
const fs = require("fs"), path = require("path"), cp = require("child_process");
let chromium; try { ({ chromium } = require("playwright")); } catch (e) { ({ chromium } = require("/opt/node-tools/node_modules/playwright")); }
const ROOT = path.resolve(__dirname, "../../.."), OUT = path.join(ROOT, "vid-house", "endcard"); fs.mkdirSync(OUT, { recursive: true });
const next = process.argv[2] || "", tag = process.argv[3] ? "_" + process.argv[3] : "", nextImg = process.argv[4] && fs.existsSync(process.argv[4]) ? fs.readFileSync(process.argv[4]).toString("base64") : "";
const QR = (() => { const m = { exports: {} }; new Function("module", "exports", fs.readFileSync(path.join(ROOT, "app/ebanist-qr.js"), "utf8"))(m, m.exports); return m.exports; })(), PLAY = "https://play.google.com/store/apps/details?id=com.domusrenov.ebanist";
const qr = QR.svg(PLAY, { level: "M", border: 2 }).replace("<svg ", '<svg width="100%" height="100%" ');
const mark = fs.readFileSync(path.join(ROOT, "app/icons/ebanist-mark.svg"), "utf8").replace(/width="[\d.]+" height="[\d.]+"/, 'width="100%" height="100%"');
const b64 = f => fs.readFileSync(path.join(ROOT, "fonts", f)).toString("base64"), badge = fs.readFileSync(path.join(__dirname, "google-play-badge.png")).toString("base64");
const CSS = `@font-face{font-family:F;font-weight:400;src:url(data:font/woff2;base64,${b64("site-fraunces-400.woff2")})}
@font-face{font-family:F;font-style:italic;font-weight:400;src:url(data:font/woff2;base64,${b64("site-fraunces-400-italic.woff2")})}
@font-face{font-family:I;font-weight:400;src:url(data:font/woff2;base64,${b64("site-inter-tight-400.woff2")})}
@font-face{font-family:I;font-weight:600;src:url(data:font/woff2;base64,${b64("site-inter-tight-600.woff2")})}`;
const html = P => `<html><style>${CSS}*{margin:0;box-sizing:border-box}body{width:${P ? 1080 : 1920}px;height:${P ? 1920 : 1080}px;background:radial-gradient(ellipse at 50% 35%,#5a4332 0%,#2B2520 62%,#1c1815 100%);color:#EAE4DA;font-family:I;display:flex;align-items:center;justify-content:center}
.c{display:flex;flex-direction:${P ? "column" : "row"};align-items:center;gap:${P ? 70 : 110}px;text-align:${P ? "center" : "left"}}
.l{display:flex;flex-direction:column;align-items:${P ? "center" : "flex-start"};gap:${P ? 34 : 26}px}
.mk{width:${P ? 170 : 120}px;height:${P ? 170 : 120}px;color:#C4B9A8}h1{font:400 ${P ? 96 : 76}px/1.08 F;max-width:${P ? 900 : 860}px}h1 i{color:#C4B9A8}
.sub{font-size:${P ? 38 : 30}px;letter-spacing:.04em;color:#C4B9A8;max-width:${P ? 860 : 760}px;line-height:1.4}
.r{display:flex;flex-direction:column;align-items:center;gap:${P ? 34 : 26}px}.bd{width:${P ? 520 : 400}px}.qr{width:${P ? 330 : 250}px;height:${P ? 330 : 250}px;border-radius:18px;overflow:hidden;background:#fff}
.url{font:600 ${P ? 54 : 44}px I;letter-spacing:.03em}.sm{font-size:${P ? 30 : 24}px;color:#C4B9A8}.nx{font:italic 400 ${P ? 44 : 34}px F;color:#EAE4DA;opacity:.85}
.nt{display:flex;align-items:center;gap:${P ? 28 : 22}px;margin-top:${P ? 6 : 2}px}.nt img{width:${P ? 300 : 230}px;aspect-ratio:16/9;object-fit:cover;border-radius:14px;border:2px solid #C9A66B;box-shadow:0 8px 28px rgba(0,0,0,.45)}.nt .k{font:600 ${P ? 26 : 20}px I;letter-spacing:.14em;text-transform:uppercase;color:#C9A66B}</style>
<div class="c"><div class="l"><div class="mk">${mark}</div><h1>Every piece you saw,<br><i>designed in Ebanist.</i></h1>
<div class="sub">Parametric furniture · cut lists · hardware · 3D · client-ready plans</div>${nextImg ? `<div class="nt"><img src="data:image/jpeg;base64,${nextImg}"><div><div class="k">Next episode</div><div class="nx">${next}</div></div></div>` : next ? `<div class="nx">${next}</div>` : ""}</div>
<div class="r"><img class="bd" src="data:image/png;base64,${badge}"><div class="qr">${qr}</div><div class="url">ebanist.com</div><div class="sm">Free to try · scan to install</div></div></div></html>`;
(async () => {
  const b = await chromium.launch({ executablePath: ["/usr/bin/google-chrome", "/opt/pw-browsers/chromium"].find(p => fs.existsSync(p)), args: ["--no-sandbox"] });
  for (const f of ["16x9", "9x16"]) {
    const P = f === "9x16", pg = await b.newPage({ viewport: { width: P ? 1080 : 1920, height: P ? 1920 : 1080 } });
    await pg.setContent(html(P)); await pg.waitForTimeout(600); const png = path.join(OUT, `end${tag}_${f}.png`); await pg.screenshot({ path: png }); await pg.close();
    const w = P ? 1080 : 1920, h = P ? 1920 : 1080;
    cp.execFileSync("ffmpeg", ["-loglevel", "error", "-y", "-loop", "1", "-framerate", "30", "-t", "5", "-i", png, "-vf", `scale=${w * 2}:${h * 2},zoompan=z='1+0.0008*on':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':d=150:s=${w}x${h}:fps=30,fade=t=in:st=0:d=0.6,format=yuv420p`, "-c:v", "libx264", "-crf", "18", path.join(OUT, `end${tag}_${f}.mp4`)]);
  }
  await b.close(); console.log("ok", OUT);
})();
