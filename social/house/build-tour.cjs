/* Traseul vizitei + scenariile: citește house-plan.json, episodes-data.cjs, episodes-app.cjs și scrie
 *   social/house/tour-path.json   (taste de cameră per episod, inserturi de aplicație, callout-uri cu timpi, tranziții ușă→ușă)
 *   social/house/episodes/EP01…EP12.md
 *   node social/house/build-tour.cjs
 * Camera: coordonate de casă (mm; X est, Y sus, Z sud). Ochiul stă în cameră (≥250 mm de pereți) sau în gol de ușă, în afara corpurilor; ținta e pe corpul din spec. */
"use strict";
const fs = require("fs"), path = require("path");
const HP = require("./house-plan.cjs");
const PLAN = JSON.parse(fs.readFileSync(path.join(__dirname, "house-plan.json"), "utf8"));
const DATA = require("./episodes-data.cjs"), APP = require("./episodes-app.cjs");
const EYE = 1550, MARGIN = 250, T_HOOK = 2, T_ENTER = 4, T_PAN = 7, T_DET = 7, T_APP = 5, T_EXIT = 4, T_CARD = 5;
const r1 = v => Math.round(v), v3 = a => a.map(r1);
const unit = v => { const l = Math.hypot(v[0], v[1]) || 1; return [v[0] / l, v[1] / l]; };
const rotv = (v, deg) => { const a = deg * Math.PI / 180, c = Math.cos(a), s = Math.sin(a); return [v[0] * c - v[1] * s, v[0] * s + v[1] * c]; };

const cache = {};
const ctx = room => cache[room.id] || (cache[room.id] = { room, rc: HP.roomRect(room), obs: HP.roomObstacles(room), spec: room.spec ? HP.loadSpec(room.spec) : null });
const stairRects = PLAN.stairs;

/* punctul (x,z, y absolut) e utilizabil ca ochi: în camera `room` cu margine, în afara corpurilor (y relativ la podeaua etajului) */
function eyeOk(room, x, z, yAbs, margin, strict) {
  const c = ctx(room), rc = c.rc, m = margin == null ? MARGIN : margin;
  if (x < rc.x0 + m || x > rc.x1 - m || z < rc.z0 + m || z > rc.z1 - m) return false;
  const y = yAbs - room.floor * PLAN.floorHeight;
  for (const o of c.obs) if (x > o.x0 - 150 && x < o.x1 + 150 && z > o.z0 - 150 && z < o.z1 + 150 && y > o.y0 - 100 && y < o.y1 + 100) return false;
  if (strict !== false) for (const s of stairRects) if (x > s.x0 - 100 && x < s.x1 + 100 && z > s.z0 - 100 && z < s.z1 + 100) return false;
  return true;
}
/* linia de vedere ochi → țintă nu trece prin alt corp (în afară de cel țintit) */
function sightOk(room, eye, tgt, skipName) {
  const c = ctx(room), floorY = room.floor * PLAN.floorHeight, n = 40;
  for (let i = 1; i < n; i++) { const t = i / n, x = eye[0] + (tgt[0] - eye[0]) * t, y = eye[1] + (tgt[1] - eye[1]) * t - floorY, z = eye[2] + (tgt[2] - eye[2]) * t;
    for (const o of c.obs) if (o.name !== skipName && !(tgt[0] > o.x0 - 250 && tgt[0] < o.x1 + 250 && tgt[2] > o.z0 - 250 && tgt[2] < o.z1 + 250) && x > o.x0 && x < o.x1 && z > o.z0 && z < o.z1 && y > o.y0 && y < o.y1) return false; }
  return true;
}
const bodyOf = (room, name) => { const b = HP.bodiesLocal(ctx(room).spec).find(b => b.name === name); if (!b) throw new Error(`${room.id}: corp „${name}” nu există în spec`); return b; };
/* ținta pe fața frontală a corpului (coordonate casă) + direcția de privire preferată (spre interiorul camerei) */
function bodyTarget(room, name, fx, yAbsRel) {
  const b = bodyOf(room, name), spec = ctx(room).spec, fr = HP.wallFrames(spec.survey.walls).find(f => f.id === b.wall);
  const lx = fr.a.x + fr.d.x * (b.from + b.L * fx) + fr.n.x * (b.off + b.P), lz = fr.a.y + fr.d.y * (b.from + b.L * fx) + fr.n.y * (b.off + b.P);
  const h = HP.localToHouse(room, lx, lz), o = HP.localToHouse(room, 0, 0), n = HP.localToHouse(room, fr.n.x, fr.n.y);
  const y = yAbsRel != null ? yAbsRel : Math.max(500, Math.min(1800, (b.y0 + b.y1) / 2));
  return { p: [h[0], y + room.floor * PLAN.floorHeight, h[1]], pref: unit([n[0] - o[0], n[1] - o[1]]), body: b };
}
const localPt = (room, lx, lz, y) => { const h = HP.localToHouse(room, lx, lz); return [h[0], y + room.floor * PLAN.floorHeight, h[1]]; };
function findEye(room, tgt, pref, dist, ey, skip) {
  const angles = [0, 12, -12, 25, -25, 40, -40, 55, -55, 75, -75, 100, -100];
  const dists = [dist, dist + 250, dist - 250, dist + 500, dist - 500, dist + 800, dist - 750, dist + 1100].filter(d => d >= 900);
  for (const d of dists) for (const a of angles) { const v = rotv(pref, a), x = tgt[0] + v[0] * d, z = tgt[2] + v[1] * d;
    if (eyeOk(room, x, z, ey) && sightOk(room, [x, ey, z], tgt, skip)) return [x, ey, z]; }
  throw new Error(`${room.id}: nu găsesc ochi pentru ținta ${tgt.map(r1)} (dist ${dist})`);
}
const pathInto = (prev, room) => HP.roomPath(PLAN, prev, room);
function doorBetween(idx) { return PLAN.doors.find(d => d.id === idx); }
/* ușa de intrare în camera episodului și ușa de ieșire spre următorul */
function entryInfo(i) {
  const room = HP.roomById(PLAN, PLAN.episodes[i].room);
  let door, inward;
  if (i === 0) door = PLAN.doors.find(d => d.entrance);
  else { const p = pathInto(PLAN.episodes[i - 1].room, room.id), via = p[p.length - 1].via; door = doorBetween(via); }
  return { room, door };
}
const doorSide = (door, room) => door.a === room.id ? door.wall : HP.OPP[door.wall]; // peretele camerei pe care e ușa
function inwardFrom(door, room) { const w = doorSide(door, room), o = HP.OUT[w]; return [-o[0], -o[1]]; }
function doorPt(door) { return HP.doorPoint(PLAN, door); }

function buildEpisode(i) {
  const d = DATA[i], ep = PLAN.episodes[i], room = HP.roomById(PLAN, ep.room), fl = room.floor, FY = fl * PLAN.floorHeight, id = "EP" + String(ep.ep).padStart(2, "0");
  if (d.room !== room.id) throw new Error("ordine episoade");
  const keys = []; let n = 0; const K = (t, eye, target, fov, kind, extra) => { keys.push(Object.assign({ id: `${id}-K${String(++n).padStart(2, "0")}`, t: +t.toFixed(2), eye: v3(eye), target: v3(target), fov, kind }, extra || {})); return keys[keys.length - 1]; };
  /* intrare */
  const en = entryInfo(i), dp = doorPt(en.door), inw = inwardFrom(en.door, room);
  let enterEye = null;
  for (const k of [550, 700, 850, 1000, 1200]) { const x = dp.x + inw[0] * k, z = dp.z + inw[1] * k; if (eyeOk(room, x, z, FY + 1600, 250, false)) { enterEye = [x, FY + 1600, z]; break; } }
  if (!enterEye) throw new Error(id + ": ochi de intrare");
  const rcn = HP.roomCenter(room), center = [rcn.x, FY + 1300, rcn.z];
  /* poziția de stat: pe linia intrare → centru */
  let stand = null;
  for (const f of [0.55, 0.45, 0.65, 0.35, 0.75, 0.25, 0.85]) { const x = enterEye[0] + (rcn.x - enterEye[0]) * f, z = enterEye[2] + (rcn.z - enterEye[2]) * f; if (eyeOk(room, x, z, FY + EYE, 350)) { stand = [x, FY + EYE, z]; break; } }
  if (!stand) throw new Error(id + ": poziție de stat");
  const hook = localPt(room, d.hook.target.lx, d.hook.target.lz, d.hook.target.y);
  let hookEye = stand;
  /* hook: din poziția de stat, privind ținta eroică; dacă linia e blocată, caută alt ochi */
  if (!sightOk(room, stand, hook, null)) hookEye = findEye(room, hook, unit([stand[0] - hook[0], stand[2] - hook[2]]), Math.hypot(stand[0] - hook[0], stand[2] - hook[2]), FY + EYE, null);
  const push = [hookEye[0] + (hook[0] - hookEye[0]) * 0.08, hookEye[1], hookEye[2] + (hook[2] - hookEye[2]) * 0.08];
  const ev = []; // evenimente pentru tabel
  K(0, hookEye, hook, 58, "hook", { callout: d.hook.callout });
  K(T_HOOK - 0.05, eyeOk(room, push[0], push[2], push[1], 300) ? push : hookEye, hook, 52, "hook");
  ev.push({ t0: 0, t1: T_HOOK, kind: "hook", key: keys[0].id, text: d.hook.callout, vo: d.hook.vo, sfx: "music starts: " + d.music.split(";")[0] });
  K(T_HOOK, enterEye, center, 62, "enter", { cut: true, callout: d.enter.callout });
  ev.push({ t0: T_HOOK, t1: T_HOOK + T_ENTER, kind: "enter", key: keys[2].id, text: d.enter.callout, vo: d.enter.vo, sfx: "door / threshold, room tone: " + d.ambience.split(",")[0] });
  let t = T_HOOK + T_ENTER;
  d.pan.forEach((p, k) => { const tg = localPt(room, p.lx, p.lz, p.y), kk = K(t + k * 2.5 + (k ? 0 : 0), stand, tg, 55, "pan", p.callout ? { callout: p.callout } : {});
    ev.push({ t0: t + (k ? k * 2.5 - 0.0 : 0), t1: t + (k + 1) * 2.5 + (k === d.pan.length - 1 ? 0 : 0), kind: "pan", key: kk.id, text: p.callout || "", vo: p.vo || "", sfx: k === 0 ? "slow camera move, soft pad swell" : "" }); });
  t += d.pan.length * 2.5;
  const apps = (APP[ep.ep] || []).slice(), inserts = [];
  d.details.forEach((dt, k) => {
    const fx = dt.fx == null ? 0.5 : dt.fx, tg = bodyTarget(room, dt.body, fx, dt.y);
    const ey = FY + (tg.p[1] - FY < 900 ? 1350 : 1550), eye = findEye(room, tg.p, tg.pref, dt.dist || 2000, ey, dt.body);
    const k1 = K(t + 3, eye, tg.p, dt.fov || 44, "detail", { body: dt.body, callout: dt.callout }), tgt2 = [tg.p[0] + (eye[0] - tg.p[0]) * 0 , tg.p[1], tg.p[2]];
    const eye2 = [eye[0] + (tg.p[0] - eye[0]) * 0.06, eye[1], eye[2] + (tg.p[2] - eye[2]) * 0.06];
    K(t + T_DET, eyeOk(room, eye2[0], eye2[2], eye2[1], 250) ? eye2 : eye, tgt2, Math.max(28, (dt.fov || 44) - 3), "detail-hold", { body: dt.body });
    ev.push({ t0: t, t1: t + T_DET, kind: "detail", key: k1.id, body: dt.body, text: dt.callout, vo: dt.vo, sfx: dt.sfx, fact: dt.fact });
    t += T_DET;
    apps.filter(a => a.after === k).forEach(a => { inserts.push({ t0: +t.toFixed(2), t1: +(t + T_APP).toFixed(2), scene: a.kind, callout: a.callout, show: a.show, gap: a.gap });
      ev.push({ t0: t, t1: t + T_APP, kind: "app", key: null, text: a.callout, vo: a.vo || "", sfx: "UI taps, soft click per control", scene: a.kind, show: a.show }); t += T_APP; });
  });
  /* ieșire */
  const nextRoom = i < 11 ? PLAN.episodes[i + 1].room : null;
  let exitEye, exitTgt;
  const lastKey = keys[keys.length - 1];
  if (nextRoom) {
    const p = HP.roomPath(PLAN, room.id, nextRoom), via = p[1].via, xd = doorBetween(via);
    if (xd) { const xp = doorPt(xd), w = doorSide(xd, room), o = HP.OUT[w]; exitTgt = [xp.x, FY + 1300, xp.z];
      for (const k of [1100, 1400, 1800, 900]) { const x = xp.x - o[0] * k, z = xp.z - o[1] * k; if (eyeOk(room, x, z, FY + EYE, 250, false) && sightOk(room, [x, FY + EYE, z], exitTgt, null)) { exitEye = [x, FY + EYE, z]; break; } } }
    else { const st = PLAN.stairs.find(s => s.id === via); exitTgt = [st.bottom.x, FY + 1300, st.bottom.z]; }
  } else { const T = room; const rc = HP.roomRect(T); exitTgt = [(rc.x0 + rc.x1) / 2, FY + 1200, rc.z1 + 1500]; }
  if (!exitEye) exitEye = stand.slice();
  K(t + T_EXIT - 0.3, exitEye, exitTgt, i === 11 ? 70 : 58, "exit", { callout: d.outro.callout });
  ev.push({ t0: t, t1: t + T_EXIT, kind: "exit", key: keys[keys.length - 1].id, text: d.outro.callout, vo: d.outro.vo, sfx: "music resolves; low whoosh into the next room" });
  t += T_EXIT;
  ev.push({ t0: t, t1: t + T_CARD, kind: "endcard", key: null, text: END_TEXT, vo: "", sfx: "music tail, held chord; end-card sting (soft click)" });
  const duration = +(t + T_CARD).toFixed(1);
  void lastKey;
  return { id, ep: ep.ep, room: room.id, set: room.set, title: d.title, floor: fl, provisional: !!d.provisional, duration, keys, inserts, events: ev.map(e => Object.assign({}, e, { t0: +e.t0.toFixed(2), t1: +e.t1.toFixed(2) })), enterEye: v3(enterEye), exitEye: v3(exitEye), stand: v3(stand) };
}
const END_TEXT = "Ebanist · Google Play · ebanist.com";

/* tranziții ușă → ușă între episoade */
function buildTransitions(eps) {
  const out = [];
  for (let i = 0; i < 11; i++) {
    const a = eps[i], b = eps[i + 1], wp = HP.waypoints(PLAN, a.room, b.room), keys = []; let t = 0;
    const push = (eye, tgt, fov) => { keys.push({ t: +t.toFixed(2), eye: v3(eye), target: v3(tgt), fov }); t += 1.5; };
    const pts = wp.map(p => [p.x, p.floor * PLAN.floorHeight + 1600, p.z, p]);
    const endEye = b.enterEye;
    const seq = pts.map(p => p.slice(0, 3)).concat([endEye]);
    push(a.exitEye, seq[0].map((v, k) => k === 1 ? 1400 + 0 : v), 58);
    pts.forEach((p, k) => {
      const nxt = seq[k + 1], tg = [nxt[0], nxt[1] - 200 > 0 ? nxt[1] - 200 : nxt[1], nxt[2]];
      if (p[3].kind === "stair" && p[3].floor === 1 && k > 0 && pts[k - 1][3].kind === "stair" && pts[k - 1][3].floor === 0) { const st = PLAN.stairs[0]; push([st.bottom.x, 3200 + 0, (st.bottom.z + st.arrival.z) / 2 + 800], [st.arrival.x, 3200 + 1700, st.arrival.z], 60); }
      push(p.slice(0, 3), tg, 60);
    });
    push(endEye, b.keys[2].target, 62);
    out.push({ from: a.id, to: b.id, duration: +(t - 1.5).toFixed(2), via: wp.map(p => p.via), keys });
  }
  return out;
}

/* ---------- scrierea ---------- */
const eps = PLAN.episodes.map((_, i) => buildEpisode(i));
const transitions = buildTransitions(eps);
const tour = { name: "Calma Materica — The Villa Tour", units: "mm", axes: PLAN.axes, floorHeight: PLAN.floorHeight, eyeHeight: EYE,
  note: "Keys: {t seconds from episode start, eye, target, fov (vertical, degrees)}. kind=hook|enter|pan|detail|detail-hold|exit; cut:true = jump cut (no interpolation). Inserts are app-scene windows where the house camera holds. The end card follows the last event.",
  endCard: { text: END_TEXT, seconds: T_CARD, logo: "app/icons/ebanist-mark.svg", googlePlay: "https://play.google.com/store/apps/details?id=com.domusrenov.ebanist", site: "https://ebanist.com", packageId: "com.domusrenov.ebanist" },
  episodes: eps.map(e => ({ id: e.id, ep: e.ep, room: e.room, set: e.set, title: e.title, floor: e.floor, provisional: e.provisional, duration: e.duration, keys: e.keys, inserts: e.inserts, events: e.events })),
  transitions };
fs.writeFileSync(path.join(__dirname, "tour-path.json"), JSON.stringify(tour, null, 1) + "\n");

const mm = s => { const m = Math.floor(s / 60), x = Math.floor(s % 60); return String(m).padStart(2, "0") + ":" + String(x).padStart(2, "0"); };
const GAP_COMMON = ["The walk-through camera and the multi-room villa scene are NOT in the Ebanist app yet: the house frames are rendered from the tour pipeline (`social/house`, walk camera on branch feat-walk). Do not show them as an app feature.",
  "Sound, music and callouts are post-production; they are not an app feature."];
eps.forEach((e, i) => {
  const d = DATA[i], rows = e.events;
  const L = [];
  L.push(`# ${e.id} — ${d.title} (Set ${d.set}) · ${Math.round(e.duration)} s`);
  L.push("");
  if (d.provisional) L.push("> **PROVISIONAL SET.** Set 1 (living room) was rebuilt from three hero images because `Set01_fisa.md` is missing. Label the clip as a draft and redo it when the datasheet arrives.\n");
  L.push(`- Room: \`${e.room}\` (${PLAN.floors[e.floor].name}) · spec \`social/lux/specs/${d.spec}.cjs\``);
  L.push(`- Formats: 9:16 (social) and 16:9 (YouTube) · no voice required: **on-screen text + music/sound design carry the episode**`);
  L.push(`- Camera keys: \`social/house/tour-path.json\` → \`${e.id}\` (keys ${e.keys[0].id} … ${e.keys[e.keys.length - 1].id}); transition to the next room: \`${i < 11 ? e.id + " → EP" + String(i + 2).padStart(2, "0") : "none (last episode)"}\``);
  L.push(`- Structure: hook (2 s) → entry → pan → house detail shots alternating with Ebanist app scenes → exit → **end card (always)**`);
  L.push("");
  L.push("## Hook (first 2 seconds)");
  L.push(`Camera ${e.keys[0].id}: hero view of the room. On screen: **“${d.hook.callout}”**`);
  L.push("");
  L.push("## Shot list and on-screen text (primary deliverable)");
  L.push("");
  L.push("| Time | Source | Camera key | On-screen text (max 6 words) | Sound |");
  L.push("|---|---|---|---|---|");
  rows.forEach(r => {
    const src = r.kind === "app" ? `**Ebanist app** · ${r.scene}: ${r.show}` : r.kind === "endcard" ? "**End card**" : `House 3D · ${r.kind}${r.body ? " · " + r.body : ""}`;
    L.push(`| ${mm(r.t0)}–${mm(r.t1)} | ${src} | ${r.key || "—"} | ${r.text ? "“" + r.text + "”" : "—"} | ${r.sfx || ""} |`);
  });
  L.push("");
  L.push("## End card (every episode, last 5 s)");
  L.push("- Ebanist logo (`app/icons/ebanist-mark.svg`) on Warm Off-White #EAE4DA");
  L.push("- Line: **" + d.outro.cta + "**");
  L.push("- Google Play badge → https://play.google.com/store/apps/details?id=com.domusrenov.ebanist");
  L.push("- Site: ebanist.com (https://ebanist.com)");
  L.push("- Next-episode teaser: " + d.outro.callout);
  L.push("");
  L.push("## Sound design and music (no voice)");
  L.push("- **Music:** " + d.music);
  L.push("- **Ambience:** " + d.ambience);
  L.push("- **Per-shot cues:** see the Sound column; keep cues under −18 LUFS relative to the music, one cue per shot at most.");
  L.push("- **Mix:** music bed −20 LUFS under cues, ducks 3 dB on each callout; end-card sting on the logo.");
  L.push("");
  L.push("## Optional voiceover (English; may be omitted or shortened)");
  L.push("Synchronised with the same rows. If used, keep only the lines you need; the video must work without it.");
  L.push("");
  rows.filter(r => r.vo).forEach(r => L.push(`- ${mm(r.t0)}–${mm(r.t1)} · ${r.key || "app scene"}: ${r.vo}`));
  L.push("");
  L.push("## Facts used (all from the spec)");
  rows.filter(r => r.fact).forEach(r => L.push(`- ${r.body}: ${r.fact}`));
  L.push("");
  L.push("## Gaps in app (do not show; do not claim)");
  GAP_COMMON.forEach(g => L.push("- " + g));
  (APP[e.ep] || []).filter(a => a.gap).forEach(a => L.push(`- ${a.callout}: ${a.gap}`));
  d.notModelled.forEach(g => L.push(`- Not in the Ebanist model (design brief only): ${g}.`));
  L.push("");
  L.push("## Notes");
  L.push("- AI: if any frame is later restyled with an AI step, say so in the post (series rule). The frames above come straight from the app.");
  L.push("- Do not publish without Liviu's OK on the final cut.");
  L.push("");
  fs.writeFileSync(path.join(__dirname, "episodes", e.id + ".md"), L.join("\n"));
});
console.log("ok:", eps.map(e => e.id + ":" + Math.round(e.duration) + "s/" + e.keys.length + "k").join(" "));
