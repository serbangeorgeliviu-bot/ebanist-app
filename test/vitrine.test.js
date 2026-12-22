/* D-274: ușă din profil de aluminiu, portsticlă pe jumătate cu lise festonate, rafturi la cote, placă de perete la blat.
 *   node --test test/vitrine.test.js */
const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("fs"), vm = require("vm"), path = require("path");
const E = require("./engine.js");
const S = E.appEngine(), MM = E.MM;
const arr = x => Array.from(x || []);

const BASE = { name: "V", type: "standard", L: 1000, H: 2650, P: 500, plinth: 80, tram: 0, shelves: 0, drawers: 1, doors: 2, front: "vetro", back: 1, hang: 0,
  support: "zoccolo", matBody: "__b", matFront: "__b", matBack: "__t", drawerSys: "legno", drawerFH: 318 };
function build(cfg) {
  S.state.settings = { panelL: 2800, panelW: 2070, kerf: 4, matBody: "__b", matFront: "__b", matBack: "__t", matOvr: {}, matAdd: [MM("__b", 18), MM("__t", 8)], hwProd: { guida: "blum_tandem" } };
  const full = Object.assign({}, BASE, cfg), b = S.buildModule(full), pieces = b.pieces.map(x => Object.assign({}, x));
  const G = S.deriveCarcass(S.carcassParams(full, {}));
  return { b, full, pieces, G, row: re => pieces.filter(p => re.test(p.elemento)) };
}

test("fără opțiunile noi nu apare niciun rând nou", () => {
  const r = build({ shelves: 3 });
  assert.equal(r.row(/alluminio|sagomato|portabottiglie|sopra cassetti|Alzatina/).length, 0);
  assert.equal(r.row(/Montante anta vetro/).length, 1);
});

test("ușă din profil de aluminiu: profile și mâner accesorii, fără rame de panou, placă peste sertar", () => {
  const r = build({ aluFrame: 1 });
  assert.equal(r.row(/Montante anta vetro|Traversa anta vetro/).length, 0);
  assert.equal(r.row(/Profilo anta in alluminio/).reduce((n, p) => n + p.pz, 0), 8);
  assert.equal(r.row(/Maniglia profilo/)[0].pz, 2);
  assert.equal(r.row(/Ripiano fisso sopra cassetti/).length, 1);
  const front = arr(r.b.boxes).filter(b => b.alu);
  assert.equal(front.length, 2);
  for (const d of front) { assert.ok(d.x0 >= 18 && d.x1 <= 1000 - 18, "ușa stă între laterale"); assert.equal(d.z1, 500); }
  assert.equal(S.failedInvariants(r.full, r.pieces, r.G, { materials: S.carcassMaterials(r.full).mats, thicknesses: [18, 8] }).length, 0);
});

test("portsticlă pe jumătate cu lise festonate și rafturi la cote", () => {
  const r = build({ aluFrame: 1, shelves: 2, shelfAt: [1245, 1800], wineCols: 5, wineRows: 5, wineZone: "left", wineStyle: "scallop" });
  assert.equal(r.row(/Listello portabottiglie sagomato/)[0].pz, 12);
  assert.equal(r.row(/Montante portabottiglie/).length, 1);
  assert.equal(r.row(/Separatore|Divisorio portabottiglie/).length, 0);
  const sh = r.row(/^Ripiano mobile/)[0];
  assert.deepEqual(Array.from(sh.ys), [1245, 1800]);
});

test("lisa festonată: poligoane convexe în limitele date", () => {
  const P = S.EBWine.scallop(0, 500, 100, 134, 5);
  assert.equal(P.length, 7);
  for (const q of P) { let s = 0; for (let i = 0; i < q.length; i++) { const a = q[i], b = q[(i + 1) % q.length], c = q[(i + 2) % q.length];
    const z = (b[0] - a[0]) * (c[1] - b[1]) - (b[1] - a[1]) * (c[0] - b[0]); if (z) { assert.ok(!s || Math.sign(z) === s, "convex"); s = Math.sign(z); } }
    for (const [x, y] of q) assert.ok(x >= 0 && x <= 500 && y >= 100 && y <= 134); }
});

test("placa de perete (alzatina) e o singură piesă din materialul blatului", () => {
  const r = build({ type: "blat", L: 3120, P: 18, drawers: 0, doors: 0, splash: { H: 385 } });
  assert.equal(r.pieces.length, 1); assert.equal(r.pieces[0].elemento, "Alzatina"); assert.equal(r.pieces[0].lung, 3120); assert.equal(r.pieces[0].larg, 385);
  assert.throws(() => build({ type: "blat", L: 600, P: 18, splash: { H: 10 } }), /40 mm/);
});
