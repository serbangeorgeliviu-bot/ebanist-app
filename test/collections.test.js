/* Ebanist — COLECȚII DE PROIECTE (D-266): app/ebanist-collections.js (pur) + demo «Calma Materica — Riviera 2027» (app/demo/calma-materica.json).
 *
 *   cd test && node --test collections.test.js
 *
 * Verificări fără browser: modelul (coll/folder pe proiect), grupare/ordine, mutare/redenumire/desfacere, textele în 7 limbi, fișierul demo (12 camere în ordinea turului),
 * copia demo (nu intră în limita gratuită, nu se dublează), igienizarea la intrare, backup/restaurare, hook-urile din index.html/sw.js. Cu aplicația vie: blocul e2e «Colecții» din run.js. */
const { test, describe } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("fs"), path = require("path"), vm = require("vm");
const APP = path.join(__dirname, "..", "app");
const rd = f => fs.readFileSync(path.join(APP, f), "utf8");
const LANGS = ["it", "ro", "en", "fr", "de", "pl", "es"];

const ctx = { console }; ctx.globalThis = ctx; vm.createContext(ctx);
["ebanist-collections.js", "ebanist-collections-i18n.js", "ebanist-demo.js", "ebanist-demo-i18n.js"].forEach(f => vm.runInContext(rd(f), ctx, { filename: f }));
const J = v => JSON.parse(JSON.stringify(v));
const EBColl = vm.runInContext("EBColl", ctx), EBDemo = vm.runInContext("EBDemo", ctx);
const COLL_I18N = J(vm.runInContext("COLL_I18N", ctx)), DEMO_I18N = J(vm.runInContext("DEMO_I18N", ctx));
const SAN = (() => { const G = {}; new Function("globalThis", rd("ebanist-sanitize.js").replace(/\}\)\(typeof window[^\n]*\n?$/, "})(globalThis);\n") + "\nreturn globalThis.EBSanitize;")(G); return G.EBSanitize; })();
const BK = new Function("globalThis", rd("ebanist-backup.js").replace(/\}\)\(typeof globalThis[^\n]*\n?$/, "})(globalThis);\n") + "\nreturn globalThis.EBBackup;")({ crypto: globalThis.crypto, TextEncoder, TextDecoder, btoa, atob });
const FILE = JSON.parse(rd("demo/calma-materica.json"));
const ROOMS = ["hol", "living", "sufragerie", "bucatarie", "spalatorie", "birou", "bar", "dormitor", "dressing", "baie", "oaspeti", "terasa"];

let seq = 0; const uid = () => "u" + (++seq);
const P = (id, extra) => Object.assign({ id, name: "P " + id, pieces: [] }, extra || {});

describe("EBColl: modelul și gruparea", () => {
  test("un proiect fără câmpuri noi rămâne în listă ca înainte (fără colecție, fără folder)", () => {
    const ps = [P("a"), P("b")];
    const g = EBColl.group(ps);
    assert.deepEqual(J(g.items.map(i => i.type)), ["proj", "proj"]);
    assert.equal(EBColl.collOf(ps[0]), null); assert.equal(EBColl.folderOf(ps[0]), null);
  });
  test("colecția stă la locul primului ei proiect; proiectele fără colecție își păstrează locul", () => {
    const ps = [P("a"), P("b", { coll: { id: "c1", name: "Casa" } }), P("c"), P("d", { coll: { id: "c1", name: "Casa" } })];
    const g = EBColl.group(ps);
    assert.deepEqual(J(g.items.map(i => i.type === "proj" ? i.p.id : "C:" + i.id)), ["a", "C:c1", "c"]);
    assert.deepEqual(J(g.items[1].projects.map(p => p.id)), ["b", "d"]);
  });
  test("folderele se ordonează după `ord`, apoi după nume; proiectele fără folder sunt «loose»", () => {
    const c = { id: "c1", name: "Casa" };
    const ps = [P("a", { coll: c, folder: { id: "z", name: "Z", ord: 3 } }), P("b", { coll: c, folder: { id: "x", name: "X", ord: 1 } }), P("c", { coll: c }), P("d", { coll: c, folder: { id: "y", name: "Y", ord: 2 } }), P("e", { coll: c, folder: { id: "x", name: "X", ord: 1 } })];
    const col = EBColl.group(ps).items[0];
    assert.deepEqual(J(col.folders.map(f => f.id)), ["x", "y", "z"]);
    assert.deepEqual(J(col.folders[0].projects.map(p => p.id)), ["b", "e"]);
    assert.deepEqual(J(col.loose.map(p => p.id)), ["c"]);
  });
  test("câmp stricat = nu e în colecție; un folder fără colecție nu există", () => {
    assert.equal(EBColl.collOf(P("a", { coll: { id: "a b", name: "x" } })), null);
    assert.equal(EBColl.collOf(P("a", { coll: { id: "ok", name: "  " } })), null);
    assert.equal(EBColl.collOf(P("a", { coll: "x" })), null);
    assert.equal(EBColl.folderOf(P("a", { folder: { id: "f", name: "F", ord: 1 } })), null, "folder fără coll");
    const p = P("a", { coll: { id: "c", name: "C" }, folder: { id: "f", name: "", ord: 1 } });
    assert.equal(EBColl.folderOf(p), null);
    const q = EBColl.clean(P("b", { coll: { id: "c", name: "C" }, folder: { id: "bad id", name: "F" } })); assert.equal(q.folder, undefined); assert.ok(q.coll);
    const r = EBColl.clean(P("c", { coll: { id: "bad id", name: "C" }, folder: { id: "f", name: "F", ord: 1 } })); assert.equal(r.coll, undefined); assert.equal(r.folder, undefined);
  });
  test("summary: camere (foldere), proiecte, piese (numărate de aplicație)", () => {
    const c = { id: "c1", name: "Casa" };
    const ps = [P("a", { coll: c, folder: { id: "x", name: "X", ord: 1 } }), P("b", { coll: c, folder: { id: "y", name: "Y", ord: 2 } }), P("d", { coll: c })];
    const col = EBColl.group(ps).items[0];
    const pcs = { a: 10, b: 20, d: 5 };
    assert.deepEqual(J(EBColl.summary(col, p => pcs[p.id])), { rooms: 2, projects: 3, pieces: 35 });
    const flat = EBColl.group([P("e", { coll: c })]).items[0];
    assert.equal(EBColl.summary(flat, () => 1).rooms, 1, "fără foldere: numărul de proiecte");
  });
});

describe("EBColl: mutare, redenumire, desfacere", () => {
  test("moveTo: colecție nouă + folder nou; ord = ultimul + 1; id simplu din nume", () => {
    const ps = [P("a"), P("b")];
    assert.ok(EBColl.moveTo(ps, ps[0], { coll: { name: "Casa Verde" }, folder: { name: "Bucătărie" } }, { uid }).ok);
    assert.deepEqual(J(ps[0].coll), { id: "c-casa-verde", name: "Casa Verde" });
    assert.deepEqual(J(ps[0].folder), { id: "f-bucatarie", name: "Bucătărie", ord: 1 });
    assert.ok(EBColl.moveTo(ps, ps[1], { coll: { id: "c-casa-verde" }, folder: { name: "Baie" } }, { uid }).ok);
    assert.equal(ps[1].folder.ord, 2); assert.equal(ps[1].coll.name, "Casa Verde");
  });
  test("același nume (fără diferență de litere) duce la colecția/folderul existent, nu dublează", () => {
    const ps = [P("a"), P("b"), P("c")];
    EBColl.moveTo(ps, ps[0], { coll: { name: "Casa" }, folder: { name: "Baie" } }, { uid });
    EBColl.moveTo(ps, ps[1], { coll: { name: "casa" }, folder: { name: "BAIE" } }, { uid });
    assert.equal(ps[1].coll.id, ps[0].coll.id); assert.equal(ps[1].folder.id, ps[0].folder.id);
    assert.equal(EBColl.collections(ps).length, 1);
    EBColl.moveTo(ps, ps[2], { coll: { name: "Casa" }, folder: { name: "Baie" } }, { uid });
    assert.equal(EBColl.foldersOf(ps, ps[0].coll.id).length, 1);
  });
  test("nume gol = refuz, proiectul rămâne cum era; destinație null scoate din colecție", () => {
    const ps = [P("a", { coll: { id: "c", name: "C" }, folder: { id: "f", name: "F", ord: 1 } })];
    assert.equal(EBColl.moveTo(ps, ps[0], { coll: { name: "  " } }).ok, false);
    assert.equal(EBColl.moveTo(ps, ps[0], { coll: { id: "c" }, folder: { name: "" } }).ok, false);
    assert.equal(ps[0].coll.id, "c"); assert.equal(ps[0].folder.id, "f");
    assert.ok(EBColl.moveTo(ps, ps[0], { coll: null }).ok); assert.equal(ps[0].coll, undefined); assert.equal(ps[0].folder, undefined);
  });
  test("mutarea nu atinge nimic altceva al proiectului (steagul showcase, piesele, setările rămân)", () => {
    const p = P("a", { showcase: "calma", pieces: [{ id: "x", lung: 100, larg: 50, pz: 1 }], configs: { A: { L: 1 } }, name: "Hol" });
    const before = J(p); delete before.coll; delete before.folder;
    EBColl.moveTo([p], p, { coll: { name: "Casa" }, folder: { name: "Hol" } }, { uid });
    const after = J(p); delete after.coll; delete after.folder;
    assert.deepEqual(after, before);
    assert.equal(EBDemo.counts(p), false, "copia demo mutată tot nu intră în limita gratuită");
  });
  test("renameColl/renameFolder: pe toate proiectele lor; nume gol nu schimbă nimic", () => {
    const c = { id: "c1", name: "Casa" };
    const ps = [P("a", { coll: c, folder: { id: "x", name: "X", ord: 1 } }), P("b", { coll: c, folder: { id: "x", name: "X", ord: 1 } }), P("d", { coll: c, folder: { id: "y", name: "Y", ord: 2 } }), P("e")];
    assert.equal(EBColl.renameColl(ps, "c1", "  Vila  Mare "), 3);
    assert.ok(ps.slice(0, 3).every(p => p.coll.name === "Vila Mare")); assert.equal(ps[3].coll, undefined);
    assert.equal(EBColl.renameFolder(ps, "c1", "x", "Living"), 2);
    assert.equal(ps[0].folder.name, "Living"); assert.equal(ps[0].folder.ord, 1); assert.equal(ps[2].folder.name, "Y");
    assert.equal(EBColl.renameColl(ps, "c1", " "), 0); assert.equal(EBColl.renameFolder(ps, "c1", "x", ""), 0);
  });
  test("ungroup: proiectele ies din colecție, niciunul nu se șterge; ștergerea ultimului proiect dintr-un folder scoate folderul", () => {
    const c = { id: "c1", name: "Casa" };
    let ps = [P("a", { coll: c, folder: { id: "x", name: "X", ord: 1 } }), P("b", { coll: c, folder: { id: "y", name: "Y", ord: 2 } })];
    assert.deepEqual(J(EBColl.foldersOf(ps, "c1").map(f => f.id)), ["x", "y"]);
    ps = ps.filter(p => p.id !== "a");   /* ștergerea proiectului = scoaterea lui din listă */
    assert.deepEqual(J(EBColl.foldersOf(ps, "c1").map(f => f.id)), ["y"], "folderul gol dispare");
    assert.equal(EBColl.ungroup(ps, "c1"), 1); assert.equal(ps.length, 1); assert.equal(ps[0].coll, undefined);
    assert.equal(EBColl.group(ps).items[0].type, "proj");
  });
  test("newCollection / newFolder: din proiecte alese; fără proiecte sau fără nume nu se creează nimic", () => {
    const ps = [P("a"), P("b"), P("c")];
    assert.equal(EBColl.newCollection(ps, "Casa", []).ok, false); assert.equal(EBColl.newCollection(ps, "", ["a"]).ok, false);
    assert.ok(ps.every(p => !p.coll));
    const r = EBColl.newCollection(ps, "Casa", ["a", "c"], { uid }); assert.ok(r.ok);
    assert.equal(ps[0].coll.id, ps[2].coll.id); assert.equal(ps[1].coll, undefined);
    assert.equal(EBColl.newFolder(ps, ps[0].coll.id, "Baie", ["b"]).ok, false, "b nu e în colecție");
    assert.ok(EBColl.newFolder(ps, ps[0].coll.id, "Baie", ["a", "c"], { uid }).ok);
    assert.equal(ps[0].folder.id, ps[2].folder.id); assert.equal(ps[0].folder.name, "Baie");
    assert.equal(EBColl.newFolder(ps, "nope", "X", ["a"]).ok, false);
  });
  test("numele se curăță (spații, caractere de control, lungime 80)", () => {
    const ps = [P("a")];
    EBColl.moveTo(ps, ps[0], { coll: { name: "A\u0000\u202E  b\n" + "x".repeat(200) } }, { uid });
    assert.ok(ps[0].coll.name.length <= 80 && !/[\u0000\u202E\n]/.test(ps[0].coll.name));
  });
  test("id de colecție care nu se potrivește cu un nume (slug gol, ex. doar emoji) cade pe uid()", () => {
    const ps = [P("a")];
    assert.ok(EBColl.moveTo(ps, ps[0], { coll: { name: "★★" } }, { uid }).ok);
    assert.match(ps[0].coll.id, /^c-u\d+$/);
  });
});

describe("Textele (7 limbi)", () => {
  test("COLL_I18N: aceleași chei în toate limbile, niciuna goală, aceleași {n}", () => {
    const ref = Object.keys(COLL_I18N.en).sort();
    assert.ok(ref.length >= 30);
    for (const L of LANGS) {
      assert.deepEqual(Object.keys(COLL_I18N[L]).sort(), ref, L);
      for (const k of ref) {
        assert.ok(String(COLL_I18N[L][k]).trim().length > 1, L + "." + k);
        assert.equal((COLL_I18N[L][k].match(/\{n\}/g) || []).length, (COLL_I18N.en[k].match(/\{n\}/g) || []).length, L + "." + k + ": {n}");
      }
    }
  });
  test("DEMO_I18N: cardul colecției (nume, descriere, chip-uri, mesaj) în toate limbile", () => {
    for (const L of LANGS) for (const k of ["demoN_calma", "demoD_calma", "demoChipRooms", "demoChipFolders", "demoDoneColl"]) assert.ok(DEMO_I18N[L][k] && DEMO_I18N[L][k].length > 3, L + "." + k);
    for (const L of LANGS) assert.ok(/\{n\}/.test(DEMO_I18N[L].demoDoneColl), L);
    assert.notEqual(DEMO_I18N.ro.demoD_calma, DEMO_I18N.en.demoD_calma);
  });
});

describe("Fișierul demo: 12 camere, câte un folder, în ordinea turului", () => {
  test("structura: o colecție, 12 proiecte, folder și nume în 7 limbi, ord 1..12", () => {
    assert.equal(FILE.id, "calma"); assert.equal(FILE.showcase, "calma");
    assert.equal(FILE.coll.id, "calma-riviera-2027");
    for (const L of LANGS) assert.equal(FILE.coll.names[L], "Calma Materica — Riviera 2027");
    assert.deepEqual(FILE.projects.map(p => p.room.id), ROOMS);
    FILE.projects.forEach((p, i) => {
      assert.equal(p.room.id, ROOMS[i]); assert.equal(p.room.ord, i + 1); assert.equal(p.folder, undefined, "în fișier folderul e `room`; `folder` se pune la încărcare");
      for (const L of LANGS) { assert.ok(p.names[L] && p.names[L].length > 5, p.room.id + " nume " + L); assert.ok(p.room.names[L], p.room.id + " folder " + L); assert.ok(/Calma Materica/.test(p.names[L]), p.room.id + " " + L); }
      assert.ok(p.pieces.length >= 30 && Object.keys(p.configs).length >= 4 && p.layout && p.survey.walls.length >= 4, p.room.id);
      assert.ok(!p.id && p.pieces.every(x => !x.id), "id-urile se pun la încărcare");
      assert.equal(typeof p.floorTone, "number");
    });
  });
  test("numele folderelor în engleză sunt cele din interfața clipurilor", () => {
    assert.deepEqual(FILE.projects.map(p => p.room.names.en), ["Entrance hall", "Living room", "Dining room", "Kitchen", "Laundry room", "Home office", "Bar & wine", "Master bedroom", "Walk-in closet", "Bathroom", "Guest room", "Terrace"]);
    assert.equal(new Set(FILE.projects.map(p => p.room.names.ro)).size, 12);
  });
  test("fiecare corp are piese și poziție în cameră, nicio piesă fără corp (ca la celelalte demo-uri)", () => {
    for (const p of FILE.projects) {
      for (const name of Object.keys(p.configs)) { if (p.configs[name].type !== "nisa") assert.ok(p.pieces.some(x => x.gen === name), p.room.id + ": fără piese " + name); assert.ok(p.layout[name], p.room.id + ": fără poziție " + name); }
      for (const x of p.pieces) assert.ok(p.configs[x.gen], p.room.id + ": piesă fără corp " + x.gen);
    }
  });
  test("numele modulelor rămân în engleză (nu se traduc)", () => {
    const names = FILE.projects.flatMap(p => Object.keys(p.configs));
    assert.ok(names.some(n => /^H01a Column/.test(n)) || names.some(n => /Column/.test(n)));
    assert.ok(names.every(n => !/[ăîșțâ]/i.test(n)), "niciun nume de modul în română (panourile waterfall poartă wfLbl în engleză)");
  });
  test("instantaneul de referință (test/golden/calma.json): 12 camere, 0 erori blocante, rândurile = piesele din fișier", () => {
    const G = JSON.parse(fs.readFileSync(path.join(__dirname, "golden", "calma.json"), "utf8"));
    assert.deepEqual(Object.keys(G), ROOMS);
    for (const p of FILE.projects) { const g = G[p.room.id]; assert.equal(g.auditBlocking, 0, p.room.id); assert.equal(g.cutRows, p.pieces.length, p.room.id); assert.ok(/^[0-9a-f]{16}$/.test(g.cutHash)); assert.ok(g.netto > 0 && g.operations > 100, p.room.id); }
  });
  test("dimensiune: un singur fișier sub 400 KB (intră în cache-ul rulant al service worker-ului)", () => assert.ok(fs.statSync(path.join(APP, "demo", "calma-materica.json")).size < 400 * 1024));
});

describe("EBDemo: colecția demo", () => {
  test("lista are 4 intrări; a patra e colecția", () => {
    const l = J(EBDemo.list());
    assert.deepEqual(l.map(d => d.id), ["living", "kitchen", "bedroom", "calma"]);
    assert.equal(l[3].collection, true); assert.equal(l[3].file, "demo/calma-materica.json"); assert.ok(!l[0].collection);
  });
  test("publicare pe episoade (D-276): numai camerele cu episod apar; camera nouă se adaugă o dată, cea ștearsă nu revine", () => {
    const pub = J(EBDemo.get("calma").rooms);
    assert.deepEqual(pub, ROOMS.slice(0, pub.length), "în ordinea turului, fără goluri");
    const o = { lang: "ro", uid, names: [], today: "2027-01-02" };
    const have = EBDemo.prepareCollection(FILE, Object.assign({ rooms: pub }, o));
    assert.deepEqual(J(have.map(p => p.folder.id)), pub);
    assert.equal(EBDemo.newRooms(FILE, have, Object.assign({ rooms: pub }, o)).length, 0);
    const more = ROOMS.slice(0, pub.length + 1);
    assert.deepEqual(J(EBDemo.newRooms(FILE, have, Object.assign({ rooms: more }, o)).map(p => p.folder.id)), [ROOMS[pub.length]]);
    assert.deepEqual(J(EBDemo.newRooms(FILE, have.slice(1), Object.assign({ rooms: more }, o)).map(p => p.folder.id)), [ROOMS[pub.length]]);
  });
  test("prepareCollection: 12 copii cu id-uri noi, `coll`/`folder` în limba cerută, steag showcase, sursa neatinsă", () => {
    const before = JSON.stringify(FILE); let n = 0; const u = () => "q" + (++n);
    const out = J(EBDemo.prepareCollection(FILE, { lang: "ro", uid: u, names: [], today: "2027-01-02" }));
    assert.equal(JSON.stringify(FILE), before);
    assert.equal(out.length, 12);
    assert.equal(new Set(out.map(p => p.id)).size, 12);
    for (const p of out) {
      assert.equal(p.room, undefined, "`room` nu intră în proiect");
      assert.equal(p.showcase, "calma"); assert.equal(p.demo, undefined); assert.equal(p.names, undefined); assert.equal(p.date, "2027-01-02"); assert.equal(p.client, "");
      assert.equal(p.coll.id, "calma-riviera-2027"); assert.equal(p.coll.name, "Calma Materica — Riviera 2027");
      assert.ok(p.pieces.every(x => x.id && x.done === 0)); assert.equal(new Set(p.pieces.map(x => x.id)).size, p.pieces.length);
    }
    assert.deepEqual(out.map(p => p.folder.name).slice(0, 3), ["Hol", "Living", "Sufragerie"]);
    assert.equal(out[0].name, FILE.projects[0].names.ro);
    const en = J(EBDemo.prepareCollection(FILE, { lang: "en", uid: u, names: [] }));
    assert.equal(en[7].folder.name, "Master bedroom"); assert.equal(en[7].name, "Master bedroom — Calma Materica");
    const xx = J(EBDemo.prepareCollection(FILE, { lang: "xx", uid: u, names: [] })); assert.equal(xx[0].folder.name, "Entrance hall", "limbă necunoscută → en");
  });
  test("D-310: numele corpurilor sunt în limba aleasă; codul, ordinea, piesele și cotele rămân; engleza e fișierul", () => {
    const code = k => (/^[A-Z]\d+[a-z]? /.exec(k) || [""])[0], run = lang => J(EBDemo.prepareCollection(FILE, { lang, uid, names: [] })), en = run("en");
    const SAME = { it: ["Base"], fr: ["Console", "Vitrine"], de: ["Sideboard", "Vitrine"] };   /* cuvinte la fel în engleză */
    en.forEach((p, i) => assert.deepEqual(Object.keys(p.configs), Object.keys(FILE.projects[i].configs)));
    for (const lang of ["ro", "it", "fr", "de", "pl", "es"]) run(lang).forEach((p, i) => {
      const a = Object.keys(en[i].configs), b = Object.keys(p.configs), at = lang + " " + p.name;
      assert.equal(new Set(b).size, a.length, at + ": niciun corp pierdut");
      a.forEach((k, n) => { assert.equal(code(b[n]), code(k), at); assert.equal(p.configs[b[n]].name, b[n], at); if (b[n] === k) assert.ok((SAME[lang] || []).some(w => k.includes(w)), at + ": netradus: " + k); });
      const cut = q => q.pieces.map(x => [x.elemento, x.materiale, x.lung, x.larg, x.pz]); assert.deepEqual(cut(p), cut(en[i]), at);
      const known = new Set(b); (p.worktops || []).forEach(w => { known.add(w.name); (w.names || []).forEach(n => known.add(n)); (w.mods || []).forEach(m => assert.ok(p.configs[m], at + ": blat pe " + m)); });
      p.pieces.forEach(x => { if (x.gen) assert.ok(known.has(x.gen) || known.has(x.gen.replace(/ B$/, "")), at + ": piesă fără corp " + x.gen); });
      Object.keys(p.layout || {}).forEach(k => assert.ok(known.has(k), at + ": poziție fără corp " + k));
      assert.ok(!/waterfall [LR]/.test(JSON.stringify(p)), at);
    });
    const again = J(EBDemo.prepareCollection(FILE, { lang: "en", uid, names: [FILE.projects[0].names.en] }));
    assert.equal(again[0].name, FILE.projects[0].names.en + " (2)");
  });
  test("limita gratuită: nicio copie nu se numără, nici după mutare; existingAll le regăsește (se redeschid, nu se dublează)", () => {
    const out = J(EBDemo.prepareCollection(FILE, { lang: "en", uid, names: [] }));
    assert.ok(out.every(p => EBDemo.counts(p) === false));
    EBColl.moveTo(out, out[1], { coll: { id: "calma-riviera-2027" }, folder: { name: "Showpieces" } }, { uid });
    assert.equal(EBDemo.counts(out[1]), false);
    const mine = [{ id: "m", name: "Al meu" }].concat(out);
    assert.equal(EBDemo.existingAll(mine, "calma").length, 12); assert.equal(EBDemo.existingAll(mine, "living").length, 0);
    assert.equal(EBDemo.counts(mine[0]), true);
  });
});

describe("Igienizare, backup, duplicare", () => {
  const proj = extra => Object.assign({ id: "p", name: "P", pieces: [{ id: "a", modulo: "M", elemento: "E", lung: 800, larg: 400, pz: 1, materiale: "x", bordo: "" }] }, extra);
  test("EBSanitize.project: păstrează coll/folder valide, scoate ce e stricat, șterge folderul fără colecție", () => {
    const ok = SAN.project(proj({ coll: { id: "c1", name: "Casa" }, folder: { id: "f1", name: "Baie", ord: 3 } })).value;
    assert.deepEqual(J(ok.coll), { id: "c1", name: "Casa" }); assert.deepEqual(J(ok.folder), { id: "f1", name: "Baie", ord: 3 });
    const bad = SAN.project(proj({ coll: { id: "x y", name: "Casa" }, folder: { id: "f1", name: "Baie", ord: 3 } })).value;
    assert.equal(bad.coll, undefined); assert.equal(bad.folder, undefined);
    const nof = SAN.project(proj({ coll: { id: "c1", name: "Casa" }, folder: "nu e obiect" })).value;
    assert.ok(nof.coll); assert.equal(nof.folder, undefined);
    const lone = SAN.project(proj({ folder: { id: "f1", name: "Baie", ord: 1 } })).value; assert.equal(lone.folder, undefined);
    const noord = SAN.project(proj({ coll: { id: "c1", name: "Casa" }, folder: { id: "f1", name: "Baie" } })).value; assert.equal(noord.folder.ord, 1e6);
  });
  test("numele cu marcaj nu ajunge în stare ca marcaj", () => {
    const p = SAN.project(proj({ coll: { id: "c1", name: "<img src=x onerror=alert(1)>" }, folder: { id: "f1", name: "\"x\" onfocus=\"1\"", ord: 1 } })).value;
    assert.ok(!/<img/.test(p.coll.name)); assert.ok(!/"x" onfocus/.test(p.folder.name));
  });
  test("backup: proiectele se salvează întregi, deci coll/folder trec prin build → igienizare → restaurare fără chei noi în state", () => {
    const ps = [proj({ id: "a", coll: { id: "c1", name: "Casa" }, folder: { id: "f1", name: "Baie", ord: 2 }, showcase: "calma" }), proj({ id: "b" })];
    const pkg = BK.build({ ver: "5.173.0", date: "2027-01-01", projects: ps, settings: {} });
    assert.deepEqual(Object.keys(pkg.state).sort(), ["projects", "settings", "stock"], "state n-a primit câmpuri noi");
    const back = SAN.backup(JSON.parse(JSON.stringify(pkg))).value.state.projects;
    assert.deepEqual(J(back[0].coll), { id: "c1", name: "Casa" }); assert.deepEqual(J(back[0].folder), { id: "f1", name: "Baie", ord: 2 }); assert.equal(back[0].showcase, "calma");
    assert.equal(back[1].coll, undefined);
  });
  test("un backup cu coll/folder stricate nu își pierde proiectele (se pierde doar organizarea)", () => {
    const pkg = BK.build({ ver: "x", date: "x", projects: [proj({ coll: 5, folder: [] })], settings: {} });
    const r = SAN.backup(JSON.parse(JSON.stringify(pkg))); assert.equal(r.value.state.projects.length, 1); assert.equal(r.value.state.projects[0].coll, undefined);
  });
  test("index.html: duplicarea scoate showcase dar păstrează coll/folder (copie adâncă a proiectului); mutarea nu atinge showcase", () => {
    const h = rd("index.html");
    const a0 = h.indexOf('$("btnProjectDup").addEventListener'), seg = h.slice(a0, h.indexOf("/* ================= RILIEVO", a0));
    assert.match(seg, /delete c\.demo; delete c\.showcase;/); assert.ok(!/delete c\.(coll|folder)/.test(seg));
    const cs = h.slice(h.indexOf("function collSheet"), h.indexOf("/* etichetta cota corta"));
    assert.ok(!/showcase/.test(cs), "organizarea nu atinge steagul demo");
  });
});

describe("Legăturile din aplicație", () => {
  const h = rd("index.html"), sw = rd("sw.js");
  test("scripturile, îmbinarea textelor, butonul, foaia și service worker-ul", () => {
    for (const s of ['./ebanist-collections.js', './ebanist-collections-i18n.js', "COLL_I18N", 'id="btnNewColl"', 'id="shColl"', 'role="dialog" aria-modal="true" aria-labelledby="collTitleH"', "EBColl.group(state.projects)"]) assert.ok(h.includes(s), s);
    for (const s of ["./ebanist-collections.js", "./ebanist-collections-i18n.js"]) assert.ok(sw.includes('"' + s + '"'), s);
    assert.ok(h.indexOf('<script src="./ebanist-collections-i18n.js">') > 0 && h.indexOf('<script src="./ebanist-collections-i18n.js">') < h.indexOf("COLL_I18N!==\"undefined\""), "textele se încarcă înainte de îmbinare");
  });
  test("accesibilitate: anteturile sunt butoane cu aria-expanded/aria-controls; nicio căutare pe id din nume (fără selectoare pe date)", () => {
    const cs = h.slice(h.indexOf("function collBlock"), h.indexOf("/* etichetta cota corta"));
    assert.match(cs, /aria-expanded/); assert.match(cs, /aria-controls/); assert.match(cs, /type="button"/);
    assert.ok(!/querySelector\([^)]*\+/.test(cs), "selectoare construite din date");
  });
  test("limita gratuită neschimbată în aplicație (ownProjects numără ce nu e demo/showcase) și demoLoadColl nu cere Pro", () => {
    assert.match(h, /function ownProjects\(\)\{ return state\.projects\.filter\(p=>!p\.demo&&!p\.showcase\)\.length; \}/);
    const seg = h.slice(h.indexOf("async function demoLoadColl"), h.indexOf('$("btnDemo").addEventListener'));
    assert.ok(!/gateNewProject|openPro/.test(seg)); assert.ok(/EBDemo\.existingAll/.test(seg));
  });
  test("Noutăți și Ajutor au intrarea nouă în 7 limbi", () => {
    const W = new Function(rd("ebanist-whatsnew.js") + "\nreturn globalThis.EBWhatsNew;")();
    const r = W.RELEASES.find(x => x.v === "5.173.0"); assert.ok(r);
    for (const L of ["en", "ro", "it", "fr", "de", "pl", "es"]) assert.ok(r.t[L] && r.t[L].title && r.t[L].items.length >= 2, L);
    const H = new Function(rd("ebanist-help.js") + "\nreturn globalThis.EBHelp;")();
    assert.ok(H.TOPICS.some(t => t.id === "collections"));
  });
});
