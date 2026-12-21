/* Randează toate cadrele de casă ale unui episod, în ambele formate, cu mai multe procese în paralel.
 *   node social/house/render/render-house.cjs EP01 [--jobs 3] [--formats 9x16,16x9]
 * → vid-house/<ep>/h_<format>/fNNNNN.jpg (30 fps). Segmentele separă fereastra lamelelor (--flutes), vezi <EP>-keys.json. Reia unde a rămas (sare cadrele existente la reluare: șterge directorul pentru refacere). */
"use strict";
const cp = require("child_process"), fs = require("fs"), path = require("path");
const ROOT = path.resolve(__dirname, "../../.."), EPID = process.argv[2] || "EP01";
const arg = (k, d) => { const i = process.argv.indexOf("--" + k); return i > 0 ? process.argv[i + 1] : d; };
const JOBS = +arg("jobs", 3), FORMATS = arg("formats", "9x16,16x9").split(","), FPS = 30;
const SIZE = { "9x16": [1080, 1920], "16x9": [1920, 1080] };
const tour = JSON.parse(fs.readFileSync(path.join(__dirname, "../tour-path.json"), "utf8")), ep = tour.episodes.find(e => e.id === EPID);
const adj = fs.existsSync(path.join(__dirname, EPID + "-keys.json")) ? JSON.parse(fs.readFileSync(path.join(__dirname, EPID + "-keys.json"), "utf8")) : {};
const end = Math.max.apply(null, ep.events.filter(e => e.kind !== "endcard").map(e => e.t1));
const fl = adj.flutes || [0, 0];
const segs = [[0, fl[0], 0], [fl[0], fl[1], 1], [fl[1], end, 0]].filter(s => s[1] > s[0]);
const inIns = t => (ep.inserts || []).some(i => t >= i.t0 && t < i.t1);
const queue = [];
for (const f of FORMATS) {
  const dir = path.join(ROOT, "vid-house", EPID.toLowerCase(), "h_" + f); fs.mkdirSync(dir, { recursive: true });
  for (const [a, b, fx] of segs) { let n = 0; for (let i = Math.round(a * FPS); i < Math.round(b * FPS); i++) if (!inIns(i / FPS)) n++;
    const parts = Math.max(1, Math.round(n / 280));
    for (let k = 0; k < parts; k++) queue.push({ f, dir, a, b, fx, parts, k, n }); }
}
console.log("joburi:", queue.length); let running = 0, done = 0, failed = 0;
function next() {
  while (running < JOBS && queue.length) {
    const j = queue.shift(); running++;
    const [W, H] = SIZE[j.f];
    const p = cp.spawn("node", [path.join(__dirname, "house-frames.cjs"), EPID, W, H, j.dir, "--fps", FPS, "--only", j.a + "-" + j.b, "--flutes", j.fx, "--stride", j.parts, "--offset", j.k], { cwd: ROOT, stdio: ["ignore", "pipe", "pipe"] });
    let last = ""; p.stdout.on("data", d => { last = String(d).trim().split("\n").pop(); }); p.stderr.on("data", d => process.stderr.write(d));
    p.on("exit", c => { running--; done++; if (c) failed++; console.log(new Date().toISOString().slice(11, 19), "job gata", j.f, j.a + "-" + j.b, j.k + "/" + j.parts, "cod", c, "|", last, "| rămase", queue.length + running); next(); });
  }
  if (!running && !queue.length) console.log("TOT GATA, eșuate:", failed);
}
next();
