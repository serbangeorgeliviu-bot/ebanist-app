/* Detalii de hol (D-264, 5.171.0): cârlige, spate rigat, rigaturi pe sertare, ramă de oglindă, pernă pe raft, LED sub raft, LED sub corp suspendat, mitră de blat.
 *   node --test hall.test.js */
const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("fs"), vm = require("vm"), path = require("path"), crypto = require("crypto");
const E = require("./engine.js");
const S = E.appEngine(), MM = E.MM;
vm.runInContext(fs.readFileSync(path.join(__dirname, "..", "app", "ebanist-ops.js"), "utf8"), S, { filename: "ebanist-ops.js" });
const J = o => JSON.parse(JSON.stringify(o));
function gen(cfg) {
  S.handleIsProfile = () => false;
  S.state.settings = { panelL: 2800, panelW: 2070, kerf: 4, matBody: "__b", matFront: "__b", matBack: "__k", matOvr: {},
    matAdd: [MM("__b", 18), MM("__k", 3)], hwProd: { guida: "blum_tandem" } };
  const full = Object.assign({ type: "standard", name: "B", matBody: "__b", matFront: "__b", matBack: "__k", plinth: 100, back: 1 }, cfg);
  const b = S.buildModule(full);
  return { b, full, ops: () => J(S.generateOperations({ boxes: b.boxes, cfg: full, G: S.deriveCarcass(S.carcassParams(full, {})) })) };
}
const hash = o => crypto.createHash("sha1").update(JSON.stringify(o)).digest("hex").slice(0, 12);
const NICHE = { L: 920, H: 2700, P: 520, partitions: [{ type: "ripiano", y: 442, span: "full" }, { type: "ripiano", y: 2132, span: "full" }],
  fronts: [{ x: 0, y: 2150, w: 459, h: 550, hinge: "left", handle: "none" }, { x: 461, y: 2150, w: 459, h: 550, hinge: "right", handle: "none" }] };

test("fără câmpurile noi distinta și cutiile sunt cele de dinainte (amprentă pe 4 configurații)", () => {
  const cfgs = [{ L: 800, H: 720, P: 500, doors: 2, shelves: 1 }, { L: 1200, H: 450, P: 420, drawers: 2 }, NICHE, { L: 600, H: 2700, P: 360, doors: 1, mirror: 1 }];
  cfgs.forEach(c => {
    const a = gen(c), z = gen({ ...c, hooks: 0, fluteBack: 0, fluteDrawers: 0, mirrorFrame: 0, ledAt: 0, cushionY: 0 });
    assert.equal(hash([a.b.pieces, a.b.boxes]), hash([z.b.pieces, z.b.boxes]));
    assert.ok(!(a.b.pieces.some(r => /Gancio|Cornice|Rigatura/.test(r.elemento))));
  });
});

test("cârlige: rând «Gancio appendiabiti» n×, cutii bronz pe spate, determinist", () => {
  const a = gen({ ...NICHE, hooks: 5, hookY: 1500 }), b = gen({ ...NICHE, hooks: 5, hookY: 1500 });
  const row = a.b.pieces.filter(r => r.elemento === "Gancio appendiabiti");
  assert.equal(row.length, 1); assert.equal(row[0].pz, 5); assert.equal(row[0].role, "accessorio"); assert.equal(row[0].est, 1);
  const bx = a.b.boxes.filter(x => x.role === "gancio");
  assert.equal(bx.length, 5);
  bx.forEach(x => { assert.equal(x.y0, 1500); assert.equal(x.kind, "m"); });
  assert.equal(hash(a.b.boxes), hash(b.b.boxes));
});

test("cârlige: peste 12 / fără spate / în afara nișei / într-un raft = avertisment, fără rând", () => {
  assert.equal(gen({ ...NICHE, hooks: 13 }).b.warn.hallUnsupported.hooks, "count");
  assert.equal(gen({ ...NICHE, hooks: 3, back: 0 }).b.warn.hallUnsupported.hooks, "noback");
  assert.equal(gen({ ...NICHE, hooks: 3, hookY: 2600 }).b.warn.hallUnsupported.hooks, "range");
  assert.equal(gen({ ...NICHE, hooks: 3, hookY: 2090 }).b.warn.hallUnsupported.hooks, "blocked");
  assert.ok(!gen({ ...NICHE, hooks: 13 }).b.pieces.some(r => r.elemento === "Gancio appendiabiti"));
});

test("spate rigat: rând de lucrare + `flb` pe cutia spatelui; fără spate = avertisment", () => {
  const a = gen({ ...NICHE, fluteBack: 1, fluteW: 4, fluteP: 22 });
  const r = a.b.pieces.find(x => /^Rigatura schienale/.test(x.elemento));
  assert.ok(r); assert.match(r.elemento, /\(\d+×4\/22\)/); assert.match(r.mat, /rigatura/);
  const back = a.b.boxes.find(x => x.role === "schienale");
  assert.deepEqual(J(back.flb), { pitch: 22, r: 9 });
  assert.equal(gen({ ...NICHE, fluteBack: 1, back: 0 }).b.warn.hallUnsupported.fluteBack, "noback");
});

test("rigaturi pe sertare: numai cu flute; câte un rând pe frontal", () => {
  const base = { L: 1200, H: 600, P: 520, drawers: 2, drawerSys: "legrabox", plinth: 0, support: "sospeso" };
  const w = gen({ ...base, fluteDrawers: 1 });
  assert.equal(w.b.warn.hallUnsupported.fluteDrawers, "noflute");
  const a = gen({ ...base, flute: 1, fluteDrawers: 1 });
  assert.equal(a.b.pieces.filter(x => /^Rigatura frontale cassetto/.test(x.elemento)).reduce((s, x) => s + x.pz, 0), 2);
  assert.equal(gen({ ...base, flute: 1 }).b.pieces.filter(x => /^Rigatura frontale cassetto/.test(x.elemento)).length, 0);
});

test("ramă oglindă: 2 rânduri de bare pe ușă (nu perimetrul), 4 cutii bronz, limite 6–60", () => {
  const a = gen({ L: 600, H: 2700, P: 360, doors: 1, mirrorFrame: 20 });
  const rows = a.b.pieces.filter(r => r.elemento === "Cornice specchio");
  assert.equal(rows.length, 2); rows.forEach(r => { assert.equal(r.larg, 20); assert.equal(r.pz, 2); assert.ok(r.lung <= 2700); });
  assert.equal(a.b.boxes.filter(x => x.role === "cornice").length, 4);
  assert.equal(gen({ L: 600, H: 2700, P: 360, doors: 1, mirrorFrame: 5 }).b.warn.hallUnsupported.mirrorFrame, "range");
  assert.equal(gen({ L: 600, H: 2700, P: 360, doors: 0, mirrorFrame: 20 }).b.warn.hallUnsupported.mirrorFrame, "nodoor");
});

test("pernă pe raft de șezut (cushionY): L×P ale raftului, 70 mm deasupra feței lui; fără raft = avertisment", () => {
  const a = gen({ ...NICHE, cushion: 1, cushionY: 460 });
  const r = a.b.pieces.find(x => x.elemento === "Cuscino imbottito");
  assert.ok(r); assert.equal(r.sp, 70); assert.equal(r.lung, 884);
  const bx = a.b.boxes.find(x => x.role === "cuscino");
  assert.equal(bx.y0, 460); assert.equal(bx.y1, 530);
  assert.equal(gen({ ...NICHE, cushion: 1, cushionY: 700 }).b.warn.cushionUnsupported, "noshelf");
  assert.equal(gen({ L: 1200, H: 450, P: 420, shelves: 1, doors: 2, cushion: 1 }).b.warn && gen({ L: 1200, H: 450, P: 420, shelves: 1, doors: 2, cushion: 1 }).b.warn.cushionUnsupported || null, null);
});

test("LED sub raft (ledAt): canalul și banda stau pe raftul de la cota cerută, nu sub cielo", () => {
  const a = gen({ ...NICHE, led: "top", ledSw: "hidden", ledAt: 2132 }), ops = a.ops();
  const led = ops.hw.find(h => h.type === "led"); assert.ok(led);
  assert.equal(Math.round(led.w[1]), 2132);
  const z = gen({ ...NICHE, led: "top", ledSw: "hidden" }).ops().hw.find(h => h.type === "led");
  assert.equal(Math.round(z.w[1]), 2682);
  const none = gen({ ...NICHE, led: "top", ledAt: 1000 }).ops();
  assert.ok(!none.hw.some(h => h.type === "led"));
});

test("LED sub corp suspendat (ledRuns on:under): bandă `ledh` la fața de jos a bazei", () => {
  const a = gen({ L: 1200, H: 600, P: 520, plinth: 0, support: "sospeso", drawers: 2, drawerSys: "legrabox", ledRuns: [{ on: "under" }] });
  const h = a.ops().hw.find(x => x.type === "ledh"); assert.ok(h);
  assert.equal(Math.round(h.w[1]), 0); assert.ok(h.len > 1000);
});

test("blat: edgeMitre pune bevel 45° în rând (front; all = și capetele); fără el rândul e cel vechi", () => {
  const mk = em => gen({ type: "blat", L: 1200, P: 540, matBody: "__b", matFront: "__b", matBack: "__b", ...(em ? { edgeMitre: em } : {}) }).b.pieces.find(r => r.role === "blat");
  assert.equal(mk(null).bevel, undefined);
  assert.deepEqual(J(mk("front").bevel), { front: 45 });
  assert.deepEqual(J(mk("all").bevel), { front: 45, start: 45, end: 45 });
});

test("materiale: travertin 45 mm (pietra, #EAE4DA, fără cant) și oglindă 6 mm", () => {
  const W = JSON.parse(fs.readFileSync(path.join(__dirname, "..", "app", "data", "materials-worktops.json"), "utf8")).materiali.find(m => m.id === "blat_travertin_45");
  assert.equal(W.spessore, 45); assert.equal(W.colore_hex, "#EAE4DA"); assert.equal(W.famiglia, "pietra"); assert.equal(W.bordo_abs.disponibile, false);
  ["it", "ro", "en", "fr", "de", "pl", "es"].forEach(l => assert.ok(W.nome_i18n[l]));
  const G = JSON.parse(fs.readFileSync(path.join(__dirname, "..", "app", "data", "materials-glass.json"), "utf8")).materiali.find(m => m.id === "specchio_6");
  assert.equal(G.spessore, 6); assert.equal(G.texture, "mirror");
});

test("I18N: cheile noi există în toate cele 7 limbi", () => {
  const html = fs.readFileSync(path.join(__dirname, "..", "app", "index.html"), "utf8");
  const keys = ["fHooks", "fHookY", "fFluteBack", "fFluteDrw", "fMirrorFrame", "hHall", "wHall_hooks_count", "wHall_hooks_noback", "wHall_hooks_range", "wHall_hooks_blocked",
    "wHall_fluteBack_noback", "wHall_mirrorFrame_range", "wHall_mirrorFrame_nodoor", "wHall_fluteDrawers_noflute", "wCushionUnsup_noshelf"];
  ["it", "ro", "en", "fr", "de", "pl", "es"].forEach(l => { const m = html.match(new RegExp('Object\\.assign\\(I18N\\.' + l + ',\\{"fHooks"[^\\n]*')); assert.ok(m, l); keys.forEach(k => assert.ok(m[0].includes('"' + k + '"'), l + " " + k)); });
  ["ro", "en", "fr", "de", "pl", "es"].forEach(l => assert.match(html, new RegExp('Object\\.assign\\(EL_I18N\\.' + l + ',\\{"Gancio appendiabiti"')));
});

test("organizator în sertar (D-290): un rând-accesoriu, cutiile ies cu sertarul de sus; piesele tăiate și închiderea rămân aceleași", () => {
  const base = { L: 960, H: 840, P: 600, drawers: 2, drawerSys: "legrabox" };
  const a = gen(base), b = gen({ ...base, drwInsert: "organizer" });
  const cut = m => J(m.b.pieces.filter(r => r.role !== "accessorio"));
  assert.deepEqual(cut(b), cut(a));
  const rows = b.b.pieces.filter(r => r.elemento === "Organizzatore cassetto");
  assert.equal(rows.length, 1); assert.equal(rows[0].pz, 1); assert.equal(rows[0].role, "accessorio");
  const org = b.b.boxes.filter(x => x.role === "organizator");
  const top = b.b.boxes.filter(x => x.role === "cassetto_frontale").sort((p, q) => q.y0 - p.y0)[0];
  assert.ok(org.length > 5 && org.every(x => x.grp === top.grp && x.sub === "dbox"));
  assert.ok(!a.b.boxes.some(x => x.role === "organizator" || x.dk));
  const none = gen({ L: 800, H: 720, P: 500, doors: 2, drwInsert: "organizer" });
  assert.equal(none.b.warn.hallUnsupported.drwInsert, "nodrawer");
});

test("rufe în sertar (D-291): numai desen, fără rând de distinctă; piesele tăiate rămân aceleași", () => {
  const base = { L: 1050, H: 900, P: 600, drawers: 2, drawerSys: "legrabox" };
  const a = gen(base), b = gen({ ...base, drwInsert: "linen" });
  assert.deepEqual(J(b.b.pieces), J(a.b.pieces));
  const lino = b.b.boxes.filter(x => x.role === "lino");
  assert.equal(lino.length, 8);
  assert.equal(a.b.boxes.filter(x => x.role === "lino").length, 0);
  assert.equal(new Set(lino.map(x => x.grp)).size, 1);
  lino.forEach(x => assert.ok(x.x1 > x.x0 && x.y1 > x.y0 && x.z1 > x.z0));
});
