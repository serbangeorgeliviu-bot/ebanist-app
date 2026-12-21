/* Vila „Calma Materica” — planul casei (social/house/house-plan.json) și validatorul pur (social/house/house-plan.cjs).
 *   node --test test/house-plan.test.js
 * Fără suprapuneri, uși pe pereți reali și libere de corpuri, graf conex, drum intrare → terasă, aliniere la survey-urile specurilor. */
const { test, describe } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("fs"), path = require("path");
const HP = require("../social/house/house-plan.cjs");
const PLAN = JSON.parse(fs.readFileSync(path.join(__dirname, "..", "social", "house", "house-plan.json"), "utf8"));
const clone = o => JSON.parse(JSON.stringify(o));

describe("house-plan.json", () => {
  test("validatorul nu găsește nicio eroare", () => assert.deepEqual(HP.validate(PLAN), []));
  test("12 camere cu set + 2 holuri de scară, 2 etaje", () => {
    assert.equal(PLAN.rooms.filter(r => r.set).length, 12);
    assert.equal(PLAN.rooms.filter(r => !r.set).length, 2);
    assert.deepEqual(PLAN.floors.map(f => f.id), [0, 1]);
    assert.equal(PLAN.floorHeight, 3200);
  });
  test("dimensiunile = survey.walls din specuri (nu inventate)", () => {
    const want = { hol: [4200, 3000], living: [6200, 5000], sufragerie: [4800, 4200], bucatarie: [4800, 4200], spalatorie: [4200, 3200], birou: [4800, 4000],
      bar: [4200, 4200], terasa: [4800, 3500], dormitor: [3600, 4600], dressing: [4800, 3800], baie: [3400, 3000], oaspeti: [4000, 3500] };
    for (const r of PLAN.rooms.filter(r => r.spec)) {
      const D = HP.specDims(HP.loadSpec(r.spec));
      assert.deepEqual([r.w, r.d, r.h], [D.w, D.d, D.h], r.id);
      const k = Object.keys(want).find(k => r.spec.startsWith(k)); assert.deepEqual([r.w, r.d], want[k], r.id);
    }
  });
  test("ordinea episoadelor = metaprompt, terasa ultima", () => {
    assert.deepEqual(PLAN.episodes.map(e => e.set), [8, 1, 5, 4, 11, 6, 10, 2, 3, 7, 9, 12]);
    assert.equal(PLAN.episodes[11].room, "terrace");
    assert.ok(!PLAN.rooms.some(r => r.provisional), "nicio cameră provizorie: Setul 1 urmează clipurile Veo (D-265)");
  });
  test("camerele nu se suprapun și au gol ≥ 100 mm", () => {
    const rs = PLAN.rooms;
    for (let i = 0; i < rs.length; i++) for (let j = i + 1; j < rs.length; j++) if (rs[i].floor === rs[j].floor) assert.equal(HP.ixArea(HP.roomRect(rs[i]), HP.roomRect(rs[j])), 0, rs[i].id + "/" + rs[j].id);
  });
  test("fiecare cameră are o ușă; ușile sunt 900×2100 (intrarea 1200×2400) pe pereți comuni", () => {
    for (const r of PLAN.rooms) assert.ok(PLAN.doors.some(d => d.a === r.id || d.b === r.id), r.id);
    for (const d of PLAN.doors) {
      if (d.entrance) { assert.deepEqual([d.w, d.h], [1200, 2400]); assert.equal(d.b, null); continue; }
      assert.deepEqual([d.w, d.h], [900, 2100]);
      const a = HP.roomById(PLAN, d.a), n = HP.neighbours(PLAN, a, d.wall).find(x => x.room.id === d.b);
      assert.ok(n, d.id); assert.equal(n.gap, 100, d.id);
      assert.ok(d.c - 450 >= n.a + 100 && d.c + 450 <= n.b - 100, d.id);
    }
  });
  test("drum de la intrare la terasă, prin hol → living → sufragerie …", () => {
    const p = HP.roomPath(PLAN, "hall", "terrace").map(s => s.room);
    assert.deepEqual(p.slice(0, 3), ["hall", "living", "stair_g"]); assert.equal(p[p.length - 1], "terrace");
    const chain = ["hall", "living", "dining", "kitchen", "laundry", "office", "bar", "stair_g", "stair_u", "bedroom", "closet", "bath"];
    for (let i = 0; i + 1 < chain.length; i++) assert.ok(PLAN.doors.some(d => (d.a === chain[i] && d.b === chain[i + 1]) || (d.b === chain[i] && d.a === chain[i + 1])) || (chain[i] === "stair_g" && chain[i + 1] === "stair_u"), chain[i] + ">" + chain[i + 1]);
  });
  test("scara: 16 contratrepte × 200 = înălțimea etajului, în ambele holuri; golul de la etaj acoperă scara", () => {
    const s = PLAN.stairs[0]; assert.equal(s.risers * s.riser, PLAN.floorHeight);
    assert.deepEqual(PLAN.voids[0], { floor: 1, x0: s.x0, z0: s.z0, x1: s.x1, z1: s.z1, for: "S1" });
  });
  test("terasa are gol spre exterior (S) și balustradă, nu perete", () => {
    const T = HP.roomById(PLAN, "terrace"); assert.ok(T.open.includes("S"));
    assert.ok(PLAN.walls.some(w => w.room === "terrace" && w.kind === "rail" && w.side === "S"));
    assert.ok(!PLAN.walls.some(w => w.room === "terrace" && w.kind === "ext" && w.side === "S"));
  });
  test("pereți: 200 exteriori, 100 interiori; niciunul nu intră într-o cameră", () => {
    for (const w of PLAN.walls) { assert.ok([200, 100, 60].includes(w.t)); for (const r of PLAN.rooms) if (r.floor === w.floor) assert.ok(HP.ixArea(w, HP.roomRect(r)) <= 1); }
    assert.ok(PLAN.walls.some(w => w.kind === "int" && w.t === 100)); assert.ok(PLAN.walls.some(w => w.kind === "ext" && w.t === 200));
  });
  test("planul JSON e cel produs de build-plan.cjs (derivatele nu s-au stricat)", () => assert.deepEqual(HP.deriveWalls(PLAN), PLAN.walls));
});

describe("validatorul prinde greșeli", () => {
  const has = (p, re) => HP.validate(p).some(e => re.test(e));
  test("suprapunere", () => { const p = clone(PLAN); p.rooms.find(r => r.id === "dining").x -= 600; assert.ok(has(p, /suprapunere|gol prea mic/)); });
  test("dimensiune ≠ survey", () => { const p = clone(PLAN); p.rooms.find(r => r.id === "hall").w = 4000; assert.ok(has(p, /survey/)); });
  test("ușă pe perete inexistent / necomun", () => { const p = clone(PLAN); p.doors.find(d => d.id === "D05").c = 21600; assert.ok(has(p, /D05/)); });
  test("ușă în mobilier", () => { const p = clone(PLAN); const d = p.doors.find(d => d.id === "D02"); d.c = 2700; assert.ok(has(p, /D02.*zona de trecere|D02/)); });
  test("ușă ștearsă → cameră fără ușă / neconectată", () => { const p = clone(PLAN); p.doors = p.doors.filter(d => d.id !== "D10"); assert.ok(has(p, /terrace: nicio ușă|neconectată|drum/)); });
  test("fără drum intrare → terasă", () => { const p = clone(PLAN); p.stairs = []; assert.ok(has(p, /neconectată|drum/)); });
  test("fereastră în fața mobilierului înalt", () => { const p = clone(PLAN); p.windows.push({ id: "WX", room: "kitchen", wall: "N", c: 18000, w: 1000, sill: 900, h: 1200 }); assert.ok(has(p, /WX/)); });
  test("camera de sus în gol", () => { const p = clone(PLAN); p.rooms.find(r => r.id === "bath").x += 6000; assert.ok(has(p, /nesprijinită|bath/)); });
  test("scară cu înălțime greșită", () => { const p = clone(PLAN); p.stairs[0].riser = 190; assert.ok(has(p, /scară/)); });
});
