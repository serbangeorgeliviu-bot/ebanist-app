/* EP01: asamblarea finală (ffmpeg): cadre 3D (30 fps) + scene de aplicație + end card, tranziții (dip la nuc), callout-uri, grading, audio.
 *   node social/house/render/compose.cjs <9x16|16x9> [--work vid-house/ep01] [--out vid-house]
 * Intrări: <work>/h_<fmt>/fNNNNN.jpg (house-frames.cjs, N = t·30), vid-house/app/app_{builder,part,cutlist}_<fmt>.mp4 (app-scenes.cjs),
 *          <work>/ov_<fmt>/overlays.json (overlays.cjs), <work>/audio_<fmt>.wav (ep01-audio.py).
 * Ieșire: <out>/EP01_<fmt>.mp4 (H.264 + AAC, yuv420p, 30 fps, 79,5 s). */
const fs = require("fs"), path = require("path"), cp = require("child_process");
const ROOT = path.resolve(__dirname, "../../.."), fmt = process.argv[2] || "9x16";
const arg = (k, d) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : d; };
const WORK = path.resolve(ROOT, arg("--work", "vid-house/ep01")), OUT = path.resolve(ROOT, arg("--out", "vid-house"));
const W = fmt === "9x16" ? 1080 : 1920, H = fmt === "9x16" ? 1920 : 1080, FPS = 30, WAL = "0x4B382A", OFF = "0xEAE4DA";
const run = (args, label) => { const r = cp.spawnSync("ffmpeg", ["-y", "-v", "error", ...args], { stdio: ["ignore", "inherit", "inherit"] }); if (r.status) { console.error("ffmpeg a eșuat:", label); process.exit(1); } };
const SEG = path.join(WORK, "seg_" + fmt); fs.mkdirSync(SEG, { recursive: true });
const HF = path.join(WORK, "h_" + fmt), AP = path.join(ROOT, "vid-house", "app");
const DIP = 0.3;
/* planul: [tip, t0, t1] — casă între inserturi, aplicația pe fereastra inserturilor */
const PLAN = [["house", 0, 27.5], ["app", 27.5, 32.5, "builder"], ["house", 32.5, 46.5], ["app", 46.5, 51.5, "part"], ["house", 51.5, 65.5], ["app", 65.5, 70.5, "cutlist"], ["house", 70.5, 74.5]];
const GRADE = `eq=contrast=1.05:saturation=1.06:brightness=0.005,vignette=angle=PI/5:mode=backward,noise=alls=3:allf=t,format=yuv420p`;
const segs = [], REUSE = process.argv.includes("--reuse");
PLAN.forEach(([kind, t0, t1, name], i) => {
  const n = Math.round((t1 - t0) * FPS), dur = n / FPS, f = path.join(SEG, `s${i}.mp4`); segs.push(f);
  if (REUSE && fs.existsSync(f)) return;
  const fadeIn = i === 0 ? 0.5 : DIP, fadeOut = DIP, last = i === PLAN.length - 1;
  const fades = `fade=t=in:st=0:d=${fadeIn}:color=${WAL},fade=t=out:st=${(dur - (last ? 0.4 : fadeOut)).toFixed(3)}:d=${last ? 0.4 : fadeOut}:color=${last ? OFF : WAL}`;
  if (kind === "house") {
    const s = Math.round(t0 * FPS); for (const k of [s, s + n - 1]) if (!fs.existsSync(path.join(HF, "f" + String(k).padStart(5, "0") + ".jpg"))) { console.error("lipsește cadrul", k, "din", HF); process.exit(1); }
    run(["-framerate", String(FPS), "-start_number", String(s), "-i", path.join(HF, "f%05d.jpg"), "-frames:v", String(n), "-vf", `scale=${W}:${H}:flags=lanczos,${GRADE.replace("format=yuv420p", "")}${fades},format=yuv420p`, "-r", String(FPS), "-c:v", "libx264", "-crf", "16", "-preset", "veryfast", "-pix_fmt", "yuv420p", f], "casă " + i);
  } else {
    run(["-i", path.join(AP, `app_${name}_${fmt}.mp4`), "-t", String(dur), "-vf", `scale=${W}:${H},${fades},format=yuv420p`, "-r", String(FPS), "-c:v", "libx264", "-crf", "16", "-preset", "veryfast", "-pix_fmt", "yuv420p", f], "app " + name);
  }
});
/* end card: fundal OFF 5 s (continuă din fade-ul casei spre OFF) */
const endBg = path.join(SEG, "end.mp4");
if (!REUSE || !fs.existsSync(endBg)) run(["-f", "lavfi", "-i", `color=c=${OFF}:s=${W}x${H}:r=${FPS}:d=5`, "-c:v", "libx264", "-crf", "13", "-pix_fmt", "yuv420p", endBg], "end bg");
const list = path.join(SEG, "list.txt"); fs.writeFileSync(list, segs.concat(endBg).map(f => `file '${f}'`).join("\n"));
const main = path.join(SEG, "main.mp4");
run(["-f", "concat", "-safe", "0", "-i", list, "-c", "copy", main], "concat");
/* callout-uri + straturile end card-ului */
const ov = JSON.parse(fs.readFileSync(path.join(WORK, "ov_" + fmt, "overlays.json"), "utf8"));
const ins = ["-i", main], fc = []; let cur = "[0:v]", k = 1;
const addLayer = (png, t0, t1, fin, fout) => {
  ins.push("-loop", "1", "-framerate", String(FPS), "-t", (t1 - t0).toFixed(3), "-i", png);
  const dur = t1 - t0; fc.push(`[${k}:v]format=rgba,fade=t=in:st=0:d=${fin}:alpha=1,fade=t=out:st=${(dur - fout).toFixed(3)}:d=${fout}:alpha=1,setpts=PTS+${t0.toFixed(3)}/TB[l${k}]`);
  fc.push(`${cur}[l${k}]overlay=eof_action=pass:repeatlast=0[o${k}]`); cur = `[o${k}]`; k++;
};
ov.callouts.forEach(c => addLayer(c.file, c.t0, c.t1, 0.45, 0.4));
const E = 74.5, L = ov.end;
[["logo", .25, .7], ["h", .8, .7], ["badge", 1.5, .6], ["url", 2.0, .6], ["site", 2.5, .6], ["next", 3.2, .7]].forEach(([id, a, d]) => addLayer(L[id], E + a, 79.5, d, 0.01));
const audio = path.join(WORK, `audio_${fmt}.wav`);
const final = path.join(OUT, `EP01_${fmt}.mp4`); fs.mkdirSync(OUT, { recursive: true });
run([...ins, ...(fs.existsSync(audio) ? ["-i", audio] : []), "-filter_complex", fc.join(";"), "-map", cur, ...(fs.existsSync(audio) ? ["-map", `${k}:a`, "-af", "loudnorm=I=-16:TP=-1.5:LRA=11,afade=t=out:st=78.2:d=1.3", "-c:a", "aac", "-b:a", "192k"] : []), "-t", "79.5", "-r", String(FPS), "-c:v", "libx264", "-crf", "20", "-preset", "medium", "-pix_fmt", "yuv420p", "-movflags", "+faststart", final], "final");
console.log("ok", final);
