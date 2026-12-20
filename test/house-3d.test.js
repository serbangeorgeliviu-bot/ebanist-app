/* Vila „Calma Materica” — scena 3D asamblată (social/house/house-3d.cjs → house-scene.json): pereți cu goluri, podele, gol de scară, scară.
 *   node --test test/house-3d.test.js
 * Pur (fără browser): mobilierul (vid-house/house-furniture.json) se produce separat cu `node social/house/house-3d.cjs furniture`. */
const { test, describe } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("fs"), path = require("path");
const HP = require("../social/house/house-plan.cjs");
const { buildScene } = require("../social/house/house-3d.cjs");
const DIR = path.join(__dirname, "..", "social", "house");
const PLAN = JSON.parse(fs.readFileSync(path.join(DIR, "house-plan.json"), "utf8"));
const SC = JSON.parse(fs.readFileSync(path.join(DIR, "house-scene.json"), "utf8"));
const FH = PLAN.floorHeight;
const inside = (b, x, y, z) => x > b.x0 && x < b.x1 && y > b.y0 && y < b.y1 && z > b.z0 && z < b.z1;
const walls = SC.boxes.filter(b => b.kind === "wall");

describe("house-scene.json", () => {
  test("e cea produsă de house-3d.cjs din plan (deterministă)", () => assert.deepEqual(buildScene(), SC));
  test("12 camere cu proiect de set (vid-lux/<id>.proj.json), 2 holuri fără", () => {
    assert.equal(SC.rooms.filter(r => r.proj).length, 12); assert.equal(SC.rooms.filter(r => !r.proj).length, 2);
    SC.rooms.filter(r => r.proj).forEach(r => assert.equal(r.proj, `vid-lux/${HP.loadSpec(r.spec).id}.proj.json`));
  });
  test("30 de goluri (14 uși + 16 ferestre), fiecare tăiat în perete", () => {
    assert.equal(SC.openings.length, PLAN.doors.length + PLAN.windows.length);
    for (const d of PLAN.doors) { const a = HP.roomById(PLAN, d.a), p = HP.doorPoint(PLAN, d), y = a.floor * FH + d.h / 2;
      assert.ok(!SC.boxes.some(b => b.kind === "wall" && inside(b, p.x, y, p.z)), `${d.id}: perete în gol`);
      /* lângă gol peretele continuă */
      const vert = d.wall === "E" || d.wall === "W", off = d.w / 2 + 60, q = vert ? { x: p.x, z: p.z + off } : { x: p.x + off, z: p.z };
      assert.ok(walls.some(b => inside(b, q.x, a.floor * FH + 1000, q.z)), `${d.id}: peretele nu continuă lângă gol`);
      /* buiandrug deasupra ușii standard */
      if (!d.entrance) assert.ok(walls.some(b => inside(b, p.x, a.floor * FH + d.h + 50, p.z)), `${d.id}: fără buiandrug`); }
    for (const w of PLAN.windows) { const r = HP.roomById(PLAN, w.room), e = HP.edge(HP.roomRect(r), w.wall), o = HP.OUT[w.wall], x = e.axis === "x" ? w.c : e.p + o[0] * 50, z = e.axis === "x" ? e.p + o[1] * 50 : w.c;
      assert.ok(!walls.some(b => inside(b, x, r.floor * FH + w.sill + w.h / 2, z)), `${w.id}: perete în fereastră`);
      assert.ok(walls.some(b => inside(b, x, r.floor * FH + w.sill / 2, z)), `${w.id}: fără parapet`); }
  });
  test("pereții nu intră în nicio cameră; terasa are balustradă joasă spre exterior", () => {
    for (const b of walls) for (const r of PLAN.rooms) if (r.floor === b.floor) assert.ok(HP.ixArea({ x0: b.x0, x1: b.x1, z0: b.z0, z1: b.z1 }, HP.roomRect(r)) <= 1, `${b.room} ∩ ${r.id}`);
    const rails = walls.filter(b => b.wall === "rail"); assert.ok(rails.length >= 2); rails.forEach(b => assert.ok(b.y1 - b.y0 <= 1100));
    walls.filter(b => b.wall !== "rail").forEach(b => assert.ok(b.y1 - b.y0 <= 2800 + 1 && b.y1 - b.y0 >= 1));
  });
  test("planșeul de sus are gol deasupra scării, podeaua de jos nu", () => {
    const v = PLAN.voids[0], cx = (v.x0 + v.x1) / 2, cz = (v.z0 + v.z1) / 2;
    assert.ok(!SC.boxes.some(b => b.kind === "floor" && b.floor === 1 && inside({ x0: b.x0, x1: b.x1, y0: b.y0 - 1, y1: b.y1 + 1, z0: b.z0, z1: b.z1 }, cx, FH - 100, cz)));
    assert.ok(SC.boxes.some(b => b.kind === "floor" && b.floor === 0 && inside({ x0: b.x0, x1: b.x1, y0: b.y0 - 1, y1: b.y1 + 1, z0: b.z0, z1: b.z1 }, cx, -100, cz)));
    assert.ok(SC.boxes.some(b => b.kind === "floor" && b.floor === 1 && inside({ x0: b.x0, x1: b.x1, y0: b.y0 - 1, y1: b.y1 + 1, z0: b.z0, z1: b.z1 }, 5600, FH - 100, 6000)));
  });
  test("scara: 15 trepte, contratreaptă 200, ultima treaptă la 3000 (+ ultima contratreaptă 200 = planșeu 3200)", () => {
    const st = SC.boxes.filter(b => b.kind === "stair").sort((a, b) => a.step - b.step); assert.equal(st.length, 15);
    st.forEach((b, i) => { assert.equal(b.y1, (i + 1) * 200); assert.equal(b.z1 - b.z0, 260); });
    assert.equal(st[14].y1 + 200, FH);
  });
});
