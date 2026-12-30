/* Pune proiectul EP05 (exportat de ../ep05-under-stairs/export.cjs) în vid-lux/ și scrie scenele din aplicație (9:16, italiană) pentru scene-rec.cjs.   node gen.cjs <geo> <out.json> */
const fs = require("fs"), path = require("path"), ROOT = path.resolve(__dirname, "../../.."), [, , G, OUT] = process.argv;
fs.mkdirSync(path.join(ROOT, "vid-lux"), { recursive: true });
fs.writeFileSync(path.join(ROOT, "vid-lux", "scala.proj.json"), JSON.stringify(JSON.parse(fs.readFileSync(path.join(G, "stairs.json"))).project));
const s = (id, o) => ({ id, project: "scala", lang: "it", chips: false, ...o });
const ex = (y0, z) => [{ t: .05, cur: "#btnExplode", d: .4 }, { t: .5, click: "#btnExplode" }, { t: .5, cam: { yaw: y0 - .4, pitch: .17, zoom: z }, d: 1.5 },
  { t: 1.2, cur: "#btnNums3d", d: .4 }, { t: 1.65, click: "#btnNums3d" }, { t: 2, cam: { yaw: y0 - .6, pitch: .19, zoom: z + .06 }, d: 1 }];
fs.writeFileSync(OUT, JSON.stringify({ scenes: [
  s("a_room", { module: "*", dur: 2.75, yaw0: .5, pitch0: .1, zoom0: 1.65, tl: [{ t: 0, cam: { yaw: .12, pitch: .14, zoom: 2 }, d: 2.75 }] }),
  s("b_disp", { module: "M4 Dispensa", dur: 3, yaw0: -.15, pitch0: .12, zoom0: 1.15, tl: ex(-.15, 1.02) }),
  s("c_robot", { module: "M1 Robot", dur: 3, yaw0: -.15, pitch0: .14, zoom0: 1.1, tl: ex(-.15, .98) }),
  s("d_nest", { view: "nest", dur: 2.5, tl: [{ t: .7, scroll: { y: 560 }, d: .8 }, { t: 1.6, scroll: { y: 1150 }, d: .8 }] })
] }));
