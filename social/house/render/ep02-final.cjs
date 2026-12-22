/* EP02 (Living) — montajul scurt final, 16:9 și 9:16 (≈25 s):  node social/house/render/ep02-final.cjs <16x9|9x16> [--no-scenes]
 * Intrări (în vid-house/, ignorat de git): clipurile AI EP01_hol_AI_{test,bench,console}.mp4 (1920×1080, 10 s), music_cinematic1.mp3, endcard/end_<fmt>.mp4 (endcard.cjs);
 * scenele din aplicație se (re)fac cu app-scenes.cjs (în vid-house/app/). Ieșire: vid-house/EP02_FINAL_<fmt>.mp4.
 * Ordine: hero (test 0–4) → bancă (bench 4.5–8) → aplicație «Flutes: one setting» → consolă (console 2–5.5) → aplicație foaia piesei cu găuri → ultimul cadru (test 6–9.5) → end card.
 * Textul e pe o bandă separată: la scenele din aplicație sub cadru (UI neatins), la cele AI pe o bandă semitransparentă jos. Font Fraunces (din repo).
 * 9:16: clipurile AI sunt decupate 3:4 cu o panoramare lentă (nu clip micșorat pe fundal blurat), banda de text în zona blurată de dedesubt; scenele din aplicație sunt capturi de telefon real.
 * Sunet: muzica cinematică tăiată/fade la lungimea montajului + 3 efecte „whoosh” scurte (zgomot filtrat, generat cu ffmpeg), sub muzică. Fără sunete sintetice vechi. */
const fs = require("fs"), path = require("path"), cp = require("child_process");
let chromium; try { ({ chromium } = require("playwright")); } catch (e) { ({ chromium } = require("/opt/node-tools/node_modules/playwright")); }
const ROOT = path.resolve(__dirname, "../../.."), VH = path.join(ROOT, "vid-house"), fmt = process.argv[2] || "16x9", V = fmt === "9x16";
const W = V ? 1080 : 1920, H = V ? 1920 : 1080, TMP = path.join(VH, "ep02final_" + fmt); fs.mkdirSync(TMP, { recursive: true });
const APPDIR = path.join(VH, "app");
if (!process.argv.includes("--no-scenes")) for (const s of ["base", "explode"]) cp.execFileSync("node", [path.join(__dirname, "app-scenes.cjs"), fmt, s, APPDIR], { stdio: "inherit" });
const BAND = V ? 188 : 140, APPH = H - BAND, XF = 0.3, XFEND = 0.5;
/* segmentele: tip ai|app, sursă, ss, durată, text, panoramare (x0→x1 din 1920 pentru decupajul 3:4 de la 9:16) */
const SEG = [
  { k: "ai", src: "ep02/EP02_veo_A_wide.mp4", ss: 0, d: 4.0, text: "5.3 metres. One continuous base.", pan: [430, 760] },
  { k: "ai", src: "ep02/EP02_veo_C_base.mp4", ss: 3.5, d: 3.5, text: "Floating base · fluted walnut", pan: [60, 420] },
  { k: "app", src: "app/app_base_" + fmt + ".mp4", d: 4.6, text: "Flutes: one setting" },
  { k: "ai", src: "ep02/EP02_veo_A_wide.mp4", ss: 4, d: 3.5, text: "Open shelves · hidden light", pan: [900, 1100] },
  { k: "app", src: "app/app_explode_" + fmt + ".mp4", d: 4.2, text: "Exploded, every part numbered" },
  { k: "ai", src: "ep02/EP02_veo_A_wide.mp4", ss: 6.5, d: 3.5, text: "Calma Materica", pan: [500, 700] },
  { k: "end", src: "endcard/end_ep02_" + fmt + ".mp4", d: 4.0 },
];
const b64 = f => fs.readFileSync(path.join(ROOT, "fonts", f)).toString("base64");
const CSS = `@font-face{font-family:F;font-weight:400;src:url(data:font/woff2;base64,${b64("site-fraunces-400.woff2")})}
html,body{margin:0;width:${W}px;height:${H}px;background:transparent;overflow:hidden}*{box-sizing:border-box}`;
const fs_ = V ? 60 : 52;
const capHtml = (text, k) => k === "app"
  ? `<style>${CSS}.b{position:absolute;left:0;right:0;bottom:0;height:${BAND}px;background:#17130f;border-top:2px solid #C9A66B;display:flex;align-items:center;justify-content:center;color:#EAE4DA;font:400 ${fs_}px/1.1 F,serif;letter-spacing:.01em;text-align:center;padding:0 60px}</style><div class="b">${text}</div>`
  : `<style>${CSS}.w{position:absolute;left:0;right:0;bottom:${V ? 86 : 58}px;display:flex;justify-content:center}.p{max-width:${W * (V ? .9 : .68)}px;padding:${V ? "26px 52px 30px" : "18px 46px 22px"};border-radius:${V ? 40 : 32}px;background:rgba(28,24,21,.62);border:1px solid rgba(234,228,218,.16);color:#EAE4DA;font:400 ${fs_}px/1.15 F,serif;letter-spacing:.01em;text-align:center;box-shadow:0 8px 30px rgba(10,6,3,.3)}</style><div class="w"><div class="p">${text}</div></div>`;
(async () => {
  const exe = process.env.CHROME_PATH || ["/usr/bin/google-chrome", "/opt/pw-browsers/chromium"].find(p => fs.existsSync(p));
  const b = await chromium.launch({ executablePath: exe, args: ["--no-sandbox"] });
  const pg = await (await b.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 1 })).newPage();
  for (const [i, s] of SEG.entries()) if (s.text) { await pg.setContent(`<!doctype html><html><body>${capHtml(s.text, s.k)}</body></html>`); await pg.evaluate(() => document.fonts.ready); s.png = path.join(TMP, `cap${i}.png`); await pg.screenshot({ path: s.png, omitBackground: true }); }
  await b.close();
  /* intrări */
  const args = ["-y", "-v", "error"]; let n = 0; const idx = {};
  for (const [i, s] of SEG.entries()) { const o = ["-t", String(s.d)]; if (s.ss) o.unshift("-ss", String(s.ss)); args.push(...o, "-i", path.join(VH, s.src)); s.vi = n++; }
  for (const [i, s] of SEG.entries()) if (s.png) { args.push("-loop", "1", "-framerate", "30", "-t", String(s.d), "-i", s.png); s.pi = n++; }
  const music = n++; args.push("-i", path.join(VH, "music_cinematic1.mp3"));
  const WH = 3; const wh = []; for (let i = 0; i < WH; i++) { args.push("-f", "lavfi", "-t", "0.9", "-i", "aevalsrc=-1+2*random(0):s=48000:d=0.9"); wh.push(n++); }
  const f = []; const total = SEG.reduce((a, s) => a + s.d, 0) - XF * (SEG.length - 2) - XFEND;
  for (const [i, s] of SEG.entries()) {
    const L = `[v${i}]`, base = `[${s.vi}:v]`;
    if (s.k === "ai" && !V) f.push(`${base}scale=1920:1080:flags=lanczos,unsharp=5:5:0.6:5:5:0,fps=30,scale=${W}:${H}:flags=lanczos,setsar=1,format=yuv420p,setpts=PTS-STARTPTS[a${i}]`);
    else if (s.k === "ai") {
      const cw = 810, [x0, x1] = s.pan;
      f.push(`${base}scale=1920:1080:flags=lanczos,unsharp=5:5:0.6:5:5:0,fps=30,setpts=PTS-STARTPTS,split[s1${i}][s2${i}]`);
      f.push(`[s1${i}]scale=-2:${H},crop=${W}:${H},boxblur=34:6,eq=brightness=-0.12:saturation=0.9[bg${i}]`);
      f.push(`[s2${i}]crop=w=${cw}:h=1080:x='${x0}+(${x1}-${x0})*t/${s.d}':y=0,scale=${W}:1440:flags=lanczos[fg${i}]`);
      f.push(`[bg${i}][fg${i}]overlay=0:240,setsar=1,format=yuv420p[a${i}]`);
    } else if (s.k === "app") f.push(`${base}fps=30,setpts=PTS-STARTPTS,setsar=1,pad=${W}:${H}:0:0:color=0x17130f,format=yuv420p[a${i}]`);
    else f.push(`${base}fps=30,setpts=PTS-STARTPTS,scale=${W}:${H},setsar=1,format=yuv420p[a${i}]`);
    if (s.png) {
      f.push(`[${s.pi}:v]format=rgba,fade=t=in:st=0.25:d=0.3:alpha=1,fade=t=out:st=${(s.d - 0.55).toFixed(2)}:d=0.3:alpha=1[c${i}]`);
      f.push(`[a${i}][c${i}]overlay=0:0:format=auto,format=yuv420p[v${i}]`);
    } else f.push(`[a${i}]null[v${i}]`);
  }
  /* tranziții (xfade) */
  let cur = "[v0]", acc = SEG[0].d; const offs = [];
  for (let i = 1; i < SEG.length; i++) { const d = i === SEG.length - 1 ? XFEND : XF, off = acc - d; offs.push(off); f.push(`${cur}[v${i}]xfade=transition=fade:duration=${d}:offset=${off.toFixed(3)}[x${i}]`); cur = `[x${i}]`; acc = off + SEG[i].d; }
  f.push(`${cur}format=yuv420p[vout]`);
  /* sunet: muzică + 3 whoosh-uri (la intrarea în prima scenă din aplicație, în a doua, în end card) */
  const wt = [offs[1] - 0.15, offs[3] - 0.15, offs[5] - 0.2];
  f.push(`[${music}:a]atrim=0:${total.toFixed(2)},asetpts=PTS-STARTPTS,afade=t=in:d=0.6,afade=t=out:st=${(total - 2.4).toFixed(2)}:d=2.4,volume=0.9[mus]`);
  wh.forEach((w, i) => { const ms = Math.round(wt[i] * 1000); f.push(`[${w}:a]highpass=f=500,lowpass=f=5200,afade=t=in:d=0.4,afade=t=out:st=0.4:d=0.5,volume=0.22,adelay=${ms}|${ms}[w${i}]`); });
  f.push(`[mus]${wh.map((w, i) => `[w${i}]`).join("")}amix=inputs=${1 + WH}:normalize=0:duration=first,alimiter=limit=0.93,aresample=48000[aout]`);
  const out = path.join(VH, `EP02_FINAL_${fmt}.mp4`);
  args.push("-filter_complex", f.join(";"), "-map", "[vout]", "-map", "[aout]", "-t", total.toFixed(2), "-r", "30", "-c:v", "libx264", "-crf", "17", "-preset", "slow", "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart", out);
  cp.execFileSync("ffmpeg", args, { stdio: "inherit" });
  console.log("ok", out, "durata", total.toFixed(2), "s; whoosh la", wt.map(t => t.toFixed(2)).join(", "));
})().catch(e => { console.error(e); process.exit(1); });
