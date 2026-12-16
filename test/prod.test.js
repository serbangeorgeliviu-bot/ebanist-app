/* Producție cu durate (M2, D-231): plan pe stații, zile lucrătoare, progres, fără termene inventate. */
const test = require("node:test"), assert = require("node:assert/strict");
require("../app/ebanist-prod.js"); const P = globalThis.EBProd;
const items = [
  { pk: "r1", pz: 2, mat: "A", route: ["sezionatrice", "bordatrice", "foratura", "assemblaggio"] },
  { pk: "r2", pz: 1, mat: "B", route: ["sezionatrice", "toupie", "assemblaggio"] },
  { pk: "r3", pz: 4, mat: "A", route: [] }];
const est = { active: true, stations: [{ id: "sezionatrice", min: 120 }, { id: "toupie", min: 60 }, { id: "bordatrice", min: 600 }, { id: "foratura", min: 0 }, { id: "assemblaggio", min: 240 }] };

test("stații active în ordinea atelierului; piesele fără traseu (accesorii) nu apar nicăieri", () => {
  assert.deepEqual(P.activeStations(items), ["sezionatrice", "toupie", "bordatrice", "foratura", "assemblaggio"]);
  assert.equal(P.stationItems(items, "sezionatrice").length, 2);
  assert.deepEqual(P.stationItems(items, "verniciatura", {}), []);
  assert.equal(P.stationItems(items, "montaggio", { site: true })[0].whole, true);
});

test("fără durate (fără M4): numai ce trece pe unde; nicio zi, niciun termen", () => {
  const r = P.plan(items, null, { prod: { start: "2026-12-21", hpd: 8 } });
  assert.equal(r.hasTimes, false); assert.equal(r.totalMin, null); assert.equal(r.workdays, null); assert.equal(r.end, null);
  assert.ok(r.stations.every(s => s.min === null && s.days === null && s.from === null));
  assert.equal(r.stations[0].count, 3);
});

test("cu durate dar fără ore pe zi / dată: minutele se văd, datele nu", () => {
  const r = P.plan(items, est, {});
  assert.equal(r.totalMin, 1020); assert.equal(r.ready, false); assert.equal(r.end, null); assert.ok(r.stations.every(s => s.from === null));
});

test("zile lucrătoare în șir, fără sâmbătă/duminică, stațiile mici împart ziua", () => {
  const r = P.plan(items, est, { prod: { start: "2026-12-18", hpd: 8 } });     // vineri
  const by = Object.fromEntries(r.stations.map(s => [s.id, s]));
  assert.equal(by.sezionatrice.from, "2026-12-18"); assert.equal(by.sezionatrice.to, "2026-12-18");   // 120 min
  assert.equal(by.toupie.from, "2026-12-18");                                                           // 120..180 în aceeași zi
  assert.equal(by.bordatrice.from, "2026-12-18"); assert.equal(by.bordatrice.to, "2026-12-21");         // 180..780 min = zilele 0..1 → vineri și luni
  assert.equal(r.totalMin, 1020); assert.equal(r.workdays, 3);                                          // ceil(1020/480)
  assert.equal(r.end, "2026-12-22");                                                                     // vineri, luni, marți
  assert.equal(by.foratura.from, null);                                                                  // 0 min: nu are zi
});

test("workday sare peste weekend, și când start cade sâmbăta", () => {
  assert.equal(P.workday("2026-12-19", 0), "2026-12-21"); assert.equal(P.workday("2026-12-18", 1), "2026-12-21"); assert.equal(P.workday("2026-12-18", 5), "2026-12-25");
});

test("normalize respinge date și ore nevalide, păstrează bifele valide", () => {
  const n = P.normalize({ start: "2026-13-45", hpd: 99, done: { sezionatrice: { r1: 1, r2: 0 }, zzz: { r1: 1 } } });
  assert.equal(n.start, undefined); assert.equal(n.hpd, undefined); assert.deepEqual(n.done, { sezionatrice: { r1: 1 } });
  assert.equal(P.normalize({ hpd: 7.5 }).hpd, 7.5);
});

test("progres ponderat cu bucățile; bifa se pune și se scoate; nu modifică intrarea", () => {
  let pr = {}; const before = JSON.stringify(pr);
  pr = P.toggle(pr, "sezionatrice", "r1", true);
  assert.equal(before, "{}");
  assert.deepEqual(P.progress(items, "sezionatrice", pr), { done: 2, total: 3, pct: 67, complete: false });
  pr = P.toggle(pr, "sezionatrice", "r2", true); assert.equal(P.progress(items, "sezionatrice", pr).complete, true);
  pr = P.toggle(pr, "sezionatrice", "r1", false); assert.equal(P.progress(items, "sezionatrice", pr).done, 1);
  assert.equal(P.toggle(pr, "inexistent", "r1", true).done.inexistent, undefined);
  assert.equal(P.overall(items, pr).done, 1);
});

test("setAll bifează toată lista; loturile grupează pe material", () => {
  const l = P.stationItems(items, "sezionatrice"), pr = P.setAll({}, "sezionatrice", l, true);
  assert.equal(P.progress(items, "sezionatrice", pr).pct, 100);
  const g = P.lots(l); assert.deepEqual(g.map(x => x.key), ["A", "B"]);
});

test("determinist", () => {
  const o = { prod: { start: "2026-12-21", hpd: 8 } };
  assert.equal(JSON.stringify(P.plan(items, est, o)), JSON.stringify(P.plan(items, est, o)));
});

test("texte: fiecare cheie în 7 limbi, aceleași {substituții}; fiecare stație are nume în costuri", () => {
  require("../app/ebanist-costing-i18n.js"); require("../app/ebanist-prod-i18n.js");
  const R = globalThis.PROD_I18N_RAW, C = globalThis.COST_I18N_RAW;
  for (const k of Object.keys(R)) {
    assert.equal(R[k].length, 7, k); assert.ok(R[k].every(x => typeof x === "string" && x.length), k);
    const ph = R[k].map(x => (x.match(/\{\w+\}/g) || []).sort().join()); assert.ok(ph.every(x => x === ph[0]), k);
  }
  P.ORDER.forEach(s => assert.ok(C["cs_" + s], "cs_" + s));
});
