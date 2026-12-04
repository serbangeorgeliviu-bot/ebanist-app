/* Ebanist — prețuri orientative pentru feroneria generată din documente oficiale (D-198).
 *
 *   node --test price-hint.test.js
 *
 * Ce rămâne adevărat: fiecare articol generat primește un preț > 0 marcat est:1; articolele cu preț, cele proprii și cele fără marcajul de generat
 * nu se ating; prețurile sunt în intervale plauzibile pe categorie; nicio categorie nu rămâne cu articole la 0.
 */
const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("fs"), vm = require("vm"), path = require("path");
const APP = path.join(__dirname, "..", "app");
const P = (() => { const c = { console, Math, JSON, Object, Array, String, Number, RegExp }; c.globalThis = c; vm.createContext(c);
  vm.runInContext(fs.readFileSync(path.join(APP, "ebanist-price-hint.js"), "utf8"), c, { filename: "ebanist-price-hint.js" }); return c.EBPriceHint; })();

function items() {
  const s = { console, Math, JSON, Object, Array, String, Number, isFinite, parseInt, parseFloat };
  s.globalThis = s; s.window = s; s.state = { lang: "it", settings: {} }; s.t = k => k; vm.createContext(s);
  ["ebanist-core.js", "ebanist-slides-data.js", "ebanist-hinges-more-data.js", "ebanist-hinges-more-i18n.js", "ebanist-hinges-more.js",
    "ebanist-open-data.js", "ebanist-open-i18n.js", "ebanist-open.js", "ebanist-sliding-data.js", "ebanist-sliding-i18n.js", "ebanist-sliding.js",
    "ebanist-drawers-more-data.js", "ebanist-drawers-more-i18n.js", "ebanist-drawers-more.js", "ebanist-corner-data.js"]
    .forEach(f => vm.runInContext(fs.readFileSync(path.join(APP, f), "utf8"), s, { filename: f }));
  const db = {};
  db.cern = Array.from(s.EBHingesMore.catalogEntries([]));
  ["push", "conn", "pushd", "pushpsu", "susp", "suprail"].forEach(c => { db[c] = Array.from(s.EBOpen.catalog(c, [])); });
  db.slide = Array.from(s.EBSliding.catalogEntries());
  db.guida = Array.from(s.EBDrawersMore.guidaEntries([]));
  db.zarga = Array.from(s.EBDrawersMore.zargaEntries([]));
  db.corner = Array.from(s.EBCornerData.units).map(u => ({ id: u.key, brand: u.brand, n: { en: u.name, it: u.name }, art: "—", price: 0, corner: 1 }));
  return db;
}

const RANGE = { cern: [1, 9], guida: [15, 45], zarga: [10, 45], push: [2, 15], pushd: [10, 150], pushpsu: [30, 70], conn: [0.2, 1.5],
  susp: [3, 10], suprail: [6, 20], corner: [18, 530], slide: [3, 250] };

test("fiecare articol generat primește preț > 0 și est:1", () => {
  const db = items(); let total = 0;
  for (const c in db) total += db[c].length;
  assert.ok(total > 700, "catalogul generat ar trebui să aibă sute de articole, are " + total);
  const n = P.apply(db);
  assert.equal(n, total);
  for (const c in db) for (const e of db[c]) { assert.ok(e.price > 0 && e.est === 1, c + " " + e.id); }
});

test("prețurile stau în intervale plauzibile pe categorie", () => {
  const db = items(); P.apply(db);
  for (const c in db) { const [lo, hi] = RANGE[c]; assert.ok(RANGE[c], c);
    for (const e of db[c]) assert.ok(e.price >= lo && e.price <= hi, c + " " + e.id + " " + e.price); }
});

test("un preț existent, un articol propriu sau fără marcaj de generat nu se ating", () => {
  const db = { cern: [
    { id: "a", brand: "Blum", n: { en: "CLIP top BLUMOTION" }, price: 3.1, more: 1 },
    { id: "b", brand: "Hettich", n: { en: "Sensys 8645i" }, price: 0, custom: 1, more: 1 },
    { id: "c", brand: "Blum", n: { en: "CLIP top" }, price: 0 },
    { id: "d", brand: "Hettich", n: { en: "Sensys 8645i 110°" }, price: 0, more: 1 }] };
  assert.equal(P.apply(db), 1);
  assert.deepEqual([db.cern[0].price, db.cern[1].price, db.cern[2].price, db.cern[3].price], [3.1, 0, 0, 5.5]);
  assert.equal(db.cern[0].est, undefined);
});

test("clase: soft close costă mai mult decât închidere simplă; unghi mare mai mult decât clasa; LeMans mai mult decât un suport", () => {
  assert.ok(P.hint("cern", { brand: "Hettich", n: { en: "Sensys 8645i 110°" } }) > P.hint("cern", { brand: "Hettich", n: { en: "Intermat 9943 110°" } }));
  assert.ok(P.hint("cern", { brand: "Salice", n: { en: "Silentia+ S200 165°" } }) >= 8);
  assert.ok(P.hint("corner", { brand: "Kesseböhmer", n: { en: "LeMans II" } }) > P.hint("corner", { brand: "Häfele", n: { en: "Tikla table bracket" } }) * 10);
  assert.equal(P.hint("nimic", {}), null);
});

test("factorul de lungime: 0,75 la 250 mm, 1 la 450, 1,25 la 650; adâncimea corpului → lungimea nominală", () => {
  assert.equal(P.lengthFactor(250), 0.75); assert.equal(P.lengthFactor(450), 1); assert.equal(P.lengthFactor(650), 1.25);
  assert.equal(P.lengthFactor(100), 0.75); assert.equal(P.lengthFactor(900), 1.25); assert.equal(P.lengthFactor(0), 1); assert.equal(P.lengthFactor(null), 1);
  assert.equal(P.nlOfDepth(560), 500); assert.equal(P.nlOfDepth(330), 250); assert.equal(P.nlOfDepth(900), 650); assert.equal(P.nlOfDepth(undefined), 450);
  for (let n = 250; n < 650; n += 10) assert.ok(P.lengthFactor(n + 10) >= P.lengthFactor(n));
});
