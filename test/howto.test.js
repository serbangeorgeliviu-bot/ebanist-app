/* D-315: «How to»: fiecare funcție din aplicație are ghid, în 7 limbi, cu imagine; butoanele numite există.   node --test test/howto.test.js */
const { test } = require("node:test"), assert = require("node:assert/strict"), fs = require("fs"), path = require("path");
const R = path.join(__dirname, ".."), rd = f => fs.readFileSync(path.join(R, f), "utf8"), LANGS = ["en", "ro", "it", "fr", "de", "pl", "es"];
const E = new Function(rd("app/ebanist-tools.js") + "\nreturn globalThis.EBTools;")(), CATS = ["start", ...E.ALL];
const HOW = Object.fromEntries(CATS.map(c => [c, JSON.parse(rd(`site-src/howto/${c}.json`)).items])), CAP = Object.fromEntries(CATS.map(c => [c, Object.assign({}, ...fs.readdirSync(path.join(R, "site-src/howto/cap")).filter(f => f === c + ".cjs" || new RegExp("^" + c + "-\\w+\\.cjs$").test(f)).map(f => require(path.join(R, "site-src/howto/cap", f))))]));
const noCode = h => h.split(/<(?=script|style)/i).map((x, i) => i ? x.slice(x.search(/<\/(?:script|style)/i)) : x).join("<");   /* pagina fără scripturi și stiluri */
test("fiecare funcție din «Toate funcțiile» are exact un ghid, în categoria ei", () => {
  const seen = {}; for (const c of CATS) for (const x of HOW[c]) for (const e of x.els) { assert.ok(!seen[e], "de două ori: " + e); seen[e] = c; }
  for (const it of E.ITEMS) assert.equal(seen[it.el], it.cat, it.el); assert.equal(Object.keys(seen).length, E.ITEMS.length);
});
test("structura e aceeași în 7 limbi, id-urile sunt unice", () => {
  const ids = new Set();
  for (const c of CATS) for (const x of HOW[c]) { assert.ok(!ids.has(x.id), x.id); ids.add(x.id); assert.deepEqual(Object.keys(x.t).sort(), [...LANGS].sort(), x.id);
    for (const l of LANGS) { const s = x.t[l]; assert.ok(s.title && s.use, x.id + l); assert.ok(s.steps.length >= 2 && s.steps.length <= 7, x.id + l); assert.equal(s.steps.length, x.t.en.steps.length, x.id + l); assert.equal(!!s.tip, !!x.t.en.tip, x.id + l); assert.ok(!/<|https?:|stripe|\d\s?€/i.test(JSON.stringify(s)), x.id + l); } }
});
test("fiecare ghid are imagine în fiecare limbă, iar clipul există și e mic", () => {
  for (const c of CATS) { assert.deepEqual(Object.keys(CAP[c]).sort(), HOW[c].map(x => x.id).sort(), c);
    for (const x of HOW[c]) for (const l of LANGS) { const b = path.join(R, "site/howto", l, x.id); assert.ok(fs.statSync(b + ".webp").size > 3000, b); if (CAP[c][x.id].clip) { const n = fs.statSync(b + ".mp4").size; assert.ok(n > 5000 && n < 2.5e6, b + n); } } }
});
test("paginile, căutarea și sitemap-ul", () => {
  const sm = rd("sitemap.xml");
  for (const l of LANGS) for (const c of ["", ...CATS]) { const p = (l === "en" ? "" : l + "/") + "howto/" + (c ? c + "/" : ""), h = rd(p + "index.html"); assert.ok(h.includes(`<html lang="${l}">`) && !/undefined|\{\{/.test(noCode(h)), p); assert.ok(sm.includes(`https://ebanist.com/${p}<`), p); }
  for (const l of LANGS) for (const c of CATS) { const h = rd((l === "en" ? "" : l + "/") + `howto/${c}/index.html`); for (const x of HOW[c]) { assert.ok(h.includes(`/site/howto/${l}/${x.id}.webp`), `${l} ${x.id}: imaginea nu e pe pagină`); assert.equal(h.includes(`/site/howto/${l}/${x.id}.mp4`), !!CAP[c][x.id].clip, `${l} ${x.id}: clipul`); } }
  for (const it of E.ITEMS) { const h = rd(`ro/howto/${it.cat}/index.html`); assert.equal(h.split(`id="${it.el}"`).length, 2, it.el); }
  assert.equal(E.howUrl("en", { cat: "cut", el: "btnSaw" }), "/howto/cut/#btnSaw"); assert.equal(E.howUrl("de"), "/de/howto/");
});
