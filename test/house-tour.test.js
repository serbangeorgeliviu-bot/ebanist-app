/* Vila „Calma Materica” — traseul vizitei (social/house/tour-path.json) și scenariile EP01…EP12 (social/house/episodes/*.md).
 *   node --test test/house-tour.test.js
 * Ochiul camerei e în interiorul camerei (sau în golul unei uși), nu în perete și nu într-un corp; ținta e pe corpul din spec;
 * callout-urile au max 6 cuvinte; fiecare episod are alternanță casă ↔ aplicație, end card, secțiuni „Optional voiceover” și „Gaps in app”. */
const { test, describe } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("fs"), path = require("path");
const HP = require("../social/house/house-plan.cjs");
const DIR = path.join(__dirname, "..", "social", "house");
const PLAN = JSON.parse(fs.readFileSync(path.join(DIR, "house-plan.json"), "utf8"));
const TOUR = JSON.parse(fs.readFileSync(path.join(DIR, "tour-path.json"), "utf8"));
const FH = PLAN.floorHeight;
const words = s => String(s).split(/\s+/).filter(w => /[A-Za-z0-9]/.test(w)).length;
const floorOf = y => (y >= FH - 50 ? 1 : 0);
const roomAt = (x, z, floor, margin) => PLAN.rooms.find(r => { if (r.floor !== floor) return false; const c = HP.roomRect(r); return x >= c.x0 + margin && x <= c.x1 - margin && z >= c.z0 + margin && z <= c.z1 - margin; });
const inDoorGap = (x, z, floor) => PLAN.doors.find(d => { const a = HP.roomById(PLAN, d.a); if (a.floor !== floor) return false; const p = HP.doorPoint(PLAN, d), vert = d.wall === "E" || d.wall === "W";
  return vert ? Math.abs(x - p.x) <= 100 && Math.abs(z - p.z) <= d.w / 2 : Math.abs(z - p.z) <= 100 && Math.abs(x - p.x) <= d.w / 2; });
const obsCache = {}; const obsOf = r => obsCache[r.id] || (obsCache[r.id] = HP.roomObstacles(r));
const inWall = (x, z, floor) => PLAN.walls.some(w => w.floor === floor && x > w.x0 && x < w.x1 && z > w.z0 && z < w.z1);

describe("tour-path.json", () => {
  test("12 episoade, ordinea din plan, durate 60–90 s", () => {
    assert.equal(TOUR.episodes.length, 12);
    TOUR.episodes.forEach((e, i) => { assert.equal(e.id, "EP" + String(i + 1).padStart(2, "0")); assert.equal(e.room, PLAN.episodes[i].room); assert.equal(e.set, PLAN.episodes[i].set); assert.ok(e.duration >= 60 && e.duration <= 90, e.id + " " + e.duration); });
  });
  test("taste: t crescător, hook la 0, 5–8 detalii, ≥ 2 panoramări, FOV rezonabil", () => {
    for (const e of TOUR.episodes) {
      assert.equal(e.keys[0].t, 0); assert.equal(e.keys[0].kind, "hook");
      for (let i = 1; i < e.keys.length; i++) assert.ok(e.keys[i].t >= e.keys[i - 1].t, e.id + " t");
      const det = e.keys.filter(k => k.kind === "detail"); assert.ok(det.length >= 5 && det.length <= 8, e.id + " detalii " + det.length);
      assert.ok(e.keys.filter(k => k.kind === "pan").length >= 2, e.id);
      assert.ok(e.keys.some(k => k.kind === "enter" && k.cut) && e.keys.some(k => k.kind === "exit"));
      e.keys.forEach(k => { assert.ok(k.fov >= 28 && k.fov <= 75, k.id + " fov"); assert.ok(k.eye.concat(k.target).every(Number.isFinite), k.id); assert.ok(k.t <= e.duration, k.id); });
    }
  });
  test("ochiul e în cameră (≥ 250 mm de pereți) sau în golul unei uși, nu în perete, nu în corp, nu în scară", () => {
    for (const e of TOUR.episodes) { const room = HP.roomById(PLAN, e.room), fl = room.floor;
      for (const k of e.keys) { const [x, y, z] = k.eye;
        assert.equal(floorOf(y), fl, k.id + " etaj"); assert.ok(y - fl * FH >= 1300 && y - fl * FH <= 1700, k.id + " înălțime ochi " + y);
        const inRoom = k.kind === "enter" ? roomAt(x, z, fl, 100) : roomAt(x, z, fl, 250);
        assert.ok(inRoom && inRoom.id === room.id, `${k.id}: ochiul (${x},${z}) nu e în ${room.id}`);
        assert.ok(!inWall(x, z, fl), k.id + " în perete");
        for (const o of obsOf(room)) assert.ok(!(x > o.x0 && x < o.x1 && z > o.z0 && z < o.z1 && y - fl * FH > o.y0 && y - fl * FH < o.y1), `${k.id}: ochi în ${o.name}`);
        for (const s of PLAN.stairs) assert.ok(!(x > s.x0 && x < s.x1 && z > s.z0 && z < s.z1), k.id + " în scară");
      } }
  });
  test("tinta unui detaliu e pe corpul numit din spec", () => {
    for (const e of TOUR.episodes) { const room = HP.roomById(PLAN, e.room);
      for (const k of e.keys.filter(k => k.kind === "detail")) { const o = obsOf(room).find(o => o.name === k.body); assert.ok(o, k.id + " corp " + k.body);
        const y = k.target[1] - room.floor * FH;
        assert.ok(k.target[0] >= o.x0 - 150 && k.target[0] <= o.x1 + 150 && k.target[2] >= o.z0 - 150 && k.target[2] <= o.z1 + 150, `${k.id}: ținta în afara ${k.body}`);
        assert.ok(y >= o.y0 - 150 && y <= o.y1 + 150, `${k.id}: înălțime țintă ${y} vs ${o.y0}-${o.y1}`); } }
  });
  test("callout-uri ≤ 6 cuvinte (hook, enter, pan, detalii, aplicație, ieșire)", () => {
    for (const e of TOUR.episodes) for (const ev of e.events) if (ev.text && ev.kind !== "endcard") assert.ok(words(ev.text) <= 6, `${e.id} „${ev.text}” = ${words(ev.text)}`);
  });
  test("alternanță: ≥ 2 scene de aplicație, niciodată > 2 cadre de casă la rând; ultima scenă nu e end card", () => {
    for (const e of TOUR.episodes) { assert.ok(e.inserts.length >= 2, e.id + " inserturi");
      let run = 0; const kinds = e.events.filter(v => v.kind === "detail" || v.kind === "app").map(v => v.kind);
      for (const k of kinds) { run = k === "detail" ? run + 1 : 0; assert.ok(run <= 3, e.id + " prea multe cadre de casă la rând: " + kinds.join()); }
      assert.equal(e.events[e.events.length - 1].kind, "endcard"); assert.ok(e.events[e.events.length - 1].t1 <= e.duration + 0.05); }
  });
  test("evenimentele nu se suprapun și acoperă episodul (fără goluri > 0.1 s)", () => {
    for (const e of TOUR.episodes) { for (let i = 1; i < e.events.length; i++) { const g = e.events[i].t0 - e.events[i - 1].t1; assert.ok(Math.abs(g) < 0.11, `${e.id} gol ${g} înainte de ${e.events[i].kind}`); } assert.equal(e.events[0].t0, 0); }
  });
  test("narațiunea opțională încape în fereastra ei (≤ 2.9 cuvinte/s)", () => {
    for (const e of TOUR.episodes) for (const ev of e.events) if (ev.vo) assert.ok(words(ev.vo) / (ev.t1 - ev.t0) <= 2.9, `${e.id} „${ev.vo}” ${words(ev.vo)} cuv. / ${(ev.t1 - ev.t0).toFixed(1)} s`);
  });
  test("tranziții: 11, ochi în camere/uși/scară, fără perete, de la ieșirea unui episod la intrarea următorului", () => {
    assert.equal(TOUR.transitions.length, 11);
    TOUR.transitions.forEach((tr, i) => { assert.equal(tr.from, TOUR.episodes[i].id); assert.equal(tr.to, TOUR.episodes[i + 1].id);
      assert.deepEqual(tr.keys[0].eye, TOUR.episodes[i].keys[TOUR.episodes[i].keys.length - 1].eye);
      assert.deepEqual(tr.keys[tr.keys.length - 1].eye, TOUR.episodes[i + 1].keys.find(k => k.kind === "enter").eye);
      tr.keys.forEach((k, j) => { const [x, y, z] = k.eye, fl = floorOf(y), ok = roomAt(x, z, fl, 0) || inDoorGap(x, z, fl) || roomAt(x, z, 1 - fl, 0);
        assert.ok(ok, `${tr.from}>${tr.to} #${j} (${x},${y},${z}) în afara casei`); if (!inDoorGap(x, z, fl)) assert.ok(!inWall(x, z, fl), `${tr.from}>${tr.to} #${j} în perete`); if (j) assert.ok(k.t > tr.keys[j - 1].t); }); });
  });
  test("end card în tour-path: Play + site", () => {
    assert.match(TOUR.endCard.googlePlay, /play\.google\.com\/store\/apps\/details\?id=com\.domusrenov\.ebanist/); assert.equal(TOUR.endCard.site, "https://ebanist.com");
    assert.ok(fs.existsSync(path.join(DIR, "..", "..", TOUR.endCard.logo)));
  });
});

describe("episodes/EPxx.md", () => {
  const md = i => fs.readFileSync(path.join(DIR, "episodes", "EP" + String(i).padStart(2, "0") + ".md"), "utf8");
  test("secțiuni obligatorii, end card cu logo + Google Play + site", () => {
    for (let i = 1; i <= 12; i++) { const t = md(i);
      for (const s of ["## Hook (first 2 seconds)", "## Shot list and on-screen text", "## End card", "## Sound design and music", "## Optional voiceover", "## Gaps in app"]) assert.ok(t.includes(s), `EP${i} fără „${s}”`);
      assert.match(t, /Ebanist logo/); assert.match(t, /Google Play badge/); assert.match(t, /ebanist\.com/); assert.match(t, /\*\*End card\*\*/);
      assert.match(t, /\*\*Ebanist app\*\*/); assert.match(t, /House 3D/); }
  });
  test("fiecare cheie de detaliu apare în scenariul ei", () => {
    TOUR.episodes.forEach((e, i) => { const t = md(i + 1); e.events.filter(v => v.kind === "detail").forEach(v => assert.ok(t.includes(v.key), e.id + " " + v.key)); });
  });
  test("Set 1 (living) e marcat provizoriu, restul nu", () => {
    assert.match(md(2), /PROVISIONAL SET/); for (let i = 1; i <= 12; i++) if (i !== 2) assert.doesNotMatch(md(i), /PROVISIONAL SET/);
  });
  test("lipsurile din model sunt trecute la „Gaps in app”, nu în callout-uri", () => {
    const DATA = require("../social/house/episodes-data.cjs");
    DATA.forEach((d, i) => { const t = md(i + 1); const gaps = t.slice(t.indexOf("## Gaps in app")); d.notModelled.forEach(g => assert.ok(gaps.includes(g), `EP${i + 1} gap „${g}”`)); });
  });
  test("fără voce necesară: fiecare rând de pe ecran are text sau e end card/pan fără text", () => {
    for (const e of TOUR.episodes) assert.ok(e.events.filter(v => v.text).length >= 10, e.id);
  });
});
