/* Scenele din aplicație (9:16, interfața în italiană) pentru scene-rec.cjs.   node gen.cjs <out.json> */
const s = (id, o) => ({ id, project: "letto-studio", lang: "it", chips: false, ...o });
require("fs").writeFileSync(process.argv[2], JSON.stringify({ scenes: [
  s("a_room", { module: "*", dur: 3, yaw0: 0, pitch0: .1, zoom0: 1.75, tl: [
    { t: 0, cam: { yaw: .1, pitch: .12, zoom: 1.85 }, d: 1 }, { t: .15, cur: "#btnOpen3d", d: .45 }, { t: .7, click: "#btnOpen3d" }, { t: .7, js: "roomOpen=1; draw3D();" },
    { t: 1, cam: { yaw: .42, pitch: .16, zoom: 2.2 }, d: 2 }] }),
  s("b_book", { module: "A2 Libreria", dur: 3, yaw0: .25, pitch0: .12, zoom0: 1.15, tl: [
    { t: .05, cur: "#btnExplode", d: .4 }, { t: .5, click: "#btnExplode" }, { t: .5, cam: { yaw: .7, pitch: .16, zoom: 1.02 }, d: 1.5 },
    { t: 1.2, cur: "#btnNums3d", d: .4 }, { t: 1.65, click: "#btnNums3d" }, { t: 2, cam: { yaw: .9, pitch: .18, zoom: 1.08 }, d: 1 }] }),
  s("c_bed", { project: "letto-fold", module: "C1 Cassone letto", dur: 3, yaw0: .2, pitch0: .12, zoom0: 1.1, tl: [
    { t: .05, cur: "#btnExplode", d: .4 }, { t: .5, click: "#btnExplode" }, { t: .5, cam: { yaw: .65, pitch: .18, zoom: 1.02 }, d: 1.5 },
    { t: 1.2, cur: "#btnNums3d", d: .4 }, { t: 1.65, click: "#btnNums3d" }, { t: 2, cam: { yaw: .85, pitch: .2, zoom: 1.08 }, d: 1 }] }),
  s("d_nest", { view: "nest", dur: 2.5, tl: [{ t: .7, scroll: { y: 560 }, d: .8 }, { t: 1.6, scroll: { y: 1150 }, d: .8 }] })
] }));
