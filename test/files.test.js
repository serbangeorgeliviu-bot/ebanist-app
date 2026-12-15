const test = require("node:test");
const assert = require("node:assert");
const fs = require("fs");
const path = require("path");
const SRC = fs.readFileSync(path.join(__dirname, "..", "app", "ebanist-files.js"), "utf8");
const G = {};
new Function("globalThis", SRC.replace(/\}\)\(typeof window[^\n]*\n?$/, "})(globalThis);\n"))(G);
const F = G.EBProjectFile, EBFiles = G.EBFiles;

const P = { id: "p1", name: "Dressing", pieces: [{ id: "a", w: 800 }], geomVersion: 2 };

test("build → parse: proiectul rămâne identic, antetul e completat", () => {
  const txt = F.build(P, { appVer: "5.143.0", savedAt: "2026-12-15T10:00:00Z" });
  const r = F.parse(txt);
  assert.ok(r.ok && !r.legacy);
  assert.deepStrictEqual(r.project, P);
  assert.deepStrictEqual(r.header, { format: "ebanist-project", schema: 1, app: "5.143.0", savedAt: "2026-12-15T10:00:00Z", geomVersion: 2, id: "p1" });
});

test("build e determinist: aceeași intrare → același text", () => {
  assert.strictEqual(F.build(P, { savedAt: "x" }), F.build(P, { savedAt: "x" }));
});

test("parse: exportul JSON vechi (fără antet) se deschide ca înainte", () => {
  const r = F.parse(JSON.stringify(P));
  assert.ok(r.ok && r.legacy && r.header === null);
  assert.deepStrictEqual(r.project, P);
});

test("parse: BOM la început e tolerat", () => {
  assert.ok(F.parse("\uFEFF" + JSON.stringify(P)).ok);
});

test("parse: refuză cu cod — gol, JSON stricat, backup complet, schemă mai nouă, străin", () => {
  assert.strictEqual(F.parse("").code, "empty");
  assert.strictEqual(F.parse("   ").code, "empty");
  assert.strictEqual(F.parse(null).code, "empty");
  assert.strictEqual(F.parse("{nu e json").code, "json");
  assert.strictEqual(F.parse(JSON.stringify({ ebanist_backup: 1, state: { projects: [] } })).code, "backup");
  assert.strictEqual(F.parse(JSON.stringify({ format: "ebanist-project", schema: 2, project: P })).code, "newer");
  assert.strictEqual(F.parse(JSON.stringify({ format: "ebanist-project", schema: 1, project: { name: "x" } })).code, "unknown");
  assert.strictEqual(F.parse("[1,2]").code, "unknown");
  assert.strictEqual(F.parse('{"a":1}').code, "unknown");
});

test("safeName: caractere interzise, nume rezervate, fișiere de sistem, lungime", () => {
  assert.strictEqual(F.safeName("Dressing Cetinic"), "Dressing Cetinic.ebanist");
  assert.strictEqual(F.safeName('a<b>c:d"e/f\\g|h?i*j'), "a b c d e f g h i j.ebanist");
  assert.strictEqual(F.safeName("  .. nume ..  "), "nume.ebanist");
  assert.strictEqual(F.safeName("CON"), "proiect.ebanist");
  assert.strictEqual(F.safeName("lpt3"), "proiect.ebanist");
  assert.strictEqual(F.safeName(""), "proiect.ebanist");
  assert.strictEqual(F.safeName(null), "proiect.ebanist");
  assert.strictEqual(F.safeName("desktop.ini"), "proiect-desktopini.ebanist");
  assert.strictEqual(F.safeName("~$lucru"), "lucru.ebanist");
  assert.strictEqual(F.safeName("x.lock"), "proiect-xlock.ebanist");
  assert.ok(F.safeName("x".repeat(400)).length <= 120 + F.EXT.length);
  assert.strictEqual(F.safeName("Șifonier ăâîț"), "Șifonier ăâîț.ebanist");
});

function fakeTimers() {
  let id = 0; const q = new Map();
  return { setTimeout: (fn) => { q.set(++id, fn); return id; }, clearTimeout: (i) => q.delete(i),
    fire() { const fns = [...q.values()]; q.clear(); fns.forEach(f => f()); }, pending: () => q.size };
}
const tick = () => new Promise(r => setImmediate(r));

test("autosave: debounce — mai multe atingeri = o singură scriere, cu ultimul text", async () => {
  const t = fakeTimers(); const written = [];
  const a = F.createAutosaver({ write: async (x) => { written.push(x); }, setTimeout: t.setTimeout, clearTimeout: t.clearTimeout });
  a.touch(() => "v1"); a.touch(() => "v2"); a.touch(() => "v3");
  assert.strictEqual(t.pending(), 1); assert.strictEqual(a.state, "pending");
  t.fire(); await tick(); await tick();
  assert.deepStrictEqual(written, ["v3"]); assert.strictEqual(a.state, "saved");
});

test("autosave: o atingere în timpul scrierii declanșează o a doua scriere, fără suprapunere", async () => {
  const t = fakeTimers(); const written = []; let inFlight = 0, maxIn = 0; let release;
  const a = F.createAutosaver({
    write: (x) => { inFlight++; maxIn = Math.max(maxIn, inFlight); written.push(x);
      return new Promise(r => { release = () => { inFlight--; r(); }; }); },
    setTimeout: t.setTimeout, clearTimeout: t.clearTimeout });
  let cur = "a"; a.touch(() => cur); t.fire(); await tick();
  assert.strictEqual(a.state, "saving");
  cur = "b"; a.touch(() => cur); t.fire();                // timerul sare în timpul scrierii
  release(); await tick(); await tick();
  release(); await tick(); await tick();
  assert.deepStrictEqual(written, ["a", "b"]); assert.strictEqual(maxIn, 1); assert.strictEqual(a.state, "saved");
});

test("autosave: eroarea lasă proiectul murdar; flush reîncearcă și reușește", async () => {
  const t = fakeTimers(); let fails = 1; const written = [];
  const a = F.createAutosaver({ write: async (x) => { if (fails-- > 0) throw new Error("disc plin"); written.push(x); },
    setTimeout: t.setTimeout, clearTimeout: t.clearTimeout });
  a.touch(() => "x"); t.fire(); await tick(); await tick();
  assert.strictEqual(a.state, "error"); assert.match(a.error.message, /disc plin/);
  await a.flush();
  assert.deepStrictEqual(written, ["x"]); assert.strictEqual(a.state, "saved");
});

test("autosave: flush scrie imediat, fără să aștepte timerul; cancel renunță", async () => {
  const t = fakeTimers(); const written = [];
  const a = F.createAutosaver({ write: async (x) => { written.push(x); }, setTimeout: t.setTimeout, clearTimeout: t.clearTimeout });
  a.touch(() => "z"); await a.flush();
  assert.deepStrictEqual(written, ["z"]); assert.strictEqual(t.pending(), 0);
  a.touch(() => "q"); a.cancel(); await a.flush();
  assert.deepStrictEqual(written, ["z"]);
});

test("autosave: getText poate fi promisiune, iar null înseamnă nimic de scris", async () => {
  const t = fakeTimers(); const written = [];
  const a = F.createAutosaver({ write: async (x) => written.push(x), setTimeout: t.setTimeout, clearTimeout: t.clearTimeout });
  a.touch(() => Promise.resolve("asincron")); t.fire(); await tick(); await tick();
  a.touch(() => null); t.fire(); await tick(); await tick();
  assert.deepStrictEqual(written, ["asincron"]); assert.strictEqual(a.state, "saved");
});

test("EBFiles tauri: readPath citește o cale dată de sistem", async () => {
  const f = EBFiles.make({ tauri: { core: { invoke: (c, a) => Promise.resolve(c === "read_text" ? "T:" + a.path : null) } } });
  const r = await f.readPath("C:\\x\\a.ebanist");
  assert.strictEqual(r.text, "T:C:\\x\\a.ebanist"); assert.deepStrictEqual(r.handle, { path: "C:\\x\\a.ebanist" });
});

test("autosave: getText care aruncă nu pierde starea murdară", async () => {
  const t = fakeTimers(); const written = []; let bad = true;
  const a = F.createAutosaver({ write: async (x) => written.push(x), setTimeout: t.setTimeout, clearTimeout: t.clearTimeout });
  a.touch(() => { if (bad) throw new Error("serializare"); return "ok"; }); t.fire(); await tick();
  assert.strictEqual(a.state, "error");
  bad = false; await a.flush(); assert.deepStrictEqual(written, ["ok"]);
});

test("EBFiles: alege backend-ul — tauri, fsa, download", () => {
  const inv = () => Promise.resolve();
  assert.strictEqual(EBFiles.make({ tauri: { core: { invoke: inv } } }).kind, "tauri");
  assert.strictEqual(EBFiles.make({ window: { showSaveFilePicker() {}, showOpenFilePicker() {} } }).kind, "fsa");
  assert.strictEqual(EBFiles.make({ window: {} }).kind, "download");
  assert.strictEqual(EBFiles.make({}).canSaveInPlace, false);
});

test("EBFiles tauri: saveAs cere calea prin pick_save apoi scrie; anulare = null; save refolosește mânerul", async () => {
  const calls = []; let path = "C:\\p\\Dressing.ebanist";
  const inv = (cmd, args) => { calls.push([cmd, args]); return Promise.resolve(cmd === "pick_save" ? path : cmd === "pick_open" ? { path, text: "T" } : 5); };
  const f = EBFiles.make({ tauri: { core: { invoke: inv } } });
  const h = await f.saveAs("Dressing", "TEXT");
  assert.deepStrictEqual(h, { path });
  assert.deepStrictEqual(calls[0], ["pick_save", { suggested: "Dressing.ebanist" }]);
  assert.deepStrictEqual(calls[1], ["write_atomic", { path, contents: "TEXT", keepBak: true }]);
  await f.save(h, "T2");
  assert.deepStrictEqual(calls[2], ["write_atomic", { path, contents: "T2", keepBak: true }]);
  const o = await f.openProject(); assert.strictEqual(o.text, "T"); assert.deepStrictEqual(o.handle, { path });
  path = null; calls.length = 0;
  assert.strictEqual(await f.saveAs("x", "y"), null); assert.strictEqual(calls.length, 1);
});

test("EBFiles fsa: deschide, salvează, anularea (AbortError) dă null", async () => {
  const written = [];
  const handle = { name: "a.ebanist", getFile: async () => ({ text: async () => "CONT" }),
    createWritable: async () => ({ write: async (x) => written.push(x), close: async () => written.push("closed") }) };
  const win = { showOpenFilePicker: async () => [handle], showSaveFilePicker: async (o) => { win.last = o; return handle; } };
  const f = EBFiles.make({ window: win });
  const o = await f.openProject(); assert.strictEqual(o.text, "CONT"); assert.strictEqual(o.name, "a.ebanist");
  const h = await f.saveAs("Bază sub lavoar", "X"); assert.strictEqual(h, handle);
  assert.strictEqual(win.last.suggestedName, "Bază sub lavoar.ebanist");
  assert.deepStrictEqual(written, ["X", "closed"]);
  const abort = Object.assign(new Error("a"), { name: "AbortError" });
  const f2 = EBFiles.make({ window: { showOpenFilePicker: async () => { throw abort; }, showSaveFilePicker: async () => { throw abort; } } });
  assert.strictEqual(await f2.openProject(), null); assert.strictEqual(await f2.saveAs("x", "y"), null);
});

test("EBFiles download: saveAs descarcă cu nume sigur; save e refuzat", async () => {
  const got = []; const f = EBFiles.make({ download: (...a) => got.push(a) });
  assert.strictEqual(await f.saveAs("a/b", "T"), null);
  assert.deepStrictEqual(got, [["a b.ebanist", "T", "application/json"]]);
  await assert.rejects(() => f.save({}, "x"));
});

test("hashText: stabil, sensibil la orice schimbare, la fel pentru același text", () => {
  const a = F.hashText("abc"), b = F.hashText("abd"), c = F.hashText("abc ");
  assert.strictEqual(a, F.hashText("abc"));
  assert.notStrictEqual(a, b); assert.notStrictEqual(a, c);
  assert.notStrictEqual(F.hashText(""), F.hashText("\u0000"));
  assert.match(F.hashText("ă"), /^[0-9a-f]+:1$/);
  assert.strictEqual(F.hashText(null), F.hashText(""));
});

test("verifyDisk: același text = nesch.; text schimbat = conflict cu amprenta nouă; fără amprentă = nu judecă", async () => {
  const t = F.build(P, { savedAt: "x" });
  assert.deepStrictEqual(await F.verifyDisk(() => t, F.hashText(t)), { changed: false, hash: F.hashText(t) });
  const r = await F.verifyDisk(() => Promise.resolve(t + " "), F.hashText(t));
  assert.strictEqual(r.changed, true); assert.strictEqual(r.hash, F.hashText(t + " ")); assert.strictEqual(r.text, t + " ");
  let reads = 0;
  const u = await F.verifyDisk(() => { reads++; return t; }, null);
  assert.strictEqual(u.changed, false); assert.strictEqual(u.unknown, true); assert.strictEqual(reads, 0);
});

test("verifyDisk: fișier lipsă (NotFound / ENOENT) nu e conflict; altă eroare de citire se propagă", async () => {
  const nf = Object.assign(new Error("x"), { name: "NotFoundError" });
  assert.deepStrictEqual(await F.verifyDisk(() => Promise.reject(nf), "1:1"), { changed: false, missing: true });
  assert.strictEqual((await F.verifyDisk(() => { throw new Error("No such file or directory (os error 2)"); }, "1:1")).missing, true);
  await assert.rejects(() => F.verifyDisk(() => Promise.reject(new Error("Permission denied")), "1:1"), /Permission denied/);
  assert.ok(F.isMissing("ENOENT: no such file") && !F.isMissing("Permission denied"));
});

test("fiecare backend are citire: tauri read_text pe cale, fsa getFile().text()", async () => {
  const calls = [];
  const tau = EBFiles.make({ tauri: { core: { invoke: (c, a) => { calls.push([c, a]); return Promise.resolve("TXT"); } } } });
  assert.strictEqual(await tau.read({ path: "/x/a.ebanist" }), "TXT");
  assert.deepStrictEqual(calls, [["read_text", { path: "/x/a.ebanist" }]]);
  const fsa = EBFiles.make({ window: { showSaveFilePicker() {}, showOpenFilePicker() {} } });
  assert.strictEqual(await fsa.read({ getFile: async () => ({ text: async () => "FSA" }) }), "FSA");
});
