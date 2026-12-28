/* Ghidurile categoriei «Materiale și feronerie» (D-315). Selectori fără text: aceleași rețete rulează în 7 limbi. */
/* un singur corp din bucătăria demo, după numărul din nume (același în toate limbile); vederea 3D sus, întreagă */
const top = async (p, h) => { await p.evaluate(() => window.scrollTo(0, 0)); await h.wait(700); };
const build = async (p, h, n) => { await h.view("build"); await h.wait(900); await p.evaluate(x => document.querySelector(`#buildAsm [data-as$="${x}"]`).click(), n || " 2.2"); await h.wait(1500); await top(p, h); };
const grp = (p, id) => p.evaluate(i => { document.querySelectorAll("#v-build details.grp").forEach(d => { d.open = false; }); document.getElementById(i).open = true; }, id);
const slow = async (p, sel, dy, n) => { for (let i = 0; i < (n || 12); i++) { await p.evaluate(([s, d]) => { (s ? document.querySelector(s) : document.scrollingElement).scrollTop += d; }, [sel, dy / (n || 12)]); await p.waitForTimeout(60); } };

module.exports = {
  btnCatalog: {
    demo: "kitchen",
    go: async (p, h) => { await p.evaluate(() => { document.getElementById("btnSettings").click(); }); await h.wait(700); await h.show("#btnCatalog"); await h.tap("#btnCatalog"); await h.wait(500); },
    ring: '#catHwWrap [data-cth-change="cern"]',
    clip: async (p, h) => { await h.tap('#catHwWrap [data-cth-change="cern"]'); await h.wait(900); await slow(p, "#shHw", 500); await h.wait(900); }
  },
  btnDrawCalc: {
    demo: "kitchen",
    go: async (p, h) => { await h.view("projects"); await h.tap("#btnDrawCalc"); await h.wait(500); await h.show("#dcRes"); },
    clip: async (p, h) => { await p.evaluate(() => { document.getElementById("shDrawCalc").scrollTop = 0; }); await h.wait(800); await h.fill('#dcBody [data-f="w"]', 600); await h.wait(700); await h.fill('#dcBody [data-f="n"]', 4); await h.wait(700); await h.show("#dcRes"); await h.wait(1500); }
  },
  btnHw3d: {
    demo: "kitchen",
    go: async (p, h) => { await build(p, h); await h.tap("#btnHw3d"); await h.wait(900); await top(p, h); },
    ring: "#btnHw3d",
    clip: async (p, h) => { await h.wait(900); await h.tap("#grpPieces [data-hwk=cerniera]"); await top(p, h); await h.wait(2000); await h.tap("#grpPieces [data-hwk=guida]"); await top(p, h); await h.wait(2000); }
  },
  btnHoles3d: {
    demo: "bedroom",
    /* noptiera din stejar deschis: găurile se văd pe placă */
    go: async (p, h) => { await h.view("build"); await h.wait(900); await p.evaluate(() => document.querySelectorAll("#buildAsm [data-as]")[7].click()); await h.wait(1500); await h.tap("#btnHoles3d"); await h.wait(900); await top(p, h); },
    ring: "#btnHoles3d",
    clip: async (p, h) => { await h.wait(300); await h.tap("#btnHoles3d"); await h.wait(700); await h.tap("#btnHoles3d"); await h.wait(900); await p.evaluate(() => { document.getElementById("grpPieces").open = true; }); await h.tap("#grpPieces [data-pk]"); await h.wait(700); await h.tap("#vSel [data-sheet]"); await h.wait(2600); }
  },
  btnMatSwap: {
    demo: "kitchen",
    go: async (p, h) => { await h.view("list"); await h.show("#btnMatSwap"); },
    ring: "#btnMatSwap",
    clip: async (p, h) => { await h.tap("#btnMatSwap"); await h.wait(300); await h.tap("#msTo"); await h.wait(300); await h.tap('#matPickFam [data-fam="legno"]'); await h.wait(500); await h.tap('#matPickList [data-pick^="egger_h"]'); await h.wait(1300); await slow(p, "#shMatSwap", 400); await h.wait(700); }
  },
  btnOrderSend: {
    demo: "kitchen",
    go: async (p, h) => { await h.view("summary"); await h.show("#btnOrderSend"); },
    ring: "#btnOrderSend"
  },
  htMaterials: {
    demo: "kitchen",
    go: async (p, h) => { await build(p, h); await grp(p, "grpMat"); await h.show("#pickFront"); },
    ring: "#pickFront",
    clip: async (p, h) => { await h.tap("#pickFront"); await h.wait(900); await h.fill("#matPickQ", "H3"); await h.wait(1400); await h.tap('#matPickList [data-pick^="egger_h3"][data-pick$="_18"]'); await h.wait(700); await top(p, h); await h.wait(1800); }
  },
  htHwPick: {
    demo: "kitchen",
    go: async (p, h) => { await build(p, h, " 1.5"); await grp(p, "grpHw"); await h.wait(1500); await h.show('#hwPanel [data-hwp-change="balamale"]'); },
    ring: '#hwPanel [data-hwp-change="balamale"]',
    clip: async (p, h) => { await h.tap('#hwPanel [data-hwp-change="balamale"]'); await h.wait(1200); await slow(p, "#shHw", 350); await h.wait(700); await h.tap("#hxsList .hxs-sec .hxc:nth-child(2) .hxc-main"); await h.wait(1200); }
  }
};
