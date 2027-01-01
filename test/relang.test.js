/* D-332: numele din proiectele demo urmează limba aplicației: dus-întors prin toate limbile = copia încărcată direct în limba aceea */
"use strict";
const test = require("node:test"), assert = require("node:assert"), fs = require("fs"), path = require("path");
const vm = require("vm"), ctx = vm.createContext({}); ctx.window = ctx;
vm.runInContext(fs.readFileSync(path.join(__dirname, "../app/ebanist-demo.js"), "utf8"), ctx);
const E = ctx.EBDemo, plain = o => JSON.parse(JSON.stringify(o));
const D = Object.assign({}, E, { PN: plain(E.PN), RN: plain(E.RN) });
const LN = ["ro", "it", "en", "fr", "de", "pl", "es"];
const J = f => JSON.parse(fs.readFileSync(path.join(__dirname, "../app/demo", f), "utf8"));
const opt = lang => { let i = 0; return { lang, uid: () => "u" + (i++), names: [], today: "2027-01-01" }; };
const copies = lang => [...["living", "kitchen", "bedroom"].map(id => D.prepare(J(id + ".json"), opt(lang))), ...D.prepareCollection(J("calma-materica.json"), opt(lang))];
const strip = l => l.map(p => { const q = JSON.parse(JSON.stringify(p)); delete q.id; q.pieces.forEach(x => delete x.id); return q; });

test("tabelele de nume sunt cele din fișierele demo", () => {
  for (const id of ["living", "kitchen", "bedroom"]) { const j = J(id + ".json"); assert.deepEqual(D.PN[id], LN.map(l => j.names[l])); }
  const c = J("calma-materica.json"); assert.equal(Object.keys(D.RN).length, c.projects.length);
  c.projects.forEach(p => assert.deepEqual(D.RN[p.room.id], [LN.map(l => p.names[l]), LN.map(l => p.room.names[l]), p.room.ord]));
});
test("orice limbă → orice altă limbă = copia încărcată direct", () => {
  const ref = {}; LN.forEach(l => ref[l] = strip(copies(l)));
  for (const a of LN) for (const b of LN) {
    const got = copies(a); got.forEach(p => D.relang(p, b));
    strip(got).forEach((p, i) => assert.deepEqual(p, ref[b][i], a + " → " + b + ": " + p.name));
  }
});
test("ce a scris omul rămâne; a doua trecere nu schimbă nimic; ce e semnat nu se atinge", () => {
  const p = D.prepare(J("bedroom.json"), opt("ro")); p.name = "Dormitorul meu"; p.notes = "W2 Dressing cu uși pliante: de întrebat";
  const k = Object.keys(p.configs)[0]; p.configs["Corpul Anei"] = Object.assign({}, p.configs[k], { name: "Corpul Anei" });
  D.relang(p, "pl"); assert.equal(p.name, "Dormitorul meu"); assert.match(p.notes, /uși pliante/); assert.ok(p.configs["Corpul Anei"]); assert.ok(p.configs["W2 Garderoba drzwi składane"]);
  assert.equal(D.relang(p, "pl"), null);
  const s = D.prepare(J("bedroom.json"), opt("ro")); s.offers = [{ id: 1 }]; const b = JSON.stringify(s); assert.equal(D.relang(s, "pl"), null); assert.equal(JSON.stringify(s), b);
  assert.equal(D.relang({ name: "Casa mea", configs: {} }, "pl"), null);
});
