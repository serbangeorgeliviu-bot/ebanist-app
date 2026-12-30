/* Pune cele patru proiecte EP06 (exportate de ../ep06-six-modules/export.cjs) în vid-lux/ și scrie scenele din aplicație (9:16, italiană) pentru scene-rec.cjs.   node gen.cjs <geo> <out.json> */
const fs = require("fs"), path = require("path"), ROOT = path.resolve(__dirname, "../../.."), [, , G, OUT] = process.argv, K = ["libreria", "tv", "scrivania", "ingresso"];
fs.mkdirSync(path.join(ROOT, "vid-lux"), { recursive: true });
for (const k of K) fs.writeFileSync(path.join(ROOT, "vid-lux", "mod-" + k + ".proj.json"), JSON.stringify(JSON.parse(fs.readFileSync(path.join(G, k + ".json"))).project));
const s = (id, o) => ({ id, project: "mod-libreria", lang: "it", chips: false, ...o });
const ex = (y0, z) => [{ t: .05, cur: "#btnExplode", d: .4 }, { t: .5, click: "#btnExplode" }, { t: .5, cam: { yaw: y0 - .4, pitch: .17, zoom: z }, d: 1.5 },
  { t: 1.2, cur: "#btnNums3d", d: .4 }, { t: 1.65, click: "#btnNums3d" }, { t: 2, cam: { yaw: y0 - .6, pitch: .19, zoom: z + .06 }, d: 1 }];
fs.writeFileSync(OUT, JSON.stringify({ scenes: [
  ...K.map((k, i) => s("a_" + k, { project: "mod-" + k, module: "*", dur: 1.2, yaw0: .22 - .02 * i, pitch0: .12, zoom0: 1.9, tl: [{ t: 0, cam: { yaw: .1, pitch: .13, zoom: 2 }, d: 1.2 }] })),
  s("b_m5", { module: "M5", dur: 2.7, yaw0: -.15, pitch0: .16, zoom0: 1.1, tl: ex(-.15, 1) }),
  s("c_m1", { module: "M1", dur: 2.7, yaw0: -.15, pitch0: .12, zoom0: 1.15, tl: ex(-.15, 1.02) }),
  s("d_nest", { view: "nest", dur: 2.3, tl: [{ t: .7, scroll: { y: 560 }, d: .8 }, { t: 1.5, scroll: { y: 1100 }, d: .7 }] })
] }));
