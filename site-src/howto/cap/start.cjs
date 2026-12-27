/* D-315 — «Primii pași». Selectori independenți de limbă; numele proiectului și al corpului se scriu în limba capturii, ca un om care le tastează. */
const NAME = { ro: "Hol", en: "Hallway", it: "Ingresso", fr: "Entrée", de: "Diele", pl: "Przedpokój", es: "Entrada" };
/* atingere fără derulare, pentru butoanele fixe pe ecran */
const press = async (p, sel) => {
  await p.evaluate(s => { const r = document.querySelector(s).getBoundingClientRect(), d = document.createElement("div"); d.style.cssText = `position:fixed;z-index:99999;pointer-events:none;left:${r.left + r.width / 2 - 22}px;top:${r.top + r.height / 2 - 22}px;width:44px;height:44px;border-radius:50%;background:rgba(255,90,31,.45);border:2px solid #fff`; document.body.appendChild(d); setTimeout(() => d.remove(), 600); }, sel);
  await p.waitForTimeout(450); await p.evaluate(s => document.querySelector(s).click(), sel); await p.waitForTimeout(700);
};
const roll = async (p, n, px) => { for (let i = 0; i < n; i++) { await p.evaluate(y => window.scrollBy(0, y), px); await p.waitForTimeout(60); } };
module.exports = {
  htFirst: { demo: null, go: async (p, h) => {
      await h.view("projects"); await h.tap("#btnNewProject"); await h.fill("#prName", NAME[h.L] || NAME.en); await h.tap("#btnProjectSave");
      await h.view("build"); await h.tap('#sxSeg [data-sx="simple"]');
      await h.tap('#presetChips [data-k="base"]'); const unit = await p.evaluate(() => document.querySelector('#presetChips [data-k="base"]').textContent.trim());
      for (const [k, v] of [["bName", unit], ["bL", 800]]) await h.fill("#" + k, v);
      await p.evaluate(() => { ["grpMat", "grpIn", "grpFr"].forEach(i => { document.getElementById(i).open = false; }); document.activeElement.blur(); }); await h.show("#bL");
    }, ring: "#btnGenerate",
    clip: async (p, h) => { await p.locator("#bL").focus(); await p.keyboard.press("Control+A"); await p.keyboard.type("900", { delay: 220 }); await h.wait(1300); await p.evaluate(() => document.activeElement.blur()); await h.wait(500); await press(p, "#btnGenerate"); await h.wait(1500); await roll(p, 14, 18); await h.wait(1500); } },
  htScreens: { demo: "bedroom", go: async (p, h) => { await h.view("survey"); await h.view("build"); await h.wait(2500); await h.view("projects"); }, ring: "nav",
    clip: async (p, h) => { for (const v of ["survey", "build", "list", "summary", "projects"]) { await press(p, `nav [data-view="${v}"]`); await h.wait(700); } } },
  htSimple: { demo: null, go: async (p, h) => { await h.view("build"); await h.tap('#sxSeg [data-sx="simple"]'); await p.evaluate(() => { document.getElementById("grpBase").open = false; document.getElementById("grpFr").open = true; const y = document.querySelector(".sx-bar").getBoundingClientRect().top; window.scrollBy(0, y - 185); }); await h.wait(700); }, ring: ".sx-bar",
    clip: async (p, h) => { await h.wait(700); await press(p, '#sxSeg [data-sx="full"]'); await h.wait(900); await roll(p, 26, 22); await h.wait(700); await roll(p, 13, -44); await h.wait(400); await press(p, '#sxSeg [data-sx="simple"]'); await h.wait(1300); } },
  /* sfatul pe care aplicația îl arată singură o dată, pe iPhone (maybeIosTip) */
  htOffline: { demo: null, go: async (p, h) => { await h.view("projects"); await p.evaluate(async () => { EBStore.atRiskOfEviction = () => true; const g = EBStore.get; EBStore.get = async k => k === "meta" ? null : g.call(EBStore, k); maybeIosTip(); }); await h.wait(800); } },
  htFree: { demo: null, go: async (p, h) => { await p.evaluate(() => { LIC = null; localStorage.removeItem("ebanist_lic"); refreshPro(); }); await h.tap("#btnSettings"); await h.show("#proStateLine"); }, ring: "#sgPro" },
  htTools: { demo: "bedroom", go: async (p, h) => { await h.view("projects"); }, ring: "#btnTools",
    clip: async (p, h) => { await press(p, "#btnTools"); await h.wait(1300); await press(p, '#tlChips [data-c="cut"]'); await h.wait(1300); await press(p, '#tlList [data-el="btnSaw"]'); await h.wait(1800); } }
};
