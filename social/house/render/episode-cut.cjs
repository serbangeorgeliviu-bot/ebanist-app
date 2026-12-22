/* Montaj de episod REUTILIZABIL («Calma Materica»): clipuri AI (Veo/Gemini) + scene DINAMICE din aplicația reală + banner final, cu muzică originală sincronizată pe tăieturi.
 *   node social/house/render/episode-cut.cjs <episod.json> [--fmt 16x9,9x16] [--check] [--rec] [--force-rec] [--scenes id,id] [--no-music] [--only-music] [--force-end]
 *   --check = numai validează configurația (durate pe bătaie, scene și clipuri existente) și iese; vezi episodes/README.md și episodes/_template.json
 * Configurarea unui episod (social/house/render/episodes/epNN.json) — vezi ep02.json ca model:
 *   { "id":"EP02", "tag":"ep02", "out":"EP02_v2", "teaser":"Next: the dining room →", "xf":0.5,
 *     "music":{ "bpm":120, "rise":2.0, "drop":4.0, "fills":[12.5,21.0], "seed":7 },          ← ep-music.py (hits/end/dur se calculează din montaj)
 *     "segments":[ {k:"ai", src:"ep02/EP02_veo_A_wide.mp4", ss:0, d:2.0, spd:2.0, text:"…", zoom:[1,1.08], pan:[430,760]},   ← clip AI (spd = accelerare; zoom = împingere lentă 16:9; pan = panoramare în decupajul 3:4 de la 9:16; cw9 = lățimea decupajului la 9:16, implicit 810 din 1920)
 *                  {k:"app", scene:"x_explode", d:3.5, text:"…"},                                                         ← scenă din aplicație (scene-rec.cjs), text pe bandă SEPARATĂ sub cadru
 *                  {k:"end", d:4.5} ],                                                                                  ← banner (endcard.cjs): QR + Google Play + site + teaser, încrucișat `xf` s cu segmentul de dinainte
 *     "teaser":"Next: the dining room →", "teaserImg":"ep03/next.jpg"  ← „teaser următor” pe banner: text și, opțional, o imagine (cale în vid-house/) afișată ca fișă mică «Next episode»
 *     "scenes":[ … ]  sau  "scenesFile":"ep02.scenes.json"  (scenele din aplicație: vezi scene-rec.cjs) }
 * Ieșire: vid-house/<out>_<fmt>.mp4 (1920×1080 sau 1080×1920, 30 fps, AAC 48 kHz, −14 LUFS). Toate tăieturile cad pe bătaie (120 BPM = 0,5 s): durata segmentelor = multipli de 0,5 s.
 * Intermediare: vid-house/app_<tag>/ (scene; cheia opțională "appDir"), vid-house/<out>_work_<fmt>/ (texte, muzică). Fonturi din repo (Fraunces). Nimic nu se publică. */
const fs = require("fs"), path = require("path"), cp = require("child_process");
let chromium; try { ({ chromium } = require("playwright")); } catch (e) { ({ chromium } = require("/opt/node-tools/node_modules/playwright")); }
const { recordScene } = require("./scene-rec.cjs");
const ROOT = path.resolve(__dirname, "../../.."), VH = path.join(ROOT, "vid-house");
const argv = process.argv.slice(2), epFile = path.resolve(argv.find(a => !a.startsWith("--")) || "");
const flag = n => argv.includes("--" + n), opt = (n, d) => { const i = argv.indexOf("--" + n); return i >= 0 ? argv[i + 1] : d; };
const EP = JSON.parse(fs.readFileSync(epFile, "utf8")); if (EP.scenesFile) Object.assign(EP, { scenes: JSON.parse(fs.readFileSync(path.resolve(path.dirname(epFile), EP.scenesFile), "utf8")).scenes });
const FMTS = opt("fmt", "16x9,9x16").split(","), FPS = 30, XF = EP.xf || 0.5, SEG = EP.segments;
const APPDIR = path.join(VH, EP.appDir || `app_${EP.tag || EP.id.toLowerCase()}`);   /* scenele înregistrate, per episod (EP02 v2 a rămas în app2/) */
const ONLY = opt("scenes", null) ? opt("scenes", "").split(",") : null;                /* --scenes x_room,x_sheet: înregistrează numai acestea (cu --rec/--force-rec) */
const b64 = f => fs.readFileSync(path.join(ROOT, "fonts", f)).toString("base64");
const run = (cmd, args, o = {}) => cp.execFileSync(cmd, args, { stdio: o.quiet ? "pipe" : "inherit", ...o });

/* cronologia: începutul fiecărui segment pe axa finală (segmentul final intră cu încrucișare XF peste cel de dinainte) */
function timeline() {
  let t = 0; const L = [];
  SEG.forEach((s, i) => { const start = s.k === "end" ? t - XF : t; L.push({ ...s, start }); t = start + s.d; });
  return { L, total: t, end: L.find(s => s.k === "end").start };
}
const TL = timeline();

async function captions(fmt, dir) {
  const V = fmt === "9x16", W = V ? 1080 : 1920, H = V ? 1920 : 1080, BAND = V ? 188 : 120;
  const CSS = `@font-face{font-family:F;font-weight:400;src:url(data:font/woff2;base64,${b64("site-fraunces-400.woff2")})}
@font-face{font-family:I;font-weight:600;src:url(data:font/woff2;base64,${b64("site-inter-tight-600.woff2")})}
html,body{margin:0;width:${W}px;height:${H}px;background:transparent;overflow:hidden}*{box-sizing:border-box}`;
  const fs_ = V ? 64 : 58;
  const html = (text, k) => k === "app"
    ? `<style>${CSS}.b{position:absolute;left:0;right:0;bottom:0;height:${BAND}px;background:#17130f;border-top:3px solid #C9A66B;display:flex;align-items:center;justify-content:center;color:#EAE4DA;font:400 ${fs_}px/1.08 F,serif;letter-spacing:.01em;text-align:center;padding:0 50px}</style><div class="b">${text}</div>`
    : `<style>${CSS}.w{position:absolute;left:0;right:0;bottom:${V ? 96 : 62}px;display:flex;justify-content:center}.p{max-width:${W * (V ? .92 : .74)}px;padding:${V ? "26px 52px 30px" : "16px 44px 22px"};border-radius:${V ? 40 : 30}px;background:rgba(24,20,17,.66);border:1px solid rgba(234,228,218,.18);color:#EAE4DA;font:400 ${fs_ + (V ? 2 : 4)}px/1.12 F,serif;letter-spacing:.01em;text-align:center;box-shadow:0 8px 30px rgba(10,6,3,.35)}</style><div class="w"><div class="p">${text}</div></div>`;
  const exe = process.env.CHROME_PATH || ["/usr/bin/google-chrome", "/opt/pw-browsers/chromium"].find(p => fs.existsSync(p));
  const b = await chromium.launch({ executablePath: exe, args: ["--no-sandbox"] });
  const pg = await (await b.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 1 })).newPage();
  for (const [i, s] of SEG.entries()) if (s.text) { await pg.setContent(`<!doctype html><html><body>${html(s.text, s.k)}</body></html>`); await pg.evaluate(() => document.fonts.ready); s.png = path.join(dir, `cap${i}.png`); await pg.screenshot({ path: s.png, omitBackground: true }); }
  await b.close();
  return { W, H, BAND };
}

function musicCfg(dir) {
  const hits = TL.L.filter(s => s.k !== "end").map(s => s.start).filter(t => t > 0.1).concat(TL.end - 0).map(t => +t.toFixed(3));
  const taps = []; TL.L.forEach(s => { if (s.k !== "app") return; const j = path.join(APPDIR, `${s.scene}_${FMT_NOW}.json`); if (!fs.existsSync(j)) return; (JSON.parse(fs.readFileSync(j, "utf8")).taps || []).forEach(t => taps.push(+(s.start + t).toFixed(3))); });
  const cfg = Object.assign({ bpm: 120, seed: 7 }, EP.music, { dur: +TL.total.toFixed(3), end: +TL.end.toFixed(3), hits, taps });
  const f = path.join(dir, "music.json"); fs.writeFileSync(f, JSON.stringify(cfg)); return f;
}

/* validare: durate pe bătaie, scene și clipuri existente, text pe segment */
function check() {
  const beat = 60 / ((EP.music && EP.music.bpm) || 120), bad = [];
  SEG.forEach((s, i) => {
    const q = s.d / beat; if (Math.abs(q - Math.round(q)) > 1e-6) bad.push(`segmentul ${i} (${s.k}${s.scene ? " " + s.scene : ""}): durata ${s.d} nu e multiplu de ${beat} s`);
    if (s.k === "ai" && !fs.existsSync(path.join(VH, s.src))) bad.push(`segmentul ${i}: lipsește clipul ${s.src}`);
    if (s.k === "app") { if (!(EP.scenes || []).find(x => x.id === s.scene)) bad.push(`segmentul ${i}: scena ${s.scene} nu e definită`); else { const sc = EP.scenes.find(x => x.id === s.scene); if (sc.dur + 1e-6 < s.d) bad.push(`segmentul ${i}: scena ${s.scene} are dur ${sc.dur} < segmentul ${s.d}`); } }
    if (s.k !== "end" && !s.text) bad.push(`segmentul ${i}: fără text (bandă/pastilă)`);
  });
  if (SEG.filter(s => s.k === "end").length !== 1 || SEG[SEG.length - 1].k !== "end") bad.push("trebuie exact un segment `end`, ultimul");
  if (EP.teaserImg && !fs.existsSync(path.join(VH, EP.teaserImg))) bad.push(`teaserImg lipsește: ${EP.teaserImg}`);
  bad.forEach(b => console.log("EROARE:", b));
  console.log(bad.length ? `${bad.length} probleme` : `ok: ${SEG.length} segmente, ${TL.total.toFixed(2)} s, banner la ${TL.end.toFixed(2)} s`);
  process.exit(bad.length ? 1 : 0);
}
let FMT_NOW = "16x9";
if (flag("check")) check();

(async () => {
  /* 1) scenele din aplicație */
  if (flag("rec") || flag("force-rec")) for (const fmt of FMTS) for (const s of SEG.filter(x => x.k === "app" && (!ONLY || ONLY.includes(x.scene)))) {
    const out = path.join(APPDIR, `${s.scene}_${fmt}.mp4`); if (fs.existsSync(out) && !flag("force-rec")) continue;
    const sc = EP.scenes.find(x => x.id === s.scene); if (!sc) throw new Error("scenă lipsă: " + s.scene); fs.mkdirSync(APPDIR, { recursive: true });
    await recordScene(sc, fmt, APPDIR, { verbose: true });
  }
  /* 2) banner */
  const tag = EP.tag || EP.id.toLowerCase();
  if (!fs.existsSync(path.join(VH, "endcard", `end_${tag}_16x9.mp4`)) || flag("force-end")) run("node", [path.join(__dirname, "endcard.cjs"), EP.teaser || "", tag, EP.teaserImg ? path.join(VH, EP.teaserImg) : ""]);
  for (const fmt of FMTS) {
    FMT_NOW = fmt; const V = fmt === "9x16", dir = path.join(VH, `${EP.out}_work_${fmt}`); fs.mkdirSync(dir, { recursive: true });
    const { W, H, BAND } = await captions(fmt, dir), APPH = H - BAND;
    /* 3) muzică din montaj */
    const wav = path.join(dir, "music.wav");
    if (!flag("no-music")) run("python3", [path.join(__dirname, "ep-music.py"), musicCfg(dir), wav]);
    if (flag("only-music")) continue;
    /* 4) video */
    const args = ["-y", "-v", "error"]; let n = 0; const f = [];
    SEG.forEach(s => {
      if (s.k === "ai") args.push("-ss", String(s.ss || 0), "-t", String(+(s.d * (s.spd || 1)).toFixed(3)), "-i", path.join(VH, s.src));
      else if (s.k === "app") args.push("-t", String(s.d), "-i", path.join(APPDIR, `${s.scene}_${fmt}.mp4`));
      else args.push("-t", String(s.d), "-i", path.join(VH, "endcard", `end_${tag}_${fmt}.mp4`));
      s.vi = n++;
    });
    SEG.forEach(s => { if (s.png) { args.push("-loop", "1", "-framerate", String(FPS), "-t", String(s.d), "-i", s.png); s.pi = n++; } });
    const mus = n++; args.push("-i", wav);
    SEG.forEach((s, i) => {
      const base = `[${s.vi}:v]`, spd = s.spd || 1, N = Math.round(s.d * FPS);
      if (s.k === "ai" && !V) {
        const [z0, z1] = s.zoom || [1, 1.06];
        f.push(`${base}setpts=(PTS-STARTPTS)/${spd},fps=${FPS},scale=2880:1620:flags=lanczos,unsharp=5:5:0.5:5:5:0,zoompan=z='${z0}+(${z1 - z0})*on/${N}':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':d=1:s=${W}x${H}:fps=${FPS},setsar=1,format=yuv420p[a${i}]`);
      } else if (s.k === "ai") {
        const cw = s.cw9 || 810, [x0, x1] = s.pan || [430, 760], fh = 2 * Math.round(540 * W / cw), fy = 240 + Math.round((1440 - fh) / 2);   /* cw9 = decupaj mai lat la 9:16 (un perete întreg), centrat pe fundalul neclar */
        f.push(`${base}setpts=(PTS-STARTPTS)/${spd},fps=${FPS},scale=1920:1080:flags=lanczos,unsharp=5:5:0.5:5:5:0,split[s1_${i}][s2_${i}]`);
        f.push(`[s1_${i}]scale=-2:${H},crop=${W}:${H},boxblur=34:6,eq=brightness=-0.12:saturation=0.9[bg${i}]`);
        f.push(`[s2_${i}]crop=w=${cw}:h=1080:x='${x0}+(${x1}-${x0})*t/${s.d}':y=0,scale=${W}:${fh}:flags=lanczos[fg${i}]`);
        f.push(`[bg${i}][fg${i}]overlay=0:${fy},setsar=1,format=yuv420p[a${i}]`);
      } else if (s.k === "app") f.push(`${base}fps=${FPS},setpts=PTS-STARTPTS,setsar=1,pad=${W}:${H}:0:0:color=0x17130f,format=yuv420p[a${i}]`);
      else f.push(`${base}fps=${FPS},setpts=PTS-STARTPTS,scale=${W}:${H},setsar=1,format=yuv420p[a${i}]`);
      if (s.png) {
        f.push(`[${s.pi}:v]format=rgba,fade=t=in:st=0.1:d=0.14:alpha=1[c${i}]`);
        f.push(`[a${i}][c${i}]overlay=0:0:format=auto,format=yuv420p[v${i}]`);
      } else f.push(`[a${i}]null[v${i}]`);
    });
    const body = SEG.filter(s => s.k !== "end").map(s => `[v${SEG.indexOf(s)}]`).join(""), endI = SEG.findIndex(s => s.k === "end"), bodyDur = SEG.filter(s => s.k !== "end").reduce((a, s) => a + s.d, 0);
    f.push(`${body}concat=n=${endI}:v=1:a=0,fps=30,settb=1/30,setpts=N/30/TB[body]`);
    f.push(`[v${endI}]fps=30,settb=1/30,setpts=N/30/TB[ve]`);
    f.push(`[body][ve]xfade=transition=fade:duration=${XF}:offset=${(bodyDur - XF).toFixed(3)}[vo]`);
    f.push(`[vo]format=yuv420p[vout]`);
    f.push(`[${mus}:a]atrim=0:${TL.total.toFixed(3)},asetpts=PTS-STARTPTS,aresample=48000[aout]`);
    const out = path.join(VH, `${EP.out}_${fmt}.mp4`);
    args.push("-filter_complex", f.join(";"), "-map", "[vout]", "-map", "[aout]", "-t", TL.total.toFixed(3), "-r", String(FPS), "-c:v", "libx264", "-crf", "17", "-preset", "slow", "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart", out);
    run("ffmpeg", args);
    console.log("ok", out, "durata", TL.total.toFixed(2), "s; tăieturi la", TL.L.map(s => s.start.toFixed(1)).join(", "));
    if (!flag("keep")) { /* intermediarele rămân în vid-house (ignorat de git) */ }
  }
})().catch(e => { console.error(e); process.exit(1); });
