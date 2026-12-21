/* Episod nou «Calma Materica» dintr-un șablon, într-o singură comandă:
 *   node social/house/render/new-episode.cjs <EPNN> --project <id-proiect> [--module "B01 Sideboard 1"] [--next "Next: the kitchen →"] [--hook "5.3 m. One continuous base."] [--parts 127]
 *                                           [--cam ex,ey,ez,tx,ty,tz,fov] [--cam9 ex,ey,ez,tx,ty,tz,fov] [--force]
 *   node social/house/render/new-episode.cjs --list <id-proiect>        (corpurile proiectului, pentru --module)
 * Scrie episodes/epNN.json + episodes/epNN.scenes.json din _template.*; apoi: episode-cut.cjs epNN.json --check, apoi --rec (vezi README.md).
 * <id-proiect> = vid-lux/<id>.proj.json (node social/lux/lux-build.cjs <id>). --module = corpul pentru explodat/numere, hardware și foaia A3 (implicit primul corp „standard” cu sertare, altfel primul standard).
 * --cam/--cam9 = camera din scena «render ↔ 3D ↔ listă» (mm, ca la social/lux/render-still.cjs); fără ele, camera e a livingului (retușează după un cadru de probă). */
const fs = require("fs"), path = require("path");
const ROOT = path.resolve(__dirname, "../../.."), EPD = path.join(__dirname, "episodes");
const argv = process.argv.slice(2), opt = (n, d) => { const i = argv.indexOf("--" + n); return i >= 0 ? argv[i + 1] : d; };
const loadProj = id => JSON.parse(fs.readFileSync(path.join(ROOT, "vid-lux", id + ".proj.json"), "utf8"));
if (argv[0] === "--list") {
  const p = loadProj(argv[1]); Object.entries(p.configs).forEach(([k, c]) => console.log(k.padEnd(28), c.type, `${c.L}×${c.H}×${c.P}`)); process.exit(0);
}
const EP = (argv[0] || "").toUpperCase(), project = opt("project", null);
if (!/^EP\d\d$/.test(EP) || !project) { console.error("Folosire: new-episode.cjs EP03 --project sufragerie-calma [--module \"…\"] [--next \"…\"]  |  --list <proiect>"); process.exit(1); }
const proj = loadProj(project), tag = EP.toLowerCase();
const cfgs = Object.entries(proj.configs).filter(([, c]) => c.type === "standard");
const mod = opt("module", (cfgs.find(([, c]) => /dr|sert|cass/i.test(JSON.stringify(c.drawers || c.fronts || "")) || c.drawers) || cfgs[0] || [])[0]);
if (!mod || !proj.configs[mod]) { console.error("Corp necunoscut. Corpurile:", Object.keys(proj.configs).join(" | ")); process.exit(1); }
const out = { ep: path.join(EPD, tag + ".json"), sc: path.join(EPD, tag + ".scenes.json") };
if ((fs.existsSync(out.ep) || fs.existsSync(out.sc)) && !argv.includes("--force")) { console.error(`${tag}.json există deja (folosește --force ca să-l rescrii)`); process.exit(1); }
const camOf = s => { if (!s) return null; const n = s.split(",").map(Number); return { eye: n.slice(0, 3), target: n.slice(3, 6), fov: n[6] }; };
const vals = { EP, TAG: tag, PROJECT: project, MODULE: mod, NEXT: opt("next", "Next episode →"), HOOK: opt("hook", "One room. One model."), PARTS: opt("parts", String(Object.keys(proj.pieces || {}).length || (proj.pieces || []).length || "100")) };
const fill = x => typeof x === "string" ? x.replace(/\{\{(\w+)\}\}/g, (_, k) => vals[k] ?? "") : Array.isArray(x) ? x.map(fill) : x && typeof x === "object" ? Object.fromEntries(Object.entries(x).filter(([k]) => k !== "_doc").map(([k, v]) => [k, fill(v)])) : x;
const ep = fill(JSON.parse(fs.readFileSync(path.join(EPD, "_template.json"), "utf8"))), sc = fill(JSON.parse(fs.readFileSync(path.join(EPD, "_template.scenes.json"), "utf8")));
const cmp = sc.scenes.find(s => s.id === "x_compare").compare;
if (opt("cam")) cmp.cam = camOf(opt("cam")); if (opt("cam9")) cmp.cam9 = camOf(opt("cam9"));
fs.writeFileSync(out.ep, JSON.stringify(ep, null, 1)); fs.writeFileSync(out.sc, JSON.stringify(sc, null, 1));
console.log(`scris ${path.relative(ROOT, out.ep)} și ${path.relative(ROOT, out.sc)} (proiect ${project}, corp «${mod}»).\nUrmează: pune clipurile Veo în vid-house/${tag}/ (${EP}_veo_A_wide.mp4, ${EP}_veo_C_detail.mp4), apoi\n  node social/house/render/episode-cut.cjs social/house/render/episodes/${tag}.json --check\n  node social/house/render/episode-cut.cjs social/house/render/episodes/${tag}.json --rec`);
