/* How to, partea design-b: vederea 3D, camera, pantele și Constructorul (rețete de imagini și clipuri; vezi site-src/tools/howto-capture.cjs) */
/* corpul al n-lea din proiect, deschis în Constructor; fără n = primul */
const unit = async (p, h, n = 0) => { await p.evaluate(n => openBuilder(Object.keys(proj().configs)[n]), n); await h.wait(1200); await p.evaluate(() => scrollTo(0, 0)); };
const top = async (p, h) => { await p.evaluate(() => scrollTo({ top: 0, behavior: "smooth" })); await h.wait(900); };
const zoom = async (p, h, dy, n = 1) => { const b = await p.locator("#gl3d").boundingBox(); await p.mouse.move(b.x + b.width / 2, b.y + b.height / 2); for (let i = 0; i < n; i++) { await p.mouse.wheel(0, dy); await h.wait(60); } await h.wait(300); };
/* degetul care trage pe un element: rotește 3D-ul sau mută mobila pe poză */
const drag = async (p, h, sel, dx, dy) => { const b = await p.locator(sel).boundingBox(), x = b.x + b.width / 2, y = b.y + b.height / 2; await p.mouse.move(x, y); await p.mouse.down(); for (let i = 1; i <= 16; i++) { await p.mouse.move(x + dx * i / 16, y + dy * i / 16); await h.wait(45); } await p.mouse.up(); await h.wait(350); };
/* „fotografia” camerei: randare din aplicație (pereții și podeaua demonstrației, fără mobilă), pusă în selectorul de poze ca un fișier ales de om */
const roomPhoto = async p => p.evaluate(async () => {
  const q = JSON.parse(JSON.stringify(proj())); let L = [];
  const RL = roomLayout(), floor = RL.frames.map(f => { const r = toRoom(f, 0, 0, 0); return [r.x, r.y]; });
  const bx = roomBoxes().filter(b => b.kind === "w");
  for (const [t, x, z] of [["plant", 900, 450], ["lamp", 4100, 450]]) L = EBDecor.add(L, t, { x, z }).list;
  const r = GL3D.capture({ matBody: state.settings.matBody, matFront: state.settings.matBody }, { w: 1170, h: 1635, style: "render", edges: false, cam: { eye: [2500, 1500, 5200], target: [2500, 950, 0], fov: 62 }, scene: { boxes: bx, room: { floor, tone: lookTone(q) }, decor: L, look: EBDecor.defaultLook() } });
  GL3D.leaveRoom(); window.__roomPhoto = r.img;
});
const putPhoto = async (p, h) => { await p.evaluate(async () => { const b = await (await fetch(__roomPhoto)).blob(), d = new DataTransfer(); d.items.add(new File([b], "room.jpg", { type: b.type })); const f = document.getElementById("roomFile"); f.files = d.files; f.dispatchEvent(new Event("change")); }); await h.wait(500); };

module.exports = {
  btnSlopeCalc: {
    demo: null, go: async (p, h) => { await unit(p, h); await h.tap("#btnSlopeCalc"); await h.tap("[data-slp='stair']"); await h.show("#slApply"); }, ring: "#slApply",
    clip: async (p, h) => { await h.fill("#slH0", 2200); await h.fill("#slH1", 900); await h.wait(500); await h.tap("#slApply"); await h.wait(700); await top(p, h); await h.wait(1200); }
  },
  btnRender3d: {
    demo: "living", go: async (p, h) => { await h.view("build"); await zoom(p, h, -120, 7); await h.tap("#btnRender3d"); await h.wait(1500); await h.tap("#btnRender3d"); await h.wait(800); await h.tap("#btnRender3d"); await h.wait(2500); }, ring: "#btnRender3d",
    clip: async (p, h) => { await h.tap("#btnRender3d"); await h.wait(700); await h.tap("#btnRender3d"); await p.waitForFunction(() => GL3D.state.render); await h.wait(1800); }
  },
  btnExplode: {
    demo: "kitchen", go: async (p, h) => { await unit(p, h, 22); await zoom(p, h, -120, 2); await h.tap("#btnExplode"); await h.wait(1500); }, ring: "#btnExplode",
    clip: async (p, h) => { await h.tap("#btnExplode"); await h.wait(200); await h.tap("#btnExplode"); await h.wait(300); await drag(p, h, "#gl3d", 90, 10); await h.wait(200); }
  },
  btnDecor3d: {
    demo: "living", go: async (p, h) => { await h.view("build"); await zoom(p, h, -120, 7); await p.evaluate(() => lookRender(true)); await h.tap("#btnDecor3d"); await h.tap("#decorPanel [data-add='sofa']"); await h.wait(1500); }, ring: "#btnDecor3d",
    clip: async (p, h) => { await h.tap("#decorPanel [data-add='plant']"); await h.wait(500); await h.tap("#decorPanel [data-tab='look']"); await h.tap("#decorPanel [data-floor='checker']"); await h.wait(2500); }
  },
  btnRoom: {
    demo: "living", go: async (p, h) => { await h.view("build"); await roomPhoto(p); await p.evaluate(async () => { await demoLoad("kitchen"); closeSheets(); }); await h.wait(700); await unit(p, h, 22); await h.tap("#btnRoom"); await putPhoto(p, h); await h.fill("#roomYaw", 35); await h.fill("#roomPitch", 14); await drag(p, h, "#svgRoom", 0, 60); },
    clip: async (p, h) => { await drag(p, h, "#svgRoom", -8, 40); await h.fill("#roomYaw", 10); await h.fill("#roomYaw", -15); await h.fill("#roomYaw", -40); await drag(p, h, "#svgRoom", 10, -30); await h.wait(700); }
  },
  btnAR: { demo: "living", go: async (p, h) => { await unit(p, h, 2); }, ring: "#btnAR" },
  htSize: {
    demo: null, go: async (p, h) => { await unit(p, h); await h.tap("#presetChips [data-k='base']"); await h.show("#bL"); }, ring: ".f3:has(#bL)",
    clip: async (p, h) => { await h.fill("#bL", 1200); await h.wait(700); await h.fill("#bH", 900); await h.wait(700); await h.fill("#bP", 400); await h.wait(900); await top(p, h); await h.wait(1000); }
  },
  /* biblioteca din tipurile de serie: fără uși, deci interiorul se vede fără să fie deschis */
  htInside: {
    demo: null, go: async (p, h) => { await unit(p, h); await h.tap("#presetChips [data-k='libreria']"); await h.fill("#bH", 1600); await h.fill("#bP", 450); await h.fill("#bDrawSys", "legrabox"); await h.show("#bShelves"); }, ring: ".f2:has(#bShelves)",
    clip: async (p, h) => { await h.fill("#bShelves", 3); await h.wait(800); await h.fill("#bTram", 3); await h.wait(800); await h.fill("#bDrawers", 2); await h.wait(800); await top(p, h); await h.wait(1200); }
  },
  htFronts: {
    demo: null, go: async (p, h) => { await unit(p, h); await h.tap("#presetChips [data-k='base']"); await h.fill("#bL", 1200); await h.show("#bDoors"); }, ring: ".f:has(#bDoors)",
    clip: async (p, h) => { await h.fill("#bDoors", 3); await h.wait(800); await h.fill("#bFront", "shaker"); await h.wait(900); await h.fill("#bHandles", "push"); await h.wait(700); await top(p, h); await h.wait(1200); }
  },
  /* biblioteca din tipurile de serie: fără uși, deci cotele scrise de mână se văd în mica vedere 3D */
  htAbs: {
    demo: null, go: async (p, h) => { await unit(p, h); await h.tap("#presetChips [data-k='libreria']"); await h.fill("#bH", 1600); await h.tap("[data-addk='setto']"); await h.tap("[data-addk='ripiano']"); await h.show("[data-k='partitions'][data-i='1'][data-f='y']"); }, ring: ".abs-row:has([data-i='1'])",
    clip: async (p, h) => { await h.fill("[data-k='partitions'][data-i='1'][data-f='y']", 450); await h.wait(800); await h.tap("[data-addk='ripiano']"); await h.fill("[data-k='partitions'][data-i='2'][data-f='span']", "right"); await h.show("#absCheck"); await h.wait(800); await top(p, h); await h.wait(1000); }
  },
  htFix: {
    demo: null, go: async (p, h) => { await unit(p, h); await h.fill("#bL", 900); await h.fill("#bShelves", 4); await h.fill("#bH", 2900); await h.tap("#btnGenerate"); await h.wait(1200); await h.show("#fxApply"); }, ring: "#fxApply",
    clip: async (p, h) => { await h.wait(1200); await h.tap("#fxApply"); await h.wait(3000); }
  }
};
