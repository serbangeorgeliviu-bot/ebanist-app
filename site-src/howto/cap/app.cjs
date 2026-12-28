/* D-315 — «Aplicația»: ajutor, cont, setări, copii de siguranță. Fișierele din clipuri sunt chiar cele descărcate de aplicație, în aceeași filmare. */
const free = p => p.evaluate(() => { LIC = null; localStorage.removeItem("ebanist_lic"); refreshPro(); });
/* atingere fără derulare: h.tap deschide singur grupa strânsă, iar clicul ar închide-o la loc */
const press = async (p, sel) => {
  await p.evaluate(s => { const r = document.querySelector(s).getBoundingClientRect(), d = document.createElement("div"); d.style.cssText = `position:fixed;z-index:99999;pointer-events:none;left:${r.left + r.width / 2 - 22}px;top:${r.top + r.height / 2 - 22}px;width:44px;height:44px;border-radius:50%;background:rgba(255,90,31,.45);border:2px solid #fff`; document.body.appendChild(d); setTimeout(() => d.remove(), 600); }, sel);
  await p.waitForTimeout(450); await p.evaluate(s => document.querySelector(s).click(), sel); await p.waitForTimeout(700);
};
module.exports = {
  btnHelp: { demo: null, go: async (p, h) => { await h.view("projects"); await h.tap("#btnTools"); await h.tap('#tlChips [data-c="app"]'); }, ring: '#tlList [data-el="btnHelp"]',
    clip: async (p, h) => { await h.tap('#tlList [data-el="btnHelp"]'); await h.wait(900); await p.locator("#helpQ").focus(); await p.keyboard.type("PDF", { delay: 260 }); await h.wait(1500); for (let i = 0; i < 10; i++) { await p.evaluate(() => document.querySelector("#shHelp").scrollBy(0, 30)); await h.wait(70); } await h.wait(1200); } },
  btnAccount: { demo: null, go: async (p, h) => { await h.view("projects"); await h.tap("#btnAccount"); } },
  btnSettings: { demo: null, go: async (p, h) => { await h.view("projects"); await h.tap("#btnSettings"); await h.wait(400); },
    clip: async (p, h) => { await press(p, "#sgCut > summary"); await h.wait(900); await p.locator("#sKerf").focus(); await p.evaluate(() => document.getElementById("sKerf").select()); await p.keyboard.type("3", { delay: 200 }); await h.wait(1200); await p.evaluate(() => document.activeElement.blur()); await h.tap("#btnSettingsSave"); await h.wait(1300); } },
  btnJson: { demo: "bedroom", go: async (p, h) => { await h.view("summary"); await h.show("#btnJson"); }, ring: "#btnJson",
    clip: async (p, h) => { const [d] = await Promise.all([p.waitForEvent("download"), h.tap("#btnJson")]); const f = await d.path(); await h.wait(1300); await h.view("projects"); await h.wait(400); const [c] = await Promise.all([p.waitForEvent("filechooser"), h.tap("#btnImport")]); await c.setFiles(f); await h.wait(2300); } },
  htBackup: { demo: null, go: async (p, h) => { await free(p); await h.view("projects"); await h.tap("#btnSettings"); await h.show("#btnFullBk"); }, ring: "#btnFullBk",
    clip: async (p, h) => { const [d] = await Promise.all([p.waitForEvent("download"), h.tap("#btnFullBk")]); const f = await d.path(); await h.wait(1200); const [c] = await Promise.all([p.waitForEvent("filechooser"), h.tap("#btnRestoreFile")]); await c.setFiles(f); await h.wait(2000); await h.tap("#dlgYes"); await h.wait(2300); } }
};
