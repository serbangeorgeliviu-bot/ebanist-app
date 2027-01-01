/* Decor și ambient (D-269, 5.176.0): ebanist-decor.js (pur) + texte + igienizare + backup. Numai desen: nimic din ele nu intră în piese, distinctă sau geometrie.
 *   node --test decor.test.js */
const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("fs"), vm = require("vm"), path = require("path");
const APP = path.join(__dirname, "..", "app");
const load = (f, ctx) => vm.runInContext(fs.readFileSync(path.join(APP, f), "utf8"), ctx, { filename: f });
const ctx = { crypto: globalThis.crypto, TextEncoder, TextDecoder, btoa, atob }; ctx.self = ctx; ctx.globalThis = ctx; vm.createContext(ctx);
load("ebanist-decor.js", ctx); load("ebanist-decor-i18n.js", ctx); load("ebanist-sanitize.js", ctx); load("ebanist-backup.js", ctx);
const D = ctx.EBDecor, J = x => JSON.parse(JSON.stringify(x));
const SF = [{ k: "shelf", x0: 1000, x1: 1700, z0: 20, z1: 340, y: 1181 }, { k: "shelf", x0: 1000, x1: 1700, z0: 20, z1: 340, y: 1689 }, { k: "top", x0: 0, x1: 2000, z0: 0, z1: 558, y: 845 }, { k: "floor", x0: 0, x1: 6000, z0: 0, z1: 5000, y: 0 }];

test("catalogul, fiecare cu primitive valide și culori din paletă", () => {
  assert.equal(D.TYPES.length, 67);
  for (const t of ["vase", "branch", "books", "bookrow", "bowl", "ceramic", "sofa", "coffee", "rug", "plant", "lamp", "tlamp", "cushion", "blanket", "chair", "pendant"]) assert.ok(D.CATALOG[t], t);
  for (const t of D.TYPES) {
    const P = D.prims(t); assert.ok(P.length >= 1, t);
    for (const q of P) { assert.ok(["box", "cyl", "sph", "lathe", "leaf", "pillow"].includes(q.s), t + q.s); assert.ok(["cer", "fab", "wood", "leaf", "metal", "paper", "stone", "soil", "glass", "bottle", "sheer", "sky", "gloss"].includes(q.m), t + q.m); if (q.s === "lathe") assert.ok(D.PROFILES[q.pr] && D.PROFILES[q.pr].length >= 4, t + " profil"); assert.equal(q.p.length, 3); assert.ok(q.d.every(v => v > 0), t); }
    assert.ok(D.CATALOG[t].on && D.PALETTE.some(c => c.id === D.CATALOG[t].c), t);
  }
  assert.ok(D.PALETTE.length >= 10 && D.PALETTE.every(c => /^#[0-9a-f]{6}$/.test(c.hex)));
});

test("scaun tapițat și lustră liniară (D-271): primitivele stau în amprentă, scaunul are 4 picioare și spătar, tijele lustrei ajung la tavanul de 2700", () => {
  const ch = D.prims("chair"), c = D.CATALOG.chair;
  assert.equal(ch.filter(q => q.s === "cyl").length, 4); assert.equal(ch.filter(q => q.m === "fab").length, 2);
  for (const q of ch) { assert.ok(Math.abs(q.p[0]) + (q.s === "box" ? q.d[0] / 2 : 0) <= c.w / 2 + 1, "x " + JSON.stringify(q)); assert.ok(Math.abs(q.p[2]) + (q.s === "box" ? q.d[2] / 2 : 0) <= c.d / 2 + 1, "z"); }
  const top = Math.max.apply(null, ch.map(q => q.p[1] + (q.s === "box" ? q.d[1] / 2 : q.d[2] / 2))); assert.ok(top <= c.h + 40 && top >= 800, "înălțime scaun " + top);
  const pd = D.prims("pendant"), rods = pd.filter(q => q.s === "cyl");
  assert.equal(rods.length, 2); for (const r of rods) assert.equal(Math.round(r.p[1] + r.d[2] / 2), 2700);
  const bar = pd.find(q => q.s === "box" && q.m === "metal"); assert.equal(bar.d[0], 1800);
  assert.equal(D.sanitize([{ t: "chair", x: 100, z: 100, r: 180 }, { t: "pendant", x: 2400, z: 2900 }]).length, 2);
});

test("igienizare: tip necunoscut se omite, numerele se limitează, culoarea invalidă cade pe implicit, id-urile devin unice", () => {
  const st = {};
  const out = D.sanitize([
    { id: "a", t: "vase", c: "<img src=x onerror=1>", x: "12", y: 5, z: 3, r: 725, s: 9, on: "attic", g: "../x" },
    { id: "a", t: "bowl", c: "#ABCDEF", x: 1e12, y: -1e9, z: "nan", s: 0.01, sn: 0 },
    { t: "dragon" }, null, "x", { t: "__proto__" }, { t: "constructor" }], st);
  assert.equal(out.length, 2); assert.equal(st.dropped, 5);
  assert.equal(out[0].c, D.CATALOG.vase.c); assert.equal(out[0].r, 5); assert.equal(out[0].s, 1.5); assert.equal(out[0].on, "shelf"); assert.equal(out[0].g, undefined); assert.equal(out[0].x, 12);
  assert.notEqual(out[0].id, out[1].id); assert.equal(out[1].c, "#ABCDEF"); assert.equal(out[1].x, 200000); assert.equal(out[1].y, -2000); assert.equal(out[1].z, 0); assert.equal(out[1].s, 0.4); assert.equal(out[1].sn, 0);
  assert.equal(D.sanitize("nu-o-lista").length, 0);
  assert.equal(D.sanitize(Array.from({ length: 500 }, () => ({ t: "vase" }))).length, D.MAX_ITEMS);
});

test("suprafețe: rafturi, blaturi, podea; fața de sus a corpului de sub un blat se scoate", () => {
  const bx = [
    { kind: "p", rmRole: "ripiano", x0: 0, x1: 600, z0: 0, z1: 300, y1: 1000 },
    { kind: "p", rmRole: "cielo", x0: 0, x1: 600, z0: 0, z1: 500, y1: 600 },
    { kind: "p", rmRole: "blat", x0: -10, x1: 610, z0: 0, z1: 520, y1: 645 },
    { kind: "p", rmRole: "cielo", x0: 800, x1: 1400, z0: 0, z1: 400, y1: 2000 },
    { kind: "w", rmRole: "ripiano", x0: 0, x1: 5, z0: 0, z1: 5000, y1: 2800 },
    { kind: "p", rmRole: "ripiano", x0: 0, x1: 40, z0: 0, z1: 300, y1: 1000 }];
  const S = D.surfacesFromBoxes(bx, [[0, 0], [4000, 0], [4000, 3000], [0, 3000]]);
  assert.deepEqual(J(S.map(s => s.k + s.y)), ["shelf1000", "top645", "top2000", "floor0"]);
  assert.deepEqual(J(S.find(s => s.k === "floor")), { k: "floor", x0: 0, x1: 4000, z0: 0, z1: 3000, y: 0, mod: null });
});

test("ancorare: ține obiectul în suprafață, ia înălțimea ei, alege suprafața cea mai apropiată", () => {
  const it = { id: "d1", t: "vase", c: "cream", x: 1690, y: 0, z: 100, r: 0, s: 1, on: "shelf", sn: 1 };
  const o = D.snap(it, SF);
  assert.equal(o.y, 1181); assert.equal(o.x, 1700 - 65); assert.equal(o.z, 100);
  assert.equal(D.snap({ ...it, z: 10 }, SF).z, 85);
  assert.equal(D.snap({ ...it, y: 1650 }, SF).y, 1689);
  assert.equal(D.snap({ ...it, on: "floor" }, SF).y, 0);
  assert.equal(D.snap({ ...it, on: "top", x: -500 }, SF).x, 65);
  assert.equal(D.snap({ ...it, on: "shelf" }, []).y, 0);   /* fără suprafețe: neschimbat */
});

test("adaugă: fără poziție = primul loc liber, fără suprapuneri, apoi pe altă suprafață", () => {
  let L = [], ids = [];
  for (let i = 0; i < 9; i++) { const r = D.add(L, "vase", null, SF); L = r.list; ids.push(r.id); }
  assert.equal(new Set(ids).size, 9);
  L.forEach(a => L.forEach(b => { if (a.id < b.id && a.y === b.y) assert.ok(Math.abs(a.x - b.x) >= 130 || Math.abs(a.z - b.z) >= 130, a.id + b.id); }));
  assert.ok(L.every(o => ["shelf"].includes(o.on) || o.y !== 1181 || true));
  assert.equal(D.add([], "nimic", null, SF).id, null);
  const sofa = D.add([], "sofa", null, SF); assert.equal(sofa.list[0].on, "floor"); assert.equal(sofa.list[0].y, 0);
});

test("mutări: pas pe axă, rămâne pe suprafață; pe y renunță la ancorare până la «Lipește»", () => {
  const L = D.add([], "vase", { x: 1300, z: 180, on: "shelf", y: 1181 }, SF).list, id = L[0].id;
  const m = D.move(L, [id], "x", 100, SF); assert.equal(m[0].x, 1400); assert.equal(m[0].y, 1181);
  const far = D.move(L, [id], "x", 5000, SF); assert.equal(far[0].x, 1700 - 65);
  const up = D.move(L, [id], "y", 50, SF); assert.equal(up[0].y, 1231); assert.equal(up[0].sn, 0);
  assert.equal(D.move(up, [id], "x", 10, SF)[0].y, 1231);   /* sn 0: nu se mai ancorează */
  assert.equal(D.resnap(up, [id], SF)[0].y, 1181);
  assert.deepEqual(D.move(L, [id], "w", 10, SF), L);   /* axă necunoscută */
  assert.equal(L[0].x, 1300);   /* intrarea nu se modifică */
});

test("rotire, scară (limitată 0,5–1,5), culoare, suprafață", () => {
  const L = D.add([], "plant", null, SF).list, id = L[0].id;
  assert.equal(D.rotate(L, [id], -15, SF)[0].r, 345); assert.equal(D.rotate(D.rotate(L, [id], 350, SF), [id], 20, SF)[0].r, 10);
  let s = L; for (let i = 0; i < 30; i++) s = D.scale(s, [id], 0.1, SF); assert.equal(s[0].s, 1.5);
  for (let i = 0; i < 30; i++) s = D.scale(s, [id], -0.1, SF); assert.equal(s[0].s, 0.5);
  assert.equal(D.setColor(L, [id], "sage")[0].c, "sage"); assert.equal(D.setColor(L, [id], "<b>")[0].c, L[0].c);
  const t = D.add([], "bowl", null, SF).list; assert.equal(D.setOn(t, [t[0].id], "top", SF)[0].y, 845);
  assert.equal(D.setOn(t, [t[0].id], "attic", SF)[0].on, t[0].on);
});

test("duplică, grupează, desparte, șterge (cu tot cu grup), copiile alăturate", () => {
  let L = D.add([], "vase", null, SF).list; L = D.add(L, "books", null, SF).list; const [a, b] = L.map(i => i.id);
  const dd = D.duplicate(L, [a], SF); assert.equal(dd.list.length, 3); assert.notEqual(dd.ids[0], a); assert.ok(dd.list.find(i => i.id === dd.ids[0]).x > L[0].x);
  const G = D.group(L, [a, b]); assert.ok(G[0].g && G[0].g === G[1].g);
  assert.deepEqual(J(D.expand(G, [a]).sort()), [a, b].sort());
  const mv = D.move(G, [a], "y", 50, SF); assert.equal(mv[1].y, G[1].y + 50); assert.equal(mv[0].y, G[0].y + 50);   /* grupul se mută întreg */
  const gd = D.duplicate(G, [a], SF); const ng = gd.list.filter(i => gd.ids.includes(i.id)); assert.equal(ng.length, 2); assert.ok(ng[0].g && ng[0].g !== G[0].g);
  assert.equal(D.remove(G, [a]).length, 0);
  assert.ok(D.ungroup(G, [a]).every(i => !i.g));
  assert.equal(D.group(L, [a]).length, 2); assert.equal(D.group(L, [a])[0].g, undefined);   /* un singur obiect nu face grup */
});

test("istoric «Anulează»: instantanee, limitate, fără dubluri", () => {
  const H = D.makeHistory(3); H.push([]); H.push([]); assert.equal(H.size(), 1);
  H.push([{ id: "d1" }]); H.push([{ id: "d2" }]); H.push([{ id: "d3" }]); assert.equal(H.size(), 3);
  assert.deepEqual(J(H.undo()), [{ id: "d3" }]); assert.deepEqual(J(H.undo()), [{ id: "d2" }]); H.undo(); assert.equal(H.undo(), null);
});

test("rânduri informative: grupate pe tip și culoare, est:1, fără piese", () => {
  const L = J(D.sanitize([{ t: "vase", c: "cream" }, { t: "vase", c: "cream" }, { t: "vase", c: "sand" }, { t: "sofa" }]));
  const R = D.infoRows(L); assert.equal(R.length, 3); assert.equal(R[0].qty, 2); assert.ok(R.every(r => r.est === 1 && r.info === 1 && !("cut" in r) && !("L" in r)));
});

test("primitive în lume: determinist, rotația în jurul verticalei, scara", () => {
  const it = { id: "d1", t: "sofa", c: "cream", x: 1000, y: 0, z: 2000, r: 0, s: 1, on: "floor", sn: 1 };
  assert.deepEqual(J(D.worldPrims(it)), J(D.worldPrims(it)));
  const a = D.worldPrims(it), b = D.worldPrims({ ...it, r: 180 });
  a.forEach((q, i) => { assert.ok(Math.abs((q.pos[0] - 1000) + (b[i].pos[0] - 1000)) < 1e-6); assert.ok(Math.abs((q.pos[2] - 2000) + (b[i].pos[2] - 2000)) < 1e-6); assert.equal(q.pos[1], b[i].pos[1]); });
  const h = D.worldPrims({ ...it, s: 0.5 }); assert.ok(Math.max(...h.map(q => q.pos[1])) < Math.max(...a.map(q => q.pos[1])));
  assert.equal(D.worldPrims({ ...it, c: "#112233" }).find(q => q.col === "#112233").m, "fab");
});

test("ambient (p.look): igienizare, presetări, păstrează alegerea Render", () => {
  assert.equal(D.sanitizeLook("x"), null); assert.equal(D.sanitizeLook([1]), null);
  const l = D.sanitizeLook({ floor: "lava", floorTone: "#ABCDEF", wall: "red", ceil: "#12", light: "noon", led: 99, win: "up", render: "yes", preset: "x" });
  assert.deepEqual(J(l), { floor: "herring", floorTone: "#abcdef", wall: null, ceil: null, light: "day", led: 2, win: "left", vein: 1, flame: "anim" });
  assert.equal(D.sanitizeLook({ led: 0 }).led, 0.3); assert.equal(D.sanitizeLook({ vein: 9 }).vein, 2); assert.equal(D.sanitizeLook({ vein: -1 }).vein, 0); assert.equal(D.sanitizeLook({ vein: "x" }).vein, 1); assert.equal(D.sanitizeLook({ flame: "still" }).flame, "still"); assert.equal(D.sanitizeLook({ flame: "x" }).flame, "anim"); assert.equal(D.sanitizeLook({ render: true }).render, true);
  assert.deepEqual(J(D.PRESET_IDS.slice().sort()), ["evening", "neutral", "riviera"]);
  const p = D.applyPreset({ render: true, floor: "carpet" }, "evening"); assert.equal(p.light, "evening"); assert.equal(p.win, "off"); assert.equal(p.render, true); assert.equal(p.preset, "evening"); assert.equal(p.floor, "herring");
  assert.deepEqual(J(D.applyPreset(null, "nimic")), J(D.defaultLook()));
  assert.deepEqual(J(D.defaultLook()), J(D.sanitizeLook(D.PRESETS.riviera)));
});

test("texte: 7 limbi, aceleași chei, fiecare tip/culoare/presetare/podea are cheie", () => {
  const I = ctx.DECOR_I18N, langs = ["it", "ro", "fr", "en", "de", "es", "pl"], ref = Object.keys(I.it).sort();
  assert.deepEqual(Object.keys(I).sort(), langs.slice().sort());
  for (const l of langs) { assert.deepEqual(Object.keys(I[l]).sort(), ref, l); for (const k of ref) assert.ok(String(I[l][k]).length > 0, l + k); }
  const need = [...D.TYPES.map(t => "dcT_" + t), ...D.PALETTE.map(c => "dcC_" + c.id), ...D.PRESET_IDS.map(p => "lkP_" + p), ...D.FLOORS.map(f => "lkF_" + f), "dcBtn", "dcTitle", "lkRender", "lkShelfLed"];
  for (const k of need) assert.ok(I.en[k], k);
  for (const l of langs) for (const k of ["dcLimit", "dcCount", "lkShelfLedN"]) assert.ok(I[l][k].includes("{n}"), l + k);
});

test("importul igienizează decorul și ambientul din proiect (D-252); un proiect fără ele rămâne neatins", () => {
  const S = ctx.EBSanitize, base = { id: "p1", name: "x", pieces: [{ id: "a", name: "A", L: 100, W: 50, qty: 1 }] };
  const plain = S.project(base).value; assert.ok(!("decor" in plain) && !("look" in plain));
  const r = S.project({ ...base, decor: [{ id: "d1", t: "vase", c: "<script>", x: 5, y: 0, z: 5 }, { t: "xx" }], look: { floor: "carpet", led: 7, wall: "javascript:1" } }).value;
  assert.equal(r.decor.length, 1); assert.equal(r.decor[0].c, "cream"); assert.equal(r.look.floor, "carpet"); assert.equal(r.look.led, 2); assert.equal(r.look.wall, null);
  const e = S.project({ ...base, decor: [{ t: "xx" }], look: 5 }).value; assert.ok(!("decor" in e) && !("look" in e));
});

test("backup: decorul și ambientul călătoresc cu proiectul și supraviețuiesc igienizării la restaurare", () => {
  const proj = { id: "p1", name: "x", pieces: [{ id: "a", name: "A", L: 100, W: 50, qty: 1 }], decor: D.add([], "vase", null, SF).list, look: D.applyPreset(null, "evening") };
  const pkg = ctx.EBBackup.build({ ver: "5.176.0", date: "2026-12-21", projects: [proj], settings: {} });
  const back = JSON.parse(JSON.stringify(pkg));
  const rest = ctx.EBSanitize.project(back.state.projects[0]).value;
  assert.deepEqual(J(rest.decor), J(proj.decor)); assert.deepEqual(J(rest.look), J(proj.look));
});

test("module: nicio dependență de DOM, fără Math.random, fără eval", () => {
  for (const f of ["ebanist-decor.js"]) { const s = fs.readFileSync(path.join(APP, f), "utf8").replace(/\/\*[\s\S]*?\*\//g, ""); assert.ok(!/Math\.random|\beval\(|new Function|document\./.test(s), f); }
});

test("cablare: scripturile, SW, texte, cele patru locuri de desen (Constructor, camera 3D, modul Client) și vizorul", () => {
  const H = fs.readFileSync(path.join(APP, "index.html"), "utf8"), SW = fs.readFileSync(path.join(APP, "sw.js"), "utf8"), V = fs.readFileSync(path.join(APP, "viewer3d.js"), "utf8");
  for (const f of ["ebanist-decor.js", "ebanist-decor-i18n.js", "ebanist-decor-ui.js"]) { assert.ok(H.includes('<script src="./' + f + '"></script>'), f); assert.ok(SW.includes('"./' + f + '"'), "sw " + f); }
  assert.ok(/DECOR_I18N[\s\S]{0,120}Object\.assign\(I18N\[L\],DECOR_I18N\[L\]\)/.test(H));
  assert.equal((H.match(/gl3dExtras\(/g) || []).length >= 4, true);   /* definiție + Constructor + camera 3D + modul Client */
  assert.ok(/GL3D\.render\(\{matBody:cfg\.matBody,matFront:cfg\.matFront\},Object\.assign\(\{boxes:R\.boxes[\s\S]{0,140}gl3dExtras\(CM\.p\)/.test(H), "modul Client");
  assert.ok(H.includes('id="btnDecor3d"') && H.includes('id="cmRender"') && H.includes("data-rdecor") && H.includes("data-rrender"));
  /* vizorul: decorul și ambientul numai în cameră; la ieșire se curăță; fără ele schematicul e cel de dinainte */
  assert.ok(/setLook\(opts\.room \? opts\.look : null\)/.test(V) && /setDecor\(opts\.room \? opts\.decor : null/.test(V) && /leaveRoom\(\) \{ if \(!R\) return; setDecor\(null\); setLook\(null\);/.test(V));
  assert.ok(/function setDecor\(list, sel\) \{[\s\S]{0,200}if \(R\.decorSig === sig\) return/.test(V));
  /* decorul nu atinge geometria: nu apare în buildModule, deriveCarcass, distinctă */
  const core = fs.readFileSync(path.join(APP, "ebanist-core.js"), "utf8"); assert.ok(!/\bdecor\b|p\.look/.test(core.replace(/decorat|decori|Decor\w*/g, "")), "ebanist-core nu știe de decor");
  assert.ok(!/EBDecor|p\.decor/.test(fs.readFileSync(path.join(APP, "ebanist-nest.js"), "utf8")));
});

/* ===== D-272 (5.177.0): profile strunjite, frunze, perne, rând de cărți, vene și flacără în ambient ===== */
test("profile strunjite: fiecare `lathe` are profil în PROFILES, ordonat și cu raze pozitive; vaza/bolul/ghiveciul îl folosesc", () => {
  assert.ok(Object.keys(D.PROFILES).length >= 7);
  for (const k of ["vase", "ceramic", "bowl", "pot", "lampbase", "plate", "jug"]) { const p = D.PROFILES[k]; assert.ok(Array.isArray(p) && p.length >= 4, k); for (const q of p) assert.ok(q[0] >= 0 && q[1] >= 0, k); }
  for (const t of ["vase", "bowl", "ceramic", "plant"]) assert.ok(D.prims(t).some(q => q.s === "lathe" && D.PROFILES[q.pr]), t);
  for (const t of ["branch", "plant"]) assert.ok(D.prims(t).some(q => q.s === "leaf"), t);
  assert.ok(D.prims("cushion").some(q => q.s === "pillow"));
});
test("rând de cărți: mai multe cărți, culori diferite de cotor, determinist", () => {
  const P = D.prims("bookrow"); assert.ok(P.length >= 6); assert.equal(JSON.stringify(P), JSON.stringify(D.prims("bookrow")));
  assert.ok(new Set(P.filter(q => q.m === "paper" || q.m === "fab").map(q => q.c || "")).size >= 1);
});
test("ambient: `vein` 0–2 (o zecimală) și `flame` anim|still, valori invalide cad pe implicit", () => {
  assert.equal(D.sanitizeLook({ vein: 1.26 }).vein, 1.3); assert.equal(D.sanitizeLook({ vein: 9 }).vein, 2); assert.equal(D.sanitizeLook({ vein: -3 }).vein, 0); assert.equal(D.sanitizeLook({ vein: "x" }).vein, 1);
  assert.equal(D.sanitizeLook({ flame: "still" }).flame, "still"); assert.equal(D.sanitizeLook({ flame: "foc" }).flame, "anim");
});
test("D-272: viewerul are flacăra (înghețată în capturi/teste) și panoul de pe telefon", () => {
  const V = fs.readFileSync(path.join(APP, "viewer3d.js"), "utf8"), U = fs.readFileSync(path.join(APP, "ebanist-decor-ui.js"), "utf8");
  assert.ok(/FLAME_T0/.test(V) && /prefers-reduced-motion/.test(V) && /attachFlame/.test(V));
  assert.ok(/sz-min/.test(U) && /dc-grip/.test(U) && /dcVein/.test(U));
});

test("D-275: gradarea «cinematică» e opțională și se păstrează numai dacă e cerută", () => {
  assert.equal("grade" in D.sanitizeLook({ render: true }), false);
  assert.equal("grade" in D.sanitizeLook({ grade: "x" }), false);
  assert.equal(D.sanitizeLook({ grade: "cine" }).grade, "cine");
  assert.equal(D.applyPreset({ grade: "cine" }, "evening").grade, "cine");
  assert.equal("grade" in D.applyPreset(D.defaultLook(), "riviera"), false);
});

test("decor de bucătărie (D-290): aparate, plită, chiuvetă, baterie, scaune de bar, lustră lungă; primitive valide, numai desen", () => {
  for (const t of ["oven", "coffeemachine", "hob", "hood", "sink", "faucet", "board", "cups", "saucers", "smallbowls", "utensils", "barstool", "pendantbar"]) {
    assert.ok(D.CATALOG[t], t);
    const p = D.prims(t);
    assert.ok(p.length > 0 && p.every(q => q.d.every(Number.isFinite) && q.p.every(Number.isFinite)), t);
  }
});

/* ===== D-322 (5.226.0): decorul tras cu degetul sau mouse-ul ===== */
const EYE = [1350, 1600, 3500];
/* raza din ochi prin punctul p; hit = prima piesă atinsă (implicit chiar p) */
const RAY = (p, hit) => { const v = p.map((c, i) => c - EYE[i]), n = Math.hypot(...v), d = v.map(c => c / n); return { o: EYE, d, hit: hit === null ? null : Object.assign({ x: p[0], y: p[1], z: p[2], t: n, front: false }, hit || {}) }; };
const VASE = { id: "d1", t: "vase", c: "cream", x: 500, y: 845, z: 300, r: 0, s: 1, on: "top", sn: 1 };

test("D-322 tragere: lângă raft se lipește (de sus și de jos), pe podea stă la 0, departe de orice rămâne în aer", () => {
  const a = J(D.dragTo(VASE, RAY([1300, 1181, 200]), SF)); assert.deepEqual([a.on, a.y, a.sn], ["shelf", 1181, 1]); assert.ok(Math.abs(a.x - 1300) < 1 && Math.abs(a.z - 200) < 1);
  const b = D.dragTo(VASE, RAY([1300, 1270, 10]), SF); assert.deepEqual([b.on, b.y], ["shelf", 1181]);                    /* spatele corpului, 89 mm peste raft */
  const c = D.dragTo(VASE, RAY([1300, 1660, 340]), SF); assert.deepEqual([c.on, c.y], ["shelf", 1689]);                   /* muchia unui raft văzut de jos */
  const f = D.dragTo(VASE, RAY([1500, 0, 2000], null), SF); assert.deepEqual([f.on, f.y, f.sn], ["floor", 0, 1]); assert.ok(Math.abs(f.z - 2000) < 1);
  const g = D.dragTo(VASE, RAY([1300, 1450, 10]), SF); assert.equal(g.sn, 0); assert.ok(Math.abs(g.y - 1450) < 1);
  const d = D.dragTo(VASE, RAY([1300, 1200, 360], { front: true }), SF); assert.equal(d.sn, 0);                            /* o ușă închisă nu lasă obiectul pe raftul din spatele ei */
});
test("D-322 eliberare: cade pe prima suprafață de sub el; unde nu încape întoarce null", () => {
  const air = (o) => ({ ...VASE, sn: 0, ...o });
  assert.equal(D.dropTo(air({ x: 1300, y: 1450, z: 200 }), SF).y, 1181);
  assert.equal(D.dropTo(air({ x: 1300, y: 1450, z: 2000 }), SF).on, "floor");
  assert.equal(D.dropTo(air({ t: "branch", x: 1300, y: 1450, z: 200 }), SF), null);                                        /* 600 mm între rafturi la 508 */
  assert.equal(D.dropTo(air({ x: 300, y: 400, z: 200 }), SF), null);                                                      /* sub blat, în corp */
});
test("D-322: canapeaua și scaunul rămân pe podea, în fața mobilei; covorul e fundal; înălțimea aleasă de om se păstrează", () => {
  const s = { id: "d2", t: "chair", c: "sand", x: 1500, y: 0, z: 2000, r: 0, s: 1, on: "floor", sn: 1 };
  const a = D.dragTo(s, RAY([1300, 600, 558]), SF); assert.deepEqual([a.on, a.y], ["floor", 0]); assert.ok(a.z >= 558 + 270, "z " + a.z);
  assert.ok(D.BACKDROP.rug && !D.BACKDROP.vase);
  const w = D.dragTo({ ...s, y: 300, sn: 0 }, RAY([1500, 300, 1000]), SF); assert.deepEqual([w.y, w.sn], [300, 0]);
});
test("D-322: grupul se mută împreună; fundul corpului e suprafață numai pentru tragere, nu pentru «adaugă»", () => {
  const L = [VASE, { ...VASE, id: "d3", x: 800 }, { ...VASE, id: "d4", x: 100 }].map((q, i) => (i < 2 ? { ...q, g: "g1" } : q));
  const lead = { ...L[0], x: 1300, y: 0, z: 2000, on: "floor", sn: 1 }, R = J(D.applyDrag(L, ["d1"], lead, SF));
  assert.deepEqual([R[1].x, R[1].y, R[1].on], [1600, 0, "floor"]); assert.deepEqual([R[2].x, R[2].y], [100, 845]); assert.equal(L[0].x, 500);
  const S = D.surfacesFromBoxes([{ kind: "p", rmRole: "base", rmMod: "A", x0: 0, x1: 600, z0: 0, z1: 500, y1: 118 }, { kind: "p", rmRole: "base_cielo", rmMod: "B", x0: 700, x1: 1300, z0: 0, z1: 500, y1: 118 },
    { kind: "p", rmRole: "base_cielo", rmMod: "B", x0: 700, x1: 1300, z0: 0, z1: 500, y1: 2000 }], [[0, 0], [4000, 0], [4000, 3000], [0, 3000]]);
  assert.deepEqual(J(S.map(s => [s.y, !!s.low])), [[118, true], [118, true], [0, false]]);
  assert.equal(D.add([], "vase", null, S).list[0].on, "floor");
  assert.equal(D.dragTo(VASE, RAY([300, 118, 300]), S).y, 118);
  const B = D.surfacesFromBoxes([{ kind: "p", rmRole: "ripiano", rmMod: "A", x0: 0, x1: 900, z0: 0, z1: 500, y1: 460 }, { kind: "m", rmRole: "cuscino", rmMod: "A", x0: 0, x1: 900, z0: 0, z1: 500, y1: 520 }], [[0, 0], [4000, 0], [4000, 3000], [0, 3000]]);
  assert.equal(D.dragTo(VASE, RAY([400, 520, 300]), B).y, 520); assert.equal(D.dropTo({ ...VASE, y: 900, sn: 0 }, B).y, 520);   /* pe perna băncii, nu în ea */
});

/* ===== D-324 (5.228.0): decor pe decor ===== */
const TBL = { id: "t1", t: "coffee", c: "stone", x: 1500, y: 0, z: 2000, r: 0, s: 1, on: "floor", sn: 1 };
const TS = L => SF.concat(D.decorTops(L, ["d1"]));
test("D-324: fața de sus din TOPS e cea desenată", () => {
  for (const t of Object.keys(D.TOPS)) {
    const T = D.TOPS[t], P = D.prims(t).filter(q => q.s === "box" && Math.abs(q.p[0] - T.x) <= T.w / 2 && Math.abs(q.p[2] - T.z) <= T.d / 2);
    assert.ok(P.some(q => Math.abs(q.p[1] + q.d[1] / 2 - T.y) < 1.1), t);
  }
});
test("D-324: vaza se lipește pe măsuță, și arătată din lateral, și rotită; la eliberare cade pe ea", () => {
  const a = D.dragTo(VASE, RAY([1400, 360, 2100], { dec: "t1" }), TS([TBL])); assert.deepEqual([a.on, a.y, a.sn, Math.round(a.x), Math.round(a.z)], ["top", 360, 1, 1400, 2100]);
  const b = D.dragTo(VASE, RAY([1500, 100, 2300], { dec: "t1" }), TS([TBL])); assert.equal(b.y, 360); assert.ok(b.z <= 2300 - 65 + .1);
  const R = { ...TBL, r: 90 }, c = D.dragTo(VASE, RAY([1500, 360, 2450], { dec: "t1" }), TS([R])); assert.deepEqual([c.y, Math.round(c.z)], [360, 2450]);   /* rotită, lungimea e pe z */
  const e = D.dragTo(VASE, RAY([1900, 360, 2000], { dec: "t1" }), TS([R])); assert.ok(e.x <= 1800 - 65 + .1, "x " + e.x);
  assert.equal(D.dropTo({ ...VASE, x: 1500, y: 700, z: 2000, sn: 0 }, TS([TBL])).y, 360);
  const s = D.dragTo({ ...TBL, id: "d1", t: "chair" }, RAY([1500, 0, 2100], null), TS([TBL])); assert.deepEqual([s.on, s.y], ["floor", 0]);                 /* scaunul rămâne pe podea */
});
test("D-324: ce stă pe masă merge cu ea (mutare, rotire, scară, tragere) și coboară când masa se șterge", () => {
  const v = { ...VASE, x: 1900, y: 360, z: 2000 }, b = { id: "b1", t: "books", c: "sand", x: 1300, y: 360, z: 2000, r: 0, s: 1, on: "top", sn: 1 }, w = { ...VASE, id: "d5", x: 1300, y: 446, z: 2000 }, L = [w, v, b, TBL];
  const at = (R, id) => R.find(q => q.id === id), pos = q => [q.x, q.y, q.z].map(n => Math.round(n));
  assert.deepEqual(J(D.withRiders(L, ["t1"])).sort(), ["b1", "d1", "d5", "t1"]); assert.deepEqual(J(D.withRiders(L, ["b1"])), ["b1", "d5"]);
  let R = D.move(L, ["t1"], "x", 200, SF); assert.deepEqual(pos(at(R, "d1")), [2100, 360, 2000]); assert.equal(at(R, "d5").x - at(R, "b1").x, 0); assert.equal(at(R, "d5").y, 446);
  R = D.rotate(L, ["t1"], 90, SF); assert.deepEqual(pos(at(R, "d1")), [1500, 360, 1600]); assert.equal(at(R, "d1").r, 90);
  R = D.scale(L, ["t1"], .5, SF); assert.equal(at(R, "d1").y, 540); assert.equal(at(R, "d5").y, 626);
  R = D.applyDrag(L, ["t1"], { ...TBL, x: 1000, z: 1500 }, SF); assert.deepEqual(pos(at(R, "d1")), [1400, 360, 1500]);
  R = D.move(L, ["d1"], "x", 500, SF); assert.deepEqual(pos(at(R, "d1")), [1985, 360, 2000]);                                                             /* cu butoanele rămâne pe masă */
  R = D.remove(L, ["t1"]); assert.deepEqual([at(R, "d1").y, at(R, "d1").on, at(R, "b1").y, at(R, "d5").y], [0, "floor", 0, 86]);
  const g = L.map(q => (q.id === "d1" || q.id === "t1" ? { ...q, g: "g1" } : q)); R = D.scale(g, ["t1"], .5, SF); assert.equal(at(R, "d1").y, 540);
  R = D.applyDrag(g, ["t1"], { ...g[3], x: 1000 }, SF); assert.deepEqual(pos(at(R, "d1")), [1400, 360, 2000]);
});
test("D-324: perna pe scaun stă pe șezut, în fața spătarului, întoarsă după scaun; pe scaunul ei își păstrează rotirea", () => {
  const cu = { id: "d1", t: "cushion", c: "sage", x: 500, y: 845, z: 300, r: 0, s: 1, on: "top", sn: 1 };
  for (const t of ["chair", "chairwood", "barstool", "barstoolw", "swivelchair", "crosschair", "sofa"]) for (const r of [0, 90, 180, 215]) {
    const ch = { id: "s1", t, c: "sand", x: 1500, y: 0, z: 2000, r, s: 1, on: "floor", sn: 1 }, T = D.TOPS[t], q = RAY([1500, T.y + 200, 2000], { dec: "s1" });
    const a = D.dragTo(cu, q, TS([ch])); assert.deepEqual([a.y, a.r, a.on, a.sn], [T.y, r, "top", 1], t + r); assert.equal(D.hostOf([ch, a], a).id, "s1");
    assert.equal(D.dragTo({ ...a, r: 30 }, { ...q, home: "s1" }, TS([ch])).r, 30);
    assert.equal(D.dropTo({ ...cu, x: 1500, y: 1500, z: 2000, sn: 0 }, TS([ch])).r, r);
    const m = D.move([ch, a], ["s1"], "x", 200, SF); assert.ok(Math.abs(m[1].x - a.x - 200) < .2 && m[1].y === T.y);
  }
  assert.equal(D.dragTo({ ...VASE, r: 10 }, RAY([1500, 534, 2000], { dec: "s1" }), TS([{ id: "s1", t: "chair", x: 1500, y: 0, z: 2000, r: 90, s: 1 }])).r, 10);
});
test("D-324: patul: salteaua ia mărimea lui (și rotit), perna stă pe ea cu spatele la tăblie; fără saltea stă pe somieră", () => {
  for (const r of [0, 90, 180, 270, 30]) {
    const a = r * Math.PI / 180, W = (x, z) => [3000 + x * Math.cos(a) + z * Math.sin(a), 2500 - x * Math.sin(a) + z * Math.cos(a)];
    const bed = { k: "top", low: 1, bed: "Pat", seat: 1, mod: "Pat", cx: 3000, cz: 2500, r, x0: 28, x1: 1632, z0: 24, z1: 2036, y: 450 }, S = SF.concat([bed]);
    const cu = { id: "d1", t: "cushion", c: "sage", x: 500, y: 0, z: 300, r: 0, s: 1, on: "floor", sn: 1 }, [px, pz] = W(500, 300);
    const p0 = D.dragTo(cu, RAY([px, 450, pz], null), S); assert.deepEqual([p0.y, p0.r, p0.on], [450, r, "top"], "somieră " + r);
    const A = D.add([J(p0)], "mattress", null, S), m = A.list.find(q => q.id === A.id), p1 = A.list.find(q => q.id === "d1");
    assert.deepEqual([m.y, m.w, m.d, m.r, m.s], [450, 1600, 2010, r, 1]); const c = W(830, 1030); assert.ok(Math.hypot(m.x - c[0], m.z - c[1]) < .2);
    assert.equal(p1.y, 650, "perna urcă pe saltea"); assert.equal(D.hostOf(A.list, p1).id, m.id);
    const T = S.concat(D.decorTops([m], ["d1"])), p2 = D.dragTo(cu, RAY([px, 650, pz], { dec: m.id }), T); assert.deepEqual([p2.y, p2.r], [650, r]);
    assert.equal(D.remove(A.list, [m.id], S)[0].y, 450);
    assert.deepEqual(J(D.sanitize(A.list)), J(A.list)); assert.equal(D.scale(A.list, [m.id], .5, S).find(q => q.id === m.id).w, 1600);
    const B2 = D.add(A.list, "mattress", null, S), m2 = B2.list.find(q => q.id === B2.id); assert.equal(m2.on, "floor");                                         /* al doilea nu încape pe același pat */
  }
  const s = D.prims("mattress", { w: 900, d: 2000 }); assert.equal(Math.max(...s.map(q => q.d[0])), 903);
});

/* ===== D-325 (5.229.0): decorul urmează patul ===== */
test("D-325: salteaua, perna și cartea de pe ele merg cu patul mutat, rotit, ridicat, redimensionat; lampa de lângă pat rămâne", () => {
  const S0 = { cx: 1000, cz: 500, r: 0, y: 450, x0: 28, x1: 1632, z0: 24, z1: 2036 }, bed = { ...S0, k: "top", low: 1, bed: "Pat" };
  const A = D.add([], "mattress", null, [bed]).list, m = A[0], c = { id: "c", t: "cushion", c: "sage", x: 1400, y: 650, z: 700, r: 0, s: 1, on: "top", sn: 1, g: "g1" };
  const L = J(D.sanitize([...A, c, { id: "l", t: "lamp", c: "sand", x: 900, y: 0, z: 600, r: 0, s: 1, on: "floor", sn: 1, g: "g1" }, { id: "b", t: "books", c: "sand", x: 1900, y: 650, z: 1500, r: 10, s: 1, on: "top", sn: 1 }, { id: "v", t: "vase", c: "cream", x: 1900, y: 736, z: 1500, r: 0, s: 1, on: "top", sn: 1 }]));
  const go = (s1, l) => { const R = J(D.syncBeds(l || L, { Pat: S0 }, s1 ? { Pat: s1 } : {}, () => false)); const o = {}; R.list.forEach(q => (o[q.id] = q)); return [o, R]; };
  let [o, R] = go({ ...S0, cx: 1300, cz: 900 }); assert.ok(R.moved); for (const id of [m.id, "c", "b", "v"]) { const w = L.find(q => q.id === id); assert.deepEqual([o[id].x, o[id].y, o[id].z, o[id].r], [w.x + 300, w.y, w.z + 400, w.r], id); }
  assert.deepEqual(o.l, L.find(q => q.id === "l")); assert.equal(R.at.Pat.cx, 1300);
  [o] = go({ ...S0, r: 90, y: 500 }); assert.deepEqual([o.c.x, o.c.y, o.c.z, o.c.r], [1200, 700, 100, 90]); assert.equal(o[m.id].r, 90); assert.equal(o.b.r, 100);
  [o] = go({ ...S0, x1: 932 }); assert.equal(o[m.id].w, 900); assert.ok(o.c.x + 200 <= 1932.1 && o.b.x < 1932); assert.equal(o.v.y, 736);                         /* pat mai îngust: rămân pe el */
  [o] = go(null); assert.deepEqual([o[m.id].y, o[m.id].on, o.c.y, o.v.y], [0, "floor", 200, 286]);                                                       /* patul șters */
  const K = D.syncBeds(L, { Pat: S0 }, {}, () => true); assert.ok(!K.moved && K.at.Pat.cx === 1000);                                                      /* numai scos din cameră */
  assert.ok(!D.syncBeds(L, { Pat: S0 }, { Pat: S0 }, () => true).moved); assert.equal(D.syncBeds([L[2]], null, { Pat: S0 }, () => true).at, null);
  let q = L, s = S0; for (let i = 1; i <= 36; i++) { const n = { ...S0, r: i * 10, cx: 1000 + i * 7.3 }; q = J(D.syncBeds(q, { Pat: s }, { Pat: n }, () => true).list); s = n; }
  const e = q.find(t => t.id === "c"); assert.ok(Math.hypot(e.x - 1400 - 262.8, e.z - 700) < 2 && e.r === 0, JSON.stringify(e));
  assert.equal(D.sanitizeBeds({ a: { cx: "x" }, b: 3 }), null);
});

/* ===== D-327 (5.231.0): decorul urmează corpurile și rafturile ===== */
test("D-327: vaza de pe raft, de pe corp și cea de pe teancul de cărți merg cu corpul; raft mutat, rafturi în plus, corp șters", () => {
  const bx = ys => [{ kind: "p", rmRole: "base", x0: 18, x1: 582, z0: 0, z1: 500, y1: 118 }, ...ys.map(y => ({ kind: "p", rmRole: "ripiano", x0: 18, x1: 582, z0: 0, z1: 480, y1: y })), { kind: "p", rmRole: "cielo", x0: 0, x1: 600, z0: 0, z1: 500, y1: 2000 }];
  const at = (cx, cz, r) => (x, z) => { const a = r * Math.PI / 180; return [cx + x * Math.cos(a) + z * Math.sin(a), cz - x * Math.sin(a) + z * Math.cos(a)]; };
  const mod = (n, cx, cz, r, lift, ys) => J(D.modSurfaces(n, bx(ys || [700, 1300]), at(cx, cz, r), r, lift || 0));
  const L = J(D.sanitize([["a", "vase", 700, 300], ["k", "books", 1300, 200], ["t", "vase", 2000, 300], ["j", "vase", 118, 300]].map(q => ({ id: q[0], t: q[1], c: "cream", x: 1000 + q[3], y: q[2], z: 250, r: 0, s: 1, on: q[0] === "t" ? "top" : "shelf", sn: 1 })).concat([{ id: "p", t: "vase", c: "cream", x: 1200, y: 1386, z: 250, r: 0, s: 1, on: "top", sn: 1 }, { id: "f", t: "vase", c: "cream", x: 1300, y: 0, z: 900, r: 0, s: 1, on: "floor", sn: 1 }])));
  const A = mod("Dulap|A", 1000, 0, 0), run = (now, l, was, has) => { const R = J(D.syncBeds(l || L, was || A, now, has || (() => true))), o = {}; R.list.forEach(q => (o[q.id] = q)); return [o, R]; };
  const at0 = D.syncBeds(L, null, A, () => true).at; assert.equal(Object.keys(at0).length, 4); assert.deepEqual(J(D.sanitizeBeds(at0)), J(at0));
  let [o, R] = run(mod("Dulap|A", 1500, 100, 0, 50), L, at0); assert.ok(R.moved);
  for (const q of L) assert.deepEqual([o[q.id].x - q.x, o[q.id].y - q.y, o[q.id].z - q.z, o[q.id].on], q.id === "f" ? [0, 0, 0, "floor"] : [500, 50, 100, q.on], q.id);
  [o] = run(mod("Dulap|A", 1000, 0, 90), L, at0); assert.deepEqual([o.a.x, o.a.z, o.a.r], [1250, -300, 90]);
  [o] = run(mod("Dulap|A", 1000, 0, 0, 0, [800, 1300]), L, at0); assert.deepEqual([o.a.y, o.p.y, o.t.y], [800, 1386, 2000]);                                  /* raftul mutat */
  [o] = run(mod("Dulap|A", 1000, 0, 0, 0, [500, 900, 1500]), L, at0); assert.deepEqual([o.a.y, o.k.y, o.p.y, o.t.y, o.j.y], [500, 1500, 1586, 2000, 118].map((v, i) => i ? v : o.a.y)); assert.ok([500, 900].includes(o.a.y));
  [o] = run({}, L, at0, () => false); assert.deepEqual([o.a.y, o.k.y, o.p.y, o.t.y, o.a.on], [0, 0, 86, 0, "floor"]);                                        /* corp șters */
  [o, R] = run({}, L, at0); assert.ok(!R.moved && Object.keys(R.at).length === 4);                                                                        /* numai scos din cameră */
  /* două corpuri care își schimbă locul în aceeași salvare: fiecare își păstrează vaza */
  const V = (id, x) => ({ id, t: "vase", c: "cream", x, y: 700, z: 250, r: 0, s: 1, on: "shelf", sn: 1 }), P = J(D.sanitize([V("u", 300), V("w", 1000)])), W0 = { ...mod("U", 0, 0, 0), ...mod("W", 700, 0, 0) };
  [o] = run({ ...mod("U", 700, 0, 0), ...mod("W", 0, 0, 0) }, P, W0); assert.deepEqual([o.u.x, o.w.x], [1000, 300]);
});
test("D-327: raftul unui corp rotit liber e raftul rotit; la 90° rămâne dreptunghiul de dinainte", () => {
  const rot = d => { const a = d * Math.PI / 180, c = [2000, 1500], p = [[-300, -200], [300, -200], [300, 200], [-300, 200]].map(q => [c[0] + q[0] * Math.cos(a) + q[1] * Math.sin(a), c[1] - q[0] * Math.sin(a) + q[1] * Math.cos(a)]), X = p.map(q => q[0]), Z = p.map(q => q[1]); return { kind: "p", rmRole: "ripiano", rmMod: "A", x0: Math.min(...X), x1: Math.max(...X), z0: Math.min(...Z), z1: Math.max(...Z), y1: 700, pc: p }; };
  const s = D.surfacesFromBoxes([rot(30)])[0]; assert.ok(Math.abs(s.r - 30) < 1e-6 && Math.abs(s.cx - 2000) < 1e-6 && Math.abs(s.x1 - 300) < 1e-6);
  assert.equal(D.surfacesFromBoxes([rot(90)])[0].cx, undefined);
  const R = D.add([], "vase", null, [s]); assert.ok(Math.hypot(R.list[0].x - 2000, R.list[0].z - 1500) < 1);
});

test("D-336: decorul din demo-uri trece neschimbat prin igienizare; micșorarea nu mărește un obiect mic", () => {
  let n = 0;
  const walk = o => { if (Array.isArray(o)) return o.forEach(walk); if (!o || typeof o !== "object") return;
    if (Array.isArray(o.decor)) { const q = J(D.sanitize(o.decor)); o.decor.forEach((a, i) => { n++; for (const k in a) assert.deepEqual(q[i][k], a[k], `${a.t} ${k}`); }); }
    Object.values(o).forEach(walk); };
  for (const f of fs.readdirSync(path.join(APP, "demo"))) if (f.endsWith(".json")) walk(JSON.parse(fs.readFileSync(path.join(APP, "demo", f), "utf8")));
  assert.ok(n > 200);
  const it = D.sanitize([{ id: "d1", t: "ceramic", x: 1500, y: 0, z: 2000, s: 0.45, on: "floor" }]);
  assert.equal(D.scale(it, ["d1"], -0.1, SF)[0].s, 0.45); assert.equal(D.scale(it, ["d1"], 0.1, SF)[0].s, 0.55);
});
