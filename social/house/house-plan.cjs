/* Vila „Calma Materica” — geometrie pură + validator al planului (fără DOM, fără rețea).
 *   const HP = require("./house-plan.cjs");  HP.validate(plan) → [erori]
 * Convenții (mm): casa e în coordonate X = est, Y = sus, Z = sud (ca planul pe ecran, y în jos).
 * O cameră are colțul NV al amprentei la (x,z); `rot` (0/90/180/270, în sensul acelor de ceasornic) rotește cadrul propriu al camerei
 * (peretele w1 al specului = „peretele cu mobilier”) : rot 0 → N, 90 → E, 180 → S, 270 → V.
 * Dimensiunile w×d vin din survey.walls[0].len × [1].len din social/lux/specs/<spec>.cjs, nu sunt inventate.
 * Pereți: 200 exteriori, 100 interiori; interiorul camerelor e liber, peretele interior ocupă golul de 100 dintre camere. */
"use strict";
const path = require("path");
require("../../app/ebanist-survey.js"); const EBSurvey = globalThis.EBSurvey;
const SPEC_DIR = path.join(__dirname, "..", "lux", "specs");
const FLOOR_H = 3200, EXT = 200, INT = 100;
const SIDES = ["N", "E", "S", "W"];

const loadSpec = id => require(path.join(SPEC_DIR, id + ".cjs"))();
const specDims = spec => ({ w: +spec.survey.walls[0].len, d: +spec.survey.walls[1].len, h: +spec.survey.heights[0] });
const furnitureSide = rot => ({ 0: "N", 90: "E", 180: "S", 270: "W" })[((rot % 360) + 360) % 360];

function footprint(r) { const sw = (r.rot === 90 || r.rot === 270); return { fw: sw ? r.d : r.w, fd: sw ? r.w : r.d }; }
function roomRect(r) { const f = footprint(r); return { x0: r.x, z0: r.z, x1: r.x + f.fw, z1: r.z + f.fd }; }
/* local (x spre est pe w1, z spre interior de la w1) → casă */
function localToHouse(r, x, z) {
  const f = footprint(r), rot = ((r.rot % 360) + 360) % 360;
  let X, Z;
  if (rot === 0) { X = x; Z = z; } else if (rot === 90) { X = r.d - z; Z = x; } else if (rot === 180) { X = r.w - x; Z = r.d - z; } else { X = z; Z = r.w - x; }
  void f; return [r.x + X, r.z + Z];
}
function houseToLocal(r, X, Z) {
  const dx = X - r.x, dz = Z - r.z, rot = ((r.rot % 360) + 360) % 360;
  if (rot === 0) return [dx, dz]; if (rot === 90) return [dz, r.d - dx]; if (rot === 180) return [r.w - dx, r.d - dz]; return [r.w - dz, dx];
}
function wallFrames(walls) {
  const pts = EBSurvey.planPoints(walls), c = { x: 0, y: 0 };
  pts.forEach(q => { c.x += q.x / pts.length; c.y += q.y / pts.length; });
  return walls.map((w, i) => {
    const a = pts[i], b = pts[i + 1], L = Math.hypot(b.x - a.x, b.y - a.y) || 1, d = { x: (b.x - a.x) / L, y: (b.y - a.y) / L };
    let n = { x: -d.y, y: d.x }; const m = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2};
    if ((c.x - m.x) * n.x + (c.y - m.y) * n.y < 0) n = { x: d.y, y: -d.x };
    return { id: w.id, a, d, n, L };
  });
}
/* corpurile unui spec, ca dreptunghiuri în cadrul local al camerei (+ interval vertical) */
function bodiesLocal(spec) {
  const fr = wallFrames(spec.survey.walls), out = [];
  for (const b of spec.bodies) {
    const c = b.cfg, at = b.at, f = fr.find(x => x.id === at.wall); if (!f) continue;
    const from = +at.from || 0, off = +at.off || 0, lift = +at.lift || 0;
    const p1 = [f.a.x + f.d.x * from + f.n.x * off, f.a.y + f.d.y * from + f.n.y * off];
    const p2 = [f.a.x + f.d.x * (from + c.L) + f.n.x * (off + c.P), f.a.y + f.d.y * (from + c.L) + f.n.y * (off + c.P)];
    out.push({ name: c.name, type: c.type || "standard", wall: at.wall, from, off, L: c.L, P: c.P, H: c.H,
      x0: Math.min(p1[0], p2[0]), x1: Math.max(p1[0], p2[0]), z0: Math.min(p1[1], p2[1]), z1: Math.max(p1[1], p2[1]), y0: lift, y1: lift + c.H });
  }
  return out;
}
/* corpurile camerei, în coordonate de casă (AABB); y relativ la podeaua etajului */
function roomObstacles(room, spec) {
  if (!room.spec) return [];
  return bodiesLocal(spec || loadSpec(room.spec)).map(b => {
    const p = localToHouse(room, b.x0, b.z0), q = localToHouse(room, b.x1, b.z1);
    return Object.assign({}, b, { x0: Math.min(p[0], q[0]), x1: Math.max(p[0], q[0]), z0: Math.min(p[1], q[1]), z1: Math.max(p[1], q[1]) });
  });
}
const ixArea = (a, b) => Math.max(0, Math.min(a.x1, b.x1) - Math.max(a.x0, b.x0)) * Math.max(0, Math.min(a.z1, b.z1) - Math.max(a.z0, b.z0));
const ixSpan = (a0, a1, b0, b1) => Math.min(a1, b1) - Math.max(a0, b0);
const OUT = { N: [0, -1], S: [0, 1], W: [-1, 0], E: [1, 0] };
const OPP = { N: "S", S: "N", E: "W", W: "E" };
/* muchia unui dreptunghi: plan (coordonata fixă) și interval pe axa lungă */
function edge(rc, side) {
  if (side === "N") return { p: rc.z0, a: rc.x0, b: rc.x1, axis: "x" };
  if (side === "S") return { p: rc.z1, a: rc.x0, b: rc.x1, axis: "x" };
  if (side === "W") return { p: rc.x0, a: rc.z0, b: rc.z1, axis: "z" };
  return { p: rc.x1, a: rc.z0, b: rc.z1, axis: "z" };
}
/* vecinul de peste muchie (același etaj): { room, gap, a, b } al suprapunerii */
function neighbours(plan, room, side) {
  const rc = roomRect(room), e = edge(rc, side), o = OUT[side], res = [];
  for (const r2 of plan.rooms) {
    if (r2 === room || r2.floor !== room.floor) continue;
    const e2 = edge(roomRect(r2), OPP[side]);
    const gap = (e2.p - e.p) * (o[0] + o[1]);
    if (gap < 0 || gap > EXT + 1) continue;
    const a = Math.max(e.a, e2.a), b = Math.min(e.b, e2.b); if (b - a <= 0) continue;
    res.push({ room: r2, gap, a, b });
  }
  return res;
}
/* pereți derivați: dreptunghiuri {floor,x0,z0,x1,z1,t,kind} */
function deriveWalls(plan) {
  const out = [];
  const addBand = (floor, side, p, a, b, t, kind, room) => {
    const o = OUT[side];
    const horiz = side === "N" || side === "S"; const p2 = p + (o[0] + o[1]) * t;
    const lo = Math.min(p, p2), hi = Math.max(p, p2);
    out.push(horiz ? { floor, x0: a, x1: b, z0: lo, z1: hi, t, kind, room, side } : { floor, z0: a, z1: b, x0: lo, x1: hi, t, kind, room, side });
  };
  for (const r of plan.rooms) {
    const rc = roomRect(r);
    for (const side of SIDES) {
      const e = edge(rc, side), ns = neighbours(plan, r, side).sort((u, v) => u.a - v.a);
      let cur = e.a;
      const open = (r.open || []).includes(side);
      for (const n of ns) {
        if (n.a > cur) addBand(r.floor, side, e.p, cur, n.a, open ? 60 : EXT, open ? "rail" : "ext", r.id);
        if (r.id < n.room.id) addBand(r.floor, side, e.p, n.a, n.b, n.gap || INT, "int", r.id);
        cur = Math.max(cur, n.b);
      }
      if (cur < e.b) addBand(r.floor, side, e.p, cur, e.b, open ? 60 : EXT, open ? "rail" : "ext", r.id);
    }
  }
  /* colțurile exterioare: extinde banda cu grosimea ei dacă nu intră într-o cameră */
  const rects = plan.rooms.map(r => Object.assign({ floor: r.floor }, roomRect(r)));
  out.slice().forEach(w => {
    if (w.kind !== "ext") return;
    const ext = [];
    if (w.side === "N" || w.side === "S") { ext.push(Object.assign({}, w, { x0: w.x0 - w.t, x1: w.x0 }), Object.assign({}, w, { x0: w.x1, x1: w.x1 + w.t })); }
    else { ext.push(Object.assign({}, w, { z0: w.z0 - w.t, z1: w.z0 }), Object.assign({}, w, { z0: w.z1, z1: w.z1 + w.t })); }
    ext.forEach(q => { if (!rects.some(rc => rc.floor === q.floor && ixArea(rc, q) > 1) && !out.some(o => o.floor === q.floor && ixArea(o, q) > 1)) out.push(q); });
  });
  return out;
}
const roomById = (plan, id) => plan.rooms.find(r => r.id === id);
/* punctul de trecere al unei uși (centrul golului) */
function doorPoint(plan, d) {
  const a = roomById(plan, d.a), e = edge(roomRect(a), d.wall), o = OUT[d.wall];
  let gap = d.b ? (neighbours(plan, a, d.wall).find(n => n.room.id === d.b) || { gap: INT }).gap : EXT;
  const p = e.p + (o[0] + o[1]) * gap / 2;
  return d.wall === "N" || d.wall === "S" ? { x: d.c, z: p } : { x: p, z: d.c };
}
/* drumul prin camere (BFS) : [{room, via}] unde via = id ușă / "stair" */
function roomGraph(plan) {
  const g = {}; plan.rooms.forEach(r => g[r.id] = []);
  (plan.doors || []).forEach(d => { if (d.b && g[d.a] && g[d.b]) { g[d.a].push({ to: d.b, via: d.id }); g[d.b].push({ to: d.a, via: d.id }); } });
  (plan.stairs || []).forEach(s => { if (g[s.fromRoom] && g[s.toRoom]) { g[s.fromRoom].push({ to: s.toRoom, via: s.id }); g[s.toRoom].push({ to: s.fromRoom, via: s.id }); } });
  return g;
}
function roomPath(plan, from, to) {
  const g = roomGraph(plan), prev = { [from]: null }, q = [from];
  while (q.length) { const u = q.shift(); if (u === to) break; for (const e of (g[u] || [])) if (!(e.to in prev)) { prev[e.to] = { u, via: e.via }; q.push(e.to); } }
  if (!(to in prev)) return null;
  const path = []; let c = to; while (c) { path.unshift({ room: c, via: prev[c] ? prev[c].via : null }); c = prev[c] ? prev[c].u : null; }
  return path;
}
/* puncte de trecere între două camere: uși (centrul golului) și scara (jos / sosire) ; floor = etajul pe care se află punctul */
function waypoints(plan, from, to) {
  const path = roomPath(plan, from, to) || [], pts = [];
  for (let i = 1; i < path.length; i++) {
    const via = path[i].via, A = roomById(plan, path[i - 1].room), B = roomById(plan, path[i].room);
    const d = (plan.doors || []).find(x => x.id === via), st = (plan.stairs || []).find(x => x.id === via);
    if (d) { const p = doorPoint(plan, d); pts.push({ floor: A.floor, x: p.x, z: p.z, via, kind: "door" }); }
    else if (st) {
      if (A.floor === 0) { pts.push({ floor: 0, x: st.bottom.x, z: st.bottom.z, via, kind: "stair" }); pts.push({ floor: 1, x: st.arrival.x, z: st.arrival.z, via, kind: "stair" }); }
      else { pts.push({ floor: 1, x: st.arrival.x, z: st.arrival.z, via, kind: "stair" }); pts.push({ floor: 0, x: st.bottom.x, z: st.bottom.z, via, kind: "stair" }); }
    }
    void B;
  }
  return pts;
}
const roomCenter = r => { const rc = roomRect(r); return { x: (rc.x0 + rc.x1) / 2, z: (rc.z0 + rc.z1) / 2 }; };

/* ---------- validator ---------- */
function validate(plan, opts) {
  const errs = [], E = m => errs.push(m), o = opts || {};
  const spec = id => (o.specs && o.specs[id]) || loadSpec(id);
  const rooms = plan.rooms || [], ids = new Set(rooms.map(r => r.id));
  if (ids.size !== rooms.length) E("ids de cameră duplicate");
  /* 1 aliniere la specuri */
  for (const r of rooms) {
    if (!r.spec) continue;
    let s; try { s = spec(r.spec); } catch (e) { E(`${r.id}: spec lipsă ${r.spec}`); continue; }
    const D = specDims(s);
    if (r.w !== D.w || r.d !== D.d) E(`${r.id}: dimensiuni ${r.w}×${r.d} ≠ survey ${D.w}×${D.d}`);
    if (r.h !== D.h) E(`${r.id}: înălțime ${r.h} ≠ survey ${D.h}`);
    if (![0, 90, 180, 270].includes(r.rot)) E(`${r.id}: rot invalid`);
  }
  /* 2 suprapuneri și goluri */
  for (let i = 0; i < rooms.length; i++) for (let j = i + 1; j < rooms.length; j++) {
    const a = rooms[i], b = rooms[j]; if (a.floor !== b.floor) continue;
    const A = roomRect(a), B = roomRect(b);
    if (ixArea(A, B) > 0) E(`suprapunere ${a.id} / ${b.id}`);
    const ox = ixSpan(A.x0, A.x1, B.x0, B.x1), oz = ixSpan(A.z0, A.z1, B.z0, B.z1);
    if (ox > 0 && oz <= 0 && -oz < INT) E(`gol prea mic ${a.id}/${b.id}: ${-oz}`);
    if (oz > 0 && ox <= 0 && -ox < INT) E(`gol prea mic ${a.id}/${b.id}: ${-ox}`);
  }
  /* 3 pereți nu intră în camere */
  const walls = deriveWalls(plan);
  for (const w of walls) for (const r of rooms) if (r.floor === w.floor && ixArea(w, roomRect(r)) > 1) E(`perete ${w.kind} intră în ${r.id}`);
  /* 4 uși */
  const doorsOf = {}; rooms.forEach(r => doorsOf[r.id] = 0);
  const stairRect = (plan.stairs || []).map(s => ({ x0: s.x0, z0: s.z0, x1: s.x1, z1: s.z1 }));
  let entrances = 0;
  for (const d of (plan.doors || [])) {
    const a = roomById(plan, d.a), b = d.b ? roomById(plan, d.b) : null;
    if (!a) { E(`ușă ${d.id}: camera ${d.a} lipsește`); continue; }
    if (d.b && !b) { E(`ușă ${d.id}: camera ${d.b} lipsește`); continue; }
    if (b && a.floor !== b.floor) E(`ușă ${d.id}: etaje diferite`);
    if (!d.b) { entrances++; if (!d.entrance) E(`ușă ${d.id}: exterioară fără entrance`); }
    const std = !d.entrance; if (std && (d.w !== 900 || d.h !== 2100)) E(`ușă ${d.id}: ${d.w}×${d.h} ≠ 900×2100`);
    const e = edge(roomRect(a), d.wall), lo = d.c - d.w / 2, hi = d.c + d.w / 2;
    if (lo < e.a + INT || hi > e.b - INT) E(`ușă ${d.id}: iese din peretele ${a.id}.${d.wall}`);
    const ns = neighbours(plan, a, d.wall);
    if (b) {
      const n = ns.find(x => x.room === b);
      if (!n) E(`ușă ${d.id}: ${a.id}.${d.wall} nu atinge ${b.id}`);
      else { if (Math.abs(n.gap - INT) > 0.5) E(`ușă ${d.id}: gol ${n.gap} ≠ ${INT}`); if (lo < n.a + INT || hi > n.b - INT) E(`ușă ${d.id}: iese din peretele comun`); }
      doorsOf[b.id]++;
    } else if (ns.length && ns.some(n => ixSpan(lo, hi, n.a, n.b) > 0)) E(`ușă ${d.id}: exterioară dar peretele e comun`);
    doorsOf[a.id]++;
    /* zona de trecere: 300 mm în fiecare cameră, liberă de corpuri la nivelul uşii */
    const zone = (room, wall) => { const ee = edge(roomRect(room), wall), oo = OUT[wall], dep = 300;
      const p2 = ee.p - (oo[0] + oo[1]) * dep; const lo2 = Math.min(ee.p, p2), hi2 = Math.max(ee.p, p2);
      return wall === "N" || wall === "S" ? { x0: lo, x1: hi, z0: lo2, z1: hi2 } : { z0: lo, z1: hi, x0: lo2, x1: hi2 }; };
    const chk = (room, wall) => { if (!room.spec) return; const z = zone(room, wall);
      for (const ob of roomObstacles(room, spec(room.spec))) if (ob.y0 < d.h && ob.y1 > 0 && ixArea(z, ob) > 1) E(`ușă ${d.id}: ${ob.name} în zona de trecere din ${room.id}`);
      if (stairRect.some(s => ixArea(z, s) > 1)) E(`ușă ${d.id}: scara în zona de trecere din ${room.id}`); };
    chk(a, d.wall); if (b) chk(b, OPP[d.wall]);
  }
  if (entrances !== 1) E(`trebuie exact o ușă de intrare, sunt ${entrances}`);
  for (const r of rooms) if (!doorsOf[r.id]) E(`${r.id}: nicio ușă`);
  /* 5 ferestre */
  for (const w of (plan.windows || [])) {
    const r = roomById(plan, w.room); if (!r) { E(`fereastră ${w.id}: cameră lipsă`); continue; }
    const e = edge(roomRect(r), w.wall), lo = w.c - w.w / 2, hi = w.c + w.w / 2;
    if (lo < e.a + INT || hi > e.b - INT) E(`fereastră ${w.id}: iese din perete`);
    if (neighbours(plan, r, w.wall).some(n => ixSpan(lo, hi, n.a, n.b) > 0)) E(`fereastră ${w.id}: pe perete comun`);
    if ((plan.doors || []).some(d => d.a === r.id && d.wall === w.wall && ixSpan(lo, hi, d.c - d.w / 2, d.c + d.w / 2) > 0)) E(`fereastră ${w.id}: peste ușă`);
    if (r.spec) {
      const oo = OUT[w.wall], dep = 150, p2 = e.p - (oo[0] + oo[1]) * dep, l2 = Math.min(e.p, p2), h2 = Math.max(e.p, p2);
      const z = w.wall === "N" || w.wall === "S" ? { x0: lo, x1: hi, z0: l2, z1: h2 } : { z0: lo, z1: hi, x0: l2, x1: h2 };
      for (const ob of roomObstacles(r, spec(r.spec))) if (ob.y1 > w.sill && ob.y0 < w.sill + w.h && ixArea(z, ob) > 1) E(`fereastră ${w.id}: ${ob.name} în fața ei`);
    }
  }
  /* 6 graf */
  const g = roomGraph(plan), seen = new Set(), st = [rooms[0] && rooms[0].id];
  while (st.length) { const u = st.pop(); if (!u || seen.has(u)) continue; seen.add(u); (g[u] || []).forEach(e => st.push(e.to)); }
  rooms.forEach(r => { if (!seen.has(r.id)) E(`${r.id}: neconectată`); });
  const ent = (plan.doors || []).find(d => d.entrance);
  if (ent && !roomPath(plan, ent.a, "terrace")) E("nu există drum intrare → terasă");
  /* 7 episoade */
  const ORDER = [8, 1, 5, 4, 11, 6, 10, 2, 3, 7, 9, 12];
  const eps = plan.episodes || [];
  if (eps.length !== 12) E(`episoade: ${eps.length} ≠ 12`);
  eps.forEach((e, i) => { const r = roomById(plan, e.room); if (!r) E(`EP${i + 1}: cameră lipsă`); else if (r.set !== ORDER[i] || e.set !== ORDER[i]) E(`EP${i + 1}: set ${r.set} ≠ ${ORDER[i]}`); if (e.ep !== i + 1) E(`EP index ${e.ep}`); });
  if (eps.length && eps[eps.length - 1].room !== "terrace") E("terasa nu e ultima");
  /* 8 etajul sprijinit: fiecare punct al camerelor de sus e peste o cameră de jos (golurile de 100 mm incluse) */
  const gr = rooms.filter(r => r.floor === 0).map(r => { const c = roomRect(r); return { x0: c.x0 - INT, x1: c.x1 + INT, z0: c.z0 - INT, z1: c.z1 + INT }; });
  for (const r of rooms.filter(r => r.floor === 1)) { const c = roomRect(r);
    for (let x = c.x0 + 50; x < c.x1; x += 100) for (let z = c.z0 + 50; z < c.z1; z += 100) if (!gr.some(q => x >= q.x0 && x <= q.x1 && z >= q.z0 && z <= q.z1)) { E(`${r.id}: nesprijinită la (${x},${z})`); x = c.x1; break; } }
  /* 9 scări */
  for (const s of (plan.stairs || [])) {
    const A = roomById(plan, s.fromRoom), B = roomById(plan, s.toRoom);
    if (!A || !B) { E(`scară ${s.id}: camere lipsă`); continue; }
    if (A.floor !== 0 || B.floor !== 1) E(`scară ${s.id}: etaje greșite`);
    [A, B].forEach(r => { const c = roomRect(r); if (s.x0 < c.x0 || s.x1 > c.x1 || s.z0 < c.z0 || s.z1 > c.z1) E(`scară ${s.id}: în afara ${r.id}`); });
    if (Math.abs(s.risers * s.riser - plan.floorHeight) > 1) E(`scară ${s.id}: ${s.risers}×${s.riser} ≠ ${plan.floorHeight}`);
    if (s.riser < 150 || s.riser > 200 || s.tread < 250) E(`scară ${s.id}: pas nepotrivit`);
    if ((s.treads) * s.tread > Math.abs(s.z1 - s.z0) + 1) E(`scară ${s.id}: nu încape`);
  }
  /* 10 terasa: gol spre exterior */
  const T = roomById(plan, "terrace");
  if (T && !(T.open && T.open.includes("S")) ) E("terasa nu are gol spre exterior (open S)");
  return errs;
}
module.exports = { FLOOR_H, EXT, INT, SIDES, OUT, OPP, loadSpec, specDims, furnitureSide, footprint, roomRect, localToHouse, houseToLocal, wallFrames, bodiesLocal, roomObstacles,
  neighbours, edge, deriveWalls, doorPoint, roomGraph, roomPath, waypoints, roomCenter, roomById, ixArea, validate };
