/* Clipul de montaj de pe landing (5.72.0, D-316): în toate cele 7 pagini, mic, încărcat numai la cerere. */
const { test } = require("node:test"), assert = require("node:assert");
const fs = require("fs"), path = require("path");
const ROOT = path.resolve(__dirname, "..");
const PAGES = ["index.html", "ro/index.html", "it/index.html", "fr/index.html", "de/index.html", "es/index.html", "pl/index.html"];
/* D-316: clipul stă în rândul de clipuri (#video), pornit de om; nimic nu se descarcă înainte */
for (const p of PAGES) test("landing " + p + ": clipurile nu se descarcă singure", () => {
  const h = fs.readFileSync(path.join(ROOT, p), "utf8"), v = [...h.matchAll(/<video[^>]*>.*?<\/video>/gs)].map(x => x[0]);
  assert.equal(v.length, 3); assert.ok(v.some(x => x.includes("/site/video/ebanist-montaj.mp4")), "montajul lipsește");
  for (const x of v) {
    assert.ok(/controls/.test(x) && /playsinline/.test(x) && /preload="none"/.test(x) && !/autoplay/.test(x), x.slice(0, 120));
    for (const m of x.matchAll(/(?:src|poster)="([^"]+)"/g)) assert.ok(fs.existsSync(path.join(ROOT, m[1])), m[1]);
  }
});
test("clipul de montaj e sub 600 KB (landing rapid) și media-src permite 'self'", () => {
  assert.ok(fs.statSync(path.join(ROOT, "site/video/ebanist-montaj.mp4")).size < 600 * 1024);
  assert.ok(/media-src 'self'/.test(fs.readFileSync(path.join(ROOT, "netlify.toml"), "utf8")));
});
