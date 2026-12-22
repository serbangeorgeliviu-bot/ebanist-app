/* Plan 2D al vilei: parter + etaj, etichete EN, corpuri din specuri, uși/ferestre/scară și traseul vizitei (EP01 → EP12). */
"use strict";
const HP = require("./house-plan.cjs");
const S = 0.046, M = 60, TOPBAR = 70, PH = 520;
const TINT = ["#EAE4DA", "#E3DACB", "#DCD0BC", "#E7DFD0", "#D9CFBE", "#E1D8C8", "#DDD3C2", "#E6DECF", "#D8CDB9", "#E0D7C7", "#DBD1BF", "#E4DCCB"];
const esc = t => String(t).replace(/&/g, "&amp;").replace(/</g, "&lt;");
function renderSvg(plan) {
  const maxX = Math.max.apply(null, plan.walls.map(w => w.x1)) + 400;
  const zmin = plan.floors.map(f => Math.min.apply(null, plan.rooms.filter(r => r.floor === f.id).map(r => HP.roomRect(r).z0)) - 300);
  const zmax = plan.floors.map(f => Math.max.apply(null, plan.rooms.filter(r => r.floor === f.id).map(r => HP.roomRect(r).z1)) + 500);
  const top = [TOPBAR]; top.push(top[0] + 40 + Math.round((zmax[0] - zmin[0]) * S));
  const W = Math.round(maxX * S + 2 * M), H = top[1] + 40 + Math.round((zmax[1] - zmin[1]) * S) + 10;
  const X = (x, f) => (M + x * S).toFixed(1), Z = (z, f) => (top[f] + 40 + (z - zmin[f]) * S).toFixed(1);
  const o = [];
  o.push(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" font-family="Helvetica,Arial,sans-serif">`);
  o.push(`<rect width="${W}" height="${H}" fill="#F6F2EA"/>`);
  o.push(`<text x="${M}" y="34" font-size="22" fill="#2B2520" font-weight="700">Villa “Calma Materica” — floor plan</text>`);
  o.push(`<text x="${M}" y="54" font-size="12" fill="#6b5f52">mm-exact layout · rooms and sizes from the 12 furniture sets · red dashed line = tour route EP01 → EP12 · living room (Set 1) is provisional</text>`);
  const route = []; // nodos: {floor,x,z}
  plan.episodes.forEach((e, i) => { const r = HP.roomById(plan, e.room), c = HP.roomCenter(r); if (i) HP.waypoints(plan, plan.episodes[i - 1].room, e.room).forEach(p => route.push(p)); route.push({ floor: r.floor, x: c.x, z: c.z, ep: e.ep }); });
  for (const f of plan.floors) {
    const fl = f.id;
    o.push(`<text x="${M}" y="${top[fl] + 24}" font-size="15" fill="#4B382A" font-weight="700">${esc(f.name.toUpperCase())}</text>`);
    plan.rooms.filter(r => r.floor === fl).forEach((r, i) => { const c = HP.roomRect(r);
      o.push(`<rect x="${X(c.x0)}" y="${Z(c.z0, fl)}" width="${((c.x1 - c.x0) * S).toFixed(1)}" height="${((c.z1 - c.z0) * S).toFixed(1)}" fill="${r.set ? TINT[(r.set - 1) % 12] : "#EFEAE0"}"/>`);
      if (r.spec) HP.roomObstacles(r).forEach(b => o.push(`<rect x="${X(b.x0)}" y="${Z(b.z0, fl)}" width="${((b.x1 - b.x0) * S).toFixed(1)}" height="${((b.z1 - b.z0) * S).toFixed(1)}" fill="#C9B79C" fill-opacity="${b.y0 > 300 ? .45 : .85}" stroke="#7A634E" stroke-width=".4"/>`));
    });
    plan.walls.filter(w => w.floor === fl).forEach(w => o.push(`<rect x="${X(w.x0)}" y="${Z(w.z0, fl)}" width="${((w.x1 - w.x0) * S).toFixed(1)}" height="${((w.z1 - w.z0) * S).toFixed(1)}" fill="${w.kind === "rail" ? "#9a8f80" : "#2B2520"}"/>`));
    /* uși: gol alb în perete + canatul */
    plan.doors.filter(d => HP.roomById(plan, d.a).floor === fl).forEach(d => {
      const a = HP.roomById(plan, d.a), e = HP.edge(HP.roomRect(a), d.wall), vert = d.wall === "E" || d.wall === "W", t = 230, lo = d.c - d.w / 2;
      const px = vert ? e.p - (d.wall === "E" ? 60 : 140) : lo, pz = vert ? lo : e.p - (d.wall === "S" ? 60 : 140);
      o.push(`<rect x="${X(px)}" y="${Z(pz, fl)}" width="${((vert ? t : d.w) * S).toFixed(1)}" height="${((vert ? d.w : t) * S).toFixed(1)}" fill="${d.entrance ? "#c0392b" : "#F6F2EA"}" fill-opacity="${d.entrance ? .85 : 1}"/>`);
      const out = HP.OUT[d.wall], inn = [-out[0], -out[1]], hx = vert ? e.p : lo, hz = vert ? lo : e.p, ex = hx + inn[0] * d.w, ez = hz + inn[1] * d.w;
      o.push(`<line x1="${X(hx)}" y1="${Z(hz, fl)}" x2="${X(ex)}" y2="${Z(ez, fl)}" stroke="#7A634E" stroke-width="1"/>`);
    });
    plan.windows.filter(w => HP.roomById(plan, w.room).floor === fl).forEach(w => {
      const r = HP.roomById(plan, w.room), e = HP.edge(HP.roomRect(r), w.wall), vert = w.wall === "E" || w.wall === "W", lo = w.c - w.w / 2, t = 200;
      const px = vert ? (w.wall === "E" ? e.p : e.p - t) : lo, pz = vert ? lo : (w.wall === "S" ? e.p : e.p - t);
      o.push(`<rect x="${X(px)}" y="${Z(pz, fl)}" width="${((vert ? t : w.w) * S).toFixed(1)}" height="${((vert ? w.w : t) * S).toFixed(1)}" fill="#9CC3DE" stroke="#4a7ba0" stroke-width=".6"/>`);
    });
    plan.stairs.forEach(s => { const n = 15, horiz = s.dir === "S" || s.dir === "N";
      o.push(`<rect x="${X(s.x0)}" y="${Z(s.z0, fl)}" width="${((s.x1 - s.x0) * S).toFixed(1)}" height="${((s.z1 - s.z0) * S).toFixed(1)}" fill="${fl ? "none" : "#EFE9DD"}" stroke="#7A634E" stroke-width=".8" ${fl ? 'stroke-dasharray="4 3"' : ""}/>`);
      if (!fl) for (let i = 1; i < n; i++) { const z = s.z0 + (s.z1 - s.z0) * i / n; o.push(`<line x1="${X(s.x0)}" y1="${Z(z, fl)}" x2="${X(s.x1)}" y2="${Z(z, fl)}" stroke="#7A634E" stroke-width=".5"/>`); }
      else o.push(`<line x1="${X(s.x0)}" y1="${Z(s.z0, fl)}" x2="${X(s.x1)}" y2="${Z(s.z1, fl)}" stroke="#7A634E" stroke-width=".5"/><line x1="${X(s.x1)}" y1="${Z(s.z0, fl)}" x2="${X(s.x0)}" y2="${Z(s.z1, fl)}" stroke="#7A634E" stroke-width=".5"/>`);
      o.push(`<text x="${X((s.x0 + s.x1) / 2)}" y="${Z(s.z1 + 330, fl)}" text-anchor="middle" font-size="9" fill="#7A634E">${fl ? "void · stair down" : "stair up ↓"}</text>`);
      void horiz; });
    /* etichete */
    plan.rooms.filter(r => r.floor === fl).forEach(r => { const c = HP.roomRect(r), cx = (c.x0 + c.x1) / 2, cz = (c.z0 + c.z1) / 2, ep = plan.episodes.find(e => e.room === r.id);
      const ty = (z) => Z(z, fl);
      const lbl = (r.set ? `SET ${r.set}` : "circulation") + (r.provisional ? " · provisional" : "");
      if (r.id === "stair_g" || r.id === "stair_u") { o.push(`<text x="${X(c.x0 + 100)}" y="${ty(c.z0 + 520)}" font-size="10" font-weight="700" fill="#2B2520">${esc(r.name)}</text>`); return; }
      o.push(`<text x="${X(cx)}" y="${ty(cz - 620)}" text-anchor="middle" font-size="11" font-weight="700" fill="#2B2520">${esc(r.name)}</text>`);
      o.push(`<text x="${X(cx)}" y="${ty(cz - 420)}" text-anchor="middle" font-size="9" fill="#4B382A">${esc(lbl)} · ${(r.w / 1000).toFixed(1)}×${(r.d / 1000).toFixed(1)} m</text>`);
    });
    /* traseu */
    let seg = [];
    const flush = () => { if (seg.length > 1) o.push(`<polyline points="${seg.map(p => X(p.x) + "," + Z(p.z, fl)).join(" ")}" fill="none" stroke="#c0392b" stroke-width="1.8" stroke-dasharray="6 4" stroke-linejoin="round"/>`); seg = []; };
    route.forEach(p => { if (p.floor === fl) seg.push(p); else flush(); }); flush();
    route.filter(p => p.floor === fl && p.ep).forEach(p => o.push(`<circle cx="${X(p.x)}" cy="${Z(p.z, fl)}" r="9" fill="#c0392b"/><text x="${X(p.x)}" y="${(+Z(p.z, fl) + 3.5).toFixed(1)}" text-anchor="middle" font-size="9" fill="#fff" font-weight="700">${p.ep}</text>`));
    if (!fl) { const d = plan.doors.find(x => x.entrance), a = HP.roomById(plan, d.a), e = HP.edge(HP.roomRect(a), d.wall);
      o.push(`<text x="${X(d.c)}" y="${Z(e.p - 330, fl)}" text-anchor="middle" font-size="10" fill="#c0392b" font-weight="700">▼ ENTRANCE</text>`); }
  }
  o.push("</svg>");
  return o.join("\n") + "\n";
}
module.exports = { renderSvg };
