/* Feroneria în limba utilizatorului (audit feronerie): vocabularul e complet în cele 7 limbi, fiecare text din datele generate e
   tradus sau ascuns, iar notele interne de extragere nu ajung în fișă. Rulează: cd test && node --test hwtext.test.js */
const test = require("node:test"), assert = require("node:assert"), fs = require("fs"), path = require("path"), vm = require("vm");
const APP = path.join(__dirname, "..", "app"), L7 = ["it", "ro", "en", "fr", "de", "pl", "es"];
const c = { console }; c.globalThis = c; c.window = c; vm.createContext(c);
["hwtext", "hwindex", "hinges-data", "hinges", "hinges-more-data", "hinges-more-i18n", "hinges-more", "slides-data", "slides", "corner-data", "sliding-data", "sliding-i18n", "sliding"]
  .forEach(f => vm.runInContext(fs.readFileSync(path.join(APP, "ebanist-" + f + ".js"), "utf8"), c));
const T = c.EBHwText, txt = h => String(h || "").replace(/<style[\s\S]*?<\/style>/g, "").replace(/<[^>]+>/g, "\n").replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">");
const sheets = l => {
  const o = {};
  Object.keys(c.EBHinges.HINGES).forEach(k => { o["h " + k] = txt(c.EBHinges.sheetHtml(c.EBHinges.HINGES[k], { lang: l })); });
  c.EBHingesMore.catalogEntries().forEach(e => { o["m " + e.id] = txt(c.EBHingesMore.sheetHtml(e.id, { lang: l })); });
  Object.values(c.EBSlides.SYSTEMS).filter(s => s.kind !== "drill").forEach(s => { o["s " + s.key] = txt(c.EBSlides.sheetHtml(s.key, { lang: l })); });
  return o;
};
const S = {}; L7.forEach(l => { S[l] = sheets(l); });
/* note ale extragerii (nu ale producătorului) și chei din cod */
const INTERN = /not extracted|not transcribed|conflict|#deg|unread|confidence|extracted|\[object|undefined|\bNaN\b|\bnull\b/i;

test("fișele se scriu în toate limbile și nu poartă note interne", () => {
  const ks = Object.keys(S.it).filter(k => S.it[k].trim()); assert.ok(ks.length > 60, "fișe: " + ks.length);
  L7.forEach(l => Object.keys(S[l]).forEach(k => { const m = INTERN.exec(S[l][k]); assert.ok(!m, `${l} ${k}: ${m && S[l][k].slice(Math.max(0, m.index - 60), m.index + 60)}`); }));
});
test("nicio cheie camelCase în fișe", () => {
  const bad = new Set(); Object.keys(S.de).forEach(k => S.de[k].split("\n").forEach(x => { const m = /(^|[\s(·])([a-z]{2,}[A-Z][a-z]\w*)/.exec(x); if (m) bad.add(m[2] + " @ " + k); }));
  assert.deepStrictEqual([...bad], []);
});
test("fișa germană nu seamănă cu cea engleză", () => {
  /* propoziții (≥ 4 cuvinte cu litere) identice în engleză și germană = netraduse */
  const same = new Set(); Object.keys(S.de).forEach(k => { const en = new Set(S.en[k].split("\n")); S.de[k].split("\n").forEach(x => { if (en.has(x) && T.leftover(x).length && (x.match(/\p{Ll}{3,}/gu) || []).length >= 3) same.add(x); }); });
  assert.deepStrictEqual([...same], []);
});
test("textele din datele generate: traduse sau ascunse, niciun cuvânt rămas", () => {
  const left = new Set(), add = s => { if (typeof s === "string" && T.leftover(s).length) left.add(s + " → " + T.leftover(s)); else if (s && typeof s === "object") Object.values(s).forEach(add); };
  Object.values(c.EBHinges.HINGES).forEach(f => (f.notes || []).forEach(add));
  Object.values(c.EBHinges.PLATES).forEach(p => { add(p.name); add(p.fix); add(p.material); });
  Object.values(c.EBHingesMoreData.plates).forEach(p => add(p.name));
  c.EBCornerData.units.forEach(u => { add(u.name); add(u.brand); });
  c.EBSliding.list().forEach(s => { add(s.name); (s.info || []).filter(i => ["formula", "rule", "drawing", "unverified"].includes(i.k)).forEach(i => add(i.t)); });
  assert.deepStrictEqual([...left], []);
});
test("limitele de siguranță rămân, traduse", () => {
  const hit = l => Object.values(S[l]).join("\n");
  assert.match(hit("de"), /Probe empfohlen/); assert.match(hit("it"), /[Pp]rova consigliata/); assert.match(hit("ro"), /[Pp]robă recomandată/); assert.match(hit("fr"), /[Ee]ssai conseillé/); assert.match(hit("es"), /[Pp]rueba recomendada/); assert.match(hit("en"), /trial/i); assert.match(hit("pl"), /próba/);
  L7.forEach(l => assert.match(hit(l), /\d+ kg/));
});
test("nume comerciale și coduri neatinse", () => {
  L7.forEach(l => { assert.match(Object.values(S[l]).join("\n"), /CLIP top BLUMOTION/); assert.strictEqual(T.tx("CLIP top BLUMOTION", l), "CLIP top BLUMOTION"); });
  assert.notStrictEqual(T.tx("Cruciform 37x32 (BAR*), dowel o10x11.5", "it"), T.tx("Cruciform 37x32 (BAR*), dowel o10x11.5", "de"));
  assert.match(T.tx("Cruciform 37x32 (BAR*), dowel o10x11.5", "de"), /Ø10x11\.5/);
});
test("căutarea găsește în orice limbă, la singular și la plural", () => {
  const ix = c.EBHwIndex.build({ cern: [{ id: "x", b: "Blum", n: { it: "Cerniera", ro: "Balama", en: "Hinge", fr: "Charnière", de: "Scharnier", pl: "Zawias", es: "Bisagra" } }] }, [["cern", "hw_cern"]], { label: () => "Cerniere Balamale Hinges Charnières Scharniere Zawiasy Bisagras" });
  ["cerniera", "balama", "hinge", "charniere", "charnière", "scharnier", "scharniere", "zawias", "bisagra"].forEach(q => assert.strictEqual(c.EBHwIndex.search(ix, q, {}).length, 1, q));
});
