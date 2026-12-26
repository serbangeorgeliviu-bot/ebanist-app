/* D-296: ultimele proiecte pe site (acasă și în capul blogului), în toate limbile. node --test projects-site.test.js */
const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("fs"), path = require("path");
const { execFileSync } = require("child_process");
const ROOT = path.join(__dirname, "..");
const rd = f => fs.readFileSync(path.join(ROOT, f), "utf8");
const cfg = JSON.parse(rd("site-src/site.config.json"));
const dir = l => (l === cfg.DEFAULT_LANG ? "" : l + "/");
const SLUGS = ["nancy-classic-sideboard", "calma-materica-riviera-2027"];
const G = SLUGS.map(s => JSON.parse(rd(`site-src/guides/${s}.json`)));
const TR = Object.fromEntries(cfg.LANGS.map(l => [l, JSON.parse(rd(`site-src/i18n/${l}.json`))]));

test("imaginile proiectelor există: perechi 800/1600, detalii și OG, în AVIF și WebP", () => {
  for (const g of G) {
    assert.equal(g.pair.length, 2);
    for (const p of g.pair) for (const w of [800, 1600]) for (const x of ["avif", "webp"]) assert.ok(fs.statSync(path.join(ROOT, `${p}-${w}.${x}`)).size > 2000, `${p}-${w}.${x}`);
    for (const p of [g.cover, ...g.shots]) for (const x of ["avif", "webp"]) assert.ok(fs.existsSync(path.join(ROOT, `${p}.${x}`)), `${p}.${x}`);
    assert.ok(fs.existsSync(path.join(ROOT, "site/og", g.og)), g.og);
  }
  assert.ok(fs.existsSync(path.join(ROOT, "site/js/compare.js")));
});
test("acasă: proiectele, apoi blogul, înaintea restului paginii; Nancy înaintea Calmei", () => {
  for (const l of cfg.LANGS) {
    const h = rd(dir(l) + "index.html"), at = s => { const i = h.indexOf(s); assert.ok(i > 0, `${l}: ${s}`); return i; };
    const pj = at('id="projects"'), n = h.indexOf(`/blog/${SLUGS[0]}/"`, pj), c = h.indexOf(`/blog/${SLUGS[1]}/"`, pj), bl = at('id="blog"');
    assert.ok(pj < n && n < c && c < bl && bl < at('id="screens"'), l);
    assert.equal((h.match(/data-ba/g) || []).length, 2, l);
    assert.ok(h.includes("/site/js/compare.js"), l);
    assert.ok(h.includes(`demo=calma`), l);
  }
});
test("indexul blogului: ambele proiecte deasupra articolelor", () => {
  for (const l of cfg.LANGS) {
    const h = rd(dir(l) + "blog/index.html"), art = h.indexOf("blog-grid\"");
    assert.ok(art > 0, l);
    for (const s of SLUGS) { const i = h.indexOf(`/blog/${s}/"`, h.indexOf("<main")); assert.ok(i > 0 && i < art, `${l} ${s}`); }
  }
});
test("meniul are Proiecte și Blog, în limba paginii", () => {
  for (const l of cfg.LANGS) for (const p of ["index.html", "blog/index.html", `blog/${SLUGS[0]}/index.html`, "serie/calma-materica/index.html"]) {
    const h = rd(dir(l) + p), nav = (h.match(/<nav class="nav"[\s\S]*?<\/nav>/) || [""])[0];
    assert.ok(nav.includes(`>${TR[l]["nav.projects"]}</a>`), `${l} ${p} proiecte`);
    assert.ok(nav.includes(`>${TR[l]["nav.blog"]}</a>`) && /href="[^"]*\/blog\/"/.test(nav), `${l} ${p} blog`);
  }
});
test("textele există în fiecare limbă și nu sunt copii ale englezei", () => {
  const long = x => [x.title, x.desc, x.lead, x.alt, x.cap, x.cta, x.note.p, ...x.shots, ...x.sections.flatMap(s => [s.h, s.p])];
  for (const g of G) for (const l of cfg.LANGS) {
    const x = g[l], e = g.en; assert.ok(x, l);
    long(x).forEach((v, i) => { assert.ok(v && v.trim(), `${l} ${i}`); if (l !== "en") assert.notEqual(v, long(e)[i], `${l} ${i}`); });
    assert.equal(x.facts.length, e.facts.length); assert.equal(x.shots.length, g.shots.length);
    assert.equal(x.facts.map(f => f[0].replace(",", ".")).join(), e.facts.map(f => f[0]).join(), l);
  }
  for (const l of cfg.LANGS) for (const k of ["nav.projects", "pj.kicker", "pj.h", "pj.sub", "pj.read", "pj.open3d", "pj.drag", "blog.idx.list", "blog.idx.lead"]) {
    assert.ok(TR[l][k], `${l} ${k}`); if (l !== "en") assert.notEqual(TR[l][k], TR.en[k], `${l} ${k}`);
  }
});
test("sitemap: ambele proiecte, în toate limbile", () => {
  const sm = rd("sitemap.xml");
  for (const l of cfg.LANGS) for (const s of SLUGS) assert.ok(sm.includes(`https://ebanist.com/${dir(l)}blog/${s}/`), `${l} ${s}`);
});
test("D-294: proiectul clientei nu e în repo; articolul spune că mobila nu e construită", () => {
  const files = execFileSync("git", ["ls-files", "-co", "--exclude-standard"], { cwd: ROOT, encoding: "utf8", maxBuffer: 1 << 26 }).split("\n").filter(f => /nancy/i.test(f));
  assert.ok(files.length);
  for (const f of files) assert.match(f, /^(site\/img\/projects\/nancy-(closed|open|corner|details)-\d+\.(avif|webp)|site\/og\/project-nancy\.jpg|site-src\/guides\/nancy-classic-sideboard\.json|([a-z]{2}\/)?blog\/nancy-classic-sideboard\/index\.html)$/, f);
  /* numai prenumele: după „Nancy” nu urmează un alt nume propriu */
  for (const l of cfg.LANGS) assert.doesNotMatch(JSON.stringify(G[0][l]), /Nancy\s+\p{Lu}/u, l);
  assert.equal(G[0].demo, undefined);
  assert.match(G[0].en.note.p, /not been built yet/);
});
