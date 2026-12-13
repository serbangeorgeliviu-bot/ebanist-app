/* bench-nest.js — măsoară nesting-ul CNC (EBCncNest, D-214/D-216) pe loturi sintetice de corpuri, față de:
   (a) marginea inferioară teoretică (suma ariilor / aria utilă a panoului) și
   (b) ghilotina de ferăstrău din aplicație (EBNest, același set de piese).
   NU e o comparație cu OptiNest/bSolid (nu avem acces la ele). Loturile sunt generate cu un PRNG cu sămânță: același rezultat la fiecare rulare.
   Rulare: cd test && node bench-nest.js [--json] */
require("../app/ebanist-cncnest.js"); require("../app/ebanist-nest.js");
const N = globalThis.EBCncNest, G = globalThis.EBNest;
function rng(seed) { let s = seed >>> 0; return () => { s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const T = 18;
/* un corp: laterale, fund/tavan, rafturi, uși, fronturi de sertar; cote derivate simplu (ca ordin de mărime realist, nu ca motorul) */
function cabinet(r, kind, tag, out) {
  const pick = a => a[Math.floor(r() * a.length)];
  const W = pick([300, 400, 450, 500, 600, 600, 800, 900, 1000, 1200]);
  const H = kind === "base" ? 720 : kind === "wall" ? pick([360, 720, 900]) : kind === "tall" ? pick([2000, 2100, 2200]) : pick([2200, 2400]);
  const D = kind === "wall" ? 320 : kind === "tall" || kind === "ward" ? pick([560, 600]) : 560;
  const add = (n, L, Wd, grain) => out.push({ id: tag + n + out.length, name: tag + n, L: Math.round(L), W: Math.round(Wd), T, mat: "E1", grain: !!grain, ops: [] });
  add("lat", H, D, true); add("lat", H, D, true);
  add("fund", W - 2 * T, D); add("tav", W - 2 * T, D);
  const sh = kind === "base" ? pick([0, 1]) : Math.max(1, Math.round(H / 400) - 1);
  for (let i = 0; i < sh; i++) add("raft", W - 2 * T, D - 20);
  if (kind === "ward" && W >= 1000) add("div", H - 2 * T, D, true);
  const drawers = kind === "base" && r() < 0.4;
  if (drawers) { const n = pick([2, 3, 4]); for (let i = 0; i < n; i++) add("fr", W - 4, (H - 80) / n - 4, true); }
  else { const doors = W >= 800 ? 2 : 1; for (let i = 0; i < doors; i++) add("usa", H - 4, W / doors - 4, true); }
}
function lot(name, seed, recipe) { const r = rng(seed), parts = []; recipe.forEach(([k, n]) => { for (let i = 0; i < n; i++) cabinet(r, k, k[0] + i, parts); }); return { name, parts }; }
const LOTS = [
  lot("Bucătărie mică (6 corpuri)", 11, [["base", 4], ["wall", 2]]),
  lot("Bucătărie medie (14 corpuri)", 22, [["base", 7], ["wall", 5], ["tall", 2]]),
  lot("Bucătărie mare (24 corpuri)", 33, [["base", 12], ["wall", 8], ["tall", 4]]),
  lot("Dressing + dormitor (10 corpuri)", 44, [["ward", 6], ["base", 4]]),
  lot("Apartament complet (40 corpuri)", 55, [["base", 14], ["wall", 10], ["tall", 6], ["ward", 10]]),
];
const SL = 2800, SW = 2070;
function bench(L, opts) {
  const area = L.parts.reduce((s, p) => s + p.L * p.W, 0);
  const R = N.nest(L.parts, Object.assign({ sheetL: SL, sheetW: SW }, opts || {}));
  const used = R.sheets.reduce((s, x) => s + x.used, 0);
  const g = G.nest(L.parts.map(p => ({ lung: p.L, larg: p.W, pz: 1, grain: p.grain, id: p.id })), SL, SW, 4, null, null);
  const gUsed = g.panels.reduce((s, b) => s + b.used, 0);
  return { name: L.name, parts: L.parts.length, area_m2: +(area / 1e6).toFixed(2), lowerBound: Math.ceil(area / (SL * SW)),
    cnc: { sheets: R.sheets.length, util: +(100 * used / (R.sheets.length * SL * SW)).toFixed(1), unplaced: R.unplaced.length },
    saw: { sheets: g.panels.length, util: +(100 * gUsed / (g.panels.length * SL * SW)).toFixed(1), skipped: g.skipped.length } };
}
if (require.main === module) {
  const rows = LOTS.map(l => bench(l));
  if (process.argv.includes("--json")) console.log(JSON.stringify(rows, null, 1));
  else { console.log("lot".padEnd(36) + "piese  m²    min  CNC(panouri/util%)  ferăstrău(panouri/util%)");
    rows.forEach(r => console.log(r.name.padEnd(36) + String(r.parts).padEnd(7) + String(r.area_m2).padEnd(6) + String(r.lowerBound).padEnd(5) + (r.cnc.sheets + " / " + r.cnc.util).padEnd(20) + r.saw.sheets + " / " + r.saw.util));
    const t = k => rows.reduce((s, r) => s + r[k].sheets, 0); console.log("total panouri: CNC " + t("cnc") + ", ferăstrău " + t("saw") + ", minim teoretic " + rows.reduce((s, r) => s + r.lowerBound, 0)); }
}
module.exports = { LOTS, bench };
