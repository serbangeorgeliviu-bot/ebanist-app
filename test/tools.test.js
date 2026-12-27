/* D-313: «Toate funcțiile».   node --test test/tools.test.js */
const { test } = require("node:test"), assert = require("node:assert/strict"), fs = require("fs"), path = require("path");
const rd = f => fs.readFileSync(path.join(__dirname, "..", f), "utf8");
const E = new Function(rd("app/ebanist-tools.js") + "\nreturn globalThis.EBTools;")(), APP = rd("app/index.html"), UI = rd("app/ebanist-site-ui.js");
const noCode = h => h.split(/<(?=script|style)/i).map((x, i) => i ? x.slice(x.search(/<\/(?:script|style)/i)) : x).join("<");   /* pagina fără scripturi și stiluri */
test("fiecare funcție are un buton adevărat, o categorie cunoscută și apare o singură dată", () => {
  const ids = E.ITEMS.map(x => x.el); assert.equal(new Set(ids).size, ids.length);
  for (const x of E.ITEMS) { assert.ok(APP.includes(`id="${x.el}"`) || UI.includes(`"${x.el}"`), x.el); assert.ok(E.ALL.includes(x.cat), x.el); if (x.v) assert.ok(APP.includes(`id="v-${x.v}"`), x.v); }
  for (const c of E.ALL) assert.ok(E.ITEMS.some(x => x.cat === c), c);
});
test("toate exporturile din Documente sunt în foaie", () => {
  const s = APP.slice(APP.indexOf('id="sgExp_expClient"'), APP.indexOf('id="sgSumMat"')), ids = [...s.matchAll(/<button[^>]*id="(btn[A-Za-z]+)"/g)].map(m => m[1]);
  assert.ok(ids.length > 10); for (const i of ids) assert.ok(E.ITEMS.some(x => x.el === i), i);
});
test("căutarea: fără diacritice, mai multe cuvinte, numele înaintea categoriei", () => {
  const L = [{ name: "Plan", catName: "Taie etichete" }, { name: "Etichete pe rolă 100 × 50", catName: "Taie" }, { name: "Ușă łukowa", catName: "Proiectează" }];
  assert.equal(E.search(L, "ETICHETE")[0].name, L[1].name); assert.equal(E.search(L, "rola etich").length, 1); assert.equal(E.search(L, "usa lukowa").length, 1);
  assert.equal(E.search(L, "zzz").length, 0); assert.equal(E.search(L, " ").length, 3);
});
test("texte în 7 limbi, aceleași chei; modulul e în pagină și în SHELL", () => {
  const k = Object.keys(E.T.ro).sort(); assert.equal(Object.keys(E.T).length, 7);
  for (const l in E.T) { assert.deepEqual(Object.keys(E.T[l]).sort(), k, l); for (const c of E.ALL) assert.ok(E.T[l]["c_" + c] && E.T[l]["d_" + c]); }
  assert.ok(rd("app/sw.js").includes('"./ebanist-tools.js"') && APP.includes('src="./ebanist-tools.js"'));
});
test("site: șase categorii pe prima pagină, filtru și tip pe fiecare articol din blog", () => {
  for (const l of ["", "ro/", "it/", "fr/", "de/", "pl/", "es/"]) {
    const h = rd(l + "index.html"), f = rd(l + "features/index.html"), n = (s, r) => (s.match(r) || []).length;
    assert.equal(n(h, /class="cat-t rv"/g), 6, l); assert.equal(n(f, /class="cat rv"/g), 6, l);
    /* D-316: prima pagină scurtă; ce s-a mutat e pe «Funcții», o singură dată */
    for (const id of ["features", "output", "problem", "who", "work"]) { assert.equal(n(h, new RegExp(`id="${id}"`, "g")), 0, l + id); assert.equal(n(f, new RegExp(`id="${id}"`, "g")), 1, l + id); }
    for (const id of ["projects", "blog", "story", "news", "pricing", "faq"]) assert.equal(n(h, new RegExp(`id="${id}"`, "g")), 1, l + id);
    assert.ok(h.includes(`href="/${l}features/"`) && h.includes(`href="/${l}howto/cut/"`), l); assert.ok(!/undefined|\{\{/.test(noCode(f)), l);
    const b = rd(l + "blog/index.html"), a = (b.match(/class="blog-card[ "]/g) || []).length; assert.ok(a >= 6, l); assert.equal((b.match(/data-kind="(news|guide)"/g) || []).length, a, l); assert.ok(b.includes('data-f="guide"'));
  }
});
