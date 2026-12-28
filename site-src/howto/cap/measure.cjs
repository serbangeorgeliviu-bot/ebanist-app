/* How to — «Măsoară» (D-315). Releveul pornește gol pe exemplul de la prima pornire; fișierele importate se dau prin selectorul de fișiere. */
const fs = require("fs"), path = require("path");
const SCAN = path.resolve(__dirname, "../../../ios/RoomScan/exemplu-camera.json");
/* o cameră în L, contur închis, milimetri declarați ($INSUNITS = 4) */
const L_PTS = [[0, 0], [4200, 0], [4200, -3100], [2400, -3100], [2400, -4300], [0, -4300]];
const DXF = ["0", "SECTION", "2", "HEADER", "9", "$INSUNITS", "70", "4", "0", "ENDSEC", "0", "SECTION", "2", "ENTITIES", "0", "LWPOLYLINE", "8", "0", "90", "6", "70", "1"]
  .concat(...L_PTS.map(q => ["10", String(q[0]), "20", String(q[1])]), ["0", "ENDSEC", "0", "EOF", ""]).join("\n");
/* releveul proiectului activ: gol, camera exemplu din aplicație sau pereții dați [[lungime, unghi]…] */
const survey = (p, w) => p.evaluate(w => {
  const q = proj(), id = () => uid(); q.layout = {}; q.worktops = [];
  if (w === "sample") { const s = EBSurveyView.sample(uid); q.survey = { walls: s.walls, heights: s.heights, wallH: s.wallH, obstacles: s.obstacles }; }
  else q.survey = { walls: (w || []).map(x => ({ id: id(), len: x[0], angle: x[1], bow: null })), heights: [null, null, null], obstacles: [] };
  persist(); renderSurvey();
}, w || null);
const unsel = p => p.evaluate(() => { document.activeElement.blur(); svSelect("", null, {}); });
/* trei corpuri de bază pe peretele 1, fără blat */
const bases = p => p.evaluate(() => {
  const q = proj(), k0 = Object.keys(q.configs)[0], c0 = q.configs[k0], w = q.survey.walls[0].id;
  q.pieces = []; q.configs = {}; q.layout = {};
  [900, 600, 900].reduce((x, L, i) => { const n = "B" + (i + 1); generateInto(q, Object.assign({}, c0, { name: n, L, H: 720, P: 560, ripiani: 1 })); q.layout[n] = { wall: w, from: x }; return x + L; }, 900);
  persist(); renderSurvey(); return JSON.stringify(c0);
});
const top = (p, y) => p.evaluate(y => window.scrollTo({ top: y || 0, behavior: "smooth" }), y || 0);
/* apasă butonul de import și alege fișierul în fereastra de fișiere */
const pick = async (p, h, sel, file) => { const [c] = await Promise.all([p.waitForEvent("filechooser", { timeout: 8000 }), h.tap(sel)]); await c.setFiles(file); await h.wait(1200); };
const drag = async (p, sel, dx, n = 10) => { const b = await p.locator(sel).boundingBox(), x = b.x + b.width / 2, y = b.y + b.height / 2; await p.mouse.move(x, y); await p.mouse.down(); for (let i = 1; i <= n; i++) { await p.mouse.move(x + dx * i / n, y); await p.waitForTimeout(90); } await p.mouse.up(); };
const dxfFile = { name: "plan.dxf", mimeType: "application/dxf", buffer: Buffer.from(DXF) }, scanFile = { name: "room.json", mimeType: "application/json", buffer: fs.readFileSync(SCAN) };
const wall = i => `#svWalls [data-wrow="${i}"] [data-k="len"]`;
const ob = k => `#svObstacles .svrow:last-child [data-k="${k}"]`;

/* alege blatul laminat de 38 mm: grosimea din chips, apoi materialul */
const wtMat = async (p, h) => { await h.tap("[data-wpick]"); await h.tap("#matPickTh [data-th='38']"); await h.tap("#matPickList [data-pick=blat_lam_38]"); };
const kitchen = async (p, h, units) => {
  await h.view("survey"); await survey(p); await h.view("kitchen"); await h.tap("[data-kshape=L]"); await h.tap("#kMakeWalls");
  for (const u of units) { await h.tap("[data-kadd='0']"); await h.tap(`[data-kpick=${u}]`); }
};

module.exports = {
  htSurvey: {
    go: async (p, h) => { await h.view("survey"); await survey(p, "sample"); await h.fill("#svH2", 2545); await top(p); },
    clip: async (p, h) => {
      await survey(p); await top(p); await h.wait(300); await h.tap("#btnSvStart");
      const v = [4200, 3100, 4200, 3100]; for (let i = 0; i < 4; i++) await h.fill(wall(i), v[i]);
      await h.tap("#btnSvNext1"); await h.fill("#svH1", 2540); await h.fill("#svH2", 2545); await h.fill("#svH3", 2540); await unsel(p); await top(p); await h.wait(1000);
    }
  },
  btnSvAddWall: {
    go: async (p, h) => { await h.view("survey"); await survey(p, [[4200, 90], [3100, 90], [1800, 270], [1200, 90], [2400, 90]]); await h.show("#btnSvAddWall"); }, ring: "#btnSvAddWall",
    clip: async (p, h) => { await h.tap("#btnSvAddWall"); await h.fill(wall(5), 4300); await h.wait(900); await h.show("#svgPlan"); await h.wait(1500); }
  },
  btnSvAddObst: {
    go: async (p, h) => { await h.view("survey"); await survey(p, "sample"); await h.show("#btnSvAddObst"); }, ring: "#btnSvAddObst",
    clip: async (p, h) => { await h.tap("#btnSvAddObst"); await h.fill(ob("type"), "tubo"); await h.fill(ob("fromCorner"), 3400); await h.fill(ob("fromFloor"), 0); await h.fill(ob("w"), 120); await h.fill(ob("h"), 2500); await h.show("#svgPlan"); await h.wait(1600); }
  },
  btnSvDxf: {
    go: async (p, h) => { await h.view("survey"); await survey(p); await pick(p, h, "#btnSvEmDxf", dxfFile); await h.wait(1500); await h.show("#btnSvDxf"); }, ring: "#btnSvDxf",
    clip: async (p, h) => { await survey(p); await top(p); await h.wait(500); await pick(p, h, "#btnSvEmDxf", dxfFile); await h.show("#svgPlan"); await h.wait(2200); }
  },
  btnSvScan: {
    go: async (p, h) => { await h.view("survey"); await survey(p); await pick(p, h, "#btnSvEmScan", scanFile); await h.wait(1500); await h.show("#btnSvScan"); }, ring: "#btnSvScan",
    clip: async (p, h) => { await survey(p); await top(p); await h.wait(500); await pick(p, h, "#btnSvEmScan", scanFile); await h.show("#svgPlan"); await h.wait(2200); }
  },
  btnRoom3D: {
    demo: "kitchen",
    go: async (p, h) => { await h.view("survey"); await h.tap("#btnRoom3D"); await h.wait(2500); },
    clip: async (p, h) => { await p.evaluate(() => { Object.defineProperty(window, "devicePixelRatio", { value: 1, configurable: true }); GL3D.resize(); }); await h.tap("#room3dChips [data-ro]"); await h.show("#room3dTitle"); await h.wait(700); await drag(p, "#room3dGL", 120, 4); await h.wait(600); }
  },
  btnClear: {
    demo: "kitchen",
    go: async (p, h) => { await h.view("survey"); await h.tap("#btnClear"); await h.wait(500); },
    clip: async (p, h) => { await h.wait(1200); await h.tap("#clearList [data-n]"); await h.wait(1200); await top(p); await h.wait(2200); }
  },
  htWorktop: {
    go: async (p, h) => { await h.view("survey"); await survey(p, "sample"); await bases(p); await h.tap("#btnWtAdd"); await wtMat(p, h); await h.tap("[data-wcalc]"); await h.show("[data-wm]"); },
    clip: async (p, h) => {
      await survey(p, "sample"); await bases(p); await h.tap("#btnWtAdd"); await wtMat(p, h); await h.tap("[data-wcalc]");
      await p.evaluate(() => { Object.defineProperty(window, "devicePixelRatio", { value: 1, configurable: true }); }); await h.tap("#btnRoom3D"); await h.wait(1200);
    }
  },
  htKitchen: {
    go: async (p, h) => { await kitchen(p, h, ["b_drawers", "b_sink", "n_dw", "b_hobdr"]); await h.tap("[data-kfit='0']"); await h.show("#kBody g[data-k]"); },
    clip: async (p, h) => { await p.evaluate(() => { delete proj().kitchen; renderKitchen(); }); await h.wait(300);
      for (const u of ["b_sink", "b_drawers"]) { await h.tap("[data-kadd='0']"); await h.tap(`[data-kpick=${u}]`); } await h.tap("[data-kfit='0']"); await h.show("#kBody g[data-k]"); await h.wait(1500); }
  }
};
