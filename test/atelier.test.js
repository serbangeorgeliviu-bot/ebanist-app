/* Modul Atelier E0 (D-92): partea pură — roluri, slug, cod de invitație, texte în 7 limbi.
   Rulează: cd test && node --test atelier.test.js */
const test = require("node:test");
const assert = require("node:assert/strict");
const vm = require("node:vm"), fs = require("node:fs"), path = require("node:path");
/* ca restul modulelor din app/ (fișiere de browser), se încarcă într-un context izolat */
const ctx = vm.createContext({ URLSearchParams });
vm.runInContext(fs.readFileSync(path.join(__dirname, "..", "app", "ebanist-atelier.js"), "utf8"), ctx);
const A = ctx.EBAtelier;

const LANGS = ["it", "ro", "en", "fr", "de", "pl", "es"];
/* codurile pe care le ridică migrarea 1.5 (`raise exception 'atelier:<cod>'`) */
const SERVER_ERRORS = ["not_authenticated", "slug_invalid", "name_invalid", "slug_taken", "code_invalid",
  "already_member", "not_allowed", "last_owner", "not_found"];

test("rolurile și postazioanele sunt cele din specificație", () => {
  assert.deepEqual([...A.ROLES], ["responsabil", "birou", "operator", "partener"]);
  assert.deepEqual([...A.STATIONS], ["magazzino", "sezionatrice", "bordatrice", "toupie", "foratura", "assemblaggio", "spedizione"]);
  assert.deepEqual([...A.STATIONS_LATER], ["cnc", "verniciatura"]);
  assert.equal(A.STATIONS_ALL.length, A.STATIONS.length + A.STATIONS_LATER.length);
});

test("aceleași chei de text în toate cele 7 limbi, fără valori goale", () => {
  const ref = Object.keys(A.I18N.it).sort();
  for (const l of LANGS) {
    assert.ok(A.I18N[l], "lipsește limba " + l);
    assert.deepEqual(Object.keys(A.I18N[l]).sort(), ref, "chei diferite în " + l);
    for (const [k, v] of Object.entries(A.I18N[l])) assert.ok(String(v).trim().length > 0, `${l}.${k} e gol`);
  }
});

test("fiecare rol, postazione și cod de eroare de pe server are text", () => {
  for (const l of LANGS) {
    for (const r of A.ROLES) assert.ok(A.I18N[l]["role_" + r], `${l}: rol ${r}`);
    for (const s of A.STATIONS_ALL) assert.ok(A.I18N[l]["st_" + s], `${l}: postazione ${s}`);
    for (const e of SERVER_ERRORS) assert.ok(A.I18N[l]["err_" + e], `${l}: eroare ${e}`);
  }
});

test("textele nu sunt copii ale italienei (în afară de nume proprii și termeni identici)", () => {
  const same = ["atTitle", "st_cnc", "st_toupie", "atMembers"]; /* termeni care se scriu la fel în unele limbi */
  for (const l of LANGS.filter(x => x !== "it")) {
    let identical = 0;
    for (const k of Object.keys(A.I18N.it)) if (A.I18N[l][k] === A.I18N.it[k] && !same.includes(k)) identical++;
    assert.ok(identical <= 8, `${l}: ${identical} texte identice cu italiana`);
  }
});

test("t(): limba necunoscută cade pe italiană, cheia necunoscută se întoarce ca atare", () => {
  assert.equal(A.t("xx", "atMine"), A.I18N.it.atMine);
  assert.equal(A.t("de", "atMine"), A.I18N.de.atMine);
  assert.equal(A.t("de", "nu_exista"), "nu_exista");
});

test("can(): doar responsabilul administrează, responsabilul și biroul văd membrii", () => {
  assert.equal(A.can("responsabil", "members.manage"), true);
  assert.equal(A.can("birou", "members.manage"), false);
  assert.equal(A.can("birou", "members.list"), true);
  assert.equal(A.can("operator", "members.list"), false);
  assert.equal(A.can("partener", "invite.create"), false);
  assert.equal(A.can("responsabil", "invite.create"), true);
  assert.equal(A.can("responsabil", "nu.exista"), false);
  assert.equal(A.can(undefined, "members.list"), false);
});

test("slugify: fără diacritice, litere mici, liniuțe, maxim 40", () => {
  assert.equal(A.slugify("Tâmplăria Test"), "tamplaria-test");
  assert.equal(A.slugify("  Cafasso  Serramenti!! "), "cafasso-serramenti");
  assert.equal(A.slugify("Înălțime ș ț"), "inaltime-s-t");
  assert.equal(A.slugify("---"), "");
  assert.equal(A.slugify(null), "");
  const long = A.slugify("a".repeat(80));
  assert.ok(long.length <= 40 && A.isSlug(long));
});

test("isSlug: aceeași regulă ca la server", () => {
  for (const ok of ["ab", "tamplaria-test", "a1", "x-y-z", "a".repeat(40)]) assert.equal(A.isSlug(ok), true, ok);
  for (const bad of ["", "a", "-ab", "ab-", "A-b", "a b", "a_b", "ș-t", "a".repeat(41), null, 5]) assert.equal(A.isSlug(bad), false, String(bad));
});

test("slugify produce întotdeauna un slug valid când are cel puțin 2 caractere utile", () => {
  for (const n of ["Atelier Popescu", "Ébéniste d'Azur", "Dolceacqua 1", "Domus Renov SRL"]) {
    const s = A.slugify(n); assert.equal(A.isSlug(s), true, n + " → " + s);
  }
});

test("normCode / fmtCode: orice grupare, litere mici, doar 16 cifre hex", () => {
  assert.equal(A.normCode("0123-4567-89ab-cdef"), "0123456789ABCDEF");
  assert.equal(A.normCode(" 0123456789abcdef "), "0123456789ABCDEF");
  assert.equal(A.normCode("0123456789ABCDEG"), null);
  assert.equal(A.normCode("0123"), null);
  assert.equal(A.normCode(""), null);
  assert.equal(A.normCode(undefined), null);
  assert.equal(A.fmtCode("0123456789ABCDEF"), "0123-4567-89AB-CDEF");
  assert.equal(A.normCode(A.fmtCode("FEDCBA9876543210")), "FEDCBA9876543210");
});

test("errKey: mesajul serverului → cheie de text; orice altceva → err_generic", () => {
  for (const e of SERVER_ERRORS) assert.equal(A.errKey({ message: "atelier:" + e }), "err_" + e);
  assert.equal(A.errKey({ message: "ERROR: atelier:slug_taken (SQLSTATE P0001)" }), "err_slug_taken");
  assert.equal(A.errKey({ message: "network down" }), "err_generic");
  assert.equal(A.errKey({ message: "atelier:ceva_nou" }), "err_generic");
  assert.equal(A.errKey(null), "err_generic");
  assert.equal(A.errKey(undefined), "err_generic");
});

test("flagOn: ?atelier=1 pornește și rămâne, ?atelier=0 oprește, fără parametru păstrează", () => {
  const mk = (search, store = {}) => ({
    location: { search },
    localStorage: { getItem: k => (k in store ? store[k] : null), setItem: (k, v) => { store[k] = String(v); }, removeItem: k => { delete store[k]; } }
  });
  const store = {};
  assert.equal(A.flagOn(mk("", store)), false);
  assert.equal(A.flagOn(mk("?atelier=1", store)), true);
  assert.equal(A.flagOn(mk("", store)), true, "rămâne după ce parametrul dispare");
  assert.equal(A.flagOn(mk("?lang=it", store)), true);
  assert.equal(A.flagOn(mk("?atelier=0", store)), false);
  assert.equal(A.flagOn(mk("", store)), false);
  /* localStorage care aruncă (mod privat) nu strică nimic */
  const broken = { location: { search: "?atelier=1" }, localStorage: { getItem() { throw new Error("x"); }, setItem() { throw new Error("x"); }, removeItem() {} } };
  assert.equal(A.flagOn(broken), false);
});

/* ===== E1 (migrarea 1.6): comenzi ===== */
const JOB_ERRORS = ["title_invalid", "snapshot_invalid", "project_not_yours", "partner_invalid",
  "cancelled_final", "not_open", "piece_unknown", "client_id_required", "not_allowed", "not_found"];
/* aceeași listă albă ca `job_snapshot_ok` din migrarea 1.6 */
const SNAP_PIECE_KEYS = ["pk", "modulo", "elemento", "role", "lung", "larg", "sp", "pz", "material", "decor", "bordo", "grain", "note"];

test("E1: stările și evenimentele sunt cele din enumurile serverului, fiecare cu text", () => {
  assert.deepEqual([...A.JOB_STATES], ["draft", "confirmed", "in_progress", "done", "shipped", "installed", "cancelled"]);
  assert.deepEqual([...A.JOB_EVENTS], ["start", "done", "issue"]);
  for (const l of LANGS) {
    for (const s of A.JOB_STATES) assert.ok(A.I18N[l]["state_" + s], `${l}: stare ${s}`);
    for (const e of JOB_ERRORS) assert.ok(A.I18N[l]["err_" + e], `${l}: eroare ${e}`);
  }
});

test("E1: errKey recunoaște și erorile `job:<cod>`", () => {
  assert.equal(A.errKey({ message: "job:not_open" }), "err_not_open");
  assert.equal(A.errKey({ message: "job:cancelled_final" }), "err_cancelled_final");
  assert.equal(A.errKey({ message: "job:nu_exista" }), "err_generic");
});

test("E1: can() pentru comenzi — operatorul doar înregistrează, partenerul doar citește", () => {
  for (const c of ["job.create", "job.state", "job.progress"]) {
    assert.ok(A.can("responsabil", c) && A.can("birou", c));
    assert.ok(!A.can("operator", c) && !A.can("partener", c), c);
  }
  assert.ok(A.can("operator", "job.event"));
  assert.ok(!A.can("partener", "job.event"));
});

const PROJ = { name: "Jacquin", price: 9999, client: "X", phone: "+33", pieces: [
  { modulo: "Corp 1000", elemento: "fianco", lung: 2400, larg: 560, pz: 2, bordo: "2L+1C", materiale: "Egger W1000", prezzo: 12, costo: 5, gen: "Corp 1000" },
  { modulo: "Corp 1000", elemento: "ripiano", lung: 764, larg: 540, pz: 3, materiale: "Egger W1000" }] };

test("E1: buildSnapshot păstrează doar câmpurile din lista albă și niciun preț/client", () => {
  const s = A.buildSnapshot(PROJ, { appVer: "4.78.0", material: x => x.materiale + " [U999]", note: () => "" });
  assert.deepEqual(Object.keys(s).sort(), ["meta", "pieces"]);
  for (const k of Object.keys(s.meta)) assert.ok(["app_ver", "units", "project_name"].includes(k), k);
  for (const p of s.pieces) for (const k of Object.keys(p)) assert.ok(SNAP_PIECE_KEYS.includes(k), "cheie nepermisă: " + k);
  const txt = JSON.stringify(s);
  for (const bad of ["9999", "prezzo", "costo", "+33", "client"]) assert.ok(!txt.includes(bad), bad);
  assert.equal(s.pieces[0].material, "Egger W1000 [U999]");
  assert.equal(s.pieces[1].bordo, undefined);
});

test("E1: pk e stabil, unic și determinist (același proiect → același instantaneu)", () => {
  const a = A.buildSnapshot(PROJ), b = A.buildSnapshot(JSON.parse(JSON.stringify(PROJ)));
  assert.equal(JSON.stringify(a), JSON.stringify(b));
  const pks = a.pieces.map(p => p.pk);
  assert.deepEqual(pks, ["r1", "r2"]);
  assert.equal(new Set(pks).size, pks.length);
  assert.ok(pks.every(k => k.length >= 1 && k.length <= 80));
});

test("E1: buildSnapshot — fără piese sau peste 2000 → null; pz lipsă devine 1; cote nenumerice sunt omise", () => {
  assert.equal(A.buildSnapshot({ name: "x", pieces: [] }), null);
  assert.equal(A.buildSnapshot({ name: "x" }), null);
  assert.equal(A.buildSnapshot({ name: "x", pieces: Array.from({ length: 2001 }, () => ({ lung: 1, larg: 1 })) }), null);
  const s = A.buildSnapshot({ name: "x", pieces: [{ elemento: "e", lung: "abc", larg: 10 }] });
  assert.equal(s.pieces[0].pz, 1);
  assert.equal(s.pieces[0].lung, undefined);
  assert.equal(s.pieces[0].larg, 10);
});

/* ===== E2: QR pe etichetă, scanare, coadă offline ===== */
const JOB_ID = "6f1c2b7e-9a3d-4c58-8e21-0b5d7a9c4e13";

test("E2: textele de scanare și de coadă există în toate limbile", () => {
  for (const l of LANGS) for (const k of ["scanBtn", "scanTitle", "scanPaste", "scanGo", "scanNoCam", "scanBad", "scanNotFound",
    "scanStation", "scanNoStation", "scanDoneAt", "evQueued", "qPending", "qSent", "scanLogin"]) assert.ok(A.I18N[l][k], `${l}.${k}`);
});

test("E2: qrUrl / parseScan — dus-întors, în orice formă lipită", () => {
  const u = A.qrUrl(JOB_ID.toUpperCase(), "r12");
  assert.equal(u, "https://ebanist.com/app/#e=" + JOB_ID + ".r12");
  const want = { job: JOB_ID, pk: "r12" };
  assert.deepEqual({ ...A.parseScan(u) }, want);
  assert.deepEqual({ ...A.parseScan("#e=" + JOB_ID + ".r12") }, want);
  assert.deepEqual({ ...A.parseScan("e=" + JOB_ID + ".r12") }, want);
  assert.deepEqual({ ...A.parseScan("  " + JOB_ID + ".r12\n") }, want);
});

test("E2: parseScan respinge orice nu e cod de piesă (injecții, uuid prost, pk lung, alt site cu același fragment)", () => {
  for (const bad of ["", null, undefined, "r12", JOB_ID, JOB_ID + ".", JOB_ID + ".r 12", JOB_ID + ".r12;drop", JOB_ID + "./r12",
    "not-a-uuid.r12", JOB_ID + "." + "a".repeat(81), "javascript:alert(1)", JOB_ID + ".r12" + "\n" + JOB_ID + ".r13"])
    assert.equal(A.parseScan(bad), null, JSON.stringify(bad));
  assert.equal(A.qrUrl("x", "r1"), null);
  assert.equal(A.qrUrl(JOB_ID, "r 1"), null);
  assert.equal(A.qrUrl(JOB_ID, "a".repeat(81)), null);
});

test("E2: rowSig se schimbă cu orice rând modificat, mutat, adăugat sau scos — și nu cu prețul/materialul", () => {
  const base = [{ modulo: "A", elemento: "fianco", lung: 700, larg: 500, pz: 2 }, { modulo: "A", elemento: "ripiano", lung: 600, larg: 400, pz: 1 }];
  const s0 = A.rowSig(base), cl = () => JSON.parse(JSON.stringify(base));
  assert.equal(A.rowSig(cl()), s0);
  const m1 = cl(); m1[0].lung = 701; assert.notEqual(A.rowSig(m1), s0);
  const m2 = cl(); m2[1].pz = 2; assert.notEqual(A.rowSig(m2), s0);
  assert.notEqual(A.rowSig([base[1], base[0]]), s0);
  assert.notEqual(A.rowSig(base.slice(0, 1)), s0);
  assert.notEqual(A.rowSig(base.concat(base[0])), s0);
  const same = cl(); same[0].prezzo = 99; same[0].materiale = "alt"; assert.equal(A.rowSig(same), s0);
});

test("E2: coada offline — idempotentă pe client_id, plafonată, expiră după 7 zile", () => {
  const ev = (id, at) => ({ job: JOB_ID, station: "cnc", kind: "done", client_id: id, client_at: at || new Date().toISOString() });
  let q = A.qAdd([], ev("a")); q = A.qAdd(q, ev("b")); q = A.qAdd(q, ev("a"));
  assert.deepEqual(q.map(x => x.client_id).sort(), ["a", "b"]);
  let big = []; for (let i = 0; i < 520; i++) big = A.qAdd(big, ev("i" + i));
  assert.equal(big.length, 500); assert.equal(big[499].client_id, "i519"); assert.equal(big[0].client_id, "i20");
  const old = ev("old", new Date(Date.now() - 8 * 86400e3).toISOString());
  assert.deepEqual(A.qFresh([old, ev("new")], Date.now()).map(x => x.client_id), ["new"]);
});

test("E2: qIsPermanent — erorile de reguli se aruncă, cele de rețea se reîncearcă", () => {
  for (const m of ["job:not_open", "job:piece_unknown", "job:not_allowed", "job:cancelled_final", "atelier:not_allowed"]) assert.equal(A.qIsPermanent({ message: m }), true, m);
  for (const m of ["Failed to fetch", "NetworkError when attempting to fetch resource.", "TypeError: Load failed", "", "JWT expired"]) assert.equal(A.qIsPermanent({ message: m }), false, m);
  assert.equal(A.qIsPermanent(null), false);
});

/* ===== E3: documente pe postazione (bordatrice, vopsitorie) ===== */
const H3 = { isAcc: x => x.role === "accessorio", mm: x => (x.bordo ? 2 * x.lung : 0), decor: x => x.dec || "", mat: x => x.materiale, isMdf: x => /mdf/i.test(x.materiale) };
const ROWS3 = [
  { modulo: "A", elemento: "fianco", lung: 700, larg: 500, pz: 2, bordo: "2L", materiale: "PAL 18", dec: "U999" },
  { modulo: "A", elemento: "front", lung: 500, larg: 300, pz: 1, materiale: "MDF 19" },
  { modulo: "A", elemento: "ripiano", lung: 900, larg: 300, pz: 1, bordo: "1L", materiale: "PAL 18", dec: "U999" },
  { modulo: "B", elemento: "front", lung: 400, larg: 400, pz: 2, bordo: "2L", materiale: "MDF 19" },
  { modulo: "B", elemento: "asta", lung: 800, larg: 20, pz: 1, role: "accessorio", bordo: "2L", materiale: "Alu" },
  { modulo: "B", elemento: "ranforsare", lung: 300, larg: 100, pz: 1, materiale: "PAL 18", dec: "U999" }
];

test("E3: textele documentelor există în toate limbile", () => {
  for (const l of LANGS) for (const k of ["docsTitle", "docsNeedProject", "docEdgeBtn", "docPaintBtn", "docEdgeTitle", "docPaintTitle", "docEdgeNone",
    "docPaintNone", "docEdgeOf", "docEdgeTh", "docMl", "docReserve", "docCode", "docPiece", "docDim", "docQty", "docSides", "docEdgeMl",
    "docPaintColor", "docArea", "docPaintNote", "docCodeNote"]) assert.ok(A.I18N[l][k], `${l}.${k}`);
  assert.ok(A.can("birou", "doc.print") && A.can("responsabil", "doc.print"));
  assert.ok(!A.can("operator", "doc.print") && !A.can("partener", "doc.print"));
});

test("E3: edgeGroups — pe decorul panoului, fără piese fără cant și fără accesorii, cu rezervă de 10%", () => {
  const g = A.edgeGroups(ROWS3, H3);
  assert.equal(g.length, 2); /* U999 și MDF 19 */
  const u = g.find(x => x.label === "U999"), m = g.find(x => x.label === "MDF 19");
  assert.deepEqual(Array.from(u.pieces.map(p => p.pk)), ["r3", "r1"]); /* cele mai lungi întâi */
  assert.equal(u.meters, 4.6); /* 2·1400 + 1800 = 4600 mm */
  assert.equal(u.metersReserve, 5.1); /* 5060 mm → 5,1 */
  assert.equal(u.count, 3);
  assert.deepEqual(Array.from(m.pieces.map(p => p.pk)), ["r4"]);
  assert.equal(m.meters, 1.6);
  assert.ok(!g.some(x => x.pieces.some(p => p.pk === "r5" || p.pk === "r6" || p.pk === "r2")), "accesoriul, piesa fără cant și MDF-ul fără cant nu apar");
});

test("E3: codul piesei e același cu pk-ul din comandă (r<index+1>), chiar dacă rândurile dinainte nu apar în document", () => {
  const snap = A.buildSnapshot({ name: "x", pieces: ROWS3 });
  const pks = new Set(snap.pieces.map(p => p.pk));
  for (const g of A.edgeGroups(ROWS3, H3).concat(A.paintGroups(ROWS3, H3))) for (const it of g.pieces) assert.ok(pks.has(it.pk), it.pk);
  assert.equal(A.edgeGroups(ROWS3, H3).find(x => x.label === "U999").pieces[1].x.elemento, "fianco");
});

test("E3: paintGroups — numai MDF, fără accesorii, cu suprafața celor două fețe", () => {
  const g = A.paintGroups(ROWS3, H3);
  assert.equal(g.length, 1); assert.equal(g[0].label, "MDF 19");
  assert.deepEqual(Array.from(g[0].pieces.map(p => p.pk)), ["r2", "r4"]); /* în ordinea distinctei */
  assert.equal(g[0].count, 3);
  assert.ok(Math.abs(g[0].area - (2 * 0.5 * 0.3 + 2 * 0.4 * 0.4 * 2)) < 1e-9);
});

test("E3: liste goale și intrări ciudate nu aruncă", () => {
  assert.equal(A.edgeGroups([], H3).length, 0);
  assert.equal(A.paintGroups(null, H3).length, 0);
  assert.equal(A.edgeGroups([{ lung: 1, larg: 1 }], H3).length, 0);
  assert.equal(A.paintGroups([{ lung: "x", larg: 2, materiale: "mdf" }], H3)[0].area, 0);
});

test("E3: mutarea unui rând schimbă codurile (de aceea QR-ul și rowSig depind de ordine)", () => {
  const rev = ROWS3.slice().reverse();
  const a = A.edgeGroups(ROWS3, H3).find(x => x.label === "MDF 19").pieces[0].pk, b = A.edgeGroups(rev, H3).find(x => x.label === "MDF 19").pieces[0].pk;
  assert.notEqual(a, b);
});


/* ===== Setări: pornirea modulului fără ?atelier=1 ===== */
test("Setări: setFlag/hasFlag pornesc și opresc aceeași cheie ca ?atelier=1, și nu aruncă fără stocare", () => {
  const store = {}, win = { localStorage: { getItem: k => (k in store ? store[k] : null), setItem: (k, v) => { store[k] = String(v); }, removeItem: k => { delete store[k]; } }, location: { search: "", hash: "" } };
  assert.equal(A.hasFlag(win), false);
  assert.equal(A.setFlag(win, true), true); assert.equal(A.hasFlag(win), true); assert.equal(A.flagOn(win), true);
  assert.equal(A.setFlag(win, false), false); assert.equal(A.hasFlag(win), false); assert.equal(A.flagOn(win), false);
  const broken = { localStorage: { getItem() { throw new Error("x"); }, setItem() { throw new Error("x"); }, removeItem() { throw new Error("x"); } }, location: { search: "", hash: "" } };
  assert.equal(A.setFlag(broken, true), false); assert.equal(A.hasFlag(broken), false);
});

test("Setări: textele funcțiilor în probă există în toate limbile", () => {
  for (const l of LANGS) for (const k of ["expTitle", "expAtelier", "expAtelierHint"]) assert.ok(A.I18N[l][k], `${l}.${k}`);
});

/* ===== E4: comandă agregată ===== */
test("E4: textele comenzii agregate există în toate limbile; doar biroul și responsabilul o pot cere", () => {
  for (const l of LANGS) for (const k of ["aggPick", "aggBtn", "aggNone", "aggTitle", "aggJobs", "aggSeparate", "aggTogether", "aggFromStock",
    "aggToOrder", "aggSaved", "aggNoteHw", "aggNoteShape", "aggNoteStock"]) assert.ok(A.I18N[l][k], `${l}.${k}`);
  assert.ok(A.can("birou", "order.agg") && A.can("responsabil", "order.agg"));
  assert.ok(!A.can("operator", "order.agg") && !A.can("partener", "order.agg"));
});

test("E4: buildSnapshot păstrează decorul separat (cheia `decor` e în lista albă), materialul rămâne curat", () => {
  const s = A.buildSnapshot({ name: "x", pieces: [{ modulo: "A", elemento: "f", lung: 7, larg: 5, pz: 1, materiale: "PAL 18" }] },
    { material: x => x.materiale, decor: () => "U999" });
  assert.equal(s.pieces[0].material, "PAL 18"); assert.equal(s.pieces[0].decor, "U999");
  for (const k of Object.keys(s.pieces[0])) assert.ok(SNAP_PIECE_KEYS.includes(k), k);
  assert.equal(A.buildSnapshot({ name: "x", pieces: [{ lung: 7, larg: 5, materiale: "PAL" }] }, { decor: () => "" }).pieces[0].decor, undefined);
});

test("E4: snapshotRows — înapoi în rânduri de distinctă; comenzile vechi pierd decorul lipit, cele noi nu", () => {
  const rows = A.snapshotRows({ pieces: [
    { pk: "r1", modulo: "A", elemento: "fianco", lung: 700, larg: 500, pz: 2, material: "PAL 18 Alb [U999]", bordo: "2L" }, /* E1: decor lipit */
    { pk: "r2", lung: 600, larg: 400, material: "Egger [x]", decor: "U999" }, /* nou: `[x]` e parte din etichetă */
    { pk: "r3", lung: "abc", larg: 5, material: "PAL" }, /* cote stricate: se omit */
    { pk: "r4", lung: 100, larg: 50, pz: 0, material: "PAL" }] });
  assert.equal(rows.length, 3);
  assert.equal(rows[0].materiale, "PAL 18 Alb"); assert.equal(rows[0].pz, 2); assert.equal(rows[0].bordo, "2L");
  assert.equal(rows[1].materiale, "Egger [x]"); assert.equal(rows[1].bordo, undefined);
  assert.equal(rows[2].pz, 1); /* pz lipsă sau 0 → 1 */
  assert.equal(A.snapshotRows(null).length, 0); assert.equal(A.snapshotRows({}).length, 0);
});

/* ===== Panou de birou ===== */
const NOW = Date.parse("2026-10-27T12:00:00Z");
const pr = (station, total, done, isDone, issues, last) => ({ station, total_pieces: total, done_pieces: done, station_done: isDone, issues, reworks: 0, last_at: last });

test("Panou: textele există în toate limbile", () => {
  for (const l of LANGS) for (const k of ["boardTitle", "boardNone", "boardOverdue", "boardLate", "boardIdle", "boardNotStarted", "boardStagnant", "boardOpen", "boardQueue", "boardLegend"])
    assert.ok(A.I18N[l][k], `${l}.${k}`);
  for (const l of LANGS) { assert.ok(A.I18N[l].boardLate.includes("{n}")); assert.ok(A.I18N[l].boardIdle.includes("{h}")); }
});

test("Panou: numai comenzile deschise; întârziată doar dacă termenul a trecut și nu e terminată", () => {
  const jobs = [
    { id: "a", title: "A", state: "in_progress", due_date: "2026-10-20" }, { id: "b", title: "B", state: "confirmed", due_date: "2026-10-27" },
    { id: "c", title: "C", state: "done", due_date: "2026-10-01" }, { id: "d", title: "D", state: "draft", due_date: "2026-10-01" },
    { id: "e", title: "E", state: "cancelled" }, { id: "f", title: "F", state: "in_progress", due_date: "2026-12-01" }];
  const m = A.boardModel(jobs, {}, NOW);
  assert.deepEqual(Array.from(m.rows.map(r => r.job.id)), ["a", "b", "f"]);
  assert.equal(m.counts.open, 3); assert.equal(m.counts.overdue, 1);
  const a = m.rows[0]; assert.equal(a.overdue, true); assert.equal(a.daysLate, 7);
  assert.equal(m.rows.find(r => r.job.id === "b").overdue, false, "termenul de azi nu e întârziere");
});

test("Panou: starea fiecărei postazione, procentul, problemele și coada", () => {
  const jobs = [{ id: "a", title: "A", state: "in_progress" }, { id: "b", title: "B", state: "confirmed" }];
  const pm = { a: [pr("bordatrice", 4, 4, true, 0, "2026-10-25T00:00:00Z"), pr("cnc", 4, 2, false, 1, "2026-10-26T06:00:00Z"), pr("magazzino", 4, 0, false, 0, null), pr("verniciatura", 4, 0, false, 2, "2026-10-26T07:00:00Z")],
    b: [pr("cnc", 4, 1, false, 0, "2026-10-27T11:00:00Z")] };
  const m = A.boardModel(jobs, pm, NOW), by = id => m.rows.find(r => r.job.id === id), cell = (r, st) => r.cells.find(c => c.station === st);
  const a = by("a");
  assert.equal(cell(a, "bordatrice").status, "done"); assert.equal(cell(a, "bordatrice").pct, 100);
  assert.equal(cell(a, "cnc").status, "active"); assert.equal(cell(a, "cnc").pct, 50); assert.equal(cell(a, "cnc").issues, 1);
  assert.equal(cell(a, "magazzino").status, "idle");
  assert.equal(cell(a, "verniciatura").status, "active", "o problemă fără piese gata e tot activitate");
  assert.equal(cell(a, "sezionatrice").status, "idle", "postazione fără rând de progres");
  assert.equal(a.issues, 3);
  assert.equal(m.queue.cnc, 2); assert.equal(m.queue.verniciatura, 1); assert.equal(m.queue.bordatrice, 0, "gata nu mai e în coadă");
  assert.equal(a.cells.length, 9, "7 active + cnc și verniciatura, fiindcă au date (D-187)");
});

test("Panou: stagnare după waitHours (implicit 24), „neînceput” fără evenimente, ora ultimei mișcări din cea mai recentă postazione", () => {
  const jobs = [{ id: "a", title: "A", state: "in_progress" }, { id: "b", title: "B", state: "confirmed" }, { id: "c", title: "C", state: "in_progress" }];
  const pm = { a: [pr("cnc", 2, 1, false, 0, "2026-10-26T11:00:00Z"), pr("bordatrice", 2, 2, true, 0, "2026-10-20T00:00:00Z")], b: [pr("cnc", 2, 0, false, 0, null)], c: [pr("cnc", 2, 1, false, 0, "2026-10-27T10:00:00Z")] };
  const m = A.boardModel(jobs, pm, NOW), by = id => m.rows.find(r => r.job.id === id);
  assert.equal(by("a").idleH, 25); assert.equal(by("a").stagnant, true);
  assert.equal(by("b").notStarted, true); assert.equal(by("b").idleH, null); assert.equal(by("b").stagnant, false);
  assert.equal(by("c").idleH, 2); assert.equal(by("c").stagnant, false);
  assert.equal(A.boardModel(jobs, pm, NOW, { waitHours: 48 }).counts.stagnant, 0);
  assert.equal(A.boardModel(jobs, pm, NOW, { waitHours: 1 }).counts.stagnant, 2);
  assert.equal(m.counts.notStarted, 1);
});

test("Panou: ordinea — întârziatele întâi, apoi după termen (fără termen la urmă), apoi după titlu", () => {
  const jobs = [{ id: "x", title: "X", state: "confirmed", due_date: "2026-11-05" }, { id: "y", title: "Y", state: "confirmed" }, { id: "z", title: "Z", state: "confirmed", due_date: "2026-10-01" },
    { id: "w", title: "W", state: "confirmed", due_date: "2026-11-05" }, { id: "v", title: "V", state: "confirmed", due_date: "2026-11-01" }];
  assert.deepEqual(Array.from(A.boardModel(jobs, {}, NOW).rows.map(r => r.job.id)), ["z", "v", "w", "x", "y"]);
});

test("Panou: intrări goale sau stricate nu aruncă", () => {
  assert.equal(A.boardModel(null, null, NOW).rows.length, 0);
  assert.equal(A.boardModel([], {}, NOW).counts.open, 0);
  const m = A.boardModel([{ id: "a", title: "A", state: "confirmed", due_date: "nu-e-dată" }], { a: [{ station: "cnc", total_pieces: 0, done_pieces: 3, station_done: false }, { station: "ceva-necunoscut" }] }, NOW);
  assert.equal(m.rows.length, 1); assert.equal(m.rows[0].cells.find(c => c.station === "cnc").pct, 0);
});

/* D-145: fișa piesei în instantaneu, redeschisă la scanarea QR */
const PC = { pk: 2, role: "fianco", length: 2200, width: 600, thickness: 18, n: 3, axes: { lung: "y" }, min: [0, 0, 0], max: [1, 1, 1],
  outline: [{ x0: 0, x1: 2200, y0: 0, y1: 600 }], preflight: [],
  operations: [{ id: "op_001", type: "drill", dia: 5, depth: 11, face: 5, x: 89, y: 50, hw: "hw_4", _w: [1, 2, 3], _ax: 0, _side: -1 }] };
const PROJ2 = { name: "P", pieces: [{ modulo: "A", elemento: "Fianco", role: "fianco", lung: 2200, larg: 600, pz: 2, materiale: "Egger W1000", bordo: "1L" }] };

test("D-145: trimPart scoate câmpurile de lucru și păstrează găurile", () => {
  const t = A.trimPart(PC);
  assert.equal(t.operations.length, 1);
  assert.deepEqual(Object.keys(t.operations[0]).filter(k => k[0] === "_"), []);
  assert.equal(t.min, undefined); assert.equal(t.max, undefined);
  assert.equal(t.operations[0].x, 89); assert.equal(t.length, 2200);
  assert.equal(PC.operations[0]._w.length, 3, "originalul nu se modifică");
  assert.equal(A.trimPart(null), null); assert.equal(A.trimPart({}), null);
});

test("D-145: buildSnapshot pune `part` numai când h.part dă o piesă; fără h.part, ca înainte", () => {
  const s = A.buildSnapshot(PROJ2, { part: () => PC });
  assert.equal(s.pieces[0].part.operations[0].dia, 5);
  assert.equal(A.buildSnapshot(PROJ2).pieces[0].part, undefined);
  assert.equal(A.buildSnapshot(PROJ2, { part: () => null }).pieces[0].part, undefined);
});

test("D-145: peste buget, comanda se creează fără fișe de piesă, nu eșuează", () => {
  const big = { name: "B", pieces: Array.from({ length: 400 }, (_, i) => ({ modulo: "A", elemento: "P" + i, lung: 500, larg: 300, pz: 1 })) };
  const fat = Object.assign({}, PC, { operations: Array.from({ length: 300 }, (_, i) => ({ id: "op_" + i, type: "drill", dia: 8, depth: 12, face: 5, x: i, y: i, note: "tassello" })) });
  const s = A.buildSnapshot(big, { part: () => fat });
  assert.equal(s.pieces.length, 400);
  assert.ok(s.pieces.every(p => p.part === undefined));
  assert.ok(JSON.stringify(s).length < 2000000);
});

test("D-145: scanModel dă ce așteaptă openPartSheet; comandă veche → null", () => {
  const s = A.buildSnapshot(PROJ2, { part: () => PC }), pe = s.pieces[0];
  const m = A.scanModel(pe);
  assert.equal(m.pc.pk, 2);
  const meta = m.M.meta["2"];
  assert.equal(meta.row.bordo, "1L"); assert.equal(meta.row.materiale, "Egger W1000"); assert.equal(meta.row.pz, 2);
  assert.equal(meta.n, 3); assert.equal(m.M.cfg, null);
  assert.equal(A.scanModel({ pk: "r1", lung: 1, larg: 1 }), null);
});

test("D-145: scanDetails există în toate cele 7 limbi", () => {
  for (const l of LANGS) assert.ok(A.I18N[l].scanDetails && A.I18N[l].scanDetails.length > 3, l);
});

test("QR-ul duce în aplicație (/app/), iar pagina de prezentare trimite mai departe etichetele vechi", () => {
  const fs = require("fs"), path = require("path");
  const u = A.qrUrl(JOB_ID, "r3"); assert.ok(u.startsWith("https://ebanist.com/app/#e="), u);
  assert.deepStrictEqual(JSON.parse(JSON.stringify(A.parseScan(u))), { job: JOB_ID.toLowerCase(), pk: "r3" });
  assert.deepStrictEqual(JSON.parse(JSON.stringify(A.parseScan("https://ebanist.com/#e=" + JOB_ID + ".r3"))), { job: JOB_ID.toLowerCase(), pk: "r3" });   // etichetele vechi se citesc la fel
  const tpl = fs.readFileSync(path.join(__dirname, "../site-src/template.html"), "utf8");
  assert.match(tpl, /location\.replace\("\/app\/"\+location\.hash\)/);
});

test("D-187: panoul arată cnc/verniciatura numai dacă au date; postazioni de la Dolceacqua sunt mereu", () => {
  const job = { id: "a", title: "A", state: "confirmed", due_date: "2026-12-01" };
  const none = A.boardModel([job], { a: [] }, Date.parse("2026-11-24T10:00:00Z"));
  assert.deepEqual([...none.rows[0].cells.map(c => c.station)], [...A.STATIONS]);
  const withCnc = A.boardModel([job], { a: [{ station: "cnc", total_pieces: 2, done_pieces: 1, station_done: false, issues: 0, last_at: "2026-11-24T08:00:00Z" }] }, Date.parse("2026-11-24T10:00:00Z"));
  assert.deepEqual([...withCnc.rows[0].cells.map(c => c.station)], [...A.STATIONS, "cnc"]);
  assert.equal(withCnc.queue.cnc, 1);
  assert.equal(none.queue.toupie, 0); assert.equal(none.queue.foratura, 0);
});

test("D-187: traseul piesei pe etichetă, în ordinea din atelier; accesoriile n-au traseu", () => {
  const r = f => [...A.labelRoute(f)];
  assert.deepEqual(r({}), ["sezionatrice", "assemblaggio"]);
  assert.deepEqual(r({ edge: true }), ["sezionatrice", "bordatrice", "assemblaggio"]);
  assert.deepEqual(r({ edge: true, drill: true, shape: true }), ["sezionatrice", "toupie", "bordatrice", "foratura", "assemblaggio"]);
  assert.deepEqual(r({ acc: true, edge: true }), []);
  assert.deepEqual(r(), ["sezionatrice", "assemblaggio"]);
});

test("D-187: nume scurte de postazione și avertismentul de QR vechi, în toate cele 7 limbi", () => {
  for (const l of LANGS) {
    for (const s of ["sezionatrice", "toupie", "bordatrice", "foratura", "assemblaggio"]) {
      const v = A.I18N[l]["stl_" + s];
      assert.ok(v && v.length <= 9, `${l}: stl_${s} = «${v}» (maxim 9 caractere, încape pe etichetă)`);
    }
    assert.ok(A.I18N[l].atLabelStale.length > 40, l);
  }
});

/* D-279 (5.186.0): fișe separate pentru piesele diferite ale aceluiași rând */
test("D-279: pieceOfCopy și variants — perechi, montanți, piese la fel, ce nu se poate împărți", () => {
  const a = { k: "a" }, b = { k: "b" }, sig = q => q.k, J = v => JSON.parse(JSON.stringify(v));
  assert.equal(A.pieceOfCopy([a, b], 2, 2), b);
  assert.deepEqual([1, 2, 3, 4].map(k => A.pieceOfCopy([a, b], k, 4).k), ["a", "a", "b", "b"]);
  assert.equal(A.pieceOfCopy([a, b], 1, 3), null);
  assert.equal(A.pieceOfCopy([], 1, 1), null);
  assert.equal(A.pieceOfCopy([a, b], 3, 2), null);
  assert.deepEqual(J(A.variants([a, b, a, b], 4, sig)), [{ pc: a, copies: [1, 3] }, { pc: b, copies: [2, 4] }]);
  assert.equal(A.variants([a, a], 2, sig).length, 1);
  assert.equal(A.variants([a, b], 3, sig).length, 0);
});
test("D-279: buildSnapshot + scanModel + qrUrl/parseScan pe bucată; comanda veche ca înainte", () => {
  const Q = JSON.parse(JSON.stringify(PC)); Q.operations[0].dia = 8;
  const s = A.buildSnapshot(PROJ2, { part: () => PC, parts: () => [{ pc: PC, copies: [1] }, { pc: Q, copies: [2] }] }), pe = s.pieces[0];
  assert.equal(pe.parts.length, 1);
  assert.equal(A.scanModel(pe, 1).pc.operations[0].dia, 5);
  assert.equal(A.scanModel(pe, 2).pc.operations[0].dia, 8);
  assert.equal(A.scanModel(pe, 3), null);
  const o = A.buildSnapshot(PROJ2, { part: () => PC, parts: () => [{ pc: PC, copies: [1, 2] }] }).pieces[0];
  assert.equal(o.parts, undefined); assert.equal(o.part.copies, undefined);
  assert.equal(A.scanModel(o, 2).pc.operations[0].dia, 5);
  assert.deepEqual({ ...A.parseScan(A.qrUrl(JOB_ID, "r3", 2)) }, { job: JOB_ID.toLowerCase(), pk: "r3", copy: 2 });
  assert.deepEqual({ ...A.parseScan(JOB_ID + ".r3-0") }, { job: JOB_ID.toLowerCase(), pk: "r3-0" });
});
