/* Corpurile mele (D-300, 5.205.0): biblioteca de corpuri salvate, partea pură.   node --test bodies.test.js */
const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("fs"), path = require("path");
require("../app/ebanist-bodies.js"); require("../app/ebanist-sanitize.js");
const B = globalThis.EBBodies, scrub = globalThis.EBSanitize.scrub, rd = f => fs.readFileSync(path.join(__dirname, "../app", f), "utf8");
const C = (o = {}) => Object.assign({ type: "standard", L: 600, H: 720, P: 560, matBody: "a1", matFront: "m7", doors: 1 }, o);
const n = () => { let i = 0; return () => "u_" + ++i; };

test("corpul salvat e o copie adâncă, fără ce ține de șantier sau de o distinctă anume", () => {
  const c = C({ obstacles: [{ x: 1 }], matStamp: "z", feetOk: 9, hwSel: { man: "h1" }, partitions: [{ type: "setto", x: 1 }] }), e = B.entry("u_1", "Bază", c);
  assert.equal(e.cfg.name, "Bază"); ["obstacles", "matStamp", "feetOk"].forEach(k => assert.equal(k in e.cfg, false));
  c.hwSel.man = "alt"; c.partitions[0].x = 99; assert.equal(e.cfg.hwSel.man, "h1"); assert.equal(e.cfg.partitions[0].x, 1); assert.equal("mats" in e, false);
});

test("lista sare peste intrările stricate; numele libere", () => {
  assert.deepEqual(B.list([null, 5, { name: "x" }, { name: " ", cfg: {} }, { name: "ok", cfg: C() }]).map(e => e.name), ["ok"]);
  assert.deepEqual(B.list("x"), []);
  const has = s => ["Bază", "Bază (2)"].includes(s);
  assert.equal(B.uniqueName("Bază", has), "Bază (3)"); assert.equal(B.uniqueName("Bază (2)", has), "Bază (3)"); assert.equal(B.uniqueName("Alt", has), "Alt");
});

test("materialele și articolele proprii folosite se iau cu corpul, fără poze; cele lipsă se spun", () => {
  const add = [{ id: "m7", th: 19 }, { id: "m8", th: 19 }], hw = [{ id: "h1", cat: "man", img: "data:x" }];
  const c = C({ hwSel: { man: "h1" } });
  assert.deepEqual(B.used(c, add).map(x => x.id), ["m7"]);
  assert.equal("img" in B.entry("1", "x", c, [], B.used(c, hw)).hw[0], false);
  assert.deepEqual(B.missing(C({ matStamp: "s", mat: { ripiano: "zz" }, matBack: "" }), id => id === "a1"), ["m7", "zz"]);
});

test("fișier: dus-întors identic; al doilea import nu dublează; același nume cu alt conținut nu rescrie", () => {
  const have = [B.entry("u_9", "Bază", C()), B.entry("u_8", "Dulap", C({ H: 2100 }), [{ id: "m7", spessore: 19 }])];
  const f = JSON.parse(JSON.stringify(B.pack(have, "5.205.0"))); assert.equal("id" in f.items[0], false);
  const r = B.unpack(f, scrub); assert.equal(r.dropped, 0);
  const m = B.merge([], r.items, n()); assert.equal(m.added, 2); assert.deepEqual(m.list[1].mats, have[1].mats);
  const z = B.merge(m.list, r.items, n()); assert.equal(z.added, 0); assert.equal(z.skipped, 2);
  const d = B.merge(have, [B.entry(null, "bază", C({ L: 900 }))], n()); assert.equal(d.list.length, 3); assert.equal(d.list[0].cfg.L, 600); assert.equal(d.list[2].name, "bază (2)"); assert.equal(d.list[2].cfg.name, "bază (2)");
});

test("fișier ostil sau stricat: ce nu e corp rămâne afară", () => {
  assert.equal(B.unpack({ items: [] }, scrub), null); assert.equal(B.unpack({ ebanist_bodies: 1 }, scrub), null);
  const bad = [null, { name: "a" }, { name: "b", cfg: C({ L: "600" }) }, { name: "c", cfg: C({ H: 1e9 }) }, { name: "d", cfg: C({ type: "blat" }) }, { name: "", cfg: C() }, { name: "e", cfg: C({ type: { x: 1 } }) }];
  const r = B.unpack({ ebanist_bodies: 1, items: [...bad, { name: "bun", cfg: C() }] }, scrub);
  assert.deepEqual(r.items.map(x => x.name), ["bun"]); assert.equal(r.dropped, bad.length);
  const p = B.unpack(JSON.parse('{"ebanist_bodies":1,"items":[{"name":"p","cfg":{"L":600,"__proto__":{"x":1}}}]}'), scrub); assert.equal(({}).x, undefined); assert.equal(p.items.length, 1);
});

test("banda arată ultimele 4, cele mai noi primele; textele sunt complete în 7 limbi", () => {
  assert.deepEqual(B.strip([1, 2, 3, 4, 5, 6].map(i => B.entry("u" + i, "c" + i, C()))).map(e => e.name), ["c6", "c5", "c4", "c3"]);
  const L = ["it", "ro", "en", "fr", "de", "pl", "es"], ks = Object.keys(B.I18N.ro); assert.equal(ks.length, 17);
  L.forEach(l => ks.forEach(k => { assert.ok(B.I18N[l][k], l + k); assert.equal(/\{n\}/.test(B.I18N[l][k]), /\{n\}/.test(B.I18N.ro[k]), l + k); }));
  assert.ok(rd("sw.js").includes('"./ebanist-bodies.js"') && rd("index.html").includes('src="./ebanist-bodies.js"'));
});
