/* Proiecte și tipuri gata făcute: rețete pentru howto-capture.cjs */
const apply3d = async (p, h, shot) => { await h.tap("#dlgYes"); await h.show(shot || "#gl3d"); await h.wait(1500); };
/* un tabel oarecare (nu exportul Ebanist), cu antet și nume de piese în limba ecranului */
const csvFile = async p => {
  const txt = await p.evaluate(() => { const q = v => String(v == null ? "" : v).replace(/;/g, ","), F = ["elemento", "lung", "larg", "pz", "materiale"]; return F.map(f => t("csvF_" + f).replace(" *", "")).join(";") + "\n" + proj().pieces.filter(x => !isAccPiece(x)).slice(0, 5).map(x => [elName(x.elemento), x.lung, x.larg, x.pz, matLabelUI(x.materiale)].map(q).join(";")).join("\n"); });
  await p.setInputFiles("#fileInput", { name: "cutlist-01.csv", mimeType: "text/csv", buffer: Buffer.from(txt) });
  await p.waitForSelector("#csvMap_lung"); /* coloanele se aleg pe rând, ca de mână: în unele limbi antetul nu e recunoscut singur */
  for (const [i, f] of ["elemento", "lung", "larg", "pz", "materiale"].entries()) await p.evaluate(([i, f]) => { const s = document.getElementById("csvMap_" + f); s.value = String(i); s.dispatchEvent(new Event("change", { bubbles: true })); }, [i, f]);
};
const answer = p => p.evaluate(() => { const S = state.settings, m = { matBody: S.matBody, matFront: S.matFront || S.matBody };
  const b = (name, cfg, from) => ({ cfg: Object.assign({ name, type: "standard" }, cfg, m), at: { wall: "w1", from, off: 0, lift: 0 } });
  return JSON.stringify({ ebanist_spec: 1, name: "TV", room: { walls: [{ len: 2400 }], height: 2600 }, bodies: [b("B1", { L: 800, H: 720, P: 450, plinth: 80, drawers: 3 }, 0), b("B2", { L: 800, H: 720, P: 450, plinth: 80, doors: 2, shelves: 1 }, 800), b("B3", { L: 800, H: 720, P: 450, plinth: 80, drawers: 3 }, 1600)] }, null, 1); });
/* pune un tip din bandă și îl salvează cu numele propus de aplicație (deja în limba ecranului) */
const seedBody = async (p, h, i) => { await p.evaluate(i => document.querySelectorAll("#presetChips .chip[data-k]:not(.chip-user)")[i].click(), i); await h.wait(500); await p.evaluate(() => document.querySelector("#presetChips .chip-add:not([id])").click()); await h.wait(300); await p.evaluate(() => document.getElementById("dlgYes").click()); await h.wait(300); };

module.exports = {
  btnNewProject: { demo: null, go: async (p, h) => { await h.view("projects"); await h.show("#btnNewProject"); }, ring: "#btnNewProject",
    clip: async (p, h) => { await h.tap("#btnNewProject"); await h.fill("#prName", await p.evaluate(() => t("demoN_living"))); await h.fill("#prDeadline", "2027-03-15"); await h.tap("#btnProjectSave"); await h.show("#projectList [data-addmod]"); await h.wait(2200); } },
  btnDemo: { demo: null, go: async (p, h) => { /* încărcat o dată dinainte: în clip se redeschide aceeași copie, fără pauza primei desenări */
    await p.evaluate(async () => { const a = state.activeId; await demoLoad("bedroom"); await new Promise(r => setTimeout(r, 6000)); state.activeId = a; persist(); render(); }); await h.view("projects"); await h.tap("#btnDemo"); },
    clip: async (p, h) => { await h.wait(500); await h.tap('[data-demo="bedroom"] [data-open]'); await h.wait(4500); } },
  btnPhotoAI: { demo: null, go: async (p, h) => { await h.view("projects"); await h.tap("#btnPhotoAI"); await h.fill('[data-pa="W"]', 2400); await h.fill('[data-pa="H"]', 2600); await h.fill('[data-pa="D"]', 450); await h.show("#paCopyBtn"); }, ring: "#paCopyBtn",
    clip: async (p, h) => { await h.tap("#paCopyBtn"); const a = await answer(p); await h.fill("#paText", a); await h.wait(500); await h.tap("#paCheckBtn"); await h.show("#paOut"); await h.wait(2500); } },
  btnImport: { demo: null, go: async (p, h) => { await h.view("projects"); await csvFile(p); await h.wait(500); await h.show("#csvApply"); }, ring: "#csvApply",
    clip: async (p, h) => { await p.evaluate(() => document.querySelector("#csvBody [data-csvmap]").scrollIntoView({ block: "center", behavior: "smooth" })); await h.wait(2000); await h.show("[data-csvstat]"); await h.wait(1200); await h.tap("#csvApply"); await h.wait(2200); } },
  btnNewColl: { demo: "kitchen", go: async (p, h) => { await p.evaluate(async () => { await demoLoad("living"); await demoLoad("bedroom"); }); await h.view("projects"); await h.tap("#btnNewColl"); await h.fill("#collNm", "Casa Riviera"); await p.evaluate(() => { [...document.querySelectorAll("#collBody input[data-pid]")].slice(0, 2).forEach(x => x.click()); }); },
    clip: async (p, h) => { await h.tap("#collBody .coll-pick label:nth-child(3) input"); await h.tap("#collSave"); await h.show("#projectList"); await h.wait(2600); } },
  btnBodies: { demo: null, go: async (p, h) => { await h.view("build"); await seedBody(p, h, 4); await seedBody(p, h, 2); await h.tap("#btnBodies"); },
    clip: async (p, h) => { await p.evaluate(() => { closeSheets(); document.querySelectorAll("#presetChips .chip[data-k]:not(.chip-user)")[1].click(); }); await h.wait(700); await h.tap("#presetChips .chip-add:not([id])"); await h.wait(500); await h.tap("#dlgYes"); await h.tap("#btnBodies"); await h.wait(400); await h.tap('#bodiesList [data-a="ins"]'); await p.evaluate(() => { const m = document.querySelectorAll("#pieceList .mod-h"); m[m.length - 1].scrollIntoView({ block: "center", behavior: "smooth" }); }); await h.wait(2200); } },
  btnVanity: { demo: null, go: async (p, h) => { await h.view("build"); await h.tap("#btnVanity"); },
    clip: async (p, h) => { await h.fill("#vn_layout", "side"); await h.wait(900); await apply3d(p, h); await h.tap("#btnOpen3d"); await h.wait(1800); } },
  btnMirror: { demo: null, go: async (p, h) => { await h.view("build"); await h.tap("#btnMirror"); },
    clip: async (p, h) => { await h.fill("#vn_mW", 800); await h.fill("#vn_mShelves", 2); await apply3d(p, h); await h.tap("#btnOpen3d"); await h.wait(1800); } },
  btnColumn: { demo: null, go: async (p, h) => { await h.view("build"); await h.tap("#btnColumn"); },
    clip: async (p, h) => { await h.fill("#vn_cLayout", "open"); await h.wait(900); await apply3d(p, h); await h.tap("#btnOpen3d"); await h.wait(1800); } }
};
