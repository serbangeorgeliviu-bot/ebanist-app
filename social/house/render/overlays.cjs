/* EP01: straturi PNG transparente (callout-uri + end card), randate cu Chromium (Playwright) din HTML cu fonturile din repo (Fraunces, Inter Tight; OFL).
 *   node social/house/render/overlays.cjs <9x16|16x9> [outDir]    →  <outDir>/ov_<fmt>/callout_NN.png, end_*.png, overlays.json
 * Culori: Warm Off-White #EAE4DA, Deep Walnut #4B382A. Fără servicii externe; insigna Google Play e desenată aici (SVG simplificat) — de înlocuit cu insigna oficială. */
const fs = require("fs"), path = require("path");
let chromium; try { ({ chromium } = require("playwright")); } catch (e) { ({ chromium } = require("/opt/node-tools/node_modules/playwright")); }
const ROOT = path.resolve(__dirname, "../../.."), fmt = process.argv[2] || "9x16";
const OUT = path.join(process.argv[3] || path.join(ROOT, "vid-house", "ep01"), "ov_" + fmt); fs.mkdirSync(OUT, { recursive: true });
const W = fmt === "9x16" ? 1080 : 1920, H = fmt === "9x16" ? 1920 : 1080, P = fmt === "9x16";
const OFF = "#EAE4DA", WAL = "#4B382A";
const tp = JSON.parse(fs.readFileSync(path.join(ROOT, "social/house/tour-path.json"), "utf8")), ep = tp.episodes.find(e => e.id === "EP01");
const mark = fs.readFileSync(path.join(ROOT, "app/icons/ebanist-mark.svg"), "utf8").replace(/width="[\d.]+" height="[\d.]+"/, 'width="100%" height="100%"');
const b64 = f => fs.readFileSync(path.join(ROOT, "fonts", f)).toString("base64");
const CSS = `@font-face{font-family:F;font-weight:400;src:url(data:font/woff2;base64,${b64("site-fraunces-400.woff2")})}
@font-face{font-family:F;font-style:italic;font-weight:400;src:url(data:font/woff2;base64,${b64("site-fraunces-400-italic.woff2")})}
@font-face{font-family:I;font-weight:400;src:url(data:font/woff2;base64,${b64("site-inter-tight-400.woff2")})}
@font-face{font-family:I;font-weight:600;src:url(data:font/woff2;base64,${b64("site-inter-tight-600.woff2")})}
html,body{margin:0;width:${W}px;height:${H}px;background:transparent;overflow:hidden}
*{box-sizing:border-box}`;
const calloutHtml = (text, low) => `<style>${CSS}
.pill{position:absolute;left:50%;transform:translateX(-50%);bottom:${low ? (P ? 52 : 28) : (P ? 330 : 120)}px;max-width:${W * (P ? .86 : .62)}px;padding:${P ? "30px 52px 34px" : "20px 44px 24px"};border-radius:${P ? 46 : 36}px;background:rgba(75,56,42,.80);
 color:${OFF};font:400 ${P ? 58 : 46}px/1.18 F,serif;letter-spacing:.01em;text-align:center;box-shadow:0 10px 40px rgba(20,12,6,.35);border:1px solid rgba(234,228,218,.18)}
.pill:before{content:"";display:block;width:${P ? 64 : 52}px;height:2px;background:#C9A66B;margin:0 auto ${P ? 20 : 14}px}</style><div class="pill">${text}</div>`;
const endHtml = () => `<style>${CSS}
.w{position:absolute;left:0;right:0;text-align:center;color:${WAL}}
.logo{top:${P ? 250 : 46}px;height:${P ? 300 : 150}px}.logo i{display:block;margin:0 auto;width:${P ? 300 : 150}px;height:${P ? 300 : 150}px;color:${WAL}}
.h{top:${P ? 610 : 220}px;font:400 ${P ? 92 : 70}px/1.1 F,serif;padding:0 ${P ? 70 : 200}px}
.badge{top:${P ? 960 : 400}px}.badge svg{width:${P ? 600 : 460}px;height:auto}
.url{top:${P ? 1190 : 560}px;font:400 ${P ? 27 : 24}px/1.4 I,sans-serif;color:rgba(75,56,42,.78);padding:0 ${P ? 70 : 400}px;word-break:break-all}
.site{top:${P ? 1350 : 690}px;font:400 ${P ? 66 : 54}px/1 F,serif;letter-spacing:.03em}
.next{top:${P ? 1560 : 840}px;font:italic 400 ${P ? 54 : 44}px/1.1 F,serif;color:${WAL}}
.next:before{content:"";display:block;width:${P ? 90 : 70}px;height:2px;background:#C9A66B;margin:0 auto ${P ? 30 : 22}px}</style>
<div class="w logo" id="logo"><i>${mark}</i></div>
<div class="w h" id="h">Design your own in Ebanist</div>
<div class="w badge" id="badge">${badge()}</div>
<div class="w url" id="url">https://play.google.com/store/apps/details?id=com.domusrenov.ebanist</div>
<div class="w site" id="site">ebanist.com</div>
<div class="w next" id="next">Next: the living room →</div>`;
function badge() {
  return `<svg viewBox="0 0 540 160" xmlns="http://www.w3.org/2000/svg"><rect x="2" y="2" width="536" height="156" rx="26" fill="#0b0b0b" stroke="#a6a6a6" stroke-width="3"/>
<g transform="translate(40,34) scale(1.15)"><path d="M0 0 L0 90 L50 45 Z" fill="#00d7ff"/><path d="M0 0 L50 45 L68 27 L10 -4 Z" fill="#00f076"/><path d="M0 90 L50 45 L68 63 L10 94 Z" fill="#ff3a44"/><path d="M50 45 L68 27 L96 45 L68 63 Z" fill="#ffd500"/></g>
<text x="170" y="62" font-family="Inter Tight,Arial,sans-serif" font-size="27" font-weight="600" fill="#fff" letter-spacing="2.5">GET IT ON</text>
<text x="168" y="119" font-family="Inter Tight,Arial,sans-serif" font-size="56" font-weight="600" fill="#fff">Google Play</text></svg>`;
}
(async () => {
  const exe = process.env.CHROME_PATH || ["/usr/bin/google-chrome", "/opt/pw-browsers/chromium"].find(p => fs.existsSync(p));
  const b = await chromium.launch({ executablePath: exe, args: ["--no-sandbox"] });
  const pg = await (await b.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 1 })).newPage();
  const list = [];
  const evs = ep.events.filter(e => e.text && e.kind !== "endcard");
  let n = 0;
  for (const e of evs) {
    const t0 = e.kind === "hook" ? 0.3 : e.t0 + 0.4, t1 = e.kind === "hook" ? e.t1 - 0.1 : e.t1 - 0.4;
    await pg.setContent(`<!doctype html><html><body>${calloutHtml(e.text.replace("→", "&rarr;"), e.kind === "app")}</body></html>`); await pg.evaluate(() => document.fonts.ready);
    const f = path.join(OUT, `callout_${String(n++).padStart(2, "0")}.png`); await pg.screenshot({ path: f, omitBackground: true }); list.push({ file: f, t0, t1, text: e.text });
  }
  /* end card: un strat PNG pe element (fundal OFF se pune în ffmpeg) */
  await pg.setContent(`<!doctype html><html><body>${endHtml()}</body></html>`); await pg.evaluate(() => document.fonts.ready);
  const layers = {};
  for (const id of ["logo", "h", "badge", "url", "site", "next"]) {
    await pg.evaluate(k => { document.querySelectorAll(".w").forEach(e => e.style.visibility = e.id === k ? "visible" : "hidden"); }, id);
    const f = path.join(OUT, `end_${id}.png`); await pg.screenshot({ path: f, omitBackground: true }); layers[id] = f;
  }
  fs.writeFileSync(path.join(OUT, "overlays.json"), JSON.stringify({ W, H, fmt, callouts: list, end: layers }, null, 1));
  console.log("ok", fmt, list.length, "callout-uri,", Object.keys(layers).length, "straturi end card ->", OUT);
  await b.close();
})();
