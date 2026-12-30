/* Pune proiectul EP08, cele două module (exportat de ../ep08-five-cm/export.cjs) în vid-lux/ și scrie scenele din aplicație (9:16, italiană) pentru scene-rec.cjs.   node gen.cjs <geo> <out.json> */
const fs = require("fs"), path = require("path"), ROOT = path.resolve(__dirname, "../../.."), [, , G, OUT] = process.argv;
fs.mkdirSync(path.join(ROOT, "vid-lux"), { recursive: true });
fs.writeFileSync(path.join(ROOT, "vid-lux", "armadio.proj.json"), JSON.stringify(JSON.parse(fs.readFileSync(path.join(G, "diviso.json"))).project));
const s = (id, o) => ({ id, project: "armadio", lang: "it", chips: false, ...o });
const ex = (y0, z) => [{ t: .05, cur: "#btnExplode", d: .4 }, { t: .5, click: "#btnExplode" }, { t: .5, cam: { yaw: y0 - .4, pitch: .17, zoom: z }, d: 1.5 },
  { t: 1.2, cur: "#btnNums3d", d: .4 }, { t: 1.65, click: "#btnNums3d" }, { t: 2, cam: { yaw: y0 - .6, pitch: .19, zoom: z + .06 }, d: 1 }];
fs.writeFileSync(OUT, JSON.stringify({ scenes: [
  s("a_camera", { module: "*", dur: 1.8, yaw0: .3, pitch0: .12, zoom0: 2.0, tl: [{ t: 0, cam: { yaw: 0, pitch: .13, zoom: 2.25 }, d: 1.8 }] }),
  s("b_m1", { module: "M1 Appenderia", dur: 2.9, yaw0: -.15, pitch0: .12, zoom0: 1.15, tl: ex(-.15, .98) }),
  s("c_m2", { module: "M2 Ripiani", dur: 2.9, yaw0: -.15, pitch0: .12, zoom0: 1.15, tl: ex(-.15, .98) }),
  s("d_nest", { view: "nest", dur: 2.3, tl: [{ t: .7, scroll: { y: 560 }, d: .8 }, { t: 1.5, scroll: { y: 1100 }, d: .7 }] })
] }));
