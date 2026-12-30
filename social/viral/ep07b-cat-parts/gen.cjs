/* Pune proiectul EP07 (exportat de ../ep07-cat-house/export.cjs) în vid-lux/ și scrie scenele din aplicație (9:16, italiană) pentru scene-rec.cjs.   node gen.cjs <geo> <out.json> */
const fs = require("fs"), path = require("path"), ROOT = path.resolve(__dirname, "../../.."), [, , G, OUT] = process.argv;
fs.mkdirSync(path.join(ROOT, "vid-lux"), { recursive: true });
fs.writeFileSync(path.join(ROOT, "vid-lux", "gatto.proj.json"), JSON.stringify(JSON.parse(fs.readFileSync(path.join(G, "gatto.json"))).project));
const s = (id, o) => ({ id, project: "gatto", lang: "it", chips: false, ...o });
const ex = (y0, z) => [{ t: .05, cur: "#btnExplode", d: .4 }, { t: .5, click: "#btnExplode" }, { t: .5, cam: { yaw: y0 - .4, pitch: .17, zoom: z }, d: 1.5 },
  { t: 1.2, cur: "#btnNums3d", d: .4 }, { t: 1.65, click: "#btnNums3d" }, { t: 2, cam: { yaw: y0 - .6, pitch: .19, zoom: z + .06 }, d: 1 }];
fs.writeFileSync(OUT, JSON.stringify({ scenes: [
  s("a_casa", { module: "*", dur: 1.8, yaw0: .3, pitch0: .12, zoom0: 2.2, tl: [{ t: 0, cam: { yaw: 0, pitch: .13, zoom: 2.45 }, d: 1.8 }] }),
  s("b_m1", { module: "M1 Lettiera", dur: 2.7, yaw0: -.15, pitch0: .16, zoom0: 1.02, tl: ex(-.15, 1.1) }),
  s("c_m4", { module: "M4 Gradino", dur: 2.7, yaw0: -.15, pitch0: .12, zoom0: 1.25, tl: ex(-.15, 1.08) }),
  s("e_m5", { module: "M5 Cuccia", dur: 2.7, yaw0: -.15, pitch0: .16, zoom0: 1.02, tl: ex(-.15, 1.1) }),
  s("d_nest", { view: "nest", dur: 2.3, pre: ["window.scrollTo(0,440)"], tl: [{ t: .45, scroll: { y: 700 }, d: .7 }, { t: 1.35, scroll: { y: 1090 }, d: .7 }] })
] }));
